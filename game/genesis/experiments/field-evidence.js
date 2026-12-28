/* Seekable field films and experiment views. All illustrations are local.
   Separate the screen-space legends from the specimen or apparatus. */
(function(w){
 'use strict';
 const ice='#f3f7ff',gold='#ffcd83',blue='#9cdbff',mint='#89ffe2';
 const round=x=>Math.round(100*x)/100;
 const cap=x=>Math.min(1,Math.max(0,x));
 const ramp=(t,a,b)=>{const f=cap((t-a)/(b-a));return f*f*(3-2*f)};
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const group=(attr,d)=>`<g ${attr}>${d}</g>`;
 const tx=(value,d)=>group(`transform="${value}"`,d);
 const move=(x,y,d)=>tx(`translate(${round(x)} ${round(y)})`,d);
 const alpha=(a,d)=>a<.005?'':a>=1?d:group(`opacity="${round(a)}"`,d);
 const edge=(c,w=2)=>`stroke="${c}" stroke-width="${w}"`;
 const ink=id=>'url(#'+id+')';
 const path=(d,f,c='none',w=1,attrs='')=>`<path d="${d}" fill="${f}" ${edge(c,w)} ${attrs}/>`;
 const line=(d,c,w,attrs)=>path(d,'none',c,w,attrs);
 const box=(x,y,w,h,r,f,attrs='')=>`<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${r}" fill="${f}" ${attrs}/>`;
 const circle=(x,y,r,f,attrs='')=>`<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${f}" ${attrs}/>`;
 const use=(id,x=0,y=0,s=1,r=0)=>`<use href="#${id}" transform="translate(${round(x)} ${round(y)}) scale(${round(s)}) rotate(${round(r)})"/>`;
 const text=(x,y,value,size=32,color=ice,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${color}">${value}</text>`;
 const shade=(name,stops,dir='down')=>{
   const tag=dir==='radial'?'radialGradient':'linearGradient';
   const axis=dir==='down'?'x2="0" y2="1"':dir==='diagonal'?'x2="1" y2="1"':'';
   const colors=stops.split(' ');
   return `<${tag} id="${name}" ${axis}>`+colors.map((pair,i)=>{
     const [c,a=1]=pair.split('/');
     return `<stop offset="${round(i/(colors.length-1))}" stop-color="#${c}" stop-opacity="${a}"/>`;
   }).join('')+`</${tag}>`;
 };
 const base=shade('frame','1b4059/.97 0d243a/.96 09192d/.94','diagonal')+
    shade('rim','edf6ff 7a93aa 1d2f44 466985 a2d0df 546984 13293b','diagonal')+
    shade('night','11283e 091528 071021')+
    shade('fade','0b122b/0 070e22/0 070d24/.32','radial');
 const panel=(x,y,w,h,c='#66869a')=>box(x,y,w,h,12,ink('frame'),edge(c,1.5));
 function svg(id,description,defs,d,labels=''){
   return (`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${description}" viewBox="0 0 800 450" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block" font-family="Instrument Sans,system-ui,sans-serif" font-weight="650" stroke-linejoin="round" stroke-linecap="round">`+
     '<defs>'+base+defs+'</defs>'+d+box(0,0,800,450,0,ink('fade'))+labels+'</svg>')
     .replaceAll('id="','id="fe'+id+'-').replaceAll('url(#','url(#fe'+id+'-').replaceAll('href="#','href="#fe'+id+'-');
 }

 // M11. The sight line is perpendicular to an idealized outcrop.
 // Its fault has slope .28. A rigid displacement of (115,32.2) is parallel
 // to that plane, so the same cross section correctly registers on restore.
 const scarp='M-40 79L80 86L124 99L227 91L246 106L318 99L363 112L430 104L494 93L572 89L616 103L681 89L729 95L811 74V405L666 393L593 400L566 387L486 395L354 385L303 395L235 382L87 389L-40 378Z';
 const intrusion='M485 -61L438 59L414 109L411 137L387 173L374 230L356 266L348 294L310 373L259 494L300 512L340 437L365 390L385 318L409 290L426 230L451 191L464 143L506 46L537 -45Z';
 const fault='M-20 112.4L820 347.6';
 const stoneDefs=shade('dawn','3e6183 fdc990 f6edbd f6c27f')+
   shade('terra','be5b40 933931 5f3032')+shade('sand','ffde97 e59a60 b2583e')+
   shade('basin','ab4c36 844139 402933')+shade('basalt','100f1d 343343 202535 3d3b49 101323','right')+
   shade('water','144260 2e8a9a 256b76 153c5f')+
   shade('sun','fff9be/.98 ffd582/.45 ffc773/.14 ffc76b/0','radial')+
   `<clipPath id="cutaway">${path(scarp,ice)}</clipPath>
    <clipPath id="upper">${path(fault+'V-150H-20Z',ice)}</clipPath>
    <clipPath id="lower">${path(fault+'V700H-20Z',ice)}</clipPath>
    <pattern id="grain" width="112" height="79" patternUnits="userSpaceOnUse">`+
     repeat(39,i=>move(i*67%108,i*43%77,line(`M0 0l${2+i%9} 0`,i%3?'#6633365c':'#ffd78288',.7+i%3)))+
     path('M14 0l9 14l-6 16l3 5L16 48L20 71L20 80L18 79L12 48L14 31L19 14Z M69 74L77 61L75 43L84 27L79 43L81 61Z','#461b273d')+
     line('M22 2L27 12L22 32M83 41L86 57L79 71','#ffda8799',1.4)+'</pattern>'+
     `<g id="juniper">`+line('M0 0L-1 -10L-7 -14M-1 -5L9 -11','#493331',3)+
     path('M-13 -11L-9 -17L-5 -18L-4 -23L4 -21L6 -16L11 -16L14 -10L7 -8L1 -10L-5 -11L-9 -9Z','#21413d')+
     path('M-12 -13L-8 -17L-4 -16L-4 -22L1 -20L-1 -16L4 -13L-4 -14Z','#ad9f49')+'</g>';
 const vista=box(0,0,800,156,0,ink('dawn'))+circle(598,52,102,ink('sun'))+circle(599,52,24,'#fff3b2')+
   path('M0 75L81 51L168 60L234 42L265 48L388 78L477 50L500 52L533 70L662 50L734 37L800 44V119H0Z','#d78c66')+
   path('M0 54L94 74L161 58L177 63L190 73L219 83L285 54L310 57L339 83L434 71L450 80L539 74L605 100L696 61L714 42L755 41L763 80L800 68V122H0Z','#9c5445')+
   path('M219 85L285 54L310 57L305 69L301 60L280 64L274 82L259 76Z M756 42L754 68L764 79L753 84L746 69L745 45L718 44Z','#f9955e')+
   box(0,366,800,90,0,ink('water'))+
   repeat(51,i=>line(`M${i*313%797} ${395+i*7%49}l${13+i%7*7} 0`,i%3?'#99d5b044':'#80eacc8a',i%3+1))+
   repeat(14,i=>use('juniper',i*317%780,95+Math.cos(i)*9,1+i%5/4));
 const bank=path('M-15 405L22 410L57 404L69 416L166 424L245 420L338 449L578 453L681 414L720 427L754 397L804 405V475H-15Z','#382832')+
   path('M-8 408L21 415L57 406L41 419L87 419L122 429L64 423L49 439L19 416L-9 434Z M646 434L682 413L719 429L749 399L775 410L798 407L791 422L752 406L745 420L730 432L723 429L695 424L684 418Z','#a14f39')+
   use('juniper',84,423,1.6)+use('juniper',757,412,2.3);
 const strata=box(-190,-120,1140,327,0,ink('terra'))+box(-190,207,1140,90,0,ink('sand'))+
    box(-190,297,1140,293,0,ink('basin'))+
    [[118,13],[162,5],[197,9],[229,4],[260,15],[308,18],[340,9],[409,8]]
     .map(([y,h],i)=>box(-190,y,1140,h,0,i%3?'#762d2d66':'#ffbb7099')).join('')+
    [118,138,159,186,206,209,221,235,242,251,280,286,297,303,329,366,390,403].map((y,i)=>
       line(`M-181 ${y}H890`,i%3?'#ecaf7a99':'#57212ccc',1+i%3)).join('')+
    box(-190,-79,1140,630,0,ink('grain'));
 const band=path(intrusion,ink('basalt'),'#febf79',5)+
    line('M456 80L429 144L406 177L401 212L383 249L379 269L359 312L351 349L304 438','#55556a',4)+
    line('M474 80L451 138L431 169M406 191L418 202L406 232L389 253M420 215L412 228M368 319L355 376','#8c819080',2)+
    line('M462 89L444 139L413 185M398 232L388 260L375 283M353 327L348 348L320 402','#121827',4);
 function ridge(t,model){
   const lab=!!model,stage=model?.stage??0;
   const opacity=lab?(stage<2?1:0):1-.92*ramp(t,4,4.9)+.92*ramp(t,6.6,7.95);
   const slide=stage===0,close=lab?0:ramp(t,8,9.65)*(1-ramp(t,12,13.45));
   const layers=stage===3?strata:tx('matrix(1 -.14 0 1 0 56)',strata);
   const cross=layers+alpha(opacity,band);
   const units=slide?
      group('clip-path="url(#upper)"',move(115,32.2,use('section')))+
      group('clip-path="url(#lower)"',use('section'))+
      line(fault,'#46212b',6)+line('M-20 110.4L820 345.6','#fcc87e',2):use('section');
   const glow=lab?0:ramp(t,.2,.85)*(1-ramp(t,3.3,3.92));
   const follow=alpha(glow,line('M337 391L373 303L400 230M515 262.2L538 210L578 107',gold,5,
      `pathLength="100" stroke-dasharray="100" stroke-dashoffset="${round(100*(1-ramp(t,.42,2.92)))}"`));
   const marks=alpha(close,
      line('M315 206.2L575 279','#fff9c2',3.5,'stroke-dasharray="8 7"')+
      [[400,230],[515,262.2]].map(([x,y])=>circle(x,y,22,'none',edge(mint,3.5))).join(''));
   const face=group('clip-path="url(#cutaway)"',units+follow+marks)+
      line('M-40 79L80 86L124 99L227 91L246 106L318 99L363 112L430 104L494 93L572 89L616 103L681 89L729 95L811 74','#ffbd6e',6);
   const zoom=lab?1:1+.1*(1-ramp(t,0,3.7))+.83*close;
   const scene=tx(`translate(400 225) scale(${round(zoom)}) translate(${round(-400-57.5*close)} ${round(-225-21.1*close)})`,vista+face+bank);
   const state=['Present','Restore slip','Remove intrusion','Before tilting'][stage];
   const label=lab?state:t<4?'Dark ribbon':t<8?'Matching layers':t<12?'Broken edges':'Which came last?';
   const width=label.length>12?310:246;
   const badge=panel(18,16,width,55)+text(18+width/2,54,label,31);
   // Give names, out of sequence, without imposing a correct ordering.
   const cards=!lab&&t>=12?['Ribbon','Slip','Layers'].map((s,i)=>
     move(27+251*i,366,panel(0,0,242,65)+text(139,44,s,32)+[
       line('M30 51L48 14','#eabd81',24)+line('M30 51L48 14','#3a4055',18),
       line('M20 30H35V16M46 50V36H61',mint,7)+line('M16 50L67 16',gold,3),
       repeat(3,j=>line(`M19 ${28+j*11}l40 -8`,j===1?'#ffe7ac':'#ea825d',8))
     ][i])).join(''):'';
   const desc=(!lab||slide)?'A dark ribbon crosses tilted beds and is offset at a diagonal break.':
     stage===1?'The ribbon spans the tilted beds continuously.':stage===2?'Only tilted beds remain.':'The beds are horizontal.';
   return svg('11',desc,stoneDefs+group('id="section"',cross),scene,badge+cards);
 }

 // M13. The interior pigment, outline width and dimensions are shared.
 // A striped circle cannot be distinguished by its hue or its highlights.
 const trayDefs=shade('ceramic','d9fff4 86ebdf 51b7bd','diagonal')+
    shade('board','163448 102b3e 07182f','diagonal')+
    shade('halo','6bbabb/.46 42b9bc/.14 123f52/0','radial')+
    `<pattern id="slashes" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(36)">
     <rect width="16" height="16" fill="#8cefe2"/>
     <rect width="8" height="16" fill="#0a223a"/></pattern>`+
     ['circle','triangle'].map((s,i)=>[0,1].map(striped=>{
       const pigment=striped?ink('slashes'):ink('ceramic');
       const symbol=(f,c,w)=>i?path('M0 -35L35 27H-35Z',f,c,w):circle(0,0,31,f,edge(c,w));
       return group(`id="${s}${striped}"`,move(0,5,symbol('#020a19','none',0))+
        move(0,3,symbol('#426579','#28536a',4))+symbol(pigment,'#e2fff2',3));
     }).join('')).join('');
 const bench=box(0,0,800,450,0,ink('night'))+circle(498,213,378,ink('halo'))+
   box(205,24,573,402,22,ink('board'),edge('#52718a'))+
   line('M224 79V44H257M725 44H759V79M224 370V404H257M725 404H759V370','#9bceea',3)+
   repeat(21,i=>line(`M${274+i*22} 44v${i%5?4:9}m0 ${i%5?350:345}v${i%5?4:9}`,'#56738a',2));
 const legend=panel(18,24,170,402)+text(103,84,'Target',34)+
   circle(103,191,67,ink('night'),edge('#648399',2.5))+use('circle1',103,191,1.45)+
   line('M43 286H163','#779aae',2)+text(103,385,'Untimed',29,mint);
 function search(t,model){
   const lab=!!model;
   const task=model||w.FieldLessons.M13.experiment({search:t<4?0:1,size:t<12?0:1,layout:t<12?0:1,mode:0}).model;
   const total=task.size,cols=total===8?4:6,rows=total/cols;
   if(lab&&task.mode){
     const {series,rows:readings}=w.FieldLessons.M13.experiment({search:task.search,size:total===8?0:1,mode:1,layout:task.layout});
     const a=text(400,72,'Group medians',36)+text(400,416,'Accuracy '+readings[3][1]+'  ·  fictional records',30,mint);
     const b=text(432,144,'8 items',30)+text(645,144,'24 items',30)+
       series.map(({name,data},i)=>move(0,184+i*102,
         panel(41,-6,718,91)+text(72,51,name,31,ice,'start')+
         data.map((m,j)=>move(432+213*j,0,(task.search===i&&total===[8,24][j]?box(-94,2,188,74,12,'#1c4855',edge(mint,3)):'')+text(0,52,m+' ms',34))).join(''))).join('');
     return svg('13','Both fictional searches at matched accuracy. The chosen record is outlined.',trayDefs,box(0,0,800,450,0,ink('night')),a+b);
   }
   const stepX=435/(cols-1),stepY=rows===2?164:83;
   const light=lab?0:ramp(t,8,8.75)*(1-ramp(t,11.1,11.9));
   const diagram=task.items.map(({shape,striped},k)=>{
     const x=491.5+stepX*(k%cols-(cols-1)/2),y=226+stepY*(Math.floor(k/cols)-(rows-1)/2);
     const frame=striped?alpha(light,circle(x,y,46,'none',edge(gold,3.5))):'';
     return frame+use(shape+Number(striped),x,y);
   }).join('');
   const ribbon=legend+text(103,340,total+' items',31);
   const state=task.search?'Striped triangles and a single striped circle.':'One striped object.';
   return svg('13',`${total} items. ${state} The target example is separate on the left.`,
      trayDefs,bench,diagram+ribbon);
 }

 // M14. Two views of the same desk. The start mark, rail and button
 // diameter never change. Only the button center moves with reach.
 const deskDefs=shade('blue','ccfbff 4ec6ff 1289f5 164aa9 131e51','diagonal')+
   shade('amber','fff3bb ffcc61 ff9f39 c75620 812b2d','diagonal')+
   shade('face','374765 233449 0c1d31 132945 1c3247','diagonal')+
   shade('frost','ffffff/.9 ffffff/.37 ffffff/0')+
   shade('slot','020718 000915 1a3654')+
   group('id="screw"',circle(0,0,7,ink('rim'))+line('M-3 3L3 -3','#122439',3))+
   group('id="home"',circle(0,0,31,ink('slot'),edge('#4d6a89',2))+
     circle(0,0,19,'none',edge(ice,2.5))+line('M-23 0H23M0 -23V23',ice,3.5)+circle(0,0,6,ice))+
   ['blue','amber'].map((id,i)=>group(`id="lamp${i}"`,
    circle(2,4,58,'#061325',edge('#4a6379'))+
    circle(0,0,56,ink('rim'))+
    circle(0,0,50,'#071626',edge('#263854',2))+
    circle(0,0,46,ink(id),edge(i?'#ffc88a':'#7ab6fd',2))+
    circle(0,-4,40,ink(id),edge('#fff3dd75',1.5))+
    path('M-34 -17Q-15 -58 26 -29Q42 -7 20 -15Q-10 -25 -33 -7Z',ink('frost'))+
    line('M-28 14Q0 47 31 11','#ffffff8c',2))).join('');
 const rails=box(0,0,800,450,0,ink('night'))+
   repeat(12,i=>line(`M${i*78} 0l-134 450`,'#6594b31a',2));
 const names=['Blue','Amber'],inks=[blue,gold];
 function response(t,model){
   const lab=!!model;
   const near=lab?model.blue:w.FieldLessons.M14.experiment({color:0,distance:0,order:2}).model.mean;
   const far=lab?model.amber:w.FieldLessons.M14.experiment({color:1,distance:1,order:2}).model.mean;
   const means=[near,far];
   if(!lab&&t<4){
     const progress=ramp(t,.08,1.8);
     const report=panel(48,38,704,368)+text(400,108,'Mean response time',39)+
       [0,1].map(i=>move(0,164+i*94,
         text(87,25,names[i],35,inks[i],'start')+
         box(226,-8,292,40,7,ink('slot'))+
         box(226,-8,292*means[i]*progress/500,40,6,ink(i?'amber':'blue'))+
         text(703,26,means[i]+' ms',37,ice,'end'))).join('')+
       text(400,369,'4 fictional observers',30);
     return svg('14','The fictional blue mean is '+near+' milliseconds. The amber mean is '+far+'.',deskDefs,rails+report);
   }
   const distances=lab?[model.distance,model.distance]:[0,1];
   const phase=lab?1:ramp(t,8,10.45),traces=lab||t>=8;
   const desk=[0,1].map(i=>{
     const selected=lab&&model.color===i;
     const y=165+175*i,x=distances[i]?671:442,reach=x-263;
     const rim=selected?mint:'#475e79';
     const lane=box(18,-79,764,158,13,ink('face'),edge(rim,selected?3:1.5))+
       box(38,-58,156,115,13,ink('slot'),edge('#486176',1.5))+
       box(211,-52,540,104,42,ink('slot'),edge('#718992',2))+
       line('M231 -16H721M231 14H721','#445972',2)+
       repeat(19,j=>line(`M${260+j*24} 46v${j%3?-7:-15}`,'#70879b',2))+
       use('screw',33,-65)+use('screw',766,64)+use('screw',766,-65)+use('screw',33,64);
     const track=traces?
        line(`M263 0H${round(263+reach*phase)}`,ice,4,'stroke-dasharray="9 9"')+
        circle(263+reach*phase,0,8,mint):'';
     const mark=selected?path('M104 -69h24l-12 13Z',mint):'';
     const label=text(116,-10,names[i],32,inks[i])+text(116,35,means[i]+' ms',31)+mark;
     return move(0,y,lane+track+use('home',263,0)+use('lamp'+i,x,0)+label);
   }).join('');
   const zoom=lab?1:1+.047*(1-ramp(t,4,5.55));
   const top=text(260,54,'Start',30)+
     (traces?text(442,54,'Near',32)+text(671,54,'Far',32):text(555,54,'Same desk',32));
   const body=rails+tx(`translate(400 253) scale(${round(zoom)}) translate(-400 -253)`,desk);
   const desc=lab?`Both buttons are at the ${model.distance?'far':'near'} mark. Blue ${near}, amber ${far} milliseconds.`:
     'Two views of the same desk. The start mark stays fixed. Blue is near, amber is far.';
   return svg('14',desc,deskDefs,body,top);
 }

 const renderers={M11:ridge,M13:search,M14:response};
 function draw(id,{time=0,mode='intro',values={},motion=true}={}){
   if(!Object.prototype.hasOwnProperty.call(renderers,id))return '';
   let t=Math.min(16,Math.max(0,Number.isFinite(time)?time:0));
   if(!motion)t=Math.min(3,Math.floor(t/4))*4+3.6;
   const model=mode==='experiment'?w.FieldLessons[id].experiment(values).model:null;
   return renderers[id](t,model);
 }
 w.FieldEvidence=Object.freeze({draw});
})(typeof window==='undefined'?globalThis:window);
