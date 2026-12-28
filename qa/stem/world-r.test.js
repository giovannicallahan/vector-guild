'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/r.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U06').planets.find(p=>p.id==='U06-P05');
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
test('R matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U06-P05-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'R');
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
  assert.equal(samples,154);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={
 11:['double'],12:[9],13:[5],14:[3],21:[5],22:[2],23:[2],24:['Mid'],31:[2],32:[8],33:[8],34:[2],
 41:['aes(y = temp)'],42:[4],43:[25],44:[8],51:[2],52:['Length mismatch'],53:[3],54:['Missing tick'],
 61:[-2],62:[2],63:[6],64:[9]
};
const rows=(n,a,b)=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
const sum=x=>x.reduce((z,t)=>z+t,0),mean=x=>sum(x)/x.length;
const yn=v=>v?'Yes':'No';
// Constants independently verified via local R 4.6.0 in a clean session.
// The test deliberately has no dependency on an R executable.
test('Compare live workshop values to fixed R import, filter, pivot and fitted model cases',()=>{
 assert.equal(rows(13,0,1)['Mean (°C)'],6);
 assert.equal(rows(21,0,0)['Temperature type'],'character');
 assert.equal(rows(21,0,1)['Temperature type'],'integer');
 assert.equal(rows(22,0,0)['Unique IDs'],1);
 assert.equal(rows(22,0,1)['Unique IDs'],2);
 for(const {a,b} of states(lesson(31))){
   const r=rows(31,a,b);
   assert.equal(r.Counts,b?'A 0, B 1':'A 1, B 2');
   assert.equal(r.Outcome,[[1,2,3],[1]][b].includes(a)?'Kept':'Excluded');
 }
 const records=['A / dry / 2','B / dry / 4','A / wet / 5','B / wet / 7'];
 for(const {a,b} of states(lesson(33)))assert.equal(rows(33,a,b)['Selected long row'],records[2*a+b]);
 for(const {a,b} of states(lesson(61))){
   const m=lesson(61).experiment({a,b}).model;
   close(m.slope,(b?[-.5,-1,1]:[-2,-1,1])[a]);
   close(m.intercept,(b?[4,8,-8]:[8,8,8])[a]);
 }
 lesson(62).experiment({a:0,b:0}).model.resid.forEach((v,j)=>close(v,[1.4,-.6,-1.6,-.6,1.4][j]));
 assert.equal(rows(64,0,1).Outcome,'10 ticks');
 assert.equal(rows(64,1,1).Outcome,'Object fit absent');
 assert.equal(rows(64,2,1).Outcome,'Object d absent');
});
const vectors=s=>Array.from(s.matchAll(/\bc\(([^)]+)\)/g),x=>x[1]);
const auditRule='Compare values at each site and season key';
const report='Input versions, analysis code and software versions';
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c,d]=ns,[first,second]=vectors(s);
 switch(n){
 case 11:return [first.includes('"')?'character':/^\d+L$/.test(first.split(', ')[+rev])?'integer':'double',a,'An atomic vector has one common type'];
 case 12:{const v=numbers(first),idx=numbers(second),y=rev?v.filter((_,i)=>!idx.includes(-i-1)):idx.map(j=>v[j-1]);return [y[0],y.at(-1),'Exclude positions one and three'];}
 case 13:{const y=numbers(first);return ['NA',mean(y),y.length,'is.na(x)'];}
 case 14:{const y=numbers(first);return [y.length,mean(y),y.filter(v=>v<=0).length,'x[!is.na(x)]'];}
 case 21:{const m=s.includes('"M"');return [a+b+(c||0),(m?b:0)+(c||0),m?'integer':'character','na.strings'];}
 case 22:{const total=a+(s.match(/"0/g)||[]).length;return [s.includes('character')?total:a,total,'colClasses = c(id = "character")'];}
 case 23:{const order=s.match(/levels = c\(([^)]+)\)/)[1].split(', '),tag=s.match(/rep\(("[^"]+")/)[1];return [(rev?order.reverse():order).indexOf(tag)+1,a,'One-based positions in its levels'];}
 case 24:{const order=JSON.parse('['+first+']'),tag=order[s.includes('last')?2:0];return [tag,{Low:c,Mid:a,High:b}[tag],a+b+c,'Rebuild with explicit levels in that sequence'];}
 case 31:{const groups=JSON.parse('['+first+']'),counts={A:0,B:0};let least=Infinity;numbers(second).forEach((x,i)=>{if(rev?x>ns.at(-1):x>=ns.at(-1)){counts[groups[i]]++;least=Math.min(least,x);}});return [counts.A,counts.B,least,'The row is omitted'];}
 case 32:{const A=Array(a+Number(rev)).fill(b),B=Array(c).fill(d);return [mean([...A,...B]),mean([mean(A),mean(B)]),'When pooling groups of unequal sizes in general'];}
 case 33:return [a*b,a*b-Number(s.includes('NA')),'Station and season together'];
 case 34:{const x=numbers(first),y=numbers(second),diff=y.filter((v,i)=>v!==x[i]).length;return [sum(y),diff,yn(!diff),auditRule];}
 case 41:return [s.includes('aes(temp')?a:b,s.includes('shape = 16')?1:2,'geom_point(aes(shape = site))'];
 case 42:return [...(s.includes('vars(day)')?[b,a]:[a,b]),'Each observed site gets its own panel'];
 case 43:{const t=(c-a)/(b-a);return [100*t,d*t,'It spans fewer pixels'];}
 case 44:{const y=b/(rev?1000:1);return [a/2,y/2,yn(a===y),'Equal pixels per common unit and aligned zeros'];}
 case 51:return [(c+(s.includes('by = -1')?-1:a))*(rev?3:1),b,'The vector with two added to each entry'];
 case 52:{const v=numbers(first),len=s.includes('identity')?v.length:1;return [len===1?'Complete':'Length mismatch',mean(v),len,'Each result should be one compatible number'];}
 case 53:{const j=s.includes('Append A')?a+1:rev?a+2:0;return [j,a+1+Number(rev),j?'Stops':'Continues','stopifnot(!anyDuplicated(id))'];}
 case 54:{const append=[...s.matchAll(/\(([AXBY]), (NA|\d+)\)/g)],seen=new Set(['A','B']);let j=0,msg='No violation';
   for(const [i,[,id,t]] of append.entries()){if(seen.has(id)||t==='NA'){j=a+1+i;msg=t==='NA'?'Missing tick':'Duplicate ID';break;}seen.add(id);}
   return [msg,j,a+append.length,'Report the row, field and violated rule'];}
 case 61:{const x=numbers(first),y=numbers(second),m=(y[2]-y[0])/(x[2]-x[0]);return [m,y[1]+m*(ns.at(-1)-x[1]),'temp'];}
 case 62:{const y=numbers(first),e=y[ns.at(-1)]-mean(y);return [e,e>0?'Above':'Below','Observed response minus fitted response'];}
 case 63:{const x=mean(numbers(first)),y=mean(numbers(second));return [x,y,yn(x===y),report];}
 case 64:{const y=numbers(second),m=(y[2]-y[0])/2,x=ns.at(-1);
   return [s.includes('without fitting')?'fit':s.includes('without creating')?'d':'None',m,y[0]+m*x,...(rev?[y[1]-mean(y)]:[]),'A script reading declared data and fitting its own model',report];}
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
