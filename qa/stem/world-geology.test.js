'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/geology.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U11').planets.find(p=>p.id==='U11-P01');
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
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|<pattern|<g\s+opacity|@|<script|<foreignObject|href=|\son[a-z]+=|url\((?!#)/i);
  for(const [,id] of svg.matchAll(/url\(#(\w+)\)/g))assert(svg.includes('id="'+id+'"'));
};
test('Geology matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U11-P01-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Geology');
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
  assert.equal(samples,144);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={11:['Quartz'],12:['Calcite'],13:[6],14:['Halite'],21:['Igneous'],22:['Sandstone'],23:['Metamorphic'],24:['Metamorphic'],31:['A'],32:['The beds'],33:[30],34:[25],41:[30],42:[15],43:[25],44:[5],51:['Chemical weathering'],52:['No'],53:[7],54:[2],61:[4],62:[14],63:[12],64:[1]};
const yn=p=>p?'Yes':'No';
test('Exposed beds, cuts, radioisotopes, plate rates and residuals at every control stop',()=>{
 for(const {a,b} of states(lesson(31))){
   const read=n=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
   const actual=read(31);
   assert.equal(['left','center','right'].map(x=>actual['Exposed '+x]).join(''),b?['CCC','DCB','DCA'][a]:'DDD');
   assert.equal(read(32).Residual,b?0:a);
   assert.equal(read(32)['Intrusion offset'],b||!a?'None':'Visible');
   assert.equal(read(33).Remaining,64/2**(a+1));
   assert.equal(parseInt(read(33).Time),(a+1)*(b?25:10));
   assert.equal(read(34)['Strictly inside'],yn(a<2&&(a||!b)));
   const half=(20+10*a)/(b+1);
   assert.equal(parseFloat(read(41)['One flank']),half);
   assert.equal(parseFloat(read(41)['Full rate']),2*half);
   assert.equal(read(64)['A fits'],yn(Math.abs(a-2)<=b+1));
   assert.equal(read(64)['B fits'],yn(a<=b+1));
 }
});
const mineral=s=>s.includes('right-angle')?'Halite':s.includes('oblique')?'Calcite':'Quartz';
const gap='Erosion or a pause in deposition';
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c,d,e,f]=ns;
 switch(n){
 case 11:return [s.match(/Halite|Calcite|Quartz/g)[c>d?0:1],(c>d?a:b)-Number(rev),'Greater scratch resistance'];
 case 12:return [mineral(s),a+b+(c||0),ns.length];
 case 13:return [(a-(rev?2:0))*(s.includes('cubes')?4:6),'An intact crystal grown into open space'];
 case 14:return [mineral(s),a-b,'Different minerals can share an individual clue'];
 case 21:return [a>b?'A':'B',Math.abs(a-b)/(c||1),'More time to grow during slower cooling'];
 case 22:{
   const size=b/(rev?2:1);
   return [size<.0625?'Mudstone':size<2?'Sandstone':'Conglomerate',a-c,'Compaction and cementation'];
 }
 case 23:return [a/(b+Number(rev))>c/(d+Number(rev))?'A':'B',b-a+Number(rev),'Preferred alignment of minerals under directed stress'];
 case 24:return [s.includes('from a melt')?'Igneous':s.includes('cement')?'Sedimentary':'Metamorphic',a-b-Number(rev),'Similar appearances can follow different histories'];
 case 31:return [a-c,a-c-(rev?.5:0),gap];
 case 32:return [s.includes('seals')?'Intrusion':'Fault movement',b-a-(c||0)];
 case 33:{
   const halves=Math.log2(a/b);
   return [halves,halves*(c+(d||0)),'The modeled system remained closed after the clock started'];
 }
 case 34:return [yn(c<a+(d||0)&&c>b),a+(d||0)-b,gap];
 case 41:return [(a+b)/c,'One flank supplies half the full rate'];
 case 42:return [a-b,'One plate descends beneath another'];
 case 43:return [Math.abs(a-b),a+(c||0),'Parallel to the boundary'];
 case 44:{
   const old=a/b,recent=d-(e||0)-c;
   return [old,recent,old<recent?'Higher':old>recent?'Lower':'Equal','No, different histories can give matching averages'];
 }
 case 51:return [s.includes('splits')?'Physical weathering':s.includes('forms new')?'Chemical weathering':'Erosion',a-b-Number(rev)];
 case 52:{
   const moves=d+(e||0)>=b;
   return [yn(moves),c+(moves?a:0),'Shape, cohesion and local flow can alter entrainment'];
 }
 case 53:return [b-c+(d||0),a+b-c+(d||0),'Inputs exceed outputs over the interval'];
 case 54:return [a*[b,c,d].filter(z=>z>e+(f||0)).length,3*a,'No, supply and setting can also change the texture'];
 case 61:return [a/b+(d||0),a/c-a/b,'P motion is parallel to travel, S motion transverse'];
 case 62:return [a+b*d/c-(e||0),'A geometric assumption supported by observations'];
 case 63:return [(a-(c||0))*b/2,'No, several speed and depth pairs can agree'];
 case 64:{
   const x=a+2*b/c,y=a+2*b/d,left=Math.abs(x-e)<=f,right=Math.abs(y-e)<=f;
   assert(left||right);
   return [x,y,left&&right?'Both':left?'A only':'B only','An independent constraint on wave speed'];
 }
 default:throw Error(n);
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
         if(i<1000){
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
