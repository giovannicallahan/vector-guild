'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/plant-ecology.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U05').planets.find(p=>p.id==='U05-P05');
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
test('Plant Ecology matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U05-P05-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Plant Ecology');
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
  assert.equal(samples,157);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const round=x=>Number((x+1e-12).toFixed(2));
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={11:[-7],12:[60],13:[8],14:['Equal'],21:[30],22:[3],23:[4],24:['B and C'],
 31:['Later presence across several records'],32:['Lower near shrub'],33:['Opposite signs'],34:[2],41:['Increase'],42:[6],43:['At baseline'],44:['Same-site record'],
 51:['On the boundary'],52:[5],53:['B'],54:[8],61:[4],62:[25],63:[4],64:[50]};
const inference='Other site differences could matter',compare='To compare like measurements',arrive='Seeds may not have arrived';
const matched='Both conditions change along the route',absent='No, dispersal or observation can limit records',spatial='Nearby observations may share site conditions';
const combined='Once',neighbors='One neighbor improves another’s outcome',season='Location and seasonal cycles can mask change';
const xy=(x,y)=>x===y?'Equal':x>y?'A':'B';
const delta=x=>x===0?'No change':x>0?'Increase':'Decrease';
const rel=x=>x===0?'At baseline':x>0?'Above baseline':'Below baseline';
const rows=(n,a,b)=>lesson(n).experiment({a,b}).rows.map(r=>r[1]);
test('Independently rasterize crown and scenario footprints and distinguish missing records from zero',()=>{
 for(const v of states(lesson(12))){
   const left=new Set(),right=new Set();
   for(let i=0;i<50;i++){
     if(i%10<4)left.add(i);
     if(i%10>=4-v.a&&i%10<8-v.a)right.add(i);
   }
   const union=new Set([...left,...right]),r=rows(12,v.a,v.b);
   assert.equal(r[2],union.size);
   assert.equal(r[1],left.size+right.size-union.size);
   assert.equal(parseFloat(r[3]),union.size*2);
 }
 for(const v of states(lesson(54))){
   const counts=[0,0,0];
   for(let j=0;j<40;j++){
     const p=j%10;
     const n=Number(p>v.a&&p<=v.a+5)+Number(p>v.b+1&&p<=v.b+6);
     counts[2-n]++;
   }
   assert.deepEqual(rows(54,v.a,v.b),counts);
 }
 assert.equal(rows(63,1,1).at(-1),'Unknown');
});
test('All three stations distinguish the two gradients. All hillside and plot weights preserve denominators',()=>{
 const pairs=[[8,5,7,4],[8,5,7,7],[5,5,4,7]];
 for(const {a,b} of states(lesson(24))){
   const r=rows(24,a,b);
   assert.deepEqual(r.slice(0,2).flatMap(numbers),pairs[a]);
   assert.equal(r[3],['Neither','Moisture','Shade'][a]);
 }
 for(const {a,b} of states(lesson(62))){
   const r=rows(62,a,b);
   close(parseFloat(r[2]),r[1]*100/8);
   close(parseFloat(r[3]),100*r[1]*(b?3:1)/32);
 }
 for(const {a,b} of states(lesson(64))){
   const r=rows(64,a,b),points=Array(b?1:2*a+1).fill(20).concat(80);
   close(parseFloat(r[1]),round(points.reduce((z,x)=>z+x)/points.length));
 }
 for(const m of lessons.filter(m=>m.drag))for(let i=0;i<=100;i++){
   const {id,value}=m.drag({x:i/100,y:.5,values:{}});
   assert.equal(id,'a');assert(value>=0&&value<m.controls[0].options.length&&Number.isInteger(value));
 }
});
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c,d,e,f,g,h,k]=ns;
 switch(n){
 case 11:return [b-c+(d||0),'One reading at dawn and the other at noon',inference];
 case 12:return [rev?a-b-c+d:b+c-d,combined];
 case 13:return [a-b-(c||0),'The sampled surface composition'];
 case 14:{
   const duplicates=rev?e/5:0;
   return [xy(a/b,(d-duplicates)/(e-duplicates)),d-duplicates,'B',compare];
 }
 case 21:return [rev?a*c/100:a-b,'Other conditions and resource demand remain unknown'];
 case 22:return [a+b-c+(rev?2:0),'A final water store index'];
 case 23:return [rev?a/2-b:a-b,'Only a fraction may be accessible'];
 case 24:{
   const v=[[a,b,c],[d,e,f],[g,h,k]],column=rev?1:0;
   const [[x,y]]=[[0,1],[0,2],[1,2]].filter(([x,y])=>v[x][column]===v[y][column]);
   return ['ABC'[x]+' and '+'ABC'[y],Math.max(v[x][2],v[y][2]),inference,matched];
 }
 case 31:return [a-b-(c||0),arrive,absent];
 case 32:{
   const x=a-Number(rev);
   return [x===b?'Same':x>b?'Higher near shrub':'Lower near shrub',x,neighbors,inference];
 }
 case 33:{
   const x=a+Number(rev);
   return [Math.min(b,c)>x?'Both higher':Math.max(b,c)<x?'Both lower':'Opposite signs',b+c,'A cost to each participant',inference];
 }
 case 34:{
   const x=a*b/100,y=c*d/100;
   assert(y>x&&((c===a)!==(b===d)));
   return [c>a?'More arrivals':'Higher retained share',rev?y-x:y,'Arrival count and subsequent retention both matter',inference];
 }
 case 41:return [delta(rev?b-c:c-b),rev?a-c:c,'No, history and local conditions can alter it'];
 case 42:return [a*(rev?b-c:c),'Severity measures loss within an affected cell'];
 case 43:return [rel(rev?(c-d)-(a-b):c-a),c-d,'No, different groups can sum to that total'];
 case 44:{
   const age=s.includes('Interpret the age');
   return [age?'Chronosequence':'Same-site record',(age?b:c)-a,...(rev?[Math.sign(b-a)===Math.sign(c-a)?'Yes':'No']:[]),'Sites at different ages represent comparable histories'];
 }
 case 51:{
   const high=rev?g:d;
   const status=e<a||e>b||f<c||f>high?'Outside':e===a||e===b||f===c||f===high?'On the boundary':'Inside';
   return [status,(a+b)/2,absent,'The conditions spanned by the records'];
 }
 case 52:return [a-b-(c||0),absent,'Occupied places can be a subset of suitable places'];
 case 53:return [a+c+Number(rev),c<b?'Yes':'No','Other conditions and future persistence remain uncertain'];
 case 54:{
   const exclusive=a+b-2*d,union=exclusive+d;
   return [rev?c-union:exclusive,union,'A result depends on which scenario is used',absent];
 }
 case 61:return [a,a*b*(rev?2:1),spatial];
 case 62:return [b*c,rev?100*b*c/(4*a):100*b/a,'Tiny patches can occur in many plots'];
 case 63:return [rev?d:c,rev?d-b:c-a,season];
 case 64:{
   const estimate=rev?(b+d)/2:(a*b+c*d)/(a+c);
   return [a+c,estimate,xy(estimate,e),'Its mean gets the same weight as each other hill',spatial];
 }
 default:throw Error('Missing ecology case '+n);
 }
}
test('Recompute numerical keys from 48,000 prompts and check conceptual decisions',()=>{
 for(const m of lessons){
   assert.deepEqual(m.guide.map(answer),guided[label(m)],m.id);
   const scenes=new Set();
   for(const stage of ['transfer','advanced']){
     let last=null;
     for(let i=0;i<1000;i++){
       const p=m[stage](i);
       if(i<100){
         assert(!scenes.has(p.scene),m.id+' repeated '+p.scene);
         scenes.add(p.scene);
         if(i<12){
           const answers=p.questions.map(answer);
           assert.notDeepEqual(answers,last,m.id+' repeated '+stage+' key at round '+i);
           last=answers;
         }
       }
       assert.deepEqual(m[stage](i),p);
       assert.deepEqual(p.questions.map(answer),solve(label(m),p,stage==='advanced').map(x=>x===0?0:x),m.id+' '+p.scene);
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
