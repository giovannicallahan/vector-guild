'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/robotics.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U10').planets.find(p=>p.id==='U10-P05');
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
test('Robotics matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U10-P05-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Robotics');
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
  assert.equal(samples,152);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);

const guided={11:['Revolute'],12:[60],13:[30],14:[1],21:[7],22:[-3],23:[2],24:[-2],31:[2],32:['Yes'],33:[1],34:[1],41:[4],42:[6],43:[4],44:[4],51:[-3],52:[7],53:[3],54:[3],61:[0],62:[16],63:[.5],64:[1]};
const yn=x=>x?'Yes':'No';
const cardinal=(length,deg)=>[[length,0],[0,length],[-length,0],[0,-length]][((deg/90)%4+4)%4];
function finalPoint(a,b,t,h){
 const u=cardinal(a,t),v=cardinal(b,t+h);
 return [u[0]+v[0],u[1]+v[1]];
}
test('Elbow intersections, direct drag, quarter-turn frames, delayed traces and continuous sweep clearance',()=>{
 const read=(n,a,b)=>Object.fromEntries(lesson(n).experiment({a,b}).rows);
 for(const {a,b} of states(lesson(31))){
   const p=read(31,a,b),r=3+a/2;
   assert.deepEqual(lesson(31).drag({x:(213+r*68)/800,y:.5,values:{a:0,b}}),{id:'a',value:a});
   assert.equal(p.Solutions,r>5?0:r===5?1:2);
   if(r>5)continue;
   const [x,y]=numbers(p.Elbow);
   close(Math.hypot(x,y),3,.0001);
   close(Math.hypot(x-r,y),2,.0001);
   assert(b?y<=0:y>=0);
 }
 for(const {a,b} of states(lesson(24))){
   assert.deepEqual(numbers(read(23,a,b).Tip),finalPoint(3,2,90*a,b?-90:90).map(x=>x||0));
   assert.deepEqual(numbers(read(24,a,b)['Final tip']),finalPoint(3,2,90*b,90*(a-1)).map(x=>x||0));
   const g=[.25,.5,1][a],v=read(54,a,b);
   let x=0,prev=0;
   for(const reported of numbers(v['Position trace'])){
     close(x,reported,.000051);
     const increment=g*(8-(b?prev:x));
     prev=x;x+=increment;
   }
   // Point-to-segment projection sampled at 0.25 degree steps including zero.
   let nearest=Infinity;
   for(let j=-120;j<=120;j++){
     const z=j*Math.PI/720,x=Math.cos(z),y=Math.sin(z),d=5+a;
     const radius=Math.min(5,d*x);
     nearest=Math.min(nearest,Math.hypot(d-radius*x,radius*y));
   }
   close(nearest-1-b,read(64,a,b)['Worst gap']);
 }
});
function solve(n,{scene:s},rev){
 const ns=numbers(s),[a,b,c,d,e,f,g,h]=ns;
 switch(n){
 case 11:return [s.includes('slide along')?'Prismatic':'Revolute',a+b-Number(rev)];
 case 12:return [a*b/c,(s.includes('counterclockwise')!==rev)?'Clockwise':'Counterclockwise'];
 case 13:return [ns.at(-1)-(c-(rev?d:0))*b/a,'Actual motion can differ from the request'];
 case 14:{const l=a+(d||0);return [yn(c>=Math.abs(l-b)&&c<=l+b),l+b];}
 case 21:return [a+(rev?-c:c),b+(rev?-d:d),'The origin and orientation of its frame'];
 case 22:return [rev?b:-b,rev?-a:a,'Its distance from the origin'];
 case 23:return [...finalPoint(a,b,c,d),'Shoulder angle plus elbow angle'];
 case 24:{const start=finalPoint(a,b,c,d),end=finalPoint(a,b,c,e);return [end[0]-start[0],end[1]-start[1],'The elbow pivot in world coordinates'];}
 case 31:{
   const r=c-Number(rev),z=(r*r-a*a-b*b)/(2*a*b);
   return [r,Math.abs(z)>1?0:Math.abs(z)===1?1:2,'It seeks joint settings for a specified target'];
 }
 case 32:{const v=rev?-a:a;return [yn(v>=b&&v<=c),Math.abs(v*d)];}
 case 33:{const t=c+(d||0);return [finalPoint(a,b,0,t)[0],t%180?'Two':'One','One instantaneous tip direction is lost'];}
 case 34:return [a+b-c,c<a+b||(!rev&&c===a+b)?1:0,'The elbow positions coincide'];
 case 41:return [Math.max(a,b,c)-Math.min(a,b,c),(a+b+c)/3-(d||0),'The displayed measurements vary'];
 case 42:return [c-b+a-(d||0),'A constant additive bias'];
 case 43:return [(a*(rev?d:c)+b*(rev?c:d))/(c+d),'Moves the estimate toward that reading if the inputs differ'];
 case 44:return [(a+c+(g||0))/(rev?3:2)-e,(b+d+(h||0))/(rev?3:2)-f,'Each axis has its own signed offset'];
 case 51:{const v=a-b+(c||0);return [v,v<0?'Left':v>0?'Right':'No motion'];}
 case 52:return [b+(a-b)*(1-c)**(rev?2:1),'Multiply the error by the gain'];
 case 53:{const y=ns.slice(2),j=y.findIndex((_,i)=>y.slice(i).every(z=>Math.abs(z-a)<=b));return [j,a+b,'A later sample may leave the band'];}
 case 54:{const x=a+c*(b-a),z=x+c*(b-(rev?a:x));return [x,z,Math.max(0,x-b,z-b),'It can correct an error that has already changed'];}
 case 61:{const v=Math.hypot(Math.max(0,b,-c),d)-a-e;return [v,yn(v>0),c-b];}
 case 62:{const x=a+b*e,y=c+d*e+(f||0);return [x,y,x<y?'A':x===y?'Tie':'B','A large turning penalty can outweigh distance'];}
 case 63:{const v=a-b-c-(d||0);return [a-b,v,yn(v>0),'All positions allowed by the stated error bound'];}
 case 64:{const v=d-c-e-(a+b);return [a+b,v,yn(v>0),'The whole swept path and relevant uncertainty'];}
 default:throw Error('Missing robot check '+n);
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
