'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/algorithms.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[5].planets[8];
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
 ['5',/several pairs/,6,15,/stays fixed/,7,/stays fixed/],
 [/quadruples/,/constants/,32,35,'Linear.',108,'Quadratic.'],
 [/smallest value/,/previous minimum/,3,7,'Yes.',10,'No.'],
 [/Every entry/,/nondecreasing/,8,5,/Constant/,15,/Constant/],
 [/base case/,/strictly smaller/,4,6,/No, sibling/,16,/No, sibling/],
 [/through the middle/,/empty/,4,7,/exclusive upper/,9,/inclusive lower/],
 [/first remaining/,/left copy/,/A before B/,9,/Prefer the earlier/,7,/Prefer the earlier/],
 ['Zero.',/partition/,24,56,/n log n/,128,/n log n/],
 [/Edge count/,/First in/,1,15,/longer route/,10,/longer route/],
 [/neighbor’s branch/,/cycle/,/Return to/,5,/all vertices/,3,/all vertices/],
 [/no remaining incoming/,/More than one/,'C.',8,/independent/,10,/separate cycle/],
 [/schedule is invalid/,/directed cycle/,1,4,/ascending/,5,/return link/],
 [/earliest feasible finish/,/no later/,/no overlap/,3,/finishes in time/,3,/longer visit/],
 [/Total link/,/replace a crossing/,4,11,/total tree/,7,/total tree/],
 [/smallest tentative/,/cannot lower/,9,12,'Lower.',14,'Equal.'],
 [/later edge/,/more edges/,6,9,'AD.',7,'ACD.'],
 [/prefix remains/,/excludes the job/,9,10,'Worse.',12,'Tied.'],
 [/Equal budgets/,/state is identical/,1,6,/Clear it/,9,/Clear it/],
 [/Taking the newly/,/consumes/,5,11,/Skip/,7,/Take/],
 [/at most once/,/feasible subsets/,9,15,/C scores less/,19,/They tie/],
 ['One.',/unbeaten candidate/,6,6,/remaining candidates/,9,/remaining candidates/],
 [/optimal on that instance/,/Optimal score minus/,4,3,/only one example/,3,/real gap/],
 ['Four.',/larger sizes/,/proportional to n\./,3,/ratio for these runs/,2,/ratio for these runs/],
 [/valid counterexample/,/doubles/,8,9,/ties here/,3,/counterexample/]
];
test('All 18 Algorithms cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U06-P09-')).sort(),[...ids].sort());
  A.equal(new Set(missions.map(m=>m.title)).size,24);
  A.equal(new Set(missions.map(m=>m.prediction.answer)).size,3);
  A.equal(new Set(missions.map(m=>m.reason.answer)).size,3);
  missions.forEach((m,i)=>{
    A.equal(m.id,ids[i]);A.equal(m.city,ids[i]);A.equal(m.subject,planet.name);
    A.equal(m.lines.length,4);
    for(const sentence of m.lines)A.ok(/^[a-zA-Z ,.?']+(?:’[a-zA-Z ,.?']+)*$/.test(sentence)&&[5,6,7,8].includes(sentence.split(' ').length),sentence);
    A.equal(new Set(m.trials.map(a=>JSON.stringify(a.values))).size,m.trials.length);
    A.ok(m.trials.length>=2);
    [m.prediction,m.reason,...m.guide,...m.transfer(0).questions,...m.advanced(0).questions].forEach((q,j)=>solution(q,first[i][j]));
  });
});
const integers=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
function smallSubsets(items,capacity){
  let choices=[{spent:0,score:0,jobs:''}];
  items.forEach(([duration,reward],j)=>{
    const extra=[];
    for(const set of choices)if(duration+set.spent<=capacity){
      extra.push({spent:set.spent+duration,score:set.score+reward,jobs:set.jobs+'ABCD'[j]});
    }
    choices=choices.concat(extra);
  });
  // Stable order here puts smaller binary masks first on tied scores.
  choices.sort((x,y)=>y.score-x.score);
  return {best:choices[0],feasible:choices.length};
}
const jobs=(d=8)=>[[3,5],[2,4],[2,4],[4,d]];
const path=letters=>letters.split('').join(' → ');
function firstFitScore(budget,d=8,reverse=false){
  const items=jobs(d);
  return (reverse?items.reverse():items).reduce((score,[time,value])=>{
    if(time>budget)return score;budget-=time;return score+value;
  },0);
}
const oracles=[
 (r,a,b)=>A.equal(+r[1],b?[1,3,6,10][a]:a+2),
 (r,a,b)=>{const n=[2,4,8,16][a];A.equal(+r[2],[6*n,4*n*n,2*n+15][b]);},
 (r,a,b)=>A.equal(+r[1],[[7,2,2,2,2],[4,4,4,1,1]][a][b]),
 (r,a,b)=>{A.equal(+r[0],[[2,5,5],[3,5,5]][a][b]);A.equal(+r[1],[2,a?2:3,5][b]);},
 (r,a,b)=>A.equal(+r[3],b?[1,2,3,4][a]:[1,3,7,15][a]),
 (r,a,b)=>{A.equal(+r[2],[[8,4,6],[8,12,10],[8,12,14]][a][b]);if(b===2)A.equal(r[3],a?'Absent':'Found');},
 (r,a,b)=>A.equal(r[1],(a?['2R','2L','5R','6L']:['2L','2R','5R','6L']).slice(0,b+1).join(', ')),
 (r,a,b)=>A.equal(+r[3],b?[0,1,3,7][a]:[0,2,8,24][a]),
 (r,a,b)=>{A.equal(r[0],path('ABCD'.slice(0,b+1)));A.equal(+r[2],a?1:2);},
 (r,a,b)=>A.equal(r[0],path((a?'ACDB':'ABDC').slice(0,b+1))),
 (r,a,b)=>A.equal(r[0],a?'None':path(b?'ACBD':'ABCD')),
 (r,a,b)=>{const candidate=['ABCD','ACBD','BACD'][a];const constraints=['AB','AC','BD','CD',...(b?['DA']:[])];
   const failed=constraints.filter(([x,y])=>candidate.indexOf(x)>candidate.indexOf(y));A.equal(r[1],failed.map(path).join(', ')||'None');A.equal(r[2],b?'No':'Yes');},
 (r,a,b)=>A.equal(r[1],path([['ACD','ACD'],['BCD','A']][a][b])),
 (r,a,b)=>A.equal(+r[2],[[1,3,6],[1,4,8],[1,4,8]][a][b]),
 (r,a,b)=>{A.equal(+r[2],[[2,2,2,2],[6,6,6,6],[10,10,7,7]][a][b]);A.equal(r[3],b>=(a?3:2)?'Final':'Tentative');},
 (r,a,b)=>A.equal(+r[1],[[2,10,2],[6,10,6],[10,10,7]][a][b]),
 (r,a,b)=>{const opt=smallSubsets(jobs().slice(0,a+1),b+3).best;A.equal(+r[2],opt.score);A.equal(r[3],path(opt.jobs));},
 (r,a,b)=>{A.equal(+r[3],smallSubsets(jobs(),a+4).best.score);A.equal(b?+r[0]:+r[2],b?+r[1]:0);},
 (r,a,b)=>{const opt=smallSubsets(jobs(),a+4).best;A.equal(r[4],path(opt.jobs));A.equal(r[2],opt.jobs.includes('DCBA'[b])?'Take':'Skip');},
 (r,a,b)=>{const opt=smallSubsets(jobs([5,8,10][a]),b+3).best;A.equal(+r[1],opt.spent);A.equal(+r[3],opt.score);},
 (r,a,b)=>{A.equal(+r[1],a+4-b);A.equal(+r[2],a+3-b);},
 (r,a,b)=>A.equal(+r[3],smallSubsets(jobs(),a+4).best.score-firstFitScore(a+4,8,b)),
 (r,a,b)=>A.equal(+r[2],[[2,2,2],[4,4,4],[1.5,1.667,1.8]][a][b]),
 (r,a,b)=>{const d=[5,8,10][a],o=smallSubsets(jobs(d),b+4);A.equal(+r[1],o.feasible);A.equal(+r[2],o.best.score);A.equal(+r[4],o.best.score-firstFitScore(b+4,d));}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 227 control states have an independent calculation and a different illustrated readout within each mission',()=>{
  let count=0;
  missions.forEach((m,i)=>{
    const set=new Set();
    for(const values of all(m)){
      const data=m.experiment(values);
      A.ok(data.note&&data.ready&&data.task&&data.rows.length>1);
      oracles[i](data.rows.map(row=>row[1]),...Object.values(values));
      const svg=m.draw({mode:'experiment',data,values,time:16});
      frame(svg);set.add(svg);count++;
      A.equal(svg,m.draw({mode:'experiment',values,motion:false}));
    }
    A.equal(set.size,all(m).length,m.id);
  });
  A.equal(count,227);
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
      scenes.add(still.split('</defs>')[1].replace(/skyalg\d+i/g,'key'));
    }
    A.equal(scenes.size,4,m.id);
  }
});

test('Sixty-six rounds keep retry prompts distinct, with valid numeric and choice keys',()=>{
  missions.forEach(m=>{
    for(const phase of ['transfer','advanced']){
      const seen=new Set(),numeric=[new Set(),new Set()];
      for(const i of [...integers(0,63),99999,100002]){
        const item=m[phase](i);
        A.ok(!seen.has(item.scene),m.id+' repeated '+phase+' round '+i);
        seen.add(item.scene);
        for(const [j,q] of item.questions.entries()) {
          if(q.options) A.equal(new Set(q.options).size,q.options.length);
          else {
            A.ok(Number.isFinite(q.number)&&q.number>=0);
            numeric[j].add(q.number);
            if(q.numericTolerance>=.005)A.equal(R.grade(q,q.number.toFixed(2)),true);
          }
          A.equal(R.grade(q,reply(q)),true);
        }
      }
      for(const values of numeric)A.notEqual(values.size,1,m.id+' constant numerical response in '+phase);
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
test('No adjacent complete answer set repeats over a full case cycle',()=>{
  for (const m of missions)for(const phase of ['transfer','advanced']){
    let previous;
    for(let i=0;i<=192;i++){
      const keys=m[phase](i).questions.map(answers);
      A.notDeepEqual(keys,previous,m.id+' '+phase+' '+i);
      previous=keys;
    }
  }
});
test('Enumerate all connected three-edge subgraphs and simple station routes',()=>{
  const allTrips=[['A'],['A','B'],['A','C'],['A','D'],['A','B','D'],['A','C','D']];
  for(const [a,direct] of [2,6,10].entries()){
    const prices={AB:1,AC:3,BD:9,CD:4,AD:direct},links=Object.keys(prices);
    const trees=[];
    for(let mask=0;mask<32;mask++){
      const candidate=links.filter((edge,j)=>mask&(1<<j));
      if(candidate.length!==3)continue;
      const seen=new Set('A');
      for(let pass=0;pass<3;pass++)for(const [x,y] of candidate)if(seen.has(x)||seen.has(y)){seen.add(x);seen.add(y);}
      if(seen.size===4)trees.push(candidate.reduce((total,e)=>total+prices[e],0));
    }
    A.equal(+missions[13].experiment({a,b:2}).rows[2][1],Math.min(...trees));
    const routes=allTrips.filter(x=>x[x.length-1]==='D').map(p=>p.slice(1).reduce((v,id,k)=>v+prices[p[k]+id],0));
    const least=Math.min(...routes);
    A.equal(+missions[14].experiment({a,b:3}).rows[2][1],least);
    for(const b of [0,1,2]){
      const rows=missions[15].experiment({a,b}).rows;
      A.equal(+rows[2][1],least);A.equal(+rows[3][1],[routes[0],routes[1],least][b]-least);
    }
  }
});
test('Validate 1,152 generated route and planning cases against exhaustive alternatives',()=>{
  for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
    const route=missions[15][phase](i),visits=missions[19][phase](i),fast=missions[23][phase](i);
    const [ad,ab,bd,ac,cd]=route.scene.match(/\d+/g).map(Number);
    const prices=[ad,ab+bd,ac+cd],best=Math.min(...prices);
    solution(route.questions[0],phase==='advanced'?prices[1]-best:best);
    solution(route.questions[1],['AD.','ABD.','ACD.'][prices.indexOf(best)]);
    const [capacity,...fields]=visits.scene.match(/\d+/g).map(Number);
    const items=fields.flatMap((v,j)=>j%2?[[fields[j-1],v]]:[]);
    solution(visits.questions[0],smallSubsets(items,capacity).best.score);
    const [a,b,c]=items.map(job=>job[1]);solution(visits.questions[1],c===a+b?/tie/:c>a+b?/more/:/less/);
    const [long,u,v]=fast.scene.match(/\d+/g).map(Number),score=smallSubsets([[4,long],[2,u],[2,v]],4).best.score;
    solution(fast.questions[0],phase==='advanced'?score-long:score);
    solution(fast.questions[1],score===long?/ties here/:/counterexample/);
  }
});
