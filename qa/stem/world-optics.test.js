'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/optics.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U02').planets.find(p=>p.id==='U02-P04');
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
test('Optics matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U02-P04-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Optics');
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
  assert.equal(samples,324);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const places=(x,n=2)=>Math.round((x+1e-12)*10**n)/10**n;
const sine=a=>Math.sin(Math.PI*a/180);
const cosine=a=>Math.cos(Math.PI*a/180);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const guided={11:[55],12:[.3],13:[1.5],14:[1],21:[24],22:[-24],23:[-8],24:[-2],
 31:[400],32:[90],33:[4],34:[-2],41:[.025],42:[1],43:[2],44:[30],
 51:[30],52:[20],53:[90],54:[45],61:[3],62:[1.2],63:[40],64:[.06]};
function airy(radius){
  // Independent power series for 2 J1(πr)/(πr), with the removable limit at 0.
  let term=1,total=1;
  for(let j=1;j<40;j++){
    term*=-((Math.PI*radius/2)**2)/(j*(j+1));
    total+=term;
  }
  return total**2;
}
function overlap(r){
  // Area of overlap of two unit discs separated by 2r, divided by π.
  if(r>=1)return 0;
  const dx=(1-r)/5000;
  let area=0;
  for(let j=0;j<5000;j++)area+=4*dx*Math.sqrt(1-(r+dx*(j+.5))**2);
  return area/Math.PI;
}
test('Aperture drag, Airy series, exact on-axis defocus, and independent frequency response',()=>{
  const m=lesson(44);
  assert.equal(m.drag({x:.2,y:.94}),null);
  for(const [j,x] of [.1,.5,.9].entries())assert.deepEqual(m.drag({x,y:.34}),{id:'diameter',value:j});
  const a=m.experiment({diameter:0,gap:1}).model;
  const b=m.experiment({diameter:2,gap:1}).model;
  assert.equal(a.dip,0);assert(b.dip>.8&&b.dip<.82);
  for(const n of [42,44,62,64])for(const v of states(lesson(n))){
    const x=lesson(n).experiment(v).model;
    close(x.limit,1.22*500e-9/(x.D/1e3)*206265);
    if(!x.w){
      for(const r of [0,.25,.5,1,1.2,1.6,2,2.5,3,3.5])close(x.P[r*40],airy(r),2e-6);
      let a=0,b=1;
      for(let j=0;j<36;j++){
        const mid=(a+b)/2;
        if(airy(mid)>.5)a=mid;
        else b=mid;
      }
      close(x.width/x.scale,a+b,.000002);
      if(n===64){
        assert.equal(x.measured,places((a+b)*x.scale));
        if(x.D===75)assert.equal(x.measured,1.41);
      }
    }
    const phi=Math.PI*x.w;
    close(x.P[0],!phi?1:(Math.sin(phi)/phi)**2,3e-6);
    close(x.I(0),x.center);assert(x.peak>=x.center);
    if(n===44){
      const zoom=m.experiment({...v,zoom:0}).model;
      assert.equal(x.dip,zoom.dip);assert.equal(x.peak,zoom.peak);
      const near=lesson(62).experiment({diameter:v.diameter,focus:v.focus}).model;
      for(const z of [0,.3,.7,1.5])close(x.I(z),near.I(z+x.d/2)+near.I(z-x.d/2));
    }
    if(n===64){
      const rows=lesson(n).experiment(v).rows;
      const discrepancy=Math.abs(Math.round(100*parseFloat(rows[0][1]))-Math.round(100*parseFloat(rows[1][1])));
      assert.equal(rows[3][1],discrepancy<=[1,6][v.band]?'Yes':'No');
    }
  }
  for(const v of states(lesson(63))){
    const {model:m,rows}=lesson(63).experiment(v);
    const normalized=m.c/10*206265*500e-9/(m.D/1000);
    close(parseFloat(rows[3][1]),100*overlap(normalized),.051);
  }
});
test('Normal conventions, ray signs, path phases, polarization and zone crossings',()=>{
 for(const m of lessons)for(const v of states(m)){
   const {model:z,rows}=m.experiment(v),value=i=>parseFloat(rows[i][1]);
   switch(label(m)){
     case 11:close(value(2)+value(3),180);break;
     case 12:
       if(z.b===null)assert(z.n*sine(z.a)>z.r);
       else close(z.n*sine(z.a),z.r*sine(z.b));break;
     case 13:close(value(1)/value(0),z.n);break;
     case 14:close(value(3),z.t*Math.sin(Math.PI*(z.a-z.b)/180)/cosine(z.b),.0051);break;
     case 21:case 22:case 23:case 24:
       close(1/z.p+1/z.q,1/z.f);close(value(3),-z.q/z.p,.000051);
       assert.equal(rows[2][1].includes('virtual'),z.q<0);break;
     case 31:close(value(1),value(0)/z.n,.0051);break;
     case 32:close(value(0)-value(1),value(2)*360,.001);break;
     case 33:close(value(2),Math.hypot(1+z.b*cosine(z.d),z.b*sine(z.d))**2);break;
     case 34:close(value(2)/z.s+z.q,0);break;
     case 41:close(value(0)*z.a*1000,z.l);break;
     case 43:assert(value(3)*.5<=z.d&&(value(3)+1)*.5>z.d);break;
     case 51:close(Math.hypot(value(0),value(1)),z.s,.0001);break;
     case 52:close(value(2),z.power*cosine(z.b-30)**2,.0051);break;
     case 53:close(value(2),360*.005*z.d/.5);break;
     case 54:close(value(3),100*cosine(z.a-z.b)**2,.0051);break;
     case 61:close(value(1)+value(2),100);close(value(2),value(3)*z.b/100);break;
   }
 }
});
function solve(n,{scene:s,questions:q},rev){
 const [a,b,c,d,e,f,g]=numbers(s);
 const choice=(j,ok)=>assert.equal(answer(q[j]),ok?'Yes':'No');
 switch(n){
 case 11:return [places(2*a),places(rev?90-a:a)];
 case 12:choice(1,a*c<=b);return [places(a*c/b,4)];
 case 13:return [b/a,(b-a)*(rev?2:1)];
 case 14:return [places(c*a),places((b-c)*a*(rev?d:1))];
 case 21:case 22:{
   const image=Math.round(1/(1/a-1/b));
   assert.equal(answer(q[2]),image>0?'Inverted':'Upright');
   if(n===22)assert.equal(answer(q[1]).startsWith('Behind'),image<0);
   return [image];
 }
 case 23:return rev?[a/b,-a*c/b]:[-c/b,-a*c/b];
 case 24:{
   const qDist=Math.round(1/(1/c-1/b));
   assert.equal(answer(q[2]),rev?'Left':'Right');
   return [qDist,-a*qDist/b];
 }
 case 31:return [rev?a*b:a/b];
 case 32:return [360*(b%a)/a,rev?a-(b%a):360*b/a];
 case 33:return [Math.round((a+b*cosine(c))**2+(b*sine(c))**2),a*a+b*b];
 case 34:return rev?[b*c/a,c/a]:[-a*c/b,c/b];
 case 41:{const width=rev?2*a:a;return [places(b/width,4),places(2*b/width,4)];}
 case 42:return [places(c*b/a/(rev?2:1))];
 case 43:{
   let n=0;
   while((n+1)*b<=a+1e-10)n++;
   return [places(c*b/a,4),rev?n*2+1:n];
 }
 case 44:choice(1,a>=b);choice(2,d/c<=.8);return [Math.round(100*(1-d/c))];
 case 51:return [(a+(rev?90:0))%180];
 case 52:return [Math.round(a*cosine(b)**2*(rev?cosine(c)**2:1))];
 case 53:{
   const deg=Math.round(360*c*b/a)%360;
   const equal=d===45;
   assert.equal(answer(q[1]),deg%180===0||d===0?'Linear':equal?'Circular':'Elliptical, noncircular');
   return [deg];
 }
 case 54:{
   const total=rev?c+d:d;
   const fits=[a,b].filter(x=>Math.abs(total*cosine(x-e)**2-f)<.0051);
   assert.equal(fits.length,1);
   return [fits[0],rev?total:total-c];
 }
 case 61:return [rev?4*(a-b):a-b/4];
 case 62:return [places((c-b)*(rev?d:1))];
 case 63:{
   const cutoff=rev?a*3:a;
   choice(1,b<cutoff);return [cutoff];
 }
 case 64:{
   const ideal=places(a*c*d/b);
   choice(1,Math.abs(ideal-e)<=f+(rev?g:0)+1e-10);
   return [ideal];
 }
 default:throw Error('Unknown Optics case '+n);
 }
}
test('Recompute numerical keys from 4,800 prompts and check conceptual decisions',()=>{
 for(const m of lessons){
   assert.deepEqual(m.guide.map(answer),guided[label(m)],m.id);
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
