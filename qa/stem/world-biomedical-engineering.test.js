'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/biomedical-engineering.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[9].planets[5];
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
 [/Measure how often/,/It may block/,7,24,/Concerns in/,25,/Concerns in/],
 ['It misses.',/Another input/,18,6,'Inside.',42,'Inside.'],
 ['No.',/earlier agreement/,'No.',20,'No.',42,'No.'],
 [/At most two/,/No, both/,'Delay.',64,'Both pass.',146,'Both pass.'],
 ['It decreases.','Its own length.',7,15,/No, only/,8,/No, only/],
 ['Zero.',/gap is perpendicular/,20,40,'Clockwise.',30,'Clockwise.'],
 [/No, two/,'The range.',8,42,'Middle only.',16,'Middle only.'],
 ['A greater pull.',/balancing cable/,6,24,'Downward.',20,'Downward.'],
 ['It halves.',/geometry also/,2,6,'Original.',48,'Original.'],
 ['1 N.',/Rest is still/,6,24,'Rest possible.',42,'Rest possible.'],
 [/dimensions/,'Unknown.','Unknown.',12,'Unknown.',35,'Unknown.'],
 [/Evidence is incomplete/,/They call/,/travel fails/,4,'All three pass.',15,'All three pass.'],
 ['6 counts.',/same additive/,4,6,'Unchanged.',83,'Unchanged.'],
 [/shared disturbance/,/Equal additive/,2,35,'Too high.',24,'Too high.'],
 [/Repeatable/,/Each reading/,2,8,/Above the reference/,15,/Above the reference/],
 ['Yes.',/threshold is/,1,12,/First only/,12,/First only/],
 [/visible confirmation/,/Useful cues/,'Tone only.',32,'Tone.',25,'Tone.'],
 ['50 ms.',/stages might/,30,45,'Within it.',42,'Within it.'],
 [/9 s setting/,/same sensitivity/,9,15,'High.',48,'High.'],
 ['Yes.',/Each group/,20,156,'Only B.',55,'Only B.'],
 [/No, consequences/,/One large/,14,8,'B.',90,'B.'],
 ['No.',/omitted group/,60,16,/Task performance/,25,/Task performance/],
 ['The total only.',/permitted field/,'No.',4,/feature fits/,15,/feature fits/],
 [/requiring a switch/,/different reasons/,14,36,'Switch only.',35,'Switch only.']
];
test('All 18 Biomedical Engineering cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U10-P06-')).sort(),[...ids].sort());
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
// Solve the synthetic records independently of the option keys.
const near=(x,v,tol=1e-7)=>A.ok(Math.abs(parseFloat(x)-v)<tol,x+' vs '+v);
const pass=ok=>ok?'Pass':'Miss';
const oracles=[
 (r,a,b)=>{near(r[2],7+2*a-b);near(r[3],5-2*a+b);},
 (r,a,b)=>A.equal(r[2],2*[8,15,19][b]<=20+10*a?'Hit':'Miss'),
 (r,a,b)=>A.equal(r[1],[['Yes','No','No'],['Yes','Yes','No'],['No','No','No']][a][b]),
 (r,a,b)=>A.equal(r[2],pass(a>0&&b>0)),
 (r,a,b)=>{const t=[0,Math.PI/3,Math.PI/2][b],l=2*(a+1);near(r[1],7+l*Math.cos(t));near(r[2],l*Math.sin(t),.00501);},
 (r,a,b)=>near(r[1],12*(a+1)*Math.cos([0,Math.PI/3,Math.PI/2][b])),
 (r,a,b)=>{const points=r[0].split(', ').map(Number);near(r[1],2*a-2);near(r[2],Math.max(...points)-Math.min(...points));near(r[3],points.filter(x=>x>=-2&&x<=2).length);},
 (r,a,b)=>{const force=2+2*b;near(parseFloat(r[1])*[2,3,6][a],6*force);near(parseFloat(r[1])+parseFloat(r[2]),force);},
 (r,a,b)=>near(parseFloat(r[0])*2**a,2*(1+b)),
 (r,a,b)=>A.equal(r[1],b<=a?'Yes':'No'),
 (r,a,b)=>{near(r[1],2-a);A.equal(r[2],a>=b?'Supported':'Unknown');},
 (r,a,b)=>A.equal(r[3],[['Pass','Pass','Miss'],['Incomplete','Miss','Miss'],['Miss','Miss','Miss']][a][b]),
 (r,a,b)=>{near(r[0],3*a+2*(b+1));near(r[2],b+1);},
 (r,a,b)=>{near(r[0],2*a+2*b+2);near(r[2],2*a);},
 (r,a,b)=>{const x=r[0].split(', ').map(Number);near(r[1],(x[0]+x[1]+x[2])/3-10);near(r[2],2*b);},
 (r,a,b)=>{near(r[2],[[2,1,0],[3,1,0],[3,2,1]][a][b]);near(r[3],[2,1,0][b]);},
 (r,a,b)=>near(r[2],[[1,0,1],[1,1,0],[2,1,1]][a][b]),
 (r,a,b)=>{near(r[1],60+20*(a+b));near(r[2],40-20*(a+b));},
 (r,a,b)=>{near(r[0],[[12,8,5],[13,9,6],[14,10,7]][b][a]);near(r[1],[[1,1,3],[1,2,6],[5,2,1]][b][a]);near(r[2],[8,9,7][b]);},
 (r,a,b)=>{near(r[2],[92,90,90][a]);A.equal(r[3],pass([20,90,800/9][a]>=[80,90,95][b]));},
 (r,a,b)=>{near(r[1],2**a*3**b/100);A.equal(r[2],b===2?'Yes':'No');},
 (r,a,b)=>{near(r[1],100-200*b/(20-5*a),.051);near(r[2],100-25*a-10*b);},
 (r,a,b)=>{near(+r[1]-Number(r[2]),a-b);A.equal(r[3],a<b?'No':'Yes');},
 (r,a,b)=>{near(r[4],[14-4*a,18,2+4*a][b]);A.equal(r[5],['Switch','Neither','Pointer'][b]);}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 216 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,216);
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
      scenes.add(still.split('</defs>')[1].replace(/accessModel\d+i/g,'key'));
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
test('Strict thresholds, subgroup floors and an input barrier each change the conclusion',()=>{
 const experiment=(k,a,b)=>missions[k].experiment({a,b}).rows.map(r=>r[1]);
 A.deepEqual(experiment(15,2,2).slice(-2),['1','0']);
 A.deepEqual(experiment(19,0,1).slice(-2),['92%','Miss']);
 A.deepEqual(experiment(19,1,1).slice(-2),['90%','Pass']);
 A.deepEqual(experiment(21,2,0).slice(1,3),['100%','50%']);
 for(let b=0;b<3;b++){
   const pairs=all(missions[18]).filter(p=>p.b===b).map(({a,b})=>experiment(18,a,b));
   const best=Math.min(...pairs.filter(x=>parseFloat(x[1])<=2).map(x=>parseFloat(x[0])));
   pairs.forEach(r=>near(r[2],best));
 }
});
test('Solve all 2,304 capital cases using only the printed logs and constraints',()=>{
 const nums=s=>s.match(/\d+(?:\.\d+)?/g).map(Number);
 for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
   const hard=phase==='advanced',at=k=>missions[4*k-1][phase](i);
   const brief=at(1),[min,trials,limit,misses,delay]=nums(brief.scene),hits=trials-misses;
   solution(brief.questions[0],hits*(hard?2:1));solution(brief.questions[1],hits<min?'Only hits fail.':delay>limit?'Only delay fails.':'Both pass.');
   const limb=at(2),[F,d,g]=nums(limb.scene),reaction=(g-d)*F/g;
   solution(limb.questions[0],hard?Math.abs(reaction):F-reaction);
   solution(limb.questions[1],reaction===0?'Zero force.':reaction>0?'Upward.':'Downward.');
   const cap=at(3),[max,need,travel,grip]=nums(cap.scene);A.ok(travel<=max);
   solution(cap.questions[0],Math.abs((hard?2:1)*need-grip));
   solution(cap.questions[1],grip<need?/definite grip failure/:cap.scene.includes('missing')?/Wear evidence missing/:/All three pass/);
   const peak=at(4),[p,q,x,y,t]=nums(peak.scene);A.ok(p-x>t);
   solution(peak.questions[0],hard?p-q+y-x:q-y);
   solution(peak.questions[1],q-y>t?'Both.':'First only.');
   const log=at(5),[a,n,b,m,floor]=nums(log.scene);
   solution(log.questions[0],hard?n-a+m-b:a+b);
   solution(log.questions[1],a*100<n*floor?'Only A.':b*100<m*floor?'Only B.':'Neither.');
   const access=at(6),[pointer,switches,exit]=nums(access.scene);
   const blocked=access.scene.includes('only pointers')?switches:access.scene.includes('only switches')?pointer:0;
   solution(access.questions[0],hard?blocked+exit:pointer+switches-blocked-exit);
   solution(access.questions[1],!blocked?'Neither.':blocked===pointer?'Pointer only.':'Switch only.');
 }
});
