'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/plant-physiology.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U05-P02-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const numbers=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
// Recover each answer from the published fictional record, independent of
// the lesson's generator. Compare adjacent potentials rather than endpoints.
function pattern(xs){
  if(xs.some((x,j)=>j>0&&x>xs[j-1]))return 'A reversed step';
  if(xs.some((x,j)=>j>0&&x===xs[j-1]))return 'A flat step';
  return 'All three forward';
}
const only=n=>new RegExp('^'+n+'$');
const held=(m,o)=>m?'Moisture matched':o?'Oxygen matched':'Neither matched';
const limitation=/other differences could remain/;
function answers(country,scene,review){
  const n=numbers(scene);
  switch(country){
    case 1:{
      const [total,water,p]=n,dry=total-water;
      assert.ok(dry>0);
      return [review?dry*p/100:dry,/Atmospheric carbon dioxide/,/Stored water can change/];
    }
    case 2:{
      if(review){
        assert.match(scene,/third station gains one/);
        n[2]++;
      }
      return [only(pattern(n)),n[0]-n.at(-1),/intermediate rise/];
    }
    case 3:{
      const [days,hours,dark,uptake,release]=n;
      assert.equal(hours+dark,24);
      if(review)assert.match(scene,/Daylight respiration releases one/);
      // Integrate an explicit day's ledger to avoid counting light respiration twice.
      let day=0;
      for(let h=0;h<24;h++)day+=h<hours?uptake-Number(review):-release;
      return [day*days,day>0?/Net uptake/:day<0?/Net release/:/Zero net/,/Cellular respiration/];
    }
    case 4:{
      const [supply,fruit,gain]=n;
      if(review)assert.match(scene,/rises by four/);
      const before=supply-fruit,after=before-gain+(review?4:0);
      assert.ok(after>=0);
      return [after,after<before?/^Decrease$/:after>before?/^Increase$/:/^No change$/,/Net export/,/Inputs minus outputs/];
    }
    case 5:{
      const [m,o,x,u,v,y,,,z]=n;
      assert.ok(m!==u||o!==v,'A unique match is required');
      const response=review?Math.max(x,y,z)-Math.min(x,y,z):Math.min(x,y);
      return [only(held(m===u,o===v)),response,/Low oxygen can impair/,limitation];
    }
    case 6:{
      const keys=['A','B','C'],rows=[n.slice(0,3),n.slice(3,6),n.slice(6)],col=scene.includes('only oxygen')?1:0;
      const contradictions=[];
      for(const [i,j] of [[0,1],[0,2],[1,2]]){
        const a=rows[i],b=rows[j];
        if(a[col]===b[col]&&a[2]!==b[2])contradictions.push([only(keys[i]+' and '+keys[j]),/predictor alone cannot fit/,Math.abs(a[2]-b[2]),limitation]);
      }
      assert.equal(contradictions.length,1);return contradictions[0];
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
  for(const phase of ['transfer','advanced'])for(let i=0;i<999;i++)checked+=assess(m,phase,i).length;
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
console.log('Verified',checked,'generated keys from 11988 Plant Physiology capital cases and restored',modules.length,'journals.');

let checkedStates=0,capitalStates=0;
for(const m of modules){
  const states=m.controls.reduce((list,c)=>list.flatMap(values=>c.options.map((_,i)=>({...values,[c.id]:i}))),[{}]);
  const images=new Set();
  for(const values of states){
    const data=m.experiment(values);
    const svg=m.draw({mode:'experiment',values,data,motion:false,time:16});
    assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
    assert.ok(!images.has(svg),m.id+' duplicate figure '+JSON.stringify(values));
    images.add(svg);
    checkedStates++;
    if(!m.id.endsWith('CAP'))continue;
    const row=data.rows.map(r=>r[1]);
    const [a,b,c]=Object.values(values);
    const [u,v,z]=m.controls.map((x,j)=>x.options[[a,b,c][j]]);
    const at=k=>parseFloat(String(row[k]).replaceAll('−','-'));
    const close=(k,x)=>assert.ok(Math.abs(at(k)-x)<.000051,m.id+' '+JSON.stringify(row)+' '+x);
    capitalStates++;
    switch(Number(m.id[10])){
      case 1:{
        assert.equal(at(2)+at(1),at(0));close(3,.45*at(2));break;
      }
      case 2:{
        const data=numbers(row[2]);
        assert.equal(at(0),data[0]-data.at(-1));assert.equal(row[1],pattern(data));break;
      }
      case 3:{
        close(0,Number(u)*2);close(1,(24-u)*v);close(2,at(0)-at(1));break;
      }
      case 4:{
        close(0,+u);close(1,v-u);close(2,at(0)+at(1));break;
      }
      case 5:{
        const [[ma,mb],[oa,ob],[xa,xb]]=row.slice(0,3).map(numbers);
        assert.equal(row[3],held(ma===mb,oa===ob));
        if(ma===mb){assert.notEqual(oa,ob);assert.notEqual(xa,xb);}
        break;
      }
      case 6:{
        assert.equal(row[1],a===0?'Yes':'No');assert.equal(row[2],a===1?'Yes':'No');
        close(3,a?2:4);break;
      }
    }
  }
}
console.log('Verified',checkedStates,'control combinations,',capitalStates,'independently solved capital records.');
for(const m of modules){
  for(const phase of ['transfer','advanced']){
    const keys=i=>m[phase](i).questions.map(q=>q.number??q.options[q.answer]);
    for(let i=1;i<=180;i++)assert.notDeepEqual(keys(i),keys(i-1),m.id+' · '+phase+' · '+i);
  }
}
const role=globalThis.PlanetLessons['U05-P02-C04-T02'].guide[0];
assert.deepEqual(numbers(role.ask),[3,3]);assert.equal(role.options[role.answer],'Balanced');
const stress=globalThis.PlanetLessons['U05-P02-C05-T03'];
for(let i=0;i<999;i++)assert.doesNotMatch(stress.transfer(i).scene,/\b1 intervals\b/);
