'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/data-structures.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U06').planets.find(p=>p.id==='U06-P08');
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
test('Data Structures matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U06-P08-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Data Structures');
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
  assert.equal(samples,148);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={
 11:[8],12:[3],13:[3],14:[4],21:['A'],22:[8],23:[1],24:[7],
 31:[3],32:[2],33:[2],34:[2],41:[2],42:[6],43:[3],44:['A'],
 51:[2],52:['A'],53:[1],54:[2],61:[2],62:[0],63:[12],64:['List only']
};
const yn=v=>v?'Yes':'No';
const rows=(n,a,b)=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
const fifo='The earliest waiting arrival';
const chained='An exact comparison of the requested and stored keys';
const heap='Every parent is at most each of its children';
const sizes='With sites plus directed edges';
// Independent BST oracle. Partition the remaining input by its first key at each level.
// No insertion pointers or runtime traversal helper are used.
function search(keys,target){
 const x=keys[0];
 if(!keys.length||x===target)return keys.slice(0,1);
 return [x,...search(keys.filter(v=>target<x?v<x:v>x),target)];
}
function depthFirst(keys,walk){
 if(!keys.length)return [];
 if(walk==='inorder')return keys.slice().sort((a,b)=>a-b);
 const root=keys[0],children=[...depthFirst(keys.filter(x=>x<root),walk),...depthFirst(keys.filter(x=>x>root),walk)];
 return walk==='preorder'?[root,...children]:[...children,root];
}
// Both published heap layouts use the same six relative priorities.
// Independently replayed assignment of the last leaf and smaller-child exchanges.
const repaired={
 '1,4,2,7,5,3':[[2,4,3,7,5],[3,4,5,7],[4,7,5]],
 '1,2,4,3,5,7':[[2,3,4,7,5],[3,5,4,7],[4,5,7]]
};
test('Compare identical requests including cancellation, heap layouts and the tight storage case',()=>{
 for(const {a,b} of states(lesson(14))){
   const i=[1,2,4][a],r=rows(14,a,b);
   assert.equal(r['Array shifts'],4-i);
   assert.equal(r['List links followed'],b?0:i-1);
   assert.equal(r['List next fields written'],2);
 }
 for(const {a,b} of states(lesson(24))){
   const r=rows(24,a,b),cancel=[7,2,9][a],line=[7,2,9].filter(id=>id!==cancel);
   assert.equal(r['Two served'],line.join(', '));
   assert.equal(r.Waiting,b?'8':'4');
 }
 for(const {a,b} of states(lesson(54))){
   const r=lesson(54).experiment({a,b}).model;
   assert.deepEqual(r.states.slice(1),Object.values(repaired)[b].slice(0,a+1));
   assert.deepEqual(r.out,[1,2,3].slice(0,a+1));
 }
 for(const {a,b} of states(lesson(64))){
   const key=[['List only','Neither'],['Both','Matrix only'],['Both','Matrix only']][a][b];
   assert.equal(rows(64,a,b)['Qualifying layouts'],key);
 }
});
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c,d,e,f,g]=ns;
 switch(n){
 case 11:return [(c+Number(rev))*b,a-1,1+Number(rev),'Equal-width cells have predictable offsets'];
 case 12:return [c-b,c-b+1,'Each next link reaches one successor'];
 case 13:{const checks=s.includes('absent')?a:s.includes('right')?a-b:b+1;return [checks,a-checks,'Every record has been compared with no match'];}
 case 14:return [b-a+1,rev?0:a-1,2,'When the predecessor is already known'];
 case 21:{const stack=ns.slice(0,4);let out;for(let i=0;i<e;i++)out=stack.pop();if(rev){stack.push(f);out=stack.pop();}return [out,stack.at(-1),stack.length,'Removes the most recently pushed remaining item'];}
 case 22:{const queue=ns.slice(0,4),served=queue.splice(0,e);if(rev){queue.push(f);served.push(queue.shift());}return [served.at(-1),queue[0],queue.length,fifo];}
 case 23:{const q=[a,b,c],left=s.includes('at the front');if(left)q.unshift(d);else q.push(d);if(rev){if(left)q.push(e);else q.unshift(e);}const out=rev?q.pop():q.shift();return [out,q[0],'Insertion and removal at both ends'];}
 case 24:{const q=ns.slice(0,5).filter(x=>x!==f),first=q.shift();if(rev){q.push(g);q.shift();}const last=q.shift();return [first,last,q[0],'Remove that pending ID and preserve everyone else’s order',fifo];}
 case 31:{const incoming=s.split('Insert ')[1].split('.')[0].match(/[ABXY]/g),added=new Set(incoming.filter(k=>k==='X'||k==='Y')).size;return [a+added,incoming.length-added,'Membership records each distinct label once'];}
 case 32:{const map=new Map();for(const [,k,v] of s.matchAll(/([ABC]) = (\d+)/g))map.set(k,+v);return [map.get('A'),map.get('B'),map.size,'Replaces its previous value'];}
 case 33:{const j=s.includes('absent')?a:rev?a-b:b+1;return [j,a-j,chained];}
 case 34:{const entries=Array.from(s.matchAll(/([AFK]) (\d+)/g)),A=entries.filter(v=>v[1]==='A'),keys=new Set(entries.map(v=>v[1]));return [+A.at(-1)[2],A.length,entries.length-keys.size,'Store a list of reports per label and append',chained];}
 case 41:{const keys=ns.slice(0,-1),path=search(keys,ns.at(-1));return [path.at(-1),path.length,yn(keys.includes(ns.at(-1))),'The left keys are smaller and right keys larger than the node'];}
 case 42:{const seq=depthFirst(ns,s.match(/(inorder|preorder|postorder)/)[1]);return [seq[0],seq.at(-1),seq[1],'Inorder'];}
 case 43:{const h=b+(c||0),gap=Math.abs(a-h);return [1+Math.max(a,h),gap,yn(gap<=1),'The maximum number of edges from the root to any leaf'];}
 case 44:{const A=ns.slice(0,5),B=ns.slice(5,10),queries=ns.slice(10,-1),count=v=>queries.reduce((k,x)=>k+search(v,x).length,0),x=count(A),y=count(B);return [x,y,search(B,ns.at(-1))[1],x===y?'Tie':x<y?'Order A':'Order B','Yes, it can change tree shape'];}
 case 51:{const next=ns.at(-1),parent=ns.length===7?2:1;const final=next<a?0:next<ns[parent]?parent:ns.length-1;return [Math.min(...ns),final===0?2:final===parent?1:0,final,'At the root'];}
 case 52:{const ids=[a,b,c],p=[d,e,f],positions=rev?[2,1,0]:[0,1,2],chosen=positions.filter(k=>p[k]===Math.min(...p));return [...chosen.map(k=>ids[k]),'Compare arrival sequence as the secondary key'];}
 case 53:{const bad=[[a,b],[a,c],[b,d],[b,e],[c,f]].filter(([p,q])=>q<p).length;return [c,bad,yn(bad===0),heap];}
 case 54:{const init=ns.slice(0,6),sorted=init.slice().sort((x,y)=>x-y),base=sorted[0]-1,pattern=init.map(v=>v-base).join(','),state=repaired[pattern][g-1];return [sorted[g-1],sorted[g],base+state[ns.at(-1)],'The smaller child, or either on a tie',heap];}
 case 61:return [a-(c||0),b+(d||0),'Direct destinations from A'];
 case 62:return [s.includes('[B,A]')&&s.includes('absent')?0:1,a*a,a,'Whether A has a direct edge to B'];
 case 63:{const m=rev?a*a-a-b:b*a;return [m,m+a,a*a-m,sizes];}
 case 64:{const x=a*(1+b),y=a*a,list=x<=f&&b<=g,grid=y<=f&&g>=1;return [x,y,b*(rev?4:1),list&&grid?'Both':list?'List only':grid?'Matrix only':'Neither','All possible cells are allocated even when many are zero',sizes];}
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
