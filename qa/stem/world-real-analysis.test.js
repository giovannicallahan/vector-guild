'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/real-analysis.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U01').planets.find(p=>p.id==='U01-P10');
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
test('Real Analysis matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U01-P10-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Real Analysis');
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
      assert.equal(still(time),intro(time+3.95));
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
  assert.equal(samples,258);
});
test('Strict tail certificates include N itself and every later term',()=>{
 const m=lessons.find(m=>label(m)===31);
 for(let eps=0;eps<3;eps++)for(let cut=0;cut<10;cut++){
   assert.deepEqual(m.drag({x:(128+46*cut)/800}),{id:'cut',value:cut});
   const n=cut+1,ok=1/n<[.5,.25,.125][eps];
   assert.equal(m.experiment({cut,eps}).rows.at(-1)[1],ok?'Yes':'No');
   // At equality the test must fail immediately. Monotonicity makes the
   // first term the largest in each tail, also checked on a finite sample.
   for(const j of [n,n+1,10*n])assert(1/n>=1/j);
 }
 assert.equal(m.drag({x:-1}).value,0);
 assert.equal(m.drag({x:7}).value,9);
 assert.equal(m.drag({x:Infinity}),null);
});
test('Worked counterexamples distinguish pointwise limits, suprema and integral limits',()=>{
 const m=k=>lessons.find(m=>label(m)===k);
 for(let power=0;power<5;power++){
   const endpoint=m(62).experiment({power,sensor:2}),interior=m(62).experiment({power,sensor:1});
   assert.equal(endpoint.rows[3][1],1);assert.equal(interior.rows[3][1],0);
   const long=m(63).experiment({power,domain:0});
   assert(long.model.s<1);assert(Math.abs(long.model.s**long.model.n-.5)<1e-10);
   assert.equal(long.rows.at(-1)[1],'No');
   assert.equal(m(63).experiment({power,domain:1}).rows.at(-1)[1],'Yes');
 }
 for(let n=0;n<4;n++){
   const large=m(64).experiment({n,gain:0}),small=m(64).experiment({n,gain:1});
   assert.equal(large.rows[3][1],1);
   assert.equal(small.rows[3][1],1/(2**(n+1))**2);
   assert.equal(m(52).experiment({strips:n,rule:1}).rows[3][1],1);
   assert.equal(m(52).experiment({strips:n,rule:0}).rows[3][1],1/(2**(n+1)));
 }
});
const guided={
 11:[8],12:[6,'Both boundary points'],13:[1],14:[12,'Some ε > 0 has a violation |aₙ − L| ≥ ε at or after every cutoff.'],
 21:[5],22:[14,'Every nonempty subset bounded above has a real supremum.'],23:['Zero'],24:[9,'It bounds the set above and every smaller candidate fails.'],
 31:[9,'The requested tolerance'],32:[.25,'Every pair of sufficiently late terms.'],33:['The full sequence diverges.'],34:[13],
 41:[1],42:['[2, 3]'],43:[2,'The input tolerance chosen for a given output tolerance.'],44:['Continuity at one','Select a convergent subsequence of locations with its limit still in the domain.'],
 51:[0,'Continuous on [a, b] and differentiable on (a, b).'],52:[.125,'For each positive tolerance a partition makes the upper minus lower sum smaller.'],53:[12],54:[2],
 61:['Each doubling block adds at least one half.'],62:[0,'Each point may need a different settling time.'],63:[.0625],64:[1,'Uniform convergence of the integrable functions.']
};
// Parse the visible hypotheses. Use integer comparisons for strict error bounds.
function first(f){
 let j=1;
 while(!f(j)){j++;assert(j<5000)}
 return j;
}
function solve(n,{scene:s,questions:q},review){
 const ns=numbers(s),[a,b,c,d,e,f,g,h]=ns;
 const verify=(j,ok)=>assert.equal(answer(q[j]),ok?'Yes':'No');
 switch(n){
 case 11:return [review?a:first(i=>i>a+b)];
 case 12:{
   const inclusive=s.includes('≤');
   verify(2,inclusive);
   const lo=(b-c)/a,hi=(b+c)/a,pts=[];
   for(let x=lo;x<=hi;x++)if(inclusive||Math.abs(a*x-b)<c)pts.push(x);
   return [lo,hi,...(review?[pts.length]:[])];
 }
 case 13:return review?[a-b,a+b]:[Math.max(...[-a,a].flatMap(x=>[-b,b].map(y=>Math.abs(x+y))))];
 case 14:{
   const spikes=Array.from({length:200},(_,j)=>j+1).filter(x=>x%b===0);
   verify(1,review);
   return [review?spikes.filter(x=>x<=c).at(-1)+1:spikes.find(x=>x>=e)];
 }
 case 21:verify(1,review);return [first(i=>b*e<d*i)];
 case 22:{
   const ceil=first(x=>x*x>=a);
   verify(1,ceil*ceil===a);
   return [ceil*ceil===a?ceil:ceil-1];
 }
 case 23:{
   const leftClosed=s.includes('[');
   assert.equal(answer(q[1]),b>a?'A positive-length closed interval':leftClosed?'Exactly one point':'Empty');
   return [b-a];
 }
 case 24:{
   const edge=b*c+d;
   verify(1,s.includes(']'));
   if(review)verify(2,e<edge);
   return [edge];
 }
 case 31:return [review?first(j=>a*d<j+b):first(j=>a*c<j)];
 case 32:if(review)verify(1,false);return [review?a-b:first(j=>2*a*c<j)];
 case 33:verify(1,review?a===b:a===c);return [review?a:c];
 case 34:{
   const upper=Math.max(Math.abs(b+c),Math.abs(b-c));
   return [a,first(j=>upper*f<(review?j*j:j))];
 }
 case 41:verify(1,a*b===c);return [a*b];
 case 42:verify(1,!review&&s.includes(']'));return [review?first(j=>a+j>2*a):b];
 case 43:if(review)verify(1,false);return review?[a+a]:[b+b,(b+b)*d];
 case 44:{
   assert.match(answer(q[1]),review?/Continuity fails/:s.includes(']')?/Both extraction/:/missing/);
   return [review?b*c:a*c];
 }
 case 51:{
   const left=review?b:a,right=review?c:b;
   const f=x=>review?Math.abs(x-a):x*x;
   const rate=(f(right)-f(left))/(right-left);
   return [rate,review?a:rate/2];
 }
 case 52:{
   const strips=ns.at(-1),height=review?c:e;
   let count=0;
   for(let i=0;i<strips;i++)if(review||i/strips<.5&&(i+1)/strips>=.5)count++;
   verify(2,!review);
   return [count,count*height];
 }
 case 53:return [Math.max(a-b*c,d??-Infinity),Math.min(a+b*c,e??Infinity)];
 case 54:{
   const tol=numbers(q[0].ask)[0],constant=review?4:2;
   return [first(j=>c*b*b<=tol*j*constant)];
 }
 case 61:{
   const p=review?c:b,x=review?b:a,idx=numbers(q[0].ask)[0];
   if(review)assert.equal(answer(q[1]),p===1?'Conditional':'Absolute');
   else verify(1,p>1);
   return [x*idx**(2-p)];
 }
 case 62:return [review?c/e:0,c];
 case 63:verify(1,!review);return [review?a:ns.at(-1)+1];
 case 64:{
   if(review)return [first(j=>b*c*ns.at(-1)<j)];
   const decays=s.includes('height '+ns.at(-1)+'/n');
   verify(1,decays);
   return [decays?0:ns.at(-1)];
 }
 default:throw Error('Unknown analysis case '+n);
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
       assert.deepEqual(p.questions.filter(q=>!q.options).map(q=>q.number===0?0:q.number),solve(label(m),p,stage==='advanced'),m.id+' '+p.scene);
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
