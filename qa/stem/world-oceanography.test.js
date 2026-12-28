'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/oceanography.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U11').planets.find(p=>p.id==='U11-P03');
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
test('Oceanography matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U11-P03-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Oceanography');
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

const guided={11:[450],12:[2],13:['Local trough'],14:['B'],21:[6],22:[35],23:[1025.6],24:['Stable'],31:[6],32:[3],33:[3],34:[2],41:[.1],42:['Left'],43:['Upwelling'],44:['East'],51:['Into air'],52:['Decreased'],53:[8],54:['Both signs match'],61:[1],62:[4],63:[6],64:['Lower']};
const round=x=>Math.round(x*1e4+1e-8)/1e4;
test('Density signs, shore orientation, water and heat budgets on every control combination',()=>{
 for(const {a,b} of states(lesson(24))){
   const data=n=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
   close(parseFloat(data(11).Depth),(.2+.2*a)*(1500-50*b));
   close(parseFloat(data(24)['Surface minus lower']),.4*a-.8*b);
   assert.equal(data(24)['Initial state'],a===b*2?'Neutral':a>b*2?'Unstable':'Stable');
   close(parseFloat(data(34).Midpoint),.5*(parseFloat(data(34).Crest)+parseFloat(data(34).Trough)));
   assert.equal(data(44)['At shore'],a===2?'No wind effect':a===b?'Upwelling':'Downwelling');
   close(parseFloat(data(53)['Final upper']),(4-a)+(3+2*b)*a);
   close(parseFloat(data(61).Rise),2*(1+b)/2**a);
   close(parseFloat(data(64)['Observed minus listed']),2*(a-b-1));
 }
});
const relief=x=>x>0?'Local ridge':x<0?'Local trough':'Level segment';
const coverage='How far the feature extends sideways';
const vert=x=>x>0?'Upwelling':x<0?'Downwelling':'None';
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c=0,d=0,e=0,f=0]=ns;
 switch(n){
 case 11:return [round((a-c)*b/2),'The sound crosses the depth twice'];
 case 12:return [(b+e-a)/(c+d),b+e-a,'A transition to steeper descent'];
 case 13:return [relief(a-b+c),a-b+c,coverage];
 case 14:{
   const z=b-(rev?d:0);
   return [z===ns.at(-2)?'A':'B',z,relief(a-b),coverage];
 }
 case 21:{
   const x=round(a-b-d),y=round(b+d-c);
   return [x,round(a-c),x===y?'Equal':x>y?'Upper':'Lower','A rapid temperature change with depth'];
 }
 case 22:{
   const z=a+(s.includes('Add ')?1:-1)*(c-d);
   return [z,b/z,'Salt mass fraction decreases'];
 }
 case 23:{
   const v=round(1000+.8*(b-(rev?c:0))-.2*a);
   return [v,v===1026?'Equal':v>1026?'A':'B','To remove compression as a difference'];
 }
 case 24:{
   const v=round((a-(rev?c:0)-4*b)/5);
   return [v,v>0?'Unstable':v<0?'Stable':'Neutral in this model','Denser water lies below lighter water'];
 }
 case 31:return [(c-b)/(a-1),a-1,'Time from one crest to the next'];
 case 32:return [round(a-b+c),'Differential gravity of the Moon and Sun'];
 case 33:return [b-a-c,b-a>c?'Seaward':'Landward','Track a common elevation contour at repeat surveys'];
 case 34:return [round((a+b)/2-c),round((a-b)/2),'Opposite wave offsets cancel in their mean'];
 case 41:return [round((a-(rev?b:0))**2*ns.at(-1)),'Horizontal momentum'];
 case 42:{
   const dir=s.includes('equatorial')?0:s.includes('northern')?1:-1,h=s.includes('heads north')!==rev?1:-1;
   return [['Left','Neither','Right'][1+dir],['West','Neither','East'][1+h*dir],'Hemisphere and heading'];
 }
 case 43:{
   const v=a-b+(s.includes('of import')?-c:c);
   return [v,vert(v),'Deeper water replaces the departing water'];
 }
 case 44:{
   const east=s.includes('Northern')===s.includes('toward the north'),out=east===s.includes('east of land'),v=(a-(b||0))*(out?1:-1);
   return [east?'East':'West',vert(v),v,'Transport integrated through the wind-driven layer'];
 }
 case 51:{
   const z=round(a-b+c);
   return [z,z>0?'Into sea':z<0?'Into air':'No net transfer','Air minus surface-water partial pressure'];
 }
 case 52:return [round(d-c-e),d-c-e>0?'Increased':'Decreased','No, other factors can vary'];
 case 53:return [round(rev?(3*a+b)/4:(a+b)/2),'Breakdown of sinking organic matter'];
 case 54:return [d-b-e,c<a?'Only oxygen loss matches':d-e>b?'Only nitrate gain matches':'Both signs match','Water masses and mixing can also differ'];
 case 61:return [(b-(rev?c:0))/a/ns.at(-1),'More water shares the energy'];
 case 62:return [a-b-c,a,'Incoming and outgoing temperatures differ'];
 case 63:return [round(a+b-c),b-c,'Meltwater arriving from land ice'];
 case 64:{
    const delta=round(a-b-c-d);
    return [round(b+c+d),delta,delta>0?'Greater':delta<0?'Lower':'Equal','The listed terms do not close the budget'];
 }
 default:throw Error(n);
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
