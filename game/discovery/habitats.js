/* Wild Earth. All measurements in these field notebooks are invented.
   Each SVG is drawn from the same state as the accessible controls. */
(function(D){
  'use strict';
  const {PI,cos,sin,round,min,max,hypot}=Math,tau=2*PI;
  const mint='#82edcf',gold='#ffd487',cream='#fff1dc',blue='#95ccff',pink='#ff99a7',
    violet='#c3afff',dark='#0b1629',ink='#eaf6ff',slate='#506785';
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const fmt=x=>+x.toFixed(2),clamp=(x,a,b)=>max(a,min(x,b));
  const text=(x,y,t,c=ink,align='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${align}">${t}</text>`;
  const path=(d,c,w=1.5,fill='none',dash='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
  const shape=(d,c)=>path(d,'none',0,c);
  const line=(x,y,a,b,c,w=2,dash='')=>path(`M${x} ${y}L${a} ${b}`,c,w,'none',dash);
  const rect=(x,y,w,h,c,r=0,border='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" stroke="${border}"/>`;
  const dot=(x,y,r,c,stroke='none',width=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${width}"/>`;
  const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
  const grad=(id,a,b)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const row=(s,key,names)=>names.map((name,i)=>[name,()=>{s[key]=i},s[key]===i]);
  function run(s,...args){
    // A playback belongs to a specific combination of the controls.
    const key=args.join('/');
    return {t:s.run===key?s.elapsed:0,advance:t=>{s.run=key;s.elapsed=t}};
  }
  function pine(x,y,h,light,shade){
    const w=.27*h;
    const side=(d,c)=>shape(`M${x} ${y-h}l${d*w*.68} ${h*.38}h${-d*w*.29}l${d*w*.5} ${h*.26}h${-d*w*.37}l${d*w*.48} ${h*.23}H${x}Z`,c);
    return line(x,y,x,y-h*.38,'#b57f60',max(1,h*.065))+side(-1,light)+side(1,shade);
  }
  D.add('forests',{
    title:'The missing pine height',
    goal:'The photo shows a 3 m pole shadow and a 12 m tree shadow. Change the sunlight and drag the pine tip until both shadows reach the flags.',
    init:()=>({sun:0,height:5}),
    render(s,u){
      const post=2+s.sun,shadow=post*s.height/2,base=129,px=29,x=110,k=9;
      const tip=base-k*s.height,postEnd=px+k*post,treeEnd=x+k*shadow;
      const flag=where=>line(where,base-20,where,base+4,cream,1.3)+shape(`M${where} ${base-20}l11 4 -11 5Z`,pink);
      const sunY=24+17*s.sun;
      const image=grad('forest-hour','#13274c','#c07662')+rect(0,0,320,132,'url(#forest-hour)')+
        dot(33,sunY,18,'#fff3cd1c')+dot(33,sunY,11,'#fff0b8')+
        shape('M0 83L45 66 93 93 142 69 194 88 241 49 320 87V139H0Z','#4d4564')+
        shape('M0 101Q66 72 144 113Q205 82 320 89V139H0Z','#26405a')+
        many(29,i=>pine(i*12,119+(i%3),17+(i*13)%24,'#173b47','#173443'))+
        shape('M0 114Q101 122 320 113V134H0Z','#25524a')+rect(0,129,320,39,'#142f39')+
        line(0,base,320,base,'#4d9983',2)+line(px,base,postEnd,base,gold,5)+
        line(x,base,treeEnd,base,gold,5)+line(px,base,px,base-18,mint,4)+
        line(px,base-18,postEnd,base,cream,1.7,'3 3')+line(x,tip,treeEnd,base,cream,1.7,'4 3')+
        flag(px+27)+flag(x+108)+pine(x,base,k*s.height,'#98e5bb','#2b937d')+
        dot(x,tip,5.4,dark,mint,2.1)+text(x,tip-11,s.height+' m',cream)+
        rect(7,83,58,19,dark,6)+text(36,97,'2 m',mint)+
        text(43,152,post+' m',gold)+text(185,152,shadow+' m shadow',gold);
      u.draw(image,`A two meter pole casts a ${post} meter shadow. The ${s.height} meter pine casts a ${shadow} meter shadow. Flags mark three and twelve meters.`,
        (a,b)=>{s.height=clamp(round((base-b)/k),4,10)});
      u.buttons(row(s,'sun',['High sun','Mid sun','Low sun']));
      u.slider('height','Pine height',4,10,1,' m');
      u.read('The pole is always 2 m tall. Both shadows grow in the same proportion as the sun drops.');
      if(post!==3)u.note(post>3?'The pole shadow passes its flag. Raise the sun a step.':'The pole shadow falls short of its flag. Lower the sun a step.','try');
      else if(shadow!==12)u.note('The pole matches. How many copies of its shadow would reach the second flag? Scale its height by that factor.','try');
      else u.note('Both flags match. The shadow is four times as long, so the tree stands four times as tall as the 2 m pole.','ok');
    }
  });

  // The letters identify individuals in this fictional pair of photographs.
  // Every portrait also has unique ears, fur or a forehead mark.
  const deer=['#df9068','#d8b185','#b87b5b','#aa704e','#dda577','#ad826b'];
  function portrait(letter,x,y,marked){
    const i=letter.charCodeAt(0)-65,c=deer[i];
    const ear=d=>shape(`M${x+8*d} ${y-4}q${11*d} -1 ${13*d} -13q${-10*d} 1 ${-16*d} 8Z`,c)+
      line(x+d*10,y-8,x+d*16,y-13,'#793f41',2.2);
    return rect(x-26,y-21,52,57,marked?'#5c442b':'#112638',8,marked?gold:'#37506a')+
      ear(-1)+ear(1)+oval(x,y,12,14,c)+oval(x,y+7,8,7,'#ffe2b0')+
      dot(x-6,y-1,1.8,dark)+dot(x+6,y-1,1.8,dark)+oval(x,y+5,3,2.1,dark)+
      many(i%3+1,j=>dot(x+5*(j-(i%3)*.5),y-7-(j%2)*2,1.9,cream))+
      (i>=3?line(x-3,y+10,x+3,y+10,'#874043',1.2):'')+
      text(x,y+30,letter,marked?gold:cream)+
      (marked?path(`M${x+9} ${y+24}l4 4 8 -9`,gold,2.4):'');
  }
  D.add('wildlife',{
    title:'Double sightings',
    goal:'Each letter belongs to one deer. Mark every repeat in the dusk photo, then set the number of different deer across both photos.',
    init:()=>({marked:[],count:8}),
    render(s,u){
      const morning=['A','B','C','D'],dusk=['D','F','A','E'];
      const marked=id=>s.marked.includes(id);
      const toggle=id=>{s.marked=marked(id)?s.marked.filter(x=>x!==id):[...s.marked,id]};
      const frame=(ids,y,name,night)=>rect(5,y-26,310,70,night?'#24304c':'#16454b',10)+
        dot(34,y-5,10,night?blue:gold)+(night?dot(38,y-9,9,'#24304c'):'')+
        text(35,y+24,name)+ids.map((id,j)=>portrait(id,95+62*j,y,night&&marked(id))).join('');
      u.draw(frame(morning,31,'Dawn',false)+frame(dusk,113,'Dusk',true),
        `Dawn shows A, B, C and D. Dusk shows D, F, A and E. Marked in the dusk photo, ${s.marked.join(', ')||'none'}.`,
        (x,y)=>{const j=round((x-95)/62);if(y>=87&&y<158&&j>=0&&j<4)toggle(dusk[j])},'tap');
      u.buttons(dusk.map(id=>['Mark '+id,()=>toggle(id),marked(id)]));
      u.slider('count','Different deer',4,8);
      u.read(`Eight portraits in all. You marked ${s.marked.length} as repeats.`);
      if(s.marked.some(id=>!morning.includes(id)))u.note('One gold letter only appears at dusk. Tap it again to remove the mark.','try');
      else if(s.marked.length!==2)u.note('Look for letters shared by both rows. Mark only their second appearances.','try');
      else if(s.count!==6)u.note('Both repeats found. Subtract one entry for each repeat from the eight portraits.','try');
      else u.note('Eight portraits show six different deer. A and D appear in both photos, so each counts only once.','ok');
    }
  });

  D.add('rivers',{
    title:'Reservoir gates',
    goal:'Start with 40 liters. Set the two gates so the model reservoir reaches 88 liters after eight minutes. Run the water to test your settings.',
    init:()=>({input:9,output:6}),
    render(s,u){
      const {t,advance}=run(s,s.input,s.output),gain=s.input-s.output,volume=40+8*t*gain;
      const level=145-.85*volume,target=145-.85*88;
      const stream=(x,y,a,b,rate)=>line(x,y,a,b,'#406888',13)+line(x,y,a,b,'#132b4a',9)+
        line(x,y,a,b,blue,1+rate*.31)+many(4,i=>{
          const v=(i/4+t*rate*.65)%1;
          return dot(x+(a-x)*v,y+(b-y)*v,2.3,cream);
        });
      const art=grad('reservoir-fill','#388da5','#154777')+
        rect(57,26,201,123,'#11283e',8,'#557392')+
        rect(61,level,193,145-level,'url(#reservoir-fill)')+
        path(`M61 ${level}`+many(16,i=>`q6 ${i%2?3:-3} 12.05 0`),mint,1.5)+
        many(15,i=>dot(68+i*13,141-((i*.37+t*1.6)%1)*(137-level),1.6+i%3*.41,'#7ed3ef73'))+
        stream(8,42,92,42,s.input)+line(92,42,92,max(42,level),blue,1+s.input*.31)+
        stream(240,127,311,127,s.output)+shape('M312 127l-9 -8v16Z',blue)+
        line(61,target,264,target,gold,1.8,'5 4')+text(287,target+4,'88 L',gold)+
        rect(122,112,74,23,'#0f2139',7)+text(159,128,fmt(volume)+' L',mint)+
        text(11,18,s.input+' L/min in',blue,'start')+text(310,160,s.output+' L/min out',blue,'end')+
        text(308,18,fmt(t*8)+' min',cream,'end');
      u.draw(art,`After ${fmt(8*t)} minutes there are ${fmt(volume)} liters. The gold line marks the goal of eighty eight liters.`);
      u.slider('input','Inflow',8,14,1,' L/min');
      u.slider('output','Outflow',4,8,1,' L/min');
      u.animate('Run eight minutes',advance,3.6);
      u.read(`Each minute, ${s.input} L enters and ${s.output} L leaves. The net gain is ${gain} L per minute.`);
      if(t===1)u.note(volume===88?
        'Exactly on the line. Six liters stay each minute, so the water gains 48 liters in eight minutes.':
        volume<88?'The level is low. Increase inflow or reduce outflow.':'The level is high. Let more out or reduce inflow.',volume===88?'ok':'try');
    }
  });

  function pointOnTrail(vertices,t){
    const pairs=vertices.slice(1).map(([x,y],i)=>[x-vertices[i][0],y-vertices[i][1]]);
    const lengths=pairs.map(([dx,dy])=>hypot(dx,dy));
    let d=t*lengths.reduce((a,b)=>a+b,0);
    for(let i=0;i<pairs.length;i++){
      if(d<=lengths[i])return pairs[i].map((v,j)=>vertices[i][j]+d*v/lengths[i]);
      d-=lengths[i];
    }
    return vertices.at(-1);
  }
  D.add('parks',{
    title:'A walk at Heron Lake',
    goal:'Choose a path and a steady pace. Arrive at the lodge exactly 70 minutes after leaving the gate. Both paths include a ten minute rest at a bench.',
    init:()=>({route:0,pace:16}),
    render(s,u){
      const {t,advance}=run(s,s.route,s.pace);
      const approach=s.route?4:3,walk=approach*s.pace,total=walk+10+2*s.pace,elapsed=t*total;
      const gate=[29,83],lodge=[289,83];
      const trails=[
        [[gate,[55,47],[83,49],[112,35],[150,41]],[[150,41],[191,37],[247,57],lodge]],
        [[gate,[49,107],[71,130],[92,120],[123,128],[150,125]],[[150,125],[207,128],[255,107],lodge]]
      ];
      const [a,b]=trails[s.route],resting=elapsed>=walk&&elapsed<walk+10;
      const position=elapsed<=walk+10?pointOnTrail(a,min(1,elapsed/walk)):pointOnTrail(b,(elapsed-walk-10)/(2*s.pace));
      const draw=(index,color,other)=>{
        const [first,last]=trails[index],y=first.at(-1)[1],ly=index?156:21;
        const d='M'+first.concat(last.slice(1)).join('L');
        return path(d,dark,7)+path(d,color,3.6,'none',other?'5 6':'')+
          rect(137,y-5,26,10,'#784632',2,cream)+line(141,y,159,y,cream,1.5)+
          rect(66,ly-14,50,19,'#0d2b37',7)+rect(198,ly-14,50,19,'#0d2b37',7)+
          text(91,ly,(index?4:3)+' km',color)+text(223,ly,'2 km',color);
      };
      const [x,y]=position;
      const art=rect(0,0,320,168,'#123b41')+
        many(9,i=>pine(11+i*36,28+(i%2)*7,16+(i*7)%13,'#376755','#1c554b'))+
        many(11,i=>pine(6+i*31,166-(i%3)*5,15+(i*7)%9,'#2d6a54','#1f4c4b'))+
        shape('M76 87Q75 66 122 62C150 41 188 66 214 61Q260 80 227 95C189 117 130 110 114 103Q75 111 76 87Z','#17547b')+
        line(106,93,131,93,'#5385a9',1.5)+line(203,74,221,74,'#5385a9',1.5)+
        draw(1-s.route,'#99b8c4',true)+draw(s.route,gold,false)+
        rect(17,72,24,21,'#234244',4,cream)+path('M22 90V77H36V90',cream,2.4)+
        rect(278,77,22,16,'#db9b61',1)+shape('M274 78L289 66 304 78Z','#fbceb4')+rect(286,82,6,11,'#4f3641')+
        text(158,88,resting?'Resting':fmt(elapsed)+' min',cream)+dot(x,y,7,mint,dark,2.5)+dot(x,y,2.8,dark);
      u.draw(art,`Ridge, three plus two kilometers. Shore, four plus two kilometers. ${s.route?'Shore':'Ridge'} chosen. ${fmt(elapsed)} minutes elapsed.${resting?' Resting on the bench.':''}`,
        (a,b)=>{s.route=b>84?1:0},'tap');
      u.buttons(row(s,'route',['Ridge path','Shore path']));
      u.slider('pace','Walking pace',9,21,1,' min/km');
      u.animate('Walk to the lodge',advance,4.5);
      u.read(`${approach+2} km to walk. Budget ten extra minutes for the stop at the bench.`);
      if(t===1)u.note(`Arrival after ${total} minutes. `+(total===70?
        'Right on time. Sixty minutes of walking and ten at the bench. Can you do it by the other route?':
        total<70?'You arrived early. Take more minutes per kilometer.':'You arrived late. Try a faster pace or a shorter trail.'),total===70?'ok':'try');
    }
  });

  // The camera looks slightly down on the globe with sunlight from screen
  // left. Both the day clock and the marker follow the same hour angle.
  function tiltedWorld(tilt,lat,t){
    const cx=89,cy=83,r=54,view=.34,c=cos(view),v=sin(view),a=sin(tilt),b=cos(tilt);
    const locate=(x,y,z)=>[fmt(cx+x*r),fmt(cy-r*(y*c-z*v)),z*c+y*v];
    const polar=(p,q)=>locate(cos(p)*cos(q)*b-sin(p)*a,cos(p)*cos(q)*a+sin(p)*b,cos(p)*sin(q));
    const north=locate(-a*1.26,b*1.26,0),south=locate(a*1.26,-b*1.26,0);
    const ring=(p,col,w,back)=>{
      const start=back?PI:0;
      return path('M'+Array.from({length:33},(_,i)=>polar(p,start+i*PI/32).slice(0,2)).join('L'),col,w,'none',back?'2 4':'');
    };
    const [x,y,z]=polar(lat,t*tau);
    return many(3,i=>line(6,61+22*i,25,61+22*i,gold,1.6)+shape(`M20 ${56+22*i}l8 5 -8 5Z`,gold))+
      dot(cx,cy,r,'#192c5a',slate,1.8)+shape(`M89 29A54 54 0 0 0 89 137Z`,'#317e91')+
      line(cx,cy-r,cx,cy+r,'#5799ad',1.3)+ring(0,blue,1,true)+ring(0,blue,1.2,false)+
      line(north[0],north[1],south[0],south[1],ink,1.4,'4 3')+
      dot(north[0],north[1],3.3,cream)+text(north[0]+(tilt<0?14:-14),north[1]+4,'N',cream)+
      ring(lat,'#b5865a',1.5,true)+ring(lat,gold,2.5,false)+
      dot(x,y,4.5,z>0?cream:dark,gold,2)+text(cx,162,lat===0?'Equator':round(lat*180/PI)+'° north',gold);
  }
  function dayDial(day,t){
    const x=237,y=82,r=56,start=(24-day)/2;
    const at=(h,radius)=>[fmt(x+radius*sin(tau*h/24)),fmt(y-radius*cos(tau*h/24))];
    const arc=(a,b,c)=>path(`M${at(a,r)}A${r} ${r} 0 ${b-a>12?1:0} 1 ${at(b,r)}`,c,10);
    const pos=at(24*t,r);
    return dot(x,y,r,'#10223d',blue,10)+arc(start,start+day,gold)+
      many(24,i=>line(...at(i,51),...at(i,62),dark,i%6?1.5:3))+
      line(x,y,...pos,cream,1.5)+dot(...pos,5,mint,dark,2)+dot(x,y,32,'#10223d')+
      text(x,y-4,fmt(day)+' h',gold)+text(x,y+14,'daylight',cream)+text(x,162,'One full day',blue);
  }
  D.add('seasons',{
    title:'A day on the gold circle',
    goal:'Find a northern town with sixteen hours of daylight to the nearest hour. Pick a season and latitude, then spin the planet for a full day.',
    init:()=>({season:1,latitude:35}),
    render(s,u){
      const {t,advance}=run(s,s.season,s.latitude);
      const lat=s.latitude*PI/180,tilt=(1-s.season)*23.44*PI/180;
      const daylight=24/PI*Math.acos(-Math.tan(lat)*Math.tan(tilt)),rounded=round(daylight);
      u.draw(tiltedWorld(tilt,lat,t%1)+dayDial(daylight,t%1),
        `The gold latitude is ${s.latitude} degrees north. At hour ${fmt(t*24)} of the turn, the dial shows ${fmt(daylight)} hours of daylight and ${fmt(24-daylight)} hours of night.`);
      u.buttons(row(s,'season',['June solstice','Equinox','December solstice']));
      u.slider('latitude','Northern latitude',0,60,5,'°');
      u.animate('Spin through a day',advance,4);
      u.read(`Gold shows daylight. Blue shows night. Our ideal day has about ${rounded} hours of light and ${24-rounded} of darkness.`);
      if(t===1)u.note(rounded===16?
        'A long summer day. The north leans toward the sun. Try the same town in December and watch the bright arc shrink.':
        s.season!==0?'Try the solstice when the north leans toward the sun.':
        rounded<16?'Travel farther north. More of the circle will face the sun.':'Move closer to the equator for less summer daylight.',rounded===16?'ok':'try');
    }
  });
})(window.MCDiscovery);
