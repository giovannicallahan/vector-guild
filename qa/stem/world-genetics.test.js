'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/genetics.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U04').planets.find(p=>p.id==='U04-P02');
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
test('Genetics matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U04-P02-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Genetics');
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
  assert.equal(samples,201);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const round=x=>Number((x+1e-12).toFixed(2));
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const round4=x=>Math.floor(x*10000+.500000001)/10000;
const read=([k,v])=>numbers(String(v))[0];
const pairs=['BB','Bb','bb'];
const children=(a,b)=>new Set([...a].flatMap(x=>[...b].map(y=>[x,y].sort().join(''))));
const mark=(pair,dom)=>dom?pair.includes('B'):pair==='BB';
function possible(a,b,c,dom){
 const compatible=(pair,seen)=>mark(pair,dom)===seen;
 return pairs.some(x=>compatible(x,a)&&pairs.some(y=>compatible(y,b)&&[...children(x,y)].some(z=>compatible(z,c))));
}
function survives(a,b,c){
 const dom=possible(a,b,c,true),rec=possible(a,b,c,false);
 assert(dom||rec);
 return dom&&rec?'Both rules':dom?'Dominant only':'Recessive only';
}
function infer(plainParent,plainChild){
 const candidates=pairs.filter(p=>mark(p,true)&&(!plainParent||[...children('bb','Bb')].includes(p))&&
   (!plainChild||children(p,'bb').has('bb')));
 return candidates.length===1?candidates[0]+' only':candidates.join(' or ');
}
function enumerate(n,p){
 const events=Array(n+1).fill(0),counts=events.slice();
 for(let i=0;i<2**n;i++){
   const bits=i.toString(2).padStart(n,'0').split('');
   const k=bits.filter(x=>x==='1').length;
   events[k]+=bits.reduce((product,x)=>product*(x==='1'?p:1-p),1);
   counts[k]++;
 }
 close(events.reduce((a,b)=>a+b),1);
 return {events,counts};
}
test('Explicit family paths agree with both rule tests, with missing records kept distinct',()=>{
 for(const v of states(lesson(51))){
   const {rows}=lesson(51).experiment(v);
   assert.equal(rows.at(-1)[1],infer(v.elder===1,v.young===1));
   if(v.young===2)assert.equal(rows[2][1],'Unknown');
 }
 const families=[[true,false,true],[true,true,false],[false,false,true],[false,true,false]];
 for(const v of states(lesson(54))){
   const {rows}=lesson(54).experiment(v);
   assert.equal(rows.at(-1)[1],possible(...families[v.family],!v.rule)?'Yes':'No');
 }
 for(const v of states(lesson(24))){
   const {rows}=lesson(24).experiment(v);
   const [a,b,c]=rows.map(r=>r[1]);
   assert(children(a,b).has([...c].sort().join('')));
   assert.equal(c[0],a[0]);assert.equal(c[1],b[0]);
 }
 // Plain and banded parent pairs can support either appearance under either rule.
 for(const dom of [false,true])for(const child of [false,true])assert(possible(true,false,child,dom));
});
test('Visible counts, exact outcome sums, relative frequencies and population estimands',()=>{
 for(const m of lessons)for(const v of states(m)){
   const {model:p,rows}=m.experiment(v),r=rows.map(read);
   switch(label(m)){
   case 11:assert.equal(rows[3][1]==='Present',v.focus?v.card>=2:v.card%2===1);break;
   case 12:assert.equal(r[1],new Set([...p.a,...p.b]).size);close(r[2],[...p.a,...p.b].filter(x=>x==='B').length);break;
   case 13:assert.equal(p.shown,mark(pairs[v.copies],!v.rule));break;
   case 14:{
     const [h,m,u]=numbers(rows[1][1]);assert.equal(h+m+u,12);close(h+m,p.n);close(2*h+m,r[2]);break;
   }
   case 21:assert.equal(r[2],new Set(rows[1][1].split(' and ')).size);break;
   case 22:close(r[1]*r[2],4);close(r[3],new Set(p.code).size);break;
   case 23:close(r[3],50*[...p.code].filter(x=>x===p.goal).length);break;
   case 31:close(r[3],(v.outcome<2?r[0]:100-r[0])/2);break;
   case 32:assert(p.k+p.s-p.b<=12);close(r[4],100*p.b/[12,p.k,p.s][v.filter],.000051);break;
   case 33:close(r[2],p.k-p.n*p.p);break;
   case 34:{
     const {events,counts}=enumerate(4,p.p);
     close(r[2],counts[p.k]);close(r[3],100*events[p.k],.000051);break;
   }
   case 41:assert.equal(p.b,p.j!==2);assert.equal(p.s,p.j===2||(p.j===1&&!v.rule));break;
   case 42:{
     let same=0;
     for(let i=0;i<=2;i++)for(let j=0;j<=2;j++)if(10+2*i+2*j===r[1])same++;
     close(r[2],same);break;
   }
   case 43:close(r[2]-r[1],r[3]);break;
   case 44:assert.equal(rows[2][1]==='Yes',!!v.model||[10,18].includes(p.r));break;
   case 52:{
     const [BS,Bs,bS,bs]=numbers(rows[1][1]);
     close(BS+Bs+bS+bs,p.n);close((BS+Bs)*(BS+bS)/p.n,r[2]);break;
   }
   case 53:close(r[3],100*r[2]/r[1]);break;
   case 61:close(r[2],r[0]+r[1]);close(r[3]**2,r[2],.0005);break;
   case 62:close(r[3],100*p.g/p.t,.000051);break;
   case 63:close(p.A,p.a*12+(1-p.a)*20);close(p.B,p.b*(12+p.d)+(1-p.b)*(20+p.d));close(r[3],p.B-p.A);break;
   case 64:close(r[2],100*r[0]/r[1]);assert.equal(rows[4][1]==='Yes',v.target===0);break;
   default:assert([24,51,54].includes(label(m)));
   }
 }
});
const guided={11:[2],12:[3],13:['Heterozygous'],14:[6],21:[3],22:[2],23:[100],24:['BB or Bb'],
 31:[25],32:[25],33:[2.5],34:[50],41:['Both expressed'],42:[14],43:[-2],44:['Range only'],
 51:['Bb only'],52:[20],53:[75],54:['Dominant only'],61:[12],62:[40],63:[0],64:['Its H² is not established.']};
function solve(n,{scene:s,questions:q},rev){
 const ns=numbers(s),[a,b,c,d,e]=ns;
 const pick=(i,v)=>assert.equal(answer(q[i]),typeof v==='boolean'?v?'Yes':'No':v,s);
 switch(n){
 case 11:return [rev?a+c:a-b];
 case 12:return [b+2*(rev?c:a)];
 case 13:pick(1,!rev);return [a+(rev?0:b)];
 case 14:return rev?[c-b]:[b,b*2];
 case 21:return [a-b];
 case 22:return [a*2+(rev?0:4*b)];
 case 23:return [a/2+(rev?b:0)];
 case 24:pick(1,s.includes('always BB')?'b':'B');return [rev?b:a];
 case 31:return [round4((rev?100-a:a)*b/100)];
 case 32:pick(1,rev?'All spotted shells':'All banded shells');return [d*100/(rev?c:b)];
 case 33:return [rev?c-a*b/100:a*b/100];
 case 34:{
   const {counts,events}=enumerate(a,b/100);
   const single=round4(100*events[c]/counts[c]);
   if(rev)close(single,d);
   return [rev?round4(counts[c]*d):counts[c]];
 }
 case 41:pick(1,!rev);return [c+(rev?0:b)];
 case 42:return [rev?(d-a)/b-c:a+b*(c+d)];
 case 43:return [b-a+(rev?c:0)];
 case 44:{
   const r=ns.at(-1),centers=Array.from({length:5},(_,i)=>a+i*(b-a)/4);
   assert(centers.some(x=>Math.abs(x-r)<=1));
   pick(0,r===a||r===b?'Both models':'Range only');
   return rev?[b-a+2]:[];
 }
 case 51:pick(0,infer(s.includes('a plain parent '),b<a));return [];
 case 52:{
   const observed=rev?a/2-b:b;
   pick(1,observed<a/4?'Fewer than expected':observed===a/4?'As expected':'More than expected');
   return [rev?observed:a/4];
 }
 case 53:return [100*(rev?b-c:c)/b];
 case 54:{
   const [,x,y,z]=s.match(/parent A is (\w+), parent B is (\w+) and their child is (\w+)/);
   const abc=[x,y,z].map(x=>x==='banded');
   const fits=survives(...abc);
   pick(0,fits);
   if(rev)pick(2,[false,true].some(rule=>possible(...abc,rule)&&possible(false,false,true,rule)));
   return [a+Number(fits==='Both rules')];
 }
 case 61:return [rev?b-a:a+b];
 case 62:{
   const second=b*(rev?2:.5);pick(1,a/second>a/b);
   return [a*100/second];
 }
 case 63:{
   const m=(cove,flat,w)=>(w*cove+(100-w)*flat)/100;
   return [rev?m(a+c,b+c,e)-m(a,b,d):b+c];
 }
 case 64:assert.match(answer(q[1]),/cannot apportion/);return [100*a/(rev?2*b:b)];
 default:throw Error('Unknown Genetics case '+n);
 }
}
test('Early retries vary shell and position evidence through both independent stages',()=>{
 for(const n of [11,14,21,42,44,51]){
   for(const stage of ['transfer','advanced']){
     const keys=Array.from({length:12},(_,i)=>JSON.stringify(lesson(n)[stage](i).questions.map(answer)));
     for(let i=1;i<keys.length;i++)assert.notEqual(keys[i-1],keys[i],n+' '+stage+' round '+i);
   }
 }
});
test('Recompute numerical keys from 48,000 prompts and check conceptual decisions',()=>{
 for(const m of lessons){
   assert.deepEqual(m.guide.map(answer),guided[label(m)],m.id);
   const scenes=new Set();
   for(const stage of ['transfer','advanced']){
     for(let i=0;i<1000;i++){
       const p=m[stage](i);
       if(i<100){
         assert(!scenes.has(p.scene),m.id+' repeated '+p.scene);
         scenes.add(p.scene);
       }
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
