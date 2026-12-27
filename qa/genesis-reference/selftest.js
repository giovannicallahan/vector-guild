/* Does the oracle hold together, and does the conformance runner catch planted errors?
   The reference walker here is ours. Each mutant breaks one rule and must be rejected. */
'use strict';
const S=require('./sphere'),T=require('./terrain'),C=require('./conformance'),{rng,counter}=require('./lib');
const {R,CIRCUMFERENCE,angle,haversine,along,rotated,dot}=S;

function geometry(t){
  t.close(CIRCUMFERENCE,3015.928947,1e-6,'nominal circumference 2 pi 480');
  const draw=rng(11);
  const point=()=>S.unit([draw.range(-1,1),draw.range(-1,1),draw.range(-1,1)]);
  let formulas=0,forms=0,pair=0,march=0;
  for(let i=0;i<3000;i++){
    const a=point(),b=point();
    formulas=Math.max(formulas,Math.abs(angle(a,b)-haversine(a,b))*R);
    const start={n:a,h:S.unit(S.cross(a,b))},s=draw.range(-2,2)*CIRCUMFERENCE,p=along(start,s),q=rotated(start,s);
    forms=Math.max(forms,angle(p.n,q.n)*R,angle(p.h,q.h)*R);
    pair=Math.max(pair,Math.abs(dot(p.n,p.h)));
  }
  t.ok(formulas<1e-5,'vector-angle and haversine distances agree on 3000 pairs ('+formulas.toExponential(1)+' m)');
  t.ok(forms<1e-8,'sine-cosine and Rodrigues great circles agree ('+forms.toExponential(1)+' m)');
  t.ok(pair<1e-12,'heading stays tangent');
  /* Third method: integrate n\'\' = -n with RK4, sharing no closed form with the two above. */
  for(const name of ['inclined','greenwich']){
    const start=S.routes[name],count=20000,k=2*Math.PI/count;let n=start.n,h=start.h;
    const f=(p,q)=>[q,S.mul(p,-1)];
    for(let i=0;i<count;i++){
      const [a1,b1]=f(n,h),[a2,b2]=f(S.add(n,S.mul(a1,k/2)),S.add(h,S.mul(b1,k/2))),[a3,b3]=f(S.add(n,S.mul(a2,k/2)),S.add(h,S.mul(b2,k/2))),[a4,b4]=f(S.add(n,S.mul(a3,k)),S.add(h,S.mul(b3,k)));
      const mix=(p,q,r,s)=>p.map((x,j)=>(x+2*q[j]+2*r[j]+s[j])*k/6);
      [n,h]=[S.add(n,mix(a1,a2,a3,a4)),S.add(h,mix(b1,b2,b3,b4))];
    }
    march=Math.max(march,Math.hypot(...n.map((x,j)=>x-start.n[j]))*R);
  }
  t.ok(march<1e-6,'integrated geodesic closes too ('+march.toExponential(1)+' m)');
  for(const [name,route] of Object.entries(S.routes)){
    const half=along(route,CIRCUMFERENCE/2),one=along(route,CIRCUMFERENCE),two=along(route,2*CIRCUMFERENCE);
    t.ok(angle(half.n,S.mul(route.n,-1))*R<1e-9&&angle(half.h,S.mul(route.h,-1))<1e-12,name+' reaches its antipode at half a lap with the vector heading reversed');
    t.ok([one,two].every(p=>angle(p.n,route.n)*R<1e-8&&angle(p.h,route.h)<1e-11),name+' closes after one and two laps');
  }
  t.ok(angle(along(S.routes.polar,CIRCUMFERENCE/4).n,[0,1,0])*R<1e-9&&angle(along(S.routes.polar,3*CIRCUMFERENCE/4).n,[0,-1,0])*R<1e-9,'polar route goes through both exact poles');
  /* Edge cases of the display coordinates. */
  t.close(S.latLon([0,1,0]).lat,90,0,'pole latitude');t.close(S.latLon([0,-1,0]).lat,-90,0,'south pole latitude');
  t.ok(angle(S.fromLatLon(19,180),S.fromLatLon(19,-180))*R<1e-9,'+180 and -180 are one place');
  t.close(angle(S.fromLatLon(19,179.95),S.fromLatLon(19,-179.95))*R,.1*S.DEG*R*Math.cos(19*S.DEG),1e-6,'CX-01 anchors W and E are 0.79 m apart across the seam');
  t.ok(angle(S.fromLatLon(90,-140),[0,1,0])*R<1e-9,'every longitude at a pole is the pole');
  t.ok(S.latLon(S.fromLatLon(89.9999,12)).lat>89.99989,'latitude keeps its precision beside a pole');
  /* Parallel transport around the octant triangle turns the heading by its area, 90 degrees. */
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const v=S.transport(X,Y,S.transport(Z,X,S.transport(Y,Z,[1,0,0])));
  t.close(angle(v,[1,0,0])/S.DEG,90,1e-9,'heading carried round an octant returns rotated by 90 degrees');
  t.ok(Math.abs(S.transport(Y,Z,[1,0,0])[0]-1)<1e-15,'a heading perpendicular to the path is unchanged');
}
function terrain(t){
  const kit=T.kit(),f=T.field();
  if(!kit)return t.skip('kit cross-check: Genesis-52-Team not found (set GENESIS_KIT)');
  const draw=rng(12),g=kit.api.generator(T.SEED);let worst=0;
  for(let i=0;i<20000;i++){const n=S.unit([draw.range(-1,1),draw.range(-1,1),draw.range(-1,1)]);worst=Math.max(worst,Math.abs(f(n)-g(n)))}
  t.ok(worst<1e-11,'re-expressed pelara-r01 field equals the kit source at 20000 directions ('+worst.toExponential(1)+' m)');
  if(kit.anchors)t.equal(kit.sha256,kit.anchors.world_sha256,'kit world.js is the file CX-01 surveyed');
  const mesh=kit.api.mesh();
  /* Reproduce the published report before explaining it. */
  for(const [name,count,want] of [['equatorial',3600,3117.32],['equatorial',9216,3117.79],['polar',3600,3079.30],['polar',9216,3079.61],['inclined',3600,3153.51],['inclined',9216,3154.65]]){
    let length=0,p=null;
    for(let i=0;i<=count;i++){const n=along(S.routes[name],i/count*CIRCUMFERENCE).n,q=S.mul(n,mesh.radius(n));if(p)length+=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);p=q}
    t.close(length,want,.006,`report.txt ${name} length at ${count} steps`);
  }
  /* Surfaces whose length is known in closed form. */
  t.close(T.pathLength(()=>20,S.routes.inclined).length,2*Math.PI*500,.001,'integrator on a sphere of radius 500 m');
  t.close(T.pathLength(()=>0,S.routes.polar,{from:.25,to:.5}).length,CIRCUMFERENCE/4,.001,'integrator on a quarter lap');
}
/* A small walker that obeys the contract. Used only to test the tests. */
function walker(change={}){
  const V=4,world=o=>({flat:!!o?.flat,height:()=>0,position:n=>S.mul(n,R)});
  return {
    createWorld:world,latLon:S.latLon,fromLatLon:S.fromLatLon,
    createState:(w,p)=>({n:p.n.slice(),h:p.h.slice(),steps:0}),
    serialize:s=>JSON.parse(JSON.stringify(s)),restore:(w,d)=>JSON.parse(JSON.stringify(d)),
    step(w,s,input,dt){
      const turn=(input.turn||0)*.6*dt,p=turn?S.turned(s,turn):s;
      const q=along(p,(input.forward||0)*V*dt);
      s.n=S.unit(q.n);s.h=S.unit(S.add(q.h,S.mul(s.n,-dot(q.h,s.n))));s.steps++;
      return s;
    },...change
  };
}
function mutants(t){
  const base=walker(),bad=(name,step,extra={})=>[name,walker({step(w,s,i,dt){return step(base,w,s,i,dt)},...extra})];
  const good=counter('reference walker',{quiet:true});C.run(walker(),good,{seeded:false,quick:true});
  t.ok(good.failed===0&&good.passed>20,'a correct walker passes ('+good.passed+' checks'+(good.failures.length?', failed '+good.failures[0]:'')+')');
  const list=[
    bad('flat map: moves in latitude and longitude, wraps longitude, stops at a pole',(b,w,s,i,dt)=>{
      const p=S.latLon(s.n),d=(i.forward||0)*4*dt/R/S.DEG;s.bearing??=Math.atan2(dot(s.h,S.east(s.n)),dot(s.h,S.north(s.n)));
      const lat=Math.max(-90,Math.min(90,p.lat+d*Math.cos(s.bearing))),lon=((p.lon+d*Math.sin(s.bearing)+540)%360)-180;
      s.n=S.fromLatLon(lat,lon);s.h=lat>89.999?[0,0,-1]:S.headingFor(s.n,s.bearing/S.DEG);return s}),
    bad('heading flips on reaching a pole',(b,w,s,i,dt)=>{const before=s.n[1];b.step(w,s,i,dt);if(before<.99999&&s.n[1]>=.99999)s.h=S.mul(s.h,-1);return s}),
    bad('heading jumps by 5 degrees at the seam',(b,w,s,i,dt)=>{const before=S.latLon(s.n).lon;b.step(w,s,i,dt);if(Math.abs(S.latLon(s.n).lon-before)>180&&s.n[2]<0)s.h=S.turned(s,5*S.DEG).h;return s}),
    bad('teleports to the finish after three quarters of a lap',(b,w,s,i,dt)=>{s.home??={n:s.n.slice(),h:s.h.slice()};b.step(w,s,i,dt);if(i.forward&&s.steps*4/60>.75*CIRCUMFERENCE&&!s.done){s.n=s.home.n.slice();s.h=s.home.h.slice();s.done=true}return s}),
    bad('never moves after the first second',(b,w,s,i,dt)=>s.steps>70?s:b.step(w,s,i,dt)),
    bad('drifts 0.2 percent to the right',(b,w,s,i,dt)=>{b.step(w,s,i,dt);if(i.forward)s.h=S.turned(s,.002*4*dt/R*2).h;return s}),
    bad('coordinates scaled by 1 percent',(b,w,s,i,dt)=>b.step(w,s,i,dt),{fromLatLon:(p,q)=>S.fromLatLon(p*1.01,q)}),
    bad('speed depends on frame time',(b,w,s,i,dt)=>b.step(w,s,i,dt>0&&dt<1/50?1/60:dt)),
    bad('turn ignores frame time',(b,w,s,i,dt)=>{if(i.turn)s.h=S.turned(s,.01).h;return b.step(w,s,{...i,turn:0},dt)}),
    ['save loses the heading',walker({restore:(w,d)=>({...d,h:S.north(d.n).every(Number.isFinite)?S.north(d.n):[0,0,1]})})],
    bad('uses a recovery on the way',(b,w,s,i,dt)=>{b.step(w,s,i,dt);if(s.steps===9000)s.recoveries=1;return s})
  ];
  for(const [name,core] of list){
    const c=counter(name,{quiet:true});
    let threw='';
    try{C.run(core,c,{seeded:false,quick:true})}catch(error){threw=error.message}
    t.ok(c.failed>0,'planted error is caught: '+name+' ('+(c.failures[0]||threw||'NOT CAUGHT').slice(0,170)+')');
  }
}
module.exports={run(t){geometry(t);terrain(t);mutants(t)},geometry,terrain,mutants,walker};
