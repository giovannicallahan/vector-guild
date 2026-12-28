'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/anatomy.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U04').planets.find(p=>p.id==='U04-P05');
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
test('Anatomy matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U04-P05-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Anatomy');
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
  assert.equal(samples,219);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const round=x=>Number((x+1e-12).toFixed(2));
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

test('All shoulder projections, standard planes and section orientations have consistent markers',()=>{
  for(const vals of states(lesson(11))){
    const [{p},rows]=[lesson(11).experiment(vals).model,lesson(11).experiment(vals).rows];
    const degrees=45*vals.yaw;
    const sign=vals.side===0?-1:1;
    close(p[0],400+87*sign*Math.cos(degrees*Math.PI/180));
    assert.equal(rows[1][1],Math.abs(p[0]-400)<1e-7?'Centered':p[0]>400?'Screen right':'Screen left');
  }
  for(const v of states(lesson(12)))assert.equal(lesson(12).experiment(v).rows[2][1],['x','z','y'][v.plane]);
  for(const v of states(lesson(14))){
    const {rows}=lesson(14).experiment(v);
    const right=[v.side,v.page,v.eye].reduce((a,b)=>a+b,0)%2===1;
    assert.equal(rows[2][1],right?'Screen right':'Screen left');
    assert.equal(rows[3][1],v.side?'Subject’s left':'Subject’s right');
  }
  for(const m of lessons.filter(m=>m.drag)){
    for(let j=0;j<101;j++){
      const {id,value}=m.drag({x:j/100,y:1-j/100,values:{}});
      const c=m.controls.find(c=>c.id===id);
      assert(c.type==='range'&&Number.isInteger(value)&&value>=0&&value<c.options.length,m.id);
    }
  }
});
test('Every lever balances, lung routes follow the two pumps, and loop signs oppose or reinforce',()=>{
  for(const v of states(lesson(34))){
    const m=lesson(34),{rows}=m.experiment(v),arm=parseFloat(m.controls[0].options[v.arm]);
    const load=parseFloat(m.controls[1].options[v.load]);
    close(arm*parseFloat(rows[2][1]),24*load);
  }
  for(const v of states(lesson(41))){
    const m=lesson(41),{rows}=m.experiment(v);
    assert.equal(rows[1][1],m.controls[0].options[(v.segment+1)%8]);
    assert.equal(rows[2][1],['Pump','Artery','Exchange','Vein'][v.segment%4]);
  }
  for(const v of states(lesson(52))){
    const m=lesson(52),{rows}=m.experiment(v);
    const delta=+m.controls[0].options[v.gain]-m.controls[1].options[v.loss];
    close(10+delta,parseFloat(rows[2][1]));
  }
  for(const v of states(lesson(54))){
    const negative=Object.values(v).filter(Boolean).length%2!==0;
    assert.equal(lesson(54).experiment(v).rows[3][1],negative?'Negative feedback':'Positive feedback');
  }
});
const guided={11:['Screen right'],12:['Sagittal'],13:['Abdominal'],14:['Subject’s right'],21:['Simple'],22:['Vertical'],
 23:['Sending a signal along an axon'],24:['Resisting pull'],31:['Appendicular'],32:['Hinge'],33:['Extension'],34:[12],
 41:['Vein'],42:['Blood to air'],43:['Lymphatic lacteal'],44:['Pulmonary'],51:['Three'],52:[5],53:['Negative feedback'],
 54:['Positive feedback'],61:['Left of the midline'],62:['Motor pathway'],63:['Neither alone'],64:['Subject’s left']};
const side=left=>left?'Subject’s left':'Subject’s right';
const screen=right=>right?'Screen right':'Screen left';
const yn=p=>p?'Yes':'No';
const division=x=>['rib','sternum','vertebra'].includes(x)?'Axial':'Appendicular';
const pressure=d=>d===0?'No net movement':d>0?'Air to blood':'Blood to air';
// Work entirely from the presented scenario. Do not infer keys from the round number.
function solve(n,{scene:s,questions:q},rev){
 const ns=numbers(s),[a,b,c,d,e,f,g]=ns;
 switch(n){
 case 11:{
   const right=s.includes('to the right');
   return [side(right===s.includes('front')),screen(rev?!right:right),'The subject’s own sides'];
 }
 case 12:{
   const dim=[a===d,b===e,c===f].indexOf(true);
   return [['Sagittal','Transverse','Frontal'][dim],...(rev?[g]:[]),['Left–right','Head–foot','Front–back'][dim]];
 }
 case 13:return [(b>a)!==rev?'Thoracic':'Abdominal',Math.abs(a-b)*(rev?2:1),'The diaphragm'];
 case 14:{
   const right=s.includes('units right');
   const inverted=s.includes('the head')!==s.includes('the top');
   return [side(inverted?!right:right),screen(right!==rev),'The vertebral body'];
 }
 case 21:return [a===1?'Simple':'Stratified',rev?c*d-a*b:a*b];
 case 22:return [c%180===a?'A':'B',...(rev?[yn(c%180===d%180)]:[]),'Pulling tension'];
 case 23:{
   const axon=s.includes('axon');
   return [axon?'Sending a signal along an axon':'Shortening under tension',rev?c*(axon?b:a):a*b];
 }
 case 24:{
   const sample=s.includes('Interpret window B')?s.split('Window B')[1]:s.split('Window B')[0];
   return [...(sample.includes('axon')?['Nervous tissue','Carrying a signal']:sample.includes('collagen')?
     ['Dense regular connective tissue','Resisting pull']:['Epithelium','Lining a surface']),'No'];
 }
 case 31:{
   const [x,y]=Array.from(s.matchAll(/the (\w+) at [AB]/g),v=>division(v[1]));
   return [rev?y:x,...(rev?[yn(y===x)]:[]),'At the sternum'];
 }
 case 32:{
   const many=s.includes('three independent');
   return [many?'Ball and socket':'Hinge',...(rev?[many?2:0]:[]),'Number of independent rotation axes'];
 }
 case 33:{
   const move=rev?a-b:b-a;
   return [move>0?'Extension':'Flexion',move>0?'Extensors':'Flexors',Math.abs(move)];
 }
 case 34:return [a*b/(rev?d:c),'Flexion','Perpendicular distance from pivot to force line'];
 case 41:{
   const start=2*'ABCD'.indexOf(s.match(/Start at (.)/)[1])+1;
   const trace=['Pump','Artery','Lung bed','Vein','Pump','Artery','Body bed','Vein'];
   let at=start;
   for(let i=0;i<a;i++)at=(at+1)%8;
   const type=trace[rev?at:start];
   while(!trace[at].includes('bed'))at=(at+1)%8;
   return [type,trace[at],'Carries blood away from the heart'];
 }
 case 42:return [pressure(s.includes('for oxygen only')?b-a:a-b),pressure(s.includes('for carbon dioxide only')?d-c:c-d),'Its own partial pressure difference'];
 case 43:{
   const lymph=s.split('The rest')[0].includes('are glucose')?a-b:b;
   return [(rev?Math.min:Math.max)(b,a-b)===lymph?'Lymphatic lacteal':'Blood capillary',lymph,'Liver'];
 }
 case 44:return ['Lung bed',rev?a+b+c:d+e,'Left heart','No'];
 case 51:{
   const sites={circle:a,triangle:b,square:c};
   const first=s.match(/A (\w+) signal/)[1],last=rev?s.match(/the (\w+) shape/)[1]:first;
   return [last[0].toUpperCase()+last.slice(1),sites[first]+(rev?sites[last]:0),'A compatible receptor'];
 }
 case 52:{
   const total=a+(c-d)*b+(e||0);
   return [total,total===a?'Stays constant':total>a?'Rises':'Falls','All inputs minus all outputs'];
 }
 case 53:{
   let t=b;
   const sign=s.includes('subtract')?-1:s.includes('add half')?1:0;
   for(let j=0;j<(rev?2:1);j++)t+=sign*(t-a)/2;
   return [['Negative feedback','No response','Positive feedback'][1+sign],t,'Its effect opposes a deviation'];
 }
 case 54:{
   const sign=s.split('opposite direction').length%2===0?-1:1;
   return [a*sign>0?'Rises':'Falls',sign===1?'Opposite direction':'Same direction',...(rev?['Positive feedback']:[]),'An odd number of reversing links'];
 }
 case 61:{
   const left=a>0;
   assert.equal(b>0,rev?!left:left);
   return [left?'Left of the midline':'Right of the midline',Math.abs(b)-Math.abs(a),'A shared relationship in these examples'];
 }
 case 62:{
   const motor=s.split('Path B')[rev?1:0].includes('motor');
   return [motor?'Motor pathway':'Blood supply',motor?'Oxygen delivery':'A motor command','Tendon',...(rev?['No']:[])];
 }
 case 63:return [rev?a*2:a,b*c/a,'Neither alone'];
 case 64:{
   const right=s.includes('to the right');
   return [side(right===s.includes('front view')),d*c,'Left heart','The projected gap omits depth and vessel bends.',...(rev?[screen(!right)]:[])];
 }
 default:throw Error('Missing anatomy check '+n);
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
