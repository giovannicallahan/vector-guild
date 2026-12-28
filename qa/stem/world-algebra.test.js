'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/algebra.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[0].planets[2];
const ids=planet.countries.flatMap(c=>[...c.cities.map(t=>t.id),c.id+'-CAP']);
const bank=Object.fromEntries(ids.map(id=>[id,globalThis.PlanetLessons[id]]));
const missions=Object.values(bank);
const all=m=>m.controls.reduce((st,c)=>st.flatMap(z=>c.options.map((_,v)=>({...z,[c.id]:v}))),[{}]);
const answers=q=>q.options?q.options[q.answer]:q.number;
const reply=q=>q.options?q.answer:String(q.number);
function solution(q,expected){
  if(expected instanceof RegExp)A.match(answers(q),expected,q.ask);
  else A.equal(answers(q),expected,q.ask);
  A.equal(R.grade(q,reply(q)),true);
  if(q.options){
    A.equal(q.options.length,new Set(q.options).size);
    for(const [j] of q.options.entries())A.equal(R.grade(q,j),q.answer===j);
    A.equal(R.grade(q,q.options.length),null);
  }else{
    A.ok(q.unit&&q.numericTolerance>=0&&q.numericTolerance<0.01);
    A.equal(R.grade(q,''),null); A.equal(R.grade(q,String(q.number+1)),false);
  }
  A.ok(q.ask&&q.clue&&q.why);
}
// Interpretations of the public prediction, mechanism and guided check.
const first=[
  [/Five/,/from each/,5],[/^3x \+ 2$/,/every burst/,4],[/Both codes/,/^\(−2\) × \(−2\)$/,2],[/^4\(x \+ 2\)$/,/^4x \+ 8$/,/Three spare/],
  [/Subtract four/,/nonzero/,4],[/^B\./,/Equal cost/,4],[/^Yes/,/reverses order/,3],[/skips/,/next total/,5],
  [/^Yes/,/7 as well as 9/,/B needs/],[/^No\./,/Once/,2],[/Initial height/,/height change by elapsed/,9],[/many slopes/,/time zero/,/^B · 2t \+ 2$/],
  [/first from the second/,/both sides/,7],[/^x \+ \(2x \+ 1\)/,/Both original/,/equal 14/],[/nine cables/,/nonnegative integer/,4],[/^None/,/inconsistent/,/Infinitely/],
  [/^Two/,/target of zero/,1],[/Undefined/,/divides by/,3],[/^Three/,/exponent on 2/,3],[/then double/,/original model/,/predicts \+24/],
  [/^f\./,/shifted input/,6],[/different positions/,/exactly one/,1],[/^\(2, 3\)/,/undefined/,/No real/],[/first only/,/must not overlap/,/disjoint/]
];
test('All 18 Algebra cities and six capitals agree with the supplied catalog and prediction keys',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U01-P03-')).sort(),[...ids].sort());
  A.equal(new Set(missions.map(m=>m.title)).size,24);
  A.equal(new Set(missions.map(m=>m.prediction.answer)).size,3);
  A.equal(new Set(missions.map(m=>m.reason.answer)).size,3);
  missions.forEach((m,i)=>{
    A.equal(m.id,ids[i]);A.equal(m.city,ids[i]);A.equal(m.subject,planet.name);
    A.equal(m.lines.length,4);
    for(const sentence of m.lines)A.ok(/^[a-zA-Z ,.?]+$/.test(sentence)&&[5,6,7,8].includes(sentence.split(' ').length),sentence);
    A.equal(new Set(m.trials.map(a=>JSON.stringify(a.values))).size,m.trials.length);
    A.ok(m.trials.length>=2);
    [m.prediction,m.reason,...m.guide].forEach((q,j)=>solution(q,first[i][j]));
  });
});
const integers=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
const solve=(lo,hi,fn)=>integers(lo,hi).filter(fn);
const near=(a,b)=>A.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
const oracles=[
  (d,a,b)=>{A.equal(d.a,[7,8,9][a]+[0,2,2][b]);A.equal(d.b,[8,10,8][b]);},
  (d,a,b)=>A.equal(d.n,[[8,11,14],[12,15,18]][b][a]),
  (d,a,b)=>A.equal(d.y,[[1,5,5,10,10],[0,2,6,6,12]][b][a]),
  (d,a,b)=>A.equal(d.total,[12,16,20,24][a]-(b===2?6:0)),
  (d,a,b)=>near(d.c,[[2,4,6],[-2/3,4/3,10/3]][b][a]),
  (d,a,b)=>{A.equal(d.cross,[null,8,4,8/3,2][a]);A.equal(d.a,[12,16,20,24,28,32][b]);A.equal(d.b,4+[4,6,8,10,12][a]*b);if(d.cross)near(12+2*d.cross,4+d.r*d.cross);},
  (d,a,b)=>A.equal(d.ok,a<=[4,3][b]),
  (d,a,b)=>{A.equal(d.cost,[5,8,11,14,17,20,23,26][a]);A.equal(d.max,[3,4,5][b]);},
  (d,a,b)=>{A.deepEqual(d.paths[b],b===0?[7]:b===2?[9]:[[8],[7],[7,8],[]][a]);A.equal(d.valid,a<2);},
  (d,a,b)=>A.deepEqual(d.r,[[0,1,4],[0,1,4],[1,4],[0,4]][a].map(y=>y+2*b)),
  (d,a,b)=>{A.equal(5*d.m+d.b,[5,10,15,20][a]+4*b);A.equal(d.b,4*b);},
  (d,a,b)=>{A.equal(d.pred,[[6,12,18],[6,10,14],[6,8,10]][a][b]);A.equal(d.obs,[6,10,14][b]);},
  (d,a,b)=>{const x=[4,6,8][b],y=11-x;A.equal(d.p*x+d.q*y,d.t);A.equal(d.t,[[26,28,30],[4,6,8],[7,5,3]][a][b]);},
  (d,a,b)=>A.equal(d.gap,[7,10,13,16,19][a]-[13,16,15][b]),
  (d,a,b)=>A.equal(d.ok,b<=[6,5,4,2,0,-1,-1][a]),
  (d,a,b)=>{const xs=solve(-7,7,x=>x+x+1===(a+1)*x+1+2*b);A.equal(d.kind,xs.length>1?'Infinitely many':xs.length?'One':'None');A.equal(d.x,xs.length===1?xs[0]:null);},
  (d,a,b)=>A.deepEqual(d.roots,solve(-1,7,x=>{const h=[3,2,4][a];return x*x-2*h*x+h*h===[1,4,0,-1][b];})),
  (d,a,b)=>{A.equal(d.value,b===2+a?null:b+3);A.equal(d.n,b*b+(1-a)*b-6-3*a);},
  (d,a,b)=>A.equal(d.n,[[1,2,4,8,16],[1,3,9,27,81],[1,4,16,64,256]][a][b]),
  (d,a,b)=>{A.deepEqual(d.seq,[[3,6,9,12],[3,6,12,24],[3,9,27,81]][a]);A.equal(d.valid,a===1&&b===0);A.equal(d.squared,b<2);},
  (d,a,b)=>A.equal(d.z,[[4,9,16,1,0],[2,3,6,3,6]][b][a]),
  (d,a,b)=>A.deepEqual(d.sources,solve(a===1?3:0,a===2?3:6,x=>x*x-6*x+9===[1,4,9,0][b])),
  (d,a,b)=>{A.equal(d.x,[[2,1,3],[2,0,4],[null,null,null],[2,4,0],[2,3,1]][a][b]);if(a===2)A.equal(d.kind,b?'No real x':'All real x');},
  (d,a,b)=>{const hours=solve(0,54,k=>k<=24?2*k===6*(b+6):3*k+6*[-4,-6,-2][a]===6*(b+6)).map(k=>k/6);
    A.equal(d.sources.length,hours.length); d.sources.forEach((x,j)=>near(x,hours[j]));}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 353 control states have an independent calculation and a different illustrated readout within each mission',()=>{
  let count=0;
  missions.forEach((m,i)=>{
    const set=new Set();
    for(const values of all(m)){
      const data=m.experiment(values);
      A.ok(data.note&&data.ready&&data.task&&data.rows.length>1);
      oracles[i](data.model,...Object.values(values));
      const svg=m.draw({mode:'experiment',data,values,time:16});
      frame(svg);set.add(svg);count++;
      A.equal(svg,m.draw({mode:'experiment',values,motion:false}));
    }
    A.equal(set.size,all(m).length,m.id);
  });
  A.equal(count,353);
});
test('Four distinct illustrations, continuous movement and deterministic stills per narration',()=>{
  for(const m of missions){
    const scenes=new Set();
    for(let i=0;i<4;i++){
      const early=i*4+.25,late=i*4+3.75;
      const svg=m.draw({time:early});frame(svg);
      A.notEqual(svg,m.draw({time:late}),m.id);
      const still=m.draw({time:early,motion:false});
      A.equal(still,m.draw({time:late,motion:false}));
      scenes.add(still.split('</defs>')[1].replace(/alg\d+i/g,'key'));
    }
    A.equal(scenes.size,4,m.id);
  }
});

// Solved transfer and extension cases for two different rounds, including
// direct semantic checks rather than treating the instrument as an answer key.
const cases=[
  [[4,/remain equal/,/Add 2 to the right/,8],[5,/remain equal/,/Add 3 to the right/,15]],
  [[/^4\(t \+ 2\)$/,20,4,/constant/],[/^5\(t \+ 3\)$/,35,9,/constant/]],
  [[/squared/,18,8,/linear term/],[/squared/,32,18,/linear term/]],
  [[/^3\(x \+ 2\) \+ 2/,8,3,/zero/],[/^4\(x \+ 3\) \+ 3/,15,4,/zero/]],
  [[/Divide by 2/,5,/Every real/,5],[/Divide by 3/,6,/Every real/,6]],
  [[3,/first/,5,/B stays/],[4,/first/,6,/B stays/]],
  [[3,/reverses/,4,/One extra/],[3,/reverses/,4,/One extra/]],
  [[14,/step by 3/,3,2],[22,/step by 4/,4,3]],
  [[6,/Remove \(6, 5\)/,/No, 6/,2],[3,/Remove \(3, 5\)/,/No, 7/,3]],
  [[3,7,6,3],[4,13,8,4]],
  [[2,3,/−2 m\/s/,32],[3,4,/−3 m\/s/,39]],
  [[/^2t \+ 3/,3,11,5],[/^3t \+ 4/,4,15,6]],
  [[3,4,/Three times row two/,4],[4,5,/Three times row two/,5]],
  [[2,6,3,/seven/],[3,12,4,/seven/]],
  [[3,/Mounts/,12,2],[4,/Wires/,17,3]],
  [[3,/^One/,6,/^No/],[3,/^None/,9,/^No/]],
  [[4,4,8,/negative/],[4,6,10,/negative/]],
  [[4,10,3,5],[5,13,4,6]],
  [[4,2,2,/No, every/],[27,3,3,/No, every/]],
  [[/Multiply by 2/,16,2,4],[/Multiply by 3/,81,3,9]],
  [[8,3,3,/Yes/],[18,8,7,/Yes/]],
  [[/^6 − √y/,4,9,/lower boundary only/],[/^7 \+ √y/,10,16,/lower boundary only/]],
  [[1,3,2,/^a > 2/],[2,4,3,/^a > 3/]],
  [[0,/Yes/,6,/a equals the first/],[2,/No, the ranges overlap/,12,/a equals the first/]]
];
test('All 96 generated cases in rounds zero and one agree with independent answers, and retries preserve valid distinct choices',()=>{
  missions.forEach((m,index)=>{
    for(const i of [0,1]){
      const q=[...m.transfer(i).questions,...m.advanced(i).questions];
      A.equal(q.length,4);
      q.forEach((question,j)=>solution(question,cases[index][i][j]));
    }
    for(const phase of ['transfer','advanced']){
      const seen=new Set();
      for(const i of [...integers(0,63),99999,100002]){
        const item=m[phase](i);
        A.ok(!seen.has(item.scene),m.id+' repeated '+phase+' round '+i);
        seen.add(item.scene);
        for(const q of item.questions) {
          if(q.options) A.equal(new Set(q.options).size,q.options.length);
          else A.ok(Number.isSafeInteger(q.number)&&q.number>=0);
          A.equal(R.grade(q,reply(q)),true);
        }
      }
    }
  });
});
test('Synthetic journal rejects incomplete and wrong work, advances assisted rounds, reloads mastery and records later reviews',()=>{
  let copy=null;
  const storage={getItem:()=>copy,setItem:(_,v)=>{copy=v;}};
  let log=R.open(storage,bank);
  for(const m of missions){
    const act=(type,fields={})=>A.equal(log.act(m,{type,...fields}),true,m.id+' '+type);
    const check=()=>act('check',{answers:R.task(m,log.page(m)).questions.map(reply)});
    act('predict',{idea:0,reason:1,confidence:2});
    A.equal(log.act(m,{type:'guide'}),false);
    for(const t of m.trials){
      for(const [id,value] of Object.entries(t.values))if(log.page(m).values[id]!==value)act('set',{id,value});
      act('pin');
    }
    A.ok(R.ready(m,log.page(m)));
    act('guide');check();act('next');
    const questions=R.task(m,log.page(m)).questions,answers=questions.map(reply);
    const bad=questions[0];answers[0]=bad.options?(bad.answer+1)%3:String(bad.number+1);
    act('check',{answers}); A.equal(log.page(m).passed,false);
    check();A.equal(log.page(m).mastered,false);act('next');
    A.equal(log.page(m).round,1);check();
    A.ok(log.page(m).mastered);A.equal(log.page(m).phase,'done');
    act('practice');act('hint');check();act('next');check();A.equal(log.page(m).recalls,1);
    A.equal(log.page(m).nextReviewRound,2);
  }
  const restored=R.open(storage,bank);A.equal(restored.locked(),false);
  missions.forEach(m=>A.deepEqual(restored.page(m),log.page(m)));
});
