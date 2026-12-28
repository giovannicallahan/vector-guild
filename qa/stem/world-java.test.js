'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/java.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U06').planets.find(p=>p.id==='U06-P02');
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
test('Java matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U06-P02-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Java');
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
  assert.equal(samples,168);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={
 11:['String'],12:[17],13:['Admit'],14:[1],21:[8],22:[9],23:['Skipped'],24:[0],
 31:[17],32:[11],33:['false'],34:['Rejected'],41:['implements'],42:['The referenced policy'],43:[11],44:['A'],
 51:['Yes, by boxing'],52:[2],53:[12],54:[3],61:['Use fallback'],62:[5],63:['Fail'],64:[12]
};
const rows=(n,a,b)=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
test('The caller keeps its reference through mutation, rebinding, return and a pinned comparison',()=>{
 for(const {a,b} of states(lesson(32))){
   const r=rows(32,a,b);
   assert.equal(r['Caller m.time()'],a>0&&!b?11:8);
   assert.equal(r['Parameter p'],a===2?'Frame ended':a&&b?'Mission B':'Mission A');
 }
 const m=lesson(32);
 let s=R.initial(m);
 for(const e of [{type:'predict',idea:0,reason:0,confidence:1},{type:'set',id:'a',value:1},{type:'pin'},{type:'set',id:'b',value:1}]){
   s=R.reduce(m,s,{...e,at:5});
 }
 assert.equal(s.pin?.b??s.pinned?.b,0);
 assert.equal(s.values.b,1);
 assert.equal(rows(24,0,0).Outcome,'Exception at index 0');
 assert.equal(rows(24,0,1).Outcome,'0');
 assert.equal(rows(24,2,1).Outcome,'18');
});
test('Interleavings independently partition into reads-before-writes and serialized updates',()=>{
 const orders=new Set();
 for(const {a,b} of states(lesson(64))){
   const r=rows(64,a,b),ord=r['Event trace'].split(', ').map(s=>s[0]).join('');
   orders.add(ord);
   assert.equal(r['Final count'],b||ord[0]===ord[1]?12:11);
   assert.equal(r['Orders reaching expected'],(b?6:2)+' of 6');
 }
 assert.equal(orders.size,6);
});
const sum=a=>a.reduce((z,t)=>z+t,0);
const policy=(name,a,b)=>name==='Early'?Math.min(a,b):Math.max(a,b);
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c,d,e]=ns;
 switch(n){
 case 11:return [s.includes('int t')&&!Number.isInteger(a)?'Rejected':'Accepted',Math.trunc(rev?b:a),'An assignment must be compatible with int'];
 case 12:return [rev?a*(c-1):a+b*c,'Multiplication has higher precedence'];
 case 13:{const x=a+Number(s.includes('t++'));return [(s.includes('<=')?x<=b:x<b)?'Admit':'Wait',x,'Only the else arm runs'];}
 case 14:return [Math.trunc(a/60),a/60,...(rev?[Math.trunc(a/60)]:[]),'The operand types after numeric promotion'];
 case 21:{const t=b+(s.includes('t = delay')?a:0);return [t,(rev?t:b)+a,'It updates its local copy'];}
 case 22:{const j=rev?3-e:e;return [ns[j],j,'a.length'];}
 case 23:return [b<0||b>=a&&!s.includes('<=')?'Skipped':b>=a?'Index exception':'Read element',a-1,'A false left operand skips the right operand'];
 case 24:{const arr=numbers(s.match(/int\[\] a = {([^}]+)}/)[1]),strict=s.includes('length - 1');return [0,sum(strict?arr.slice(0,-1):arr),strict?'No':'Yes','Start at zero and test i < a.length before reading'];}
 case 31:return [s.includes('this.t')?ns.at(-1):rev?a:0,'The current object’s field'];
 case 32:return [a+(s.includes('p = new')?0:b)+(rev?1:0),'Yes','The reference value'];
 case 33:{const same=s.includes('String b = a;'),text=s.match(/"[^"]+"/g);return [String(same),String(same||text[0]===text[1]),'a.equals(b)'];}
 case 34:return [c<b||c===b&&s.includes('e <= s')?'Throws':'Creates a slot',b+1,'e <= s'];
 case 41:return [s.includes('Math.min')?Math.min(a,b):Math.max(a,b),rev?'No, it reduces access.':'No, names may differ.','p.choose(a, b) is a valid call for int arguments'];
 case 42:{const rule=s.includes('Policy p = new Early')?'Early':'Late';return [rule,policy(rule,a,b),'It holds a policy and can delegate to it'];}
 case 43:{const names=Array.from(s.matchAll(/new (Early|Late)\(\)/g),v=>v[1]);return [policy(names.at(-1),a,b),names[0],'The actual receiver object'];}
 case 44:{const first=s.endsWith('Earliest.')?a<=c:b<=d;return [first?'A':'B',first?a+b:c+d,'Both policies implement the same choose operation','The actual receiver object'];}
 case 51:{const type=s.match(/List<(\w+)>/)[1],arg=s.match(/q\.add\(([^)]+)\)/)[1],kind=arg.startsWith('"')?'String':arg==='true'?'boolean':'int';return [type==='Object'||type==='String'&&kind==='String'||type==='Integer'&&kind==='int'?'Accepted':'Rejected',kind,'The element type'];}
 case 52:{const map=new Map();for(const [,key,val]of s.matchAll(/"([AB])"\)?, (\d+)/g))map.set(key,+val);return [map.get('A'),map.size,'The value for that key is replaced'];}
 case 53:{const arr=ns.slice(0,4).filter(x=>s.includes('>=')?x>=e:x>e);return [sum(arr)*(s.includes('* 2')?2:1),arr.length,'The terminal sum operation'];}
 case 54:return [a-Number(s.includes('corrected key')),2+Number(c>0),a+b+c,'Long'];
 case 61:return [s.includes('h"')?s.includes('catch (NumberFormat')?'Use fallback':'Exception escapes':'Return parsed value',c,'NumberFormatException'];
 case 62:case 64:{
   const actions=s.match(/[AB] (?:write|read)/g);
   assert.equal(actions.length,4);
   const serial=actions[0][0]===actions[1][0];
   const final=a+(serial?2:1);
   if(n===62)return [final,...(rev?[a+1]:[]),'The read and write can be separated'];
   const k=b||0;
   return [final+k,a+2+k,serial?'Yes':'No','One AtomicInteger.incrementAndGet() call','The required behavior'];
 }
 case 63:return [a===c?'Fail':'Pass',a,'The required behavior'];
 default:assert.fail(n);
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
