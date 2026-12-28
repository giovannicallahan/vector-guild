'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/biochemistry.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U03-P06-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const numbers=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
function answers(country,scene,review){
  const x=numbers(scene);
  switch(country){
    case 1:{
      const changes=x.slice(1,4).map((p,j)=>Math.abs(x[j]-p));
      const min=Math.min(...changes),j=changes.indexOf(min);
      assert.equal(changes.filter(c=>c===min).length,1);
      return review?[x[j+5],x[8]-min]:[x[j+4],/equal disturbance/];
    }
    case 2:{
      const a=x[0]-x[1],b=x[2]-(review?x[3]:0);
      assert.notEqual(a,b);
      return [review?Math.abs(a-b):a,a>b?/^A$/:/^B$/];
    }
    case 3:{
      const [n,u,v]=x;
      const shared=review?u+v-n:n-u;
      assert.ok(shared<(review?u:n));
      return [shared,/marked closed images exist/];
    }
    case 4:{
      const [l,m,v,r,s]=x,dc=l-r/v,dd=m-s/v;
      assert.ok(dc>0&&dd<0);
      return [dc,scene.includes('Both shapes')?/^Circles right and/:scene.includes('Circles only')?/^Circles right alone/:/^Diamonds left alone/];
    }
    case 5:{
      const [input,output,energy,work,kept=0]=x;
      return [input-output,energy-work-kept];
    }
    case 6:{
      const [amount,keptA,keptB,extras=0]=x;
      const a=amount-keptA+extras,b=amount-keptB;
      assert.notEqual(a,b);
      return [review?a:b,a>b?/^A$/:/^B$/];
    }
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
assert.ok(checked>=2400);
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
console.log('Verified',checked,'generated answer keys from 1200 Biochemistry capital cases and restored',modules.length,'journals.');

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
    const close=(i,x)=>assert.ok(Math.abs(parseFloat(rows[i].replaceAll('−','-'))-x)<.000051,m.id+' '+rows+' / '+x);
    switch(Number(m.id[10])){
      case 1:{
        const ph=numbers(rows[0]);
        assert.equal(rows[1],b+' to '+(b+1));close(2,Math.abs(ph[b]-ph[b+1]));break;
      }
      case 2:{
        const sites=[2,4,3][a],hidden=b?[1,1,2][a]:0;
        close(0,sites);close(1,sites-hidden);close(2,(b?3:6)-sites+hidden);break;
      }
      case 3:assert.deepEqual(rows,[a?'Open':'Closed',b?'Visible':'Absent',a&&b?'Yes':'No']);break;
      case 4:{
        for(const j of [0,1]){
          const [l,r]=numbers(rows[j]);
          const blocked=a===1-j;
          assert.equal(rows[j+2],l===r||blocked?'No net':l>r?'Right':'Left');
        }
        break;
      }
      case 5:{
        const [incoming,outgoing]=numbers(rows[0]);
        close(1,incoming-outgoing);close(2,Number(rows[3])+Number(rows[4]));
        break;
      }
      case 6:{
        const originals=a?6:9,turnover=[0,3,5][a];
        assert.deepEqual(rows,['9',b?String(originals):'Hidden',...Array(2).fill(b===2?String(turnover):'Hidden')]);
        break;
      }

    }
  }
}
console.log(controlStates,'distinct control states checked, including independent capital calculations.');

for(const phase of ['transfer','advanced']){
  const winners=new Set();
  for(let i=0;i<100;i++){
    const q=modules.at(-1)[phase](i).questions.at(-1);
    winners.add(q.options[q.answer]);
  }
  assert.equal(winners.size,2);
}
