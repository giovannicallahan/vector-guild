/* Cell Biology · U04-P01. Finite examples use synthetic data. Every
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
   const id='U04-P01-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='cyto'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#113f49"/><stop offset=".65" stop-color="#111e37"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Cell Biology',lines,controls,trials,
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
        panel+(code===11?label(477,37,'Measurements',B,22):label(320,37,d.title,W,28))+d.graphic+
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
 function nuclear(x,y,size,p=1){
   return group(x,y,disk([0,0],39,purple,V,3)+disk([0,0],34,'none',V)+
     repeat(10,j=>disk([36*Math.sin(.2*Math.PI*j),36*Math.cos(.2*Math.PI*j)],3,K,W,1))+
     path('M-22 13Q12 24 -11 5T19 -9Q29 17 12 9T2 24',V,3)+
     disk([-11,-12],10,'#a576ca',V)+disk([-13,-15],3,W,'none'),size/39,6*p);
 }
 function mito(x,y,k=1,t=0){
   return group(x,y,ellipse(0,0,37,18,'#763e38',red,3)+
     path('M-28 2Q-27 -10 -20 -9L-16 7 -10 -9 -3 8 4 -9 10 8 17 -7 22 7Q29 4 28 -3',A,3),k,t);
 }
 function chlor(x,y,k=1,t=0){
   return group(x,y,ellipse(0,0,36,20,'#265643',green,3)+
     repeat(3,j=>repeat(4,r=>seg([-24+j*18,-7+r*5],[-12+j*18,-7+r*5],green,3))),k,t);
 }
 function soma(x,y,w,p=1){
   return group(x,y,ellipse(0,0,99,54,'#113653',T,3)+oval(0,0,94,49,'#3192a4',1.7)+
     repeat(15,j=>disk([74*Math.cos(j*2.4),36*Math.sin(j*2.4)],2,B,'none'))+
     nuclear(-23,0,30,p)+mito(37,-14,.68,-20)+mito(47,21,.44,15)+
     repeat(3,j=>path('M-5 '+(19+5*j)+'q12 9 32 0',green,2))+disk([-68,2],7,teal,T),w/198);
 }
 function beam(x,y,w,p,color=T){
   return seg([x,y],[x+w,y],D,3)+seg([x,y],[x+w*p,y],color,4)+
     seg([x,y-7],[x,y+7],color,3)+seg([x+w,y-7],[x+w,y+7],color,3)+
     disk([x+w*p,y],4,W,'none');
 }
 const model='These fictional cell drawings simplify shape and color. ';

 // Atlas. Only horizontal distances in the scale drawings are calibrated.
 const lens=ctrl('zoom','Drawing scale','Original','One and a half times','Twice');
 const scaleNote='The scale bar represents a fixed real length in this fictional atlas. Divide the cell span by the bar span on the same image, then multiply by the real length marked on the bar. Drawing units describe the source illustration and stay the same if your screen resizes.';
 install(11,'A cell beside a ruler','Use a scale bar to infer the length of a cell and distinguish display size from real size.',
  'A small cell fills the window.|Find the short bar beneath it.|Now both drawings grow together.|Did the cell itself change size?',
  ['A digital image doubles in width, including its bar. What happens to the inferred width of the cell?','It stays fixed.','It doubles.','It falls by half.','Object and bar scale together.','Compare two lengths in the same view.'],
  ['Why keep the bar attached when resizing?','Its length should scale with the cell.','It identifies the cell type.','It counts the internal compartments.','Resizing only the cell would invalidate the conversion.','Ask which two lengths enter the ratio.'],
  ctrl('item','Atlas drawing','A','B','C'),lens,
  scaleNote+' One micrometer (µm) is one millionth of a meter. The amber line marks the cell span. The lower cyan bar represents four micrometers.',
  'Compare one cell at two scales. Check whether a second cell of a different width gives the same ratio.',
  (a,b,p)=>{
    const real=8+4*a,k=8+4*b,span=k*real,bar=k*4;
    const g=soma(182,169,span,p)+beam(182-span/2,80,span,p,A)+beam(182-bar/2,258,bar,p)+label(182,292,'4 µm',T,23);
    const title='Atlas cell '+'ABC'[a];
    return device(title,'<g data-inspect="primary">'+label(182,37,title,W,28)+g+'</g>'+info(477,[['Drawing span',span],['Bar span',bar]]),
      'Estimated length   '+real+' µm',rows([['Drawing','ABC'[a]],['Cell span',span],['Bar span',bar],['Bar length (µm)',4],['Cell length (µm)',real]]));
  },
  [lengthQ('A 5 µm bar spans 20 drawing units. The cell spans 60. Cell length?',15,'The cell spans three bars.','First compare both spans.'),
   Q(1,'Could a smaller cell fill more of the screen than a larger one?','Yes, the images could have different scales.','No, screen size always ranks real length.','Only if the scale bars have the same pixel length and real value.','A real comparison needs both conversions.','Consider different magnifications.')],
  i=>{
    const n=i+42,b=[15,20,25][i%3];
    return work('A cell spans '+n+' drawing units. A bar on the same image spans '+b+' units and represents 5 µm.',
      lengthQ('Estimated cell length? Give six decimal places if needed.',n*5/b,'Multiply the span ratio by the bar label.','Use drawing units for the ratio.'),
      Q(i,'What would enlarge the display without changing this estimate?','Enlarge cell and bar by the same factor.','Extend only the cell.','Shorten only the bar.','A common factor cancels.','Keep the scale conversion intact.'));
  },
  i=>{
    const n=i+25,z=2+i%3;
    return work('The atlas bar represents 4 µm in 20 original units. An editor enlarged the cell alone by a factor of '+z+'. Its new span is '+n*z+' units. The bar stayed fixed.',
      lengthQ('Corrected cell length?',n/5,'Undo the enlargement before using the original conversion.','Restore a common scale.'),
      Q(i,'What would the uncorrected ratio do?','Overestimate the real length','Underestimate the real length','Give the correct length automatically','Only the numerator was enlarged.','Track which part changed.'));
  },[[0,0],[0,1],[0,2],[2,2]]);

 const regions=['Nucleus','Cytoplasm','Outside'];
 const boundaryQ=(i,n)=>Q(i,'Which region contains the mark?',regions[n],...regions.filter((_,j)=>j!==n),'Compare the distance with both boundary radii. The inner disk is the nucleus.','Start from the center and move outward.');
 install(12,'The two outlines','Distinguish the cell membrane from the nuclear envelope in a cross section.',
  'Trace the outside of this cell.|Look for another boundary deeper inside.|Follow the marker from the center.|Which boundary separates each neighboring region?',
  ['A point is outside the nucleus. Must it be outside the cell?','No, it may be in the cytoplasm.','Yes, both outlines always coincide.','Yes, only nuclei have an inside.','The nucleus lies within this cell.','Follow the outer outline.'],
  ['Which boundary separates cytoplasm from the external surroundings?','Plasma membrane','Nuclear envelope','A scale bar','The nuclear envelope encloses the nuclear interior.','Choose the boundary of the entire cell.'],
  ctrl('size','Cell radius','8 µm','10 µm','12 µm'),rangeControl('mark','Marker radius','1 µm','6 µm','11 µm'),
  model+'The two concentric regions have a common center. The nuclear radius is three micrometers. The outer cyan contour represents the plasma membrane. The inner double contour is the nuclear envelope. Count each outline as one region boundary.',
  'Locate an inner mark and a mark outside the cell. Identify the region between both outlines.',
  (a,b,p)=>{
    const r=8+2*a,x=[1,6,11][b],region=x<3?0:x<r?1:2;
    const g=disk([166,181],r*8,'#113653',T,4)+nuclear(166,181,24,p)+mito(151,221,.45,-30)+
      seg([166,181],[278,181],B,2,'4 5')+diamond([166+x*8*p,181],A);
    return device('A section through the center',g+info(475,[['Cell radius',r+' µm'],['Mark radius',x+' µm']]),
      regions[region],rows([['Nuclear radius (µm)',3],['Cell radius (µm)',r],['Mark radius (µm)',x],['Region',regions[region]],['Boundaries passed',region]]));
  },
  [lengthQ('Nuclear radius 3 µm and cell radius 10 µm. How wide is the cytoplasmic gap along a radius?',7,'Subtract the inner radius from the outer radius.','Use a single side of the diagram.'),Q(1,'With nuclear radius 3 µm and cell radius 10 µm, where is a mark 6 µm out from the center?','Cytoplasm','Nucleus','Outside','The mark lies between both boundaries.','Compare the radii.')],
  i=>{
    const r=4+.1*i,R=r+5,x=[r-1,r+2,R+1][i%3];
    return work('In a central section, the nucleus radius is '+format(r)+' µm and the whole cell radius is '+format(R)+' µm. A mark sits '+format(x)+' µm from their common center.',
      lengthQ('Distance from the mark to the outer membrane along its radius?',Math.abs(R-x),'Distance is the absolute difference in radii.','Find the nearest point on the same radial line.'),
      boundaryQ(i,i%3));
  },
  i=>{
    const d=5+i*.1,g=3+i%3,x=d/2+[g+1,-1,1][i%3];
    return work('A central drawing has nuclear diameter '+format(d)+' µm. Cytoplasm spans '+g+' µm on each side. A mark is '+format(x)+' µm from the center.',
      lengthQ('Outer diameter of the cell?',d+2*g,'Include the cytoplasm on both sides.','Draw the complete diameter.'),
      boundaryQ(i,[2,0,1][i%3]));
  });

 const classes=['Animal-like','Plant-like','Prokaryote-like'];
 function form(k,x,y,p,s=1){
    let g;
    if(k===0)g=soma(0,0,231,p);
    if(k===1)g=rect(-116,-79,232,158,15,'#294451',green,8)+rect(-109,-72,218,144,11,'#15394f',T)+
      nuclear(-52,2,29,p)+ellipse(47,0,48,41,'#124459',B)+
      chlor(-65,-49,.5,6)+chlor(51,-52,.52,-5)+chlor(-63,50,.56,-5)+chlor(55,51,.52,5)+mito(-4,38,.52,-69);
    if(k===2)g=rect(-116,-59,232,118,58,'#123c54',T,4)+path('M-50 -8C-32 -60 34 42 51 -17S26 49 -16 12S-95 40 -50 -8Z',V,4)+
      repeat(18,j=>disk([84*Math.sin(2.4*j),36*Math.cos(2.4*j)],3,A,'none'));
    return group(x,y,g,s);
 }
 const kindQ=(i,k)=>Q(i,'Which atlas category fits?',classes[k],...classes.filter((_,j)=>j!==k),'Use the declared inventory in this limited three-category atlas. A missing feature in a partial view would be weaker evidence.','Look for a nucleus first, then chloroplasts.');
 install(13,'Three cells in the atlas','Classify fictional diagrams using their complete inventories and recognize limits of a partial view.',
  'These fictional cells share a membrane.|Their internal structures tell different stories.|Find the nucleus and the green compartments.|Which details can a partial view hide?',
  ['A drawing shows an enclosed nucleus. Which atlas category can you exclude?','Prokaryote-like','Animal-like','Plant-like','The prokaryote-like model has no membrane-bound nucleus.','Check how the genetic material is enclosed.'],
  ['Is failing to see a nucleus in a cropped drawing proof of its absence?','No, the crop may omit it.','Yes, every crop contains the entire cell.','Yes, cropped images have no boundaries.','Missing information differs from a complete negative observation.','Check whether the view is complete.'],
  ctrl('type','Atlas example','Lumen','Leaf','Arc'),ctrl('feature','Inspect','Plasma membrane','Nucleus','Chloroplasts'),
  model+'All three models have a plasma membrane. Lumen shows an animal-like cell with a nucleus. Leaf shows a plant-like cell with a nucleus, wall and chloroplasts. Arc represents a prokaryote-like cell with unenclosed genetic material. These are complete inventories for three examples. Real cell types are more diverse.',
  'Compare the nucleus entry across drawings. Inspect the green compartments and the common outer membrane.',
  (a,b,p)=>{
    const has=[true,a!==2,a===1][b],item=['Membrane','Nucleus','Chloroplasts'][b];
    const g=form(a,182,174,p)+seg([52+260*p,83],[52+260*p,264],W,2,'5 6');
    return device(['Lumen','Leaf','Arc'][a]+'   ·   atlas model',g+info(481,[['Feature',item],['Present?',yes(has)]]),
      classes[a],rows([['Example',['Lumen','Leaf','Arc'][a]],['Feature',item],['Present?',yes(has)],['Atlas category',classes[a]]]));
  },
  [Q(1,'Which structure occurs in every example?','Plasma membrane','Nucleus plus chloroplasts','Wall plus chloroplasts','Each example has a plasma membrane.','Find the structure present in every model.'),
   Q(1,'What evidence distinguishes Leaf from Lumen in these drawings?','Chloroplasts inside Leaf','A nucleus in Leaf alone','A plasma membrane in Leaf alone','Both have nuclei and membranes. Only Leaf here has chloroplasts.','Look for the green stacked structures.')],
  i=>{
    const n=i+6,k=i%3;
    return work('A complete atlas contains '+n+' identical examples. '+['All have nuclei. None has chloroplasts or a wall.','All have nuclei, chloroplasts and a wall.','All have genetic material without a membrane-bound nucleus.'][k],
      kindQ(i,k),cells('How many examples must have a plasma membrane?',n,'Every model cell here has one.','Consider the shared boundary.'));
  },
  i=>{
    const n=i+5,l=1+i%4,a=2+i%5;
    return work('All drawings have complete inventories and use exactly the three atlas types. There are '+(n+l+a)+' cells. '+(l+a)+' have nuclei and '+l+' of those '+(l===1?'has':'have')+' chloroplasts.',
      cells('How many are animal-like?',a,'In this atlas, the nucleated cases without chloroplasts are animal-like.','Compare the two nested counts.'),
      cells('How many are prokaryote-like?',n,'Subtract all cells with nuclei.','Use the full inventory.'),
      Q(i,'Would hidden nuclei in cropped views preserve this classification rule?','No, missing views can misclassify cells.','Yes, all absent features are proved missing.','Yes, the total count would still be available.','The inference requires complete inventories.','Check the original premise.'));
  },[[0,0],[1,1],[2,1],[1,2]]);

 install(14,'One cell, two magnifications','Calibrate two views separately and test whether their lengths agree.',
  'Two windows show a familiar outline.|Each view carries its own ruler.|The second span looks much larger.|Could both pictures show the same length?',
  ['View B shows twice the cell span and twice the span for the same bar label. Its real length is…','the same.','twice as long.','half as long.','The two ratios match.','Calculate each ratio separately.'],
  ['If two measurements agree, do they uniquely identify the cell?','No, different cells can share a length.','Yes, size is a unique identifier.','Yes, if the pictures differ in color.','Length is one feature among many.','Ask what else could match.'],
  ctrl('pair','Pair of images','Amber','Cyan','Violet'),ctrl('zoom','View B scale','Equal','One and a half times','Twice'),
  scaleNote+' Each bar is four micrometers. The left view A always shows a twelve micrometer cell. Compare the independently calibrated right view B. A length agreement alone cannot identify the cell.',
  'Find a pair that looks different yet agrees after calibration. Then find a real size mismatch.',
  (a,b,p)=>{
    const z=1+b/2,l=[12,8,16][a],x=12*7,y=l*7*z;
    const g=[132,457].map((cx,j)=>label(cx,92,j?'View B':'View A',B,24)+soma(cx,168,j?y:x,p)+
      beam(cx-14*(j?z:1),246,28*(j?z:1),p,j?A:T)+label(cx,285,'4 µm',W,22)).join('');
    return device('Calibrate each view',g,'A   12 µm     ·     B   '+l+' µm',
      rows([['A span / bar',x+' / 28'],['B span / bar',y+' / '+28*z],['A length (µm)',12],['B length (µm)',l],['Length agrees?',yes(l===12)]]));
  },
  [lengthQ('A cell spans 90 drawing units beside a 30-unit bar marked 4 µm. Estimated length?',12,'Three bar lengths correspond to twelve micrometers.','Use the bar in this image.'),
   Q(1,'A second cell spans 180 drawing units beside a 60-unit bar marked 4 µm. What agrees?', 'The inferred lengths','The displayed spans','The drawing magnifications','Both images show three bars across the cell.','Compare ratios rather than raw pixels.')],
  i=>{
    const n=i+40,k=(i%3-1)*10,w=2*(n+k);
    return work('Both bars mean 5 µm. A spans '+n+' units with a 20-unit bar. B spans '+w+' units with a 40-unit bar.',
      lengthQ('Length of A?',n/4,'A covers its span divided by twenty bars.','Use the first scale.'),
      lengthQ('Length of B?',w/8,'Use the forty-unit bar with B.','Calibrate independently.'),
      binary(i,'Do these estimates agree exactly?',k===0,'Match both lengths in the same physical unit.','Compare after conversion.'));
  },
  i=>{
    const a=i+33,b=a+(i%2?1:5);
    return work('A spans '+a+' units beside a 10-unit bar representing 2 µm. B spans '+2*b+' units beside a 40-unit bar representing 4 µm. Each estimated length has an inclusive allowance of 0.2 µm on either side.',
      lengthQ('Central estimate for B?',b/5,'Convert the span in B using its own bar.','Read the forty-unit scale.'),
      lengthQ('Absolute difference of the central length estimates?',(b-a)/5,'Each view has its own conversion factor. Compare the estimates in micrometers.','Use both bar labels.'),
      binary(i,'Do the two allowed intervals overlap?',b-a<=2,'The gap must be no more than the sum of both allowances.','Include both sides of the uncertainty.'),
      Q(i,'Would an overlap establish a unique cell identity?','No, many cells can share a size.','Yes, the two images must be identical.','Yes, unless the bar labels match.','Agreement on one dimension leaves other features unresolved.','Distinguish compatibility from identity.'));
  },[[0,0],[0,1],[0,2],[1,1]]);


 // Division of labor. Illustrations describe existing records only.
 const atlasTag=(x,y,k=1)=>group(x,y,path('M-12 0Q-6 -10 0 0T12 0',A,4)+disk([13,0],3,A,'none'),k);
 const packets=(ask,n,why,clue)=>N(ask,n,'symbols',why,clue);
 function golgi(x,y,s=1){
   return group(x,y,repeat(5,k=>path('M-42 '+(-36+k*16)+'q42 27 84 0',k===4?A:green,9))+
     disk([52,16],7,teal,T)+disk([-51,-30],8,teal,T),s);
 }
 function reticulum(x,y,s=1){
   return group(x,y,repeat(3,k=>path('M-39 '+(-23+k*19)+'Q-19 '+(-45+k*19)+' 4 '+(-25+k*19)+'T44 '+(-26+k*19),T,8)+
     repeat(4,j=>disk([-32+j*19,-35+k*19+5*Math.sin(j*2)],4,A,'none'))),s);
 }
 const locationQ=(i,where)=>Q(i,'Which structure encloses the archive symbols?',where?'Nuclear envelope':'No nuclear envelope in this diagram',where?'No nuclear envelope in this diagram':'Nuclear envelope','Golgi stack','An enclosing double contour around genetic material identifies the nucleus in this atlas.','Use the archive location in the description.');
 install(21,'The inner archive','Distinguish nuclear genetic material, message copies and the boundary between compartments.',
  'Find the archive inside its double outline.|Watch the smaller gold messages.|A pore connects the two regions.|Which symbols stay inside the nucleus?',
  ['In this model, must the nuclear archive leave when a message appears outside?','No, a separate message can leave.','Yes, the whole nucleus moves.','Yes, the archive becomes a pore.','A message and its source are separate objects.','Distinguish a copy from the stored record.'],
  ['Which structure joins the two sides of the nuclear envelope?','Nuclear pore','Outer cell wall','Chloroplast','Nuclear pores support selective exchange across the envelope.','Locate the gap in the double contour.'],
  ctrl('log','Archive record','A','B','C'),rangeControl('page','Illustrated moment','First','Middle','Last'),
  model+'The violet loop stands for nuclear DNA. Gold waves represent message copies. A pore marks their route to the cytoplasm. Each page shows the same copies in different places. The archive remains inside. The diagram omits other cellular DNA and transport details.',
  'Compare the number of messages inside and outside. Check whether the total changes as their locations change.',
  (a,b,p)=>{
    const total=2*(a+1),out=b*(a+1);
    const g=disk([137,177],91,'#243454',V,4)+disk([137,177],83,'none',V,2)+
      path('M80 156C68 207 135 114 130 158S96 189 105 217S76 210 80 156Z',V,5)+
      rect(210,160,26,34,4,K,T,3)+arrow(199,177,60*p,0,T,3)+
      repeat(total-out,j=>atlasTag(152+31*(j%2),138+38*Math.floor(j/2),.82))+
      repeat(out,j=>atlasTag(276+34*(j%2),139+38*Math.floor(j/2)))+
      label(133,295,'Nucleus',V,22);
    return device('Messages and a nuclear pore',g+info(483,[['Inside',total-out],['Outside',out]]),
      'Archive record   '+'ABC'[a]+'    ·    '+total+' messages',rows([['Record','ABC'[a]],['Inside messages',total-out],['Outside messages',out],['Archive location','Nucleus'],['All messages',total]]));
  },
  [packets('Six message symbols were drawn. Four are now outside the nucleus. How many remain inside?',2,'Four of the six have changed location.','Account for the same six marks.'),
   Q(1,'Which feature would keep the original record in view?','The DNA loop inside the double contour','The number of messages outside','The color of the background','The archive symbol remains in the nucleus.','Use the image legend.')],
  i=>{
    const n=2*i+6,k=2+i%4;
    return work('An atlas page shows '+n+' message copies. '+k+' are outside a double contour that encloses the archive. All copies are either inside or outside.',
      packets('How many are inside the contour?',n-k,'Subtract the outside copies from the total.','Classify every symbol exactly once.'),locationQ(i,true));
  },
  i=>{
    const n=i+4,k=i%4+1;
    return work('An early page shows '+n+' message marks inside a nucleus and '+k+' outside. Later the inside count falls to '+k+'. Both pages show the same set of marks.',
      packets('How many are outside on the later page?',n,'The total stays fixed across the two pages.','Find the original total before subtracting.'),
      Q(i,'Does the new distribution establish that DNA was lost?','No, message movement does not remove the archive.','Yes, every message is the original archive.','Yes, the nucleus leaves with every copy.','These marks stand for messages. The archive is a separate object.','Track the identity of each symbol.'));
  },[[0,0],[1,0],[1,1],[1,2]]);

 const organs=['Mitochondrion','Golgi stack','Chloroplast'];
 const buildOrg=(k,x,y,s)=>k===0?mito(x,y,s,-18):k===1?golgi(x,y,.7*s):chlor(x,y,s,12);
 const organQ=(i,k)=>Q(i,'Which organelle fits the illustration?',organs[k],...organs.filter((_,j)=>j!==k),'Folded inner membranes depict mitochondria. Curved sorting stacks depict the Golgi apparatus. Green stacks within an envelope depict chloroplasts.','Compare the internal structures and the described job.');
 const clues=['folded inner membranes and a role in aerobic energy transfer','curved stacks with cargo leaving in small carriers','internal green stacks and a role in photosynthesis'];
 install(22,'Three internal landmarks','Use structure and function together to identify organelles in an illustrated atlas.',
  'Look inside these three small landmarks.|Follow the folds inside the first.|Compare the curved stack with green disks.|Which job fits each illustrated structure?',
  ['Which structure is associated with photosynthesis in the Leaf model?','Chloroplast','Golgi apparatus','Nuclear pore','Chloroplasts hold the light-capturing machinery.','Find the stacked green disks.'],
  ['Can a drawing of many mitochondria tell us an exact energy transfer rate?','No, the inventory does not measure a rate.','Yes, each produces the same fixed output.','Yes, their outline determines it.','An organelle count and a measured rate are different observations.','Check whether the drawing contains any timing evidence.'],
  ctrl('panel','Cell panel','A','B','C'),ctrl('focus','Focus',...organs),
  model+'The three panels show plant-like examples. A folded inner membrane marks a mitochondrion, associated with aerobic energy transfer. The curved Golgi stacks sort cargo. Green stacks inside chloroplasts depict sites involved in photosynthesis. Counts describe only the displayed pictures.',
  'Switch focus within one panel. Then compare the same organelle across panels and check which evidence describes function.',
  (a,b,p)=>{
    const count=[1+a,1+(a+1)%3,1+(a+2)%3];
    const g=slab(28,73,311,214,'#13364b',green)+repeat(3,k=>{
       const y=112+68*k;
       return (k===b?rect(37,y-30,292,60,12,'#203e51',A,3):'')+
         repeat(count[k],j=>buildOrg(k,85+96*j,y,k===b?.79+.08*p:.59));
    });
    return device('Fictional panel   '+'ABC'[a],g+info(487,[['Marked group',organs[b]],['Visible count',count[b]]]),
      ['Energy transfer','Cargo sorting','Photosynthesis'][b],rows([['Panel','ABC'[a]],['Focus',organs[b]],['Count',count[b]],['Function',['Aerobic energy transfer','Cargo sorting','Photosynthesis'][b]]]));
  },
  [Q(0,'Which organelle appears as curved stacks sorting cargo?','Golgi stack','Chloroplast','Mitochondrion','The model uses curved layers for the Golgi apparatus.','Follow the sorting role.'),Q(1,'Which observation supports a mitochondrion label?','An inner membrane with folds','An entire cell inside a green compartment','A missing cell outline','Folds are a standard feature of the illustrated inner mitochondrial membrane.','Look inside the organelle.')],
  i=>{
    const n=i+4,k=i%3;
    return work('An illustrated atlas has '+n+' panels, each containing two marked structures with '+clues[k]+'.',
      organQ(i,k),N('How many marked structures are pictured?',2*n,'structures','Both marks belong to each illustrated panel.','Each panel shows two symbols.'));
  },
  i=>{
    const n=i+10,h=2+i%4,k=(i+1)%3;
    return work('An atlas records '+n+' organelles with '+clues[k]+'. The new page is a tighter crop and omits '+h+' of them.',
      organQ(i,k),N('Count within the new crop?',n-h,'structures','The crop retains the original count minus the hidden symbols.','Count only the visible part.'),
      Q(i,'Does this lower count prove a loss of function in the cell?','No, the displayed region changed.','Yes, a crop removes organelles from the cell.','Yes, every visible count equals a rate.','The same underlying drawing can give different counts under different framing.','Look at how the images differ.'));
  });
 install(23,'Inside a carrier','Use membrane outlines to distinguish cytoplasm around a carrier from the space enclosed by it.',
  'A small carrier crosses the picture.|Trace its outline around the cargo.|Several more marks lie beyond that edge.|Which marks share the same compartment?',
  ['A mark sits inside a sealed vesicle in the cytoplasm. Is it in the surrounding cytosol?','No, a membrane separates the two spaces.','Yes, all material inside a cell is in cytosol.','Yes, all outlines are decorative.','The vesicle encloses its own internal space.','Trace the membrane around that mark.'],
  ['What is the lumen of the illustrated carrier?','The space inside its enclosing membrane','The space outside the cell','The nuclear archive','The word refers to the interior space of the carrier.','Follow the closed contour.'],
  ctrl('plate','Drawing','A','B','C'),ctrl('region','Highlight','Left lumen','Right lumen','Cytosol'),
  model+'The lumen is the space inside a carrier. Cytosol here is the fluid outside these two carriers but inside the cell. Each symbol lies in exactly one space. Highlighting is a viewing tool. The symbol inventory stays fixed within one drawing.',
  'Count the marks enclosed by both carriers. Compare them with the marks in the surrounding cytosol.',
  (a,b,p)=>{
    const n=[a+1,3-a,2+a],coords=[[[84,173],[109,192],[114,157]],[[255,163],[285,176],[257,197]],[[179,148],[177,191],[152,224],[220,125]]];
    const g=ellipse(184,177,159,89,b===2?'#295364':'#102e4c',b===2?A:T,4)+
      repeat(2,k=>disk([k?265:102,177],43,b===k?purple:K,b===k?A:B,4))+
      repeat(3,k=>repeat(n[k],j=>disk(coords[k][j],k===b?6+3*p:5,k===b?A:W,K)));
    return device('Compartment map   '+'ABC'[a],g+info(489,[['Highlighted',['Left lumen','Right lumen','Cytosol'][b]],['Marks',n[b]]]),
      'Total visible   '+sum(n),rows([['Drawing','ABC'[a]],['Inside left',n[0]],['Inside right',n[1]],['In cytosol',n[2]],['Highlight',['Left','Right','Cytosol'][b]],['Highlighted marks',n[b]]]));
  },
  [packets('Seven marks are drawn. Two are inside the first carrier and three in the second. How many remain in the surrounding cytosol?',2,'Subtract both enclosed groups.','Count the two lumens separately.'),
   Q(1,'What would establish a genuinely separate space in this drawing?','A closed membrane around the group','Identical color alone','A short distance between two dots','Close positions can still lie on opposite sides of a membrane.','Trace the outline.')],
  i=>{
    const n=i+9,h=2+i%3;
    return work('The entire cell view shows '+n+' cargo symbols. Two nonoverlapping vesicles each enclose '+h+'. The remaining symbols float in cytosol.',
      packets('How many are in cytosol?',n-2*h,'Subtract both vesicle inventories.','Two compartments have the same count.'),
      Q(i,'Which separates a vesicle interior from cytosol?','A vesicle membrane','A scale bar','The edge of the screen','The closed vesicle boundary defines its lumen.','Look for a physical boundary.'));
  },
  i=>{
    const n=i+5,k=i%4+1;
    return work('The symbol counts in two separate vesicle lumens are '+n+' and '+k+'. A later drawing shows one continuous lumen containing both sets. The original cytosol had '+(n+k+1)+' symbols. No symbol changed sides relative to a membrane.',
      packets('How many symbols now share the continuous lumen?',n+k,'Both enclosed sets now share a space.','Combine the two interior counts.'),
      Q(i,'Do those marks now share an open space with cytosolic marks?','No, the combined lumen is still enclosed.','Yes, one lumen always connects to cytosol.','Yes, the larger set must escape.','Connections between enclosed spaces do not imply an opening to the surrounding fluid.','Check which spaces actually joined.'));
  },[[0,0],[1,0],[1,1],[1,2]]);

 const routeNames=['Rough ER','Golgi','Carrier','Surface'];
 const routeQ=(i,k)=>Q(i,'Which stop follows in this route?',routeNames[k+1],routeNames[k],routeNames[(k+2)%4],'This simplified sequence is rough ER, Golgi, carrier and surface. It omits intermediate transport steps.','Move forward by one arrow in the declared sequence.');
 install(24,'Cargo to the surface','Follow a secreted cargo symbol through a simplified endomembrane diagram and distinguish cargo from archive information.',
  'A cargo symbol enters the folded network.|Follow it toward the curved stack.|A round carrier comes into view.|Where does the cargo appear next?',
  ['What is moving in this diagram of the secretory pathway?','A cargo symbol','The whole nucleus','The cell wall','The diagram follows one class of cargo, separate from the information used to make it.','Read the legend for the moving dot.'],
  ['Which landmark is associated with sorting cargo for onward transport?','Golgi apparatus','Outer scale bar','A chloroplast','The Golgi apparatus helps sort and package cargo.','Look for the curved stacks.'],
  ctrl('story','Archive strip','A','B','C'),rangeControl('stage','Selected panel',...routeNames),
  model+'The diagram follows one kind of secreted protein. It enters the rough endoplasmic reticulum (ER), passes through the Golgi apparatus, travels in a carrier and reaches the cell surface. Small transport steps are omitted. Amber marks represent conserved cargo in each strip.',
  'Follow a strip from the rough ER to the surface. Change the strip and compare cargo marks at the same stop.',
  (a,b,p)=>{
    const n=a+1,x=[69,205,339,472],y=170;
    const g=reticulum(69,y)+golgi(205,y,.83)+disk([339,y],39,teal,T,3)+
      seg([461,105],[461,233],T,5)+seg([472,105],[472,233],T,5)+
      repeat(3,j=>arrow(x[j]+47,y,x[j+1]-x[j]-94,0,B,3))+
      repeat(4,j=>label(x[j],264,routeNames[j],b===j?A:B,21))+
      arrow(x[b],82,0,29+10*p,A,4)+repeat(n,j=>diamond([x[b]+(j-(n-1)*.5)*20,y+8*Math.sin(p*Math.PI)],A))+
      label(570,155,'Cargo',B,21)+label(570,197,n,W,30);
    return device('One illustrated cargo route',g,routeNames[b]+'    ·    '+n+' cargo marks',
      rows([['Strip','ABC'[a]],['Stop',routeNames[b]],['Cargo marks',n],['Next panel',routeNames[b+1]||'End of strip']]));
  },
  [Q(1,'In this route, which stop follows the Golgi stack?','Carrier','Nucleus','Rough ER','The outbound carrier appears after the sorting stack.','Follow the arrows toward the surface.'),
   packets('Three conserved cargo symbols appear in the first panel. How many distinct symbols have been tracked after all four views?',3,'Each panel shows the same three marks.','Do not count a new cargo object at every stop.')],
  i=>{
    const n=i+4,k=i%3;
    return work('An archive strip shows '+n+' cargo symbols at the '+routeNames[k]+' stop of the rough ER → Golgi → carrier → surface route. These same symbols appear once in each panel.',
      routeQ(i,k),packets('Across this four-panel strip, how many distinct cargo symbols are tracked?',n,'Every page follows the original set.','Separate unique identities from appearances.'));
  },
  i=>{
    const n=2*i+5,h=i%4+1;
    return work('The complete strip begins with '+n+' cargo marks in the rough ER. All pass through the Golgi. There, '+h+' '+(h===1?'remains':'remain')+' in a separate branch and the others continue to the surface in carriers. Each mark is accounted for once at the end.',
      packets('How many surface-bound marks should the carrier panel show?',n-h,'Subtract those retained in the other branch.','Separate the histories after sorting.'),
      Q(i,'Which observation contradicts this account?','More surface marks than entered the Golgi','A carrier between Golgi and surface','A separate group of retained marks','The model preserves each cargo mark. A larger output requires an unexplained source.','Compare the final inventory with the initial one.'));
  },[[0,0],[0,1],[0,2],[0,3]]);

 // Passive exchange in fictional, well-mixed compartments. Icons represent equal
 // abstract amount units. The time coordinate belongs to the illustration.
 const flow=(a,b)=>a>b?'Rightward':a<b?'Leftward':'Balanced';
 const directionQ=(i,which,a,b)=>Q(i,which,flow(a,b),...['Rightward','Leftward','Balanced'].filter(s=>s!==flow(a,b)),'Compare the two tendencies. A larger rightward contribution means a net gain on the right. Equal opposing contributions give zero net change.','Account for direction as well as amount.');
 const amt=(ask,n,why,clue)=>N(ask,n,'amount units',why,clue);
 const moves=(ask,n,why,clue)=>N(ask,n,'crossings',why,clue);
 const netNote='The two boxes contain an ideal neutral solute at fixed temperature. Assume well-mixed regions, no electrical or pressure difference and no active transport. Each mark represents one equal amount unit. ';
 function pool(left,right,p,split=.5){
   const x=33,y=78,w=330,h=163,mid=x+w*split;
   let g=rect(x,y,w,h,14,'#10304e',B,2)+rect(mid-4,y,8,h,4,teal,T,2);
   for(const [j,n] of [left,right].entries()){
     const edge=j?mid:x,length=j?w*(1-split):w*split;
     const cols=length>130?4:3,levels=Math.ceil(n/cols);
     g+=repeat(n,k=>{
       const t=p*Math.PI*2+2.7*k+j;
       const X=edge+14+(length-28)*((k%cols)+.5)/cols+4*Math.sin(t*1.9);
       const Y=y+9+(h-18)*(Math.floor(k/cols)+.5)/levels+4*Math.cos(t*.87);
       return disk([X,Y],6,T,K,1.5)+disk([X-1.7,Y-1.7],2,W,'none');
     });
   }
   return g;
 }
 function lanes(a,b,p,kind=false){
   const item=(x,y,c)=>kind?diamond([x,y],c):disk([x,y],6,c,K);
   return arrow(104,258,188,0,T,3)+arrow(292,284,-188,0,A,3)+
     repeat(a,k=>item(109+168*((p+k/a)%1),258,T))+
     repeat(b,k=>item(289-168*((p+k/b)%1),284,A));
 }
 install(31,'Motion and net change','Compare crossings in both directions and explain how movement continues at equilibrium.',
  'Two chambers share a permeable boundary.|Trace crossings in each direction.|Watch the difference between those counts.|What changes when the sides balance?',
  ['Two particles cross rightward and two cross leftward. Net change on the right?', 'Zero','Two more','Four more','The gains and losses cancel.','Count incoming and outgoing separately.'],
  ['At dynamic equilibrium, what remains possible?','Crossings in both directions','Only movement from the left','No particle movement anywhere','Equal expected flows can coexist with ongoing random motion.','Separate total movement from net change.'],
  ctrl('split','Initial left and right','9 and 3','6 and 6','3 and 9'),ctrl('view','View','At first','After one interval','Equilibrium mean'),
  netNote+'Here volumes are equal. One third of each starting amount crosses in the illustrated interval. The last panel shows long-run mean amounts and equal expected exchanges. Lanes below the boxes show both directions. The dots illustrate random movement. These are selected examples, not actual timings or exact counts in every interval.',
  'Follow one exchange, then inspect equilibrium. Switch the starting distribution and check whether equal mean amounts imply zero crossings.',
  (a,b,p)=>{
    const source=9-3*a,l=b===0?source:b===1?source-2*(1-a):6,forward=b===2?2:source/3,back=b===2?2:(12-source)/3;
    const g=pool(l,12-l,p)+lanes(forward,back,p);
    return device(['Initial amounts','After one exchange','Equilibrium   ·   began '+source+' / '+(12-source)][b],g+info(494,[['Left   /   right',l+'   /   '+(12-l)],['Net to right',sign(forward-back)]]),
      'Rightward   '+forward+'    ·    Leftward   '+back,rows([['Initial left',source],['View',['At first','One interval','Equilibrium mean'][b]],['Left amount',l],['Right amount',12-l],['Rightward',forward],['Leftward',back],['Net to right',forward-back]]));
  },
  [moves('Five marks cross rightward and three leftward. How many crossings in total?',8,'Add the counts to track total movement.','Both directions count.'),
   Q(1,'Equal expected crossings at equilibrium. What continues?', 'Random motion in both directions','A net gain on the right','A net gain on the left','Zero net transfer can include balanced movement.','Compare the total number of crossings with the signed difference.')],
  i=>{
    const a=i+4,b=a+i%3-1;
    return work('A drawing records '+a+' rightward crossings and '+b+' leftward crossings of one neutral solute during the same interval.',
      moves('How many crossings occurred in all?',a+b,'Both kinds contribute to the total.','Add the gross counts.'),
      directionQ(i,'Which describes the net transfer?',a,b));
  },
  i=>{
    const n=i+5,k=i%3;
    return work('A diagram of equal chambers starts with '+n+' solute units on the left. The left side loses '+(n-1)+' to the right and receives '+(n-1+k)+' back. These are counts of events, so one unit might cross more than once.',
      amt('Final amount on the left?',n+k,'Subtract departures and add arrivals.','Follow the left side alone.'),
      Q(i,'Can a brief imbalance alone disprove long-run dynamic equilibrium?','No, short random fluctuations can occur.','Yes, every interval must balance exactly.','Yes, equilibrium requires motion to stop.','Long-run averages can match despite brief fluctuations.','Compare one observation with an expectation.'));
  },[[0,0],[0,1],[0,2],[1,2]]);

 const concentration=(ask,n,why,clue)=>N(ask,n,'units per volume',why,clue);
 const osmotic='Compare two ideal dilute solutions of the same noncrossing neutral solute. The membrane admits water only. Temperature and initial pressure are equal. Water initially moves on balance toward the higher solute concentration. Later changes in volume or pressure are outside this drawing.';
 install(32,'The water-only boundary','Predict initial net water movement and distinguish it from movement of a solute.',
  'The small marks stand for dissolved material.|This boundary lets water cross.|Compare both sides before volumes change.|Which way might water move on balance?',
  ['Two equal volumes differ in trapped solute. At equal initial pressure, water tends to move toward…','the higher solute concentration.','the lower solute concentration.','the larger label.','More noncrossing solute lowers the water chemical potential in this ideal comparison.','Identify which substance can cross.'],
  ['Why does the trapped solute remain on its side?','The boundary is impermeable to that solute.','Water cannot move.','Every solute is stationary in water.','Random motion in each region differs from crossing the membrane.','Check which species has a path.'],
  rangeControl('left','Left solute units','2','4','6'),rangeControl('right','Right solute units','2','4','6'),
  osmotic+' Each side starts with one volume unit. Dots represent solute. The lower lines show the initial tendency of water. Balanced arrows mean zero predicted net flow.',
  'Compare equal sides with an unequal pair. Reverse which side has more trapped solute and identify the initial water direction.',
  (a,b,p)=>{
    const l=2+2*a,r=2+2*b,way=flow(r,l);
    const g=pool(l,r,p)+(a===b?lanes(1,1,p,true):arrow(a>b?278:116,273,(a>b?-1:1)*(80+p*90),0,A,6));
    return device('Water can cross   ·   solute stays',g+info(494,[['Solute   L / R',l+'   /   '+r],['Net water',way]]),
      'Equal starting volumes',rows([['Left level',l],['Right level',r],['Initial net water',way],['Net solute transfer',0]]));
  },
  [directionQ(1,'Equal volumes start at equal pressure. Left level 2, right level 6. Initial net water movement?',6,2),
   Q(1,'If pressure differs, can the same simple comparison settle the direction?','No, pressure can oppose or assist flow.','Yes, only solute level matters.','Yes, water never responds to pressure.','A pressure difference can change the water balance.','Review the equal-pressure condition.')],
  i=>{
    const l=i+6,r=l+2*(i%3-1);
    return work('Water alone crosses at equal initial pressure. Equal volumes contain '+l+' and '+r+' units of the same trapped solute, left and right. Assume ideal dilute solutions.',
      amt('Absolute difference in trapped amounts?',Math.abs(l-r),'Use the magnitude of the gap.','Subtract the smaller amount.'),
      directionQ(i,'Initial net water movement?',r,l),
      amt('Total trapped solute after water moves or exchanges?',l+r,'No solute crosses the external boundary or disappears.','Identify the conserved inventory.'));
  },
  i=>{
    const l=i+4,r=l+i%3-1;
    return work('At equal initial pressure a water-only boundary separates two dilute solutions of the same trapped solute. Left has '+2*l+' units in 2 volume units. Right has '+3*r+' in 3 volume units.',
      concentration('Left concentration?',l,'Divide amount by volume.','Use the left volume.'),
      directionQ(i,'Initial net water movement?',r,l),
      Q(i,'Why can total solute counts be misleading?', 'Volumes differ, so concentrations must be compared.','Only the taller number has physical meaning.','The solute crosses instead of water.','The same amount can have different concentrations in different volumes.','Compare amount per unit volume.'));
  },[[0,0],[2,0],[2,2],[0,2]]);

 const gateNote='The chambers have equal fixed volumes. Circle and diamond marks stand for two different neutral solutes. An open route allows passive exchange only for the matching symbol. Compare each concentration separately. A blocked route has zero crossings, while an open balanced route can have crossings both ways.';
 const matrixWay=(i,passed,l,r)=>Q(i,'What explains this solute’s net result?',passed?(l===r?'An open route with matched concentrations':'An open route with a concentration difference'):'A blocked route despite a concentration difference',
   passed?'A blocked route':'An open route with matched concentrations',passed?(l===r?'An open route with a concentration difference':'An open route with matched concentrations'):'An open route with a concentration difference','A net transfer requires both a path and a difference here.','Check the route before interpreting the amounts.');
 install(33,'Two symbols at one gate','Compare selective permeability and concentration gradients for two independent solutes.',
  'Circles and diamonds share two chambers.|Each kind has its own pattern.|Follow the matching openings in the divider.|Which difference has a path across?',
  ['More circles are on the left. Only diamonds can cross. Net circle movement?', 'Zero','Rightward','Leftward','There is no route for circles in this drawing.','Look for an available opening.'],
  ['If the total counts match across chambers, must each solute balance?','No, the composition can still differ.','Yes, equal totals imply equal components.','Yes, both solutes always move together.','Opposing differences can cancel in the combined count.','Count each kind separately.'],
  ctrl('mix','Left and right circles','5 and 1','3 and 3','1 and 5'),ctrl('open','Open to','Circles','Diamonds','Both'),
  gateNote+' The diamond population is fixed at four on the left and two on the right. The top half depicts circles. The lower half depicts diamonds. A solid bar blocks a route. A hollow outline in a gap marks the allowed shape and is excluded from the count.',
  'Switch the allowed symbol while keeping counts fixed. Open both and compare the net directions of the two solutes.',
  (a,b,p)=>{
    const l=5-2*a,r=6-l,u=b===1?'Blocked':flow(l,r),v=b===0?'Blocked':flow(4,2);
    const g=slab(28,81,316,196,'#102f4a',B)+repeat(2,j=>{
      const y=128+j*100,on=j===0?b!==1:b!==0;
      const row=repeat(2,k=>repeat(j?(k?2:4):(k?r:l),h=>{
        const xy=[(k?227:55)+39*(h%3)+4*Math.sin(6*p+h),y-15+33*Math.floor(h/3)+4*Math.cos(5*p+h)];
        return j?diamond(xy,A):disk(xy,8,T,K);
      }));
      return row+seg([185,y-44],[185,y-16],V,5)+seg([185,y+16],[185,y+44],V,5)+
        (on?(j?path('M185 '+(y-9)+'l9 9 -9 9 -9 -9Z',A,2):disk([185,y],8,'none',T)):seg([185,y-17],[185,y+17],W,5));
    });
    return device('Independent paths',g+info(489,[['Circles',u],['Diamonds',v]]),
      'Circles   '+l+' / '+r+'    ·    Diamonds   4 / 2',rows([['Circles left / right',l+' / '+r],['Diamonds left / right','4 / 2'],['Open to',['Circles','Diamonds','Both'][b]],['Circle tendency',u],['Diamond tendency',v]]));
  },
  [directionQ(1,'Circles have an open route. Equal volumes contain two circles left and six right. Net circle transfer?',2,6),
   Q(1,'The diamond route is closed. What follows?', 'No diamonds cross the divider.','Diamonds stop moving within each chamber.','Circles can no longer move.','This closure applies only to diamond crossings.','Separate motion within one region from exchange.')],
  i=>{
    const l=i+5,r=l+1+(i%3),ok=i%2===0;
    return work('Equal volumes. Neutral circles number '+l+' on the left and '+r+' on the right. The circle route is '+(ok?'open':'closed')+'. The diamond route is open.',
      amt('Total circle amount?',r+l,'Count the same solute in both chambers.','Ignore diamonds.'),
      directionQ(i,'Net passive circle tendency?',ok?l:0,ok?r:0),matrixWay(i,ok,l,r));
  },
  i=>{
    const l=i+5,r=l+i%3-1;
    return work('Both ideal solutes can cross independently. Each equal-sized chamber contains '+(l+r)+' units total. Circles account for '+l+' units on the left and '+r+' on the right. The rest are diamonds.',
      amt('Diamonds on the left?',r,'The two groups exhaust the left inventory.','Subtract the left circles.'),
      directionQ(i,'Net diamond tendency?',r,l),
      matrixWay(i,true,r,l));
  },[[0,0],[0,1],[0,2],[1,2]]);

 install(34,'Equal levels, unequal amounts','Predict a final distribution from volume and conservation, then explain continuing exchange.',
  'One chamber widens while another narrows.|Move the same marks between them.|Compare amounts per unit of space.|What would a balanced picture contain?',
  ['A neutral solute can move between fixed volumes one and two. At equal concentrations the wider region holds…','twice as much.','the same amount.','half as much.','Amount equals concentration times volume.','Compare the spaces available.'],
  ['If both concentrations are equal, does the number of crossings have to be zero?','No, both directions can still have traffic.','Yes, all motion must stop.','Yes, the divider becomes sealed.','At dynamic equilibrium opposing expected transfers cancel.','Compare exchange with net change.'],
  ctrl('volume','Volumes left and right','1 and 1','1 and 2','2 and 1'),rangeControl('start','Initial amount on left','16','12','8'),
  netNote+'The total is twenty-four. Moving the control reassigns marks without changing the inventory. At equilibrium the common concentration is total amount divided by total volume. The illustration shows the starting amounts. The lanes represent possible movement in both directions, without assigning rates. Signed net change is final minus initial on the right.',
  'Balance the unequal chambers. Move marks between them and compare the sign of the predicted change with the concentration difference.',
  (a,b,p)=>{
    const vl=a===2?2:1,vr=a===1?2:1,l=16-4*b,r=24-l,c=24/(vl+vr),z=vr*c-r;
    const g=pool(l,r,p,vl/(vl+vr))+lanes(1,1,p);
    return device('Initial amounts   ·   open path',g+info(492,[['Final   L / R',c*vl+'   /   '+c*vr],['Right change',sign(z)]]),
      'Initial levels   '+format(l/vl)+'    /    '+format(r/vr),rows([['Volumes L / R',vl+' / '+vr],['Initial amounts L / R',l+' / '+r],['Initial levels L / R',format(l/vl)+' / '+format(r/vr)],['Equilibrium level',c],['Final amounts L / R',c*vl+' / '+c*vr],['Net change on right',z]]));
  },
  [amt('One and two volume units share 24 solute units. How many belong on the right at equilibrium if the right volume is two?',16,'The common level is eight. The right side holds two volume units.','Divide by combined volume first.'),
   Q(1,'Eight left and sixteen right in volumes one and two. What happens at equilibrium?', 'Equal expected exchanges in opposite directions','No mark can cross again','The left must gain until counts are equal','Both levels are eight per volume unit.','Check concentration before predicting net change.')],
  i=>{
    const n=i+5,x=n+i%3-1,y=3*n-x;
    return work('Only an ideal neutral solute crosses. The fixed left volume is one and the right volume is two. Initially '+x+' units are on the left and '+y+' on the right. No other forces act.',
      concentration('Common concentration at equilibrium?',n,'Share all units over the combined volume.','Add amounts before dividing.'),
      amt('Signed net change on the right by equilibrium?',2*n-y,'Multiply the common level by two, then subtract the initial right amount.','Use the volume on the receiving side.'),
      directionQ(i,'Initial net tendency?',x,y/2));
  },
  i=>{
    const n=i+7,k=2+i%3,h=1+Math.floor(i/3)%3,r=n*k+2*(i%3-1);
    return work('In a closed two-region drawing only the neutral solute can cross. Right volume is '+k+' and the total amount is '+(k+h)*n+'. Initially the right holds '+r+'. The common equilibrium concentration is '+n+' per volume unit. Volumes stay fixed.',
      N('Infer the left volume.',h,'volume units','Divide the total amount by the common level, then remove the right volume.','Infer total space before assigning either part.'),
      amt('Final right amount?',k*n,'Multiply its volume by the final level.','Only the common concentration is equal.'),
      amt('Net change in the left amount?',r-k*n,'In a closed pair, the gain on one side is the loss on the other.','Find the right change and reverse its sign.'),
      Q(i,'Does the common concentration imply that each mark stayed on its starting side?','No, individual marks can still cross.','Yes, equal levels preserve each identity in place.','Yes, fixed volumes prevent molecular motion.','A balanced average does not freeze individual marks.','Distinguish average conditions from individual paths.'));
  },[[0,0],[1,2],[1,0],[2,0]]);

 // Matter and energy are different ledgers. Energy shares are invented
 // accounting examples, never a biological yield or rate.
 const carbon=(ask,n,why,clue)=>N(ask,n,'carbon atoms',why,clue);
 const energy=(ask,n,why,clue)=>N(ask,n,'energy units',why,clue);
 const molecule=(ask,n,why,clue)=>N(ask,n,'molecules',why,clue);
 const atomRing=(x,y,n,sz,p)=>repeat(n,j=>disk([x+sz*Math.sin((2*j+p)*Math.PI/n),y+sz*Math.cos((2*j+p)*Math.PI/n)],7,A,K));
 const carbonNote='A gold circle denotes a carbon atom. Only carbon is counted. The other elements are omitted. Carbon in a gas still counts as matter. No atom becomes a unit of usable energy. ';
 install(41,'Where the carbon went','Account for individual carbon atoms as they change location or enter an unpictured pool.',
  'Gold dots mark the carbon inventory.|Some remain inside the cell outline.|Others appear in a gas outside.|Can every starting atom be traced?',
  ['A carbon atom leaves a cell in carbon dioxide. Was it destroyed?','No, the gas carries it away.','Yes, it turned into heat.','Yes, gases contain no matter.','A change of location does not destroy the atom.','Include the exterior in your accounting.'],
  ['What must balance in a full carbon ledger?','Initial carbon plus arrivals equals final carbon plus departures.','Carbon atoms equal units of heat.','The number of molecules can never change.','Atoms remain even when they form different molecules.','Follow one element across the boundary.'],
  ctrl('pool','Starting carbon','6','9','12'),rangeControl('gas','Carbon in outgoing gas','1','3','5'),
  carbonNote+'There is no incoming carbon during this interval. The left disk depicts the final cell. Each outgoing carbon dioxide molecule contains one carbon atom and two oxygen atoms.',
  'Compare the outgoing gas and retained carbon at fixed starting amount. Change the starting pool and reconcile the complete ledger.',
  (a,b,p)=>{
    const n=6+3*a,k=1+2*b;
    const g=disk([132,177],84,'#123449',T,4)+atomRing(132,177,n-k,56,p)+arrow(214,177,49*p,0,A)+
      repeat(k,j=>group(309,109+34*j,disk([0,0],9,A,K)+disk([-16,0],8,red,K)+disk([16,0],8,red,K)));
    return device('Carbon inside and beyond',g+info(493,[['Retained',n-k],['In gas',k]]),
      'Original carbon count   '+n,rows([['Starting C',n],['C in outgoing gas',k],['C remaining',n-k],['Carbon accounted for',n]]));
  },
  [carbon('A cell drawing begins with 12 carbon atoms. Four carbon dioxide molecules leave. No arrivals. Carbon remaining?',8,'One carbon is carried by each departing gas molecule.','Count the carbon in each molecule.'),
   Q(1,'Do six carbon atoms appearing in gas establish the amount of heat released?','No, a separate energy account is needed.','Yes, one atom always equals one heat unit.','Yes, gases have no chemical energy.','An atom tally alone does not state the energy transfer.','Check the units of the inventory.')],
  i=>{
    const n=i+4,k=1+i%3;
    return work('An illustrated cell begins with '+n+' carbon atoms. It receives '+k+' three-carbon molecule'+(k===1?'':'s')+'. Two carbon dioxide molecules leave. No other carbon crosses.',
      carbon('Final carbon inventory?',n+3*k-2,'Add the incoming atoms and subtract outgoing carbon.','Use atoms per molecule.'),
      Q(i,'Why count the gas outside?', 'It carries the missing carbon across the boundary.','It converts atoms directly to energy.','It cancels all incoming molecules.','Carbon dioxide belongs in the material balance.','Identify the element being traced.'));
  },
  i=>{
    const n=2*(i+8),k=1+i%4;
    return work('A whole drawing has '+(2*n+k)+' carbon atoms at first. Later '+n+' are inside the cell and '+k+' '+(k===1?'is':'are')+' in outgoing gas. The rest are in an unpictured pool of two-carbon molecules. No carbon left the whole scene. Each molecule in the pool has two carbon atoms.',
      molecule('How many two-carbon molecules belong in the missing pool?',n/2,'Subtract both known pools, then group the remaining atoms in twos.','Find the missing carbon before counting molecules.'),
      Q(i,'Does the carbon ledger alone identify this compound?','No, multiple compounds have two carbons.','Yes, every atom count identifies a unique compound.','Yes, a missing pool must be a gas.','The ledger records carbon counts and omits other structural information.','Consider what the ledger leaves out.'));
  });

 const accounting='The illustration tracks a fictional energy budget over a completed interval. Energy released from a chemical store is allocated to work, a net increase in another store and heat transferred to the surroundings. The three categories do not overlap. The drawing does not specify a real yield.';
 function budget(total,used,held,p){
   const stack=[used,held,total-used-held],color=[T,V,A];
   let g=slab(38,88,289,43,marine)+beam(42,150,280,p,W);
   stack.forEach((n,j)=>{
     const x=42+280*sum(stack.slice(0,j))/total;
     if(n)g+=rect(x,93,n*280/total,33,5,color[j],K);
     const cx=79+j*102;
     g+=arrow(cx,158,0,42*p,color[j],4)+label(cx,231,stack[j],color[j],29)+label(cx,267,['Work','Store','Heat'][j],B,22);
   });
   return g;
 }
 install(42,'A changing energy store','Separate work, stored energy and heat and reconcile them with the energy available.',
  'A chemical store supplies this diagram.|Some energy appears as work.|Another share remains in a store.|Which transfer completes the energy record?',
  ['A cell transfers some energy as heat. Where is that energy counted?','In the surroundings','Nowhere, it disappeared','As additional carbon atoms','Energy transferred out still enters the surroundings.','Expand the boundary of the account.'],
  ['Why avoid counting the same intermediate energy as both stored and spent?','That would count one transfer twice.','Storage creates new energy.','Work has no energy cost.','This budget uses net storage change over one interval.','Keep the categories disjoint.'],
  rangeControl('work','Work recorded','2','4','6'),rangeControl('held','Net storage increase','0','2','4'),
  accounting+' ATP can link energy-releasing processes to cellular work. A temporary transfer through ATP is not a second independent source.',
  'Keep storage fixed and vary the reported work. Then compare two storage entries for the same work.',
  (a,b,p)=>{
    const u=2+2*a,h=2*b,q=12-u-h;
    return device('One energy budget',budget(12,u,h,p)+info(490,[['Available',12],['Accounted for',u+h+q]]),
      'Net storage   '+h+'    ·    Heat   '+q,rows([['Released',12],['Work',u],['Storage increase',h],['Heat out',q],['Unassigned',12-u-h-q]]));
  },
  [energy('Twelve energy units are released. Four do work and two remain stored. How much leaves as heat?',6,'Subtract work and net storage.','Use all three destinations.'),
   Q(1,'What can transfer energy between processes in a cell?','ATP','A scale bar','A drawing caption','ATP can couple energy transfer to work.','Choose a molecule.')],
  i=>{
    const n=i+10,m=2+i%4,k=i%4;
    return work('Over one interval a chemical store releases '+n+' energy units. Work requires '+m+' and net storage increases by '+k+'. All remaining energy leaves as heat.',
      energy('Heat transfer to the surroundings?',n-m-k,'Balance all three destinations.','Account for net storage as well as work.'),
      Q(i,'What has happened to this heat energy?','It left the cell and entered its surroundings.','It was destroyed.','It became missing atoms.','Heat is a transfer across the boundary.','Include the surroundings in the balance.'));
  },
  i=>{
    const n=6*i+5,m=2+i%3,k=i%4;
    return work('A cell record shows '+n+' energy units of work, '+m+' of heat out and a net storage increase of '+k+'. Two of the work units passed temporarily through an intermediate carrier. There are no other destinations.',
      energy('How much energy had to be supplied?',n+m+k,'Add the final destinations without counting the intermediate transfer twice.','The carrier is part of the path.'),
      Q(i,'Would an ATP tally alone determine this energy budget?','No, the transfer per event and the other flows are missing.','Yes, every tally gives the same energy value.','Yes, heat never crosses cell boundaries.','Counts require context to specify an energy transfer.','Consider what the observations measure.'));
  });

 const resp='The overall idealized equation for complete aerobic oxidation is C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O, with energy transferred. It describes net changes across many reactions. Actual cells also route carbon into other products. The diagram makes no claim about an exact ATP yield.';
 install(43,'A respiration ledger','Read a net respiration equation and distinguish oxygen molecules from oxygen atoms.',
  'Compare two sides of an atom ledger.|Carbon, hydrogen and oxygen each have entries.|Follow one element through the overall change.|Which counts must match across the arrow?',
  ['Which product carries the carbon in complete aerobic glucose oxidation?', 'Carbon dioxide','Oxygen gas','Water alone','The carbon appears in carbon dioxide in this net equation.','Find carbon on the product side.'],
  ['Why are oxygen atoms already present in glucose included?', 'Every source of oxygen atoms must enter the balance.','Only gases contain atoms.','Glucose contains no oxygen.','Both glucose and oxygen gas contribute to the input inventory.','Read every formula.'],
  ctrl('copy','Copies of the equation','1','2','3'),ctrl('atom','Trace','Carbon','Hydrogen','Oxygen'),
  resp+' The marks represent atoms of the selected element per equation copy. The two rows on each side distinguish the sources and destinations of atoms. Dot patterns show a single equation. Readouts count all copies.',
  'Trace oxygen atoms on both sides. Switch elements, then compare the same element across several equation copies.',
  (a,b,p)=>{
    const n=a+1,s=['Carbon','Hydrogen','Oxygen'][b],v=[[6,0,6,0],[12,0,0,12],[6,12,12,6]][b];
    const g=repeat(4,j=>{
      const x=j<2?43:374,y=j%2?216:109,c=j<2?T:A;
      return label(x+94,y-15,['Glucose','O₂','CO₂','H₂O'][j],B,23)+repeat(v[j],k=>disk([x+20+29*(k%6),y+11+24*Math.floor(k/6)],8,c,K))+
        (v[j]===0?label(x+94,y+30,'0',c,25):'');
    })+arrow(265,177,97*p,0,W,5);
    return device(s+'   ·   '+n+' × the ledger',g,'Total each side   '+n*(v[0]+v[1])+' atoms',
      rows([['Copies',n],['Element',s],['From glucose',n*v[0]],['From oxygen gas',n*v[1]],['In carbon dioxide',n*v[2]],['In net water',n*v[3]],['Inputs equal outputs?',yes(v[0]+v[1]===v[2]+v[3])]]));
  },
  [N('One glucose plus six oxygen molecules. Oxygen atoms on the input side?',18,'atoms','Glucose contributes six and six O₂ molecules contribute twelve.','Include oxygen from both inputs.'),
   Q(1,'What does the single arrow summarize?', 'Many reactions expressed as one net change','One collision that directly produces all the products','A count of mitochondria','An overall equation cancels intermediate steps.','Separate the net result from the mechanism.')],
  i=>{
    const n=i+3;
    return work('A page shows '+n+' complete copies of the idealized net aerobic glucose equation. Each copy has one glucose and six oxygen molecules as inputs.',
      molecule('How many carbon dioxide molecules appear in total?',6*n,'Each of the six carbon atoms per glucose ends in one CO₂.','Follow the carbon.'),
      Q(i,'Can this equation determine a fixed ATP count for a real cell?','No, it gives a net matter balance.','Yes, use the oxygen count as ATP.','Yes, one glucose always means one ATP.','Energy capture depends on processes not specified by this equation.','Check whether the net equation specifies ATP.'));
  },
  i=>{
    const n=i+3;
    return work('A set of complete net aerobic oxidation equations gives '+6*n+' carbon dioxide molecules and an equal number of net water molecules. Each glucose contains six carbon and six oxygen atoms.',
      molecule('How many glucose molecules are represented?',n,'The carbon appears in six single-carbon products per glucose.','Divide the carbon inventory into sixes.'),
      N('How many input oxygen atoms came from oxygen gas?',12*n,'atoms','Count oxygen in both products and subtract glucose oxygen. This is an inventory, not a mapping to individual products.','Account for two oxygens per CO₂ and one per water.'),
      Q(i,'Does this net tally identify the origin of each particular product atom?','No, it constrains totals without tracing identities.','Yes, each oxygen label is unique.','Yes, water has no oxygen atoms.','Several individual histories can share the same totals.','Distinguish atom counts from tracing individual atoms.'));
  });

 install(44,'The missing destination','Reconcile separate matter and energy records and identify an unexplained residual.',
  'A carbon record and an energy record.|One picture holds two different units.|Check the destinations on each line.|Does either record need another entry?',
  ['The carbon totals match. Does the heat entry have to be valid?', 'No, energy needs its own balance.','Yes, carbon and heat have identical units.','Yes, all balanced pictures are correct.','Element counts and energy transfers answer different questions.','Read the units on each ledger.'],
  ['What does a positive unassigned amount in a complete ledger indicate?','At least one entry is missing or inconsistent.','Conservation has stopped applying.','The spare energy must be carbon.','A residual flags a discrepancy without locating its cause.','Check the accounting before naming a cause.'],
  ctrl('record','Carbon record','Full','Two missing','Two extra'),ctrl('heat','Reported heat','3','5','7'),
  'An archive depicts a cell receiving twelve carbon atoms and sixteen energy units over one interval. All other starting and ending pools are unchanged except for the stated increases. Six carbon atoms remain in a new store. Work and net stored energy account for eight and three energy units. Compare reported totals with their respective inputs. A positive residual is unassigned input.',
  'Find a pair of balanced records. Hold one record steady while the other changes. Check whether equal and opposite errors across the rows can cancel.',
  (a,b,p)=>{
    const c=[6,4,8][a],q=3+2*b,cr=6-c,er=5-q;
    const g=repeat(2,j=>{
      const y=123+108*j,amount=j?11+q:6+c,limit=j?16:12;
      return label(98,y-18,j?'Energy':'Carbon',B,22)+seg([46,y+12],[346,y+12],D,7)+
        seg([46,y+12],[46+amount*15*p,y+12],j?A:T,10)+seg([46+limit*15,y-7],[46+limit*15,y+31],W,4);
    });
    return device('Inputs minus reported uses',g+info(493,[['Carbon gap',sign(cr)],['Energy gap',sign(er)]]),
      cr||er?'Review the records':'Both ledgers balance',rows([['Carbon input',12],['Gas carbon',c],['Retained carbon',6],['Carbon gap',cr],['Energy input',16],['Work and store','8 and 3'],['Heat',q],['Energy gap',er]]));
  },
  [energy('Energy supplied 16, work 8, net storage 3 and reported heat 7. Signed input minus uses?',-2,'The reported total is eighteen, two more than the input.','Retain the sign of the residual.'),
   Q(1,'Could two unassigned carbon atoms cancel that energy residual?', 'No, the units describe different quantities.','Yes, both use the number two.','Yes, carbon counts are units of heat.','Different ledgers cannot cancel each other numerically.','Check both dimensions.')],
  i=>{
    const n=i+12,k=4+i%3,z=i%3-1;
    return work('A fictional record has '+n+' carbon atoms entering and '+k+' leaving as carbon dioxide. All others stay in the cell. A separate record shows '+(n+8)+' energy units supplied, '+n+' used for work, three added to storage and '+(5+z)+' as heat out.',
      carbon('How much carbon should remain in the cell from this input?',n-k,'Subtract the carbon that left in gas.','Keep the carbon ledger separate.'),
      energy('Energy input minus all reported destinations?',-z,'Subtract work, storage and heat from energy supplied.','Account for the named store.'),
      binary(i,'Does the energy ledger close exactly?',z===0,'The residual must be zero.','Compare totals in the same units.'));
  },
  i=>{
    const n=i+6,h=2+i%5,r=i%3-1;
    return work('A record covers '+n+' complete copies of the ideal net aerobic glucose equation. Gas records claim '+(6*n+r)+' carbon dioxide molecules. The energy budget separately lists '+(n+5+h)+' units supplied, '+n+' of work and five stored. The balance left as heat.',
      carbon('Expected carbon input minus carbon in the reported gas?',-r,'Six carbon atoms enter per glucose. Each carbon dioxide carries one.','Compare the carbon counts before inspecting energy.'),
      energy('Inferred heat transfer out?',h,'Subtract work and the increase in the other store.','Use the energy figures only.'),
      molecule('Expected carbon dioxide molecules under the model?',6*n,'The ideal equation sends all six carbons of each glucose to CO₂.','Reconstruct the prediction independently of the report.'),
      Q(i,'What would a carbon mismatch establish?', 'The record and idealized model cannot both be complete and correct.','A definite cause of the discrepancy','A required change in the heat calculation','A discrepancy could reflect either a model assumption or a record error.','Separate finding a discrepancy from locating its source.'));
  },[[0,0],[0,1],[1,2],[2,0]]);

 // Cell histories. These records have relative ordering only. No time scale,
 // genetic sequence, experimental condition or growth instruction is modeled.
 const chrom=(ask,n,why,clue)=>N(ask,n,'chromosomes',why,clue);
 const copies=(ask,n,why,clue)=>N(ask,n,'DNA units',why,clue);
 const mitotic='Read these as fictional histories of ordinary mitotic divisions. Each daughter gets a complete chromosome set. The simplified record excludes loss, errors and cell fusion. ';
 function strands(x,y,n,p,paired=false,s=1){
   return group(x,y,repeat(n,j=>{
     const X=24*(j-(n-1)/2),tilt=5+2*Math.sin(2*Math.PI*p+j);
     return seg([X-tilt,-15],[X+tilt,15],T,6)+(paired?seg([X+tilt,-15],[X-tilt,15],A,6):'')+disk([X,0],4,W,K,1);
   }),s);
 }
 install(51,'One cycle in pictures','Separate DNA copying from chromosome separation and cell division.',
  'One picture shows the original chromosomes.|Another shows the copies still joined.|Find the point where daughters appear.|What changes before cell number rises?',
  ['A cell has copied its DNA but has not yet divided. How many cells are in the drawing?', 'One','Two','Four','Copying DNA and separating daughter cells are different events.','Count completed outer boundaries.'],
  ['How are joined sister chromatids counted in this model?', 'One duplicated chromosome','Two independent daughter cells','Half of one nucleus','The copies belong to one counted chromosome until they separate.','Check whether the sisters are joined.'],
  ctrl('archive','Starting chromosomes','2','3','4'),rangeControl('image','Image','Before copying','After copying','Two daughters'),
  mitotic+'A single bar represents one chromatid. A joined pair is a duplicated chromosome. The drawings show inventory rather than realistic chromosome appearance. DNA is copied during S phase. Each completed daughter has the original count per cell.',
  'Compare the pictures before and after copying. Then compare total DNA across the whole picture with DNA per daughter.',
  (a,b,p)=>{
    const n=2+a,d=b===2,g=d?repeat(2,j=>disk([111+157*j,175],69,'#153354',T,4)+strands(111+157*j,175,n,p,false,.93)):
      disk([182,175],98,'#153354',T,4)+strands(182,175,n,p,b===1,1.53);
    return device(['Before copying','Joined sisters','Separated daughters'][b],g+info(489,[['Cells',d?2:1],['DNA per cell',b===1?2*n:n]]),
      'Chromosomes per cell   '+n,rows([['Cells',d?2:1],['Chromosomes per cell',n],['DNA units per cell',b===1?2*n:n],['Whole image DNA',b?2*n:n],['Joined pairs per cell',b===1?n:0]]));
  },
  [chrom('Four chromosomes have each formed a joined sister pair. Count before the sisters separate?',4,'A joined pair is one duplicated chromosome.','Count the joined units.'),
   Q(1,'Which event increases DNA amount before mitotic division?', 'DNA replication during S phase','Final separation of the cell outlines','A change of magnification','S phase copies DNA.','Distinguish copying from partition.')],
  i=>{
    const n=i+4,h=2+i%3;
    return work('An atlas shows '+n+' separate cells after DNA copying. Each has '+h+' duplicated chromosomes with sisters still joined. One chromatid represents one DNA unit.',
      chrom('Total duplicated chromosomes across the drawings?',n*h,'Each cell contributes its joined chromosomes once.','Count pairs rather than bars.'),
      copies('Total DNA units?',n*h*2,'Every joined chromosome contains two copies.','Count component bars.'),
      Q(i,'Which stage has already taken place?','DNA copying','Completion of division into daughters','Loss of all original chromosomes','Joined copies require prior replication.','Read the state of the sisters.'));
  },
  i=>{
    const n=i+3,h=2+i%4;
    return work('Before copying, each cell in a group had '+h+' single-chromatid chromosomes. After every cell copied its DNA and completed one ordinary mitosis, the daughter drawings contain '+2*h*n+' DNA units in all. Each final chromosome contributes one unit.',
      cells('How many original cells are represented?',n,'A parent gives two daughters with the same chromosome count.','Count final cells and halve the result.'),
      chrom('Chromosomes per daughter?',h,'Ordinary mitosis preserves the set in this model.','Use the starting count per cell.'),
      Q(i,'What happened to the DNA that existed just before separation?','It was distributed across both daughters.','Each daughter received twice the original set.','Half of it disappeared at division.','The final total across daughters equals the amount after copying.','Check the whole record and the per-cell count separately.'));
  });

 function twig(x,y,u,v,p,c=T){
   return seg([x,y],[u,v],D,3)+seg([x,y],[x+(u-x)*p,y+(v-y)*p],c,4);
 }
 function cellMark(x,y,s=1,c=T){
   return group(x,y,disk([0,0],19,teal,c,2.5)+disk([-3,1],8,purple,V,2)+disk([-6,-2],3,W,'none'),s);
 }
 install(52,'Read the fork','Use branch diagrams to count division events, current cells and persistent ancestors separately.',
  'Follow a cell along its branch.|A fork marks one completed division.|Another branch continues without a fork.|How many cells share the final panel?',
  ['One parent becomes two daughters. Net gain in the number of current cells?', 'One','Two','Zero','The parent ceases to count separately. Two replace one.','Compare the totals across the fork.'],
  ['Which symbol counts as a division on these records?', 'One branch splitting into two','A straight continuation','A new label for the same cell','A fork has two outgoing daughter paths.','Trace the connections.'],
  ctrl('fork','Further divisions','Neither daughter','Upper only','Both daughters'),ctrl('where','Read at','Parent','Daughters','Last panel'),
  mitotic+'Time runs from left to right. Each fork marks a completed division, while a straight line carries the same cell forward. Count the cells on the selected vertical line. Do not add the parent to its daughters.',
  'Follow the highlighted column through the first fork. Compare the last panel under different recorded branch histories.',
  (a,b,p)=>{
    const x=[59,193,328],count=[1,2,2+a][b];
    let g=seg([x[b],75],[x[b],276],A,3,'6 6')+cellMark(x[0],174);
    for(let j=0;j<2;j++){
      const y=121+j*106,k=j<a;
      g+=twig(x[0],174,x[1],y,p)+cellMark(x[1],y,.87);
      for(const dy of k?[-26,26]:[0])g+=twig(x[1],y,x[2],y+dy,p)+cellMark(x[2],y+dy,.72,k?T:W);
    }
    return device('A lineage in three panels',g+info(494,[['Panel',b+1],['Cells here',count]]),
      'Final count   '+(2+a),rows([['Later forks',a],['Panel',b+1],['Current cells',count],['Forks so far',count-1],['Final cells',a+2]]));
  },
  [cells('Two starting cells. Three division events in total, with no losses. Final cells?',5,'Each fork gives one net additional cell.','Add the number of forks, not the number of daughters.'),
   Q(1,'Why omit the parent from the final count after it divides?','Its two daughters replace it.','Its genetic material is gone.','Older cells always disappear.','A lineage contains historical and current entries.','Count only the final panel.')],
  i=>{
    const n=i+5,k=1+i%5;
    return work('A complete lineage record starts with '+n+' cells and contains '+k+' binary fork'+(k===1?'':'s')+' in total. There are no losses or mergers.',
      cells('How many cells in the final panel?',n+k,'Replace one cell by two at each completed fork.','Each fork contributes one net addition.'),
      Q(i,'What does a line without a fork represent?','The same cell continuing','Two new cells','An omitted division by definition','Only explicit forks mark divisions in this record.','Use the diagram key.'));
  },
  i=>{
    const n=i+5,k=1+i%4;
    return work('A complete record ends with '+(2*n+k)+' cells. It shows '+n+' ordinary divisions and '+k+' label change'+(k===1?'':'s')+' without division. No cells were lost.',
      cells('How many cells were present at the beginning?',n+k,'Undo one net gain per division. Label changes do not create new cells.','Account only for actual forks.'),
      Q(i,'Would counting both parent and daughters as current change the estimate?','Yes, it would overcount current cells.','No, every historical entry remains current.','Yes, it would erase the daughters.','The parent and its descendants belong to different times.','Separate present cells from previous identities.'));
  },[[0,0],[1,1],[1,2],[2,2]]);

 const traits=['Smooth','Fringed','Folded'];
 function roleMark(k,x,y,s,p){
   let g=ellipse(0,0,62,44,'#163a58',T,3)+nuclear(-13,0,21,p);
   if(k===1)g+=repeat(11,j=>{
     const a=(j-5)*.14,x=62*Math.cos(a),y=44*Math.sin(a);
     return path('M'+xy([x,y])+'q15 -7 31 '+round(9*Math.sin(j+p*6)),A,3);
   });
   if(k===2)g+=repeat(4,j=>path('M'+(16+8*j)+' -17q-12 17 0 34',green,3));
   return group(x,y,g,s);
 }
 const branchQ=(i,k)=>Q(i,'Which atlas label is supported for the marked branch?',traits[k],...traits.filter((_,j)=>j!==k),'Use the final feature actually shown in the branch. A label describes the drawing and need not establish function.','Check the illustrated trait key.');
 const traitRead=['a plain edge with no folds','a fringe of short outer projections','several internal folds and no fringe'];
 install(53,'Shared origin, different features','Distinguish specialization from division and avoid inferring a function from shape alone.',
  'Two branches share an early drawing.|One later gains a visible fringe.|Another shows a set of folds.|What does their common origin establish?',
  ['Can cells with the same inherited DNA show different traits?', 'Yes, they can use different parts of that information.','No, every difference requires a new chromosome set.','No, every descendant must look identical.','Different patterns of gene expression can support different roles.','Separate the inherited archive from its use.'],
  ['Does a fringe in a drawing prove what it does?', 'No, function needs separate evidence.','Yes, every fringe always has the same job.','Yes, appearance measures activity directly.','A visible feature suggests hypotheses. It does not measure performance.','Distinguish an appearance from an observation of activity.'],
  ctrl('record','Sister pair','A','B','C'),ctrl('frame','Panel','Common ancestor','Early pair','Later pair'),
  model+'Every record has the same inherited archive and one division. The final appearances differ as the cells specialize. Expression can differ with the inherited DNA unchanged. The fictional labels refer to visible traits only. Smooth means neither fringe nor internal folds.',
  'Compare early sisters with the later pair. Check whether a difference in appearance requires an extra division.',
  (a,b,p)=>{
    const u=[a,(a+1)%3],names=b===2?u.map(k=>traits[k]):b===1?['Smooth','Smooth']:['Smooth'];
    const g=b?roleMark(b===2?u[0]:0,100,169,.88,p)+roleMark(b===2?u[1]:0,257,169,.88,p)+
      label(101,262,names[0],V,22)+label(260,262,names[1],A,22):roleMark(0,181,172,1.72,p);
    return device('Sister record   '+'ABC'[a],g+info(493,[['Panel',b+1],['Cells',b?2:1]]),
      'Same inherited archive',rows([['Record','ABC'[a]],['Panel',b+1],['Observed traits',names.join(' / ')],['Divisions so far',b?1:0],['Inherited archive','Shared']]));
  },
  [Q(1,'Two smooth daughters later look different. Their total stays two. Which change is depicted?', 'Specialization without another division','An obligatory second division','A third daughter','Trait changes need not add cells.','Check both the count and appearance.'),
   Q(1,'What could support a proposed role for a folded structure?', 'An independent observation of its activity','More drawings of the same silhouette','A longer name','Evidence about behavior can test a functional prediction.','Distinguish structure from activity.')],
  i=>{
    const n=i+5,k=i%3;
    return work('Across '+n+' sister pairs the marked branch develops '+traitRead[k]+'. All sisters still share the inherited archive. Each pair includes one marked and one unmarked cell.',
      branchQ(i,k),cells('How many cells appear across the final sister pairs?',n*2,'Count both cells in each pair.','The marked category is only part of each pair.'),
      Q(i,'What can explain different traits with the same archive?','Different patterns of gene expression','An obligatory change in chromosome number','Two different ancestors in every pair','Cells may express different parts of the same inherited information.','Compare use with inheritance.'));
  },
  i=>{
    const n=i+3,h=i%4+1;
    return work('Every sister pair has two cells. Among '+(n+h)+' pairs, '+h+' '+(h===1?'has':'have')+' two fringed cells and each remaining pair has one fringed cell. No additional divisions occur.',
      cells('Total fringed cells?',n+2*h,'Each pair contributes one fringe, with a second in the all-fringed pairs.','Separate the two categories.'),
      Q(i,'Do the shared traits establish a shared task?', 'No, a functional claim needs evidence about activity.','Yes, appearance proves the task.','Yes, a common origin prevents specialization.','A visible pattern alone does not measure a function.','Identify what the records actually show.'));
  },[[0,0],[0,1],[0,2],[1,2]]);

 const period=['Ancestor','Daughters','Traits'];
 const orders=[[2,0,1],[1,2,0],[0,2,1]];
 install(54,'Reassemble the lineage','Order three time panels, follow a marked descendant and justify a trait label.',
  'These panels arrived out of order.|Find a parent and two daughters.|Keep the amber branch in view.|Which later trait belongs to that branch?',
  ['This lineage has one division followed by specialization. Which panel comes first?','One plain parent','Two plain daughters','Two specialized daughters','The parent precedes its descendants.','Use the sequence given for this story.'],
  ['How can you link a feature to a particular branch?', 'Follow the same branch marker across panels.','Choose whichever feature is larger.','Ignore the marker and count colors.','An identity marker preserves the branch correspondence.','Look for a persistent label.'],
  ctrl('deck','Panel order','A','B','C'),ctrl('mark','Amber descendant','Upper','Lower'),
  model+'The archive specifies one smooth parent, a fork producing two smooth daughters, then one fringed and one folded daughter with no new fork. Numbered cards are shuffled. An amber diamond beside a daughter follows its branch. Identify the panel order from the observations and the final trait from the mark.',
  'Find the early and late cards. Follow both choices of the marked daughter. Change the card order without changing the underlying history.',
  (a,b,p)=>{
    const order=orders[a],route=period.map((_,i)=>order.indexOf(i)+1);
    const g=order.map((time,j)=>{
      const x=108+210*j;
      return rect(x-89,77,178,211,12,'#122c47',D)+label(x,111,'Card '+(j+1),W,23)+
        (time===0?roleMark(0,x,186,1,p):roleMark(time===2?1:0,x-10,152,.57,p)+roleMark(time===2?2:0,x-10,236,.57,p)+
          diamond([x+60,152+84*b],A));
    }).join('');
    return device('A shuffled archive',g,'Track the amber branch',rows([['Card 1',period[order[0]]],['Card 2',period[order[1]]],['Card 3',period[order[2]]],['Branch',b?'Lower':'Upper'],['Final marked trait',traits[b+1]],['Order',route.join(' → ')]]));
  },
  [N('Card 1 has two specialized daughters, card 2 a single parent, card 3 two plain daughters. If traits appear last, which card comes second?',3,'card number','Start with the parent. The two plain daughters precede specialization.','Locate the time after division but before later traits.'),
   Q(1,'Which observation supports a folded label for a marked daughter?', 'The same mark accompanies visible internal folds.','A different branch has a fringe.','The parent appears earlier.','The label depends on the feature and branch together.','Trace the marker to its final feature.')],
  i=>{
    const k=i%3,h=i+3,order=orders[k],t=1+i%2;
    return work('Card '+order.map((v,j)=>(h+j)+' shows '+['one parent','two smooth daughters','two specialized daughters'][v]).join(', card ')+'. One division precedes specialization. The marked final daughter shows '+traitRead[t]+'.',
      N('Which card comes first?',h+order.indexOf(0),'card number','One parent precedes its two daughters.','Trace the history before the fork.'),
      N('Which card comes last?',h+order.indexOf(2),'card number','The specialized pair comes after the smooth pair.','Locate the later traits.'),
      branchQ(i,t));
  },
  i=>{
    const n=i+4,k=i%2+1;
    return work('Each of '+n+' parents divides once. Each amber daughter divides once again before traits appear. No other forks or losses occur. Each parent has exactly one amber daughter. Both of her descendants show '+traitRead[k]+'.',
      cells('Total final cells?',3*n,'Each original parent has one continuing daughter and two descendants of the amber daughter.','Count the tips of one tree first.'),
      cells('Final cells descended from amber daughters?',2*n,'Every amber daughter leaves two cells.','Do not count the earlier amber daughter again.'),
      branchQ(i,k),
      Q(i,'What observation would contradict this exact ordering?','A recorded final trait before the last fork','A smooth cell before the first fork','Two descendants of an amber daughter','The narrative puts trait appearance after all the specified divisions.','Compare recorded time with the claimed sequence.'));
  },[[0,0],[0,1],[1,1],[2,0]]);

 // Evidence lab. Static scene geometry and display effects only.
 const pixels=(ask,n,why,clue)=>N(ask,n,'drawing units',why,clue);
 const imageQ=(i,attached)=>Q(i,'Which simple explanation fits the shifts?',attached?'A mark fixed to the cell drawing':'A mark fixed to the display',attached?'A mark fixed to the display':'A mark fixed to the cell drawing','Both models make identical predictions.','A cell-linked mark translates with the drawing. A display mark keeps its screen coordinate. Neither result establishes what the mark is made of.','Compare displacements rather than absolute positions.');
 install(61,'The spot on the window','Compare linked movements to distinguish a drawing feature from a display artifact.',
  'One spot sits over the cell.|Shift the drawing beneath the window.|Compare the positions of both marks.|Which spot belongs to the display?',
  ['A mark stays at the same screen position while a cell image shifts. Which explanation fits?', 'A display artifact','An object rigidly attached to the cell','The whole screen moved with the image','A mark fixed to the display does not follow the image translation.','Check the frame of reference.'],
  ['Can a mark translating with the image prove biological identity?', 'No, it might be part of the original drawing.','Yes, every printed spot is an organelle.','Yes, matching motion identifies a molecule.','A drawing defect can also move with the drawing.','Separate coordinate evidence from biological interpretation.'],
  rangeControl('offset','Slide the picture','0 units','40 units','80 units'),ctrl('overlay','Inspect mark','Amber diamond','Violet disk'),
  'A fictional drawing slides under a fixed window. The cell translates without changing shape. Compare the horizontal coordinates of its center and the selected overlay. A mark can belong to the source drawing, or to the display. Neither classification identifies a real organelle.',
  'Move the picture while tracking the diamond. Repeat with the disk. Compare each mark with the movement of the cell center.',
  (a,b,p)=>{
    const x=122+40*a*p,mark=b?185:x+27;
    const g=slab(23,77,323,211)+soma(x,177,178,p)+diamond([x+27,163],A)+disk([185,195],8,V,K)+
      seg([mark,b?205:153],[mark,b?258:104],W,2,'4 5')+pin([mark,b?258:104],b?V:A);
    return device('A moving image in a fixed window',g+info(485,[['Center x',format(x)],['Mark x',format(mark)]]),
      b?'Violet disk':'Amber diamond',rows([['Shift',40*a],['Selected mark',b?'Violet disk':'Amber diamond'],['Center x',x],['Mark x',mark],['Mark minus center',mark-x]]));
  },
  [pixels('Cell center x changes from 40 to 70. A mark moves from 48 to 78. Signed change in mark x?',30,'Subtract its earlier coordinate.','Use the mark, not the center.'),
   Q(1,'A spot shifts 30 units when the picture shifts 30. Which mark model fits?', 'Fixed to the drawing','Fixed to the screen','Neither','A drawing-linked mark shares the image displacement.','Compare the two shifts.')],
  i=>{
    const x=i+6,h=i%4+2,t=x+2,end=i%2?t:t+h;
    return work('A drawing translates without rotation. Cell center x goes from '+x+' to '+(x+h)+'. Mark x goes from '+t+' to '+end+'. Compare a mark fixed to the drawing with one fixed to the display.',
      pixels('Final separation in x, mark minus center?',end-x-h,'Subtract final coordinates. The sign records which lies farther right.','Use both final positions.'),
      pixels('Predicted final x for a second mark that began at the exact center and moved with the drawing?',x+h,'It follows the center for the full shift.','A mark fixed at the center shares its displacement.'),
      imageQ(i,i%2===0));
  },
  i=>{
    const n=i+18,k=i%3+2,r=n-k;
    return work('A drawing shifts left by '+k+' units, carrying all its points together. A dot starting at x = '+n+' appears at x = '+r+'. A copied blemish is part of the image, while a window blemish stays on the display.',
      pixels('Predicted final x for a window blemish starting at the same place?',n,'A fixed display position ignores the translation.','Choose the correct coordinate frame.'),
      Q(i,'Can motion alone rule out a copied blemish?', 'No, it would move with the image too.','Yes, a blemish must stay on the display.','Yes, translating objects are necessarily real organelles.','The two image-linked explanations share the same motion.','Distinguish image artifacts from display artifacts.'));
  },[[0,0],[2,0],[2,1],[0,1]]);

 const bounds='The atlas has a finite set of distinct cells. Some are covered. We know exactly how many visible cells carry a gold mark, but any covered cell could be marked or unmarked. The minimum and maximum are logical bounds. They make no claim about probabilities.';
 install(62,'Under the cover','Bound the number of marked cells when a finite atlas is partly obscured.',
  'Some cells are hidden from view.|Count the marks you can confirm.|Consider two extreme possibilities underneath.|How much can the unseen cells change?',
  ['Five marks are visible. Three cells are completely hidden. Largest possible total?', 'Eight','Five','Three','Each hidden cell could carry one mark.','Consider the most marked configuration.'],
  ['Does enlarging the same crop reveal the hidden cells?', 'No, the unseen cells are still absent.','Yes, a larger image is another sample.','Yes, enlargement changes all missing values to zero.','A repeat view is still the same set of observations.','Distinguish new evidence from a larger picture.'],
  ctrl('frame','Visible cells','6','9','12'),ctrl('atlas','Gold pattern','A','B','C'),
  bounds+' Twelve symbols fill the grid. Each carries at most one mark. The covered cells are shown as hatched tiles. Zooming a visible cell would not add an independent observation.',
  'Open more of the grid. Compare the narrowest possible range with the range in a smaller view. Switch patterns and examine how coverage affects certainty.',
  (a,b,p)=>{
    const visible=6+3*a,marked=j=>(j*5+1)%12<3+3*b,n=range(visible).filter(marked).length;
    const g=repeat(12,j=>{
      const x=69+77*(j%4),y=112+66*Math.floor(j/4);
      return j<visible?cellMark(x,y,1.21)+(marked(j)?diamond([x+12,y-9],A):''):
        rect(x-26,y-25,52,50,8,'#203149',D)+repeat(3,k=>seg([x-20+11*k,y+18],[x-1+11*k,y-18],B,2));
    })+seg([32+299*p,78],[32+299*p,278],T,2,'4 6');
    return device('Partly covered atlas   '+'ABC'[b],g+info(491,[['Known marks',n],['Possible total',n+' to '+(n+12-visible)]]),
      'Visible cells   '+visible+' of 12',rows([['Pattern','ABC'[b]],['Total cells',12],['Visible cells',visible],['Confirmed marks',n],['Minimum total',n],['Maximum total',n+12-visible]]));
  },
  [cells('There are 20 cells. Of 12 visible, 5 are marked. What is the largest possible number of marked cells?',13,'Eight cells are unseen. All eight could carry a mark.','Find the unseen count first.'),
   Q(1,'Are these logical bounds a probability interval?', 'No, they cover every possible hidden assignment.','Yes, the midpoint must be most likely.','Yes, they assign probabilities to individual cells.','No sampling distribution has been assumed.','Check what information is missing.')],
  i=>{
    const n=i+8,k=2+i%5,h=2+i%4;
    return work('A single album has '+(n+h)+' different cells. Of '+n+' fully visible cells, '+(n-k)+' have one gold mark each. The remaining cells are hidden. Each cell can carry at most one mark.',
      cells('Smallest possible number of marked cells?',n-k,'Only the confirmed marks are required.','Imagine every hidden cell unmarked.'),
      cells('Largest possible number?',n-k+h,'Add the unseen cells to the confirmed count.','Imagine every hidden cell marked.'),
      Q(i,'What would narrow these bounds?', 'Revealing a previously hidden cell','Duplicating each visible picture','Counting the same marks twice','One fewer unknown reduces the possible range.','Identify genuinely new evidence.'));
  },
  i=>{
    const n=i+6,h=3+i%5,k=1+i%3;
    return work('The original range of possible marked cell counts was '+n+' to '+(n+h)+' inclusive, set only by missing cells. Two previously hidden cells are revealed. '+['Both are marked.','Neither is marked.','Exactly one is marked.'][k-1],
      cells('New minimum number marked?',n+[2,0,1][k-1],'Add just the newly confirmed marks to the old minimum.','Previously hidden marks were absent from the minimum.'),
      cells('New maximum number marked?',n+h-[0,2,1][k-1],'Reduce the old maximum for every newly confirmed unmarked cell.','The earlier maximum already counted all hidden cells.'),
      Q(i,'Would another view of these same two cells narrow the logical bounds further?', 'No, their status is already known.','Yes, every image is independent.','Yes, the remaining cells must match.','Uncertainty here concerns the remaining cells only.','Track distinct observations.'));
  },[[0,0],[1,0],[2,0],[1,1]]);

 const modelQ=(i,labels,key)=>Q(i,'Which models are compatible with this record?',labels[key],...labels.filter((_,j)=>j!==key),'Compare every stated prediction to the independent observation. Use the permitted interval when covers obscure marks.','List each model that fits before choosing.');
 const areaNames=['Edge only','Area only','Both'];
 install(63,'An edge or an area','Test models that agree at one size and predict different label counts at another.',
  'Two models fit the first drawing.|One follows the rim of each disk.|Another counts the surface it covers.|Which new drawing could separate them?',
  ['A disk radius doubles. Its perimeter grows by what factor?', 'Two','Four','One','Circumference is proportional to radius.','Compare the two radii.'],
  ['How does the area change in the same comparison?', 'It grows fourfold.','It doubles.','It stays fixed.','Area is proportional to the square of radius.','Consider both dimensions.'],
  ctrl('scale','Radius factor','1','2','3'),ctrl('record','Recorded marks','Album A','Album B','Album C'),
  'Two fictional rules predict symbol counts on a disk. At the baseline radius both predict four. Edge predicts a count proportional to radius. Area predicts a count proportional to its square. The dots represent the observed count. Their display positions serve only as a tally. Compare exact predictions without refitting.',
  'Compare both rules at the baseline. Find a larger drawing that selects one rule. Look for a record neither rule predicts.',
  (a,b,p)=>{
    const k=a+1,e=4*k,s=4*k*k,n=[e,s,e+k-1][b],r=30*k;
    const g=disk([179,167],r,'#103549',T,4)+repeat(n,j=>{
      const rho=(r-5)*Math.sqrt((j+.5)/n),ang=2.39996*j+p*.32;
      return disk([179+rho*Math.cos(ang),167+rho*Math.sin(ang)],5,A,K,1);
    })+beam(179,275,r,p,W);
    return device('Album   '+'ABC'[b]+'    ·    Radius × '+k,g+info(482,[['Edge / area',e+'   /   '+s],['Observed',n]]),
      e===s?'Both fit':e===n?'Edge fits':s===n?'Area fits':'Neither fits',rows([['Album','ABC'[b]],['Radius factor',k],['Edge predicts',e],['Area predicts',s],['Observed',n],['Edge fits?',yes(e===n)],['Area fits?',yes(s===n)]]));
  },
  [N('At the original radius both models predict four. Radius triples. How many marks does the area rule predict?',36,'marks','Multiply the baseline by the square of three.','Use the area rule.'),
   Q(1,'If the baseline count is the only observation, which model fits?', 'Both','Edge only','Area only','The two predictions agree at that radius.','Compare predictions at the observed scale.')],
  i=>{
    const n=i+4,k=i%3+1,h=i%2;
    return work('Edge and area rules both predict '+n+' marks at baseline. The radius factor is '+k+' and the new count is '+(h?n*k*k:n*k)+'. The edge rule scales with radius, the area rule with its square.',
      N('Predicted area count?',n*k*k,'marks','Multiply the reference count by the squared scale.','Use both dimensions.'),
      modelQ(i,areaNames,k===1?2:h));
  },
  i=>{
    const n=i+6,k=2+i%3;
    return work('At a baseline both models give '+n+' marks. The new radius is '+k+' times the original. An independent drawing has '+(n*k+1)+' marks. The edge model scales linearly and the area model quadratically. Require exact matches.',
      N('Absolute discrepancy of the area rule?',n*k*k-n*k-1,'marks','Compute the area prediction and compare with the record.','Use a squared radius factor.'),
      Q(i,'Which conclusion follows?', 'Neither rule matches exactly.','The closer rule automatically passes.','Both are exact.','The edge rule also misses by one. Closeness alone fails this exact test.','Check both against the declared criterion.'));
  },[[0,0],[1,0],[1,1],[2,2]]);

 const structures=['Single only','Pair only','Both'];
 install(64,'Behind one silhouette','Use a held-out side view to test whether each original mark could conceal a pair.',
  'A drawing shows a single outline.|Look along the viewing direction.|Two shapes might share the same outline.|What would another viewpoint reveal?',
  ['Two equal disks lie exactly behind one another. How many outlines might a flat projection show?', 'One','Always two','None','The front and back outlines can coincide.','Look along their shared axis.'],
  ['What is a stronger test of a hidden second disk?', 'A side view that separates their positions','Another copy of the same front view','A brighter label on the original','A new viewpoint can give the candidates different predictions.','Choose evidence that distinguishes the models.'],
  ctrl('plate','Held-out drawing','A','B','C'),ctrl('angle','View','Front','Side','Side with cover'),
  'In this fictional atlas the front view always has one visible disk. Single predicts one disk. Pair predicts two equal disks at different depths, aligned in front. The side view separates their positions. Compare counts, ignoring absolute location. A cover can hide one more disk. This is an ideal drawing with no measurement error.',
  'Inspect a side view that favors one explanation. Find a covered record where the count leaves ambiguity. Look for evidence that challenges both.',
  (a,b,p)=>{
    const side=a+1,observed=b===0?1:b===1?side:side-1,extra=b===2?1:0;
    const u=observed<=1&&1<=observed+extra,v=b===0||(observed<=2&&2<=observed+extra);
    const g=rect(35,79,318,197,22,'#113149',D)+
      repeat(b?side:1,j=>disk([b?90+j*102:193,174],36,teal,T,4)+disk([b?80+j*102:183,164],14,marine,W,2))+
      (b===2?rect(44,88,94,179,9,'#354258',B,2)+repeat(7,j=>seg([52,102+22*j],[128,114+22*j],B,2)):'')+
      seg([47+292*p,89],[47+292*p,266],A,2,'5 6');
    return device('Drawing   '+'ABC'[a]+'   ·   '+['Front','Side','Covered side'][b],g+info(493,[['Visible count',observed],['Possible count',extra?observed+' to '+(observed+1):observed]]),
      u&&v?'Both compatible':u?'Single compatible':v?'Pair compatible':'Neither compatible',rows([['Drawing','ABC'[a]],['View',['Front','Side','Covered side'][b]],['Visible',observed],['Possible hidden in side cover',extra],['Single fits?',yes(u)],['Pair fits?',yes(v)]]));
  },
  [Q(1,'The front view shows one mark. In a clear side view Single predicts one, Pair predicts two and two are visible. Which fits?', 'Pair only','Single only','Both','The side view distinguishes the predicted counts.','Use the unobscured side count.'),
   Q(1,'A different side view has one visible disk and could hide one more. Which fits the count?', 'Both','Single only','Pair only','The true count could be either one or two.','Include the allowed hidden disk.')],
  i=>{
    const n=i+3,k=i%2;
    return work('Across '+n+' front drawings, each silhouette could be a single disk or an aligned pair. The two models apply one rule to all silhouettes. Independent side views show every disk separately and reveal '+n*(k+1)+' disks in total.',
      N('Side count predicted by the Pair model?',2*n,'disks','Every front mark would hide a second disk.','Count two per silhouette.'),
      modelQ(i,structures,k),
      Q(i,'Why test the side evidence separately?', 'The front counts agree under both models.','The first view already proves a pair.','Two different predictions must both be correct.','An informative second view separates the hypotheses.','Compare what each viewpoint can resolve.'));
  },
  i=>{
    const n=i+5,k=i%3,visible=k===1?n+1:n,unknown=k===0?n-1:n;
    return work('Across '+n+' silhouettes, Single predicts one disk per silhouette and Pair predicts two. Side counts show '+visible+' visible disks and at most '+unknown+' additional disks behind covers. Every integer within that total interval is possible. Judge only these two models by total count.',
      N('Largest compatible total?',visible+unknown,'disks','Add the possible hidden count once.','Use the upper edge of the interval.'),
      modelQ(i,structures,k),
      Q(i,'Which further evidence would determine the exact count under these assumptions?', 'A complete side drawing with every disk visible','Another duplicate of the covered picture','A new name for each candidate','Removing the missing region eliminates the count uncertainty.','Choose evidence that resolves hidden marks.'));
  },[[0,0],[1,1],[1,2],[2,1]]);
})(typeof window==='undefined'?globalThis:window);
