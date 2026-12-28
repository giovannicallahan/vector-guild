'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/computer-vision.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U07').planets.find(p=>p.id==='U07-P04');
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
test('Computer Vision matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U07-P04-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Computer Vision');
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
  assert.equal(samples,152);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={11:[6],12:[90],13:[180],14:[50],21:[20],22:[-60],23:[9],24:[80],31:[0],32:[4],33:[4],34:['Left'],41:[12],42:[50],43:[2],44:[50],51:[2],52:[95],53:[3],54:[50],61:[2],62:[60],63:[12],64:[-20]};
test('Independent filters and held-out cases, including the overlapping duplicate',()=>{
 const rows=(n,a,b)=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
 for(const {a,b} of states(lesson(24))){
   assert.equal(rows(24,a,b)['Raw correlation'],[[160,0,-160],[0,160,0]][b][a]);
   assert.equal(rows(23,a,b)['Sum'],[[7,-7],[7,14],[21,21]][a][b]);
   const v=rows(43,a,b);
   assert.deepEqual([v['True positives'],v['False positives'],v['Missed objects']],a===0||a===1&&b?[2,1,1]:[3,0,0]);
   assert.equal(rows(61,a,b)['Test frames on new terrain'],[4,0,2][a]);
 }
 const r=rows(52,0,0);
 assert.deepEqual([r['Pixel accuracy'],r['Foreground recall'],r['Foreground IoU']],['98%','0%','0%']);
});
const compare=(x,y)=>x>y?'Higher':x<y?'Lower':'Equal';
const rare='Background pixels can dominate the denominator';
const split='Assign whole regions to separate development and test sets';
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c,d,e,f]=ns;
 switch(n){
 case 11:return [a*(c+(e||0))+d+(f||0),a-1,'Increase the row index by one'];
 case 12:{
   const x=[a,b,c];
   if(rev)x[x.indexOf(Math.max(...x))]-=d;
   return [['Red','Green','Blue'][x.indexOf(Math.max(...x))],Math.max(...x),'The second'];
 }
 case 13:return [Math.ceil((a-f)/(rev?4:2)),f?c:b,'Only one phase of the pattern is sampled'];
 case 14:return [a,(a+b+c+d)/4,a+b+c+d>=4*e?'Yes':'No','Yes, it can be skipped or diluted below a threshold'];
 case 21:{const sum=9*a+b*(rev?2:1);return [sum,sum/9,'Equal weights whose sum is one'];}
 case 22:return [rev?a-c:c-a,Math.abs(a-c),'Positive'];
 case 23:return [a*d+b*e+c*f,a*f+b*e+c*d,'Convolution reverses the kernel before the sliding dot product'];
 case 24:return [rev?0:4*(c-a),rev?4*(c-a):0,'Across columns, from left to right'];
 case 31:{
   const y=[0,1,2].map(j=>Math.max(0,(rev?-1:1)*(ns[j+1]-ns[j])));
   return [Math.max(...y),y.indexOf(Math.max(...y)),'A response at the corresponding input window'];
 }
 case 32:return [Math.max(a,b,c,d),(a+b+c+d)/4,'The location of the strongest response within that window'];
 case 33:return [a-d-1,rev?b-c-1:c,'Reflect its column using the same image width'];
 case 34:return [rev?a:a-b,rev?a-b:a,0,'When the target meaning survives that transform'];
 case 41:{const w=c-a-(e||0);return [w,w*(d-b),'Right edge minus left edge'];}
 case 42:{const area=(a-c)*(b-(d||0));return [area,2*a*b-area,'The combined area with overlap counted once'];}
 case 43:return [b,c+(d||0),a-b,'One'];
 case 44:return [b+c,a-d,compare(d,b),compare(d*c,b*(e||0)),'Matched references divided by all reference objects'];
 case 51:return [a-c,b-c,a+b-c,'Pixels marked foreground by both maps'];
 case 52:{const correct=a-(rev?b/2:b);return [correct,100*correct/a,rev?50:0,rare];}
 case 53:return [rev?b:b-c,b+c,rev?c/2:c,'A local edge displacement can hide within a large interior'];
 case 54:return [a-b+c-d,compare(c,d),100*c/b,b+d,'Foreground overlap and misses alongside accuracy',rare];
 case 61:return [a-c,(a-c)*b,split];
 case 62:return [c+(d||0),100*(c+(d||0)-b)/a,'Use paired versions of each source and change only brightness'];
 case 63:return [a-b,a-c,compare(a-b,rev?d:a-c),'It indicates attribution under that method, with no causal proof'];
 case 64:{const k=c+(e||0),p=100*k/(d+(f||0));return [k,p,p-100*a/b,'Other regions may differ even with many frames from this one',split];}
 default:throw Error('Missing vision check '+n);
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
