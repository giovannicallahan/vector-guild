'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/physical-chemistry.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U03').planets.find(p=>p.id==='U03-P05');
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
test('Physical Chemistry matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U03-P05-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Physical Chemistry');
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
  assert.equal(samples,237);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const round=x=>Number((x+1e-12).toFixed(2));
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const round4=x=>Math.floor(x*10000+.500000001)/10000;
const read=([key,val])=>numbers(String(val))[0];
test('Moment integrals reproduce thermal speeds, energy and positive normalized density',()=>{
 const R=8.314462618;
 for(const n of [11,12,14])for(const v of states(lesson(n))){
   const m=lesson(n),{model:{T,M},rows}=m.experiment(v);
   // Integrate Cartesian Gaussian shell volumes numerically in m/s.
   const sigma=Math.sqrt(R*T/(M*.001));
   let area=0,mean=0,ms=0;
   for(let j=0;j<4000;j++){
     const step=sigma/400,x=(j+.5)*step;
     const p=step*4*Math.PI*x*x*Math.exp(-.5*(x/sigma)**2)/(Math.sqrt(2*Math.PI)*sigma)**3;
     area+=p;mean+=p*x;ms+=p*x*x;
   }
   close(area,1);
   const r=rows.map(read);
   if(n===11){close(r[2],ms*M*.0005,.0051);close(r[3],Math.sqrt(ms),.0051);}
   if(n===12){close(r[0],Math.sqrt(2)*sigma,.0051);close(r[1],mean,.0051);close(r[2],Math.sqrt(ms),.0051);}
   if(n===14)close(r[2],Math.sqrt(2)*sigma,.0051);
 }
});
test('Vertical summit drag preserves endpoints and both activated paths share the same energy difference',()=>{
 const m=lesson(34);let n=0;
 for(const v of states(m)){
   const {model:{h,e},rows}=m.experiment(v);
   assert.deepEqual(m.drag({x:.5,y:(316-5.1*h)/450,values:v}),{id:'peak',value:v.peak});
   assert.equal(m.drag({x:.01,y:.5,values:v}),null);
   const [endpoint,forward,back]=rows.map(read);
   close(forward-back,endpoint);close(endpoint,[-10,0,10][v.end]);assert(back>0&&forward>0);
   for(const c of [0,1,2,3])close(m.experiment({...v,peak:c}).model.e,e);
   n++;
 }
 assert.equal(n,12);
});
test('Balances, combinatorics, relative activities, held-out traces and quantum weights',()=>{
 for(const m of lessons)for(const v of states(m)){
   const {model:p,rows}=m.experiment(v),r=rows.map(read);
   const [a,b,c,d,e]=r;
   switch(label(m)){
   case 13:close(a*b*c,d);break;
   case 21:close(a+b,c);break;
   case 22:close(b,p.p*p.dv);close(a+b,c);break;
   case 23:close(a*c,b*d);break;
   case 24:close(b+c,d);close(numbers(rows[0][1]).reduce((x,y)=>x+y,0),d);break;
   case 31:{
     let W=0;
     for(let x=0;x<2**p.n;x++)if(x.toString(2).split('1').length-1===p.k)W++;
     close(W,b);close(Math.exp(d),W,.005);break;
   }
   case 32:close((c-a)*1000,-p.S*p.T);break;
   case 33:close(p.L*Math.exp(b),p.R,.000051);break;
   case 41:close(p.q*p.b,p.a**2);break;
   case 42:close(a*b,c);break;
   case 43:close(a/b,c,.000051);break;
   case 44:{
     // d(n*g^ex/RT)/dnA at fixed nB recovers ln gammaA.
     const excess=nA=>p.a*nA*(1-p.x)/(nA+1-p.x);
     const delta=1e-5,mu=(excess(p.x+delta)-excess(p.x-delta))/(2*delta);
     close(c,a*p.x*Math.exp(mu),.0051);close(c-b,d,.0051);break;
   }
   case 51:close(a*c,b);close(d,[p.x-.2,p.x/Math.exp(.2),1/(1/p.x+.2)][p.n],.000051);break;
   case 52:close(a,-c);close(Math.exp(-p.z),b,.000051);break;
   case 53:close(c,-b);break;
   case 54:{
     const C=p.c;
     assert.deepEqual(p.z,[0,C/4,C/3]);
     if(v.file)close(c,[null,C/3,0,C/4][v.file]);break;
   }
   case 61:close(a,p.B*p.j*(p.j+1));close(a+b,p.B*(p.j+1)*(p.j+2));break;
   case 62:close(a+b,c);close(d,100*b/c,.0051);break;
   case 63:close(b-a,c);close(c,2*p.B*(1+p.j));break;
   case 64:{
     const levels=[0,1,...Array(p.g).fill(2)].map(i=>Math.exp(-i*300*Math.LN2/p.T));
     const Z=levels.reduce((s,x)=>s+x);
     close(b,Z,.000051);close(c,100/Z,.0051);close(d,100*levels[1]/Z,.0051);close(e,100*p.g*levels[2]/Z,.0051);break;
   }
   }
 }
});
const guided={11:[2],12:[2],13:[.1],14:['Same peak speed'],21:[20],22:[280],23:[5],24:[40],
 31:[4],32:[-4],33:['Left to right'],34:[35],41:[1],42:[.4],43:['Net condensation'],44:[6],
 51:['First order'],52:[-3],53:[1],54:[3],61:[12],62:[2.5],63:[8],64:[1]};
function solve(n,{scene:s,questions:q},rev){
 const ns=numbers(s),[a,b,c,d,e]=ns;
 const pick=(i,v)=>assert.equal(answer(q[i]),v,s);
 const compare=(x,y,k,positive,negative,zero)=>pick(k,Math.abs(x-y)<1e-7?zero:x>y?positive:negative);
 const orders=['Zero order','First order','Second order'];
 switch(n){
 case 11:return [round(rev?b*c/a:a*c/b)];
 case 12:return [rev?2*(b/a)**2:a*Math.sqrt(b)];
 case 13:return [round4(rev?c/(a*b):a*b*c)];
 case 14:compare(c*b,a*d,0,'Right of A','Left of A','Same peak speed');return [rev?b*c/d:d*a/b];
 case 21:return [rev?a+b:b-a];
 case 22:return [c+(rev?-1:1)*a*b];
 case 23:return [b/(a*c)];
 case 24:return [(a+b)*(rev?-1:1)-c];
 case 31:{
   let count=0;
   for(let i=1;i<a;i++)count+=i;
   return [rev?count/a:count];
 }
 case 32:compare(1000*a,b*c,1,'Reverse','Forward','At equilibrium');return [rev?round4(1000*a/b):round4(a-b*c/1000)];
 case 33:compare(a,b,1,'Left to right','Right to left','No net transfer');return [round4(rev?Math.log(b)-Math.log(a):b/a)];
 case 34:compare(a,0,1,'Reverse','Forward','At equilibrium');return [round4(b-a-(rev?c:0))];
 case 41:{
   const Q=(b*(rev?2:1))**a/b;
   compare(Q,c,1,'Toward A₂','Toward A','At equilibrium');return [round4(Q)];
 }
 case 42:{
   const g=rev?b/a:b;
   compare(g,1,1,'Above ideal','Below ideal','Matches ideal');return [round4(rev?g:a*g)];
 }
 case 43:{
   const partial=b-(rev?c:0);
   compare(partial,a,1,'Net condensation','Net evaporation','Dynamic equilibrium');return [partial-a];
 }
 case 44:{
   const measured=c-(rev?d:0);
   compare(measured,a*b,rev?2:1,'Above ideal','Below ideal','Matches ideal');
   return [round4(measured-a*b),...(rev?[round4(measured/(a*b))]:[])];
 }
 case 51:{
   const p=Math.round(Math.log(d/c)/Math.log(b/a));
   pick(0,orders[p]);return [rev?c*(e/a)**p:d/c];
 }
 case 52:return [round4((rev?1:-1)*Math.log(Math.exp(-a/2)/Math.exp(-a)))];
 case 53:{
   const J=-(b-a)/c*d*(rev?.5:1);
   compare(J,0,1,'To the right','To the left','No net flux');return [J];
 }
 case 54:{
   // Independently advance by constant changes in C, log(C) or reciprocal C.
   let z=a,f=a,h=a;
   for(let i=0;i<c;i++){z=Math.max(0,z+b-a);f=f*b/a;h=1/(1/h+1/b-1/a);}
   const matches=[z,f,h].map((x,i)=>Math.abs(x-d)<1e-8?orders[i]:null).filter(Boolean);
   assert.equal(matches.length,1);
   pick(rev?2:1,matches[0]);return rev?[f,round4(h)]:[f];
 }
 case 61:return [round4(rev?2*a*(b+1):a*b*(b+1))];
 case 62:{
   const z=Array(b).fill(c).reduce((sum,x)=>sum+x,a);
   return [round4(rev?1-a/z:z)];
 }
 case 63:return [round4(rev?a/((b+1)*(b+2)-b*(b+1)):b-a)];
 case 64:{
   const f=ns.at(-1),w=a*f*f;
   return [round4(rev?w/(1+f+w):w)];
 }
 default:throw Error('Unknown Physical Chemistry case '+n);
 }
}
test('Recompute numerical keys from 48,000 prompts and check conceptual decisions',()=>{
 for(const m of lessons){
   assert.deepEqual(m.guide.map(answer),guided[label(m)],m.id);
   const scenes=new Set();
   for(const stage of ['transfer','advanced']){
     for(let i=0;i<1000;i++){
       const p=m[stage](i);
       if(i<100){
         assert(!scenes.has(p.scene),m.id+' repeated '+p.scene);
         scenes.add(p.scene);
       }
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
