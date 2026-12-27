/* Black-box conformance of a world core against contract v0.1. The core is only called through
   createWorld, createState, step, serialize, restore, latLon and fromLatLon. Everything the
   contract leaves open is probed at run time and reported as a note, never assumed silently. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const S=require('./sphere'),T=require('./terrain'),{rng}=require('./lib');
const {R,CIRCUMFERENCE,angle,along,dot,norm}=S;
const API=['createWorld','createState','step','serialize','restore','latLon','fromLatLon'];
const CORE=path.resolve(__dirname,'../../game/genesis/core');

function locate(dir=CORE){
  if(!fs.existsSync(dir))return {missing:'directory '+dir+' does not exist'};
  const names=fs.readdirSync(dir).filter(f=>f.endsWith('.js'));
  const first=['index.js','genesis-core.js','core.js'].filter(f=>names.includes(f));
  const tried=[];
  for(const name of [...first,...names.filter(f=>!first.includes(f))]){
    try{
      const core=require(path.join(dir,name));
      if(typeof core.createWorld==='function'&&typeof core.step==='function')return {core,entry:name};
      tried.push(name+' has no createWorld and step');
    }catch(error){tried.push(name+' '+error.message)}
  }
  return {missing:'no loadable entry ('+(tried.join('; ')||'no .js files')+')'};
}
const vec=v=>Array.isArray(v)||ArrayBuffer.isView(v)?[v[0],v[1],v[2]]:v&&Number.isFinite(v.x)?[v.x,v.y,v.z]:[NaN,NaN,NaN];
const FORWARD=[{forward:1},{move:1},{throttle:1},{move:[0,1]},{move:{x:0,y:1}},{move:{forward:1}},{moveY:1},{y:1},{forward:true},{walk:1},{thrust:1},{drive:1},{keys:{forward:true}},{w:true}];
const TURN=[{turn:1},{yaw:1},{turnRate:1},{yawRate:1},{steer:1},{look:[1,0]},{look:{x:1,y:0}},{lookX:1},{heading:1},{turn:'right'}];

function adapter(core){
  const advance=(world,s,input,dt)=>core.step(world,s,input,dt)??s;
  const create=(world,start)=>core.createState(world,{n:start.n.slice(),h:start.h.slice()});
  const see=s=>({n:vec(s.n),h:vec(s.h)});
  const world=core.createWorld({flat:true}),start=S.routes.equatorial;
  function probe(options,base,score){
    for(const extra of options){
      const input={...base,...extra};
      try{
        let s=create(world,start);
        for(let i=0;i<60;i++)s=advance(world,s,{...input},1/60);
        const p=see(s);
        if(score(p))return input;
      }catch(error){/* an unsupported input shape is allowed to throw */}
    }
    return null;
  }
  const forward=probe(FORWARD,{},p=>{const moved=angle(p.n,start.n)*R;return moved>.2&&dot(p.n,start.h)*R>.9*moved});
  const turnOnly=probe(TURN,{},p=>angle(p.h,start.h)>.02&&angle(p.n,start.n)*R<.01);
  return {core,advance,create,see,forward,turn:turnOnly,
    save:s=>{const d=core.serialize(s);return typeof d==='string'?d:JSON.stringify(d)},
    load:(world,text,wasString)=>core.restore(world,wasString?text:JSON.parse(text))};
}
/* Any counter or flag that would show a recovery, respawn, teleport or reset. */
function recovery(s){
  const hits=[];
  for(const [key,value] of Object.entries(s))
    if(/recover|respawn|teleport|reset|warp/i.test(key)&&(value===true||typeof value==='number'&&value>0))hits.push(key+'='+value);
  return hits;
}
/* Drive the real step function until the measured arc reaches the target. Progress is measured
   from positions with our own angle, never from an odometer the core reports. */
function drive(a,world,start,arc,{dt=()=>1/60,input=a.forward,state=null,offset=0,maxStall=600,onStep}={}){
  let s=state||a.create(world,start),p=a.see(s),swept=offset,time=0,steps=0,stall=0;
  const log={steps:0,time:0,worstJump:0,worstTrack:0,worstTurn:0,worstNorm:0,invalid:0,checkpoints:[],south:false,north:false,stalled:null,topSpeed:0,recovery:[]};
  let next=Math.floor(offset/(CIRCUMFERENCE/8)+1e-9)+1,speed=0;
  while(swept<arc-1e-9){
    let h=dt(steps);
    if(speed>0)h=Math.min(h,Math.max(1e-5,(arc-swept)/speed));
    s=a.advance(world,s,{...input},h);steps++;time+=h;
    const q=a.see(s),d=angle(p.n,q.n)*R;
    if(!q.n.concat(q.h).every(Number.isFinite)){log.invalid++;break}
    swept+=d;speed=d/h;
    log.topSpeed=Math.max(log.topSpeed,h>1e-3?speed:0);
    log.worstJump=Math.max(log.worstJump,d);
    const want=along(start,swept);
    log.worstTrack=Math.max(log.worstTrack,angle(q.n,want.n)*R);
    log.worstTurn=Math.max(log.worstTurn,angle(q.h,want.h)/S.DEG);
    log.worstNorm=Math.max(log.worstNorm,Math.abs(norm(q.n)-1),Math.abs(norm(q.h)-1),Math.abs(dot(q.n,q.h)));
    if(q.n[1]>.02)log.north=true;
    if(q.n[1]<-.02)log.south=true;
    while(swept>=next*CIRCUMFERENCE/8-1e-6&&next*CIRCUMFERENCE/8<=arc+1e-6){
      log.checkpoints.push({eighth:next,miss:angle(q.n,along(start,next*CIRCUMFERENCE/8).n)*R,step:d,heading:angle(q.h,along(start,next*CIRCUMFERENCE/8).h)/S.DEG});
      next++;
    }
    onStep?.(s,q,swept,steps);
    p=q;
    stall=d<1e-7?stall+1:0;
    if(stall>=maxStall){log.stalled={swept,...S.latLon(q.n)};break}
    if(steps>4e6){log.stalled={swept,note:'step limit'};break}
  }
  Object.assign(log,{steps,time,swept,end:p,state:s,recovery:recovery(s)});
  return log;
}
/* One place decides whether a run counts as a circuit, so the tests of the tests use it too. */
function judge(log,start,laps,{jumpLimit}){
  const arc=laps*CIRCUMFERENCE,problems=[];
  const fail=(when,text)=>{if(when)problems.push(text)};
  fail(log.invalid,'invalid number in state');
  fail(log.stalled,'stopped moving after '+(log.stalled?.swept??0).toFixed(1)+' m');
  fail(!(log.swept>=arc-.01),'covered '+log.swept.toFixed(2)+' of '+arc.toFixed(2)+' m');
  fail(log.checkpoints.length!==8*laps||log.checkpoints.some((c,i)=>c.eighth!==i+1),'checkpoints '+log.checkpoints.map(c=>c.eighth).join(',')+' are not the ordered eighths');
  const off=log.checkpoints.find(c=>c.miss>c.step+.5);
  fail(off,'checkpoint '+off?.eighth+' missed by '+off?.miss.toFixed(2)+' m');
  const far=log.checkpoints.find(c=>c.eighth===4);
  fail(!far||far.miss>far.step+.5,'far side was not reached');
  const closure=angle(log.end.n,start.n)*R,heading=angle(log.end.h,start.h)/S.DEG;
  fail(!(closure<1),'closure '+closure.toFixed(3)+' m');
  fail(!(heading<1),'heading error '+heading.toFixed(3)+' degrees');
  fail(log.worstTrack>1,'left the great circle by '+log.worstTrack.toFixed(3)+' m');
  fail(log.worstTurn>1,'heading broke from the transported heading by '+log.worstTurn.toFixed(2)+' degrees');
  fail(log.worstJump>jumpLimit,'moved '+log.worstJump.toFixed(3)+' m in one step, limit '+jumpLimit.toFixed(3));
  fail(log.worstNorm>1e-6,'n and h are not an orthonormal pair, error '+log.worstNorm.toExponential(1));
  fail(log.recovery.length,'used recovery: '+log.recovery.join(' '));
  return {problems,closure,heading};
}
const expected=()=>{const f=path.join(__dirname,'expected/terrain.json');return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null};
/* Report the nominal speed before a lap, to bound displacement by speed x dt. */
function cruise(a,world,start,input=a.forward){
  let s=a.create(world,start),p=a.see(s),v=0;
  for(let i=0;i<300;i++){s=a.advance(world,s,{...input},1/60);const q=a.see(s);v=Math.max(v,angle(p.n,q.n)*R*60);p=q}
  return v;
}
function run(core,t,{seeded=true,quick=false}={}){
  const missing=API.filter(k=>typeof core[k]!=='function');
  t.ok(!missing.length,'contract exports '+API.join(', ')+(missing.length?' (missing '+missing.join(', ')+')':''));
  if(missing.length)return null;
  const facts={routes:{}};
  /* coordinates */
  const here=(lat,lon)=>vec(core.fromLatLon(lat,lon));
  let worst=0;
  const draw=rng(5201);
  for(let i=0;i<400;i++){const lat=draw.range(-90,90),lon=draw.range(-180,180);worst=Math.max(worst,angle(here(lat,lon),S.fromLatLon(lat,lon))*R)}
  t.ok(worst<1e-6,'fromLatLon takes degrees and matches the contract axes (worst '+worst.toExponential(1)+' m)');
  const back=core.latLon(S.fromLatLon(30,50)),keys=[['lat','lon'],['latDeg','lonDeg'],[0,1]].find(([p,q])=>Number.isFinite(back?.[p])&&Number.isFinite(back?.[q]));
  if(t.ok(keys,'latLon returns a readable pair')){
    const read=n=>{const b=core.latLon(n);return {lat:b[keys[0]],lon:b[keys[1]]}};
    const p=read(S.fromLatLon(30,50));
    if(Math.abs(p.lat-30*S.DEG)<1e-6)t.note('latLon returns radians although fromLatLon takes degrees');
    const k=Math.abs(p.lat-30)<1e-6?1:1/S.DEG;
    let off=0;
    for(let i=0;i<400;i++){const n=S.unit([draw.range(-1,1),draw.range(-1,1),draw.range(-1,1)]),q=read(n);off=Math.max(off,angle(S.fromLatLon(q.lat*k,q.lon*k),n)*R)}
    t.ok(off<1e-6,'latLon inverts to the same surface point (worst '+off.toExponential(1)+' m)');
    t.close(read([0,1,0]).lat*k,90,1e-9,'north pole latitude');t.close(read([0,-1,0]).lat*k,-90,1e-9,'south pole latitude');
    t.ok(Number.isFinite(read([0,1,0]).lon),'pole longitude is finite');
    t.close(Math.abs(read([0,0,-1]).lon*k),180,1e-9,'seam longitude is ±180');
  }
  const a=adapter(core);
  if(!t.ok(a.forward,'an input that moves along the heading was found'))return null;
  t.note('forward input '+JSON.stringify(a.forward)+', turn input '+JSON.stringify(a.turn)+' (found by probing; contract v0.1 does not define the input object)');
  const flat=core.createWorld({flat:true});
  const speed=cruise(a,flat,S.routes.equatorial);
  facts.speed=speed;
  t.note('measured flat walking speed '+speed.toFixed(3)+' m/s');
  /* A core may use a fixed inner step. Allow one 60 Hz step of quantisation on top of speed x dt. */
  const limitFor=(v,dt)=>v*(dt+1/60)*1.05+1e-6;
  const names=quick?['equatorial','polar','seamEast']:Object.keys(S.routes);
  for(const name of names){
    const start=S.routes[name],laps=!quick&&(name==='equatorial'||name==='polar')?2:1;
    const log=drive(a,flat,start,laps*CIRCUMFERENCE),v=judge(log,start,laps,{jumpLimit:limitFor(speed,1/60)});
    facts.routes['flat '+name]={laps,closure:v.closure,heading:v.heading,track:log.worstTrack,steps:log.steps,seconds:log.time};
    t.ok(!v.problems.length,`flat ${name} ${laps} lap: closure ${v.closure.toExponential(1)} m, heading ${v.heading.toExponential(1)} deg`+(v.problems.length?' -> '+v.problems.join('; '):''));
    if(name==='equatorial'||name==='polar'){
      if(name==='polar')t.ok(log.north&&log.south,'polar circuit visits both hemispheres');
    }
    if(name==='inclined')t.ok(log.north&&log.south,'inclined circuit visits both hemispheres');
  }
  /* A lap at a variable, seeded frame time between 144 and 20 fps. */
  const frames=rng(77),varied=drive(a,flat,S.routes.polar,CIRCUMFERENCE,{dt:()=>frames.range(1/144,1/20)}),vj=judge(varied,S.routes.polar,1,{jumpLimit:limitFor(speed,1/20)});
  t.ok(!vj.problems.length,'flat polar lap with variable frame times: closure '+vj.closure.toExponential(1)+' m'+(vj.problems.length?' -> '+vj.problems.join('; '):''));
  /* Equal simulated time at different frame rates. Two first-order integrators that differ only in
     dt can disagree by at most about speed x dt on arc length, so that is the tolerance. */
  function timed(input,total,next){
    let s=a.create(flat,S.routes.seamEast),time=0;
    while(time<total-1e-12){const h=Math.min(next(),total-time);s=a.advance(flat,s,{...input},h);time+=h}
    return a.see(s);
  }
  const tolerance=speed/20,jitter=rng(78);
  const compare=(input,label)=>{
    const base=timed(input,60,()=>1/60),ends={'30 fps':timed(input,60,()=>1/30),'120 fps':timed(input,60,()=>1/120),'variable':timed(input,60,()=>jitter.range(1/144,1/20))};
    for(const [rate,end] of Object.entries(ends)){
      const gap=angle(base.n,end.n)*R;
      facts.routes[label+' '+rate]={gap};
      t.ok(gap<=tolerance,`${label}, 60 s at ${rate} ends ${gap.toExponential(2)} m from the 60 fps run (limit ${tolerance.toFixed(3)} m)`);
    }
  };
  compare(a.forward,'straight');
  if(a.turn)compare({...a.forward,...a.turn},'steering');else t.skip('steering frame-rate check: no turn input found');
  /* Long frames. Dropping simulated time is a legitimate choice, but it has to be known. */
  for(const h of [.05,.1,.25,1]){
    let s=a.create(flat,S.routes.equatorial);
    for(let i=0;i<120;i++)s=a.advance(flat,s,{...a.forward},1/60);
    const p=a.see(s);s=a.advance(flat,s,{...a.forward},h);
    const moved=angle(p.n,a.see(s).n)*R;
    (facts.longFrames??={})[h]=moved/(speed*h);
    t.ok(moved<=speed*h*1.01+speed/60,`one ${h} s frame never overshoots speed x dt`);
  }
  const short=Object.entries(facts.longFrames).filter(([,k])=>k<.98).map(([h,k])=>h+' s covers '+Math.round(100*k)+'%');
  if(short.length)t.note('long frames drop simulated time: '+short.join(', '));
  /* Save in the middle, at an exact pole and on the seam, then continue both copies. */
  for(const [label,start,steps] of [['mid route',S.routes.nearPole,1777],['at the north pole',S.routes.poleStart,0],['on the 180 seam',{n:[0,0,-1],h:[1,0,0]},0],['steering',S.routes.greenwich,911]]){
    const input=label==='steering'&&a.turn?{...a.forward,...a.turn}:a.forward;
    let one=a.create(flat,start);
    for(let i=0;i<steps;i++)one=a.advance(flat,one,{...input},1/60);
    const raw=core.serialize(one),text=typeof raw==='string'?raw:JSON.stringify(raw);
    let two=a.load(core.createWorld({flat:true}),text,typeof raw==='string'),same=true;
    for(let i=0;i<2000&&same;i++){
      one=a.advance(flat,one,{...input},1/60);two=a.advance(flat,two,{...input},1/60);
      const p=a.see(one),q=a.see(two);
      same=p.n.every((x,k)=>x===q.n[k])&&p.h.every((x,k)=>x===q.h[k]);
    }
    t.ok(same,'save and restore '+label+' continues bit for bit for 2000 steps');
  }
  /* A state that never moves must not be accepted as a lap. */
  const idle=drive(a,flat,S.routes.equatorial,CIRCUMFERENCE,{input:{},maxStall:120}),verdict=judge(idle,S.routes.equatorial,1,{jumpLimit:1});
  t.ok(verdict.problems.length>0&&verdict.closure<1,'standing still at the finish is rejected ('+verdict.problems[0]+')');
  if(!seeded)return facts;
  heights(core,t,facts);
  const planet=core.createWorld({});
  for(const name of quick?['equatorial']:['equatorial','polar','inclined']){
    const start=S.routes[name],top=Math.max(speed,cruise(a,planet,start));
    let up=0,down=0,previous=null,length=0,last=null,wet=0,entered=0,was=null,mark=0,highest=-Infinity,contact=0,sink=Infinity,lift=-Infinity;
    const log=drive(a,planet,start,CIRCUMFERENCE,{onStep:(s,q,swept)=>{
      const h=planet.height(q.n),f=vec(planet.position(q.n));
      contact=Math.max(contact,Math.abs(norm(f)-(R+h)));
      if(typeof core.feet==='function'){const gap=norm(vec(core.feet(planet,s)))-R-Math.max(0,h);sink=Math.min(sink,gap);lift=Math.max(lift,gap)}
      if(previous!==null){h>previous?up+=h-previous:down+=previous-h}
      previous=h;highest=Math.max(highest,h);
      const now=h<0;if(now)wet+=swept-mark;mark=swept;if(was===false&&now)entered++;was=now;
      if(last)length+=Math.hypot(f[0]-last[0],f[1]-last[1],f[2]-last[2]);
      last=f;
    }});
    /* Slope or water rules may change speed, so only a hard cap applies here. */
    const v=judge(log,start,1,{jumpLimit:Math.max(limitFor(top,1/60),limitFor(log.topSpeed,1/60))});
    facts.routes['seeded '+name]={closure:v.closure,heading:v.heading,length,up,down,wetFraction:wet/log.swept,entered,highest,topSpeed:log.topSpeed,seconds:log.time};
    t.ok(!v.problems.length,`seeded ${name} lap: closure ${v.closure.toExponential(1)} m, heading ${v.heading.toExponential(1)} deg, path ${length.toFixed(1)} m, ${entered} water entries`+(v.problems.length?' -> '+v.problems.join('; '):''));
    t.ok(log.topSpeed<4*speed,'seeded '+name+' top speed '+log.topSpeed.toFixed(2)+' m/s is not a hidden shortcut');
    t.ok(entered>=2&&highest>20,'seeded '+name+' crosses water and hills');
    const table=expected()?.routes?.[name];
    const key={'smooth generator, compressed seabed':'rendered','smooth generator, raw seabed':'raw'}[facts.heights.best];
    if(table&&!key)t.skip('seeded '+name+' path table: the core uses a different surface ('+facts.heights.best+')');
    if(table&&key){
      t.close(length,table.pathLength[key],1,'seeded '+name+' path length against the independent integral');
      t.close(wet/log.swept,table.wetFraction,.001,'seeded '+name+' share of the circle over water');
      t.equal(entered,table.waterEntries,'seeded '+name+' number of water entries');
    }
    if(lift>-Infinity){
      facts.routes['seeded '+name].feetAboveGround=[sink,lift];
      t.ok(sink>-.3&&lift<1,`seeded ${name} feet stay on land or water (${sink.toFixed(3)} to ${lift.toFixed(3)} m against max(h, 0))`);
    }else t.skip('seeded '+name+' foot contact: the core exposes no feet(world, state)');
    t.ok(contact<1e-6,'seeded '+name+' position is (R + h) n (worst '+contact.toExponential(1)+' m)');
  }
  return facts;
}
/* The contract says the height field is identical to kit genesis/world.js, but that file yields two
   different heights: the smooth generator and the faceted mesh used for CX-01 anchors. Report which. */
function heights(core,t,facts){
  const world=core.createWorld({}),raw=T.field(),kit=T.kit(),mesh=kit&&kit.api.mesh();
  const models={'smooth generator, raw seabed':raw,'smooth generator, compressed seabed':n=>T.rendered(raw(n))};
  if(mesh)models['kit faceted mesh']=n=>mesh.radius(n)-R;
  const draw=rng(901),points=Array.from({length:4000},()=>{let v;do v=[draw.range(-1,1),draw.range(-1,1),draw.range(-1,1)];while(norm(v)>1||norm(v)<.1);return S.unit(v)});
  points.push([0,1,0],[0,-1,0],[0,0,-1],[0,0,1],[1,0,0],[-1,0,0],S.unit([1,1,1]),S.unit([-1,1,1]));
  const errors=Object.fromEntries(Object.entries(models).map(([k,f])=>[k,Math.max(...points.map(n=>Math.abs(world.height(n)-f(n))))]));
  const [best,error]=Object.entries(errors).sort((p,q)=>p[1]-q[1])[0];
  facts.heights={errors,best};
  t.note('world.height follows the '+best+' reading of the kit file');
  t.ok(error<1e-3,`height matches one published reading of pelara-r01 at ${points.length} directions: ${best}, worst ${error.toExponential(1)} m`);
  const anchors=kit?.anchors;
  if(!anchors)return t.skip('CX-01 anchor heights: kit not found (set GENESIS_KIT)');
  /* Contract v0.1 says anchors keep their unit vector and are re-sampled for height, so a height
     difference from anchors.json is allowed. It is measured because art was placed on those heights. */
  let worst=0,id='',model=0;
  for(const [key,m] of Object.entries(anchors.markers)){
    const h=world.height(m.unit),e=Math.abs(h-m.reference_h_m);model=Math.max(model,Math.abs(h-models[best](m.unit)));
    if(m.reference_h_m>0&&e>worst){worst=e;id=key}       // seabed readings differ by definition, see T2
  }
  facts.heights.anchorWorst={id,worst};
  t.ok(model<1e-3,'anchors re-sampled from the same field as every other point');
  if(worst>.05)t.note(`anchors.json land heights are not the core's heights: up to ${worst.toFixed(2)} m apart (anchor ${id}). See audit finding T1`);
  if(typeof world.isWater==='function')t.ok(points.every(n=>!!world.isWater(n)===raw(n)<0),'isWater agrees with the sign of the raw field');
  const other=core.createWorld({seed:T.SEED+1});
  t.ok(points.some(n=>Math.abs(other.height(n)-world.height(n))>1),'a different seed gives a different planet');
  const again=core.createWorld({}),order=points.slice().reverse().map(n=>again.height(n)).reverse();
  t.ok(points.every((n,i)=>order[i]===world.height(n)),'heights do not depend on sampling order');
  t.ok(points.every(n=>core.createWorld({flat:true}).height(n)===0),'flat world has zero height');
}
module.exports={API,locate,adapter,drive,judge,run,recovery};
