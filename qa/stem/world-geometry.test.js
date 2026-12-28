'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/geometry.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U01').planets.find(p=>p.id==='U01-P04');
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
test('Geometry matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U01-P04-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Geometry');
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
  assert.equal(samples,228);
});
test('Dragging the plaza corner preserves the fence and supplies two independent counterexamples',()=>{
  const m=lessons.find(x=>label(x)===22),areas=[];
  assert.equal(m.controls[0].type,'range');
  for(let a=1;a<=9;a++){
    const p=m.drag({x:(230+a*38)/800,y:(48+a*38)/450});
    assert.deepEqual(p,{id:'width',value:a-1});
    const r=Object.fromEntries(m.experiment({[p.id]:p.value}).rows);
    assert.equal(r.Fence,'20 m');
    assert.equal(r.Floor,a*(10-a)+' m²');
    areas.push(parseInt(r.Floor));
  }
  assert.deepEqual([areas[1],areas[2],areas[4]],[16,21,25]);
  assert.equal(m.drag({x:0,y:0}).value,0);
  assert.equal(m.drag({x:1,y:1}).value,8);
  assert.equal(m.drag({x:NaN,y:0}),null);
});
const guided={
  11:['The line alone'],12:['Obtuse'],13:[4],14:[16,'It becomes a right turn.'],
  21:[4,'The convex fan tiles it edge to edge.'],22:[16,'Two plans share a perimeter but enclose different areas.'],23:[16],24:[32],
  31:[5,'Two panels can cover the same face.'],32:[40],33:[27],34:[52,'A roomy box can exceed the sheet budget.'],
  41:[-2],42:[1],43:['It stays 5 m.'],44:[2,'Each radius exceeds half the center gap.'],
  51:[9],52:[12],53:[-2],54:[12,'One common length factor and matching angles'],
  61:[4,'Each crossing is equally far from both ends.'],62:[16,'One case satisfying the hypothesis and violating the conclusion.'],
  63:[270,'The proof uses a Euclidean parallel through a vertex.'],
  64:['Perpendiculars to one line stay parallel on every surface.','The proof uses a Euclidean parallel through a vertex.']
};
// Read numbers from the learner’s prompt, without calling the generator’s helpers.
// Exact forms are checked in their requested units, including factors of pi.
function solve(n,{scene:s,questions:q},review){
 const [a,b,c,d,e]=numbers(s);
 const cent=x=>Math.round(x*100)/100;
 switch(n){
 case 11:{
   const t=(c-a)/(b-a);
   assert.equal(answer(q[0]),(/^Line/.test(q[0].ask)||t>=0&&(/^The ray/.test(q[0].ask)||t<=1))?'Yes':'No');
   return [1+Number(t>=0)+Number(t>=0&&t<=1)];
 }
 case 12:{
   const turn=review?360-a:a+b;
   assert.equal(answer(q[1]),turn>180?'Reflex':turn===180?'Straight':turn>90?'Obtuse':turn===90?'Right':'Acute');
   return [turn];
 }
 case 13:
   if(review)assert.equal(answer(q[1]),Math.round(c*100)>=a+b?'Yes':'No');
   return [review?(a+b)/100:(b-a)*c/100];
 case 14:
   assert.equal(answer(q[1]),s.includes('turns left')!==review?'Left':'Right');
   return [(a+c)*d/100];
 case 21:return review?[2+a/180]:[a-3,a-2];
 case 22:{
   if(!review)return [2*a-b,a*a-b*(2*a-b)];
   const half=a/2;
   return [Math.max(...Array.from({length:half-1},(_,j)=>(j+1)*(half-j-1)))];
 }
 case 23:return review?[2*(a+b),(a-b)*(a+b)]:[a,a*a/4];
 case 24:{
   if(review){const depth=d/2-a-b;return [depth,(a*b-c)/depth]}
   const width=a,height=b,cut=c,depth=d,left=s.includes('corner')?0:1;
   const pts=[[left,0],[left,depth],[left+cut,depth],[left+cut,0],[width,0],[width,height],[0,height],[0,left?0:depth]];
   // A central notch returns via (0,0). A corner lacks the left lip.
   if(!left)pts.shift();
   let edge=0,double=0;
   pts.forEach(([x,y],i)=>{const [u,v]=pts[(i+1)%pts.length];edge+=Math.hypot(x-u,y-v);double+=x*v-y*u});
   return [double/2,edge];
 }
 case 31:{
   if(review)return [a*a*(s.includes('same end')?5:6)];
   const wall=numbers(q[0].ask)[0],strip=[a,b,c,d];
   return [strip[(strip.indexOf(wall)+2)%4]];
 }
 case 32:return review?[(b/a-a)/4]:[[a*b,a*c,b*c,a*c,b*c,s.includes('open')?0:a*b].reduce((x,y)=>x+y)];
 case 33:{
   if(!review)return [a*b*b*b];
   const k=Math.round(Math.cbrt(b/a));return [k,k*k];
 }
 case 34:{
   if(!review){
     const [l,w,h,r,t,k,v,limit]=numbers(s),cost=(x,y,z)=>2*(x*y+x*z+y*z);
     const A=l*w*h>=v&&cost(l,w,h)<=limit,B=r*t*k>=v&&cost(r,t,k)<=limit;
     assert.equal(answer(q[1]),A?B?'Both':'Only A':'Neither');
     return [cost(r,t,k)];
   }
   let h=0;
   while(2*a*a+4*a*(h+1)+c<=b)h++;
   return [h,a*a*h];
 }
 case 41:{
   const mode=s.includes('Add four')?0:s.includes('Rotate')?1:2;
   const point=[[a+4,b],[-b,a],[-a,b]][mode];
   if(review)point[0]*=-1;
   return point;
 }
 case 42:{
   const pins=s.includes('opposite')?[0,a/2]:review?[0]:[];
   const matches=f=>Array.from({length:a},(_,j)=>j).filter(j=>pins.every(p=>pins.includes((f(p,j)+a)%a))).length;
   return [matches((x,k)=>x+k),matches((x,k)=>k-x)];
 }
 case 43:
   assert.equal(answer(q[1]).startsWith('Yes'),a===d);
   return [c*d/a];
 case 44:{
   const h2=b*b-(a/2)**2;
   return [review?+(h2>0):h2<0?0:h2===0?1:2,+(h2>0)];
 }
 case 51:{
   if(!review)assert.equal(answer(q[1]),c*b===a*d?'Yes':'No');
   return review?[Math.sqrt(b/a),cent(c*Math.sqrt(a/b))]:[c/a];
 }
 case 52:{
   if(!review)return [Math.sqrt((a-b)*(a+b))];
   const dot=a*a+b*b-c*c;
   assert.equal(answer(q[1]),dot===0?'Right':dot>0?'Acute':'Obtuse');
   return [Math.round(Math.hypot(a,b))];
 }
 case 53:return review?[a+(a-c),b+(b-d)]:[a+(c-a)/2,b+(d-b)/2];
 case 54:{
   const [,baseline,diagonal,,width,factor]=numbers(s);
   const exact=Math.sqrt((diagonal+baseline)*(diagonal-baseline)),copied=width*factor;
   assert.equal(answer(q[2]).startsWith('The two'),exact===copied);
   return [exact,review?exact-copied:copied];
 }
 case 61:{
   const x=(a*a+b*b-(c??b)**2)/(2*a),h=b*b-x*x;
   assert.equal(answer(q[1]),x===a/2&&h>0?'Yes':'No');
   return [h>0?2:h===0?1:0];
 }
 case 62:
   if(!review)assert.equal(answer(q[1]).startsWith('Equal areas'),a*b===c*d);
   return [review?Math.abs(a*b-c*d):2*c+2*d];
 case 63:{
   if(!review)return [a+2*b];
   const radius=numbers(q.at(-1).ask)[0];
   return [a-180,cent((a-180)/360*(2*radius*radius))];
 }
 case 64:{
   const gap=a+b;
   if(review){
     assert.equal(answer(q[2]).startsWith('Yes'),c===90&&d===180+gap);
     return [90-c,180+gap-d];
   }
   return [180+gap,gap];
 }
 default:throw Error('Unknown Geometry case '+n);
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
