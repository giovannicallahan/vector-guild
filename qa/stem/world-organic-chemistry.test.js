'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/organic-chemistry.js');
const catalog=require('../../docs/stem/catalog/curriculum.json').universes.find(u=>u.id==='U03').planets.find(p=>p.id==='U03-P02');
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
test('Organic Chemistry matches the published syllabus, seeks deterministically, every setting is visible',()=>{
  assert.equal(lessons.length,24);
  assert.deepEqual(Object.keys(PlanetLessons).filter(x=>x.startsWith('U03-P02-')),ids);
  const lines=new Set();
  let samples=0;
  for(const m of lessons){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Organic Chemistry');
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
  assert.equal(samples,317);
});
const lesson=n=>lessons.find(m=>label(m)===n);
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const round=x=>Number((x+1e-12).toFixed(2));
const states=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0);
const sub=(a,b)=>a.map((x,j)=>x-b[j]);
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
function signedVolume(vertices){
 const [p,q,r,s]=vertices;
 return dot(sub(p,s),cross(sub(q,s),sub(r,s)))/6;
}
test('Regular tetrahedra retain all six angles and the signed volume of ordered ligand sites',()=>{
 let seen=0;
 for(const n of [31,32,34]){
   const m=lesson(n);
   for(const v of states(m)){
     const {model:data,rows}=m.experiment(v);
     const xyz=data.vtx||data.vertices;
     for(const p of xyz)for(const q of xyz)close(dot(p,q),p===q?1:-1/3);
     const orientation=signedVolume(xyz);
     close(Math.abs(orientation),8/(9*Math.sqrt(3)));
     if(n===31){
       assert.equal(rows.at(-1)[1],v.site===1?'Yes':'No');
       if(v.site===1){
         // Exchanging the identical Me ligands gives exactly the same labeled
         // model even though an arbitrarily ordered tetrahedron changes sign.
         const [a,b,c,d]=xyz;
         close(signedVolume([a,c,b,d]),-orientation);
       }
     }
     const positive=n===31||!!(n===32?v.hand:v.relation);
     assert.equal(orientation>0,positive);
     if(n===32){
       const [[x1,y1],[x2,y2],[x3,y3],[,,z4]]=xyz;
       const clockwise=(x2-x1)*(y3-y1)-(x3-x1)*(y2-y1)<0;
       assert.equal(z4>0,!!v.side);
       assert.equal(rows[0][1],clockwise?'Clockwise':'Counterclockwise');
       assert.equal(rows[2][1],clockwise===(z4<0)?'R':'S');
     }else{
       assert.equal(m.drag({x:.53+.44*v.turn/12,y:.5,values:v}).value,v.turn);
       assert.equal(m.drag({x:.15,y:.5,values:v}),null);
     }
     seen++;
   }
 }
 assert.equal(seen,107);
});
test('Independent balances, charge sheets, nominal formulas, spectroscopy and stereochemical limits',()=>{
 for(const n of [11,14,23,41,43,51,52,53,54,61,62,63,64])for(const v of states(lesson(n))){
   const {model:data,rows}=lesson(n).experiment(v),r=rows.map(x=>x[1]);
   switch(n){
   case 11:assert.equal(data.h+data.d+data.o-1,4); break;
   case 14:{
     const bonds=3+v.size+Number(v.form!==0);
     assert.equal(r[1]+r[2]+2*bonds,4*(3+v.size)+2);break;
   }
   case 23:{
     if(v.ring!==4){close(numbers(r[1])[0],180*(v.ring+1)/(v.ring+3),.0051);break;}
     const d=Math.sqrt(3)/2,sep=2/Math.sqrt(32),a=[-.5,d,-sep],b=[-.5,-d,-sep];
     const angle=Math.acos(dot(a,b)/Math.hypot(...a)/Math.hypot(...b))*180/Math.PI;
     close(angle,109.47122063449069);
     close(numbers(r[1])[0],angle,.0051);break;
   }
   case 41:assert.equal(data.order[0]+data.order[1],3);assert.equal(data.charge[0]+data.charge[1],-1);break;
   case 43:{
     const Ka=10**-[4.76,3.83][v.acid],h=10**-[3,3.83,4.76,5,6][v.ph];
     close(data.f,Ka/(Ka+h));close(r[2],Ka/h,.000051);break;
   }
   case 51:{
     const present=[[true,true,false,true],[false,true,true,false],[false,true,false,true]][v.record][v.probe];
     assert.equal(numbers(r[2])[0]<90,present);break;
   }
   case 52:assert.equal(r[1]+1,r[2]);if(v.trace)assert.equal(r[1]+numbers(r[3])[0],5);break;
   case 53:assert.equal(data.mass,[46,58,60][v.record]);assert(data.mass>data.b);break;
   case 54:assert.equal(numbers(r[3]).reduce((a,x)=>a+x),v.record===2?8:7);break;
   case 61:if(!v.path)close(r[2],[1,.75,.5,.25,0][v.twist]);break;
   case 62:assert.equal(r[3],v.circuit?'Nonaromatic':v.sites%2?'Aromatic':'Antiaromatic');break;
   case 63:if(v.test)assert.equal(numbers(r[1])[0]+numbers(r[2])[0],0);break;
   case 64:assert.equal(data.angle,[0,-18,18][v.sample]);assert.equal(r[1],v.sample?1:2);break;
   }
 }
});
const guided={11:[1],12:[7],13:['Ketone'],14:[8],21:[5],22:[60],23:[60],24:[5],
 31:[3],32:['S'],33:['Enantiomers'],34:['Enantiomers'],41:[1.5],42:['One link'],43:[10],44:['Glycolate'],
 51:['Carbonyl C=O'],52:[3],53:[60],54:['Propan-2-ol'],61:[.25],62:['Antiaromatic'],63:[-15],64:['Both mirror candidates remain']};
function solve(n,{scene:s,questions:q},rev){
 const ns=numbers(s),[a,b,c,d,e,f]=ns;
 const pick=(i,expected)=>assert.equal(answer(q[i]),typeof expected==='boolean'?expected?'Yes':'No':expected,s);
 switch(n){
 case 11:return [4-b-Number(s.includes('double')),4*a-2*(a-1)];
 case 12:return [rev?2*(a+b+2):a+b+1];
 case 13:pick(0,/C–O–C|two saturated carbon/.test(s)?'Ether':/C–O–H|one hydrogen/.test(s)?'Alcohol':'Ketone');return [];
 case 14:return [rev?(4*a+2*b-c)/2:4*a+2*b-2*c];
 case 21:assert.equal(b+c,a);pick(1,'Constitutional isomers');return [c+2];
 case 22:{
   const delta=rev?a+b:a;
   const y=Math.cos(delta*Math.PI/60);
   pick(1,y>.9?'Eclipsed':y<-.9?'Staggered':'Intermediate');
   return [delta-120*Math.floor(delta/120)];
 }
 case 23:return [round(Math.abs((rev?c:a)-109.5))];
 case 24:{
   const arms=x=>[1,x-1,a-x].sort((u,v)=>u-v).join(',');
   pick(1,arms(b)===arms(c));return [a-b+1];
 }
 case 31:pick(1,rev?a===b:a!==b);return [a===b?3:4];
 case 32:{
   const pts=ns.map(t=>[Math.sin(t*Math.PI/180),Math.cos(t*Math.PI/180),0]);
   const turn=cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]))[2];
   pick(0,(turn<0)!==s.includes('toward')?'R':'S');return [];
 }
 case 33:{
   let [p,q]=s.match(/[RS]{2}/g);
   if(s.includes('longer end'))q=q[1]+q[0];
   const difference=Number(p[0]!==q[0])+Number(p[1]!==q[1]);
   pick(0,['Identical','Diastereomers','Enantiomers'][difference]);return [];
 }
 case 34:pick(0,s.includes('two pairs'));return [];
 case 41:if(rev)pick(1,a-b===b);pick(2,'Equivalent');return [a-b];
 case 42:{
   const origin=rev?a:1,x=Math.abs(c-origin),y=Math.abs(d-origin);
   pick(1,x<y?'A':x>y?'B':'Tie');return [x];
 }
 case 43:{
   const delta=rev?Math.log10(b):Math.round(b-a);
   pick(1,delta===0?'Equal amounts':delta>0?'A⁻ dominates':'HA dominates');
   return [rev?+(a+delta).toFixed(4):Math.pow(10,delta)];
 }
 case 44:{
   const markers=Array.from(s.matchAll(/([PQR]) has (.*?)(?=\. [A-Z])/g),m=>m.slice(1));
   const rank=x=>rev?numbers(x)[0]:x.includes('localized')?2:x.includes('alone')?1:0;
   markers.sort((a,b)=>rank(a[1])-rank(b[1]));pick(0,markers[0][0]);pick(1,markers[1][0]);return [];
 }
 case 51:{
   const oh=/broad [^.]*present/.test(s),co=/sharp [^.]*present/.test(s);
   pick(0,(rev?['Propan-1-ol','Propanone','Methoxyethane']:['Alcohol','Ketone','Ether'])[oh?0:co?1:2]);pick(1,false);return [];
 }
 case 52:{
   const own=(rev?a-b:b)/(a/5);
   return [own,own===2?4:3];
 }
 case 53:{
   const nominal=a*d+b*e+c*f;
   if(rev)pick(1,nominal===ns.at(-1));
   pick(2,'Greatest relative intensity');return [nominal];
 }
 case 54:{
   const x=numbers(s.split('A complete')[1]),ether=s.includes('lacks');
   const groups=rev?x.length:x[0];
   pick(0,ether?'Methoxyethane':groups===2?'Propan-2-ol':'Propan-1-ol');
   if(rev)return [x.reduce((a,b)=>a+b)/(ether?8:7)];
   pick(1,ether);return [];
 }
 case 61:close(Math.cos(a*Math.PI/180),c,.000051);pick(1,a<90&&!s.includes('interrupts'));return [round(c*c)];
 case 62:{
   const electrons=rev?2*b:b;
   const aromatic=[2,6,10,14,18].includes(electrons);
   pick(1,s.includes('is planar')?(aromatic?'Aromatic':'Antiaromatic'):'Nonaromatic');return rev?[electrons]:[];
 }
 case 63:return [round(-a*(rev?b:1))];
 case 64:{
   const [ref,reading]=numbers(s.split('standard gives')[1]);
   if(rev){const [target,total]=numbers(s.split('an integral of')[1]);assert.equal(total/target,9);}
   pick(0,'Butan-1-ol');
   if(reading==null)pick(1,'Both mirror candidates remain');
   else{
     const same=Math.sign(ref)===Math.sign(reading);
     pick(1,(s.includes('R standard')===same?'R':'S')+' butan-2-ol');
   }
   return [];
 }
 default:throw Error('Unknown Organic Chemistry case '+n);
 }
}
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
