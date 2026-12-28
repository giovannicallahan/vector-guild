'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/neuroanatomy.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U08').planets.find(p=>p.id==='U08-P01');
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
test('Neuroanatomy matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U08-P01-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Neuroanatomy');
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
  assert.equal(samples,151);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={11:['Central'],12:['Horizontal'],13:['Left'],14:['Right'],21:['Midbrain'],22:['Inferior'],23:['Longitudinal fissure'],24:['Cerebrum'],31:['Temporal'],32:[7],33:[6],34:['Frontal'],41:[6],42:['Caudate'],43:['Hippocampus proper'],44:[4],51:['White matter'],52:['Association'],53:['Commissural'],54:['Association'],61:['Parcel A'],62:[2],63:[2],64:[5]};
test('Orientation, tissue and grid checks independent of the workshop renderer',()=>{
 const read=(n,a,b)=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
 for(const {a,b} of states(lesson(14))){
   const side=a===1?'Midline':(a===0)!==!!b?'Left':'Right';
   assert.equal(read(13,a,b)['Anatomical side'],side);
   assert.equal(read(14,a,b).Pin,side);
   assert.equal(read(51,a,b).Tissue,a===1?'White matter':'Gray matter');
   assert.equal(read(54,a,b).Class,['Association','Commissural','Projection'][b?2-a:a]);
   const cells=[5,7].map(x=>Math.trunc((x-b)/(2*(a+1))));
   assert.equal(read(63,a,b)['Cell indices'],cells.join(' and '));
   const support=[0,1,2,3,4,5].filter(x=>x+2*a<5+b).length;
   assert.equal(read(64,a,b)['Shared with A'],support);
   assert.equal(read(64,a,b)['Shared with B'],6-support);
 }
});
const side=x=>x<0?'Left':'Right';
const plane=s=>/left (and|to) right/.test(s)?'Sagittal':/front (and|to) back/.test(s)?'Coronal':'Horizontal';
const lobe=s=>s.includes('far posterior')?'Occipital':s.includes('below the lateral')?'Temporal':s.includes('just behind')?'Parietal':'Frontal';
const deep=s=>s.includes('oval')?'Thalamus':s.includes('temporal lobe')?'Hippocampal formation':'Putamen';
const classify=s=>s.includes('opposite hemispheres')?'Commissural':s.includes('thalamus')?'Projection':'Association';
function solve(n,{scene:s},rev){
 const [a,b,c,d]=numbers(s);
 switch(n){
 case 11:return [s.endsWith('cord.')?'Central':'Peripheral',b+(c||0)];
 case 12:return [plane(s),b/a];
 case 13:return [side((s.includes('screen left')?-1:1)*(s.includes('front')?-1:1)),a-(b||0)];
 case 14:return ['Coronal',side((b-a)*(rev?-1:1)*(s.includes('marked on screen left')?1:-1)),Math.abs(a-b)];
 case 21:return [['Midbrain','Pons','Medulla'][rev?3-b:b-1],a*(b-1)];
 case 22:return [((a>b)===s.includes('toward the back'))?'Posterior':'Anterior',Math.abs(a-b)];
 case 23:return [side(a-Math.sign(a)*(b||0)),Math.abs(a)];
 case 24:return [s.includes('stalk')?'Brainstem':s.includes('fine folds')?'Cerebellum':'Cerebrum',plane(s),side((s.includes('screen left')?-1:1)*(rev?-1:1)),a+(b||0)];
 case 31:return [lobe(s),a+(b||0)];
 case 32:case 33:return [b>Math.max(a,c)?'Gyrus':'Sulcus',Math.abs(b-(rev?c:a)),...(rev?[b+d]:[])];
 case 34:return [lobe(s),s.includes('screen left')?'Right':'Left',a+(b||0)];
 case 41:return ['Thalamus',side(a),Math.abs(a)-(b||0)];
 case 42:return [s.includes('curving')?'Caudate':s.includes('medial part')?'Globus pallidus':'Putamen',rev?a+b:a-b];
 case 43:return [s.includes('on the inner')?'Dentate gyrus':s.includes('on the long')?'Hippocampus proper':'Subiculum',(a+b)*(c||1)];
 case 44:return [b/a,deep(s),side(s.includes('anatomical left')?-c:c)];
 case 51:return [s.includes('myelinated')?'White matter':'Gray matter',rev?(a+b)*c:a*b];
 case 52:return [classify(s.split('.')[0]),...(rev?[classify(s.split('.')[1])]:[]),2*(a+(b||0))];
 case 53:{const t=s.includes(a+' routes to right');return [t?'Commissural':'Association',(t?a:b)-(rev?2:0)];}
 case 54:{const q=classify(s.split('.')[1]);return [q,'Projection',s.includes('starts in left')?'Right':'Left',q==='Commissural'?a:a+b];}
 case 61:{const x=c-(rev?1:0);return [x<a?'Parcel A':'Parcel B',x<b?'Parcel A':'Parcel B',Math.abs(x-b)];}
 case 62:{const direct=!s.includes('no direct');return [direct?'Direct and indirect':'Indirect only',a+Number(direct)-Number(rev),'A possible relation between two regions'];}
 case 63:{
   const cell=x=>Math.trunc((x-a-Number(rev))/b);
   return [cell(c)===cell(d)?'Same cell':'Different cells',cell(d)];
 }
 case 64:{const p=b-Number(rev),q=a-p;return [q,p===q?'Tie':p>q?'A':'B','No, it describes shared positions'];}
 default:throw Error('Missing anatomical fixture '+n);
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
