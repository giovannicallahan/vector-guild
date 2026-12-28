'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/plant-physiology.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U05').planets.find(p=>p.id==='U05-P02');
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
test('Plant Physiology matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U05-P02-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Plant Physiology');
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
  assert.equal(samples,150);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const round=x=>Number((x+1e-12).toFixed(2));
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const water='Pressure against cell walls',matter='Atmospheric carbon dioxide',respire='Cellular respiration',exporter='Net export',budget='Inputs minus outputs';
const oxygen='Low oxygen can impair normal root function',limits='No, other differences could remain';
const guided={11:[9],12:['Phosphorus'],13:[6],14:[22],21:['No net flow'],22:[10],23:[5],24:['A flat step'],
 31:[2],32:[10],33:[-3],34:[16],41:['Xylem'],42:['Balanced'],43:[7],44:[8],51:[6],52:['A'],53:[-2],
 54:['Oxygen matched'],61:['Water ceiling'],62:[6],63:[5],64:['Moisture alone is insufficient here']};
const comparison=(n,k)=>n===k?'Equal':n>k?'A':'B';
const sign=n=>n===0?'Zero net':n>0?'Net uptake':'Net release';
const role=n=>n===0?'Balanced':n>0?'Source':'Sink';
const query=(m,v)=>m.experiment(v).rows.map(r=>r[1]);
test('Pin equal moisture with unequal oxygen. Keep the first record available as observations change',()=>{
 assert.match(lesson(42).guide[0].ask,/imports 3.*exports 3/);
 assert(!lesson(53).transfer(0).scene.includes('1 intervals'));
 const m=lesson(52);
 let s=R.initial(m);
 const act=e=>{const t=R.reduce(m,s,{...e,at:100});assert.notEqual(t,s);s=t};
 act({type:'predict',idea:1,reason:0,confidence:1});act({type:'pin'});
 act({type:'set',id:'a',value:1});
 const [,a,b,c]=query(m,s.pinned),[,x,y,z]=query(m,s.values);
 assert.equal(a,x);assert(b>y&&c>z);
 assert.deepEqual([a,b,c,x,y,z],[8,7,6,8,2,2]);
 act({type:'pin'});act({type:'set',id:'b',value:1});
 assert.equal(query(m,s.pinned)[0],'B');
 assert.equal(query(m,s.pinned)[3],query(m,s.values)[3]);
});
test('Budgets, directional potential differences, role changes and limiting response curves',()=>{
 for(const m of lessons){
   if(m.drag)for(let j=0;j<=100;j++){
     const {id,value}=m.drag({x:j/100,y:0,values:{}});
     assert.equal(id,'a');assert(Number.isInteger(value)&&value>=0&&value<m.controls[0].options.length);
   }
   for(const v of states(m)){
     const [a,b,c,d]=query(m,v);
     switch(label(m)){
       case 11:close(+a+ +b,c);break;
       case 14:close(c,a-b);close(d,c*45/100);break;
       case 21:assert.equal(b,+a===0?'No net flow':+a>0?'A to B':'B to A');break;
       case 22:close(c,a*b);break;
       case 24:{const [x,y,z,w]=numbers(c);close(a,x-w);assert.equal(b,z===y?'A flat step':z>y?'A reversed step':'All three forward');break;}
       case 31:close(a,6*b);break;
       case 32:close(a-b,c);break;
       case 33:case 34:close(a-b,+c);break;
       case 42:close(a-b,+c);assert.equal(d,role(a-b));break;
       case 43:assert.equal(c,role(a-b));break;
       case 44:close(+a+ +b,c);break;
       case 53:close(a-b,+c);break;
       case 61:close(c,Math.min(a,b));break;
       case 62:{
         const k=+m.controls[1].options[v.b];
         close(b,round(12/(1+k/a)));close(c,round(12/(1+k/(a+1))-12/(1+k/a)));
         break;
       }
       case 63:close(c,b-a);break;
     }
   }
 }
});
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c,d,e,f,g,h,k]=ns;
 switch(n){
 case 11:return [rev?a+b*(c-d):a+b-c,water];
 case 12:return [s.includes('amino')?'Nitrogen':s.includes('chlorophyll')?'Magnesium':'Phosphorus',rev?2*a:a,'Specific elements have distinct roles'];
 case 13:return [a-b-(c||0),matter];
 case 14:return [rev?round((a-b)*c/100):a-b,matter,'Stored water can change fresh mass'];
 case 21:{const x=a+(c||0);return [x===b?'No net flow':x>b?'A to B':'B to A',x,'Higher water potential to lower'];}
 case 22:return [(a-b-(d||0))*c,'Loss of water as vapor'];
 case 23:return [-(rev?b:a),comparison(-a,-b),'Cohesion of water in a connected column'];
 case 24:{
   const series=[a,b,c+Number(rev),d],steps=series.slice(1).map((x,i)=>series[i]-x);
   return [steps.some(x=>x<0)?'A reversed step':steps.includes(0)?'A flat step':'All three forward',a-d,'No, an intermediate rise can occur'];
 }
 case 31:return [(a-(b||0))/6,'Energy',matter];
 case 32:return [a-b*c,respire];
 case 33:{const x=a-b;return [x,sign(rev?b:x),'No, equal opposing flows can cancel'];}
 case 34:{
   const full=a*(b*(d-Number(rev))-c*e);
   return [full,sign(full),respire];
 }
 case 41:{
   const x=b+(rev?2:0);
   assert(x<a/2);
   return [s.includes('tip receives')?'Toward the root':'Toward the tip',a-x,'Different phloem paths can connect different sinks'];
 }
 case 42:{const net=a-b-Number(rev);return [role(net),net,exporter];}
 case 43:return [a+b-(c||0),rev?'Source':'Sink',budget];
 case 44:{
   const change=(rev?4:0)-c;
   return [a-b+change,change===0?'No change':change>0?'Increase':'Decrease',exporter,budget];
 }
 case 51:return [(a-Number(rev))*b,s.includes('A water vapor')?'Outward':'Inward','Carbon dioxide entry and water vapor loss'];
 case 52:{
   const uptake=ns.slice(3);
   return [comparison(c,b),rev?Math.max(...uptake)-Math.min(...uptake):Math.min(d,e),oxygen,limits];
 }
 case 53:return [a<c?'Moisture':'Oxygen',(d-e)*f,'Turgor pressure'];
 case 54:{
   const uptake=rev?[c,f,k]:[c,f];
   return [a===d?'Moisture matched':b===e?'Oxygen matched':'Neither matched',
     rev?Math.max(...uptake)-Math.min(...uptake):Math.min(...uptake),oxygen,limits];
 }
 case 61:{
   const x=a+Number(rev);
   return [x===b?'Both tied':x>b?'Water ceiling':'Light ceiling',Math.min(x,b),'The lower ceiling can remain fixed'];
 }
 case 62:return [rev?100*(b-a)/(c-b):c,'Uptake rose at a decreasing rate','Diminishing response over those intervals'];
 case 63:return [b-a-Number(rev),'No, other drivers may also vary'];
 case 64:{
   const rows=[[a,b,c],[d,e,f],[g,h,k]],j=rev?1:0;
   const pairs=[[0,1],[0,2],[1,2]].filter(([x,y])=>rows[x][j]===rows[y][j]);
   assert.equal(pairs.length,1,s);
   const [u,v]=pairs[0];
   return ['ABC'[u]+' and '+'ABC'[v],'That predictor alone cannot fit every row',Math.abs(rows[u][2]-rows[v][2]),limits];
 }
 default:throw Error('Missing plant evidence '+n);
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
