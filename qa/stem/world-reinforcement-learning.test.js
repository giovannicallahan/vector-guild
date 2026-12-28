'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/reinforcement-learning.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[6].planets[5];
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
 [/No, their remaining/,/Information needed/,5,4,'Yes.',5,'Yes.'],
 [/wall may/,/transition rule/,4,4,/Either waiting/,7,/Either waiting/],
 [/No, a local reward/,/success condition/,10,3,/No, A pays/,3,/No, A pays/],
 [/start and an ending/,/It can change/,5,3,/Deadline without/,11,/Deadline without/],
 [/weight stays one/,/Each delay/,3,15,'Increase it.',12,'Increase it.'],
 [/Weight each reward/,/No, an average/,6,8,'Side path.',20,'Side path.'],
 [/distribution over actions/,/transitions may/,30,9,'Clear.',16,'Clear.'],
 [/goal pays later/,/Map, discount/,2.5,7,'Direct.',15,'Direct.'],
 [/Expected return/,/Yes, their choices/,7,15,'East.',4,'East.'],
 [/Immediate reward/,/No future action/,6,7,'Exit.',12,'Exit.'],
 [/evaluated current/,/better downstream/,3,6,'Exit.',9,'Exit.'],
 [/Check every junction/,/No strictly better/,7,5,'B alone.',12,'B alone.'],
 [/Complete returns/,/Ignoring them/,5,4,/No, it would raise/,6,/No, it would raise/],
 [/Combine the reward/,/old value at/,7,9,/Yes, this transition/,8,/Yes, this transition/],
 [/Replaces the old/,/Recent targets/,6,12,'Up.',20,'Up.'],
 [/Actual later/,/Use the same/,5,6,'One step.',7,'One step.'],
 [/Yes, the favorite/,/Current estimates/,10,6,/No, it chooses/,24,/No, it chooses/],
 [/largest estimated/,/visited state/,4.5,12,'A.',10,'A.'],
 [/Toward higher/,/Centers the return/,2,9,'It rises.',6,'It rises.'],
 [/Yes, its starting/,/compare choices/,16,16,/E earns more/,32,/E earns more/],
 [/Yes, the returns/,/how much variation/,8,5,/No, at least one/,4,/No, at least one/],
 [/loop can earn/,/reached the flag/,15,9,/higher score misses/,6,/higher score misses/],
 [/outcomes can change/,/Keep the route/,6,3,'Long route.',12,'Long route.'],
 [/Inspect each/,/passed the observed/,1,8,/start fails/,5,/start fails/]
];
test('All 18 Reinforcement Learning cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U07-P06-')).sort(),[...ids].sort());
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
function close(x,y,tol=1e-8){A.ok(Math.abs(+x-y)<tol,x+' vs '+y);}
const oracles=[
 (r,a,b)=>A.equal(r[2],a+b>=2?'Yes':'No'),
 (r,a,b)=>A.equal(r[1],a===1?'Upper lane, column 1':a===0&&b===0?'Lower lane, column 2':'Lower lane, column 1'),
 (r,a,b)=>A.equal(+r[2],[6,2+4*b,8+4*b][a]),
 (r,a,b)=>{const moves=Math.min(3+2*a,2+b); A.equal(+r[3],(moves===3+2*a?8:0)-moves);},
 (r,a,b)=>A.equal(+r[2],16/[4,2,1][b]**a),
 (r,a,b)=>A.equal(+r[2],((1+a)*8+(3-a)*b*2)/4),
 (r,a,b)=>A.equal(+r[2],[[15,10,5],[20,20,20],[10,10,10]][b][a]),
 (r,a,b)=>{
   const g=[.5,.75,1][b],calc=xs=>xs.reduceRight((tail,v)=>v+g*tail,0);
   const x=calc([0,0,8]),y=calc([0,2*a,0,0,8]);
   A.equal(+r[0],x); A.equal(+r[1],y); A.equal(r[2],x<y?'Detour':'Direct');
 },
 (r,a,b)=>A.equal(+r[2],[[4,4,4],[3,5,7],[2,6,10]][a][b]),
 (r,a,b)=>A.equal(+r[2],[[4,4,4],[4,4,7],[4,6,11]][a][b]),
 (r,a,b)=>{const via=[2,2,4+2*b,4+2*b][a];A.equal(+r[2],via);A.equal(r[3],via>5?'Via, high':'Exit, high');},
 (r,a,b)=>{A.equal(+r[0],[[0,0,0],[3,3,3],[0,1,3],[1,0,0]][a][b]);A.equal(+r[1],a<2?4+4*b:0);A.equal(r[2],a===2&&!b||a===3&&b?'Yes':'No');},
 (r,a,b)=>close(r[2],[[6,6,6],[6,5,5],[6,6,5]][a][b],1e-4),
 (r,a,b)=>A.equal(+r[3],[3.5,4.5,2.5][a]+b),
 (r,a,b)=>A.equal(+r[2],[[2,4,8],[5,6,8],[11,10,8]][a][b]),
 (r,a,b)=>{const z=[.25,.5,1][b]; A.equal(+r[3],4+z); A.equal(+r[4],4+(2*a-1)*z);},
 (r,a,b)=>{const all=[2,4,5][b];close(r[0],1-(all-1)*a/(2*all));close(r[2],20*+r[0]);},
 (r,a,b)=>A.equal(+r[3],[4,4.5,2.5][a]+b),
 (r,a,b)=>{
   const p=(a+1)/4,theta=Math.log(p/(1-p));
   const logProb=x=>Math.log(1/(1+Math.exp(b<2?-x:x)));
   const derivative=(logProb(theta+.00001)-logProb(theta-.00001))/.00002;
   close(r[2],derivative*(b%2?-3:3));
   A.equal(r[3],+r[2]>0?'Increases':'Decreases');
 },
 (r,a,b)=>{
   const actions=[['AAAA','ABBB','BBAA'],['AAAA','AAAA','ABAB'],['AAAA','AABA','AABA']][a][b];
   A.equal(r[1],actions.split('').join(' → '));A.equal(+r[3],12+2*(actions.split('B').length-1));
 },
 (r,a,b)=>{A.equal(+r[1],8);A.equal(+r[2],[0,8,8][a]);A.equal(r[3],[[0,0,4],[1,1,1],[0,2,2]][a][b]+' of 4');},
 (r,a,b)=>{A.equal(+r[2],[[6,6,6],[4,12,20],[8,12,16]][a][b]);A.equal(r[3],a===1?'No':'Yes');},
 (r,a,b)=>A.equal(r[3],[['Short','Short','Short'],['Short','Tie','Long'],['Long','Long','Long']][a][b]),
 (r,a,b)=>{A.equal(+r[2],[8,9,8][a]); A.equal(r[5],b<=[0,2,1][a]?'Candidate':'Baseline');}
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
      scenes.add(still.split('</defs>')[1].replace(/terraRL\d+i/g,'key'));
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
const figures=x=>x.scene.match(/\d+(?:\.\d+)?/g).map(Number);
test('Solve all 1,152 printed route, policy and episode update cases independently',()=>{
 for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
   const advanced=phase==='advanced';
   const routes=missions[7][phase](i),[g,short,mark,last]=figures(routes);
   const direct=short*g*g,via=g*(mark+g*g*g*last);
   solution(routes.questions[0],advanced?(direct-g**4*last)/g:via);
   solution(routes.questions[1],direct===via?'Equal returns.':direct>via?'Direct.':'Detour.');
   const proposed=missions[11][phase](i),[exit,step,low,high,gamma]=figures(proposed);
   const b=proposed.scene.includes('chooses low')?low:high;
   const through=step+b*gamma,possible=Math.max(exit,step+gamma*low,step+gamma*high);
   solution(proposed.questions[0],advanced?possible:through);
   solution(proposed.questions[1],b<high?'B alone.':through>exit?'A alone.':'Neither.');
   const trip=missions[15][phase](i),[initial,lastReward,pred,old,discount,rate]=figures(trip);
   const learned=v=>(1-rate)*old+rate*(initial+discount*v);
   solution(trip.questions[0],learned(advanced?lastReward:pred));
   solution(trip.questions[1],pred===lastReward?'They agree.':pred>lastReward?'One step.':'Complete return.');
 }
});
test('Solve 768 held-out exploration and per-start requirement cases from the printed evidence',()=>{
 for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
   const e=missions[19][phase](i),[payA,payB,first]=figures(e);
   const earned=integers(1,4).reduce((v,k)=>v+(k>=first&&phase==='advanced'?payB:payA),0);
   solution(e.questions[0],earned);solution(e.questions[1],/E earns more/);
   const t=missions[23][phase](i),[baseline,a,b,c,d,floor]=figures(t);
   const total=a+b+c+d,min=Math.min(a,b,c,d);
   solution(t.questions[0],phase==='transfer'?total/4:min);
   solution(t.questions[1],min<floor?/start fails/:total>4*baseline?/Adopt/:/mean ties/);
 }
});
