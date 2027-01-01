/* Applied voyages. Each stage changes the question as well as the numbers.
   Work in whole units (cents, tenths, counts) until the last division. */
(function (root) {
  'use strict';
  const voyages = root.MCVoyages ||= {};
  const ask = (prompt,label,answer,work) => ({prompt,label,answer,solution:work+' = '+answer+'.'});
  // One visual per question: a flat picture (docs/PICTURES.md) or a 3D model
  // (docs/LABS3D.md). Both show only what the prompt gives; "?" is the unknown.
  const pic = (q,spec) => {q.pic=spec;return q};
  const solid = (q,model) => {q.model=model;return q};
  const sq = x => x*x;
  const bits = n => n.toString(2).padStart(5,'0');
  const places = n => [16,8,4,2,1].filter(b=>n&b).join(' + ')||'0';
  // Keep the seed and the live problem unchanged. If an example's wire
  // pattern is on the panel, teach the same operation with a different one.
  const contrast = (inputs,other) => ({prompt})=>inputs.every(x=>prompt.includes(x))?other:null;

  // A sheet measured in pixels, 324 wide, y up from the bottom edge.
  const board = (say,tall,...items) => ({type:'draw',h:tall,x:[0,324],y:[0,tall-18],items:items.flat(),say});
  const word = (x,y,label,color='ink',size=13) => ({text:[x,y],label,color,size});
  const seg = (x1,y1,x2,y2,color,more) => ({seg:[x1,y1,x2,y2],color,...more});
  const block = (x,y,w,h,color,more) => ({poly:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],color,...more});
  // Scale a w by h shape into a box and center it across the sheet.
  const fit = (w,h,W,H) => {
    const k=Math.min(W/w,H/h);
    return {k,w:w*k,h:h*k,x:162-w*k/2};
  };

  // Practical geometry: plans, sails, wheels and triangles drawn to scale.
  const yard = (a,b,say,{gap=0,inside='',length=a+' m'}={}) => {
    const f=fit(a,b,220,100),y=26;
    return board(say,f.h+72,block(f.x,y,f.w,f.h,'cyan',{width:3,fill:.12}),
      gap?[seg(f.x+f.w*.2,y+f.h,f.x+f.w*.2+gap*f.k,y+f.h,'amber',{width:6}),word(f.x+f.w*.2+gap*f.k/2,y+f.h+15,`gate ${gap} m`,'amber')]:[],
      word(162,y+f.h/2,inside,inside.includes('?')?'lime':'cyan'),
      word(162,y-14,length,length==='?'?'lime':'ink'),word(f.x+f.w+24,y+f.h/2,b+' m'));
  };
  const floor = (a,b,say,{hatch,win}={}) => {
    const f=fit(a,b,200,106),{k,x}=f,y=26,items=[];
    if (!hatch&&!win) items.push(block(x,y,k,k,'lime',{fill:.5}),word(x+k+22,y+Math.max(k/2,9),'1 m²','lime'));
    if (hatch) items.push(block(x+f.w*.1,y+(f.h-hatch*k)/2,hatch*k,hatch*k,'red',{fill:.45}),word(x+f.w*.1+hatch*k+20,y+f.h/2,hatch+' m','red'));
    if (win) items.push(block(x+f.w*.12,y+f.h*.12,2*k,win*k,'amber',{fill:.4}),word(x+f.w*.12+2*k+24,y+f.h*.12+win*k/2,`${2*win} m²`,'amber'),
      block(x-14-2*k,y,2*k,2*k,'lime'),word(x-14-k,y-14,'pack 4 m²','lime'));
    return board(say,f.h+48,block(x,y,f.w,f.h,'cyan',{fill:.14}),items,word(162+(win?16:0),y-14,a+' m'),word(x+f.w+24,y+f.h/2,b+' m'));
  };
  const sail = (a,b,say,{high=b+' m',area,n=1}={}) => {
    const f=fit(a,b,n>1?150:210,n>1?74:100),y=26,dx=9,dy=5,x=n>1?26:f.x,tip=x+f.w*.35,items=[];
    for (let i=n-1;i>=0;i--) items.push({poly:[[x+i*dx,y+i*dy],[x+f.w+i*dx,y+i*dy],[tip+i*dx,y+f.h+i*dy]],color:'cyan',fill:i?.06:.25,width:i?1.2:2});
    if (n===1) items.push(block(x,y,f.w,f.h,'muted',{fill:false,dash:true,width:1}));
    items.push(seg(tip,y,tip,y+f.h,high==='?'?'lime':'amber',{dash:true}),block(tip,y,7,7,'amber',{fill:false,width:1.2}),
      word(tip+(n>1?22:25),y+f.h*.38,high,high==='?'?'lime':'amber'),word(x+f.w/2,y-14,a+' m'));
    if (area) items.push(word(162,y+f.h+13,`covers ${area} m²`,'cyan'));
    if (n>1) items.push(word(282,y+72,n+' sails','cyan'),word(282,y+52,'+ 10% seams','amber'));
    return board(say,Math.max(y+f.h+(n>1?(n-1)*dy:area?24:8)+20,n>1?130:0),items);
  };
  // The wheel and one full turn of it unrolled on the ground, to scale.
  const roll = (say,size,turns,far) => board(say,122,seg(8,24,318,24,'muted',{width:1.5}),
    {circle:[44,54,30],color:'cyan'},{circle:[232,54,30],color:'muted',dash:true,fill:0},
    size.half?seg(44,54,74,54,'amber'):seg(14,54,74,54,'amber'),word(size.half?100:44,size.half?56:95,size.text,'amber'),
    {pt:[44,24],color:'lime',r:4},{pt:[232,24],color:'lime',r:4},seg(50,24,226,24,'lime',{arrow:true}),word(138,38,'one turn','lime'),
    word(146,94,turns,turns.includes('?')?'lime':'ink'),word(146,74,far,far.includes('?')?'lime':'ink'));
  const deck = (a,b,say) => {
    const f=fit(b,a,210,106),y=26;
    return board(say,f.h+48,block(f.x,y,f.w,f.h,'cyan',{fill:.12}),seg(f.x,y,f.x+f.w,y+f.h,'lime',{width:3.5}),
      word(146,y+f.h/2+16,'?','lime'),word(162,12,b+' m'),word(f.x+f.w+26,y+f.h/2,a+' m'));
  };
  const mast = (a,b,c,say) => {
    const f=fit(a,b,220,128),y=24;
    return board(say,f.h+46,seg(30,y,294,y,'muted',{width:1.5}),seg(f.x,y,f.x,y+f.h,'cyan',{width:5}),seg(f.x,y+f.h,f.x+f.w,y,'amber'),
      block(f.x,y,8,8,'ink',{fill:false,width:1.2}),word(f.x-18,y+f.h/2,'?','lime'),word(162+30,y+f.h/2+8,c+' m','amber'),word(162,10,a+' m'));
  };
  const flight = (a,b,say) => {
    const f=fit(b,a,210,100),y=14;
    return board(say,f.h+52,seg(f.x,y,f.x,y+f.h,'cyan',{arrow:true}),seg(f.x,y+f.h,f.x+f.w,y+f.h,'amber',{arrow:true}),seg(f.x,y,f.x+f.w,y+f.h,'lime',{dash:true}),
      word(f.x-26,y+f.h/2,a+' m','cyan'),word(162,y+f.h+13,b+' m','amber'),word(208,y+f.h/2-14,'straight','lime'));
  };
  // Models are plain data plus one shared build, called as model.build(scene),
  // so the same roll always gives an equal question.
  const notes = (s,list) => list.forEach(([at,text,color,dx,dy])=>s.label(at,text,{color:s.colors[color],dx,dy}));
  // A rectangular tank to scale: old water, new water and the glass above it.
  function buildTank(s) {
    const {a,b,from,to,rim}=this.size,c=s.colors,line=(p,q)=>s.line(p,q,{color:c.ivory});
    s.polygon([[0,0,0],[a,0,0],[a,b,0],[0,b,0]],{color:c.slate});
    if (from) s.box([0,0,0],[a,b,from],{color:c.blue,alpha:.8});
    s.box([0,0,from],[a,b,to],{color:from?c.lime:c.cyan,alpha:.42});
    for (let i=1;i<a;i++) s.line([i,0,to],[i,b,to],{color:c.ivory,alpha:.28,width:1});
    for (let i=1;i<b;i++) s.line([0,i,to],[a,i,to],{color:c.ivory,alpha:.28,width:1});
    const at=[[0,0],[a,0],[a,b],[0,b]];
    at.forEach(([x,y],i)=>{
      const [u,v]=at[(i+1)%4];
      line([x,y,0],[x,y,rim]);line([x,y,0],[u,v,0]);line([x,y,rim],[u,v,rim]);
    });
    notes(s,this.notes);
  }
  const tank = (a,b,say,{from=0,to,rim=to,level,start,inside}) => {
    const out=.05*Math.hypot(a,b),ask=level==='?';
    return {title:'Tank',say,view:{yaw:.62,pitch:.42,center:[a/2,b/2,rim/2],radius:Math.hypot(a,b,rim)/2},size:{a,b,from,to,rim},
      notes:[[[a/2,b+out,0],a+' m','text',0,10],[[a+out,b/2,0],b+' m','text',-24,10],[[0,b+out/2,from?to:to/2],level,'lime',ask?6:-40,ask?0:-16],
        ...(start?[[[a,-out/2,from],start,'blue',-34,4]]:[]),...(inside?[[[a/2,b/2,to],inside,'cyan',-20,0]]:[])],build:buildTank};
  };

  // Risk: boxes and branches whose sizes are the chances.
  const chances = (say,a,b,verb,want) => {
    const x=100,y=26,w=190,h=100,p=w*a/100,q=h*b/100,one=want==='one';
    return board(say,152,block(x,y,w,h,want==='any'?'lime':'muted',{fill:want==='any'?.25:.05}),
      one?[block(x,y+q,p,h-q,'lime',{fill:.35}),block(x+p,y,w-p,q,'lime',{fill:.35})]:block(x,y,p,q,want==='both'?'lime':'red',{fill:.45}),
      seg(x+p,y,x+p,y+h,'cyan',{width:1.5,dash:true}),seg(x,y+q,x+w,y+q,'amber',{width:1.5,dash:true}),
      seg(x,y,x+p,y,'cyan',{width:5}),seg(x,y,x,y+q,'amber',{width:5}),
      word(Math.max(x+p/2,x+20),y-14,`A ${verb} ${a}%`,'cyan'),word(50,y+q/2,`B ${verb} ${b}%`,'amber'));
  };
  const tree = (say,p,win,lose,note) => {
    const t=note?20:0;
    return board(say,130+t,seg(24,56+t,170,96+t,'lime',{width:2+p/14}),seg(24,56+t,170,16+t,'muted',{width:2+(100-p)/14}),
      {pt:[24,56+t],color:'ink'},word(84,94+t,p+'%','lime'),word(84,18+t,'otherwise'),word(232,96+t,win,'lime'),word(232,16+t,lose),
      note?word(162,8,note,'amber'):[]);
  };
  const strip = (say,part,partText,wholeText) => board(say,108,block(12,40,300,26,'muted',{fill:.08}),block(12,40,300*part,26,'amber',{fill:.5}),
    word(Math.max(12+150*part,50),80,partText,'amber'),seg(12,30,312,30,'muted',{width:1.2,arrow:'both'}),word(162,14,wholeText));
  // A whole cut into labelled shares, the last one unknown. Labels sit over
  // their own share, slide apart when they would touch, and keep a leader line.
  const shares = (say,whole,parts) => {
    const k=300/parts.reduce((t,p)=>t+p[0],0),half=parts.map(p=>p[1].length*3.8+6),mid=[],at=[];
    let x=12;
    parts.forEach(([size],i)=>{
      mid[i]=x+size*k/2;
      x+=size*k;
      at[i]=Math.max(mid[i],i?at[i-1]+half[i-1]+half[i]:half[0]);
    });
    for (let i=parts.length-1,end=324;i>=0;i--) {
      at[i]=Math.min(at[i],end-half[i]);
      end=at[i]-half[i];
    }
    return board(say,122,parts.map(([size,text,color],i)=>[block(mid[i]-size*k/2,40,size*k,26,color,{fill:.45}),
      seg(at[i],80,mid[i],67,color,{width:1.5}),word(at[i],95,text,color)]).flat(),
      seg(12,30,312,30,'muted',{width:1.2,arrow:'both'}),word(162,14,whole));
  };
  const alerts = (say,top,topRate,low,lowRate,end) => board(say,140,block(6,76,112,34,'cyan'),word(62,93,top,'cyan',12),block(6,12,112,34,'red'),word(62,29,low,'red',12),
    block(228,42,88,38,'lime'),word(272,61,end,'lime'),seg(118,93,224,68,'cyan',{arrow:true}),seg(118,29,224,54,'red',{arrow:true}),
    word(176,100,topRate,'cyan'),word(176,22,lowRate,'red'));

  // Data: columns, strips and paired scales with the true proportions.
  const axis = (say,n,at,...items) => board(say,94,seg(at(0),30,at(n),30,'muted',{width:2}),Array.from({length:n+1},(_,i)=>seg(at(i),24,at(i),36,'muted',{width:1.5})),items);
  const climb = (a,b,k,say) => {
    const at=i=>22+i*Math.min(56,280/(k+1));
    return axis(say,k+1,at,{pt:[at(0),30],color:'cyan'},{pt:[at(k),30],color:'lime'},word(at(0)+4,10,String(a),'cyan'),word(at(k),k>1?12:50,'?','lime'),
      seg(at(0),42,at(1),42,'amber',{arrow:true}),word((at(0)+at(1))/2,56,'+'+b,'amber'));
  };
  const gauge = (low,high,n,say) => {
    const at=i=>22+i*280/n;
    return axis(say,n,at,{pt:[at(0),30],color:'cyan'},{pt:[at(n),30],color:'cyan'},word(at(0)+4,10,String(low),'cyan'),word(at(n)-6,10,String(high),'cyan'),
      seg(at(0),42,at(1),42,'lime',{arrow:'both'}),word((at(0)+at(1))/2,56,'?','lime'));
  };
  const stem = (low,high,n,k,say) => {
    const at=i=>10+i*126/n;
    return board(say,164,seg(120,at(0),120,at(n),'muted',{width:2}),Array.from({length:n+1},(_,i)=>seg(114,at(i),240,at(i),'grid',{width:1.2})),
      block(156,at(0),40,at(n-k)-at(0),'cyan',{fill:.45}),word(92,at(0),String(low)),word(92,at(n),String(high)),word(222,at(n-k),'?','lime'));
  };
  const twin = (say,max,marks,names) => {
    const at=v=>24+246*v/max,[[u],[v]]=marks,close=Math.abs(at(v)-at(u))<76;
    return board(say,112,seg(24,46,306,46,'muted',{width:2}),word(24,66,'0','muted'),word(24,26,'0','muted'),
      marks.map(([x,top,low],i)=>{
        const color=i?'lime':'cyan',shift=close?(x===Math.min(u,v)?-20:28):0;
        return [seg(at(x),36,at(x),56,color,{width:3}),word(at(x)+shift,70,top,color),word(at(x)+shift,22,low,color)];
      }).flat(),word(162,88,names[0],'muted',12),word(162,4,names[1],'muted',12));
  };
  const laps = (say,xs) => ({type:'cols',h:160,rows:xs.map(x=>[String(x),x,'cyan','']),say});
  const budget = (a,n,used,say) => {
    const k=300/(a*(n+1)),x=12+(n+.35)*a*k;
    return board(say,118,Array.from({length:n+1},(_,i)=>block(12+i*a*k,58,a*k,24,'cyan',{fill:.2,width:1.2})),word(162,92,`${n+1} laps, average ${a} s`,'cyan'),
      block(12,26,x-12,24,'amber',{fill:.4}),word((12+x)/2,12,`${n} laps, ${used} s`,'amber'),block(x,26,312-x,24,'lime',{fill:.15,dash:true}),word((x+312)/2,38,'?','lime'));
  };
  const pooled = (n,k,low,high,say) => {
    const w=200/(n+k),h=100/high,x=62+n*w,y=24;
    return board(say,150,block(62,y,n*w,low*h,'cyan',{fill:.35}),block(x,y,k*w,high*h,'amber',{fill:.35}),
      word(292,y+50,'mean ?','lime'),word(62+n*w/2,y+low*h/2,low+' s','cyan'),word(x+k*w/2,y+low*h/2,high+' s','amber'),word(62+n*w/2,10,n+' runs','cyan'),word(x+k*w/2,10,k+' runs','amber'));
  };
  const losses = (say,...teams) => {
    const k=276/Math.max(...teams.map(t=>t[1]));
    return board(say,128,teams.map(([lost,sent],i)=>{
      const y=70-i*54;
      return [word(18,y+12,'AB'[i],'cyan'),block(36,y,sent*k,24,'cyan',{fill:.12}),block(36,y,lost*k,24,'red',{fill:.6}),word(110,y-11,`${lost} of ${sent} lost`)];
    }).flat());
  };
  const growth = (say,from,to,fromText,toText,gapText) => {
    const k=112/to,y=22,top=y+to*k,mid=y+from*k;
    return board(say,164,block(70,y,62,from*k,'cyan',{fill:.45}),block(180,y,62,from*k,'cyan',{fill:.2}),block(180,mid,62,top-mid,'lime',{fill:.4}),
      seg(132,mid,262,mid,'muted',{width:1.2,dash:true}),word(101,mid+10,fromText,fromText==='?'?'lime':'cyan'),word(211,top+10,toText),
      seg(256,mid,256,top,'lime',{arrow:top-mid>20&&'both',width:top-mid>20?1.8:4}),word(286,(mid+top)/2,gapText,'lime'),word(101,10,'before','muted'),word(211,10,'after','muted'));
  };
  // Width is the share of jobs, height the success rate, so area counts successes.
  const mix = (say,n,a,b,names,rates) => {
    const x=62,y=26,w=200,h=100,m=w*n/100;
    return board(say,152,block(x,y,w,h,'muted',{fill:0,width:1.2}),block(x,y,m,h*a/100,'cyan',{fill:.4}),block(x+m,y,w-m,h*b/100,'amber',{fill:.4}),
      word(34,y+h*a/100-8,rates[0],'cyan'),word(290,y+h*b/100-4,rates[1],rates[1]==='?'?'lime':'amber'),
      word(Math.min(x+m/2,x+m-26),y-14,names[0],'cyan'),word(Math.max(x+m+(w-m)/2,x+m+26),y-14,names[1],'amber'));
  };

  // Circuits: rows of five bulbs, filled when the wire is 1. null is unknown.
  const lights = (say,rows,carry) => {
    const tall=rows.length*32+22;
    return board(say,tall,rows.map(([name,value,color='cyan'],r)=>{
      const y=tall-18-(r+.5)*32,ask=value===null;
      return [word(66,y,name,ask?'lime':'ink'),carry===r?{circle:[134,y,11],color:'amber',fill:.85}:[],
        [16,8,4,2,1].map((bit,i)=>ask?{circle:[172+i*32,y,11],color:'lime',fill:0,dash:true,label:'?'}:{circle:[172+i*32,y,11],color:value&bit?color:'muted',fill:value&bit?.85:0})].flat();
    }).flat());
  };

  const inverters = (n,say) => board(say,92,seg(14,48,310,48,'muted',{width:1.5}),Array.from({length:n},(_,i)=>{
    const w=Math.min(30,284/n),x=162-n*w/2+i*w;
    return {poly:[[x+1,48+w*.45],[x+1,48-w*.45],[x+w-2,48]],color:i%2?'amber':'cyan',fill:.5,width:1.5};
  }),word(162,14,n+' NOT gates'));

  // Quantum: a square's side is an amplitude, so its area is a chance.
  const patch = (say,a,side,lines) => board(say,156,block(40,24,112,112,'muted',{fill:.06}),block(40,24,11.2*a,11.2*a,'lime',{fill:.4}),
    word(Math.max(40+5.6*a,46),10,side,side==='?'?'lime':'cyan'),lines.map(([t,c],i)=>word(238,100-i*24,t,c)));
  const weights = (say,sides,asked,note) => {
    const sum=sides.reduce((t,[,v])=>t+v,0),k=Math.min(180/sum,96/Math.max(...sides.map(s=>s[1]))),items=[];
    let x=16;
    sides.forEach(([label,v],i)=>{
      const color=asked.includes(i)?'lime':'muted';
      items.push(block(x,24,v*k,v*k,color,{fill:.35}),word(x+v*k/2,10,label));
      x+=Math.max(v*k,30)+14;
    });
    return board(say,144,items,word(280,72,note,'lime'));
  };
  // Signed amplitudes laid head to tail along one line, in tenths.
  const chain = (x,y,a,b,k,back) => [seg(x,y,x+a*k,y,'cyan',{arrow:true}),word(x+a*k/2,y+13,a+'/10','cyan'),
    seg(x+a*k,y-(back?14:0),x+(back?a-b:a+b)*k,y-(back?14:0),'amber',{arrow:true}),word(x+(back?a-b/2:a+b/2)*k,y+(back?-28:13),(back?'−':'')+b+'/10','amber')];
  const merged = (x,y,v,k) => v?seg(x,y,x+v*k,y,'lime',{arrow:true,width:4}):{pt:[x,y],color:'lime'};
  const meet = (a,b,say) => {
    const x=110+Math.max(0,b-a)*12;
    return board(say,128,chain(x,86,a,b,26,true),merged(x,20,a-b,26));
  };
  const flip = (a,b,say) => {
    const x=76+Math.max(0,b-a)*22;
    return board(say,146,word(30,104,'before','muted'),chain(x,104,a,b,22),word(30,48,'after','muted'),chain(x,48,a,b,22,true));
  };
  // (a + b)² holds a², b² and two equal rectangles.
  const bonus = (a,b,say) => {
    const k=108/(a+b),x=60+a*k,y=24;
    return board(say,154,block(60,y,a*k,a*k,'cyan',{fill:.3}),block(x,y+a*k,b*k,b*k,'amber',{fill:.3}),block(x,y,b*k,a*k,'lime',{fill:.5}),block(60,y+a*k,a*k,b*k,'lime',{fill:.5}),
      word(60+a*k/2,10,a+'/10','cyan'),word(x+b*k/2,10,b+'/10','amber'),word(236,80,'extra ?','lime'));
  };
  const records = (a,b,say) => {
    const k=Math.min(180/(a+b),88/Math.max(a,b)),x=16+Math.max(a*k,30)+14,d=Math.abs(a-b)*k;
    return board(say,148,block(16,38,a*k,a*k,'cyan',{fill:.35}),word(16+a*k/2,24,a+'/10','cyan'),block(x,38,b*k,b*k,'amber',{fill:.35}),word(Math.max(x+b*k/2,x+16),24,'−'+b+'/10','amber'),
      word((16+x+b*k)/2,6,'records','muted'),d?block(272-d/2,38,d,d,'lime',{fill:.35}):{pt:[272,42],color:'lime'},word(272,6,'no marks','muted'));
  };
  // Amplitude arrows in the plane, head to tail, and the green total.
  const steps = (moves,say,flat=0) => {
    const xs=[0],ys=[0];
    for (const [dx,dy] of moves) xs.push(xs[xs.length-1]+dx),ys.push(ys[ys.length-1]+dy);
    if (flat) xs.splice(1,0,xs[1]+flat);
    const left=Math.min(...xs),wide=Math.max(...xs)-left,k=Math.min(200/wide,86/Math.max(...ys)),o=162-(left+wide/2)*k,y=24,items=[];
    let u=o,v=y;
    for (const [dx,dy,color,size] of moves) {
      const p=u+dx*k,q=v+dy*k;
      items.push(seg(u,v,p,q,color,{arrow:true}),word(dy?p+26:(u+p)/2,dy?(v+q)/2:v+(dx<0?13:-14),size+'/10',color));
      u=p;v=q;
    }
    if (flat) items.push(seg(o+moves[0][0]*k,y,o+(moves[0][0]+flat)*k,y,'muted',{arrow:true,dash:true}),word(o+(moves[0][0]+flat/2)*k,10,flat+'/10','muted'));
    return board(say,146,items,seg(o,y,u,v,'lime',{arrow:true,width:4}));
  };
  // Spin directions in space: dashed sensor axes and state arrows in a globe.
  function buildSpin(s) {
    const c=s.colors;
    s.surface((u,v)=>[Math.cos(u)*Math.cos(v),Math.sin(u)*Math.cos(v),Math.sin(v)],{u:[0,2*Math.PI],v:[-Math.PI/2,Math.PI/2],nu:12,nv:6,wire:true,color:c.slate,alpha:.8});
    for (const tip of this.axes) s.line(tip.map(x=>-1.3*x),tip.map(x=>1.3*x),{color:c.amber,dash:[5,4],width:2});
    for (const [tip,color,label] of this.arrows) s.arrow([0,0,0],tip,{color:c[color],width:4,label});
    notes(s,this.notes);
  }
  const spin = (say,axes,arrows,notes=[]) => ({title:'Spin',say,view:{yaw:.4,pitch:.25,center:[0,0,0],radius:1.35},axes,arrows,notes,build:buildSpin});

  voyages.geometry = {
    name:'Practical geometry',
    brief:'Turn a survey map into a working observatory, from the fence to the roof tank.',
    goal:'Size a build from lengths, areas and volumes.',
    lessons:[
      {
        title:'Mark the boundary',
        tip:'A rectangle has two pairs of equal sides. Add a length and a width, double, then subtract any gaps.',
        example:'A 9 m by 6 m plot with a 2 m gate needs 2 × (9 + 6) − 2 = 28 m of fence.',
        draw(int,stage) {
          const a=int(12,36),b=int(4,10),gap=int(2,5),p=2*(a+b);
          if (!stage) return pic(ask(`A rectangular pad measures ${a} m by ${b} m. How far is one lap around its edge?`,'Distance (m)',p,`2 × (${a} + ${b})`),
            yard(a,b,'A pad seen from above. One lap follows the whole bright edge.',{inside:'lap = ?'}));
          if (stage===1) return pic(ask(`Fence a ${a} m by ${b} m rectangle, leaving ${gap} m for an entrance. How much fence is needed?`,'Fence (m)',p-gap,`${p} m around the plot less the entrance. ${p} − ${gap}`),
            yard(a,b,'The yard from above. The amber gap in the edge gets no fence.',{gap}));
          return pic(ask(`A rectangular yard has ${p-gap} m of fence and a gate ${gap} m wide. It is ${b} m wide. How long is it?`,'Length (m)',a,`Include the gate and halve the perimeter. (${p-gap} + ${gap}) ÷ 2 − ${b}`),
            yard(a,b,'The fence runs around the yard except at the gate. The long side is unknown.',{gap,inside:`fence ${p-gap} m`,length:'?'}));
        }
      },
      {
        title:'Order floor panels',
        tip:'Multiply perpendicular sides for area. Subtract openings before dividing by the coverage per pack.',
        example:'A 6 m by 4 m floor minus a 3 m² hatch leaves 21 m². At 3 m² per pack that takes 7 packs.',
        draw(int,stage) {
          const a=2*int(4,13),b=int(5,12),h=int(1,4),area=a*b;
          if (!stage) return pic(ask(`A mirror room is ${a} m long and ${b} m wide. What is its rectangular floor area?`,'Area (m²)',area,`${a} × ${b}`),
            floor(a,b,'The floor from above. The green tile is one square meter.'));
          if (stage===1) return pic(ask(`The deck measures ${a} m by ${b} m. A square hatch has sides of ${h} m. How much area can you paint outside it?`,'Area (m²)',area-h*h,`Subtract the square. ${area} − ${h*h}`),
            floor(a,b,'The deck from above. The red square is the hatch, which stays unpainted.',{hatch:h}));
          return pic(ask(`Cover the ${a} m by ${b} m wall except for a window of area ${2*h} m². A pack covers 4 m². How many whole packs must you buy?`,'Packs',Math.ceil((area-2*h)/4),`(${area} − ${2*h}) ÷ 4 gives ${(area-2*h)/4} packs. Round up to cover all the wall. Whole packs`),
            floor(a,b,'The wall and its window. The green square shows how much one pack covers.',{win:h}));
        }
      },
      {
        title:'Stretch a sunshade',
        tip:'A triangle covers half a rectangle with the same base and perpendicular height. The height meets the base at a right angle.',
        example:'A shade with base 6 m and height 5 m covers 6 × 5 ÷ 2 = 15 m².',
        draw(int,stage) {
          const a=int(7,21),b=int(3,12),n=int(3,8);
          if (!stage) return pic(ask(`A triangular shade has base ${a} m and perpendicular height ${b} m. What area does it cover?`,'Area (m²)',a*b/2,`${a} × ${b} ÷ 2`),
            sail(a,b,'The shade fills half of the dashed rectangle around it.'));
          if (stage===1) return pic(ask(`A triangular panel covers ${a*b/2} m². Its base is ${a} m. Find the perpendicular height.`,'Height (m)',b,`Double the area and divide by the base. ${a*b} ÷ ${a}`),
            sail(a,b,'The panel fills half of the dashed rectangle. Its height is unknown.',{high:'?',area:a*b/2}));
          return pic(ask(`Cut ${n} triangular sails of base ${a} m and height ${b} m. Allow 10% extra fabric for seams. How much fabric in total?`,'Fabric (m²)',n*a*b*11/20,`Area before seams is ${n*a*b/2} m². ${n*a*b/2} × 1.1`),
            sail(a,b,'A stack of equal sails. The dashed line is the height of each one.',{n}));
        }
      },
      {
        title:'Calibrate the wheel',
        tip:'One full turn covers a circumference, π times the diameter. The diameter is twice the radius. Assume the wheel rolls without slipping.',
        example:'Use 3.14 for π. A wheel of radius 5 cm rolls 3.14 × 10 = 31.4 cm per turn.',
        draw(int,stage) {
          const d=2*int(6,24),n=int(3,16),lap=314*d/100,total=314*d*n/100;
          if (!stage) return pic(ask(`A circular lens is ${d} cm across its center. Find the rim length using π = 3.14.`,'Rim (cm)',lap,`${d} × 3.14`),
            board('The lens with its width across the center. The rim is the bright line around it.',150,{circle:[162,66,56],color:'lime',width:3.5,fill:.08},seg(106,66,218,66,'amber',{arrow:'both'}),word(162,80,d+' cm','amber'),word(258,104,'rim ?','lime')));
          if (stage===1) return pic(ask(`A wheel of radius ${d/2} cm rolls ${n} turns. Use π = 3.14. How far does it travel?`,'Distance (cm)',total,`Each turn covers 2 × ${d/2} × 3.14 cm. ${lap} × ${n}`),
            roll('One turn moves the wheel forward by the length of its rim.',{half:true,text:d/2+' cm'},n+' turns','distance ?'));
          return pic(ask(`A rover rolls ${total} cm on a wheel of diameter ${d} cm. Use π = 3.14. How many turns did it make?`,'Turns',n,`One turn covers ${lap} cm. ${total} ÷ ${lap}`),
            roll('One turn moves the wheel forward by the length of its rim.',{text:d+' cm'},'? turns',total+' cm in all'));
        }
      },
      {
        title:'Brace the mast',
        tip:'In a right triangle the longest side squared equals the sum of the two shorter squares. To find a short side, subtract before taking the square root.',
        example:'A 3 m rise and a 4 m run need a diagonal of √(9 + 16) = 5 m.',
        draw(int,stage) {
          const k=int(2,11),[a,b,c]=[[3,4,5],[5,12,13],[8,15,17]][int(0,2)].map(x=>k*x);
          if (!stage) return pic(ask(`A rectangular deck is ${a} m by ${b} m. How long is its diagonal?`,'Diagonal (m)',c,`√(${a*a} + ${b*b})`),
            deck(a,b,'The deck from above. The diagonal cuts it into two right triangles.'));
          if (stage===1) return pic(ask(`A taut cable of length ${c} m runs from the top of a vertical mast to level ground ${a} m from its foot. How tall is the mast?`,'Height (m)',b,`The cable is the longest side. √(${c*c} − ${a*a})`),
            mast(a,b,c,'The mast, the ground and the cable make a right triangle.'));
          return pic(ask(`A drone climbs ${a} m, then flies ${b} m horizontally. How many meters could it save by flying straight to the same point?`,'Distance saved (m)',a+b-c,`The direct path is √(${a*a} + ${b*b}) = ${c} m. ${a} + ${b} − ${c}`),
            flight(a,b,'The drone goes up, then across. The dashed line is the straight way.'));
        }
      },
      {
        title:'Fill the roof tank',
        tip:'For a box, multiply the three inside dimensions. Each cubic meter holds 1,000 liters. A change in depth uses only the added volume.',
        givens:'1 m³ = 1,000 L. 1 m = 100 cm.',
        example:'Raising water by 0.1 m over a 2 m by 3 m base takes 2 × 3 × 0.1 × 1,000 = 600 L.',
        draw(int,stage) {
          const a=int(2,8),b=int(2,7),h=int(2,9),v=100*a*b*h;
          if (!stage) return solid(ask(`A box tank measures ${a} m by ${b} m inside and is ${h/10} m deep. How many liters fill it?`,'Capacity (L)',v,`${a} × ${b} × ${h/10} × 1,000`),
            tank(a,b,'A full tank. Each square is one square meter.',{to:h/10,level:h/10+' m'}));
          if (stage===1) return solid(ask(`Pump ${v} L into a rectangular tank with a ${a} m by ${b} m base. How far does the level rise in centimeters?`,'Rise (cm)',10*h,`Divide cubic meters by floor area, then convert to cm. ${v/1000} ÷ ${a*b} × 100`),
            tank(a,b,'The water spreads over the base. How high is it?',{to:h/10,rim:h/10+.4,level:'?',inside:v+' L'}));
          const start=int(1,6),rate=20*a;
          return solid(ask(`In a ${a} m by ${b} m box tank, raise the level from ${start/10} m to ${(start+h)/10} m. At ${rate} L per minute, how long will filling take?`,'Minutes',v/rate,`Add ${h/10} m of depth, or ${v} L. ${v} ÷ ${rate}`),
            tank(a,b,'Only the green layer has to be pumped in.',{from:start/10,to:(start+h)/10,level:(start+h)/10+' m',start:start/10+' m'}));
        }
      }
    ]
  };

  voyages.risk = {
    name:'Risk & decisions',
    brief:'Choose reliable routes, price rescue runs and decide when to trust a weather alert.',
    goal:'Calculate the chance and the cost before committing.',
    lessons:[
      {
        title:'Count the safe routes',
        tip:'All possible outcomes together have probability 100%. For equally likely outcomes, divide the favorable count by the total.',
        example:'If 3 of 20 routes are blocked, picking at random gives 17 ÷ 20 × 100 = 85% chance of a clear route.',
        draw(int,stage) {
          const n=[10,20,25,50][int(0,3)],a=int(1,n-4),b=int(1,n-a-1);
          if (!stage) return pic(ask(`The chance of fog is ${a}%. What is the chance of no fog?`,'Chance (%)',100-a,`100 − ${a}`),
            shares('The whole bar is every outcome. Fog takes the red part.','all outcomes',[[a,`fog ${a}%`,'red'],[100-a,'no fog ?','lime']]));
          if (stage===1) return pic(ask(`Of ${n} landing pads, ${a} ${a===1?'is':'are'} closed. One pad is drawn at random. What is the chance it is open?`,'Chance (%)',100*(n-a)/n,`${n-a} pads are open. ${n-a} ÷ ${n} × 100`),
            shares('The bar is all the pads. Each one is equally likely to be drawn.',n+' pads',[[a,'closed '+a,'red'],[n-a,'open ?','lime']]));
          return pic(ask(`A random draw picks one of ${n} tunnels. ${a} ${a===1?'is':'are'} icy and ${b} ${b===1?'other is':'others are'} flooded. What is the chance of neither hazard?`,'Chance (%)',100*(n-a-b)/n,`${n} − ${a} − ${b} leaves ${n-a-b} safe tunnels. ${n-a-b} ÷ ${n} × 100`),
            shares('The bar is all the tunnels. Each one is equally likely to be picked.',n+' tunnels',[[a,'icy '+a,'red'],[b,'flooded '+b,'amber'],[n-a-b,'safe ?','lime']]));
        }
      },
      {
        title:'Plan for delays',
        tip:'Multiply the number of trips by the delay probability for the average delayed count. A single day can turn out differently.',
        example:'At 15% per trip, expect 80 × 0.15 = 12 delays over 80 trips.',
        draw(int,stage) {
          const n=int(3,34)*10,p=int(1,8)*10,d=n*p/100;
          if (!stage) return pic(ask(`The risk of delay is ${p}% on each of ${n} runs. How many delayed runs do you expect?`,'Expected delays',d,`${n} × ${p} ÷ 100`),
            strip('The bar is all the runs. The amber part is the share expected to run late.',p/100,p+'% late',n+' runs'));
          if (stage===1) return pic(ask(`A model expects ${d} delays over ${n} equally risky trips. What delay probability does it use per trip?`,'Chance (%)',p,`${d} ÷ ${n} × 100`),
            strip('The bar is all the trips, the amber part the delayed ones. Not to scale.',.35,d+' delays',n+' trips'));
          const m=int(2,11);
          return pic(ask(`On each of ${n} trips, the chance of losing ${m} minutes is ${p}%, otherwise no time is lost. What is the expected total time lost?`,'Minutes',d*m,`Expect ${d} delayed trips. ${d} × ${m}`),
            tree(`Each trip takes one of two branches. There are ${n} trips.`,p,`lose ${m} min`,'lose no time'));
        }
      },
      {
        title:'Use a backup',
        tip:'Multiply independent probabilities for both events. To find the chance at least one succeeds, subtract the chance all fail from 100%.',
        example:'Independent radios fail 15% and 20% of the time. Both fail with chance 0.15 × 0.2 = 3%, so at least one works 97% of the time.',
        draw(int,stage) {
          const a=int(1,9)*10,b=int(1,9)*10;
          if (!stage) return pic(ask(`Two independent relays work with chances ${a}% and ${b}%. What is the chance both work?`,'Chance (%)',a*b/100,`${a} × ${b} ÷ 100`),
            chances('The whole box is every outcome. Both relays work where the two bands cross.',a,b,'works','both'));
          if (stage===1) return pic(ask(`Independent beacons fail with chances ${a}% and ${b}%. What is the chance at least one works?`,'Chance (%)',100-a*b/100,`Both fail ${a*b/100}% of the time. 100 − ${a*b/100}`),
            chances('Red is where both beacons fail. In all the green part at least one works.',a,b,'fails','any'));
          return pic(ask(`Two independent drones each succeed with probability ${a}%. What is the chance exactly one succeeds?`,'Chance (%)',2*a*(100-a)/100,`Either drone can be the lone success. 2 × ${a} × ${100-a} ÷ 100`),
            chances('In the two green parts one drone succeeds and the other does not.',a,a,'wins','one'));
        }
      },
      {
        title:'Set a fair price',
        tip:'Multiply each outcome by its probability and add. A fee paid on every attempt comes off once. A fair entry fee equals the average gross payout.',
        example:'A game pays 30 credits with chance 40%, else zero. Entry costs 5. Average net gain is 0.4 × 30 − 5 = 7 credits.',
        draw(int,stage) {
          const a=10*int(4,15),b=10*int(1,3),p=int(2,9)*10,c=int(1,7);
          if (!stage) return pic(ask(`A salvage pod pays ${a} credits with probability ${p}%, otherwise zero. What is its expected payout?`,'Credits',a*p/100,`${a} × ${p} ÷ 100`),
            tree('Two branches: the pod pays, or it pays nothing. A thicker branch is more likely.',p,a+' credits','zero'));
          if (stage===1) return pic(ask(`A game pays ${a} credits on ${p}% of plays and ${b} otherwise. What entry fee makes the average net gain zero?`,'Fee (credits)',(a*p+b*(100-p))/100,`Average both payouts. (${a} × ${p} + ${b} × ${100-p}) ÷ 100`),
            tree('Two branches with two payouts. A thicker branch is more likely.',p,a+' credits',b+' credits'));
          return pic(ask(`A risky route earns ${a} credits with chance ${p}%, else zero. It costs ${c} credit${c===1?'':'s'} every time. A safe route has no cost. What safe payout matches the risky average net gain?`,'Credits',a*p/100-c,`Expected payout is ${a*p/100} before costs. ${a*p/100} − ${c}`),
            tree('Two branches: the route pays, or it pays nothing. The cost comes off both.',p,a+' credits','zero',`every trip costs ${c}`));
        }
      },
      {
        title:'Count each incident once',
        tip:'For either hazard, add the two counts and subtract their overlap once. For exactly one, remove the overlap twice from the sum.',
        example:'In 100 runs, 20 saw fog, 15 saw wind and 8 saw both. A total of 20 + 15 − 8 = 27 had at least one.',
        draw(int,stage) {
          const a=int(16,40),b=int(16,40),both=int(1,15);
          if (stage===1) return pic(ask(`Of 100 runs, ${a} saw fog, ${b} saw wind and ${a+b-both} saw at least one of these. How many saw both?`,'Runs',both,`The excess counts the overlap. ${a} + ${b} − ${a+b-both}`),
            {type:'venn',title:`At least one: ${a+b-both} runs`,sets:[`fog ${a}`,`wind ${b}`],in:{ab:'?'},shade:['ab'],say:'Runs with fog and runs with wind. The green overlap saw both.'});
          const log=`In 100 runs, ${a} saw dust, ${b} saw ice and ${both} saw both. `;
          if (!stage) return pic(ask(log+'How many saw at least one hazard?','Runs',a+b-both,`${a} + ${b} − ${both}`),
            {type:'venn',sets:[`dust ${a}`,`ice ${b}`],in:{ab:String(both)},shade:['a','b','ab'],say:'Everything green saw at least one hazard. The overlap belongs to both circles.'});
          return pic(ask(log+'A run is picked at random. What is the chance it saw exactly one hazard?','Chance (%)',a+b-2*both,`Out of 100, dust only plus ice only gives the percent. ${a-both} + ${b-both}`),
            {type:'venn',sets:[`dust ${a}`,`ice ${b}`],in:{ab:String(both)},shade:['a','b'],say:'The green parts saw one hazard only. The overlap in the middle does not count.'});
        }
      },
      {
        title:'Trust the alarm?',
        tip:'A true alert comes from a real fault. To find how often an alert means trouble, divide true alerts by all alerts, including false alarms.',
        example:'If 8 alerts are real and 17 false, just 8 ÷ 25 × 100 = 32% of alerts are real.',
        draw(int,stage) {
          const a=int(2,15),b=int(1,12),n=int(2,9)*10;
          if (!stage) return pic(ask(`A monitor raised ${a+b} alerts. ${b} ${b===1?'was':'were'} false. How many warned of real faults?`,'True alerts',a,`${a+b} − ${b}`),
            shares('The bar is all the alerts. The red part was false.',a+b+' alerts',[[b,'false '+b,'red'],[a,'real ?','lime']]));
          if (stage===1) return pic(ask(`Out of ${10*a} real faults a detector catches ${n}%. It also raises ${b} false alarm${b===1?'':'s'}. How many alerts in total?`,'Alerts',a*n/10+b,`${a*n/10} true alerts plus false alarms. ${a*n/10} + ${b}`),
            alerts('Alerts come from two places: real faults and false alarms.',10*a+' faults',n+'% caught','false alarms: '+b,'all of them','alerts ?'));
          const p=n/10,good=a*p,bad=a*(10-p);
          return pic(ask(`A monitor spots half of ${2*good} faulty cells. Among ${10*bad} good cells, 10% trigger a false alarm. What percent of alerts indicate a real fault?`,'True alerts (%)',n,`${good} true and ${bad} false. ${good} ÷ ${good+bad} × 100`),
            alerts('Alerts come from faulty cells and from good cells. What share is real?',2*good+' faulty','half',10*bad+' good','10%','% real ?'));
        }
      }
    ]
  };

  voyages.data = {
    name:'Data literacy',
    brief:'Read control-room charts and test the claims behind a racing team’s dashboard.',
    goal:'Compare performances fairly even when the samples differ.',
    lessons:[
      {
        title:'Read the axis',
        tip:'Count the equal spaces between tick marks. Divide the change in the labels by that count, then add each step to the starting value.',
        example:'From 35 to 65 in 6 spaces, each space is 5. The second step above 35 reads 45.',
        draw(int,stage) {
          const a=int(1,9)*10,b=int(2,12),n=int(4,10),k=int(1,n-1);
          if (!stage) return pic(ask(`A chart starts at ${a} and rises by ${b} per tick. What value is ${k} step${k===1?'':'s'} above the start?`,'Reading',a+b*k,`${a} + ${k} × ${b}`),
            climb(a,b,k,'The scale starts at the left. Every tick adds the same amount.'));
          if (stage===1) return pic(ask(`A gauge runs from ${a} to ${a+n*b} across ${n} equal spaces. How much does each space represent?`,'Step size',b,`(${a+n*b} − ${a}) ÷ ${n}`),
            gauge(a,a+n*b,n,'The gauge is cut into equal spaces. How much is one space worth?'));
          return pic(ask(`The vertical scale runs from ${a} to ${a+n*b} in ${n} equal spaces. A bar ends ${k} space${k===1?'':'s'} below the top. What value does it show?`,'Reading',a+(n-k)*b,`Each step is ${b}. Count back from the top. ${a+n*b} − ${k} × ${b}`),
            stem(a,a+n*b,n,k,'The bar stops short of the top of the scale. The spaces are equal.'));
        }
      },
      {
        title:'Rebuild the mean',
        tip:'Mean times count gives the total. Combine groups by adding their totals and dividing by the combined count.',
        example:'Two laps averaging 40 seconds and three averaging 50 take 230 seconds in all. The mean is 230 ÷ 5 = 46 seconds.',
        draw(int,stage) {
          const a=int(24,67),b=int(2,11),n=int(2,7),k=int(2,7);
          if (!stage) return pic(ask(`Three laps took ${a-b}, ${a+2*b} and ${a-b+3} seconds. Find the mean time.`,'Mean (s)',a+1,`${3*(a+1)} seconds in total. ${3*(a+1)} ÷ 3`),
            laps('Three lap times. The mean is the height they reach when leveled out.',[a-b,a+2*b,a-b+3]));
          if (stage===1) return pic(ask(`To average ${a} seconds over ${n+1} laps, what final lap time do you need if ${n} laps took ${a*n+b} seconds?`,'Time (s)',a-b,`Target total minus time used. ${a*(n+1)} − ${a*n+b}`),
            budget(a,n,a*n+b,'Top: laps at the target average. Bottom: time used so far. Last lap not to scale.'));
          return pic(ask(`The first ${n} runs averaged ${a} seconds. The next ${k} averaged ${a+n+k} seconds. Find the mean across all runs.`,'Mean (s)',a+k,`Combine times before dividing. (${a*n} + ${(a+n+k)*k}) ÷ ${n+k}`),
            pooled(n,k,a,a+n+k,'Width is the number of runs, height the average time. The mean levels the two blocks.'));
        }
      },
      {
        title:'Spot the middle',
        tip:'Sort the observations. For an odd count take the middle value. For an even count average the middle pair. An extreme value can pull the mean far from the median.',
        example:'Sorted times of 2, 5, 8 and 97 have median (5 + 8) ÷ 2 = 6.5.',
        draw(int,stage) {
          const m=int(21,78),a=int(2,9),b=int(1,8),k=int(5,25);
          if (!stage) return pic(ask(`Find the median of ${m+b}, ${m-a-1}, ${m}, ${m+2*b} and ${m-a}.`,'Median',m,`After sorting, two numbers are on either side. Middle value`),
            laps('The five readings in the order given. Put the columns in order of height.',[m+b,m-a-1,m,m+2*b,m-a]));
          if (stage===1) return pic(ask(`Sensor delays in ms were ${m+b+1}, ${m-a}, ${m+b} and ${m}. Find the median.`,'Median (ms)',(2*m+b)/2,`The two central readings are ${m} and ${m+b}. (${m} + ${m+b}) ÷ 2`),
            laps('The four delays in the order given. Put the columns in order of height.',[m+b+1,m-a,m+b,m]));
          return pic(ask(`Lap times in seconds are ${m}, ${m-a}, ${m+a}, ${m-2*a} and ${m+2*a+5*k}. How much higher is the mean than the median?`,'Difference (s)',k,`The total is ${5*(m+k)}. Mean minus middle value is ${m+k} − ${m}`),
            laps('Five lap times. One is far taller and pulls the mean up, not the median.',[m,m-a,m+a,m-2*a,m+2*a+5*k]));
        }
      },
      {
        title:'Use a common rate',
        tip:'To compare samples of different sizes, divide each count by its own sample size. Multiply by 1,000 for a rate per thousand.',
        example:'15 errors in 750 readings is 20 per 1,000. That beats 9 in 250, or 36 per 1,000.',
        draw(int,stage) {
          const n=int(2,9),k=int(2,16),b=int(2,8),m=int(11,20);
          if (!stage) return pic(ask(`A camera drops ${n*k} of ${100*n} frames. At that rate how many drops per 1,000 frames?`,'Drops per 1,000',k*10,`${n*k} ÷ ${100*n} × 1,000`),
            twin('Two scales side by side. Frames and drops grow together.',1000,[[100*n,String(100*n),String(n*k)],[1000,'1,000','?']],['frames','drops']));
          if (stage===1) return pic(ask(`Team A loses ${n*(k+b)} of ${100*n} packets. Team B loses ${m*k} of ${100*m}. How many more per 1,000 does A lose?`,'Extra per 1,000',10*b,`Compare both rates per 1,000. ${10*(k+b)} − ${10*k}`),
            losses('Each bar is all the packets a team sent. The red end is what it lost.',[n*(k+b),100*n],[m*k,100*m]));
          return pic(ask(`A scanner flags ${k*n} of ${100*n} frames. At this rate, how many frames must it scan to expect ${m*k} flags?`,'Frames',m*100,`The rate is ${k} per 100 frames. ${m*k} ÷ ${k} × 100`),
            twin('Two scales side by side. Frames and flags grow together. Not to scale.',10,[[3,String(100*n),String(k*n)],[10,'?',String(m*k)]],['frames','flags']));
        }
      },
      {
        title:'Check a growth claim',
        tip:'Subtract two percentages to get percentage points. For relative growth, divide the difference by the original value and multiply by 100.',
        example:'From 40% to 50% is 10 percentage points, a relative gain of 10 ÷ 40 × 100 = 25%.',
        draw(int,stage) {
          const a=int(1,5),b=int(1,9),base=10*a,end=base+a*b;
          if (!stage) return pic(ask(`The hit rate rose from ${base}% to ${end}%. How many percentage points did it gain?`,'Percentage points',end-base,`${end} − ${base}`),
            growth('The green step is the gain in percentage points.',base,end,base+'%',end+'%','?'));
          if (stage===1) return pic(ask(`Battery efficiency rose from ${base}% to ${end}%. What was the relative increase as a percent of its original value?`,'Relative increase (%)',10*b,`(${end} − ${base}) ÷ ${base} × 100`),
            growth('Compare the green step with the first column.',base,end,base+'%',end+'%','?'));
          const x=int(4,19);
          return pic(ask(`A channel gained ${10*b}% more viewers and now has ${x*(10+b)}. How many viewers did it have before?`,'Original viewers',10*x,`Undo the growth factor. ${x*(10+b)} ÷ ${(10+b)/10}`),
            growth('The green part was added on top of the old audience. Not to scale.',10,14.5,'?',String(x*(10+b)),`+${10*b}%`));
        }
      },
      {
        title:'Make the comparison fair',
        tip:'Results can depend on the mix of easy and hard jobs. Apply each success rate to the same reference workload before comparing teams.',
        example:'With 65 easy and 35 hard jobs, rates of 80% and 40% predict 52 + 14 = 66 successes out of 100.',
        draw(int,stage) {
          const n=10*int(2,8),a=int(6,9)*10,b=int(1,5)*10,total=(n*a+(100-n)*b)/100;
          if (!stage) return pic(ask(`A trial has ${n} easy jobs and ${100-n} hard jobs. At success rates of ${a}% and ${b}% respectively, how many successes are expected?`,'Expected successes',total,`Add the expected counts. ${n*a/100} + ${(100-n)*b/100}`),
            mix('Width is the number of jobs, height the success rate. Colored area is successes.',n,a,b,[n+' easy',100-n+' hard'],[a+'%',b+'%']));
          if (stage===1) return pic(ask(`A team succeeds on ${a}% of easy and ${b}% of hard jobs. Its log has ${n}% easy jobs. What success percent would an equal mix predict?`,'Success (%)',(a+b)/2,`With equal numbers the two rates have equal weight. (${a} + ${b}) ÷ 2`),
            mix('An equal mix gives easy and hard jobs the same width.',50,a,b,['easy','hard'],[a+'%',b+'%']));
          return pic(ask(`A team expects ${total} successes across ${n} easy and ${100-n} hard jobs. It succeeds on ${a}% of easy jobs. What hard-job success rate does that imply?`,'Hard jobs (%)',b,`Easy jobs yield ${n*a/100}. The other ${total-n*a/100} successes require ${total-n*a/100} ÷ ${100-n} × 100`),
            {...mix('Width is jobs, height is success rate. The hard-job height is not to scale.',n,a,35,[n+' easy',100-n+' hard'],[a+'%','?']),title:`Successes in all: ${total}`});
        }
      }
    ]
  };

  voyages.circuits = {
    name:'Logic circuits',
    brief:'Read the lights on a five-wire control panel and design a tiny computer.',
    goal:'Trace a signal through gates and follow a carry across wires.',
    lessons:[
      {
        title:'Read the light bank',
        tip:'Read five bits from left to right as 16, 8, 4, 2 and 1. A lit wire is 1. Add only the weights of lit wires.',
        example:'The panel 10110 shows 16 + 4 + 2 = 22 in decimal.',
        exampleFor:contrast(['10110'],'The panel 01101 shows 8 + 4 + 1 = 13 in decimal.'),
        draw(int,stage) {
          const a=int(1,30),k=int(0,4),dark=a&~(1<<k);
          if (!stage) return pic(ask(`The wire panel reads ${bits(a)} in binary. What number does it show?`,'Decimal value',a,places(a)),
            lights('A filled light means one. Each place is worth double the one to its right.',[['panel',a]]));
          if (stage===1) return pic(ask(`Panel ${bits(dark)} is binary. Switch on its dark wire worth ${1<<k}. What number does it show now?`,'Decimal value',dark+(1<<k),`The initial value is ${dark}. ${dark} + ${1<<k}`),
            lights('A filled light means one. One of the dark lights is about to go on.',[['panel',dark]]));
          return pic(ask(`A binary panel reads ${bits(dark)} but should show ${dark+(1<<k)} in decimal. What weight is missing?`,'Missing weight',1<<k,`The lit wires total ${dark}. ${dark+(1<<k)} − ${dark}`),
            lights('A filled light means one. One dark light should have been on.',[[`should be ${dark+(1<<k)}`,dark]]));
        }
      },
      {
        title:'Invert the panel',
        tip:'NOT flips every wire. Across five bits the weights total 31, so the inverted value is 31 minus the original. Two inversions cancel.',
        example:'NOT turns 00101 into 11010. The value changes from 5 to 31 − 5 = 26.',
        exampleFor:contrast(['00101'],'NOT turns 10010 into 01101. The value changes from 18 to 31 − 18 = 13.'),
        draw(int,stage) {
          const a=int(1,30),n=int(3,20);
          if (!stage) return pic(ask(`Send the five bits ${bits(a)} through NOT. What is the output in decimal?`,'Output',31-a,`Flipping gives ${bits(31-a)}. 31 − ${a}`),
            lights('A filled light means one. NOT swaps every light: on goes off, off goes on.',[['input',a],['NOT',null]]));
          if (stage===1) return ask(`A five-bit inverter outputs decimal ${a}. What decimal input produced it?`,'Input',31-a,`Invert again to undo the gate. 31 − ${a}`);
          return pic(ask(`The binary word ${bits(a)} passes through ${n} NOT stages. What is the final decimal output?`,'Output',n%2?31-a:a,`Cancel pairs. ${n%2?'One inversion remains':'All inversions cancel'}, giving ${bits(n%2?31-a:a)}. Decimal value`),
            inverters(n,'Every triangle is one NOT gate. Two in a row undo each other.'));
        }
      },
      {
        title:'Combine sensor banks',
        tip:'Compare matching wires one column at a time. AND lights a column when both inputs are 1. OR lights it when at least one is 1.',
        example:'For 01101 and 00110, AND gives 00100 (4). OR gives 01111 (15).',
        exampleFor:contrast(['01101','00110'],'For 10011 and 00101, AND gives 00001 (1). OR gives 10111 (23).'),
        draw(int,stage) {
          const a=int(1,30),b=int(1,30),c=int(1,30),mask=a|b;
          if (!stage) return pic(ask(`Binary sensors read ${bits(a)} and ${bits(b)}. What decimal value does their AND gate output?`,'Output',a&b,`Keep shared lights. ${bits(a&b)} in binary gives ${places(a&b)}`),
            lights('A filled light means one. AND needs both lights in a column.',[['first',a],['AND',b],['output',null]]));
          if (stage===1) return pic(ask(`Combine the binary warnings ${bits(a)} and ${bits(b)} with OR. What is the decimal output?`,'Output',mask,`Keep every active warning. ${bits(mask)} gives ${places(mask)}`),
            lights('A filled light means one. OR needs at least one light in a column.',[['first',a],['OR',b],['output',null]]));
          return pic(ask(`OR the binary requests ${bits(a)} and ${bits(b)}. Then AND the result with permission mask ${bits(c)}. What decimal value gets through?`,'Output',mask&c,`The requests give ${bits(mask)}. The mask keeps ${bits(mask&c)}, worth ${places(mask&c)}`),
            lights('A filled light means one. Work down one column at a time.',[['first',a],['OR',b],['AND mask',c,'amber'],['output',null]]));
        }
      },
      {
        title:'Find changed wires',
        tip:'XOR lights a column when its two bits differ. A 1 in a toggle mask flips that wire. Applying the same mask twice restores the input.',
        example:'01010 XOR 00110 gives 01100, or 12. Applying 00110 again returns 01010.',
        exampleFor:contrast(['01010','00110'],'10011 XOR 00101 gives 10110, or 22. Applying 00101 again returns 10011.'),
        draw(int,stage) {
          const a=int(1,30),b=int(1,30),c=int(1,30);
          if (!stage) return pic(ask(`Compare binary samples ${bits(a)} and ${bits(b)}. What is the decimal value of their XOR?`,'Change mask',a^b,`The differing columns form ${bits(a^b)}. ${places(a^b)}`),
            lights('A filled light means one. XOR lights a column when its two lights differ.',[['first',a],['XOR',b],['output',null]]));
          if (stage===1) return pic(ask(`A binary packet becomes ${bits(a)} after applying XOR mask ${bits(b)}. What was its original decimal value?`,'Original value',a^b,`Undo the mask by repeating it. ${bits(a^b)} is worth ${places(a^b)}`),
            lights('A filled light means one. The mask flipped every column where it is on.',[['original',null],['XOR mask',b,'amber'],['packet',a]]));
          return pic(ask(`Start with binary ${bits(a)}. Toggle wires with mask ${bits(b)}, then with mask ${bits(c)}. What decimal value remains?`,'Final value',a^b^c,`After the first XOR the word is ${bits(a^b)}. After the second it is ${bits(a^b^c)}, worth ${places(a^b^c)}`),
            lights('A filled light means one. Each mask flips the columns where it is on.',[['start',a],['XOR',b,'amber'],['XOR',c,'amber'],['output',null]]));
        }
      },
      {
        title:'Trace the safety gate',
        tip:'A NAND gate inverts AND. A NOR gate inverts OR. Write each intermediate five-bit result before moving to the next gate.',
        example:'For 10001 and 10111, AND gives 10001. NAND flips that to 01110, which is 14.',
        exampleFor:contrast(['10001','10111'],'For 01011 and 00111, AND gives 00011. NAND flips that to 11100, which is 28.'),
        draw(int,stage) {
          const a=int(1,30),b=int(1,30),c=int(1,30),nand=31-(a&b),nor=31-(a|b);
          if (!stage) return pic(ask(`A five-wire NAND receives binary ${bits(a)} and ${bits(b)}. Find its decimal output.`,'Output',nand,`AND gives ${bits(a&b)}. Invert all five bits. 31 − ${a&b}`),
            lights('A filled light means one. NAND is dark only where both lights are on.',[['first',a],['NAND',b],['output',null]]));
          if (stage===1) return pic(ask(`A five-wire NOR tests which lines are idle on both binary buses ${bits(a)} and ${bits(b)}. Find its decimal output.`,'Output',nor,`OR gives ${bits(a|b)}. Invert it. 31 − ${a|b}`),
            lights('A filled light means one. NOR lights a column only when both are dark.',[['first',a],['NOR',b],['output',null]]));
          return pic(ask(`Send binary ${bits(a)} and ${bits(b)} through NAND. Then XOR that result with ${bits(c)}. Find the decimal output.`,'Output',nand^c,`NAND produces ${bits(nand)}. Toggling gives ${bits(nand^c)}, worth ${places(nand^c)}`),
            lights('A filled light means one. Work down one column at a time.',[['first',a],['NAND',b],['XOR',c,'amber'],['output',null]]));
        }
      },
      {
        title:'Build an adder',
        tip:'In a binary column, two ones carry 1 to the next column. Five output wires hold values 0 through 31. If the sum reaches 32, one extra wire carries 32.',
        example:'11100 plus 00111 is 28 + 7 = 35. The five low bits store 35 − 32 = 3. The carry wire is on.',
        draw(int,stage) {
          const a=int(1,15),b=int(1,15),n=int(17,31),m=int(16,31);
          if (!stage) return pic(ask(`Add binary words ${bits(a)} and ${bits(b)} on five wires. What is the decimal result?`,'Sum',a+b,`Convert and add. ${a} + ${b}`),
            lights('A filled light means one. Add from the right. Two lights carry one to the left.',[['first',a],['+',b],['sum',null]]));
          if (stage===1) return pic(ask(`The adder receives binary ${bits(n)} and ${bits(m)}. Ignore the carry wire. What decimal value is on the five low wires?`,'Low wires',n+m-32,`The sum ${n+m} lights the carry wire. ${n+m} − 32`),
            lights('A filled light means one. The amber light is the carry wire, which you ignore.',[['first',n],['+',m],['sum',null]],2));
          return pic(ask(`A five-bit adder shows binary ${bits(n+m-32)} with carry out 1. One input was binary ${bits(n)}. Find the other input in decimal. There was no carry in.`,'Missing input',m,`Restore the carry, then subtract the known input. 32 + ${n+m-32} − ${n}`),
            lights('A filled light means one. The amber light is the carry out.',[['first',n],['+',null],['sum',n+m-32]],2));
        }
      }
    ]
  };

  voyages.quantum = {
    name:'Quantum measurement',
    brief:'Make predictions in a virtual lab, then change which paths the detector can distinguish.',
    goal:'Decide when to add amplitudes and when to add probabilities.',
    lessons:[
      {
        title:'Predict detector clicks',
        tip:'For one outcome in a normalized state, square its real amplitude to get its probability. Multiply by the number of fresh trials to predict an average count.',
        example:'An amplitude of −0.25 gives a chance of 0.25² × 100 = 6.25%. Over 400 fresh trials expect 25 clicks on average.',
        draw(int,stage) {
          const a=int(1,9),n=100*int(2,16),p=a*a;
          if (!stage) return pic(ask(`In a normalized state the click amplitude is −${a}/10. What is the click probability as a percent?`,'Chance (%)',p,`The minus sign disappears when squared. (−${a}/10)² × 100`),
            patch('The big square is every trial. The green square has the amplitude as its side.',a,`−${a}/10`,[['all trials','ink'],['clicks: ?','lime']]));
          if (stage===1) return pic(ask(`A detector has click amplitude ${a}/10 in a normalized state. Across ${n} identical fresh trials, how many clicks do you expect on average?`,'Expected clicks',n*p/100,`The chance is ${p}%. ${n} × ${p} ÷ 100`),
            patch('The big square is every trial. The green square has the amplitude as its side.',a,a+'/10',[[n+' trials','ink'],['clicks: ?','lime']]));
          return pic(ask(`A model predicts ${n*p/100} clicks in ${n} fresh trials on average. What is the magnitude of the normalized click amplitude?`,'Magnitude',a/10,`Take the positive square root of the probability. √(${n*p/100} ÷ ${n})`),
            patch('Green area is the share of clicks. Its side is the amplitude. Not to scale.',6.5,'?',[[n+' trials','ink'],[n*p/100+' clicks','lime']]));
        }
      },
      {
        title:'Normalize the weights',
        tip:'Relative amplitudes give weights rather than final probabilities. Square each one and divide its weight by the total weight for all distinct outcomes.',
        example:'Relative amplitudes 3 and −9 give weights 9 and 81. The first outcome has chance 9 ÷ 90 = 10%.',
        draw(int,stage) {
          const a=int(1,7),b=int(1,7),c=int(1,6),k=int(2,10),total=sq(a)+sq(b);
          if (!stage) return pic(ask(`Two distinct outcomes have relative amplitudes ${a} and −${b}. What total weight normalizes them?`,'Total weight',total,`Square both first. ${a*a} + ${b*b}`),
            weights('Each amplitude is the side of a square. Its area is the weight.',[[String(a),a],['−'+b,b]],[0,1],'total area ?'));
          if (stage===1) return pic(ask(`Relative amplitudes for outcomes A and B are ${a} and ${b}. How many A outcomes do you expect in ${total*k} fresh trials?`,'Expected A',a*a*k,`A has weight ${a*a} out of ${total}. ${total*k} × ${a*a} ÷ ${total}`),
            weights('Each amplitude is the side of a square. The areas share out the trials.',[['A: '+a,a],['B: '+b,b]],[0],'A gets ?'));
          const all=total+c*c;
          return pic(ask(`Outcomes A, B and C have relative amplitudes ${a}, −${b} and ${c}. For ${all*k} fresh trials, predict the average count of either A or C.`,'Expected A or C',(a*a+c*c)*k,`The combined weight is ${a*a+c*c} out of ${all}. ${all*k} × ${a*a+c*c} ÷ ${all}`),
            weights('Each amplitude is the side of a square. The areas share out the trials.',[['A: '+a,a],['B: −'+b,b],['C: '+c,c]],[0,2],'A or C gets ?'));
        }
      },
      {
        title:'Make paths interfere',
        tip:'Coherent paths to the same outcome interfere when nothing records the path. Add their signed amplitudes first and square the total once.',
        example:'At one detector, 0.4 plus −0.3 leaves 0.1. The click probability is 0.1² = 0.01, or 1%.',
        draw(int,stage) {
          const a=int(1,5),b=int(1,5),n=100*int(2,12);
          const setup='Two coherent, unmarked paths reach one detector. ';
          if (!stage) return pic(ask(setup+`Their amplitudes are ${a}/10 and ${b}/10. What is the click probability?`,'Chance (%)',sq(a+b),`Add first. (${a+b}/10)² × 100`),
            board('Two arrows head to tail. The green arrow is both together. Square its length.',112,chain(32,62,a,b,26),merged(32,24,a+b,26)));
          if (stage===1) return pic(ask(setup+`Their amplitudes are ${a}/10 and −${b}/10. How many clicks do you expect in ${n} fresh trials?`,'Expected clicks',n*sq(a-b)/100,`The magnitude is ${Math.abs(a-b)}/10. ${n} × ${sq(a-b)} ÷ 100`),
            meet(a,b,'The second arrow points back. The green arrow is what is left of the first.'));
          return pic(ask(setup+`The amplitudes start at ${a}/10 and ${b}/10. Reverse the sign of the second. How many percentage points does the click chance drop?`,'Percentage points',4*a*b,`Square the sum and the difference. In percentage points that gives ${sq(a+b)} − ${sq(a-b)}`),
            flip(a,b,'Top: both arrows point forward. Bottom: the second one is turned around.'));
        }
      },
      {
        title:'Leave a path record',
        tip:'A perfect path record makes the alternatives distinguishable. With the record left intact, add the separate squared magnitudes. Unmarked coherent paths can interfere.',
        example:'Contributions of 0.25 and −0.25 cancel when unmarked. With perfect path records, their probabilities add to 6.25% + 6.25% = 12.5%.',
        draw(int,stage) {
          const a=int(1,5),b=int(1,5),n=100*int(2,11);
          if (!stage) return pic(ask(`Two perfectly marked paths contribute amplitudes ${a}/10 and −${b}/10 to one detector. Keeping the path records, what is its click probability?`,'Chance (%)',a*a+b*b,`Add the two percentages. ${a*a} + ${b*b}`),
            weights('With path records, each path has its own square. The two areas add.',[[a+'/10',a],['−'+b+'/10',b]],[0,1],'chance ?'));
          if (stage===1) return pic(ask(`Two coherent paths contribute ${a}/10 and ${b}/10 at a detector. Compared with perfectly marked paths, how many percentage points does leaving them unmarked add?`,'Percentage points',2*a*b,`Unmarked paths give ${sq(a+b)}%, marked paths give ${a*a+b*b}%. ${sq(a+b)} − ${a*a+b*b}`),
            bonus(a,b,'Big square: unmarked paths. Cyan and amber: marked paths. Green is the extra.'));
          return pic(ask(`Two coherent paths contribute ${a}/10 and −${b}/10 at a detector. Over ${n} fresh trials, how many extra clicks are expected with perfect path records versus no marks?`,'Extra clicks',2*a*b*n/100,`The chance rises from ${sq(a-b)}% to ${a*a+b*b}%. ${n} × ${2*a*b} ÷ 100`),
            records(a,b,'Left: records kept, one square per path. Right: no marks, so they partly cancel.'));
        }
      },
      {
        title:'Turn an amplitude',
        tip:'Draw complex amplitudes as arrows. A quarter turn rotates right to up. Add horizontal and vertical components separately. The click probability is the sum of their squares.',
        example:'An amplitude arrow 0.6 right and 0.8 up has squared length 0.36 + 0.64 = 1, or 100%.',
        draw(int,stage) {
          const a=int(1,4),b=int(1,4),c=int(1,10-a-b),n=100*int(2,9);
          if (!stage) return pic(ask(`The click amplitude arrow points ${a}/10 right and ${b}/10 up. What is the click probability?`,'Chance (%)',a*a+b*b,`Square each component. In percent, ${a*a} + ${b*b}`),
            steps([[a,0,'cyan',a],[0,b,'amber',b]],'Right, then up. The green arrow is the amplitude. Square its length for the chance.'));
          if (stage===1) return pic(ask(`Two unmarked coherent arrows point right with lengths ${a}/10 and ${b}/10. Turn the second a quarter turn up. How many clicks are expected over ${n} fresh trials?`,'Expected clicks',(a*a+b*b)*n/100,`The arrows are perpendicular, giving ${a*a+b*b}%. ${n} × ${a*a+b*b} ÷ 100`),
            steps([[a,0,'cyan',a],[0,b,'amber',b]],'The dashed arrow turns up by a quarter turn. The green arrow is both together.',b));
          return pic(ask(`Three unmarked coherent contributions at one detector point ${a}/10 right, ${b}/10 up and ${c}/10 left. What is the click probability?`,'Chance (%)',sq(a-c)+b*b,`The horizontal length is ${Math.abs(a-c)}/10 and the vertical length is ${b}/10. In percent, ${sq(a-c)} + ${b*b}`),
            steps([[a,0,'cyan',a],[0,b,'amber',b],[-c,0,'violet',c]],'Right, then up, then left. The green arrow goes from the start to the end.'));
        }
      },
      {
        title:'Repeat a spin measurement',
        tip:'An ideal spin-½ measurement leaves the particle in the state it reports. Without evolution, repeating on the same axis gives the same result. A perpendicular axis gives up or down with equal probability.',
        example:'From 24 particles prepared up along the vertical axis, expect 12 up along a horizontal axis. Among those 12, expect 6 up when measured vertically again.',
        draw(int,stage) {
          const n=4*int(8,80);
          if (!stage) return solid(ask(`An ideal spin sensor reports up for ${n} particles. Immediately measure those same particles on the same axis again. How many report up?`,'Up readings',n,`Each selected particle is already up on that axis. ${n} × 1`),
            spin('The spin already points along the sensor axis.',[[0,0,1]],[[[0,0,1],'cyan','up']],[[[0,0,-1.3],'sensor axis','amber',6,-6]]));
          if (stage===1) return solid(ask(`Prepare ${n} spins up vertically. Measure horizontally and keep only down results. Repeat horizontally right away. How many down results do you expect on the repeat?`,'Expected down',n/2,`Half pass the filter on average. All kept spins repeat down. ${n} ÷ 2`),
            spin('The sensor lies sideways. Only down is kept.',[[0,1,0]],[[[0,0,1],'cyan','start'],[[0,-1,0],'lime']],[[[0,-1,0],'kept: down','lime',-10,22],[[0,1.3,0],'up','amber',6,-6]]));
          return solid(ask(`Start with ${n} spins up vertically. Keep only those measured up horizontally. Measure those vertically again. How many final down results do you expect?`,'Expected down',n/4,`Each axis change halves the expected count for the required result. ${n} ÷ 2 ÷ 2`),
            spin('First sideways, then vertical again.',[[0,1,0],[0,0,1]],[[[0,0,1],'cyan','start'],[[0,1,0],'pink','kept: up'],[[0,0,-1],'lime','down ?']]));
        }
      }
    ]
  };
})(window);
