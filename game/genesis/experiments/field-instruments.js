/* Instrument films. The displayed evidence comes from the active lesson.
   All positions are functions of the supplied clock, including camera moves.
   Geometry is in a fixed 800 by 450 frame. Text stays in screen space. */
(function(w){
 'use strict';
 const ice='#eaf6ff',mint='#97ffde',gold='#ffd291',lavender='#dbc2ff';
 const n=x=>Math.round(x*100)/100,clamp=x=>Math.max(0,Math.min(1,x));
 function ease(t,a,b){
   const x=clamp((t-a)/(b-a));
   return x*x*(3-2*x);
 }
 const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const g=(transform,contents)=>`<g transform="${transform}">${contents}</g>`;
 const at=(x,y,contents)=>g(`translate(${n(x)} ${n(y)})`,contents);
 const wash=(opacity,contents)=>opacity<=0?'':`<g opacity="${n(opacity)}">${contents}</g>`;
 const path=(d,fill,stroke='none',width=1,attr='')=>
   `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${attr}/>`;
 const line=(d,color,width,attr='')=>path(d,'none',color,width,attr);
 const dot=(x,y,r,fill,attr='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${attr}/>`;
 const rect=(x,y,width,height,fill,r=0,attr='')=>
   `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" rx="${r}" fill="${fill}" ${attr}/>`;
 const oval=(x,y,rx,ry,color,attr='')=>
   `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${color}" ${attr}/>`;
 const text=(x,y,s,size=30,color=ice,align='middle')=>
   `<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" fill="${color}">${s}</text>`;
 const use=(id,x,y,r=0,s=1)=>`<use href="#${id}" transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${n(s)})"/>`;
 const stroke=(color,width=1.5)=>`stroke="${color}" stroke-width="${width}"`;
 const fill=id=>'url(#'+id+')';
 function gradient(id,colors,orient='v'){
   const parts=colors.split(' '),radial=orient==='r';
   const tag=radial?'radialGradient':'linearGradient';
   const axis=radial?'':orient==='v'?' x2="0" y2="1"':orient==='d'?' x2="1" y2="1"':'';
   return `<${tag} id="${id}"${axis}>`+parts.map((s,i)=>{
     const [color,alpha='1']=s.split('/');
     return `<stop offset="${n(i/(parts.length-1))}" stop-color="#${color}" stop-opacity="${alpha}"/>`;
   }).join('')+`</${tag}>`;
 }
 const common=gradient('shade','000000/0 000000/0 030c1e/.42','r')+
   gradient('glass','0b1d34/.93 061322/.86','d')+
   gradient('steel','293751 6a8295 d5eef9 85a2bb 3d5274 12243c 0a182a','h')+
   gradient('warm','fff9cd/.96 ffcb78/.4 ffb164/.12 ffb164/0','r');
 const pane=(x,y,width,height,edge='#8498ae')=>rect(x,y,width,height,fill('glass'),10,stroke(edge,1.3));
 const root=(id,label,defs,scene,overlay)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" viewBox="0 0 800 450" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block" font-family="Instrument Sans,system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round">
   <defs>${common+defs}</defs>${scene}${rect(0,0,800,450,fill('shade'))}${overlay}
 </svg>`.replaceAll('id="','id="fi'+id+'-').replaceAll('url(#','url(#fi'+id+'-').replaceAll('href="#','href="#fi'+id+'-');

 // M20. Twin radio dishes on separate ridges. The same number of bits
 // leaves each observatory until the weather station joins the western link.
 const dishDefs=gradient('sky','08132c 172853 4a4775 e69a78 ffe8b5')+
   gradient('valley','ab6675 433960 1d2441')+
   gradient('rock','35364e 0f182d 060e21')+
   gradient('deck','b1b8c6 46597e 203152 111d34')+
   gradient('bowl','fef6e2 b6cae7 7084a5 43567a 304166','d')+
   gradient('bowlRim','292e48 657998 dca48a 754d56 2a3554')+
   `<pattern id="cross" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect fill="#483c37" width="11" height="11"/><path stroke="#ffcb7b" stroke-width="4" d="M0 0V11"/></pattern>`+
   `<g id="star">${path('M-8 0L-1 -1L0 -9L1 -1L8 0L1 1L0 9L-1 1Z','#f6edda')}</g>`+
   `<g id="pine">${path('M0 0L-6 -1L-3 -6L-5 -5L-2 -12L-4 -11L0 -23L4 -10L2 -12L5 -5L3 -6L7 0Z','#081226')}</g>`+
   `<g id="dish">`+
   oval(0,78,99,13,'#040914')+rect(-48,64,96,15,fill('steel'),5)+
   path('M-34 67L-21 10L20 10L34 67Z',fill('steel'),'#122544',3)+
   line('M-24 62L-7 12M24 62L7 12','#0c192f',4)+
   path('M-37 58L-46 4L-34 -5L-23 0L-16 58Z',fill('deck'),'#839dc7',1)+
   rect(-38,58,71,5,'#7291ac')+dot(-34,6,12,fill('steel'),stroke('#263451',3))+dot(-34,6,5,'#18233c')+
   g('translate(0 -12) rotate(22)',
      path('M-104 -2Q-8 111 104 -2Q38 44 -104 -2',fill('bowlRim'),'#273553',3)+
      many(9,i=>line(`M${-96+i*24} ${2+Math.sin(i*Math.PI/8)*24}Q${-54+i*13} 50 0 54`,'#2a3853',2))+
      oval(0,0,104,25,fill('bowl'),stroke('#e7f0ef',3))+
      oval(0,0,73,17,'none',stroke('#536682',1.6))+
      many(10,i=>line(`M0 0L${n(103*Math.cos(i*.63))} ${n(24.5*Math.sin(i*.63))}`,'#546c92',1.6))+
      line('M-87 13L0 -78L85 14M-50 -21L0 -78L53 -21','#19273e',5)+
      line('M-87 12L0 -79L85 13M-51 -22L0 -79L53 -22','#fff4d3',1.75)+
      path('M-11 -65L-5 -83H5L11 -65Z',fill('steel'),'#223250',2)+
      rect(-9,-88,18,7,'#ffc275',2,stroke('#703a31',2)))+
   '</g>';
 const ridge=path('M-15 291L67 309L117 311L234 356L358 394L503 365L674 321L821 304V455H-15Z','#172541')+
    many(32,i=>use('pine',i*479%800,390-Math.abs(i*479%800-400)*.16,0,1+(i%7)*.23))+
    path('M-15 291L51 313L126 318L182 341L350 404L551 362L674 335L745 310L821 310V455H-15Z','#070e22')+
    line('M-8 296L70 319L125 321M570 359L664 339L751 310H822','#d1866244',3)+
    many(34,i=>use('pine',i*439%800,447-Math.abs(i*439%800-400)*.22,0,1.65+(i%5)*.39));
 const mountain=rect(-24,-20,850,460,fill('sky'))+
    many(89,i=>wash(.3+(i%7)/11,dot((i*419+15)%800,(i*i*97+21*i+18)%185,1+(i%5)/5,'#eff3ff')))+
    use('star',310,85,0,.68)+use('star',545,94,0,.46)+
    oval(408,215,341,127,fill('warm'))+
    path('M-20 226L87 145L139 171L177 149L236 186L287 164L375 207L451 158L470 165L511 140L557 175L620 147L720 190L787 141L840 160V410H-20Z',fill('valley'))+
    path('M266 186L326 127L353 155L367 144L397 187L418 180L477 220L513 185L585 253H162Z','#625074')+
    path('M274 178L326 127L310 157L323 147L318 168L343 149L325 186L367 144L376 159L368 155L342 193L291 213Z','#b6868c')+
    path('M303 148L326 127L342 145L329 137L323 143L321 138L315 149L315 143Z','#ffdbb8')+
    path('M-20 221L75 190L121 206L170 195L282 222L339 205L430 227L573 182L652 202L693 174L823 206V355H-20Z','#403353')+
    path('M-20 262L122 236L262 244L395 279L531 247L590 245L732 210L825 229V414H-20Z',fill('rock'))+
    path('M-20 277L131 264L217 270L341 289L381 317L477 303L530 281L680 263L821 277V460H-20Z','#0b152a')+
    many(57,i=>use('pine',(i*247)%800,270+(i*47)%36+Math.sin(i)*8,0,.4+i%4/4))+
    many(33,i=>dot(311+(i*91)%157,261+i*47%42,1+(i%2),i%3?'#fcbb85':'#aff1ef'));
 function station(x,side,progress){
   return g('translate('+x+' 208) scale('+side+' 1)',
      rect(-112,61,220,19,fill('deck'),3)+
      path('M37 60v-25h49l15 12v21H37Z','#364760','#172640',2)+
      rect(41,47,55,5,'#ffcd91')+line('M60 46V55M80 46V55','#26314f',3)+
      use('dish',0,0)+
      line('M-70 81H72M-70 69H-33M-70 74H-33','#92a7bc',1.5)+
      many(5,i=>line('M'+(-70+i*9)+' 68v13','#92a7bc',1.4))+
      wash(progress,dot(31,-91,34,fill('warm'))+dot(31,-91,4,'#fffacb')+
       many(3,i=>line(`M${20+i} ${-105-i*8}q11 -4 26 9`,'#ffe0a6',2.4))));
 }
 function weather(t){
   return at(68,280,
     line('M-17 0L0 -74L17 0M0 -104V0M-10 -31L13 -14M10 -31L-13 -14M-7 -46L10 -32M7 -46L-10 -32','#c7e3ed',3)+
     rect(-14,-66,28,20,fill('steel'),3)+
     many(3,i=>{
       const a=t*3+i*2.094,x=23*Math.cos(a),y=-98+6*Math.sin(a);
       return line(`M0 -98L${n(x)} ${n(y)}`,'#ffcf8c',3)+oval(x,y,7,5,'#ffb764',stroke('#5d3a2d',1.5));
     })+
     dot(0,-77,18,fill('warm'))+dot(0,-77,4,'#fff7ce'));
 }
 function links(t,model){
   const active=!!model,arrived=active?model.senders>1:t>=8;
   const count=active?model.senders:arrived?2:1,cap=active?model.capacity:120;
   const pulses=active?1:ease(t,3.75,4.65);
   const shift=active?0:n((1-ease(t,0,5))*-10);
   const terrain=g(`translate(${shift} 0)`,mountain);
   const camera=active?1:1+.065*(1-ease(t,0,4));
   const foreground=g(`translate(400 208) scale(${n(camera)}) translate(-400 -208)`,
      station(215,1,pulses)+station(585,-1,pulses));
   const signal=arrived?weather(active?1:Math.min(t,12))+
     line('M68 210V296Q68 309 81 309H172Q185 309 185 300V279',gold,4,'stroke-dasharray="7 7" stroke-dashoffset="'+(active?0:n(-14*(Math.min(t,12)-8)))+'"'):'';
   const headings=['West','East'].map((side,i)=>{
     const x=28+i*412;
     return pane(x,17,332,57)+text(x+166,56,side+' · '+cap+' Mb/s',32);
   }).join('');
   const chart=[0,1].map(i=>{
     const x=26+i*394,m=i?1:count,units=active?(i?model.east:model.west):0;
     let overlay='';
     if(active){
       const span=324/m;
       overlay=text(x+177,39,'Survey '+units+' Mb/s',31,mint)+
       many(m,k=>rect(x+15+k*span,54,span-4,17,k?fill('cross'):mint,2,stroke(k?gold:'#b4f8ea',1)))+
       text(x+177,105,m+' sender'+(m>1?'s':''),29,ice);
     }else if(t>=4){
       const fraction=.06+.51*ease(t,4,8);
       overlay=text(x+177,44,arrived?(i?'Survey only':'Survey + weather'):'Star survey',31,i||!arrived?ice:gold)+
         rect(x+18,68,318,19,'#2a4359',4)+rect(x+18,68,318*fraction,19,mint,4)+
         (arrived?dot(x+305,78,22,'#15243c',stroke('#b2cde2'))+text(x+305,90,'?',34,ice):'');
     }
     return overlay?pane(x,8,354,115)+overlay:'';
   }).join('');
   const panel=at(0,313,chart);
   const description=active?`West survey ${model.west} and East survey ${model.east} megabits per second.`:
     'Independent West and East survey links.'+(arrived?' A weather feed now shares West. Both progress markers are paused.':'');
   return root('20',description,dishDefs,terrain+ridge+foreground+signal,headings+panel);
 }

 // M16. Reuse the exact branch drawing and lens position for dated frames.
 // A visible gap in the stem records day 60. No tag carries into the fruit photo.
 const woodDefs=gradient('sunrise','12302c 40714b bfbd68 3f6348')+
   gradient('canopy','758844 456536 1e412b 071e20')+
   gradient('leafLight','dfed6a 93bb3e 488027 185321 07372b 0c271c','d')+
   gradient('trunk','24231f 554136 897662 514238 655244 3d332c 594e40 ceaa73','h')+
   gradient('bark','cdad71 756252 8c6950 614538 302623')+
   gradient('peat','88673c 453825 2c261d','r')+
   gradient('wrap','e3ffff/.66 3e7076/.3 1e362b/.04 9dedcc/.31 145470/.83','d')+
   gradient('skin','ffa057 f8684d d62b3d 7b1430 491929','d')+
   gradient('darkLeaf','062621/.05 0b2823/.32 07251d')+
   gradient('dapple','ffed97/.82 f5eb74/.52 cbea6c/.28 f1ee7a/0','r')+
   `<pattern id="furrows" width="59" height="96" patternUnits="userSpaceOnUse">`+
     many(10,i=>at(i*6,i*73%63,line(`M0 0l1 7l-2 4l2 9l-2 ${6+i%7}`,i%3?'#27190888':'#e7c79988',i%2?1.1:2.8)))+
     line('M11 1L15 14 9 22L16 31M49 90L51 78 46 73 43 62M33 59L31 28','#36231966',4)+'</pattern>'+
   `<pattern id="lengthwise" href="#furrows" patternTransform="rotate(87)"/>
    <g id="leaf">`+path('M0 0C19 -16 57 -14 93 4Q33 17 0 0Z',fill('leafLight'),'#183823',1)+
   path('M2 0Q48 -2 92 4Q45 16 2 0Z','#05391f58')+
   line('M-6 0Q28 -6 85 3','#b0cc65',1.35)+
   many(5,i=>line(`M${9+i*12} ${-1+i*.4}l12 -5m-12 5l10 6`,'#a7c16d',.9,'opacity=".67"'))+'</g>'+
   `<g id="cluster">`+line('M-47 0Q12 -9 71 3','#76904e',2.8)+
     use('leaf',-33,-2,-58,.95)+use('leaf',-16,-3,55,.8)+use('leaf',6,-4,-54,.95)+
     use('leaf',20,-3,42,.95)+use('leaf',34,0,-31,.72)+use('leaf',59,2,7,.86)+'</g>'+
   `<g id="fruit">`+
     path('M1 -30C-29 -32 -40 -9 -24 17Q-12 34 3 35C28 33 41 -8 22 -24Q13 -31 1 -30Z',fill('skin'),'#682129',1.5)+
     many(36,i=>{
       const x=Math.cos(i*2.4)*Math.sqrt(i)*4.36,y=Math.sin(i*2.4)*Math.sqrt(i)*4.9;
       return at(x,y,path('M-3 1L0 -3L4 -1L3 3L0 4Z',i%3?'#fb8a6244':'#ae10245e','#77142d88',.85)+line('M-3 1L0 -2L1 -2','#ffbe7ca6',1.35));
     })+wash(.32,oval(-13,-14,7,6,'#ffcb7b'))+'</g>'+
   `<g id="lychee">`+line('M0 -89Q5 -67 -22 -12M1 -79Q40 -39 34 4M0 -87Q-25 -69 -56 -21M-26 -60L-9 -26','#8e683a',5)+
     use('fruit',-49,-17,-15,.74)+use('fruit',9,-23,-14,.94)+use('fruit',40,8,-8,.89)+
     use('fruit',-30,17,18,1.03)+use('fruit',12,36,-13,.96)+use('leaf',4,-81,31,.64)+'</g>';
 const grove=rect(-40,-30,890,530,'#0c2924')+
   rect(-40,-20,890,500,fill('sunrise'))+
   path('M-40 256Q121 127 318 224T835 231V501H-40Z',fill('canopy'))+
   many(8,i=>at(i*118-31,0,
      wash(.38,line('M0 442L12 206M8 314L-32 231M8 304L49 238','#12332c',21)+
        oval(0,221,119,115,'#234c35'))))+
   many(14,i=>wash(.27,use('cluster',78*i%815,160+(i*71)%179,34+i*60,1.14+i%3*.5)))+
   oval(342,88,338,258,fill('dapple'))+oval(326,115,108,109,fill('warm'))+
   many(52,i=>wash(.15+i%4*.105,dot((293*i)%815,i*i*43%261+12,6+i*57%26,fill('dapple'))))+
   path('M-20 379Q278 321 800 351V470H-20Z',fill('darkLeaf'))+
   wash(.09,path('M350 39L81 450H10L344 39Z M370 34L215 450H152L358 34Z','#fff796'))+
   many(10,i=>use('cluster',(i*311)%852-8,(i*29)%67-26,31+i*143,.72+.1*(i%6)))+
   many(10,i=>use('cluster',i*87,459-(27*i)%50,201+i*57,1+i%3*.24));
 const fork='M25 485Q61 403 58 309C71 184 49 137 -14 38L-42 -26H57Q83 17 105 94Q136 24 229 -30H301C269 13 178 56 151 148Q135 209 193 240L195 266C147 258 129 320 152 389L172 487Z';
 const trunk=path(fork,fill('trunk'),'#35301d',2)+path(fork,fill('furrows'))+
   line('M-28 8Q81 146 76 253T52 465M149 409Q100 290 177 258','#120f0d5e',9)+
   line('M35 -10Q92 86 93 174M246 1Q123 77 127 205M134 337L141 418','#dbad747e',4)+
   line('M210 39Q287 24 373 5M244 33Q300 75 302 113','#574a36',16)+
   use('cluster',301,85,7,.83)+use('cluster',220,47,163,.75)+use('cluster',239,51,-9,1.1)+
   oval(102,186,16,25,'#473732',stroke('#86725c',4))+oval(102,186,7,14,'#352824');
 const tendrils=[
   'M-16 3C-50 13 -43 4 -52 26S-67 24 -69 34M-49 17q-4 7 -18 3M-57 30l3 7',
   'M-12 2Q-46 -11 -45 -29T-67 -34M-45 -18l-17 -5M-27 -3l-5 -12',
   'M-7 7Q-42 34 -15 48M-24 23q-14 3 -19 18M-22 36l8 3',
   'M-3 -9C-11 -26 -36 -35 -18 -48M-17 -26q6 -12 12 -13M-22 -33l-14 -3',
   'M5 -5C29 -21 6 -45 43 -44M16 -18q25 4 36 -13M23 -36l8 -1',
   'M3 2Q31 -3 39 13T58 27M39 10q8 -10 26 -2M51 25l2 8',
   'M0 4C5 20 25 29 9 48M12 30q15 0 21 11M7 16l-12 11',
   'M11 -2Q43 -14 55 -8T77 -17M40 -9l12 -10'
 ];
 function rootWrap(growth){
   return at(330,0,
    path('M-113 -28L-93 -20C-61 -79 53 -79 93 -20L108 -27L104 27L88 18C40 86 -71 67 -92 19L-113 23Z',fill('peat'),'#3d3631',2)+
    many(48,i=>dot(i*157%145-72,i*83%66-30,i%3+1,i%2?'#ad814d':'#493323'))+
    path('M-95 -11Q-10 -17 94 -12L91 6L-94 11Z',fill('bark'))+
    wash(growth,tendrils.map((d,i)=>line(d,'#3f271c',5.6)+line(d,i%3?'#ffedb1':'#ffcd87',i%3?3.3:4)).join(''))+
    path('M-115 -41L-93 -23C-71 -78 64 -75 91 -25L115 -38L109 -16L114 27L95 22C49 85 -72 70 -93 23L-117 38L-110 8Z',fill('wrap'),'#b6c9ad',2)+
    wash(.75,line('M-89 -15Q-36 -76 57 -40M-77 -10L-35 -39M-63 42Q0 68 69 36M82 -17L67 23','#d1f2d9',3))+
    [-96,93].map(x=>at(x,0,rect(-5,-26,11,49,'#c79c62',2,stroke('#493629',1.5))+
     line('M-2 -24V22M2 -24V20','#fbe39f',2))).join(''));
 }
 function stem(record,growth){
   const cut=record===2;
   const y=record===2?8:0;
   const shaft='M0 -18Q79 -28 166 -18T402 -14L524 -30L632 -51L646 -43Q516 4 419 10L96 26L0 30Z';
   const bark=path(shaft,fill('bark'),'#402518',2)+path(shaft,fill('lengthwise'))+
     many(6,i=>line(`M0 ${-16+i*8}Q95 ${-23+i*10} 202 ${-13+i*6}L487 ${-14+i*3}`,i%2?'#301c1699':'#e3ab716e',2))+
     line('M160 -12Q180 -50 227 -87M461 -10Q504 -80 555 -83M526 -23Q564 8 594 55','#583621',12)+
     line('M158 -20Q178 -53 225 -90M465 -16Q508 -81 554 -88M529 -25Q566 8 598 53','#b19054',3)+
     use('cluster',228,-88,-23,.93)+use('cluster',552,-86,32,1.2)+
     use('cluster',626,-47,-20,1.12)+use('cluster',596,60,72,1.22)+
     use('leaf',485,-33,46,.9)+use('leaf',205,-71,-145,.83)+use('leaf',540,-14,12,1.25);
   return trunk+g('translate(128 261) rotate(-8)',
     (cut?rect(-5,-17,54,46,fill('bark'),5)+oval(51,6,9,21,'#daa569',stroke('#57301e',3)):'')+
     g(`translate(0 ${y})`,
       (cut?`<g clip-path="url(#gap)">${bark}</g>`+oval(137,3,11,25,'#edbd7c',stroke('#693825',3)):bark)+
       rootWrap(growth)+
       at(167,4,line('M-12 -22Q0 -39 12 -21L4 64H-2Z','#452c11',5)+
       line('M-12 -22Q0 -39 12 -21L4 64H-2Z','#f7d98f',2)+
       g('translate(0 47) rotate(11)',
         rect(-43,3,86,78,'#18241f',10)+rect(-43,0,86,77,'#ffda8a',9,stroke('#825823',3))+
         dot(0,12,6,'#64401d',stroke('#bc8835'))+g('scale(-1 1)',text(0,61,'L7',44,'#382615'))))));
 }
 const fruitTree=path('M799 465L759 347Q729 206 809 -17H678Q665 118 680 192L622 149L584 165Q678 261 677 339L667 457Z',fill('trunk'))+
   line('M736 288Q595 105 356 118M599 175Q552 223 339 274M687 217Q767 161 859 262','#533523',24)+
   line('M738 280Q587 99 356 113M603 174Q551 220 339 270','#a97944',5)+
   many(11,i=>use('cluster',445+(i*131)%340,96+(i*347)%209,56+i*87,.85+i%4*.13))+
   [[518,175,.8],[635,278,1.05],[720,155,.75],[500,345,.71],[745,366,.68]]
   .map(([x,y,s])=>use('lychee',x,y,0,s)).join('')+use('leaf',642,234,-151,1.09)+use('leaf',475,279,-33,.71);
 function orchard(t,model){
   const record=model?model.record:t<8?0:1;
   const split=!model&&t>=12;
   const fruit=record===3;
   const grow=record>0?1:0;
   const glow=model?0:ease(t,.5,1.2)*(1-ease(t,3,3.95));
   const trace=model?0:ease(t,4,5.4)*(1-ease(t,7,7.95));
   const shift=model||split?0:1-ease(t,0,3.9);
   const layer=stem(record,grow)+
     wash(glow,wash(.45,dot(302,330,88,fill('warm')))+dot(302,330,68,'none',stroke('#fff4a9',4)))+
     wash(trace,line('M271 244Q183 251 135 280','#fff2a1',6,`stroke-dasharray="175" stroke-dashoffset="${n((1-trace)*175)}"`)+
       dot(132,278,27,'none',stroke('#fff2a1',3)));
   let shot=grove;
   if(split)shot+=g('translate(404 67) scale(-.75 .75)',layer)+
     `<g clip-path="url(#other)">${grove+fruitTree}</g>`+line('M404 0V450','#edf1e1',4);
   else if(fruit)shot+=g('translate(-630 -153) scale(1.72)',fruitTree);
   else shot+=g(`translate(${n(800+39*shift)} ${n(-25*shift)}) scale(${n(-1-.095*shift)} ${n(1+.095*shift)})`,layer);
   const when=fruit?'Undated':split?'Day 32':model?model.date:record?'Day 32':'Day 1';
   const badge=(x,s)=>pane(x,20,192,57,'#b8bf98')+text(x+96,59,s,33);
   const caption=badge(24,when)+(split?badge(580,'Undated'):'');
   const alt=fruit?'Fruit in an undated orchard photograph.':
     when+' · Branch L7. '+(record===2?'A gap separates the cut stem from the trunk. ':'The branch meets the trunk. ')+
     (grow>.6?'Pale roots are visible inside the wrap. ':'')+(split?'A separate undated fruit photograph has no visible tag.':'');
   return root('16',alt,woodDefs+'<clipPath id="gap"><path d="M136 -330H750V300H136Z"/></clipPath><clipPath id="other"><path d="M404 0H800V450H404Z"/></clipPath>',
     shot,caption);
 }

 // M17. Positions are schematic. Violet represents invisible EUV.
 // A folded mirror relay keeps the three observation planes fixed.
 const opticsDefs=gradient('chamber','0d1c2d 203e55 0c192d 07142a')+
   gradient('glassLens','6fd7ef/.94 c3ebff/.35 7188d0/.24 324869/.56 77d4ed/.95','h')+
   gradient('unfocused','98deda/0 9bedef/.58 cbfff7 9bedef/.58 98deda/0','h')+
   gradient('wafer','2d5664 28547e 5f769c 0d324e','d')+
   gradient('ultra','f4e3ff/.97 b67afa/.65 bc95ff/.28 a896ff/0','r')+
   `<pattern id="mesh" width="38" height="38" patternUnits="userSpaceOnUse">${path('M0 38V0H38','none','#72b2d142',1)}${dot(0,0,2,'#9bbfd3')}</pattern>
    <g id="foil">${rect(-32,-10,64,17,'#16263d',3,stroke('#7897b6',2))+
     many(4,i=>line(`M-29 ${-8+i*4}h58`,i%2?'#b594fa':'#ceebf4',2))}</g>`;
 const chamber=rect(0,0,800,450,fill('chamber'))+
   rect(0,0,800,450,fill('mesh'))+
   many(8,i=>rect(65+i*96,61,8,275,'#9eebf009'))+
   path('M0 410L202 280H605L800 410V450H0Z','#1d3751')+
   many(17,i=>line(`M${50*i} 450L${202+25*i} 281`,'#5b789340',1.5))+
   many(5,i=>line(`M0 ${272+i*i*7}H800`,'#a0dbea15',2));
 function circuit(t){
   const old=t>=4,progress=ease(t,4,5.05);
   const design=rect(-119,-95,238,188,fill('wafer'),14,stroke('#a3f2eb',3))+
    many(8,i=>{
      const edge=i%2?1:-1,y=i*20-67;
      return line(`M${edge*105} ${y}h${-edge*28}l${-edge*14} 14v9h${-edge*6}`,'#89dce0',3)+dot(edge*105,y,4,'#f3d58c');
    })+
    [-1,1].map(s=>rect(s*22-7,-63,14,126,'#b4fff3',2)).join('')+
    line('M-22 -75H22M-22 -80v10M22 -80v10',gold,3);
   const sample=at(222,175,design);
   const lens=at(576,175,dot(0,0,111,fill('steel'))+
     dot(0,0,103,'#0a1c35',stroke('#789eb1',3))+
     many(28,i=>g(`rotate(${i*360/28})`,line('M0 -97v7','#335d79',2)))+
     (old?wash(progress,rect(-76,-77,152,154,fill('unfocused'),21)):'')+
     wash(1-progress,[-1,1].map(s=>rect(s*22-7,-63,14,126,'#b4fff3',2)).join(''))+
     line('M-22 -75H22M-22 -80v10M22 -80v10',gold,3));
   const steps=['Expose','Develop','Transfer'].map((s,i)=>{
     const bars=(x,color)=>[-47,0,47].map(v=>rect(x+v-14,0,28,17,color)).join('');
     const base=i===2?at(0,14,bars(0,'#a1d4ef')):rect(-61,14,122,17,'#a1d4ef');
     return at(155+245*i,344,base+bars(0,'#edab72')+
       (i===0?[-1,1].map(s=>rect(s*23.5-9,0,18,14,'#ffd890')+
        line(`M${s*23.5} -20V0`,'#cdb3ff',6)).join(''):'')+
       line('M-64 33H64','#617ca1',5)+text(0,76,s,30));
   }).join('');
   const captions=text(222,49,'Design',33)+text(576,49,old?'Old image':'Target',33)+
      pane(22,307,756,131)+steps+line('M255 362h41l-10 -9m10 9l-10 9M500 362h41l-10 -9m10 9l-10 9','#b0c3d9',3);
   const zoom=1-.075*(1-ease(t,0,3));
   return root('17',old?'The original image blends two narrow design lines.':'Two narrow lines on a chip design.',
     opticsDefs,chamber+g(`translate(400 175) scale(${n(zoom)}) translate(-400 -175)`,
       sample+lens+line('M356 175H450l-11 -10m11 10l-11 10','#aed4eb',4)),captions);
 }
 function optics(t,model){
   if(!model&&t<8)return circuit(t);
   const experiment=!!model,mirror=model?.path===1,air=model?.medium===1;
   const selected=model?.monitor??-1,signal=model?.levels||[];
   const end=experiment?4:4*ease(t,8.05,10.5);
   const pulse=experiment?0:n(-Math.min(12,t)*34);
   const introMarks=experiment||t>=12;
   const rail=rect(27,268,745,13,fill('steel'),4)+rect(34,284,731,8,'#42627c',2)+
     many(42,i=>line(`M${43+17*i} 270v${i%5===0?9:4}`,'#101c32',1.5));
   const source=at(81,207,rect(-41,-48,75,108,fill('steel'),8,stroke('#041321',4))+
     rect(-26,-32,55,73,'#182439',6)+rect(7,-20,45,40,fill('steel'),5,stroke('#102d40',3))+
     oval(51,0,9,20,'#decbff',stroke('#693d87',2))+
     many(4,i=>line(`M-34 ${-22+16*i}h29`,'#7992a2',4))+
     dot(53,0,42,fill('ultra')));
   const sensor=at(698,207,rect(-29,-68,72,129,fill('steel'),10,stroke('#122338',3))+
     rect(-38,-47,24,96,'#506d82',4,stroke('#a5bac8',1))+
     rect(-38,-34,15,68,'#09111b',3)+rect(0,-42,33,74,'#0f2236',3)+
     (model?.detected?line('M5 -8l9 11l14 -29',mint,5):line('M6 -8H25',gold,4))+
     many(4,i=>line(`M-15 ${36+5*i}h47`,'#102134',2)));
   // In the air trial only the final leg loses additional signal.
   const gas=rect(490,138,152,117,air?'#58768c66':'#1d2f4963',11,stroke('#abc5da',1.5))+
      (air?many(38,i=>dot(499+(i*173)%132,151+(i*i*17)%93,1+i%3,'#acc8ceaa')):'')+
      text(566,120,air?'Air':'Vacuum',28,ice);
   const entry='M134 207H277';
   const pathD=mirror?'M277 207V149H409V207':'M277 207H340';
   const after=mirror?'M409 207H485':'M350 207H485';
   const final='M485 207H663';
   const ray=(d,bright,percent=1)=>{
     if(percent<=0)return '';
     const length=`pathLength="100" stroke-dasharray="${n(100*percent)} 101"`;
     return wash(bright,line(d,'#ab67fc50',15,length)+line(d,'#d893ff',5,length)+
       (percent>.98?line(d,'#fff7fc',2,`stroke-dasharray="6 11" stroke-dashoffset="${pulse}"`):''));
   };
   const strength=mirror?.78:.22;
   const beam=ray(entry,1,clamp(end))+ray(pathD,1,clamp(end-1))+
     ray(after,strength,clamp(end-2))+ray(final,strength*(air?.22:1),clamp(end-3));
   const relay=mirror?
      use('foil',277,207,-45)+use('foil',277,149,-45)+use('foil',409,149,45)+use('foil',409,207,45):
      path('M345 145Q302 207 345 262Q388 207 345 145Z',fill('glassLens'),'#b0ecff',3)+
      line('M344 155Q316 207 342 250','#d8ffff',2,'opacity=".8"')+
      path('M328 255H361V268H328Z',fill('steel'));
   const label=mirror?'EUV mirrors':'Glass lens';
   const top=pane(16,14,768,57)+text(35,53,'EUV · false color',31,lavender,'start')+
     text(756,53,(experiment?'Detect ≥ '+model.threshold:'Detect ≥ 10'),31,ice,'end')+text(345,103,label,29);
   const monitors=[189,480,642].map((x,j)=>{
     const pos=[134,400,666][j],chosen=selected===j,edge=chosen?mint:'#718ba7';
     const status=experiment?signal[j]+(signal[j]===1?' unit':' units'):j===2?'Dark':'?';
     const selectedTick=chosen?path(`M${pos-12} 303h24l-12 13Z`,mint):'';
     return line(`M${x} 230V287L${pos} 313`,edge,chosen?4:2,'stroke-dasharray="6 5"')+
       dot(x,207,16,'none',stroke(edge,chosen?4:2))+
       pane(pos-119,315,238,122,edge)+selectedTick+
       text(pos,360,['Entry','After relay','Sensor'][j],29,chosen?mint:ice)+
       text(pos,410,status,34,j===2&&model?.detected?mint:gold);
   }).join('');
   const bottom=introMarks?monitors:pane(158,326,484,84)+text(400,380,'Same lens · new light',34);
   const labelText=experiment?`${label}. Final leg in ${air?'air':'vacuum'}. Readings ${signal.join(', ')}. Threshold ${model.threshold}.`:
     'Extreme ultraviolet light, in false color, enters the original glass relay in vacuum.'+(introMarks?' The detector stays dark.':'');
   return root('17',labelText,opticsDefs,chamber+rail+gas+source+beam+relay+sensor,top+bottom);
 }
 function draw(id,{time=0,mode='intro',values={},motion=true}={}){
   if(!['M16','M17','M20'].includes(id))return '';
   let t=Math.max(0,Math.min(16,Number.isFinite(time)?time:0));
   if(!motion)t=Math.min(3,Math.floor(t/4))*4+3.6;
   const model=mode==='experiment'?w.FieldLessons[id].experiment(values).model:null;
   if(id==='M16')return orchard(t,model);
   if(id==='M17')return optics(t,model);
   if(id==='M20')return links(t,model);
   return '';
 }
 w.FieldInstruments=Object.freeze({draw});
})(typeof window==='undefined'?globalThis:window);
