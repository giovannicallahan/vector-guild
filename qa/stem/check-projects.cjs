'use strict';
// Independent review of the research briefs for the first three new planets.
// Read numbers from each learner-facing scene. No generator internals used.
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/projects.js');
const modules=[2,3,4].map(p=>globalThis.PlanetLessons['U01-P0'+p+'-PROJECT']);
const rubric=['Question and constraints','Method','Evidence','Uncertainty','Reproducibility','Communication'];
const values=s=>s.match(/\d+(?:\.\d+)?/g).map(Number);
const guided=[[6,/East 3 and West 2/],[27,/Summit adds less/],[44,11]];
// For two crews, enumerate all complete allocations. Minimize maximum absolute
// deviation from proportional quotas in integer numerator units. Resolve ties
// toward the largest assignment to East.
function supply([n,e,w],defend){
  const total=e+w;
  let least=Infinity,x=-1,ties=0;
  for(let candidate=0;candidate<=n;candidate++){
    const score=Math.max(Math.abs(total*candidate-e*n),Math.abs(total*(n-candidate)-w*n));
    if(score>least)continue;
    ties=score===least?ties+1:1;
    least=score;x=candidate;
  }
  assert.ok(least/total<=.5);
  assert.equal(ties===2,defend);
  const promised=Math.round(n*e/total)+Math.round(n*w/total);
  return [new RegExp('^Whole cases .* '+n+'$'),ties===2?/declared tie/:/larger fractional/,x,defend?promised-n:.5,
    /Inventory, both team sizes/,/assumes equal per-person need/];
}
// Build bills by adding one marginal charge at a time. Independently recompute
// all roots, including the excluded second one, for both fees.
function tariffs([start,limit,valley,per,summit,low,threshold,high],defend,questions){
  assert.equal(start,0);
  const ties=extra=>{
    const roots=[];
    let a=valley,b=summit+extra;
    for(let count=0;count<=Math.max(limit,2*threshold);count++){
      if(a===b)roots.push(count);
      a+=per;b+=count<threshold?low:high;
    }
    return roots;
  };
  const [x,y]=ties(0),shift=values(questions[5].ask)[0];
  assert.ok(x<=limit&&x<threshold&&y>threshold);
  assert.equal(y>limit,defend);
  assert.deepEqual(ties(shift),[...new Set([x+1,y-1])]);
  return [new RegExp('^Integers from 0 through '+limit+'$'),
    summit+' + '+threshold+' + '+high+'(x − '+threshold+')',x,defend?y-limit:y,
    /every permitted integer/,/first moves one reading later/];
}
// Mark individual cells. Measure only the complete bottom row and assign every
// joint its worst allowed positive error simultaneously.
function paving([width,height,garden,depth,pitch,mm,allowance]){
  let count=0,drift=0;
  for(let x=0;x<width;x++)for(let y=0;y<height;y++){
    if(x>=width-garden&&y<depth)continue;
    count++;
    if(y===height-1)drift+=mm;
  }
  assert.equal(count,(width-garden)*height+garden*(height-depth));
  return [/remaining cells exactly once/,(width-garden)+' × '+height+' + '+garden+' × '+(height-depth),
    count*pitch**2,drift,/Subtract the garden/,drift<=allowance?/Even all maximum/:/overrun beyond clearance/];
}
function response(q,expected){
  let key;
  if(typeof expected==='number'){
    key=String(expected);
    assert.equal(R.grade(q,String(expected+.01)),false);
  }else{
    const matches=q.options.map(v=>typeof expected==='string'?v===expected:expected.test(v));
    assert.equal(matches.filter(Boolean).length,1,q.ask+' '+expected+' '+q.options);
    key=matches.indexOf(true);
    assert.equal(R.grade(q,(key+1)%3),false);
  }
  assert.equal(R.grade(q,key),true,q.ask+' '+expected);
  return key;
}
function answers(index,stage,round){
  const m=modules[index];
  if(stage==='guide')return m.guide.map((q,i)=>response(q,guided[index][i]));
  const {scene,questions}=m[stage](round);
  assert.equal(questions.length,6);
  const oracle=[supply,tariffs,paving][index](values(scene),stage==='advanced',questions);
  return questions.map((q,i)=>{
    assert.ok(q.ask.startsWith(rubric[i]+' · ')&&q.clue&&q.why);
    return response(q,oracle[i]);
  });
}
const journal=R.open(null,globalThis.PlanetLessons);
for(const [index,m] of modules.entries()){
  assert.deepEqual(m.rubric,rubric);
  for(const stage of ['transfer','advanced']){
    const seen=new Set();
    for(let i=0;i<250;i++){
      const s=m[stage](i).scene;
      assert.ok(!seen.has(s),'Repeated '+stage+' at '+i+' in '+m.id);
      seen.add(s);
      answers(index,stage,i);
    }
  }
  const page=()=>journal.page(m);
  const act=(type,data={})=>assert.ok(journal.act(m,{type,...data}),m.id+' '+type);
  const solve=()=>act('check',{answers:answers(index,page().phase,page().round)});
  act('predict',{idea:0,reason:1,confidence:1});
  for(const {values} of m.trials)for(const [id,value] of Object.entries(values)){
    if(page().values[id]!==value)act('set',{id,value});
  }
  assert.ok(R.ready(m,page()));
  act('guide');solve();act('next');
  act('hint');solve();assert.equal(page().mastered,false);
  act('next');solve();assert.equal(page().mastered,true);assert.equal(page().recalls,0);
  act('practice');act('hint');solve();assert.equal(page().recalls,0);
  act('next');solve();assert.equal(page().recalls,1);
}
const restored=R.open(null,globalThis.PlanetLessons);
assert.ok(restored.restore(journal.export()));
for(const m of modules)assert.deepEqual(restored.page(m),journal.page(m));
console.log('Three projects, 1,500 distinct report/defense scenes, 9,000 rubric keys and three synthetic replays passed.');
