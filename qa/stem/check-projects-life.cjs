'use strict';
// Three projects solved from their printed prompts. No imported author helper,
// saved key, case-index formula, online source or personal data is required.
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const group=[1,3,4].map(index=>PlanetLessons['U04-P0'+index+'-PROJECT']);
const stages=['transfer','advanced'];
let graded=0,settings=0;
function solve(question,expected){
  graded++;
  if(typeof expected==='number'){
    A.equal(R.grade(question,String(expected)),true,question.ask+' should accept '+expected);
    A.equal(R.grade(question,String(expected+1)),false);
    A.equal(R.grade(question,''),null);
    return expected;
  }
  const answers=question.options.filter(text=>expected.test(text));
  A.equal(answers.length,1,question.ask+' '+expected+' in '+question.options.join(' / '));
  for(const [k,text] of question.options.entries())A.equal(R.grade(question,k),answers[0]===text,text);
  A.equal(R.grade(question,question.options.length),null);
  return answers[0];
}
function read(text,pattern){
  const result=text.match(pattern);
  A.ok(result,text);return result.slice(1).map(Number);
}
const rubric=[[/Zero net/,/halves/,2,/passive-only/],[/arisen twice/,/at least/,5,/particular dated/],
              [/crossed a depth/,/fix carbon/,/combined estimate includes/,40]];
const sign=n=>n===0?'balanced':n>0?'inward':'outward';
const eligible=(n,c,b)=>c-b<=n&&n<=c+b;
// On each rooted topology, assign a singleton gain to each positive tip
// unless one shared internal edge accounts for both without any losses.
function costs(ab,ac,sisters){
  const positivePairs=[...Array(ab).fill('AB'),...Array(ac).fill('AC')];
  return positivePairs.reduce((count,carriers)=>count+(carriers===sisters?1:carriers.length),0);
}
function solved(j,phase,{scene,questions}){
  const advanced=phase==='advanced';
  A.equal(questions.length,6);
  const marks=list=>questions.map((q,k)=>solve(q,list[k]));
  if(j===0){
    const [r,outside,inside,credit,observed,tolerance]=read(scene,/radius (\d+) relative.*levels (\d+) outside and (\d+) inside.*With (\d+) credits.*net is (-?\d+) ± (\d+)/);
    const reference=4*Math.PI,area=4*Math.PI*r*r,scale=Math.round(area/reference);
    const passive=scale*outside-scale*inside,driven=passive+credit+credit;
    const fits=[passive,driven].map(v=>eligible(v,observed,tolerance));
    const winner=[/^Neither model/,/^Only passive/,/^Only driven/,/^Both models/][+fits[0]+2*fits[1]];
    return marks([new RegExp('^'+scale+' times the reference surface'),new RegExp('^'+sign(passive)+'$'),
      advanced?observed-passive:driven,/^Compatible under/,/^Hold the radius/,winner]);
  }
  if(j===1){
    const [ab,ac,min,ageAB,ageAC]=read(scene,/lists (\d+) independent traits.*AB and (\d+) unique to AC.*dates to (\d+) Ma.*at (\d+) Ma.*at (\d+) Ma/);
    const entries=[['AB',ageAB],['AC',ageAC]].map(([id,age])=>({id,valid:age>=min,n:costs(ab,ac,id)}));
    const kept=entries.filter(x=>x.valid).sort((x,y)=>x.n-y.n);
    const verdict=!kept.length?/^Neither date/:kept[1]?.n===kept[0].n?/scores tie/:new RegExp('^Choose dated '+kept[0].id);
    return marks([/minimum age/,/carriers are sisters/,entries[Number(advanced)].n,/^Reassess/,/^Character matrix/,verdict]);
  }
  // Siegel et al. (2014), doi:10.1002/2013GB004743. The estimated
  // sinking component (~6) is included in the ~8 Pg C/year combined
  // flux. Neither value is a rate in the synthetic local daily ledger.
  const [input,respired,estimate,bound]=read(scene,/supply (\d+)\. Respiration returns (\d+)\..*estimate is (-?\d+) ± (\d+)/);
  const exported=input-respired;
  A.ok(exported>=0&&bound>=0&&estimate>=0);
  const verdict=estimate+bound<exported?/lies below/:estimate-bound>exported?/lies above/:/includes the toy/;
  const caption=questions[0].ask;
  const grade=caption.includes('opening shot')?/Illustration only/:caption.includes('forever')?/Unsupported by/:caption.includes('roughly 6 Pg C')?/Observation-informed/:null;
  A.ok(grade,caption);
  return marks([grade,/sinking component within/,advanced?estimate-exported:exported,
    /recycled after/,/Keep the source/,verdict]);
}
for(const [j,m] of group.entries()){
  [m.prediction,m.reason,...m.guide].forEach((q,k)=>solve(q,rubric[j][k]));
  const controls=m.controls.reduce((s,c)=>s.flatMap(v=>c.options.map((_,n)=>({...v,[c.id]:n}))),[{}]);
  for(const values of controls){
    const data=m.experiment(values),rows=data.rows.map(r=>r[1]);
    const svg=m.draw({mode:'experiment',time:16,motion:false,values,data});
    A.doesNotMatch(svg,/undefined|NaN|Infinity/);
    A.ok(data.ready);settings++;
    const [a,b,c]=Object.values(values);
    if(j===0){
      const radius=[1,2,3,4][a],area=radius*radius,volume=radius*area;
      const passive=area*[2,0,-1][b],driven=passive+2*c;
      A.equal(parseFloat(rows[0]),area);A.equal(parseFloat(rows[1]),volume);
      A.ok(Math.abs(parseFloat(rows[2])-area/volume)<.000501);
      A.equal(rows[3],passive+' · '+sign(passive));A.equal(parseInt(rows[4]),2*c);
      A.equal(rows[5],driven+' · '+sign(driven));
    }else if(j===1){
      const age=[3,5,7,9][b],sisters=['AB','AC'][a];
      A.equal(rows[0],sisters);A.equal(+rows[1],costs(...[[3,1],[2,2],[1,3]][c],sisters));
      A.equal(parseInt(rows[3]),age);A.equal(rows[4],age>=parseInt(rows[2])?'Permitted':'Too recent');
    }else{
      const recycled=[20,40,60,80][c];
      A.equal(rows[1]==='Grade fits',b===[0,0,1,2][a]);
      A.equal(parseInt(rows[2]),100);A.equal(parseInt(rows[3]),recycled);A.equal(parseInt(rows[4]),100-recycled);
    }
  }
  for(const phase of stages){
    const scenes=new Set(),complete=new Set(),outcomes=new Set(),numbers=new Set();
    let previous;
    for(let k=0;k<256;k++){
      const task=m[phase](k),keys=solved(j,phase,task);
      A.ok(!scenes.has(task.scene),m.id+' repeated prompt at '+phase+' '+k);
      A.notDeepEqual(keys,previous,m.id+' repeated full answers at '+phase+' '+k);
      scenes.add(task.scene);complete.add(JSON.stringify(keys));outcomes.add(keys[5]);numbers.add(keys[2]);previous=keys;
    }
    console.log(m.id,phase,scenes.size,'prompts',complete.size,'distinct answers',numbers.size,'numeric keys',outcomes.size,'verdicts');
    A.equal(outcomes.size,[4,4,3][j]);
    if(j===2&&phase==='advanced'){
      // The previous four fixed gaps yielded only six complete responses.
      A.ok(complete.size>6&&numbers.size>4,'Review the defense caption and signed gap variation');
    }
  }
}
let raw=null;
const store={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
const book=R.open(store,Object.fromEntries(group.map(m=>[m.id,m])));
for(const m of group){
  const act=(type,v={})=>A.ok(book.act(m,{type,...v}),m.id+' '+type);
  act('predict',{idea:1,reason:0,confidence:1});
  for(const t of m.trials)for(const [id,value] of Object.entries(t.values))if(book.page(m).values[id]!==value)act('set',{id,value});
  A.ok(R.ready(m,book.page(m)));
  const answer=()=>act('check',{answers:R.task(m,book.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
  act('pin');act('guide');answer();act('next');answer();act('practice');answer();
  A.equal(book.page(m).recalls,1);
}
const after=R.open(store,Object.fromEntries(group.map(m=>[m.id,m])));
for(const m of group)A.deepEqual(after.page(m),book.page(m));

A.equal(graded,3*(4+6*256*2));A.equal(settings,72+24+48);
console.log(graded,'responses',settings,'workshop settings and',group.length,'synthetic replays passed');
