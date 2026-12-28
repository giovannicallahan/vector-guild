'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/inorganic-chemistry.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U03-P03-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const numbers=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
// Count all three-site subsets on a signed axis basis. A facial set has three
// right angles and a meridional one has two right angles plus a straight angle.
const subsets=[];
for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<6;k++){
  const axes=[i,j,k].map(x=>Math.floor(x/2));
  subsets.push(Number(axes[0]!==axes[1])+Number(axes[1]!==axes[2])+Number(axes[0]!==axes[2]));
}
const faces=subsets.filter(x=>x===3).length;
const meridians=subsets.filter(x=>x===2).length;
assert.deepEqual([faces,meridians],[8,12]);
function answers(country,scene,review){
  const [a,b,c]=numbers(scene);
  switch(country){
    case 1:{
      if(review)return [3*a-2*b,/cannot determine localization/];
      const ferric=Array.from({length:a+1},(_,k)=>k).filter(k=>(a-k)*2+k*3===2*b);
      assert.equal(ferric.length,1);
      return [ferric[0],a-ferric[0]];
    }
    case 2:{
      const corners=8*a/8,interior=review?a/2:a;
      if(review)return [2*(b-corners-interior)/a,interior];
      return [a*b/2,corners+interior+a*b/2];
    }
    case 3:{
      if(review)return [2*(a-b),/matching coordinates/];
      const sites=scene.includes('not all coplanar')?6:4;
      return [a*sites,/Both candidates have opposite/];
    }
    case 4:{
      if(review)return [a*faces,a*meridians];
      return [a-b,3*(a-b)+2*b];
    }
    case 5:{
      if(review){
        const n=Math.sqrt(1+b/a)-1;
        assert.ok([0,4].includes(n));
        return [n,a*(6-n)/2];
      }
      const d=b-c;
      assert.ok([6,7].includes(d));
      return [d,a*(10-d)];
    }
    case 6:return review?[c/b,c/a]:[b/a,b/(a*c)];
  }
}
function assess(m,phase,round){
  const {scene,questions}=m[phase](round);
  const expected=answers(Number(m.id[10]),scene,phase==='advanced');
  assert.equal(expected.length,questions.length);
  return questions.map((q,i)=>{
    const x=expected[i];
    const value=typeof x==='number'?String(x):q.options.findIndex(v=>x.test(v));
    assert.equal(R.grade(q,value),true,scene+' / '+q.ask+' / '+x);
    assert.equal(R.grade(q,typeof x==='number'?String(x+1):(value+1)%q.options.length),false);
    return value;
  });
}
let checked=0;
for(const m of modules.filter(m=>m.id.endsWith('CAP'))){
  for(const phase of ['transfer','advanced'])for(let i=0;i<100;i++)checked+=assess(m,phase,i).length;
}
assert.ok(checked===2400);
const journal=R.open(null,globalThis.PlanetLessons);
for(const m of modules){
  const current=()=>journal.page(m);
  const act=(type,props)=>assert.ok(journal.act(m,{type,...props}),m.id+' '+type);
  const answer=()=>{
    const {phase,round}=current(),{questions}=R.task(m,current());
    const answers=m.id.endsWith('CAP')&&phase!=='guide'?assess(m,phase,current().caseIndex??round):questions.map(q=>q.options?q.answer:String(q.number));
    act('check',{answers});
  };
  act('predict',{idea:0,reason:0,confidence:1});
  for(const trial of m.trials){
    for(const [id,value] of Object.entries(trial.values))if(current().values[id]!==value)act('set',{id,value});
  }
  assert.ok(R.ready(m,current()),m.id);
  act('guide');answer();act('next');
  act('hint');answer();
  assert.equal(current().mastered,false);
  act('next');answer();
  assert.ok(current().mastered);
  act('practice');answer();
  assert.equal(current().recalls,1);
}
const copy=R.open(null,globalThis.PlanetLessons);
assert.ok(copy.restore(journal.export()));
for(const m of modules)assert.deepEqual(copy.page(m),journal.page(m));
console.log('Verified',checked,'generated answer keys from 1200 Inorganic Chemistry capital cases and restored',modules.length,'journals.');

let controlStates=0;
for(const m of modules){
  const images=new Set();
  const [u,v]=m.controls;
  for(const [a] of u.options.entries())for(const [b] of v.options.entries()){
    const values={[u.id]:a,[v.id]:b};
    const data=m.experiment(values);
    const svg=m.draw({mode:'experiment',values,data,motion:false,time:16});
    assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
    assert.ok(!images.has(svg),m.id);
    images.add(svg);
    controlStates++;
    if(!m.id.endsWith('CAP'))continue;
    const rows=data.rows.map(r=>r[1]);
    const close=(i,x)=>assert.ok(Math.abs(parseFloat(rows[i])-x)<.000051,m.id+' '+rows+' / '+x);
    switch(Number(m.id[10])){
      case 1:{
        const iron=a+1+2*b,oxygen=a+1+3*b;
        [iron,oxygen,2*oxygen,2*oxygen/iron].forEach((n,i)=>close(i,n));
        assert.equal(rows[4],(a+1)+' / '+2*b);break;
      }
      case 2:{
        const count=Number(a!==2)+Number(a!==0)+b+1;
        close(3,count);close(4,(b+1)*100/count);break;
      }
      case 3:{
        const table=[[4,'No','No','No','Td'],[6,'Yes','Yes','No','Oh'],[4,'Yes','Yes','Yes','D4h'],[3,'No','No','Yes','D3h']][a];
        close(0,table[0]);assert.equal(rows[1],table[b+1]);assert.equal(rows[3],table[4]);break;
      }
      case 4:{
        const axes=new Set(rows[0].split(', ').map(s=>s.at(-1)));
        close(1,3-axes.size);assert.equal(rows[2],axes.size===3?'Facial':'Meridional');break;
      }
      case 5:{
        const d=4+a,n=(b?[2,1,0,1,2]:[4,5,4,3,2])[a];
        close(2,d);close(3,n);close(4,Math.sqrt(n*(n+2)));break;
      }
      case 6:{
        const conductivity=a===2?8:16;
        close(0,8);close(1,conductivity);
        if(b)close(3,conductivity/(parseFloat(rows[2])*1e21*1.6e-19));
        else assert.equal(rows[3],'Undetermined');
        break;
      }
    }
  }
}
console.log(controlStates,'distinct control states checked, including independent capital calculations.');
