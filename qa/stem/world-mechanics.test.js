'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/mechanics.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U02').planets.find(p=>p.id==='U02-P01');
const ids=catalog.countries.flatMap(c=>c.cities.map(x=>x.id).concat(c.id+'-CAP'));
const lessons=ids.map(id=>globalThis.PlanetLessons[id]);
const label=m=>Number(m.id[10])*10+(m.id.endsWith('CAP')?4:+m.id.at(-1));
const answer=q=>q.options?q.options[q.answer]:q.number;
const entry=q=>q.options?q.answer:String(q.number);
const frames=(m,values)=>m.draw({mode:'experiment',time:16,values,data:m.experiment(values)});
const numbers=s=>Array.from(s.replaceAll('−','-').matchAll(/-?\d+(?:\.\d+)?/g),v=>Number(v[0]));
const validSvg=svg=>{
  assert.match(svg,/^<svg viewBox="0 0 800 450"[^>]*>/);
  assert.match(svg,/<\/svg>$/);
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|@|<script|<foreignObject|href=|\son[a-z]+=|url\((?!#)/i);
  for(const [,id] of svg.matchAll(/url\(#(\w+)\)/g))assert(svg.includes('id="'+id+'"'));
};
test('Mechanics matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U02-P01-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Mechanics');
    assert.equal(m.lines.length,4);
    for(const line of m.lines){
      const words=line.split(/\s+/);
      assert(words.length>=4&&words.length<=9,line);
      lines.add(line);
    }
    for(const time of [0,4,8,12]){
      const intro=t=>m.draw({mode:'intro',time:t,motion:true});
      const still=t=>m.draw({mode:'intro',time:t,motion:false});
      validSvg(intro(time));
      validSvg(intro(time+2));
      assert.notEqual(intro(time),intro(time+2),m.id+' cue '+time);
      assert.equal(still(time),still(time+2));
      assert.equal(still(time),still(time+3.95));
    }
    const states=m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
    const seen=new Set();
    for(const v of states){
      const data=m.experiment(Object.freeze(v));
      assert(data.task&&data.note&&data.rows.length>=2);
      assert(!/NaN|Infinity|undefined/.test(JSON.stringify(data.rows)));
      const svg=frames(m,v);
      validSvg(svg);
      assert.equal(svg,frames(m,v));
      seen.add(svg);
      samples++;
    }
    assert.equal(seen.size,states.length,m.id);
  }
  assert.equal(lines.size,96);
  assert.equal(samples,231);
});
function equal(a,b,tol=1e-9){
  assert(Math.abs(a-b)<tol*Math.max(1,Math.abs(b)),a+' vs '+b);
}
const cents=x=>Math.round(100*x)/100;
const guides={
  11:[3],12:[-1],13:[6],14:[10],
  21:[5],22:[3,'Velocity stays constant, possibly nonzero.'],23:[10,'Only forces exerted on the crate'],24:[-2,'The normal force changes with the slope.'],
  31:[12],32:[-4],33:[0],34:[2],41:[-8],42:[9],43:[16],44:[3],
  51:[1],52:[4],53:[4],54:[.35],61:[-2],62:[2],63:[-.1],64:[.75,'Match the oscillator, starting state, time step and end time.']
};
test('Control sweeps satisfy measured invariants and display SI units',()=>{
 for(const m of lessons){
   const states=m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
   for(const v of states){
     const {rows,model:r}=m.experiment(v);
     const read=(i,unit,expected,eps=.000001)=>{
       const text=String(rows[i][1]);
       assert(text.endsWith(' '+unit),m.id+' '+text);
       equal(parseFloat(text),expected,eps);
     };
     switch(label(m)){
       case 11:read(2,'m/s',(100+50*v.gap)*10/[250,500,1000][v.time]);break;
       case 12:read(4,'m/s',v.cursor===0?1:[1,0,-1][v.line]);break;
       case 13:read(3,'m',3*r.t+r.a*r.t*r.t/2);break;
       case 14:read(3,'m/s',cents((4+Math.abs(r.x-4))/(4+r.t)));break;
       case 21:read(2,'N',cents(Math.sqrt(9+r.b[0]**2+r.b[1]**2+6*r.b[0])));break;
       case 22:read(5,'m',.5*(r.u+r.v)*r.t);break;
       case 23:read(2,'N',10*(3+v.mass-v.cable));break;
       case 24:{
         const theta=Math.asin(r.s),N=20*Math.cos(theta);
         read(3,'N',r.mu*N);read(5,'m/s',10+20*r.s-r.mu*N);
         assert(r.a>=-4&&r.ref>=-4);break;
       }
       case 31:read(4,'J',(6-r.r)*r.d+9);break;
       case 32:read(3,'m/s',5-r.t*[2,2,1][v.pulse]);break;
       case 33:read(2,'kg·m/s',2*(v.mass+1)-2*(v.speed+1));break;
       case 34:
         equal(r.b+r.c,r.a);
         equal((r.c-r.b)/r.a,r.after?[1,.5,0][r.j]:-1);
         read(4,'J',-2*r.c*r.b);
         break;
       case 41:read(3,'N·m',4*r.r*[1,0,-1][v.force]);break;
       case 42:read(3,'J',Math.pow(18*r.w,2)/(4*r.r*r.r));break;
       case 43:read(4,'J',Math.pow(r.w*r.r,2));break;
       case 44:read(4,'rad/s²',cents((30*2-20*r.r+16*v.drive)/(2+3*4+2*r.r*r.r)));break;
       case 51:read(2,'N',r.m*9/(1+v.radius)**2);break;
       case 52:read(1,'s',cents(2*Math.PI/Math.sqrt(r.g/r.L)));break;
       case 53:{
         // Independent explicit midpoint integration of the ODE.
         const dt=.0002;
         let x=1,u=0;
         for(let i=0;i<r.t/dt;i++){
           const V=u-(4*x+r.b*u)*dt/2,X=x+u*dt/2;
           x+=V*dt;u-=(4*X+r.b*V)*dt;
         }
         read(1,'m',x,.000051);break;
       }
       case 54:equal(Math.exp(-2*r.g*r.T),parseFloat(rows[2][1])/16);break;
       case 61:equal(r.a+(1+v.rig)*r.b,0);break;
       case 62:read(3,'m/s²',-2*r.V/(r.x*r.m));break;
       case 63:{
         const last=r.path.at(-1);
         // Exact discrete forward-Euler solution (1 − ih)^n.
         const amplitude=Math.hypot(1,r.h)**r.n,phase=-r.n*Math.atan(r.h);
         equal(last[0],amplitude*Math.cos(phase));equal(last[1],amplitude*Math.sin(phase));break;
       }
       case 64:{
         // Solve x_j by the characteristic roots of x_{j+1}=(2−h²)x_j−x_{j−1}.
         const phi=2*Math.asin(r.h/2);
         const x=j=>Math.cos(j*phi)-Math.tan(phi/2)*Math.sin(j*phi);
         assert.equal(r.kick.length,r.n+1);
         equal(r.h*r.n,r.t);
         for(let j=0;j<=r.n;j++){
           const u=(x(j)-x(j-1))/r.h;
           equal(r.forward[j],Math.pow(1+r.h*r.h,j));
           equal(r.kick[j],x(j)**2+u*u);
           equal(r.kick[j]-r.h*x(j)*u,1);
           assert(r.kick[j]<=1/(1-r.h/2)+1e-9);
         }
         break;
       }
       default:throw Error(m.id);
     }
   }
 }
});
function solve(n,{scene:s,questions:q},rev){
 const [a,b,c,d,e,f]=numbers(s),claim=i=>answer(q[i]);
 switch(n){
 case 11:return [rev?10*a/b:a*10/b];
 case 12:{
   const v=(d-b)/(c-a);
   if(!rev)assert.equal(claim(1),v===0?'At rest':v<0?'Leftward':'Rightward');
   return rev?[v,d-e]:[v];
 }
 case 13:{
   const accel=rev?(b-a)/c:b;
   return [rev?accel:a+c*accel,a*c+.5*accel*c*c];
 }
 case 14:return [Math.abs(b-a)+Math.abs(e-b),rev?(e-b)/f:e-a];
 case 21:{
   const F=Math.hypot(b-(d||0),c);
   return [F,(rev?c:F)/a];
 }
 case 22:return rev?[-c,b*d]:[a,a*c];
 case 23:return [rev?a*(b+d)-c:a*c-b];
 case 24:{
   const fk=rev?a*(b*c-e):a*b*d*e;
   const round=x=>Math.round(x*1e8)/1e8;
   return [round(fk),round(rev?fk/(a*b*d):b*c-fk/a)];
 }
 case 31:{
   const initial=a*b*b/2,net=rev?e-initial:(d-e)*c;
   return [net,rev?d-net/c:initial+net];
 }
 case 32:{
   const signArea=-c*(s.includes('triangular')?.5:1);
   const J=rev?a*(d-b):signArea*d;
   return [J,rev?J/signArea:b+J/a];
 }
 case 33:{
   const total=rev?d:a*b+c*d;
   return [rev?(total-a*b)/c:total,-total];
 }
 case 34:{
   const u=b+c-d,loss=a*(b*b+c*c-d*d-u*u)/2;
   if(rev)assert.equal(claim(2).startsWith('Yes'),u===e);
   else assert.equal(claim(2),u===d?'Perfectly inelastic':loss===0?'Elastic':'Partially inelastic');
   return [u,loss];
 }
 case 41:{
   const torque=a*c*(s.includes(' N up.')?1:-1);
   if(rev)assert.equal(claim(1).startsWith('Yes'),torque>0);
   return [torque];
 }
 case 42:{
   const speed=a*b/c;
   return rev?[speed,(c*speed*speed-a*b*b)/2]:[speed];
 }
 case 43:{
   const hoop=.5*a*(b*c)**2,disk=.25*a*(2*c*b)**2;
   return rev?[hoop,disk]:[hoop];
 }
 case 44:{
   const radius=b*c/d,I=a+b*c*c+d*radius*radius;
   return rev?[radius,I,e/I]:[radius,I];
 }
 case 51:{
   const g=a/(rev?1+c:c)**2;
   return [g,b*g];
 }
 case 52:return [Math.sqrt(b/a*(rev?4:1))];
 case 53:{
   const D=c*c-4*b*d;
   assert.equal(claim(1),D===0?'Critical':D<0?'Underdamped':'Overdamped');
   return [2*Math.sqrt(b*d*(rev?4:1))];
 }
 case 54:return [cents(Math.log(a/c)/d),(a/c)**(1/b)];
 case 61:return [-b/a];
 case 62:return [-b*c/a,rev?2*a:a];
 case 63:{
   let x=c,v=d;
   for(let i=0;i<(rev?2:1);i++)[x,v]=[x+e*v,v-e*x];
   return [x,v];
 }
 case 64:return [false,true].map(kick=>{
   let x=c,v=0;
   for(let i=0;i<e;i++){
     const old=v;
     v-=d*x;
     x+=d*(kick?v:old);
   }
   return cents((a*v*v+b*x*x)/2);
 });
 default:throw Error('Unknown Mechanics case '+n);
 }
}
test('Recompute numerical keys from 4,800 prompts and check conceptual decisions',()=>{
 for(const m of lessons){
   assert.deepEqual(m.guide.map(answer),guides[label(m)],m.id);
   const scenes=new Set();
   for(const stage of ['transfer','advanced']){
     for(let i=0;i<100;i++){
       const p=m[stage](i);
       assert(!scenes.has(p.scene),m.id+' repeated '+p.scene);
       scenes.add(p.scene);
       assert.deepEqual(m[stage](i),p);
       assert.deepEqual(p.questions.filter(q=>!q.options).map(q=>q.number===0?0:q.number),solve(label(m),p,stage==='advanced').map(x=>x===0?0:x),m.id+' '+p.scene);
       for(const q of [m.prediction,m.reason,...m.guide,...p.questions]){
         assert(q.ask&&q.why&&q.clue);
         assert.equal(R.grade(q,entry(q)),true);
         if(q.options){
           assert.equal(new Set(q.options).size,3);
           assert.equal(R.grade(q,(q.answer+1)%3),false);
         }else{
           assert(q.unit&&Number.isFinite(q.number));
           assert.equal(R.grade(q,String(q.number+.01)),false);
         }
       }
     }
   }
 }
});
test('All synthetic journals preserve trials, assisted retry, mastery and later independent practice',()=>{
 let raw=null;
 const fake={getItem:()=>raw,setItem:(_,value)=>{raw=value}};
 const db=R.open(fake,PlanetLessons);
 for(const m of lessons){
   const act=e=>assert(db.act(m,e),m.id+' '+JSON.stringify(e));
   const check=()=>act({type:'check',answers:R.task(m,db.page(m)).questions.map(entry)});
   act({type:'predict',idea:1,reason:0,confidence:1});
   assert(!db.act(m,{type:'guide'}));
   for(const trial of m.trials){
     for(const [id,value] of Object.entries(trial.values))if(db.page(m).values[id]!==value)act({type:'set',id,value});
     act({type:'pin'});
   }
   assert(R.ready(m,db.page(m)),m.id);
   act({type:'guide'});check();act({type:'next'});
   for(const phase of ['transfer','advanced']){
     if(phase==='advanced')act({type:'practice'});
     assert.equal(db.page(m).phase,phase);
     act({type:'hint'});check();
     assert.equal(db.page(m).phase,phase);
     act({type:'next'});
     assert.equal(db.page(m).round,1);
     check();
     assert.equal(db.page(m).phase,'done');
   }
   assert(db.page(m).mastered);
   assert.equal(db.page(m).recalls,1);
 }
 const original=raw,reloaded=R.open(fake,PlanetLessons);
 assert.equal(reloaded.locked(),false);
 assert.equal(raw,original);
 for(const m of lessons)assert.deepEqual(reloaded.page(m),db.page(m));
});
