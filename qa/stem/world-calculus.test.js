'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/calculus.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[0].planets[5];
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
 [/decreases/,/Intermediate/,3,2,/falls then rises/,12,/later endpoint/],
 [/^5\./,/Both sides/,5,5,/stays the same/,3,/strict/],
 [/actual value differs/,/finite one-sided/,/^None/,4,/second/,4,/slopes still disagree/],
 [/continuous slope/,/Unequal finite/,1,0,/Fill the center/,2,/affine form/],
 [/Negative/,/denominator/,2,5,/Higher by 1/,28,1],
 [/both current lengths/,/area h²/,6,10,/own rate/,2,/aspect ratio/],
 [/^6\./,/Multiply at/,36,20,/evaluation point/,36,/Negative/],
 [/Litres per second/,/rate can vary/,12,24,26,27,.5],
 [/keeps increasing/,/fail to exist/,/minimum without/,2,/local minimum/,5,/even power/],
 [/concavity stays upward/,/change in concavity/,/Up to down/,4,/increases/,5,/linear term/],
 [/infeasible/,/Eligible endpoints/,32,24,/feasible interval stops/,3,16],
 [/farther endpoint/,/Continuity/,2,5,/endpoint ties/,8,/supremum remains/],
 [/Subtract/,/convert metres/,4,6,/Total distance/,3,1.5],
 [/velocity at t/,/constant/,2,10,7,32,/derivative of the upper bound/],
 [/1 to 5/,/^du\./,2,6,16,2.5,/incorrectly becomes negative/],
 [/Displacement only/,/change of direction/,8,5,13,2,12],
 [/alternate between/,/magnitude below one/,2,12,/strictly between/,1.5,/infinitely many/],
 [/^1 \+ x\./,/twice gives two/,2.5,14,/higher derivatives/,18,14],
 [/first omitted/,/cannot certify/,5,1,/actual error might/,0.5,/scales by eight/],
 [/over the interval/,/within the tolerance/,4,3,/lacks certification/,15,4],
 [/\(3, 4\)/,/step length/,5,0,10,33,6.6],
 [/motion is constrained/,/parallel to the normal/,25,10,/global minimum/,34,6],
 [/sign reverses/,/tangent to/,12,12,/stays unchanged/,0,2],
 [/Total mass/,/gradient/,14,36,/\(4\/5, 3\/5\)/,8,/underestimates/]
];
test('All 18 Calculus cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U01-P06-')).sort(),[...ids].sort());
  A.equal(new Set(missions.map(m=>m.title)).size,24);
  A.equal(new Set(missions.map(m=>m.prediction.answer)).size,3);
  A.equal(new Set(missions.map(m=>m.reason.answer)).size,3);
  missions.forEach((m,i)=>{
    A.equal(m.id,ids[i]);A.equal(m.city,ids[i]);A.equal(m.subject,planet.name);
    A.equal(m.lines.length,4);
    for(const sentence of m.lines)A.ok(/^[a-zA-Z ,.?]+$/.test(sentence)&&[5,6,7,8].includes(sentence.split(' ').length),sentence);
    A.equal(new Set(m.trials.map(a=>JSON.stringify(a.values))).size,m.trials.length);
    A.ok(m.trials.length>=2);
    [m.prediction,m.reason,...m.guide,...m.transfer(0).questions,...m.advanced(0).questions].forEach((q,j)=>solution(q,first[i][j]));
  });
});
const integers=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
const solve=(lo,hi,fn)=>integers(lo,hi).filter(fn);
const near=(a,b)=>A.ok(Math.abs(a-b)<1e-9,a+' vs '+b);

const s=t=>t*t-4*t+4;
const oracles=[
  (d,a,b)=>{A.equal(d.y-d.x,(b+1)*(2*a+b-5));A.equal(d.t,a+b+1);},
  (d,a,b)=>{A.equal(d.h,[1,.5,.1,.01][a]);A.equal(d.center,[null,9,5][b]);},
  (d,a,b)=>A.equal(d.ok,a===0&&b===1),
  (d,a,b)=>near(d.r-d.l,[2,1,.2,.02][b]+[0,1,3][a]),
  (d,a,b)=>near(d.slope,2*a-4+[1,.5,.1,.01][b]),
  (d,a,b)=>{A.equal(d.rate,[4,6,8,10][a]);near(d.rate+d.h,((d.t+d.h)**2+2*(d.t+d.h)-d.t**2-2*d.t)/d.h);},
  (d,a,b)=>A.equal(d.rate,[2,8,18,32][b]*(a+1)),
  (d,a,b)=>near(d.estimate,[3,12,27][a]+[1,.25,.0625,.015625][b]),
  (d,a,b)=>{A.equal(d.m,[[3,0,3],[-2,0,2],[-1,null,1],[2,0,-2]][a][b]);},
  (d,a,b)=>near(d.c,[[-6,-3,0,3,6],[12,3,0,3,12],[6,3,0,-3,-6]][a][b]),
  (d,a,b)=>{A.equal(2*(d.x+d.y),24);A.equal(d.ok,a<=[2,4,6][b]);},
  (d,a,b)=>{A.deepEqual(d.at,(b?[[-2],[-2,1],[-2,1],[-2,1]]:[[-1],[-1],[-1,2],[2.5]])[a]);A.equal(d.best,b?-2:a===3?8.125:2);},
  (d,a,b)=>{A.equal(d.sum,[[-8,0,8],[-4,0,4],[-2,0,2]][a][b]);A.equal(d.w*d.n,4);},
  (d,a,b)=>{A.equal(d.v,[0,2,4][b]); A.equal(d.delta,[0,1,4][b]-[4,1,0][a]);},
  (d,a,b)=>{const F=z=>z**4/2+z*z;A.equal(d.y,F(b+2)-F(a));},
  (d,a,b)=>{A.equal(d.ds,s(b+3)-s(a));A.equal(d.distance,[[5,8],[2,5],[1,4]][a][b]);near(d.mean,d.t+a-4);},
  (d,a,b)=>{near(d.sum,[[1,1.5,1.875,1.9921875],[1,.5,.625,.6640625],[1,2,4,8],[1,0,0,0]][a][b]);A.equal(d.limit,[2,2/3,null,null][a]);},
  (d,a,b)=>{const x=[-1,-.5,.5,1][b];near(d.p,[1,1+x,1+x*(1+x/2),1+x*(1+x*(.5+x/6))][a]);},
  (d,a,b)=>{const x=[.5,1,1.5][b];near(d.bound,[x**3/6,x**5/120,x**7/5040][a]);A.ok(d.error<=d.bound);},
  (d,a,b)=>{near(d.bound,[.5,1/24,1/720,1/40320][a]);A.ok(d.error<=d.bound);A.equal(d.bound<=d.tol,a>=Math.min(3,b+1));},
  (d,a,b)=>{near(Math.hypot(d.u,d.v),1);near(d.rate,[3,4,5,-5,0][a]*(b+1));},
  (d,a,b)=>{near(Math.hypot(d.x,d.y),[2,3,5][a]);near(d.value,d.r*[3,4,5,-5,4.8][b]);near(d.tangent,[4,-3,0,0,1.4][b]);},
  (d,a,b)=>A.equal(d.flux,[5,12,21][a]*[1,-1,0][b]),
  (d,a,b)=>{A.equal(d.mass,[9,14,19][a]);near(d.rate,[3,4,5,-5][b]);}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 295 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,295);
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
      scenes.add(still.split('</defs>')[1].replace(/calc\d+i/g,'key'));
    }
    A.equal(scenes.size,4,m.id);
  }
});

test('Sixty-six rounds keep retry prompts distinct, with valid numeric and choice keys',()=>{
  missions.forEach(m=>{
    for(const phase of ['transfer','advanced']){
      const seen=new Set();
      for(const i of [...integers(0,63),99999,100002]){
        const item=m[phase](i);
        A.ok(!seen.has(item.scene),m.id+' repeated '+phase+' round '+i);
        seen.add(item.scene);
        for(const q of item.questions) {
          if(q.options) A.equal(new Set(q.options).size,q.options.length);
          else A.ok(Number.isFinite(q.number)&&q.number>=0);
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

test('Changing the brief varies the guaranteed radius, window and degree, and alternating terms decrease in magnitude',()=>{
  for(let i=0;i<12;i++){
    const radius=missions[1].advanced(i),a=2+i%5,d=radius.questions[0].number;
    const error=Number(radius.scene.match(/below (\d+) near/)[1]);
    A.equal(a*d,error);A.ok(a*(d+.01)>error);
    const limit=missions[7].advanced(i).questions[1];
    const allowed=Number(limit.ask.match(/at most ([\d.]+) L/)[1]);
    A.equal((2+i%3)*limit.number**2,allowed);
    const code=missions[19].advanced(i);
    const [budget,reserve,first,second,third]=code.scene.match(/\d+/g).map(Number).filter((_,k)=>k<2||k>4);
    A.equal(code.questions[0].number,budget-reserve);
    A.equal(code.questions[1].number,[2,4,6][[first,second,third].findIndex(x=>x+reserve<=budget)]);
    A.match(missions[18].transfer(i).scene,/magnitudes .* decrease to zero/);
  }
  for(const [j,k] of [[1,0],[7,1],[19,1]])A.ok(new Set([0,1,2].map(i=>missions[j].advanced(i).questions[k].number)).size>=3);
});
