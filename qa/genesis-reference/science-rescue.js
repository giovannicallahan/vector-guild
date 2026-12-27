/* Vector interception. Ship frame, constant velocities, no gravity. Metres and seconds.
   Kite k(t) = k0 + u t, Vale v(t) = v0 + w t. Contact is judged only at the chosen time. */
'use strict';
const {rng,sandbox}=require('./lib');
const TOLERANCE=.5,EPS=1e-9;
const required=(k,v,w,t)=>v.map((x,i)=>(x+w[i]*t-k[i])/t);
const miss=(k,u,v,w,t)=>Math.hypot(...v.map((x,i)=>x+w[i]*t-k[i]-u[i]*t));
const caught=(k,u,v,w,t)=>miss(k,u,v,w,t)<=TOLERANCE+EPS;
/* Every velocity on the control grid that earns contact. This is the set of valid answers. */
function solutions(k,v,w,t,{step,max}){
  const u=required(k,v,w,t),reach=Math.ceil((TOLERANCE/t+EPS)/step)+1,out=[];
  const c=u.map(x=>Math.round(x/step));
  for(let i=-reach;i<=reach;i++)for(let j=-reach;j<=reach;j++){
    const g=[(c[0]+i)*step,(c[1]+j)*step];
    if(Math.hypot(...g)<=max+EPS&&caught(k,g,v,w,t))out.push(g);
  }
  return out;
}
function run(t){
  const k=[0,0],v=[6,2],w=[1,.5];
  t.equal(v.map((x,i)=>x+4*w[i]),[10,4],'brief fixture: Vale is at (10, 4) m after 4 s');
  t.equal(required(k,v,w,4),[2.5,1],'brief fixture: required velocity (2.5, 1) m/s');
  const stale=required(k,v,[0,0],4);
  t.close(miss(k,stale,v,w,4),Math.sqrt(20),1e-12,'brief fixture: aiming at the old position misses by sqrt 20 m');
  t.equal(miss(k,stale,v,w,4).toFixed(2),'4.47','brief fixture: 4.47 m as printed');
  /* Independent route: march both bodies and compare. */
  let a=[...k],b=[...v];for(let i=0;i<4000;i++){a=a.map((x,j)=>x+[2.5,1][j]*.001);b=b.map((x,j)=>x+w[j]*.001)}
  t.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9,'brief fixture: marching both bodies ends in contact');
  t.close(Math.hypot(2.5-1,1-.5),Math.sqrt(2.5),1e-12,'closing speed at capture is 1.58 m/s, so braking has to be stated');
  const cases=[
    ['zero drift',[0,0],[6,2],[0,0],4,[1.5,.5]],['opposite signs',[0,0],[-6,2],[-1,-.5],4,[-2.5,0]],
    ['moving launch point',[2,-3],[6,2],[1,.5],4,[2,1.75]],['fractional velocities',[0,0],[3,1],[.25,-.125],4,[1,.125]],
    ['one axis',[0,0],[8,0],[.5,0],4,[2.5,0]],['drift straight at Kite',[0,0],[8,0],[-2,0],4,[0,0]]];
  for(const [name,k0,v0,w0,s,want] of cases)t.ok(required(k0,v0,w0,s).every((x,i)=>Math.abs(x-want[i])<1e-12),'interception with '+name+' needs ('+want+') m/s');
  /* The boundary counts as contact. */
  t.ok(caught(k,[2.5+.125,1],v,w,4)&&!caught(k,[2.5+.1251,1],v,w,4),'exactly 0.5 m is contact and 0.5004 m is not');
  t.ok(caught(k,[2.5+.075,1+.1],v,w,4),'a 0.3 by 0.4 m offset is contact');
  /* Plain floats reject some true 0.5 m contacts. Decimal endpoints, offset (0.3, 0.4). */
  let lost=0,total=0;
  for(let x=0;x<=200;x++)for(let y=0;y<=200;y++){total++;if(Math.hypot((x+3)/10-x/10,(y+4)/10-y/10)>.5)lost++}
  t.ok(lost>0,'a bare <= 0.5 test wrongly rejects '+lost+' of '+total+' exact boundary contacts on a 0.1 m grid');
  let still=0;for(let x=0;x<=200;x++)for(let y=0;y<=200;y++)if(Math.hypot((x+3)/10-x/10,(y+4)/10-y/10)>.5+EPS)still++;
  t.equal(still,0,'an allowance of 1e-9 m accepts all of them');
  t.equal((.504).toFixed(1),'0.5','a miss of 0.504 m prints as 0.5 at one decimal, so show two decimals or say outside');
  /* How many control settings are correct answers to the brief's case? */
  const counts=Object.fromEntries([.5,.25,.1,.05].map(step=>[step,solutions(k,v,w,4,{step,max:5}).length]));
  t.equal(counts,{.5:1,.25:1,.1:5,.05:21},'accepted settings for the brief fixture by control step');
  /* A naive draw is often impossible. A backward draw never is. */
  const draw=rng(31);let impossible=0;const n=20000;
  for(let i=0;i<n;i++){const v0=[draw.int(-10,10),draw.int(-10,10)],w0=[draw.int(-4,4)/2,draw.int(-4,4)/2];if(!solutions([0,0],v0,w0,4,{step:.5,max:3}).length)impossible++}
  t.note('drawing start and drift freely (grid 0.5 m/s, limit 3 m/s, 4 s) gives '+(100*impossible/n).toFixed(1)+'% unsolvable cases');
  let bad=0;
  for(let i=0;i<n;i++){const u=[draw.int(-4,4)/2,draw.int(-4,4)/2],w0=[draw.int(-4,4)/4,draw.int(-4,4)/4],k0=[draw.int(-3,3),draw.int(-3,3)],v0=k0.map((x,j)=>x+(u[j]-w0[j])*4);
    if(!solutions(k0,v0,w0,4,{step:.5,max:3}).some(g=>Math.hypot(g[0]-u[0],g[1]-u[1])<1e-12))bad++}
  t.equal(bad,0,'choosing the answer velocity first makes all '+n+' cases exactly solvable');
  courier(t);rendezvous(t);
}
function courier(t){
  const C=require('../../game/courier.js');
  for(let route=0;route<3;route++)for(let stop=0;stop<4;stop++){
    const l=C.leg(stop,route),grid=l.controls.map(c=>Array.from({length:Math.round((c.max-c.min)/c.step)+1},(_,i)=>c.min+i*c.step));
    let hits=0,wrong=0;
    for(const p of grid[0])for(const q of grid[1]||[null]){
      const u=q===null?[p]:[p,q],s=C.at(l,u,l.t),g=C.target(l,l.t);
      /* own model: straight lines plus g t^2 / 2 */
      const mine=stop===0?[p*l.t-l.x,0]:stop===1?[p*l.t-l.x,(q-10)*l.t-l.y]:stop===2?[0,p*l.t-l.g*l.t*l.t/2]:[p*l.t-(l.x+l.drift*l.t),0];
      if(Math.hypot(s.x-g.x-mine[0],s.y-g.y-mine[1])>1e-9||C.result(l,u).hit!==(Math.hypot(...mine)<1e-9))wrong++;
      if(Math.hypot(...mine)<1e-9)hits++;
    }
    t.ok(wrong===0&&hits===1,`courier route ${route} stop ${stop+1}: kinematics agree and exactly one setting hits`);
  }
  /* Reuse limit: the hit test is exact float equality. */
  let exact=0,rejected=0;
  for(let x=1;x<=60;x++)for(let d=0;d<=20;d++){
    const l={t:3,x:x/10*3,y:0,drift:d/10},u=(x+d)/10;exact++;
    if(!C.result(l,[u]).hit)rejected++;
  }
  t.known('S2',rejected>0,`courier result() rejects ${rejected} of ${exact} exact interceptions with one-decimal speeds, so it cannot judge the rescue`);
}
function rendezvous(t){
  const labs=discovery(),lab=labs.get('rockets');
  for(let speed=3;speed<=10;speed++){
    const v=play(lab,{speed,t:1});
    t.equal(v.good,Math.abs(speed*6-(24+18))<1e-9,'discovery Rendezvous at '+speed+' m/s');
  }
}
/* Drive the shipped labs through their own render function with a silent interface. */
function discovery(){
  const labs=new Map();
  sandbox(['discovery/cosmos.js'],{MCDiscovery:{add:(id,lab)=>labs.set(id,lab),get:id=>labs.get(id)}});
  return labs;
}
function play(lab,change){
  const s=Object.assign(lab.init(),change),out={notes:[],text:'',good:null};
  lab.render(s,new Proxy({},{get:(_,key)=>(...args)=>{
    if(key==='draw')out.text=args[1];
    if(key==='note'){out.notes.push(args[0]);out.good=args[1]==='ok'}
  }}));
  return out;
}
module.exports={run,required,miss,caught,solutions,discovery,play,TOLERANCE,EPS};
