'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/linear-algebra.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U01').planets.find(p=>p.id==='U01-P07');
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
test('Linear Algebra matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U01-P07-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Linear Algebra');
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
  assert.equal(samples,181);
});
test('Both draggable tips preserve a faithful square image and reveal collinear failures',()=>{
 const m=lessons.find(m=>label(m)===22);
 const cases=[];
 for(const first of [0,1,2])for(const second of [0,1,2,3]){
   for(const [id,x,v] of [['first',372,first],['second',428,second]]){
     assert.deepEqual(m.drag({x:x/800,y:(222-56*(v-1))/450}),{id,value:v});
   }
   const {rows,model:{a,b}}=m.experiment({first,second});
   const pts=[[0,0],a,[a[0]+b[0],a[1]+b[1]],b];
   const area=pts.reduce((s,[x,y],j)=>s+x*pts[(j+1)%4][1]-y*pts[(j+1)%4][0],0)/2;
   assert.equal(rows[2][1],area);
   assert.equal(rows[3][1],Math.abs(area));
   if(area===0){cases.push([first,second]);assert.match(rows[4][1],/line/)}
   else assert.match(rows[4][1],/plane/);
 }
 assert.deepEqual(cases,[[1,1],[2,3]]);
 assert.equal(m.drag({x:NaN,y:0}),null);
});
test('Check the image model against all omitted singular values, and solve least squares directly',()=>{
 const packet=lessons.find(m=>label(m)===64);
 for(const faint of [0,1])for(let rank=0;rank<4;rank++){
   const {model:{a,b,k,s},rows}=packet.experiment({faint,rank});
   const sq=x=>x*x;
   assert.equal(a.length,64);
   assert(a.every(x=>x>=0&&x<=255));
   assert.equal(a.reduce((v,x)=>v+sq(x),0),s.reduce((v,x)=>v+sq(x),0));
   const loss=a.reduce((v,x,j)=>v+sq(x-b[j]),0);
   assert.equal(loss,s.slice(k).reduce((v,x)=>v+sq(x),0));
   assert.equal(rows.at(-1)[1],loss);
   assert.equal(rows[2][1],(rank+1)*17+' of 52 allowed');
 }
 const fit=lessons.find(m=>label(m)===54);
 for(let height=0;height<3;height++)for(let slope=0;slope<3;slope++){
   const result=fit.experiment({height,slope});
   const e=[3,2,7].map((y,j)=>y-(height+3)-(slope+1)*(j-1));
   assert.equal(result.rows[2][1],e.reduce((x,y)=>x+y));
   assert.equal(result.rows[3][1],e[2]-e[0]);
   assert.equal(result.rows[4][1],e.reduce((v,y)=>v+y*y,0));
 }
});
const guided={
 11:[-2],12:[0,'Each command starts where the previous one ends.'],13:[0],14:[2,'Their directions meet at a right angle.'],
 21:[-1],22:[0,'Every combination with real coefficients'],23:[2],24:[1,'Every combination with real coefficients'],
 31:[2,'Adding the multiple back recovers the original system.'],32:[3],33:[0,'Its own output is zero and the map is linear.'],34:[1,'Its own output is zero and the map is linear.'],
 41:[2],42:[12],43:[1,'Every column is independent of the others.'],44:[1],
 51:[2],52:[8],53:[.1],54:[0,'Residuals are orthogonal to both the ones and x columns.'],
 61:[-2],62:[-1,'A basis of two real eigenvectors'],63:[2],64:[51,'Sum of squared entry errors']
};
// Reconstruct the task from visible measurements. No access to generator helpers.
function solve(n,{scene:s,questions:q},review){
 const ns=numbers(s),[a,b,c,d,e,f,g,h]=ns;
 switch(n){
 case 11:return review?[a-c,b-d]:[c-a,d-b];
 case 12:return review?[(e-a)/c]:[a+c*d,b+c*e];
 case 13:{
   if(review)return [-a*c/b];
   const v=a*c+b*d;
   assert.equal(answer(q[1]),v>0?'Acute':v<0?'Obtuse':'Right');
   return [v];
 }
 case 14:{
   const inner=a*(c-a)+b*(d-b);
   assert.equal(answer(q[2]),inner?'No':'Yes');
   return [c-a,review?-inner/b:inner];
 }
 case 21:return [(e*d-f*c)/(a*d-b*c),f+(review?g:0)];
 case 22:{
   assert.equal(answer(q[1]),b/a===d/c?'One line':'The full plane');
   return [review?c*b/a:a*d-b*c];
 }
 case 23:{
   const height=ns[8],extra=ns[11]||0;
   assert.equal(answer(q[1]),extra?'Yes':'No');
   const span=height||extra?3:2;
   return [review?4-span:span];
 }
 case 24:{
   const north=s.includes('down the north');
   if(!review)assert.equal(answer(q[1]),north&&h?'No':'Yes');
   return review?[2,h/d,g/e]:[north?1:2];
 }
 case 31:{
   const r=d-a*e,k=c-b;
   assert.equal(answer(q[2]),k?'One solution':r?'No solution':'Infinitely many solutions');
   return [r,review?a*b-d:r/k];
 }
 case 32:return [a-b-Number(review)];
 case 33:{
   if(review)assert.equal(answer(q[1]),a*f===e*b?'Yes':'No');
   return [review?e*b/a:-c*e/a];
 }
 case 34:{
   const z=review?d-c:d;
   const [x,y,v,u,w,t]=numbers(answer(q[2]));
   assert.equal(x+a*v,b);assert.equal(y-v,c);assert.equal(u+a*t,0);assert.equal(w-t,0);
   return [b-a*z,review?z:c+z];
 }
 case 41:return review?[-a*d,c]:[-d,a*c];
 case 42:{
   const v=(b*e-d*c)*(review?-1:1);
   assert.equal(answer(q[2]),v===0?'The patch collapses.':v>0?'Preserved':'Reversed');
   return [v,a*Math.abs(v)];
 }
 case 43:{
   assert.equal(answer(q[2]),b?'One solution':d?'No solution':'Infinitely many solutions');
   return [c/a,1+Number(b!==0)];
 }
 case 44:return [-c,a*b-c];
 case 51:{
   const t=(a*c+b*d)/(c*c+d*d);
   return [t,(a-t*c)**2+(b-t*d)**2];
 }
 case 52:{
   const mean=ns.reduce((x,y)=>x+y)/ns.length;
   const cost=t=>ns.reduce((v,x)=>v+(x-t)**2,0);
   return [mean,review?cost(mean+numbers(q[1].ask)[0])-cost(mean):cost(mean)];
 }
 case 53:{
   const small=b/c,delta=f/g;
   return [Math.round(1000*delta/small),Math.round((delta/small)/(delta/a))];
 }
 case 54:{
   const xx=[a,c,e],yy=[b,d,f];
   const slope=(f-b)/(e-a),offset=(b+d+f)/3;
   const r=yy.map((v,j)=>v-offset-(slope+Number(review))*xx[j]);
   return [slope,offset,r.reduce((sum,x,j)=>sum+x*(review?xx[j]:x),0)];
 }
 case 61:{
   const value=review?c/a:(a*e+b*f)/e;
   return [value,review?b*value**3:e*value**2];
 }
 case 62:{
   if(review){
     assert.equal(answer(q[1]).startsWith('Yes'),!b);
     return [b?1:2];
   }
   let x=h+ns[10],y=h-ns[10];
   for(let j=0;j<g;j++)[x,y]=[(x+3*y)/2,(3*x+y)/2];
   return [x,y];
 }
 case 63:return review?[Math.sqrt(a),Math.sqrt(a*b)]:[Math.abs(a),Math.abs(a*b)];
 case 64:{
   const cost=k=>k*(a+b+1),loss=k=>[c,d,e,f].slice(k).reduce((v,x)=>v+x*x,0);
   let k=0;
   while(k<4&&(review?loss(k)>g:cost(k+1)<=g))k++;
   return [k,review?cost(k):loss(k)];
 }
 default:throw Error('Unknown linear algebra case '+n);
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
