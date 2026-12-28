'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/civil-engineering.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U10').planets.find(p=>p.id==='U10-P03');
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
test('Civil Engineering matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U10-P03-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Civil Engineering');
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
  assert.equal(samples,142);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={11:['South'],12:[90],13:['Lower'],14:['Neither'],21:[6],22:[5],23:[8],24:[8],31:[3],32:[5],33:[6],34:[2],41:[12],42:[32],43:[2],44:[3],51:[14],52:[8],53:[2],54:[17],61:[4],62:[34],63:[-2],64:[51]};
test('Moment balance, simulated frame magnitudes, conservation, routes, queue and life-cycle checks',()=>{
 const read=(n,a,b)=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
 for(const {a,b} of states(lesson(21))){
   const t=read(21,a,b),L=parseInt(t['Left up']),R=parseInt(t['Right up']),P=12*(b+1);
   assert.equal(L+R,P);
   assert.equal(R*4,P*(a+1));
   const triangle=read(24,a,b),v=parseInt(triangle['Right magnitude']);
   assert.equal(v*6,(a+1)*6*(b?4:5));
   assert.equal(parseInt(read(23,a,b)['Center drop']),[2,16,54][a]/(1+b));
   assert.equal(parseInt(read(42,a,b)['Runoff']),10*(b?6:3)-a*4*(b?4:3));
   const store=read(43,a,b);
   assert.equal(parseInt(store.Initial)+parseInt(store.Inflow),parseInt(store.Stored)+parseInt(store.Release)+parseInt(store.Overflow));
   const junction=read(44,a,b);
   assert.equal(parseInt(junction['Left inflow'])+4,parseInt(junction['Left held'])+parseInt(junction['Junction held'])+parseInt(junction.Outflow));
   const n=read(53,a,b);
   assert.equal(n['Final waiting'],Math.max(0,Math.max(0,n['First arrivals']-n['Service each period'])+5-n['Service each period']));
   const council=read(64,a,b);
   assert.equal(council['Six-period total'],[60,51,53][a]);
   assert.equal(council['Meets both rules'],a&&(!b||a===2)?'Yes':'No');
 }
});
const yn=x=>x?'Yes':'No';
const ends=(x,y)=>x>y?'Left':x<y?'Right':'Equal';
const up=(x,y)=>x?'Upper':y?'Lower':'Neither';
function solve(n,{scene:s},rev){
 const [a,b,c,d,e,f,g,h,j,k]=numbers(s);
 switch(n){
 case 11:return [a>b?'South':'North',a+b-Number(rev),'They may face different barriers'];
 case 12:return [a*b*(rev?2:1),'Each printed centimeter represents twice the distance'];
 case 13:return [up(s.includes('lower route has steps'),!rev&&s.includes('upper route has steps')),b-a];
 case 14:return [up(b+Number(rev)<a,s.includes('always open and step-free.')),b+Number(rev),'A route must be open when it is needed'];
 case 21:{const right=a*(rev?b-c:c)/b;return [right,ends(a-right,right),'Vertical force and moment'];}
 case 22:{const t=s.includes('one bottom');return [(d+(e||0))/2*(t?a:c)/b,t?'Tension':'Compression','Axial tension or compression, possibly zero'];}
 case 23:return [Number((1000*a*(c*(rev?2:1))**3/(d*b)).toFixed(4)),'Increase flexural rigidity'];
 case 24:{
   const right=b*c/a,t=s.endsWith('tie.');
   const vertical=(s.includes('left frame')?b-right:right)/2;
   return [vertical*(t?d:f)/e,t?'Tension':'Compression',ends(b-right,right),'Each upward reaction becomes the equal downward load on that frame'];
 }
 case 31:return [b/a/(rev?2:1),'Less movement'];
 case 32:return [Math.abs(a-b),ends(a,b),(a+b)/2+(c||0)];
 case 33:return [b/a/(rev?2:1),'It halves'];
 case 34:{const force=a+(d||0);return [Math.abs(force/b-force/c),ends(c,b),'Yes, the movement can be less even'];}
 case 41:return [(a-b-Number(rev))*c,'Which ground drains toward that outlet'];
 case 42:return [(a-b)*c+b*Math.max(c-d,0),'How much water soaks in instead of running off'];
 case 43:{const left=Math.max(0,a+b-c+(e||0));return [Math.max(0,left-d),Math.min(d,left),'It reduces the space for new inflow'];}
 case 44:return [a-b,Math.max(0,b+c+(e||0)-d),'The shared outlet may already be full'];
 case 51:{const x=a+(c||0),y=b-(c||0);return [Math.max(x,y),x>y?'First':'Second','Arrivals may concentrate within one interval'];}
 case 52:return [Math.min(a*(rev?3:2),b),'By the lower capacity when demand is sufficient'];
 case 53:return [Math.max(0,a-Math.min(a,c)+b-c-(d||0)),'When service exceeds new arrivals and a queue was present'];
 case 54:return [(a*(b+(e||0))+c*d)/(a+c),a+c,'Total traveler-minutes divided by travelers'];
 case 61:return [c-Number(rev),yn(c-Number(rev)>=b),'Coverage for those scenarios'];
 case 62:{const x=a+b*e,y=c+d*e+(f||0);return [x,y,x>y?'B':'A','Initial and later costs over a shared period'];}
 case 63:return [rev?(3*a+b)/4:(a+b)/2,yn(Math.max(a,b)<=0),'A gain for many can hide a loss for others'];
 case 64:{
   const costA=f+h*k,costB=g+j*k,qA=(a-c)*b,qB=(a-d)*b;
   const okA=qA<=e&&s.includes('Both plans connect'),okB=qB<=e;
   return [qB,costA,okA&&(!okB||costA<costB)?'A':okB?'B':'Neither','Report costs, constraints and district outcomes'];
 }
 default:throw Error('Missing town check '+n);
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
