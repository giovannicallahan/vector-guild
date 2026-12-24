/* Six shipboard science routes. Each lesson begins with a reading, then
   changes the setting or the unknown, and ends with a multi-step check.
   Integer-scaled draws keep the answers exact on the phone keypad. */
(function (root) {
  'use strict';
  const routes = root.MCVoyages ||= {};
  const lesson = (title,tip,example,draw,givens='') => ({title,tip,example,draw,givens});
  const ask = (prompt,label,answer,solution) => ({prompt,label,answer,solution});
  /* A picture or a 3D model of the question, from the numbers it shows (docs/PICTURES.md, docs/LABS3D.md). The unknown
     is "?". A model is plain data: the name of a part below and its arguments. One shared build draws them all. */
  const pic = (q,spec) => { q.pic=spec; return q; };
  const solid = (q,model) => { q.model={...model,build:buildPart}; return q; };
  function buildPart(s) { PARTS[this.part](...this.args)(s); }

  /* ---- flat pictures: a sheet 20 wide (about 16 px per unit) ---- */
  const sheet = (say,items,h=9) => ({type:'draw',x:[0,20],y:[0,h],items:items.flat(3),say});
  const word = (x,y,label,color='ink',size=13) => ({text:[x,y],label,color,size});
  const seg = (x1,y1,x2,y2,color='muted',more) => ({seg:[x1,y1,x2,y2],color,...more});
  const to = (x1,y1,x2,y2,color,width=2.5) => seg(x1,y1,x2,y2,color,{arrow:true,width});
  const span = (x1,y1,x2,y2,color='muted') => seg(x1,y1,x2,y2,color,{arrow:'both',width:1.6});
  const rect = (x1,y1,x2,y2,color,fill=.25) => ({poly:[[x1,y1],[x2,y1],[x2,y2],[x1,y2]],color,fill});
  const disc = (x,y,r,color,label,fill=.35) => ({circle:[x,y,r],color,fill,label});
  const asked = (text,color) => text.includes('?')?'lime':color;
  const water = (x,y) => [disc(x-.95,y-.7,.55,'cyan','H'),disc(x+.95,y-.7,.55,'cyan','H'),disc(x,y,.85,'red','O')];
  const pairH = (x,y) => [disc(x-.5,y,.55,'cyan','H'),disc(x+.5,y,.55,'cyan','H')];
  const pairO = (x,y) => [disc(x-.75,y,.85,'red','O'),disc(x+.75,y,.85,'red','O')];
  /* A flask on a scale. The reading is written on the scale. */
  const scale = (x,reading,inside,full=true) => [rect(x-2.8,.4,x+2.8,2,'muted',.3),word(x,1.2,reading,'lime'),seg(x-2.2,2.4,x+2.2,2.4,'muted',{width:4}),seg(x,2,x,2.4,'muted',{width:4}),
    full?rect(x-1.9,2.7,x+1.9,6.2,'cyan',.4):[],seg(x-1.9,2.7,x-1.9,7.4,'ink'),seg(x+1.9,2.7,x+1.9,7.4,'ink'),seg(x-1.9,2.7,x+1.9,2.7,'ink'),word(x,4.5,inside)];
  /* An open tank with liquid up to a level and grains of salt spread through it. */
  const tank = (x1,x2,level,grains) => [rect(x1,.8,x2,level,'cyan',.28),seg(x1,.8,x1,7.6,'ink'),seg(x2,.8,x2,7.6,'ink'),seg(x1,.8,x2,.8,'ink'),
    Array.from({length:grains},(_,i)=>({pt:[x1+(x2-x1)*(.08+.84*((i*.618+.2)%1)),.8+(level-.8)*(.1+.8*(i+.5)/grains)],color:'amber',r:2.5}))];
  /* One whole bar with a part of it marked. */
  const share = (y,part,color,length=18) => [rect(1,y,1+length,y+1.8,'muted',.15),rect(1,y,1+length*part,y+1.8,color,.55)];
  const splitting = (say,wet,oxygen) => sheet(say,[water(2,6),water(5.2,6),to(7.3,5.8,9.3,5.8,'ink'),pairH(11,5.8),pairH(13.4,5.8),word(15.1,5.8,'+'),pairO(17.5,5.8),
    word(3.6,3.5,'2 H₂O','muted'),word(12.2,3.5,'2 H₂','muted'),word(17.5,3.5,'O₂','muted'),word(3.6,1.6,wet,asked(wet,'amber')),word(17.5,1.6,oxygen,asked(oxygen,'amber'))],8);
  const fuelling = (say,hydrogen,oxygen,wet) => sheet(say,[pairH(1.8,5.8),pairH(4.3,5.8),word(6,5.8,'+'),pairO(8.2,5.8),to(10.4,5.8,12.2,5.8,'ink'),water(14.3,6),water(17.6,6),
    word(3,3.5,'2 H₂','muted'),word(8.2,3.5,'O₂','muted'),word(16,3.5,'2 H₂O','muted'),word(3,1.6,hydrogen,'amber'),word(8.2,1.6,oxygen,asked(oxygen,'amber')),wet?word(16,1.6,wet,'lime'):[]],8);
  /* Hydrogen above, oxygen below: each O₂ is drawn as wide as the two H₂ it uses, so the spare H₂ sticks out. */
  const spare = (say,h,o) => { const k=16/h, end=1+2*o*k, wide=17-end>2.8; return sheet(say,[rect(1,4,end,5.8,'cyan',.4),rect(end,4,17,5.8,'lime',.6),span(1,6.4,17,6.4,'cyan'),word(9,7.3,`${h} mol H₂ in all`,'cyan'),rect(1,1.5,end,3.3,'red',.4),word((1+end)/2,.6,`${o} mol O₂`,'red'),
    seg(end,1.1,end,6,'ink',{dash:true,width:1.6}),word(wide?(end+17)/2:18.6,4.9,'? mol','lime')],8); };
  const ruler = (say,marks,hop) => sheet(say,[seg(1,4.5,19,4.5,'muted',{width:4}),word(1.7,6.2,'°C','muted'),word(1.7,2.8,'K','muted'),
    marks.map(([x,c,k])=>[seg(x,3.9,x,5.1,'ink'),c?word(x,6.2,c,asked(c,'cyan')):[],k?word(x,2.8,k,asked(k,'amber')):[]]),hop?[to(hop[0],7.3,hop[1],7.3,'red'),word((hop[0]+hop[1])/2,8.2,hop[2],'red')]:[]]);
  const thermometer = (x,level,label,color) => [rect(x-.35,2.4,x+.35,7.8,'muted',.1),rect(x-.35,2.4,x+.35,level,'red',.7),disc(x,1.9,.75,'red','',.7),word(x+2.4,level,label,color)];
  const heated = (say,heat,mass,capacity,...gauge) => sheet(say,[to(.6,3.6,4.6,3.6,'amber',4),word(2.6,5,'heat','amber'),word(2.6,2.2,heat,asked(heat,'amber')),rect(5.2,1.6,12.6,6,'cyan',.3),word(8.9,4.7,mass),word(8.9,3,capacity),gauge]);
  const melting = (say,heat,ice,wet) => sheet(say,[to(.6,4.2,4.6,4.2,'amber',4),word(2.6,5.6,'heat','amber'),word(2.6,2.8,heat,asked(heat,'amber')),rect(5.4,2,10,6.4,'ink',.2),word(7.7,4.2,ice),to(10.6,4.2,13,4.2,'ink'),{poly:[[13.4,2],[19.6,2],[18.9,3],[14.1,3]],color:'cyan',fill:.5},word(16.5,4.3,wet,asked(wet,'cyan'))],8);
  /* The same gas in the same rigid tank, before and after. Longer arrows are faster particles. */
  const gas = (x,push,top,bottom) => [rect(x,2.6,x+6.4,7.4,'cyan',.12),[[1,3.6,1,.4],[3.2,6.4,-.8,.7],[5.2,4.6,.5,1],[2,5.4,-1,-.3],[4,3.4,.9,-.5],[5.3,6.6,-1,.1]].map(([a,b,u,v])=>[{pt:[x+a,b],color:'amber',r:3.5},to(x+a,b,x+a+u*push,b+v*push*.6,'amber',1.5)]),word(x+3.2,8.3,top,asked(top,'red')),word(x+3.2,1.5,bottom,asked(bottom,'cyan'))];
  const engine = (say,hot,q,work,cold,limit) => sheet(say,[rect(.4,3.2,5.4,6,'red',.35),word(2.9,4.6,hot),to(5.6,4.6,8.1,4.6,'red',4),q?word(7,6,q,'red'):[],disc(10,4.6,1.7,'amber','engine',.25),to(11.9,4.6,14.3,4.6,'cyan',2.5),rect(14.6,3.2,19.6,6,'cyan',.2),word(17.1,4.6,cold),to(10,6.5,10,8.4,'lime',3.5),word(13.6,7.7,work,'lime'),limit?word(10,1.6,limit,'lime'):[]]);
  const depth = (say,top,marks) => sheet(say,[rect(.5,.4,19.5,7.2,'cyan',.18),seg(.5,7.2,19.5,7.2,'cyan',{width:3}),word(4,8.1,top,'cyan'),marks.map(([x,y,far,reading])=>[span(x,7.1,x,y+.55,'amber'),word(x-1.8,(7.1+y)/2,far,asked(far,'amber')),rect(x-1,y-.5,x+1,y+.5,'violet',.7),word(x+3.4,y,reading,asked(reading,'ink'))])]);
  /* Smooth waves. They stand here once, so a question never carries a new function. */
  const ripple = x => 4.6+1.5*Math.sin(Math.PI*x), swell = x => 4.6+1.7*Math.sin(Math.PI*(x-10)/2.5), half = x => 4.6+1.7*Math.sin(Math.PI*(x-10)/1.25), most = x => 4.6+1.7*Math.sin(Math.PI*(x-10)/1.875);
  const starlight = (x,dip) => [seg(x,6.8,x+2.4,6.8,'amber'),seg(x+2.4,6.8,x+3.2,4.6,'amber'),seg(x+3.2,4.6,x+5,4.6,'amber'),seg(x+5,4.6,x+5.8,6.8,'amber'),seg(x+5.8,6.8,x+8.2,6.8,'amber'),word(x+4.1,8,'starlight','muted'),span(x+4.1,4.7,x+4.1,6.7,'lime'),word(x+4.1,3.6,dip,asked(dip,'ink'))];
  const parallax = (say,angle,far,whole) => sheet(say,[{poly:[[2.4,8],[14.5,4.6],[2.4,1.2]],color:'muted',fill:0,width:1.2},seg(14.5,4.6,19.6,3.17,'muted',{dash:true}),seg(14.5,4.6,19.6,6.03,'muted',{dash:true}),disc(2.4,4.6,.9,'amber','',.6),word(4.6,5.5,'Sun','amber'),disc(2.4,8,.5,'cyan','',.7),disc(2.4,1.2,.5,'cyan','',.7),word(4.6,8.4,'Earth','cyan'),word(6,.6,'6 months later','cyan'),
    seg(3.4,4.6,14.5,4.6,'muted',{dash:true}),{pt:[14.5,4.6],color:'violet',r:6},word(14.7,6.6,'star','violet'),seg(9.5,whole?3.2:4.6,9.5,6,'lime',{width:4}),word(10.4,7.3,angle,asked(angle,'ink')),word(13.8,1.9,`Sun to star: ${far}`,asked(far,'ink'))]);
  /* Photon energy against the release cost, drawn to scale. */
  const cost = (say,e,w,k,eText,wText,kText,test) => { const s=6.6/e, top=1+e*s, mid=1+w*s; return sheet(say,[seg(1,1,19,1,'muted'),rect(7.5,1,11.5,mid,'violet',.4),word(9.5,(1+mid)/2,'cost'),word(14,(1+mid)/2,wText,asked(wText,'violet')),rect(7.5,mid,11.5,top,'cyan',.6),word(15.4,Math.max((mid+top)/2,mid+.4),kText,asked(kText,'cyan')),
    test===undefined?[to(3.4,1,3.4,top,'amber',4),word(3.4,8.3,eText,'amber')]:[to(2.6,1,2.6,1+test*s,'amber',4),word(2.8,.4,eText,'amber'),to(5.4,1+test*s,5.4,top,'lime',3),word(5.4,8.4,'extra: ? eV','lime')]]); };
  /* A unit square cut by two chances: the areas are the joint chances. */
  const frame = (a,b,aText,bText) => { const L=7.4,x=6.6,y=.6,u=x+L*a/10,v=y+L*b/10; return {L,x,y,u,v,items:[rect(x,y,x+L,y+L,'muted',.08),seg(u,y,u,y+L,'cyan'),seg(x,v,x+L,v,'violet'),span(x,y+L+.4,u,y+L+.4,'cyan'),word((x+u)/2,y+L+1.2,aText,'cyan'),span(x-.4,y,x-.4,v,'violet'),word(3.2,(y+v)/2,bText,'violet')]}; };
  const chances = (say,a,b,aText,bText,areas,side) => { const {L,x,y,u,v,items}=frame(a,b,aText,bText); return sheet(say,[areas.map(k=>k==='both'?rect(x,y,u,v,'lime',.55):k==='A'?rect(x,v,u,y+L,'lime',.55):rect(u,y,x+L,v,'lime',.55)),items,word(17.1,4.3,side,'lime')],9.6); };
  const records = (say,p,q,count) => { const {x,y,u,v,items}=frame(p,q,`${p*10}%`,`${q*10}%`), m=(y+v)/2; return sheet(say,[rect(x,m,u,v,'cyan',.3),rect(x,y,u,m,'lime',.55),items,word((x+u)/2,(m+v)/2,'0, 0'),word((x+u)/2,(y+m)/2,'1, 1'),word(17.2,5.4,`${count} pairs`),word(17.2,3.4,'1, 1: ?','lime')],9.6); };
  const weights = (say,a,b,shots) => { const k=6.4/Math.max(a,b); return sheet(say,[rect(2,1.6,2+a*k,1.6+a*k,'cyan',.4),word(2+a*k/2,.7,`zero: ${a}`,'cyan'),rect(10,1.6,10+b*k,1.6+b*k,'violet',.4),word(Math.max(11.6,10+b*k/2),.7,`one: −${b}`,'violet'),word(17.9,6.4,`${shots}`),word(17.9,5.4,'shots'),word(17.9,3.6,'ones: ?','lime')]); };
  const swapped = (all,ones) => sheet('X swaps every qubit. Each one that ends as a one began as a zero.',[word(3,7.9,`${all} before`,'muted'),word(17,7.9,'after','muted'),disc(6.4,6,.9,'cyan','0'),disc(6.4,2.4,.9,'violet','1'),disc(13.6,6,.9,'cyan','0'),disc(13.6,2.4,.9,'violet','1'),to(7.5,5.6,12.6,2.8,'cyan'),to(7.5,2.8,12.6,5.6,'violet'),word(2.8,2.4,'ones: ?','lime'),word(17.2,2.4,`ones: ${ones}`,'violet')]);

  /* ---- 3D models ---- */
  const TAU=Math.PI*2;
  const look = (radius,center=[0,0,0],more) => ({yaw:-1.15,pitch:.3,radius,center,...more});
  const globe = (s,p,r,color,n=10) => s.surface((u,v)=>[p[0]+r*Math.sin(v)*Math.cos(u),p[1]+r*Math.sin(v)*Math.sin(u),p[2]+r*Math.cos(v)],{u:[0,TAU],v:[0,Math.PI],nu:n,nv:Math.round(n*.7),color});
  const ring = (s,at,style) => { for (let i=0;i<48;i++) s.line(at(TAU*i/48),at(TAU*(i+1)/48),{segments:1,...style}); };
  const note = (s,p,text,color,priority=2) => s.label(p,text,{color:s.colors[color],dx:0,dy:0,priority});
  const push = (s,a,b,color,width=4) => s.arrow(a,b,{color:s.colors[color],width,head:13});

  const methane = () => s => {
    [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].forEach(p=>{ s.line([0,0,0],p,{color:s.colors.ivory,width:5}); globe(s,p,.42,s.colors.cyan,8); note(s,p,'H','text'); });
    globe(s,[0,0,0],.6,s.colors.slate); note(s,[0,0,0],'C','text');
  };
  const craterView = (a,b,far) => s => {
    const k=4/Math.max(a,b), x=Math.max(.9,a*k)/2, y=Math.max(.9,b*k)/2, top=[0,0,4], C=[[-x,-y,0],[x,-y,0],[x,y,0],[-x,y,0]], at=(p,t)=>[p[0]*t,p[1]*t,4-4*t];
    s.surface((u,v)=>[u,v,0],{u:[-x,x],v:[-y,y],nu:6,nv:6,color:s.colors.amber,alpha:.9});
    C.forEach((p,i)=>{ s.line(top,p,{color:s.colors.ivory}); s.polygon([top,p,C[(i+1)%4]],{color:s.colors.cyan,alpha:.12}); });
    s.line(at(C[0],.5),at(C[1],.5),{color:s.colors.cyan,width:4}); s.line(at(C[1],.5),at(C[2],.5),{color:s.colors.pink,width:4});
    s.line(top,[0,0,0],{color:s.colors.ivory,dash:[4,4]}); s.point(top,{color:s.colors.lime,size:6});
    note(s,[-x*.5-2.2,-y*.5,2],`${a} mrad`,'cyan'); note(s,[x*.5+.4,0,2],`${b} mrad`,'pink'); note(s,[.4,0,4],`${far} thousand km up`,'text'); note(s,[-.5,-y,-.4],'? km²','lime');
  };
  /* The light through the near sheet covers k × k times that area at k times the distance. */
  const spreading = (k,near,out,collector) => s => {
    const L=7, d=L/k, h=1.7, n=h/k, c0=-h+2*n*Math.floor(k/2), sheetAt=(x,r,color,alpha)=>s.surface((u,v)=>[x,u,v],{u:[-r,r],v:[-r,r],nu:4,nv:4,color,alpha});
    globe(s,[0,0,0],.3,s.colors.amber,8);
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([y,z])=>s.line([0,0,0],[L,y*h,z*h],{color:s.colors.amber,alpha:.7,segments:8}));
    sheetAt(d,n,s.colors.amber,.75); sheetAt(L,h,s.colors.amber,.22);
    for (let i=0;i<=k;i++) { const t=-h+2*h*i/k; s.line([L,t,-h],[L,t,h],{color:s.colors.ivory,alpha:.6}); s.line([L,-h,t],[L,h,t],{color:s.colors.ivory,alpha:.6}); }
    if (collector) s.polygon([[L,c0,c0],[L,c0+2*n,c0],[L,c0+2*n,c0+2*n],[L,c0,c0+2*n]],{color:s.colors.lime,shade:false,bias:.03});
    note(s,[Math.max(-.2,d-1.2),0,n+1],near,asked(near,'amber')); if (out) note(s,[L-2.6,0,h+.4],out,asked(out,'amber')); note(s,[L/2-1.4,-h,-h+.1],`${k} × the distance`,'text');
    if (collector) note(s,[L-2.6,0,h+.4],collector,'lime');
  };
  const orbits = (factor,inner,outer) => s => {
    const c=s.colors, at=(r,t)=>[r*Math.cos(t),r*Math.sin(t),0];
    globe(s,[0,0,0],.45,c.blue); ring(s,t=>at(1.1,t),{color:c.cyan,width:2.5}); ring(s,t=>at(3,t),{color:c.amber,width:2.5});
    s.line([0,0,0],at(3,-.35),{color:c.ivory,dash:[4,4]}); s.point(at(1.1,2.6),{color:c.cyan,size:6}); s.point(at(3,-2.2),{color:c.amber,size:7});
    note(s,[-1.9,.5,.4],inner,asked(inner,'cyan')); note(s,[-1,-1.7,0],outer,asked(outer,'amber')); note(s,[1.4,-.7,.1],`${factor} × radius`,'text',3);
  };
  /* heat and work: [text, +1 into the gas or -1 out of it] */
  const piston = (heat,work,inside) => s => {
    const c=s.colors, z=1.7, R=1.5, tube=(a,b,r,style)=>s.surface((u,v)=>[r*Math.cos(u),r*Math.sin(u),v],{u:[0,TAU],v:[a,b],nu:18,nv:3,...style}), plate=(h,r,color)=>s.surface((u,v)=>[v*r*Math.cos(u),v*r*Math.sin(u),h],{u:[0,TAU],v:[.02,1],nu:18,nv:2,color});
    plate(0,R,c.slate); tube(0,z,R-.02,{color:c.amber,alpha:.22}); tube(0,2.5,R,{color:c.blue,alpha:.18}); plate(z,R-.02,c.teal); plate(z+.25,R-.02,c.sage); tube(z,z+.25,R-.02,{color:c.teal}); s.line([0,0,z+.25],[0,0,3.1],{color:c.ivory,width:6});
    const h=[-3.6,0,.8], g=[-1.6,0,.8]; if (heat[1]>0) push(s,h,g,'amber'); else push(s,g,h,'amber');
    const a=[.7,0,2.1], b=[.7,0,3.4]; if (work[1]>0) push(s,b,a,'cyan'); else push(s,a,b,'cyan');
    note(s,[-4.4,0,1.5],heat[0],asked(heat[0],'amber')); note(s,[1.5,0,3.3],work[0],'cyan'); note(s,[1.9,0,.7],inside,asked(inside,'text'));
  };
  const hatch = (area,load,force,inner) => s => {
    const c=s.colors; s.box([-.12,-1.4,-1.4],[.12,1.4,1.4],{color:c.teal,stroke:c.ivory});
    [-1,0,1].forEach(y=>[-1,0,1].forEach(z=>{ s.arrow([-2.6,y,z],[-.2,y,z],{color:c.cyan,width:2,head:9}); if (inner) s.arrow([.2+2.4*inner[0],y,z],[.2,y,z],{color:c.amber,width:2,head:9}); }));
    push(s,[-1.6,0,1.8],[1.6,0,1.8],'lime',5);
    note(s,[1.8,0,1.8],force,asked(force,'text')); note(s,[-4.2,0,-1.2],load,asked(load,'cyan')); note(s,[-.6,-1.4,-1.8],`${area} m²`,'text'); if (inner) note(s,[1.6,0,-1.3],inner[1],'amber');
  };
  /* A block in a tank of water. up and down are arrow lengths; top is the height of its top above the surface. */
  const dive = (top,up,down,notes) => s => {
    const c=s.colors, X=3.2,Y=1.3,D=2.6, z1=top, z0=top-1;
    s.box([-1,-.6,z0],[1,.6,z1],{color:c.amber,stroke:c.ivory});
    s.box([-X,-Y,-D],[X,Y,0],{color:c.blue,alpha:.13,stroke:c.blue}); s.surface((u,v)=>[u,v,0],{u:[-X,X],v:[-Y,Y],nu:6,nv:4,color:c.cyan,alpha:.22});
    if (up) push(s,[0,-.65,z1+.05],[0,-.65,z1+.05+up],'cyan'); if (down) push(s,[0,-.65,z0-.05],[0,-.65,z0-.05-down],'pink');
    notes.forEach(([p,text,color])=>note(s,p,text,color));
  };
  const pipe = (r1,r2,v1,v2,notes,bin) => s => {
    const c=s.colors, r=x=>x<-.6?r1:x>.6?r2:r1+(r2-r1)*(x+.6)/1.2;
    s.surface((u,v)=>[u,r(u)*Math.cos(v),r(u)*Math.sin(v)],{u:[-3,3],v:[0,TAU],nu:10,nv:18,color:c.blue,alpha:.25});
    [[-3,r1],[3,r2]].forEach(([x,q])=>ring(s,t=>[x,q*Math.cos(t),q*Math.sin(t)],{color:c.ivory,width:2}));
    push(s,[-2.7,0,0],[-2.7+v1,0,0],'cyan'); if (v2) push(s,[.8,0,0],[.8+v2,0,0],'cyan');
    if (bin) { s.box([3.1,-.9,-2.4],[5,.9,-1.6],{color:c.cyan,alpha:.5}); s.box([3.1,-.9,-2.4],[5,.9,-1],{color:c.ivory,alpha:.08,stroke:c.ivory}); s.line([3.05,0,0],[3.6,0,-.25],{color:c.cyan,width:5}); s.line([3.6,0,-.25],[3.9,0,-.8],{color:c.cyan,width:5}); push(s,[3.9,0,-.8],[4,0,-1.6],'cyan',5); }
    notes.forEach(([p,text,color])=>note(s,p,text,color));
  };
  /* A qubit's state arrow on a sphere: zero at the top, one at the bottom. */
  const BLOCH = {yaw:-1.3,pitch:.25,radius:1.3,center:[0,0,0]};
  const sphere = (arrows,turns) => s => {
    const c=s.colors; [t=>[Math.cos(t),Math.sin(t),0],t=>[Math.cos(t),0,Math.sin(t)],t=>[0,Math.cos(t),Math.sin(t)]].forEach((f,i)=>ring(s,f,{color:c.teal,alpha:i?.45:.9}));
    s.line([0,0,-1],[0,0,1],{color:c.muted,dash:[4,4]}); note(s,[-.5,0,1.08],'zero','text'); note(s,[-.5,0,-1.08],'one','text');
    arrows.forEach(([x,z,color,text,put])=>{ push(s,[0,0,0],[x,0,z],color); note(s,put,text,color,3); }); turns.forEach(([a,b,r])=>sweep(s,a,b,r));
  };
  const sweep = (s,a,b,r=.55) => { const at=t=>[r*Math.cos(t),0,r*Math.sin(t)], n=10; for (let i=0;i<n;i++) s[i<n-1?'line':'arrow'](at(a+(b-a)*i/n),at(a+(b-a)*(i+1)/n),{color:s.colors.ivory,segments:1,width:2,head:10}); };
  /* X is a half turn about the sideways axis: the sideways part stays and the height changes sign. */
  const flip = (p,before,after) => { const x=2*Math.sqrt(p*(100-p))/100, z=1-p/50, t=Math.atan2(z,x); return sphere([[x,z,'cyan',before,[x+.12,0,z+.12]],[x,-z,'lime',after,[x+.12,0,-z-.12]]],t>.25?[[t-.08,-t+.08,.6]]:[]); };
  const PARTS = {methane,craterView,spreading,orbits,piston,hatch,dive,pipe,sphere,flip};
  const pick = (int,list) => list[int(0,list.length-1)];

  routes.chem = {
    name:'Chemistry',
    brief:'The ship has ice and a silent fuel cell. Follow the atoms from the sample tray to the recovery tank.',
    goal:'Restore the water loop and account for every lost drop.',
    lessons:[
      lesson('Read the ice sample',
        'A small number after an element counts its atoms in one molecule. Without a number, count one. A count of molecules multiplies the whole formula.',
        'Five NH₃ molecules have 5 nitrogen atoms and 5 × 3 = 15 hydrogen atoms.',
        (int,s) => {
          const n=int(7,49), m=int(6,36);
          if (!s) return pic(ask(`The ice scanner finds ${n} H₂O molecules. How many hydrogen atoms are there?`,
            'Hydrogen atoms',2*n,`Each water molecule has two H atoms. ${n} × 2 = ${2*n}.`),
            sheet('One water molecule. The sample holds many copies of it.',[water(7,5),word(13.5,5,`× ${n} molecules`,'amber'),word(10,1.6,'H atoms: ?','lime')],8));
          if (s===1) return solid(ask(`Methane in a comet sample contains ${4*n} H atoms. How many CH₄ molecules supplied them?`,
            'Methane molecules',n,`Each CH₄ has four H atoms. ${4*n} ÷ 4 = ${n} molecules.`),
            {title:'One methane molecule',say:`One CH₄ molecule. The sample has ${4*n} H atoms.`,view:look(1.8),part:'methane',args:[]});
          return pic(ask(`A dust trap holds ${n} CO₂ molecules and ${m} H₂O molecules. Count all the oxygen atoms.`,
            'Oxygen atoms',2*n+m,`CO₂ contributes ${2*n} O atoms. Water adds ${m}. In total, ${2*n} + ${m} = ${2*n+m}.`),
            sheet('Two kinds of molecule are in the trap. Look for the red O atoms in each.',[disc(4.6,6,.75,'muted','C'),disc(3,6,.85,'red','O'),disc(6.2,6,.85,'red','O'),water(15,6.3),word(4.6,3.6,`CO₂ × ${n}`,'amber'),word(15,3.6,`H₂O × ${m}`,'amber'),word(10,1.4,'O atoms: ?','lime')],8));
        }),
      lesson('Weigh a molecular cargo',
        'A mole counts a fixed number of particles. Multiply moles by grams per mole for mass. Divide mass by grams per mole to go back.',
        'Using 32 g/mol for oxygen gas, 3 mol of O₂ has mass 3 × 32 = 96 g.',
        (int,s) => {
          const n=int(4,34), m=int(2,19);
          if (!s) return pic(ask(`The condenser collects ${n} mol of water. Use 18 g/mol. What is the mass of the water?`,
            'Mass (g)',18*n,`${n} mol × 18 g/mol = ${18*n} g.`),
            sheet('The water sits on a scale. Every mole of it adds 18 g.',[scale(6,'? g',`${n} mol`),word(14.5,5,'1 mol = 18 g','amber')]));
          if (s===1) return pic(ask(`The scrubber captures ${22*n} g of CO₂. Use 44 g/mol. How many moles did it capture?`,
            'Amount (mol)',n/2,`${22*n} g ÷ 44 g/mol = ${n/2} mol.`),
            sheet('The scale shows the mass of all the CO₂. One mole of it has mass 44 g.',[scale(6,`${22*n} g`,'? mol'),word(14.5,5,'1 mol = 44 g','amber')]));
          return pic(ask(`A capsule has mass ${18*n+m} g full and ${m} g empty. Its only cargo is water at 18 g/mol. How many moles of water are inside?`,
            'Water (mol)',n,`Subtract the capsule. ${18*n+m} − ${m} = ${18*n} g. Divide by 18 to get ${n} mol.`),
            sheet('The same capsule, full and then empty. Only the water makes the difference.',[scale(5,`${18*n+m} g`,'? mol'),scale(15,`${m} g`,'empty',false)]));
        }),
      lesson('Tune the mineral sensor',
        'Concentration is the dissolved amount divided by the final solution volume. One mmol is a thousandth of a mole. Adding pure water leaves the salt amount fixed.',
        'Diluting 2 L at 0.5 mol/L to 4 L keeps 1 mol in the tank. Now 1 ÷ 4 = 0.25 mol/L.',
        (int,s) => {
          const n=int(2,18), v=int(3,16), factor=pick(int,[2,4,5]);
          if (!s) return pic(ask(`The mineral tank holds ${n*v} mmol of salt in ${v} L of solution. What concentration should the sensor read?`,
            'Concentration (mmol/L)',n,`Divide the dissolved amount by the volume. ${n*v} ÷ ${v} = ${n} mmol/L.`),
            sheet('The amber grains are the salt, spread evenly through the whole tank.',[tank(3,11,6.4,18),word(15.5,6,`${n*v} mmol salt`,'amber'),word(15.5,4,`${v} L`,'cyan'),word(15.5,2,'? mmol/L','lime')]));
          if (s===1) return pic(ask(`The greenhouse needs ${v} L of solution at ${n} mmol/L. How much dissolved salt should be present?`,
            'Salt (mmol)',v*n,`Each litre contains ${n} mmol. ${v} × ${n} = ${v*n} mmol.`),
            sheet('Every litre in this tank holds the same amount of salt.',[tank(3,11,6.4,18),word(15.5,6,`${n} mmol/L`,'amber'),word(15.5,4,`${v} L`,'cyan'),word(15.5,2,'? mmol salt','lime')]));
          return pic(ask(`The probe starts with ${v} L at ${n} mmol/L. Pure water brings the total to ${v*factor} L. Find the new concentration.`,
            'Concentration (mmol/L)',n/factor,`The tank still holds ${v} × ${n} = ${v*n} mmol. Divide by ${v*factor} L for ${n/factor} mmol/L.`),
            sheet('Pure water makes the tank fuller. The same grains of salt are now further apart.',[tank(1.5,7.5,.8+6.2/factor,12),tank(12.5,18.5,7,12),to(8.6,3.6,11.4,3.6,'cyan'),word(10,5,'+ water','cyan'),word(4.5,8.5,`${v} L, ${n} mmol/L`),word(15.4,8.5,`${v*factor} L, ? mmol/L`,'lime')],9.2));
        }),
      lesson('Split the water supply',
        'Read 2 H₂O → 2 H₂ + O₂ in moles. Every two moles of water split into two of hydrogen gas and one of oxygen gas. Assume complete conversion.',
        'Splitting 6 mol of water gives 6 mol of H₂ and 3 mol of O₂. In each group of six water molecules, six oxygen atoms form three pairs.',
        (int,s) => {
          const n=int(4,39);
          if (!s) return pic(ask(`The oxygen plant splits ${2*n} mol of water. How much O₂ forms?`,
            'Oxygen gas (mol)',n,`Every pair of water molecules supplies one O₂. ${2*n} ÷ 2 = ${n} mol.`),
            splitting('Two water molecules split into two of hydrogen gas and one of oxygen gas.',`${2*n} mol`,'? mol'));
          if (s===1) return pic(ask(`A lander needs ${n} mol of O₂. How much water must the splitter consume?`,
            'Water (mol)',2*n,`Use two moles of H₂O per mole of O₂. ${n} × 2 = ${2*n} mol.`),
            splitting('Read the arrow backwards. Two water molecules are needed for each O₂.','? mol',`${n} mol`));
          return pic(ask(`The splitter consumes ${36*n} g of water. Use 18 g/mol for water and 32 g/mol for O₂. What mass of O₂ reaches storage?`,
            'Oxygen gas (g)',32*n,`${36*n} ÷ 18 = ${2*n} mol of water. Half as many moles of O₂ form, so ${n} × 32 = ${32*n} g.`),
            splitting('The recipe counts molecules, not grams. Turn grams into moles first.',`${36*n} g`,'? g'));
        },'Complete reaction · 2 H₂O → 2 H₂ + O₂'),
      lesson('Find the first empty tank',
        'The fuel cell uses 2 H₂ + O₂ → 2 H₂O. Compare the water each gas could make alone with unlimited supply of the other. The smaller capacity sets the limit.',
        'With 10 mol of H₂ and 3 mol of O₂, the two limits are 10 and 6 mol of water. Oxygen runs out first, leaving 4 mol of H₂.',
        (int,s) => {
          const n=int(6,29), extra=int(1,13), oxygenFirst=int(0,1);
          if (!s) return pic(ask(`The cell uses ${2*n} mol of H₂ and has plenty of O₂. How much O₂ does it use?`,
            'Oxygen used (mol)',n,`One mole of O₂ reacts with two of H₂. ${2*n} ÷ 2 = ${n} mol of O₂.`),
            fuelling('Two H₂ molecules meet one O₂ molecule and make two of water.',`${2*n} mol`,'? mol'));
          if (s===1) {
            const h=2*n+(oxygenFirst?extra:0), o=n+(oxygenFirst?0:extra);
            return pic(ask(`The rover carries ${h} mol of H₂ and ${o} mol of O₂. How much water can its ideal fuel cell produce at most?`,
              'Water (mol)',2*n,`H₂ could yield ${h} mol and O₂ could yield ${2*o} mol. ${oxygenFirst?'Oxygen':'Hydrogen'} runs out at ${2*n} mol of water.`),
              fuelling('Every two H₂ use up one O₂. One of the gases may run out before the other.',`${h} mol`,`${o} mol`,'? mol'));
          }
          return pic(ask(`The backup cell starts with ${2*n+extra} mol of H₂ and ${n} mol of O₂. After it runs as far as possible, how much H₂ remains?`,
            'Hydrogen left (mol)',extra,`The oxygen uses 2 × ${n} = ${2*n} mol of H₂. The reserve is ${2*n+extra} − ${2*n} = ${extra} mol.`),
            spare('Each O₂ is drawn as wide as the two H₂ it needs. The green H₂ has no partner.',2*n+extra,n));
        },'Fuel cell reaction · 2 H₂ + O₂ → 2 H₂O'),
      lesson('Close the recovery loop',
        'Recovery percent compares what was actually collected with what was available. In a chain, apply each fraction to the amount entering that part.',
        'A trap saves 80% of 50 g, or 40 g. A filter saves 75% of those 40 g, so the tank gets 30 g.',
        (int,s) => {
          const n=int(3,28), p=int(9,19)*5, q=int(6,9)*10;
          if (!s) return pic(ask(`A filter receives ${20*n} g of water and returns ${p*n/5} g. What percentage reaches the tank?`,
            'Recovery (%)',p,`Collected ÷ available × 100 gives ${p*n/5} ÷ ${20*n} × 100 = ${p}%.`),
            sheet('The whole bar is the water that went in. The bright part is what came back.',[word(10,7.6,`in: ${20*n} g`,'muted'),share(4.6,p/100,'cyan'),word(6,3.4,`back: ${p*n/5} g`,'cyan'),word(6,1.6,'share of the whole: ?%','lime')]));
          if (s===1) return pic(ask(`The cell could produce ${20*n} g of water in theory. At ${p}% yield, what mass does the collector receive?`,
            'Water collected (g)',p*n/5,`${20*n} × ${p} ÷ 100 = ${p*n/5} g.`),
            sheet('The whole bar is the water possible in theory. The bright part is what is collected.',[word(10,7.6,`in theory: ${20*n} g`,'muted'),share(4.6,p/100,'cyan'),word(6,3.4,`${p}% of the bar`,'cyan'),word(6,1.6,'collected: ? g','lime')]));
          const first=2*n*p, final=first*q/100;
          return pic(ask(`Start with ${200*n} g of ice. The melter recovers ${p}% as water. The filter passes ${q}% of that water. What mass makes it through both?`,
            'Stored water (g)',final,`The melter delivers ${200*n} × ${p}/100 = ${first} g. The filter passes ${first} × ${q}/100 = ${final} g.`),
            sheet('Each step keeps a share of what the step before passed on.',[word(4,8.6,`ice: ${200*n} g`,'muted'),share(6.2,1,'muted'),share(3.6,p/100,'cyan'),word(1+9*p/100,4.5,`melter: ${p}%`),rect(1,1,1+18*p/100,2.8,'muted',.15),rect(1,1,1+18*p*q/10000,2.8,'lime',.55),word(1+9*p*q/10000,1.9,`${q}% of that`),word(17.8,1.9,'? g','lime')],9.4));
        })
    ]
  };

  routes.astro = {
    name:'Astronomy',
    brief:'Point the survey telescope beyond the launch pad. Each signal reveals a little more of a distant system.',
    goal:'Find a planet in the dip of a star’s light.',
    lessons:[
      lesson('Time the radio echo',
        'Radio waves travel at the speed of light. In this model they cross 300 thousand km each second. An echo covers the distance twice.',
        'A 4 s echo means 2 s each way. At 300 thousand km/s the target is 600 thousand km away.',
        (int,s) => {
          const n=int(5,66);
          if (!s) return pic(ask(`A signal from the survey ship takes ${n} s to reach home. How far did it travel in thousands of kilometres?`,
            'Distance (thousand km)',300*n,`Multiply one-way time by speed. ${n} × 300 = ${300*n} thousand km.`),
            sheet('The signal makes one trip, from the ship to home, at the speed of light.',[disc(2.5,5,1.2,'violet','ship'),disc(17.5,5,1.5,'cyan','home'),to(4,5,15.6,5,'amber'),word(10,6.4,`${n} s`,'amber'),span(2.5,2.6,17.5,2.6,'lime'),word(10,1.5,'? thousand km','lime')],8));
          if (s===1) return pic(ask(`The probe is ${300*n*1000} km away. How many seconds before it hears a one-way command?`,
            'Time (s)',n,`Distance divided by speed gives ${300*n*1000} ÷ 300000 = ${n} s.`),
            sheet('The command makes one trip, from home to the probe, at the speed of light.',[disc(2.5,5,1.5,'cyan','home'),disc(17.5,5,1.4,'violet','probe'),to(4.3,5,15.7,5,'amber'),word(10,6.4,'? s','lime'),span(2.5,2.6,17.5,2.6),word(10,1.5,`${300*n*1000} km`)],8));
          return pic(ask(`Radar returns from a moon ${n} s after transmission. Ignore motion during the pulse. How far away is the moon?`,
            'Distance (thousand km)',150*n,`The outbound trip took ${n} ÷ 2 = ${n/2} s. Multiply by 300 for ${150*n} thousand km.`),
            sheet('The pulse goes out to the moon and bounces back, so the time covers both trips.',[disc(2.5,5,1.5,'cyan','home'),disc(17.5,5,1.5,'muted','moon'),to(4.2,5.6,15.8,5.6,'amber'),to(15.8,4.4,4.2,4.4,'violet'),word(10,7,`${n} s out and back`,'amber'),span(2.5,2.4,17.5,2.4,'lime'),word(10,1.3,'? thousand km','lime')],8));
        },'Use a radio speed of 300,000 km/s.'),
      lesson('Measure a crater from orbit',
        'For small angles, 1 milliradian spans about 1 km per thousand km of distance. Multiply the angle in mrad by the distance in thousands of km.',
        'At 4 thousand km, a 3 mrad crater spans about 3 × 4 = 12 km.',
        (int,s) => {
          const d=int(5,35), a=int(2,13), b=int(1,7);
          if (!s) return pic(ask(`A crater spans ${a} mrad from ${d} thousand km. Estimate its width with the small-angle rule.`,
            'Crater width (km)',a*d,`Each milliradian covers ${d} km. Width ≈ ${a} × ${d} = ${a*d} km.`),
            sheet('The crater fills a thin wedge of view. The angle is drawn much wider than it is.',[{poly:[[2,4.6],[15,7.4],[15,1.8]],color:'cyan',fill:.15},{pt:[2,4.6],color:'violet'},seg(6,3.75,6,5.45,'cyan'),word(6.2,6.6,`${a} mrad`,'cyan'),seg(15,1.8,15,7.4,'amber',{width:5}),word(17.4,4.6,'? km','lime'),span(2,.5,15,.5),word(8.5,1.5,`${d} thousand km`)],8));
          if (s===1) return pic(ask(`A ridge ${a*d} km across is ${d} thousand km away. How many mrad wide should it appear in our model?`,
            'Angle (mrad)',a,`Width divided by range in thousands of km gives ${a*d} ÷ ${d} = ${a} mrad.`),
            sheet('The ridge fills a thin wedge of view. The angle is drawn much wider than it is.',[{poly:[[2,4.6],[15,7.4],[15,1.8]],color:'cyan',fill:.15},{pt:[2,4.6],color:'violet'},seg(6,3.75,6,5.45,'cyan'),word(6.2,6.6,'? mrad','lime'),seg(15,1.8,15,7.4,'amber',{width:5}),word(17.5,4.6,`${a*d} km`,'amber'),span(2,.5,15,.5),word(8.5,1.5,`${d} thousand km`)],8));
          return solid(ask(`A flat lava lake measures ${a} mrad by ${b} mrad from ${d} thousand km directly above it. Estimate the area assuming a rectangle.`,
            'Area (km²)',a*b*d*d,`The sides span ${a*d} km and ${b*d} km. Multiply them for ${a*b*d*d} km².`),
            {title:'Looking straight down at the lake',say:'Each angle spreads to one side. Not to scale.',view:look(3.1,[0,0,1.9]),part:'craterView',args:[a,b,d]});
        },'For small angles, 1 mrad spans 1 km at 1,000 km.'),
      lesson('Catch the starlight',
        'Light from a point source spreads over a sphere. Multiply distance by a factor and the received power per square metre divides by that factor squared.',
        'At three times the distance, 45 W/m² becomes 45 ÷ 9 = 5 W/m². A panel facing the star receives that much per square metre.',
        (int,s) => {
          const n=int(6,68), k=int(2,8), a=int(2,12), high=n*k*k;
          if (!s) return solid(ask(`The meter reads ${high} W/m². The probe moves to ${k} times its original distance from the star. What does it read now?`,
            'New reading (W/m²)',n,`Divide by the square of the distance factor. ${high} ÷ ${k*k} = ${n} W/m².`),
            {title:'The same light on a bigger sheet',say:'The same light must cover the whole big sheet.',view:look(4.2,[3.4,0,0],{yaw:-1}),part:'spreading',args:[k,`${high} W/m²`,'? W/m²']});
          if (s===1) return solid(ask(`A sail receives ${n} W/m². Its distance from the star is divided by ${k}. What is the new reading?`,
            'New reading (W/m²)',high,`Moving closer multiplies the reading by ${k}². ${n} × ${k*k} = ${high} W/m².`),
            {title:'The same light on a smaller sheet',say:'Closer in, the same light is packed together.',view:look(4.2,[3.4,0,0],{yaw:-1}),part:'spreading',args:[k,'? W/m²',`${n} W/m²`]});
          return solid(ask(`Light starts at ${high} W/m². At ${k} times the distance, how many watts strike a ${a} m² collector facing the star?`,
            'Incident power (W)',a*n,`The new reading is ${high} ÷ ${k}² = ${n} W/m². The whole collector receives ${n} × ${a} = ${a*n} W.`),
            {title:'Light spreads, then the collector catches some',say:'The green collector gets some light. Not to scale.',view:look(4.2,[3.4,0,0],{yaw:-1}),part:'spreading',args:[k,`${high} W/m²`,'',`${a} m²: ? W`]});
        }),
      lesson('Schedule a second orbit',
        'For light satellites in circular orbits around the same body, period squared scales as radius cubed. A radius factor of n² means a period factor of n³. Measure radius from the centre.',
        'An orbit with 4 times the radius has 2³ = 8 times the period. A 3 h orbit would become a 24 h orbit.',
        (int,s) => {
          const k=int(2,6), t=int(4,19), laps=int(2,7), outer=t*k**3;
          if (!s) return solid(ask(`A satellite circles in ${t} h. Another follows a circular orbit of ${k*k} times that radius. How long is one outer orbit?`,
            'Outer period (h)',outer,`√${k*k} = ${k}. The period factor is ${k}³ = ${k**3}. Multiply by ${t} for ${outer} h.`),
            {title:'Two circular orbits',say:'The outer orbit is longer and slower. Not to scale.',view:look(3.1,[0,0,0],{pitch:.55}),part:'orbits',args:[k*k,`${t} h`,'? h']});
          if (s===1) return solid(ask(`A moon takes ${outer} h per orbit. A scout circles the same planet at a radius divided by ${k*k}. Find the scout’s period.`,
            'Scout period (h)',t,`The radius shrank by ${k}², so divide the period by ${k}³. ${outer} ÷ ${k**3} = ${t} h.`),
            {title:'Two circular orbits',say:'The scout is on the small, fast orbit. Not to scale.',view:look(3.1,[0,0,0],{pitch:.55}),part:'orbits',args:[k*k,'? h',`${outer} h`]});
          return solid(ask(`A low satellite circles in ${t} h. A relay orbits at ${k*k} times that radius. How many hours should the recorder cover for ${laps} full relay orbits?`,
            'Recording time (h)',outer*laps,`One relay orbit lasts ${t} × ${k}³ = ${outer} h. For ${laps} orbits record ${outer*laps} h.`),
            {title:'Two circular orbits',say:'The relay is on the outer orbit. Not to scale.',view:look(3.1,[0,0,0],{pitch:.55}),part:'orbits',args:[k*k,`${t} h`,`${laps} orbits: ? h`]});
        },'Assume circular orbits around the same body.'),
      lesson('Use the parallax baseline',
        'From Earth, nearby stars appear to shift against distant ones. Annual parallax is half the full shift between opposite viewing extremes. Distance in parsecs is 1000 divided by parallax in milliarcseconds (mas).',
        'An 80 mas full shift gives 40 mas of parallax. The distance is 1000 ÷ 40 = 25 parsecs.',
        (int,s) => {
          const d=pick(int,[2,4,5,8,10,16,20,32,40,50,80,100,125,160,200,250,400,500]);
          const p=1000/d;
          if (!s) return pic(ask(`A guide star has annual parallax ${p} mas. Find its distance.`,
            'Distance (parsecs)',d,`Distance = 1000 ÷ ${p} = ${d} parsecs.`),
            parallax('Two views from Earth’s orbit. Parallax is the angle on one side of the middle line.',`${p} mas`,'? parsecs'));
          if (s===1) return pic(ask(`The catalogue puts a beacon star ${d} parsecs away. What annual parallax should the telescope measure?`,
            'Parallax (mas)',p,`Parallax = 1000 ÷ distance = 1000 ÷ ${d} = ${p} mas.`),
            parallax('Two views from Earth’s orbit. Parallax is the angle on one side of the middle line.','? mas',`${d} parsecs`));
          return pic(ask(`Images taken at opposite viewing extremes show a full shift of ${2*p} mas. How far away is the star?`,
            'Distance (parsecs)',d,`Half the full shift is ${p} mas. Distance = 1000 ÷ ${p} = ${d} parsecs.`),
            parallax('The full shift is the whole angle, on both sides of the middle line.',`${2*p} mas`,'? parsecs',true));
        },'1 arcsecond = 1,000 milliarcseconds (mas).'),
      lesson('Catch a planet in transit',
        'A dark planet crossing fully in front of a uniformly bright star blocks a fraction of light equal to the square of the radius ratio. A nearby star can dilute that dip.',
        'A planet with 30% of the star’s radius hides 0.30² = 0.09 of its light, a 9% dip. If an equally bright companion stays visible, the combined dip is 4.5%.',
        (int,s) => {
          const k=s===2?2*int(1,14):int(2,21), r=int(2,12), star=r*100, planet=r*k;
          if (!s) return pic(ask(`A planet’s radius is ${k}% of its star’s. During a full transit, what percentage of the star’s light disappears?`,
            'Light lost (%)',k*k/100,`Square the fraction and convert to percent. (${k}/100)² × 100 = ${k*k/100}%.`),
            sheet('The dark planet covers part of the star, so the light dips. Planet drawn to scale.',[disc(5,5.2,3.5,'amber','',.6),disc(4,4.6,.035*k,'#10232b','',1),word(6.8,.7,`planet radius: ${k}% of the star’s`),starlight(11,'?% lost')]));
          if (s===1) return pic(ask(`A star has radius ${star} thousand km. A transit blocks ${k*k/100}% of its light. What is the planet’s radius?`,
            'Radius (thousand km)',planet,`√(${k*k/100}/100) = ${k/100}. Multiply by ${star} to get ${planet} thousand km.`),
            sheet('The dark planet covers part of the star, so the light dips. Planet drawn to scale.',[disc(5,5.2,3.5,'amber','',.6),seg(5,5.2,8.5,5.2,'#10232b'),disc(4,4,.035*k,'#10232b','',1),word(6.8,.7,`star radius: ${star} thousand km`),starlight(11,`${k*k/100}% lost`),word(15.1,2,'planet radius: ?','lime')]));
          return pic(ask(`Two equally bright stars share one pixel. During a full transit across one star, the planet has ${k}% of that star’s radius. By what percentage does the combined light fall?`,
            'Combined dip (%)',k*k/200,`The planet blocks (${k}/100)² × 100 = ${k*k/100}% from one star. It supplies half the light, so the combined dip is ${k*k/200}%.`),
            sheet('One star is crossed, the other shines on. The detector sees both together.',[disc(2.7,5.2,2.3,'amber','',.6),disc(7.8,5.2,2.3,'amber','',.6),disc(2.2,4.8,.023*k,'#10232b','',1),word(6.8,1.4,`planet radius: ${k}% of one star’s`),starlight(11.2,'?% of both')]));
        },'Assume a dark planet fully in front of a uniformly bright star.')
    ]
  };

  routes.heat = {
    name:'Thermodynamics',
    brief:'The night side of the moon is freezing the lander. Trace heat from the battery to the engine.',
    goal:'Check whether the thermal engine can power a return flight.',
    lessons:[
      lesson('Wake the temperature gauge',
        'Kelvin starts at absolute zero. Add 273.15 to a Celsius reading to get kelvin. A rise of one degree Celsius is also a rise of one kelvin.',
        'A tank at 5 °C is at 278.15 K. Adding 3 K brings it to 281.15 K or 8 °C.',
        (int,s) => {
          const c=int(9,66), rise=int(4,29);
          if (!s) return pic(ask(`The instrument bay reads ${c} °C. Enter the same temperature in kelvin.`,
            'Temperature (K)',(27315+100*c)/100,`${c} + 273.15 = ${(27315+100*c)/100} K.`),
            ruler('The two scales have the same size of step. Only their zero points differ.',[[5,'0 °C','273.15 K'],[14,`${c} °C`,'? K']]));
          if (s===1) return pic(ask(`The coolant reads ${(27315+100*c)/100} K. What should the Celsius display show?`,
            'Temperature (°C)',c,`Subtract the offset. ${(27315+100*c)/100} − 273.15 = ${c} °C.`),
            ruler('The two scales have the same size of step. Only their zero points differ.',[[5,'0 °C','273.15 K'],[14,'? °C',`${(27315+100*c)/100} K`]]));
          return pic(ask(`A probe starts at ${c} °C. Sunlight warms it by ${rise} K. What final temperature does the kelvin gauge report?`,
            'Final temperature (K)',(27315+100*(c+rise))/100,`The probe reaches ${c+rise} °C. Add 273.15 to get ${(27315+100*(c+rise))/100} K.`),
            ruler('One step up is the same on both scales. The marks are not spaced to scale.',[[4.5,'0 °C','273.15 K'],[10,`${c} °C`,''],[16,'','? K']],[10,16,`+${rise} K`]));
        },'The freezing point of water is 0 °C or 273.15 K.'),
      lesson('Budget the heater energy',
        'Specific heat tells how much energy warms one kilogram by one kelvin. With no losses or change of phase, heat = mass × specific heat × temperature rise.',
        'A 2 kg panel with specific heat 900 J/(kg·K) warms by 3 K. It absorbs 2 × 900 × 3 = 5400 J.',
        (int,s) => {
          const m=int(3,15), c=pick(int,[400,500,800,900]), rise=int(4,24), start=int(8,35), q=m*c*rise;
          if (!s) return pic(ask(`The ${m} kg plate has specific heat ${c} J/(kg·K). How much heat raises it by ${rise} K?`,
            'Heat (J)',q,`The plate needs ${m*c} J per K. ${m*c} × ${rise} = ${q} J.`),
            heated('Heat flows into the plate and its temperature climbs.','? J',`${m} kg`,`${c} J/(kg·K)`,thermometer(15,6.4,`+${rise} K`,'red')));
          if (s===1) return pic(ask(`The ${m} kg shield absorbs ${q} J. Its specific heat is ${c} J/(kg·K). How much does its temperature rise?`,
            'Rise (K)',rise,`Divide heat by the energy per kelvin. ${q} ÷ (${m} × ${c}) = ${rise} K.`),
            heated('All the heat goes into the shield and its temperature climbs.',`${q} J`,`${m} kg`,`${c} J/(kg·K)`,thermometer(15,6.4,'+? K','lime')));
          return pic(ask(`The ${m} kg drill starts at ${start} °C. Its specific heat is ${c} J/(kg·K). What temperature follows a ${q} J heat pulse?`,
            'Final temperature (°C)',start+rise,`The rise is ${q} ÷ (${m} × ${c}) = ${rise} K. Add ${rise} to ${start} for ${start+rise} °C.`),
            heated('The heat pulse lifts the drill from its starting temperature to a new one.',`${q} J`,`${m} kg`,`${c} J/(kg·K)`,thermometer(15,6.8,'? °C','lime'),seg(14.4,4,15.6,4,'ink'),word(17.4,4,`${start} °C`)));
        }),
      lesson('Melt the frozen airlock',
        'At its melting point, ice absorbs energy to change phase while its temperature stays fixed. Use 334 joules per gram for melting. Budget any warming separately.',
        'Melting 5 g at the melting point takes 5 × 334 = 1670 J. If warming it first costs 80 J, the whole job takes 1750 J.',
        (int,s) => {
          const m=int(6,65), extra=int(2,9);
          if (!s) return pic(ask(`The ${m} g ice plug is already at its melting point. How much heat melts it completely?`,
            'Heat (J)',334*m,`Each gram takes 334 J. ${m} × 334 = ${334*m} J.`),
            melting('The heat turns ice into water. The temperature does not change while it melts.','? J',`${m} g ice`,`${m} g water`));
          if (s===1) return pic(ask(`A heater transfers ${334*m} J to a large block of ice at its melting point. How much ice melts?`,
            'Melted ice (g)',m,`Divide by the heat of fusion. ${334*m} ÷ 334 = ${m} g.`),
            melting('All the heat goes into melting. The temperature does not change while it melts.',`${334*m} J`,'ice','? g water'));
          return pic(ask(`Warming an ice seal to its melting point costs ${10*extra*m} J. Its mass is ${m} g. Find the total heat to warm and melt the seal.`,
            'Total heat (J)',m*(334+10*extra),`Melting takes ${m} × 334 = ${334*m} J. Add ${10*extra*m} J for warming to get ${m*(334+10*extra)} J.`),
            sheet('First the ice warms up. Then it melts while its temperature stays level.',[to(1.5,1.6,1.5,8.3,'muted'),to(1.5,1.6,19,1.6,'muted'),word(4.6,8.3,'temperature','muted'),word(17.8,.7,'heat','muted'),seg(2,2.4,6.5,6,'cyan',{width:4}),seg(6.5,6,17,6,'amber',{width:4}),seg(6.5,1.6,6.5,6,'muted',{dash:true}),word(4.1,.7,`${10*extra*m} J`,'cyan'),word(11.7,7,`${m} g melts`,'amber'),span(2,2.4,17,2.4,'lime'),word(12,3.4,'? J in all','lime')]));
        },'Use 334 J/g for the heat of fusion of ice.'),
      lesson('Predict the tank pressure',
        'In a sealed, rigid tank of ideal gas, absolute pressure divided by absolute temperature stays fixed. Compare temperatures in kelvin and use absolute pressure.',
        'A tank at 60 kPa and 150 K warms to 200 K. Its pressure becomes 60 × 200 ÷ 150 = 80 kPa.',
        (int,s) => {
          const t=int(20,32), change=int(4,14), p=int(3,15);
          if (!s) return pic(ask(`A rigid tank reads ${t*p} kPa at ${10*t} K. What pressure follows warming to ${10*(t+change)} K?`,
            'Pressure (kPa)',p*(t+change),`Scale pressure by the temperature ratio. ${t*p} × ${10*(t+change)} ÷ ${10*t} = ${p*(t+change)} kPa.`),
            sheet('The tank cannot stretch. Hotter gas moves faster and hits the walls harder.',[gas(1,1,`${10*t} K`,`${t*p} kPa`),to(8.3,5,11.7,5,'red'),word(10,6.2,'warm','red'),gas(12.6,1.6,`${10*(t+change)} K`,'? kPa')]));
          if (s===1) return pic(ask(`A rigid gas cell reads ${(t+change)*p} kPa at ${10*(t+change)} K. Cooling drops the pressure to ${t*p} kPa. Find the final temperature.`,
            'Temperature (K)',10*t,`${10*(t+change)} × ${t*p} ÷ ${(t+change)*p} = ${10*t} K.`),
            sheet('The tank is sealed and cannot stretch. Colder gas moves more slowly and pushes less.',[gas(1,1.6,`${10*(t+change)} K`,`${(t+change)*p} kPa`),to(8.3,5,11.7,5,'cyan'),word(10,6.2,'cool','cyan'),gas(12.6,1,'? K',`${t*p} kPa`)]));
          return pic(ask(`A sealed rigid tank starts at ${t*p} kPa and ${10*t} K. Its pressure limit is ${(t+change)*p} kPa. What temperature rise reaches that limit?`,
            'Permitted rise (K)',10*change,`The limit corresponds to ${10*t} × ${(t+change)*p} ÷ ${t*p} = ${10*(t+change)} K. Subtract ${10*t} for a rise of ${10*change} K.`),
            sheet('Warming makes the gas push harder until the tank reaches its limit.',[gas(1,1,`${10*t} K`,`${t*p} kPa`),to(8.3,5,11.7,5,'red'),word(10,6.2,'+? K','lime'),gas(12.6,1.6,'at the limit',`${(t+change)*p} kPa`)]));
        },'Assume a sealed tank of ideal gas. Pressures are absolute.'),
      lesson('Track a piston stroke',
        'Energy entering as heat or work increases internal energy. Heat leaving or work done by the gas reduces it. Ignore changes in the whole craft’s motion and height.',
        'A gas absorbs 80 J of heat and does 30 J of work. Internal energy rises by 80 − 30 = 50 J.',
        (int,s) => {
          const q=int(10,60)*10, w=int(2,9)*10, u=int(8,30)*100;
          if (!s) return solid(ask(`During a test stroke the gas absorbs ${q} J of heat and does ${w} J of work. How much internal energy does it gain?`,
            'Energy gained (J)',q-w,`Heat enters and work leaves. ${q} − ${w} = ${q-w} J.`),
            {title:'Heat in, work out',say:'Heat comes in. The gas pushes the piston up.',view:look(2.7,[-.6,0,1.5]),part:'piston',args:[[`${q} J heat`,1],[`${w} J work`,-1],'gains ? J']});
          if (s===1) return solid(ask(`A piston compresses gas, adding ${q} J of work. Its internal energy rises by ${q-w} J. How much heat escaped?`,
            'Heat lost (J)',w,`Compression adds ${q} J. Only ${q-w} J stays in the gas. The remaining ${w} J escaped as heat.`),
            {title:'Work in, heat out',say:'The piston is pushed down. Some heat leaks out.',view:look(2.7,[-.6,0,1.5]),part:'piston',args:[['? J heat',-1],[`${q} J work`,1],`gains ${q-w} J`]});
          return solid(ask(`The gas begins with ${u} J of internal energy and ends with ${u+q} J. It did ${w} J of work. How much heat did it absorb?`,
            'Heat absorbed (J)',q+w,`The gas gained ${q} J internally and delivered ${w} J as work. The heat input was ${q+w} J.`),
            {title:'Heat in, work out',say:'Some heat stays in the gas, some leaves as work.',view:look(2.7,[-.6,0,1.5]),part:'piston',args:[['? J heat',1],[`${w} J work`,-1],`${u} → ${u+q} J`]});
        }),
      lesson('Test the engine ceiling',
        'Efficiency is net work divided by heat input. A cyclic engine between two fixed temperatures cannot exceed the Carnot fraction 1 − cold/hot. Both temperatures must be in kelvin.',
        'Between 550 K and 275 K the ceiling is 1 − 275/550 = 0.5. From 80 kJ of heat, even a reversible engine delivers only 40 kJ.',
        (int,s) => {
          const k=int(2,13), percent=int(2,15)*5, hot=k*100, cold=k*(100-percent), q=int(5,38)*20;
          if (!s) return pic(ask(`A test engine takes in ${q} kJ of heat per cycle and delivers ${q*percent/100} kJ of net work. Find its efficiency.`,
            'Efficiency (%)',percent,`Divide work by heat input. ${q*percent/100} ÷ ${q} × 100 = ${percent}%.`),
            engine('Heat goes into the engine. Part of it comes out as work and the rest is wasted heat.','hot side',`${q} kJ`,`${q*percent/100} kJ work`,'cold side','efficiency: ?%'));
          if (s===1) return pic(ask(`An engine operates between ${hot} K and ${cold} K. What is its maximum theoretical efficiency?`,
            'Efficiency limit (%)',percent,`(1 − ${cold}/${hot}) × 100 = ${percent}%.`),
            engine('Heat runs from the hot side to the cold side. The engine turns part of it into work.',`hot ${hot} K`,'','work',`cold ${cold} K`,'best efficiency: ?%'));
          return pic(ask(`The lander has a ${hot} K heat source and a ${cold} K sink. Given ${q} kJ of heat per cycle, what is the largest possible net work output?`,
            'Maximum work (kJ)',q*percent/100,`The Carnot limit is 1 − ${cold}/${hot} = ${percent}%. At most ${q} × ${percent}/100 = ${q*percent/100} kJ reaches the drive.`),
            engine('Heat runs from the hot side to the cold side. The engine turns part of it into work.',`hot ${hot} K`,`${q} kJ`,'? kJ at most',`cold ${cold} K`));
        })
    ]
  };

  routes.fluid = {
    name:'Fluid mechanics',
    brief:'The seafloor station has gone quiet. Build a submersible and follow its coolant all the way to the pump.',
    goal:'Recover the station by restoring coolant flow through a rising pipe.',
    lessons:[
      lesson('Identify an ocean sample',
        'Density is mass divided by volume. With grams and millilitres you get g/mL. Subtract the container mass before weighing the fluid.',
        'A 20 g vial has mass 80 g when filled with 50 mL. The fluid’s density is (80 − 20) ÷ 50 = 1.2 g/mL.',
        (int,s) => {
          const d=int(6,19), v=int(6,38)*10, empty=int(12,60), mass=d*v/10;
          if (!s) return pic(ask(`The ${v} mL sample has mass ${mass} g. What is its density?`,
            'Density (g/mL)',d/10,`${mass} g ÷ ${v} mL = ${d/10} g/mL.`),
            sheet('The sample is on the scale. Density is the mass packed into each millilitre.',[scale(6,`${mass} g`,`${v} mL`),word(14.5,5,'each mL: ? g','lime')]));
          if (s===1) return pic(ask(`The drone needs ${v} mL of fluid with density ${d/10} g/mL. What mass will that add?`,
            'Mass (g)',mass,`Multiply density by volume. ${d/10} × ${v} = ${mass} g.`),
            sheet('Each millilitre adds the same mass to the scale.',[scale(6,'? g',`${v} mL`),word(14.5,5,`${d/10} g/mL`,'amber')]));
          return pic(ask(`A vial has mass ${empty} g empty and ${empty+mass} g with ${v} mL of ocean fluid. Calculate the fluid density.`,
            'Density (g/mL)',d/10,`The fluid mass is ${empty+mass} − ${empty} = ${mass} g. Divide by ${v} for ${d/10} g/mL.`),
            sheet('The same vial on the scale, full and then empty. Only the fluid makes the difference.',[scale(5,`${empty+mass} g`,`${v} mL`),scale(15,`${empty} g`,'empty',false),word(10,8.2,'fluid: ? g/mL','lime')]));
        }),
      lesson('Brace the hatch',
        'Uniform pressure creates force across a surface. Multiply the pressure difference in kPa by the area in m² to get the net force in kN.',
        'A 1 m² hatch has 140 kPa outside and 100 kPa inside. The inward force is (140 − 100) × 1 = 40 kN.',
        (int,s) => {
          const area=int(3,15)/2, pressure=int(4,41)*2, cabin=int(8,12)*10;
          if (!s) return solid(ask(`The pressure difference across the ${area} m² door is ${pressure} kPa. How much net force presses on it?`,
            'Force (kN)',pressure*area,`${pressure} kPa × ${area} m² = ${pressure*area} kN.`),
            {title:'Pressure on the door',say:'The pressure presses on every part of the door.',view:look(2.7,[-.3,0,.1]),part:'hatch',args:[area,`${pressure} kPa`,'? kN']});
          if (s===1) return solid(ask(`A uniform load of ${pressure*area} kN pushes on the ${area} m² window. What pressure difference produced it?`,
            'Pressure difference (kPa)',pressure,`Force divided by area gives ${pressure*area} ÷ ${area} = ${pressure} kPa.`),
            {title:'Pressure on the window',say:'The pressure presses on every part of the window.',view:look(2.7,[-.3,0,.1]),part:'hatch',args:[area,'? kPa',`${pressure*area} kN`]});
          return solid(ask(`The outer hatch reads ${cabin+pressure} kPa outside and ${cabin} kPa inside. Its area is ${area} m². Find the net inward force.`,
            'Inward force (kN)',pressure*area,`The difference is ${pressure} kPa. Multiply by ${area} m² for ${pressure*area} kN.`),
            {title:'Pressure on both sides',say:'Both sides push. The outside pushes harder.',view:look(2.9,[0,0,.1]),part:'hatch',args:[area,`out ${cabin+pressure} kPa`,'? kN',[cabin/(cabin+pressure),`in ${cabin} kPa`]]});
        }),
      lesson('Descend through the ice shaft',
        'Pressure gain in a still fluid equals density × gravity × depth. Use fresh water at 1000 kg/m³ and gravity of 10 m/s², so each metre adds 10 kPa.',
        'At 6 m below a 90 kPa surface, the water adds 60 kPa. The absolute pressure is 150 kPa.',
        (int,s) => {
          const d=int(7,72), surface=int(7,12)*10, start=int(2,6);
          if (!s) return pic(ask(`A drone sinks ${d} m below the surface. How much pressure does the water add?`,
            'Pressure gain (kPa)',10*d,`The gain is ${d} × 10 = ${10*d} kPa.`),
            depth('The deeper the drone goes, the more water presses down on it.','surface',[[8,2,`${d} m`,'+? kPa']]));
          if (s===1) return pic(ask(`Surface pressure is ${surface} kPa. Find the absolute pressure ${d} m below the surface.`,
            'Absolute pressure (kPa)',surface+10*d,`Add ${10*d} kPa from the water to ${surface} kPa for ${surface+10*d} kPa.`),
            depth('The air presses on the surface, and the water adds more on top of that.',`surface: ${surface} kPa`,[[8,2,`${d} m`,'? kPa']]));
          return pic(ask(`A probe at ${start} m reads ${surface+10*start} kPa. It descends until it reads ${surface+10*d} kPa. What is its final depth?`,
            'Depth (m)',d,`The rise is ${10*(d-start)} kPa, equivalent to ${d-start} m. Add ${start} m for a final depth of ${d} m.`),
            depth('Same water, two depths. The deeper place reads higher. Not to scale.','surface',[[4,5,`${start} m`,`${surface+10*start} kPa`],[13.4,1.6,'? m',`${surface+10*d} kPa`]]));
        },'Use fresh water at 1,000 kg/m³ and g = 10 m/s².'),
      lesson('Balance the dive tanks',
        'Buoyancy equals the weight of displaced fluid. Each litre of this water has mass 1 kg. Use gravity of 10 N/kg. Neutral buoyancy means equal upward and downward forces.',
        'A submerged 7 L pod displaces water weighing 70 N. If the pod weighs 50 N, add 2 kg inside it to balance the extra 20 N.',
        (int,s) => {
          const litres=int(30,140), ballast=int(3,27);
          if (!s) return solid(ask(`A submerged drone displaces ${litres} L of water. Find the upward buoyant force.`,
            'Buoyancy (N)',litres*10,`The displaced water has mass ${litres} kg. Its weight is ${litres*10} N.`),
            {title:'A drone held under water',say:'The water it pushes aside pushes back up.',view:look(2.7,[0,0,-1.1]),part:'dive',args:[-1.2,1.5,0,[[[.3,-.65,.5],'? N up','lime'],[[1.2,-.6,-1.7],`moves ${litres} L`,'cyan']]]});
          if (s===1) return solid(ask(`A floating beacon weighs ${litres*10} N. With no other vertical forces, how much water must it displace?`,
            'Volume displaced (L)',litres,`Balance the weight with buoyancy. ${litres*10} ÷ 10 = ${litres} L.`),
            {title:'A floating beacon',say:'It floats, so the push up equals its weight.',view:look(2.7,[0,0,-1]),part:'dive',args:[.35,.9,.9,[[[.3,-.65,-1.5],`${litres*10} N down`,'pink'],[[1.2,-.6,-.35],'? L under','lime']]]});
          return solid(ask(`The submerged pod displaces ${litres} L and has mass ${litres-ballast} kg. How much ballast must go inside for neutral buoyancy at fixed volume?`,
            'Added ballast (kg)',ballast,`It displaces ${litres} kg of water, so the target mass is ${litres} kg. Add ${litres} − ${litres-ballast} = ${ballast} kg.`),
            {title:'A pod held under water',say:'Too light: the push up beats its weight.',view:look(2.7,[0,0,-1.1]),part:'dive',args:[-.9,1.2,.5,[[[1.2,-.6,-1.2],`moves ${litres} L`,'cyan'],[[.3,-.65,-2.3],`pod: ${litres-ballast} kg`,'pink'],[[-3,-.6,-1.4],'add ? kg','lime']]]});
        },'Use water at 1 kg/L and g = 10 N/kg.'),
      lesson('Follow a narrowing pipe',
        'For a steady incompressible stream with no leaks, cross-section area × mean speed stays constant. Using cm² and cm/s gives cm³/s. Each cubic centimetre is one millilitre.',
        'Flow through 8 cm² at 6 cm/s is 48 mL/s. In a 4 cm² outlet the same stream moves at 48 ÷ 4 = 12 cm/s.',
        (int,s) => {
          const a=int(3,18), k=int(2,7), speed=int(7,42), time=int(3,14);
          if (!s) return solid(ask(`Coolant moves through the ${a} cm² inlet at ${speed} cm/s. What volume flows each second?`,
            'Flow rate (mL/s)',a*speed,`Area × speed gives ${a} × ${speed} = ${a*speed} cm³/s, or ${a*speed} mL/s.`),
            {title:'Coolant in the inlet',say:'Area times speed is what passes each second.',view:look(2.8),part:'pipe',args:[.9,.9,1.8,0,[[[-3.2,0,1.3],`${a} cm²`,'text'],[[-2.7,0,-1.2],`${speed} cm/s`,'cyan'],[[.8,0,0],'? mL/s','lime']]]});
          if (s===1) return solid(ask(`The ${k*a} cm² pipe carries water at ${speed} cm/s. It narrows to ${a} cm². How fast does water leave?`,
            'Outlet speed (cm/s)',k*speed,`Flow is ${k*a*speed} mL/s. Divide by the outlet area ${a} for ${k*speed} cm/s.`),
            {title:'A narrowing pipe',say:'The same water squeezes through the narrow end.',view:look(2.8),part:'pipe',args:[.5*Math.sqrt(k),.5,2.1/k+.15,2.1,[[[-3.2,0,.5*Math.sqrt(k)+.3],`${k*a} cm²`,'text'],[[1.6,0,.85],`${a} cm²`,'text'],[[-3,0,-.5*Math.sqrt(k)-.3],`${speed} cm/s`,'cyan'],[[1.4,0,-.85],'? cm/s','lime']]]});
          return solid(ask(`A collector receives ${a*speed*time} mL in ${time} s through the ${a} cm² outlet. Find the mean outlet speed.`,
            'Outlet speed (cm/s)',speed,`The flow is ${a*speed*time} ÷ ${time} = ${a*speed} mL/s. Divide by ${a} to get ${speed} cm/s.`),
            {title:'Filling the collector',say:'What lands in the bin came through the outlet.',view:look(3.4,[1,0,-.7]),part:'pipe',args:[.7,.7,2.2,0,[[[-.2,0,1.05],`${a} cm² outlet`,'text'],[[.2,0,0],'? cm/s','lime'],[[-1.6,0,-1.8],`${a*speed*time} mL in ${time} s`,'cyan']],true]});
        },'Assume steady flow with no leaks. 1 cm³ = 1 mL.'),
      lesson('Recover pressure uphill',
        'Along one ideal water streamline, static pressure plus speed²/2 plus 10 × height stays constant in kPa. Use m/s and metres, water density 1000 kg/m³, gravity 10 m/s², no losses and no pump between readings.',
        'At 1 m/s the speed term is 0.5 kPa. Climbing 1 m at the same speed costs 10 kPa, so static pressure falls from 150 to 140 kPa.',
        (int,s) => {
          const a=int(1,7), b=a+int(1,6), h=int(2,9), p=int(26,47)*10, delta=(b*b-a*a)/2;
          if (!s) return ask(`Water moves at ${b} m/s. Find the speed contribution to the pressure budget.`,
            'Speed term (kPa)',b*b/2,`Half the square of the speed gives ${b}² ÷ 2 = ${b*b/2} kPa.`);
          if (s===1) return pic(ask(`A level line widens. Water slows from ${b} to ${a} m/s. How much static pressure does it regain?`,
            'Pressure rise (kPa)',delta,`The speed term drops by (${b}² − ${a}²)/2 = ${delta} kPa. Static pressure rises by that amount.`),
            sheet('Where the water slows, its pressure rises and lifts the water in the tube.',[{poly:[[0,2.6],[8,2.6],[11,1.4],[20,1.4],[20,5],[11,5],[8,3.8],[0,3.8]],color:'cyan',fill:.25},rect(3.6,3.8,4.4,5.4,'cyan',.5),seg(3.6,3.8,3.6,8.6,'ink'),seg(4.4,3.8,4.4,8.6,'ink'),rect(15.1,5,15.9,7.6,'cyan',.5),seg(15.1,5,15.1,8.6,'ink'),seg(15.9,5,15.9,8.6,'ink'),seg(4.4,5.4,13.8,5.4,'muted',{dash:true}),to(13.8,5.4,13.8,7.6,'lime'),word(11.4,6.8,'+? kPa','lime'),to(1,3.2,7,3.2,'amber'),to(12,3.6,12+6*a/b,3.6,'amber'),word(4,1.6,`${b} m/s`,'amber'),word(15.5,2.3,`${a} m/s`,'amber')]));
          return pic(ask(`At the inlet the pressure is ${p} kPa and speed is ${a} m/s. The pipe rises ${h} m and speed reaches ${b} m/s. Find the outlet pressure.`,
            'Outlet pressure (kPa)',p-delta-h*10,`The faster stream costs ${delta} kPa and the climb costs ${10*h} kPa. ${p} − ${delta} − ${10*h} = ${p-delta-h*10} kPa.`),
            sheet('The water climbs and speeds up. Both of these use up pressure.',[{poly:[[0,.8],[6,.8],[13.4,6.3],[20,6.3],[20,7.5],[12.6,7.5],[6,2.8],[0,2.8]],color:'cyan',fill:.25},to(.8,1.8,.8+3.6*a/b,1.8,'amber'),to(14.4,6.9,18,6.9,'amber'),word(3,5.1,`${p} kPa`),word(3,3.9,`${a} m/s`,'amber'),word(16.4,8.5,`${b} m/s`,'amber'),word(16.4,5.3,'? kPa','lime'),seg(6,1.8,13,1.8,'muted',{dash:true}),span(12.4,1.9,12.4,6,'violet'),word(14,3.4,`${h} m`,'violet')],9.2));
        },'Water at 1,000 kg/m³, g = 10 m/s². Ignore pumps and losses.')
    ]
  };

  routes.photons = {
    name:'Light & photons',
    brief:'A remote observatory has lost the ship’s optical signal. Rebuild the light link, from a single wave to a photon counter.',
    goal:'Predict how the two paths in a light sensor interfere.',
    lessons:[
      lesson('Lock onto a frequency',
        'Frequency counts wave cycles per second. One terahertz (THz) is one cycle per picosecond (ps). Multiply frequency in THz by time in ps to count cycles.',
        'A 200 THz wave completes 200 × 3 = 600 cycles in 3 ps.',
        (int,s) => {
          const f=int(11,38)*20, t=int(4,22), lost=int(1,3);
          if (!s) return pic(ask(`The beacon sends a ${f} THz wave for ${t} ps. How many cycles fit in the pulse?`,
            'Cycles',f*t,`Each picosecond contains ${f} cycles. ${f} × ${t} = ${f*t}.`),
            sheet('A stretch of the wave. The real pulse holds many more cycles than are drawn here.',[{fn:ripple,from:2,to:18,color:'amber'},word(10,7.2,`${f} THz`,'amber'),span(2,2.2,18,2.2),word(10,1.2,`${t} ps, ? cycles`,'lime')],8));
          if (s===1) return pic(ask(`A sensor counts ${f*t} cycles in ${t} ps. What frequency did it pick up?`,
            'Frequency (THz)',f,`${f*t} cycles ÷ ${t} ps = ${f} THz.`),
            sheet('A stretch of the wave. The real pulse holds many more cycles than are drawn here.',[{fn:ripple,from:2,to:18,color:'amber'},word(10,7.2,`${f*t} cycles`,'amber'),span(2,2.2,18,2.2),word(10,1.2,`${t} ps, ? THz`,'lime')],8));
          return pic(ask(`A pulse contains ${f*t} cycles at ${f} THz. A shutter blocks its first ${lost} ps. How long is the visible part?`,
            'Visible time (ps)',t-lost,`Full duration = ${f*t} ÷ ${f} = ${t} ps. The shutter leaves ${t} − ${lost} = ${t-lost} ps.`),
            sheet('The shutter hides the start of the pulse. The rest gets through. Not to scale.',[{fn:ripple,from:2,to:18,color:'amber'},rect(2,2.6,6,6.6,'red',.45),word(3.8,1.3,`${lost} ps blocked`,'red'),span(6,2.2,18,2.2,'lime'),word(13,1.2,'visible: ? ps','lime'),word(10,7.4,`${f*t} cycles at ${f} THz`,'amber')],8));
        },'1 THz = 1 cycle per picosecond.'),
      lesson('Match a wavelength',
        'Wave speed equals frequency times wavelength. Model light in vacuum at 300000 nm per picosecond. Divide by THz to get nanometres. A slower medium shortens the wave at the same frequency.',
        'A 500 THz beam has wavelength 300000 ÷ 500 = 600 nm. If its speed halves inside a material, its wavelength becomes 300 nm.',
        (int,s) => {
          const f=pick(int,[120,125,150,160,200,240,250,300,375,400,480,600,625,750,800,1000,1200]);
          const w=300000/f;
          if (!s) return pic(ask(`The vacuum transmitter runs at ${f} THz. What wavelength should the optical bench report?`,
            'Wavelength (nm)',w,`Divide speed by frequency. 300000 ÷ ${f} = ${w} nm.`),
            sheet('One wavelength is the distance from one crest to the next.',[{fn:swell,from:1,to:19,color:'amber'},span(6.25,7,11.25,7,'lime'),word(8.75,8.1,'? nm','lime'),word(10,1.4,`${f} THz in vacuum`)]));
          if (s===1) return pic(ask(`A spectral line has vacuum wavelength ${w} nm. Find the matching frequency.`,
            'Frequency (THz)',f,`300000 nm/ps ÷ ${w} nm = ${f} THz.`),
            sheet('One wavelength is the distance from one crest to the next.',[{fn:swell,from:1,to:19,color:'amber'},span(6.25,7,11.25,7,'cyan'),word(8.75,8.1,`${w} nm`,'cyan'),word(10,1.4,'? THz','lime')]));
          const speed=pick(int,[150000,225000]);
          return pic(ask(`The ${f} THz wave enters a crystal where its speed is ${speed} nm/ps. How much shorter is its wavelength than in vacuum?`,
            'Shortening (nm)',w-speed/f,`Vacuum wavelength is ${w} nm. Inside, ${speed} ÷ ${f} = ${speed/f} nm. The difference is ${w-speed/f} nm.`),
            sheet('The wave slows in the shaded crystal, so its crests are closer together.',[rect(10,.4,19.6,8.6,'cyan',.16),{fn:swell,from:1,to:10,color:'amber'},{fn:speed===150000?half:most,from:10,to:19,color:'lime'},word(5,7.7,`vacuum, ${f} THz`,'amber'),word(14.8,7.7,`${speed} nm/ps`,'cyan'),word(14.8,1.5,'shorter by ? nm','lime')]));
        },'Use a vacuum light speed of 300,000 nm/ps.'),
      lesson('Measure a photon’s energy',
        'Each photon carries energy proportional to frequency. In this model, multiply THz by 4.14 to get millielectronvolts (meV). Doubling frequency doubles the energy of one photon.',
        'A 100 THz photon carries 4.14 × 100 = 414 meV. At 200 THz each photon carries 828 meV.',
        (int,s) => {
          const n=int(5,26), jump=int(1,9), f=50*n, energy=207*n;
          if (!s) return pic(ask(`A laser emits at ${f} THz. How much energy does one photon carry in our model?`,
            'Photon energy (meV)',energy,`4.14 × ${f} = ${energy} meV.`),
            sheet('The laser sends out photons. The frequency sets the energy of each one.',[rect(.6,3.2,6,6,'violet',.35),word(3.3,4.6,'laser'),{fn:ripple,from:6.4,to:13,color:'amber'},to(13,4.6,15,4.6,'amber'),word(10,7.2,`${f} THz`,'amber'),word(11,1.7,'one photon: ? meV','lime')],8));
          if (s===1) return pic(ask(`A single photon deposits ${energy} meV in the detector. Assuming full absorption, find its frequency.`,
            'Frequency (THz)',f,`Divide by the model constant. ${energy} ÷ 4.14 = ${f} THz.`),
            sheet('One photon gives all its energy to the detector.',[{fn:ripple,from:3,to:9,color:'amber'},to(9,4.6,12.4,4.6,'amber'),rect(12.8,3,19.2,6.2,'violet',.35),word(16,5.3,'detector'),word(16,4,`${energy} meV`),word(6.4,7.2,'? THz','lime')],8));
          return pic(ask(`A laser changes from ${f} THz to ${f+50*jump} THz. What is the increase in energy per photon?`,
            'Energy gain (meV)',207*jump,`The frequency rises by ${50*jump} THz. The energy rises by 4.14 × ${50*jump} = ${207*jump} meV.`),
            sheet('Each bar is the energy of one photon. A higher frequency means more energy.',[seg(1,1.6,19,1.6,'muted'),rect(3,1.6,6.6,1.6+6*n/(n+jump),'cyan',.4),rect(9,1.6,12.6,7.6,'violet',.4),seg(6.6,1.6+6*n/(n+jump),15,1.6+6*n/(n+jump),'muted',{dash:true}),seg(12.6,7.6,15,7.6,'muted',{dash:true}),word(4.8,.7,`${f} THz`,'cyan'),word(10.8,.7,`${f+50*jump} THz`,'violet'),span(14.4,1.6+6*n/(n+jump),14.4,7.6,'lime'),word(17.2,1.6+6*(n+jump/2)/(n+jump),'+? meV','lime')]));
        },'Use Planck’s constant h = 4.14 meV·ps and 1 THz = 1/ps.'),
      lesson('Count a packet of light',
        'Total energy is the photon count times the energy per photon. An ideal filter can pass fewer photons of the same colour without changing the energy of each survivor.',
        'A packet of 20 photons at 3 eV carries 60 eV. If half pass a filter, the remaining 10 carry 30 eV.',
        (int,s) => {
          const n=4*int(8,39), e=int(2,9), kept=int(1,3);
          if (!s) return pic(ask(`The receiver absorbs ${n} photons, each carrying ${e} eV. Find their combined energy.`,
            'Total energy (eV)',n*e,`${n} photons × ${e} eV each = ${n*e} eV.`),
            {type:'dots',cols:26,groups:[[n,'amber',`${n} photons, ${e} eV in each`]],say:'Every dot is one photon, and each one brings the same energy.'});
          if (s===1) return pic(ask(`The counter captures ${n*e} eV from identical ${e} eV photons. How many photons arrived?`,
            'Photons',n,`Total energy ÷ energy per photon = ${n*e} ÷ ${e} = ${n}.`),
            sheet('Identical photons arrive one after another. The counter adds up their energy.',[[2,4.6,7.2].map(x=>disc(x,4.6,.9,'amber',`${e}`)),to(8.6,4.6,11.6,4.6,'amber'),rect(12,3,19.4,6.2,'violet',.35),word(15.7,4.6,`${n*e} eV`),word(4.6,6.8,`${e} eV each`,'amber'),word(4.6,2.1,'photons: ?','lime')],8));
          return pic(ask(`A packet contains ${n} photons at ${e} eV each. Exactly ${25*kept}% pass the filter unchanged. How much energy reaches the detector?`,
            'Energy received (eV)',n*e*kept/4,`The filter passes ${n} × ${25*kept}/100 = ${n*kept/4} photons. They carry ${n*e*kept/4} eV.`),
            sheet('The whole bar is every photon. The bright part gets through unchanged.',[word(10,7.2,`${n} photons, ${e} eV each`,'muted'),share(4.2,kept/4,'amber'),word(5,2.9,`${25*kept}% pass`,'amber'),word(15,2.9,'energy: ? eV','lime')],8));
        }),
      lesson('Free a detector electron',
        'In the single-photon photoelectric model, a photon must pay the material’s work function to free an electron. The remaining energy is the maximum kinetic energy. Below threshold there is no emission.',
        'An 11 eV photon hitting a metal with a 4 eV work function can release an electron with at most 11 − 4 = 7 eV of kinetic energy.',
        (int,s) => {
          const w=int(23,57), k=int(3,36), e=(w+k)/10;
          if (!s) return pic(ask(`A photon carries ${e} eV. A sensor coating has work function ${w/10} eV. Find the fastest emitted electron’s kinetic energy.`,
            'Maximum kinetic energy (eV)',k/10,`Subtract the release cost. ${e} − ${w/10} = ${k/10} eV.`),
            cost('The photon pays the release cost first. What is left becomes the electron’s motion.',w+k,w,k,`${e} eV photon`,`${w/10} eV`,'motion: ? eV'));
          if (s===1) return pic(ask(`Light of ${e} eV per photon produces electrons with maximum kinetic energy ${k/10} eV. Find the coating’s work function.`,
            'Work function (eV)',w/10,`Each photon provides ${e} eV. The release cost is ${e} − ${k/10} = ${w/10} eV.`),
            cost('The photon pays the release cost first. What is left becomes the electron’s motion.',w+k,w,k,`${e} eV photon`,'? eV',`motion: ${k/10} eV`));
          const first=int(1,12);
          return pic(ask(`Photons in a test beam have energy ${(w-first)/10} eV each. The work function is ${w/10} eV. How much extra energy per photon is needed for a maximum kinetic energy of ${k/10} eV?`,
            'Extra energy (eV)',(k+first)/10,`The target photon needs ${w/10} + ${k/10} = ${e} eV. Add ${(k+first)/10} eV to the test energy.`),
            cost('The test photon stops short of the release cost. It must reach the top of the bar.',w+k,w,k,`test: ${(w-first)/10} eV`,`${w/10} eV`,`motion: ${k/10} eV`,w-first));
        }),
      lesson('Combine two light paths',
        'For coherent paths to the same detector with no record of the path, add the amplitudes and square the magnitude for the click probability. Aligned amplitudes add. Opposite ones subtract.',
        'An amplitude of 0.15 and an opposite amplitude of 0.05 leave 0.1. Squaring gives 0.01, a 1% click chance. For 200 identical trials expect 2 clicks on average.',
        (int,s) => {
          const a=int(2,8), b=int(1,10-a), n=int(3,24);
          if (!s) return pic(ask(`Two aligned paths contribute amplitudes ${a/10} and ${b/10} to a sensor. What is their combined amplitude?`,
            'Combined amplitude',(a+b)/10,`Aligned contributions add. ${a/10} + ${b/10} = ${(a+b)/10}.`),
            sheet('Both arrows point the same way, so they join end to end.',[to(1.5,5.4,1.5+1.7*a,5.4,'cyan',4),to(1.5+1.7*a,5.4,1.5+1.7*(a+b),5.4,'amber',4),word(1.5+.85*a,6.6,`${a/10}`,'cyan'),word(1.5+1.7*(a+b/2),6.6,`${b/10}`,'amber'),span(1.5,3.4,1.5+1.7*(a+b),3.4,'lime'),word(1.5+.85*(a+b),2.2,'?','lime')],8));
          if (s===1) return pic(ask(`The paths now point in opposite directions with magnitudes ${a/10} and ${b/10}. What is the click probability as a percent?`,
            'Click chance (%)',(a-b)**2,`Subtract and take the magnitude, ${Math.abs(a-b)/10}. Squaring and multiplying by 100 gives ${(a-b)**2}%.`),
            sheet('The second arrow points back against the first, so the two partly cancel.',[to(9,6,9+1.05*a,6,'cyan',4),to(9+1.05*a,4.2,9+1.05*(a-b),4.2,'amber',4),word(9+.52*a,7.2,`${a/10}`,'cyan'),word(9+1.05*(a-b/2),3,`${b/10}`,'amber'),seg(9,2.2,9,6.8,'muted',{dash:true}),word(10,1.1,'square what is left: ?%','lime')],8));
          return pic(ask(`Aligned paths contribute amplitudes ${a/10} and ${b/10}. Over ${100*n} identical trials, how many detector clicks are expected?`,
            'Expected clicks',n*(a+b)**2,`The combined amplitude is ${(a+b)/10}. Its square gives ${(a+b)**2}%. Expect ${100*n} × ${(a+b)**2}/100 = ${n*(a+b)**2} clicks.`),
            sheet('The arrows join. Square the total to get the chance of a click.',[to(1.5,5.4,1.5+1.7*a,5.4,'cyan',4),to(1.5+1.7*a,5.4,1.5+1.7*(a+b),5.4,'amber',4),word(1.5+.85*a,6.6,`${a/10}`,'cyan'),word(1.5+1.7*(a+b/2),6.6,`${b/10}`,'amber'),word(10,3.4,`${100*n} trials`),word(10,1.6,'clicks: ?','lime')],8));
        })
    ]
  };

  routes.qubits = {
    name:'Qubits',
    brief:'The orbital lab has shipped a quantum processor in pieces. Check each gate before connecting the two sensor stations.',
    goal:'Predict what two stations will record from a shared pair of qubits.',
    lessons:[
      lesson('Count measurement shots',
        'A shot prepares and measures a fresh qubit. A measurement in the standard basis returns 0 or 1. Observed frequency is count divided by shots. An expected count is an average over many batches.',
        'On 40 shots, 10 ones give an observed frequency of 25%. Even if the true chance is 25%, the next batch may give a different count.',
        (int,s) => {
          const n=int(3,34), k=int(1,19), total=20*n;
          if (!s) return pic(ask(`A test board logs ${total} shots and ${n*k} ones. The rest are zeros. How many zeros were recorded?`,
            'Zeros',total-n*k,`There are only two outcomes. ${total} − ${n*k} = ${total-n*k} zeros.`),
            sheet('The whole bar is every shot. The part that is not ones must be zeros.',[word(10,7.2,`${total} shots`,'muted'),share(4.2,k/20,'violet'),word(4,2.9,`ones: ${n*k}`,'violet'),word(15,2.9,'zeros: ?','lime')],8));
          if (s===1) return pic(ask(`A sensor reports ${n*k} ones in ${total} shots. What percentage of the readings were ones?`,
            'Observed ones (%)',5*k,`The measured frequency is ${n*k} ÷ ${total} × 100 = ${5*k}%.`),
            sheet('The whole bar is every shot. The bright part is the ones.',[word(10,7.2,`${total} shots`,'muted'),share(4.2,k/20,'violet'),word(4,2.9,`ones: ${n*k}`,'violet'),word(8,1.2,'share of the whole: ?%','lime')],8));
          return pic(ask(`Each shot has a ${5*k}% chance of a zero. Over ${total} shots, how many ones do you expect?`,
            'Expected ones',total-n*k,`The chance of a one is ${100-5*k}%. Multiply by ${total} shots to expect ${total-n*k} ones.`),
            sheet('The whole bar is every shot. Take the zeros away and the ones are left.',[word(10,7.2,`${total} shots`,'muted'),share(4.2,k/20,'cyan'),word(4,2.9,`zeros: ${5*k}%`,'cyan'),word(15,2.9,'ones: ?','lime')],8));
        }),
      lesson('Turn amplitudes into chances',
        'For a normalized qubit, square the magnitude of an outcome’s amplitude. Given only relative amplitudes, first square both magnitudes, then divide each weight by their sum.',
        'Relative amplitudes 3 and −4 give weights 9 and 16. The chance of zero is 9/25 = 36%. A minus sign matters in interference even though it disappears here.',
        (int,s) => {
          const n=int(1,19), a=int(2,9), b=int(1,8), batches=int(3,17), shots=batches*(a*a+b*b);
          if (!s) return pic(ask(`In a normalized qubit the amplitude of zero is −${n/20}. What is the chance of measuring zero?`,
            'Zero chance (%)',n*n/4,`The magnitude is ${n/20}. Its square times 100 is ${n*n/4}%.`),
            sheet('The small square is as wide as the amplitude. Its area is the chance.',[rect(5,.8,12.6,8.4,'muted',.1),rect(5,.8,5+7.6*n/20,.8+7.6*n/20,'lime',.5),span(5,.4,5+7.6*n/20,.4,'cyan'),word(2.6,.9,`${n/20}`,'cyan'),word(16.3,4.6,'zero: ?%','lime')]));
          if (s===1) return pic(ask(`A normalized qubit has amplitude ${n/20} for one. What is the chance of measuring zero?`,
            'Zero chance (%)',100-n*n/4,`The chance of one is ${n*n/4}%. The remaining ${100-n*n/4}% belongs to zero.`),
            sheet('The small square is as wide as the amplitude. Its area is the chance of one.',[rect(5,.8,12.6,8.4,'lime',.3),rect(5,.8,5+7.6*n/20,.8+7.6*n/20,'violet',.75),span(5,.4,5+7.6*n/20,.4,'violet'),word(2.6,.9,`${n/20}`,'violet'),word(16.3,5.4,'the rest:','lime'),word(16.3,4.2,'zero ?%','lime')]));
          return pic(ask(`Relative amplitudes are ${a} for zero and −${b} for one. Among ${shots} fresh shots, how many ones should the board expect?`,
            'Expected ones',b*b*batches,`The weights are ${a*a} and ${b*b}. Expect ${shots} × ${b*b}/${a*a+b*b} = ${b*b*batches} ones.`),
            weights('Square each amplitude. The two areas show how the shots are shared out.',a,b,shots));
        }),
      lesson('Wire a bit flip',
        'An X gate swaps the zero and one amplitudes. It swaps their probabilities too. Two X gates in succession cancel, so check whether the number of flips is odd or even.',
        'A 60% chance of one becomes 40% after one X. Another X restores 60%. Three flips act like one.',
        (int,s) => {
          const p=int(8,46), flips=int(2,27), n=int(2,13);
          if (!s) return solid(ask(`A sensor has a ${p}% chance of one before an X gate. Find the chance of one just after it.`,
            'One chance (%)',100-p,`X swaps the probabilities. The old zero chance was 100 − ${p} = ${100-p}%.`),
            {title:'One X gate',say:'X turns the arrow over. Labels: chance of one.',view:BLOCH,part:'flip',args:[p,`${p}%`,'after: ?%']});
          if (s===1) return pic(ask(`A test batch contains ${100*n} qubits, each prepared as a definite zero or one. After one X on each, ${n*p} read one. How many were prepared as ones?`,
            'Starting ones',n*(100-p),`Each final zero came from an initial one. ${100*n} − ${n*p} = ${n*(100-p)} starting ones.`),
            swapped(100*n,n*p));
          const q=flips%2?100-p:p;
          return solid(ask(`The chance of a one starts at ${p}%. Each circuit uses ${flips} X gates before measurement. Over ${100*n} shots, how many ones are expected?`,
            'Expected ones',n*q,`${flips} is ${flips%2?'odd, so the chances swap':'even, so the chances are restored'}. Expect ${q}% of ${100*n}, or ${n*q} ones.`),
            {title:'X gates in a row',say:`Each X turns the arrow over. There are ${flips} X gates.`,view:BLOCH,part:'flip',args:[p,`start: ${p}% one`,'turned over']});
        }),
      lesson('Read a hidden sign',
        'The plus and minus states have equal zero and one chances but different relative signs. A Hadamard gate H turns plus into zero and minus into one. H on a definite zero or one gives even odds.',
        'Send 7 plus states and 5 minus states through H. All 5 minus states read one. Sending 8 more definite zeros through H adds 4 expected ones.',
        (int,s) => {
          const a=int(9,52), b=int(6,37), c=int(5,25);
          if (!s) return solid(ask(`Send ${2*a} fresh qubits, all prepared as definite zeros, through H. Measure each once. How many ones are expected?`,
            'Expected ones',a,`H gives equal chances. Half of ${2*a} is ${a} expected ones.`),
            {title:'H on a definite zero',say:`H swings each of the ${2*a} arrows to the side.`,view:BLOCH,part:'sphere',args:[[[0,1,'cyan','before H',[.15,0,1.08]],[1,0,'lime','after H',[.6,0,-.3]]],[[Math.PI/2-.08,.08]]]});
          if (s===1) return solid(ask(`A cable carries ${a+b} qubits prepared individually as plus or minus states. Exactly ${b} are minus. Apply H to each. How many zeros will an ideal board record?`,
            'Zeros',a,`Only the plus states become zeros. Count ${a+b} − ${b} = ${a} plus states.`),
            {title:'H on plus and minus',say:`${a+b} qubits. H swings plus up and minus down.`,view:BLOCH,part:'sphere',args:[[[1,0,'cyan','plus: ?',[.45,0,-.3]],[-1,0,'pink',`minus: ${b}`,[-1.5,0,.3]]],[[.08,Math.PI/2-.08],[-Math.PI+.08,-Math.PI/2-.08]]]});
          return pic(ask(`Feed H a batch of ${a} plus states, ${b} minus states and ${2*c} definite zeros. Measure each output. How many ones are expected?`,
            'Expected ones',b+c,`Plus gives no ones, minus gives ${b}, and the definite zeros add ${c} on average. Total = ${b+c}.`),
            sheet('Three groups go through H together. Think about what each group reads afterwards.',[[[7,`${a} plus`,'cyan'],[4.5,`${b} minus`,'violet'],[2,`${2*c} zeros`,'amber']].map(([y,t,k])=>[word(3,y,t,k),to(5.6,y,9.3,4.5+(y-4.5)*.5,k)]),rect(9.6,2.6,12.4,6.4,'ink',.12),word(11,4.5,'H','ink',18),to(12.7,4.5,15,4.5,'lime'),word(17.3,4.5,'ones: ?','lime')]));
        }),
      lesson('Combine independent sensors',
        'When two results are independent, multiply their probabilities for a joint outcome. For exactly one success, add the two disjoint possibilities. Each sensor can be the only success.',
        'A reads one 50% of the time and B reads one 25%. Both read one with chance 0.5 × 0.25 = 12.5%. Exactly one reads one with chance 0.5 × 0.75 + 0.5 × 0.25 = 50%.',
        (int,s) => {
          const a=int(1,9), b=int(1,9), n=int(2,11);
          if (!s) return pic(ask(`Two independent sensors report one with chances ${a*10}% and ${b*10}%. What percentage of trials should give two ones?`,
            'Both one (%)',a*b,`Multiply the probabilities. ${a/10} × ${b/10} = ${a*b}%.`),
            chances('Width is one sensor’s chance, height the other’s. The overlap is both at once.',a,b,`${a*10}%`,`${b*10}%`,['both'],'both: ?%'));
          if (s===1) return pic(ask(`Independent sensors A and B read one with probabilities ${a*10}% and ${b*10}%. Across ${100*n} runs, how many times should A read one and B read zero?`,
            'Expected A one, B zero',a*(10-b)*n,`B reads zero with chance ${100-10*b}%. Multiply ${a/10} × ${(10-b)/10} × ${100*n} = ${a*(10-b)*n}.`),
            chances('Width is A’s chance of one, height is B’s. The bright part is A without B.',a,b,`A: ${a*10}%`,`B: ${b*10}%`,['A'],`? of ${100*n}`));
          const first=a*(10-b), second=(10-a)*b;
          return pic(ask(`Two independent boards report one with chances ${10*a}% and ${10*b}%. What is the percentage chance of exactly one board reporting one?`,
            'Exactly one (%)',first+second,`Only A gives ${a/10} × ${(10-b)/10} = ${first}%. Only B gives ${second}%. Add them for ${first+second}%.`),
            chances('Width is one board’s chance, height the other’s. Bright parts: exactly one.',a,b,`${10*a}%`,`${10*b}%`,['A','B'],'one only: ?%'));
        }),
      lesson('Test an entangled pair',
        'In the Bell state Φ⁺, ideal standard-basis measurements always agree, with equal chances of two zeros or two ones. X on one side makes the readings opposite. Each station alone still sees even odds.',
        'For 40 ideal pairs expect 20 double zeros and 20 double ones. Apply X at one station and every pair disagrees, while each station individually still expects 20 ones.',
        (int,s) => {
          const n=int(25,180), flips=int(3,24), p=int(3,9), q=int(4,9);
          if (!s) return pic(ask(`The stations measure ${2*n} ideal Φ⁺ pairs in the standard basis. How many pairs should give two zeros on average?`,
            'Expected double zeros',n,`Each pair has a half chance of two zeros. ${2*n} ÷ 2 = ${n}.`),
            sheet('The two stations always agree. Two zeros and two ones are equally likely.',[word(10,7.2,`${2*n} pairs`,'muted'),share(4.2,.5,'lime'),word(5.5,5.1,'0 and 0'),word(14.5,5.1,'1 and 1'),word(5.5,2.7,'pairs: ?','lime')],8));
          if (s===1) return pic(ask(`Out of ${n} ideal Φ⁺ pairs, ${flips} receive an X on one side only. The rest are untouched. How many pairs give matching standard-basis readings?`,
            'Matching pairs',n-flips,`Each flipped pair disagrees. All ${n} − ${flips} = ${n-flips} untouched pairs agree.`),
            sheet('The whole bar is every pair. One X makes a pair disagree. The rest agree.',[word(10,7.2,`${n} pairs`,'muted'),share(4.2,flips/n,'red'),word(4.5,2.9,`X on one side: ${flips}`,'red'),word(15.5,2.9,'match: ?','lime')],8));
          const count=200*n;
          return pic(ask(`Both stations receive all ${count} Φ⁺ pairs. They independently record ${p*10}% and ${q*10}% of arrivals regardless of outcome. How many double ones are expected in the paired records?`,
            'Expected double ones',n*p*q,`Both records survive with chance ${p/10} × ${q/10} = ${p*q}%. Half those pairs give two ones. Expect ${count} × ${p*q}/100 ÷ 2 = ${n*p*q}.`),
            records('The overlap is the pairs that both stations record. Half of those read two ones.',p,q,count));
        })
    ]
  };
})(window);
