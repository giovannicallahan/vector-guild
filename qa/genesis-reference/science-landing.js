/* Vertical flight under constant acceleration, and what changes for a ship that also moves sideways
   above a 480 m sphere. Height up, velocity positive DOWN as in game/arcade/lander.js. */
'use strict';
const S=require('./sphere'),T=require('./terrain'),{rng}=require('./lib');
/* First return to height 0 within one move, by scanning and bisection of h(t). No root formula. */
function firstContact(h,v,a,limit=1){
  const y=t=>h-v*t-.5*a*t*t,count=20000;
  let lo=0;
  for(let i=1;i<=count;i++){
    const t=limit*i/count;
    if(y(t)<=0){
      /* starting on the ground does not count while the craft is rising */
      let a0=lo,b=t;for(let k=0;k<60;k++){const m=(a0+b)/2;if(y(m)>0)a0=m;else b=m}
      return {time:b,speed:v+a*b};
    }
    lo=t;
  }
  return null;
}
/* Contract v0.2 proposal. Fictional game limits, not measured data. */
const LIMITS={vertical:1.5,lateral:.5,tiltDegrees:8,footSpread:.6,dry:.1};
/* A 3D touchdown needs components along the local up at the contact point. */
function components(velocity,n){const up=S.dot(velocity,n),side=S.add(velocity,S.mul(n,-up));return {down:-up,lateral:S.norm(side)}}
const accept=(velocity,n,limits=LIMITS)=>{const c=components(velocity,n);return c.down<=limits.vertical+1e-9&&c.lateral<=limits.lateral+1e-9};
/* Least-squares slope and the largest gap under four feet, from CX-02 r01 gear positions. */
const GEAR=[[-2.55,-3.7],[2.55,-3.7],[-2.55,3.7],[2.55,3.7]];
function support(height,n,h){
  const right=S.cross(h,n),z=GEAR.map(([x,y])=>{
    const p=S.unit(S.add(n,S.add(S.mul(right,x/S.R),S.mul(h,y/S.R))));
    return (S.R+height(p))*S.dot(p,n);                      // distance along the local up
  });
  const gx=(z[1]+z[3]-z[0]-z[2])/4/2.55,gy=(z[2]+z[3]-z[0]-z[1])/4/3.7,twist=Math.abs(z[0]+z[3]-z[1]-z[2])/4;
  return {slope:Math.atan(Math.hypot(gx,gy))/S.DEG,twist,spread:Math.max(...z)-Math.min(...z)};
}
function run(t){
  const L=require('../../game/arcade/lander.js'),draw=rng(51);
  let compared=0,wrong=0;const examples=[];
  for(let i=0;i<4000;i++){
    const stage={gravity:draw.int(2,16)/4,limit:2},s={height:draw.int(1,120)/4,velocity:draw.int(-24,32)/4,time:0,fuel:9,landed:false,safe:false},power=L.powers[draw.int(0,3)];
    const got=L.advance(stage,s,power),want=firstContact(s.height,s.velocity,stage.gravity-power);
    compared++;
    /* a tangent touch or a touch in the last 1e-4 s is decided by rounding, so skip only those */
    const a=stage.gravity-power,d=s.velocity**2+2*a*s.height;
    if(Math.abs(d)<1e-6)continue;
    const ok=want?got.landed&&Math.abs(got.duration-want.time)<1e-7&&Math.abs(got.velocity-want.speed)<1e-6:!got.landed||got.duration>1-1e-4;
    if(!ok){wrong++;examples.push({s,power,got,want})}
  }
  t.equal(wrong,0,`Soft Landing first contact agrees with bisection on ${compared} airborne states`+(examples[0]?' e.g. '+JSON.stringify(examples[0]):''));
  /* Energy check, a third route: impact speed squared = v^2 + 2 a h. */
  const hit=L.advance({gravity:2,limit:2},{height:3,velocity:4,time:0,fuel:0,landed:false},0);
  t.close(hit.velocity**2,16+2*2*3,1e-9,'impact speed satisfies the energy relation');
  /* Takeoff from the pad. The arcade never does this. A 5.2 ship does. */
  const hop=L.advance({gravity:2,limit:2},{height:0,velocity:-.5,time:0,fuel:0,landed:false,safe:false},0);
  t.known('S1',!hop.landed&&hop.height<0,`from height 0 rising at 0.5 m/s under 2 m/s2, advance() ends at ${hop.height} m, below ground, and reports no landing`);
  const truth=firstContact(1e-9,-.5,2);
  t.close(truth.time,.5,1e-3,'the craft is really back on the pad after 0.5 s');
  /* Is the limit inclusive? */
  t.ok(L.advance({gravity:2,limit:2},{height:1,velocity:0,time:0,fuel:0,landed:false},0).safe,'contact at exactly the 2 m/s limit is safe');
  /* Early burn wastes fuel: total burn = v0 - v_end + g T, so a longer flight always costs more. */
  for(const [i,stage] of L.stages.entries()){
    const plans=[];
    (function walk(s,burn){for(const p of L.powers){const n=L.advance(stage,s,p);if(!n)continue;const b=burn+p*n.duration;if(n.landed){if(n.safe)plans.push({burn:b,time:n.time,speed:n.velocity,cells:stage.fuel-n.fuel})}else walk(n,b)}})(L.start(stage),0);
    const off=plans.filter(p=>Math.abs(p.burn-(stage.velocity-p.speed+stage.gravity*p.time))>1e-9).length;
    t.ok(plans.length>0&&off===0,`${stage.name}: ${plans.length} safe routes, all satisfy burn = v0 - v + g T`);
    const least=Math.min(...plans.map(p=>p.cells)),most=Math.max(...plans.map(p=>p.cells));
    t.ok(least<=stage.fuel,`${stage.name}: safe routes use ${least} to ${most} of ${stage.fuel} cells`);
  }
  /* Limits of a vertical, flat model over this small planet. */
  const drop=x=>Math.hypot(x,S.R)-S.R,tilt=x=>Math.atan2(x,S.R)/S.DEG;
  t.close(drop(50),2.597,.001,'over 50 m of sideways travel the ground falls 2.6 m below a flat model');
  t.close(tilt(50),5.947,.001,'and local down has turned by 5.9 degrees');
  t.close(10*10/(S.R+10),.204,.001,'10 m/s sideways needs 0.20 m/s2 just to follow the curve, 10% of a 2 m/s2 gravity');
  t.close(10*Math.sin(tilt(50)*S.DEG),1.036,.001,'a 10 m/s velocity carried 50 m without re-projection gains 1.04 m/s of false descent');
  const up=S.fromLatLon(-40,130),e=S.east(up);
  const v=S.add(S.mul(up,-1.5),S.mul(e,.5));
  t.close(components(v,up).down,1.5,1e-12,'local descent component anywhere on the sphere');t.close(components(v,up).lateral,.5,1e-12,'local lateral component');
  t.ok(accept(v,up)&&!accept(S.add(v,S.mul(e,.01)),up)&&!accept(S.add(v,S.mul(up,-.01)),up),'both limits are inclusive and independent');
  t.ok(!accept(S.mul(e,9),up),'a fast slide at zero descent rate is rejected, which the vertical model would call perfect');
  t.ok(accept(S.mul(up,3),up),'moving upward is never a hard landing');
  /* On a plane the spread rule alone caps the tilt. Try every slope direction. */
  let steepest=0;
  for(let q=0;q<360;q++){const a=q*S.DEG,reach=Math.max(...GEAR.map(([x,y])=>x*Math.cos(a)+y*Math.sin(a)))*2;steepest=Math.max(steepest,Math.atan(LIMITS.footSpread/reach)/S.DEG)}
  t.close(steepest,6.71,.01,'the 0.6 m foot spread already limits a plane to 6.7 degrees at most');
  t.known('T4',steepest<LIMITS.tiltDegrees,'contract v0.2: on plane sloping ground the 8 degree tilt limit can never be the deciding rule, because the 0.6 m foot spread rejects at 4.6 to 6.7 degrees');
  const flat=support(()=>0,up,e);
  t.ok(flat.slope<1e-9&&flat.spread<1e-9,'four feet on a level patch report no slope');
}
/* Footprint only: dry feet, tilt, spread, in the contract's order. Heading is searched in 15 degree steps. */
function site(height,n,h){
  const right=S.cross(h,n),feet=GEAR.map(([x,y])=>height(S.unit(S.add(n,S.add(S.mul(right,x/S.R),S.mul(h,y/S.R)))))),s=support(height,n,h);
  return feet.some(x=>x<=LIMITS.dry)?'wet':s.slope>LIMITS.tiltDegrees?'tilt':s.spread>LIMITS.footSpread?'spread':'ok';
}
function headings(height,n){const base=Math.abs(n[1])>.999?[1,0,0]:S.north(n);return Array.from({length:24},(_,i)=>site(height,n,S.turned({n,h:base},i*15*S.DEG).h))}
module.exports={run,site,headings,firstContact,components,accept,support,LIMITS,GEAR};
