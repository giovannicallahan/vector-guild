'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/search-planning.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U07').planets.find(p=>p.id==='U07-P01');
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
test('Search and Planning matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U07-P01-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Search and Planning');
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

const guided={
 11:[8],12:[3],13:['Goal met'],14:[4],21:['B'],22:[2],23:[5],24:[2],
 31:['A'],32:[7],33:[0],34:[5],41:[2],42:[4],43:[2],44:[2],
 51:[6],52:[5],53:[7],54:['A'],61:[25],62:[3],63:[5],64:[6]
};
const yn=v=>v?'Yes':'No';
const rows=(n,a,b)=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
const prop='No current value of the other variable is compatible';
const future='Exclude it from the difference in future values';
const greater=(x,y,keys=['A','B'])=>x===y?'Tie':keys[+(x<y)];
const expect=(p,x,y)=>(p*x+(100-p)*y)/100;
test('Independent expansion traces and paid route costs under both terrains and all guide choices',()=>{
 const unit=[['S, A, B',2],['S, B, C',3],['S, A, B',2]],steep=[['S, A, B',8],['S, B, C',4],['S, A, B, C',4]];
 for(const {a,b} of states(lesson(24))){
   const [expanded,price]=(b?steep:unit)[a],r=rows(24,a,b);
   assert.equal(r['Expanded in order'],expanded);assert.equal(r['Peak waiting states'],2);assert.equal(r['Route cost'],price);
 }
 for(const {a,b} of states(lesson(31))){
   const r=rows(31,a,b),goA=[1,2,6][a]<=[2,1][b];
   assert.equal(r['Route cost'],goA?8:4);assert.equal(r['Expanded in order'],goA?'S, A':'S, B, C');
 }
 for(const {a,b} of states(lesson(32))){
   const r=rows(32,a,b);
   assert.equal(r['Route cost'],b===1||a>0?4:8);
   assert.equal(r['Expanded in order'],b?a===2?'S, B, C':'S, A, B, C':a===0?'S, A':'S, B, C');
 }
 for(const {a,b} of states(lesson(34))){
   const r=rows(34,a,b);
   assert.equal(r.Overestimates,a===2?'B':'None');
   assert.equal(r['Route cost'],!b&&!a?8:4);
 }
});
test('Counterfactual policy changes, dead domains and weather updates',()=>{
 assert.equal(rows(42,2,0)['First solution'],'None');
 assert.equal(rows(43,2,1)['A with support'],'Empty');
 assert.equal(rows(44,2,0)['Complete schedules'],0);
 assert.equal(rows(54,1,0)['Active choice'],'B');
 assert.equal(rows(54,1,1)['Active choice'],'A');
 for(const {a,b} of states(lesson(64))){
   const clear=[4,6,8][a],ref=(clear*10-(10-clear)*2)/10-b*2;
   close(rows(64,a,b)['Switch to long, net'],ref);
   assert.equal(rows(64,a,b).Decision,greater(ref,4,['Switch','Stay']));
 }
});
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c,d,e,f,g,h]=ns;
 switch(n){
 case 11:{const other=b*(c||1);return [a*other,other,'When a difference changes future actions or goal status'];}
 case 12:{const source=a+(e||0);return [[b,c].filter(x=>x<=source).length,source-b,'An outgoing arrow whose cost fits the remaining charge'];}
 case 13:{const deadline=a-Number(s.includes('strictly'));return [deadline,yn(s.includes('arrives at G')&&b<=deadline),'At G and arrival ≤ deadline'];}
 case 14:{const x=a+b,y=c+d+e+(rev?f:0);return [x,y,[x,y].filter(x=>x<=ns.at(-1)).length,'Sum its leg costs and compare with available energy'];}
 case 21:return [rev?c:a,rev?e:b,4,'Discovered candidates still waiting for selection'];
 case 22:return [a*b+c+1,a,'When another state variable changes the available moves'];
 case 23:{const x=a+b,y=c+d+(e||0);return [x,Math.min(x,y),greater(y,x,['Via A','Via B']),'When the goal is selected at minimum accumulated cost'];}
 case 24:{const x=a+c,y=b+d+e;
   // On both maps A and B are expanded before G. On the weighted map C also precedes G.
   return [x,Math.min(x,y),3+Number(b+d<x),3,'How often successors were generated before accepting the goal'];}
 case 31:{const A=b+(e||0)<=d;return [A?'A':'B',A?a:c,'The estimated cost from this state to the goal'];}
 case 32:{const x=a+b+(e||0),y=c+d;return [x,y,greater(y,x),'Paid cost g plus remaining estimate h'];}
 case 33:{const exact=Math.min(...ns.slice(0,-1)),gap=ns.at(-1)-exact;return [exact,gap,yn(gap<=0),'It never exceeds the cheapest remaining cost at any state'];}
 case 34:{const best=Math.min(a+b,c+d),over=[e>best,f>b,g>d,h>0].filter(Boolean).length;return [best,over,yn(!over),'No, admissibility still fails'];}
 case 41:{const first=Math.max(a,c+Number(rev));return [first,b-first+1,'Only slots allowed by both rules'];}
 case 42:{const x=[a,b,c],first=x.find(v=>v!==d&&v!==e);return [first,x.indexOf(first),'Undo the tentative choice and try another'];}
 case 43:{const A=[a,b,c,d],B=ns.slice(4),valid=A.filter(x=>B.some(y=>y>x));return [Math.max(...valid),4-valid.length,prop];}
 case 44:{const A=ns.slice(Number(rev),3),B=ns.slice(3),all=A.flatMap(x=>B.flatMap(y=>x===y?[]:[[x,y]]));return [all.length,...all[0],'Each has an allowed slot and the slots differ',prop];}
 case 51:{const i=Number(s.includes('Choose B')),j=Number(s.includes('right reply.'));return [ns[2*i+j],ns[2*(1-i)+j],'A terminal score after an opening and reply'];}
 case 52:{const x=Math.min(a,b)-(e||0),y=Math.min(c,d);return [x,y,greater(x,y),'The opponent selects the smallest score available to you'];}
 case 53:{const p=rev?100-c:c;return [p,expect(p,a,b),'The sum of probability times payoff over replies'];}
 case 54:{const x=expect(e,a,b),y=expect(e,c,d);return [Math.max(Math.min(a,b),Math.min(c,d)),x,greater(x,y),...(rev?[x-y]:[]),'A guarantee and a probability-weighted average reward different payoff patterns'];}
 case 61:{const [x,y]=rev?[c,d]:[a,b];return [x+y,100*x/(x+y),'All records with that signal, including false alarms'];}
 case 62:{const score=expect(a,b,c);return [score,greater(score,d,['Long','Short']),'The stated utility scale and outcome probabilities describe the objective'];}
 case 63:{const v=c-d-(e||0);return [v,v-b,greater(v,b,['Switch','Stay']),future];}
 case 64:{const [x,y]=s.includes('Observe the cloud')?[d,e]:[b,c],z=(f*x+g*y)/(x+y)-h;
   return [100*x/(x+y),z,greater(z,a,['Switch','Stay']),'Update the belief, then compare feasible future utilities',future];}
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
