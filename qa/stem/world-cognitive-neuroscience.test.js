'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/cognitive-neuroscience.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U08').planets.find(p=>p.id==='U08-P03');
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
test('Cognitive Neuroscience matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U08-P03-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Cognitive Neuroscience');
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
  assert.equal(samples,140);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={11:[-3],12:[85],13:[1],14:[3],21:[140],22:[5],23:[2],24:[200],31:['Left'],32:[4],33:['Yes'],34:[-4],41:[55],42:[42],43:[4],44:[12],51:[2],52:[20],53:[3],54:[3],61:[60],62:[.005],63:[3],64:[50]};
test('Independent event windows, averaging cells, overlap, conditional frequency and family controls',()=>{
 const read=(n,a,b)=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
 for(const {a,b} of states(lesson(24))){
   const e=read(21,a,b),slow=read(22,a,b),p=read(23,a,b),dual=read(24,a,b);
   assert.equal(parseInt(e['Electrical peak'])-parseInt(e.Flash),100*(b+1));
   assert.equal(parseInt(slow['Response peak'])-parseInt(slow.Event),b?6:4);
   assert.equal(numbers(p['Cell means']).reduce((x,y)=>x+y)*(1<<a),16);
   assert.equal(parseInt(dual.Gap),100*(a+1));
   const t=read(53,a,b);
   assert.equal(t.Both,[1,2,3][a]);
   assert.equal(t['Either or both'],8-t.Both);
   const f=read(61,a,b);
   close(parseFloat(f['Recall given flag']),100*(b?5:8)/((b?5:8)+2+3*a),.051);
   assert.equal(read(62,a,b)['Meets cutoff'],(b?.008:.004)<=.05/(5*2**a)?'Yes':'No');
   assert.equal(read(64,a,b)['Meets cutoff'],a===2?'No':'Yes');
 }
});
const yn=k=>k?'Yes':'No';
const timing='Time-locked electrical records';
const descriptive='A difference between the conditions';
const sign=(x,y)=>x===y?'Equal':x>y?'Higher':'Lower';
function solve(n,{scene:s},rev){
 const [a,b,c,d,e,f]=numbers(s);
 switch(n){
 case 11:return [rev?b-d-a+c:a-b,descriptive];
 case 12:{const x=rev?a-d:d,y=rev?a-e:e;return [c>b?'Slower with fewer errors':x<y?'Faster with more errors':'Faster with fewer errors',y,c-b];}
 case 13:{const p=Number(s.includes('a ring')),k=Number(s.includes('right key'));return [p&&k?'Both':p?'Picture only':'Button only',(a-Number(rev))*(p+k)];}
 case 14:return ['Same image and key',a-b-(d||0),descriptive];
 case 21:return [b-a-(c||0),timing];
 case 22:return [a+b-(c||0),'A peak in a blood oxygen dependent signal'];
 case 23:return [rev?(a+b+c+d)/4:(a+b)/2,'The arrangement of values inside it'];
 case 24:{const t=a*1000+(rev?b:0);return [t+c,t+1000*d,timing,'The delayed responses overlap in time'];}
 case 31:return [(b>a)!==rev?'Left':'Right',Math.abs(b-a)];
 case 32:{const delta=rev?c-d:a-b;return [delta>0?'Ventral':'Dorsal',delta,'A relative response under those conditions'];}
 case 33:return [yn(s.includes('test shows a circle')),b+(d||0),'Use previously unseen views of the objects'];
 case 34:{const x=rev?(c+e-d-f)/2:c-d;return [x,yn((a-b)*x<0),'Different relative sensitivities in this comparison'];}
 case 41:return [b-(d||0)-a,c-b+(d||0),'It separates benefit from cost against a reference'];
 case 42:return [c+(e||0)/2-a,sign(d,b),'A time difference can coincide with a change in accuracy'];
 case 43:{const x=rev?(c+d)/2:c;return [Math.abs(x-a)<Math.abs(x-b)?'Circle':'Triangle',x-a,'The pair response moves closer to that item’s solo response'];}
 case 44:{const x=rev?(c+d)/2:c;return [x-b,yn(x<a),'A location cue might also predict which key to press'];}
 case 51:return [(a+b+(e||0))/(rev?3:2)-(c+d)/2,'An association with later success'];
 case 52:return [a-b,100*b/a,100*d/c,'A tendency to answer old can raise both'];
 case 53:{const both=a+b-(rev?c-d:c);return [both,a-both,'Some recorded responses co-occur'];}
 case 54:return ['Old hits versus old misses',a-b-(d||0)/2,'Confidence and response demands can differ'];
 case 61:{const n=c+(rev?b-d:d);return [n,c*100/n,'No, other tasks can produce similar responses'];}
 case 62:{const x=rev?(a+b)*c:a*b;return [x,yn(x<=(rev?d:c)),'More tests create more opportunities for false flags'];}
 case 63:return [rev?b-a:a-b,rev?d-c:c-d,yn((a-b)*(c-d)>0),'Complementary timing and regional evidence'];
 case 64:{const n=d+e+(f||0);return [n,d*100/n,a<=c/b?'Reported contrast meets the planned family rule':'Reported contrast falls short of the planned family rule','The flag also occurs during other tasks'];}
 default:throw Error('Missing evidence check '+n);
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
