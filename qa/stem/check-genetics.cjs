'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/genetics.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U04-P02-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const numbers=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
// These are synthetic cartoon shells. Evaluate only the counts and stated
// inheritance rules for these fixed records.
function orders(n,k){
  if(!n)return Number(k===0);
  if(k<0||k>n)return 0;
  return orders(n-1,k-1)+orders(n-1,k);
}
function fits(a,b,child,dominant){
  const impossible=dominant?!a&&!b&&child:a&&b&&!child;
  return !impossible;
}
function answers(country,scene,review){
  const n=numbers(scene);
  switch(country){
    case 1:{
      const [total,bands,copies]=n,reason=/few individuals may carry/;
      assert.ok(bands<=total);
      if(review){
        const candidates=Array.from({length:bands+1},(_,i)=>i).filter(i=>2*i+bands-i===copies);
        assert.equal(candidates.length,1);
        return [candidates[0],reason];
      }
      return [bands,2*bands,reason];
    }
    case 2:{
      const [mixed,same]=n,copy=scene.includes('always BB')?/^b$/:/^B$/;
      return [review?same:mixed,copy,/other source has no/];
    }
    case 3:{
      const [size,pct,k,one]=n,p=pct/100;
      const count=orders(size,k);
      if(review){
        const exact=p**k*(1-p)**(size-k)*100;
        assert.ok(Math.abs(exact-one)<=.000050001,scene);
      }
      return [review?Number((count*one).toFixed(4)):count,/several counts can have positive probability/];
    }
    case 4:{
      const [a,b,lo,hi,x]=n;
      const basic=x===a||x===b;
      if(review)assert.ok(hi-lo<=8,'Adjacent allowances must overlap to form a continuous range');
      const possible=review?Array.from({length:5},(_,i)=>lo+(hi-lo)*i/4).some(v=>Math.abs(v-x)<=1):x>=lo&&x<=hi;
      assert.ok(possible);
      return [basic?/^Both models$/:/^Range only$/,...(review?[hi-lo+2]:[]),/Other models may also fit/];
    }
    case 5:{
      const {groups}=scene.match(/parent A is (?<a>plain|banded), parent B is (?<b>plain|banded) and their child is (?<c>plain|banded)/);
      const [a,b,c]=Object.values(groups).map(v=>v==='banded');
      const D=fits(a,b,c,true),R=fits(a,b,c,false);
      const key=D&&R?/^Both rules$/:D?/^Dominant only$/:/^Recessive only$/;
      const x=[key,n[0]+Number(D&&R)];
      if(review){
        assert.match(scene,/two plain parents and a banded child/);
        x.push((D&&fits(false,false,true,true))||(R&&fits(false,false,true,false))?/^Yes$/:/^No$/);
      }
      return x.concat(/correctly recorded family impossible/);
    }
    case 6:{
      const [genetic,total]=n;
      return [100*genetic/(review?2*total:total),/cannot apportion one shell/,/variance comparison within/];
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
console.log('Verified',checked,'generated answer keys from 1200 Genetics capital cases and restored',modules.length,'journals.');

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
        const [BB,mixed,plain]=numbers(row[1]),banded=Number(u),B=2*BB+mixed;
        assert.equal(BB+mixed+plain,12);assert.equal(banded,BB+mixed);
        assert.equal(BB,[0,banded/2,banded][b]);close(2,B);close(3,B*100/24);
        break;
      }
      case 2:{
        assert.deepEqual(row,[u,v+z,u[0]+v,u[0]==='B'||v==='B'?'Present':'Absent']);break;
      }
      case 3:{
        const p=parseFloat(v)/100,k=Number(u),n=4;
        let count=0,mass=0;
        for(const A of [0,1])for(const B of [0,1])for(const C of [0,1])for(const D of [0,1]){
          if(A+B+C+D!==k)continue;
          count++;mass+=[A,B,C,D].reduce((w,bit)=>w*(bit?p:1-p),1);
        }
        close(1,p*n);close(2,count);close(3,100*mass);
        break;
      }
      case 4:{
        const x=Number(u);
        const possible=b?[10,12,14,16,18].some(mean=>Math.abs(mean-x)<=1):x===10||x===18;
        assert.equal(row[2],possible?'Yes':'No');break;
      }
      case 5:{
        const [x,y]=row[0].split(' and ').map(label=>label==='Band');
        const possible=fits(x,y,row[1]==='Band',v==='Dominant');
        assert.equal(row[3],possible?'Yes':'No');break;
      }
      case 6:{
        close(2,100*at(0)/at(1));assert.equal(row[4],b===0?'Yes':'No');break;
      }
    }
  }
}
console.log('Checked',checkedStates,'workshop states including',capitalStates,'independently solved capital views.');
