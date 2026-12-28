'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/differential-equations.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[0].planets[7];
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
 [/Falling/,/Net change/,2,2,/outflow increases/,1,6],
 [/constant offset/,/velocity difference/,13,29,/Each position/,17,/initial velocity/],
 [/state falls/,/local slope/,4,2,/above .* downward|above .* tilt down/,6,/gap grows/],
 [/both vanish/,/signed rate/,/^6 − y/,2,/decays toward/,3,/extra term/],
 [/stays zero/,/Division by zero/,0,12,/constant zero/,2,/twice as long/],
 [/I\/2/,/product derivative/,2,3,/^exp\(2t\)/,3,/homogeneous solution/],
 [/nearby states/,/Stable and unstable/,/more negative/,3,/Attraction/,3,/still grows/],
 [/40 °C/,/keeps its sign/,30,24,/below the unchanged/,2,10],
 [/−4 m/,/independent constants/,4,2,4,10,/phase only/],
 [/γ = 2/,/conjugate pair/,/γ = 2/,6,/Underdamped/,6,2],
 [/drive frequency/,/damping and drive/,1,2,/Halve/,2,/without bound/],
 [/Larger damping/,/release/,0.5,4,/different force/,3,/no longer cancel/],
 [/stays constant/,/From x toward y/,6,6,12,2,/opposing flows/],
 [/Upward/,/Both axes/,/radius stays fixed/,3,/Clockwise/,2,/Negative/],
 [/saddle/,/growing component/,/repels/,2,/Attracting/,3,/neutral coordinate/],
 [/inward spiral/,/Oscillation/,/Closed circles/,1,/spiral inward/,8,/positive radius decreases/],
 [/−16/,/Multiply by/,4,3,/changing state/,1,1.5],
 [/different stages/,/exact value/,4,4,8,195,/depends on/],
 [/factor stays positive/,/between −1 and 0/,/without shrinking/,1,/Alternating growth/,3,/Neutral sign/],
 [/Between zero/,/inaccurate/,0.25,2,/collapses/,7,3],
 [/Zero/,/nearby rates/,/Zero/,2,/negative equilibrium/,2,/below and repels/],
 [/−e\./,/squared offset/,25,4,/doubles/,0.5,/cubic signs/],
 [/Two\./,/roots meet/,1,6,/positive one/,2,/branch ends/],
 [/faster growth/,/error metric/,2,7,/within tolerance/,2,/must decrease/]
];
test('All 18 Differential Equations cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U01-P08-')).sort(),[...ids].sort());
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



// Independent integrations for the ODE examples do not import any course formulas.
function trajectory(y,deriv,t,count=2048) {
  let z=y;const h=t/count;
  const add=(v,w,k)=>v.map((q,j)=>q+k*w[j]);
  for(let j=0;j<count;j++){
    const a=deriv(z),b=deriv(add(z,a,h/2)),c=deriv(add(z,b,h/2)),d=deriv(add(z,c,h));
    z=z.map((q,k)=>q+h*(a[k]+2*b[k]+2*c[k]+d[k])/6);
  }
  return z;
}
const oracles=[
 (d,a,b)=>{A.equal(d.net,b-a);A.equal(d.q,2*a+2);},
 (d,a,b)=>A.equal(d.y,[1,4,9][b]+a+1),
 (d,a,b)=>near(d.gap,trajectory([4+b-a],([z])=>[-.5*z],4)[0]),
 (d,a,b)=>{A.equal(d.actual,[2,0,-2][b]);A.equal(d.pred,[[2,0,-2],[-2,0,2],[1,1,1]][a][b]);},
 (d,a,b)=>near(d.end,trajectory([a],([z])=>[z*[.5,-.5,0][b]],2)[0]),
 (d,a,b)=>near(d.end,trajectory([2*a],([z])=>[[2,4,8][b]-2*z],2)[0]),
 (d,a,b)=>near(d.end,trajectory([(b-1)/2],([z])=>[z*[-1,1,0][a]],2)[0]),
 (d,a,b)=>{near(d.T,trajectory([60],([z])=>[Math.log(.5)*(z-(15+5*a))/4],4*b)[0]);near(d.rate,(d.A-d.T)*Math.log(2)/4);},
 (d,a,b)=>near(d.amp,Math.sqrt((a?1:0)+(b?1:0))),
 (d,a,b)=>near(d.x,trajectory([1,0],([x,v])=>[v,-4*x-2*a*v],d.t)[0]),
 (d,a,b)=>{const amp=[.5,1,2][b];near(d.amp*Math.hypot([3,0,-5][a],amp*(a+1)),2);near(2*Math.cos(d.phase),d.amp*(4-d.w**2));},
 (d,a,b)=>{near(d.A,(b+1)/2);near(d.B,[1,.5,.25,1/6][a]*(b+1));},
 (d,a,b)=>{A.equal(d.delta,3*b-2*a-1);near(2*d.level,d.x+d.y);},
 (d,a,b)=>{const alpha=[-.25,0,.25][a];near(d.end,Math.hypot(...trajectory([b+1,0],([x,y])=>[alpha*x-y,x+alpha*y],4)));},
 (d,a,b)=>A.equal(d.kind,(a===2)===(b===0)?'Saddle':a===2?'Repelling node':'Attracting node'),
 (d,a,b)=>A.equal(d.kind,b?'Saddle':['Inward spiral','Linear center','Outward spiral'][a]),
 (d,a,b)=>near(d.end,8*[.75,.5,0,-.5][a]**(1+b)),
 (d,a,b)=>{const h=1/(2**b);near(d.y,[1+h,1+h+h*h/2,1+h+h*h/2+h**3/6+h**4/24][a]**(2**b));A.equal(d.cost,2**(a+b));},
 (d,a,b)=>{const g=[[.75,.5,.25,0],[.5,0,-.5,-1],[.25,-.5,-1.25,-2]][a][b];near(d.g,g);near(d.values[4],g**4);},
 (d,a,b)=>{near(d.g,[[.75,.5,0,-.5],[.625,.25,-.5,-1.25],[.5,0,-1,-2]][a][b]);near(d.error,Math.exp(d.g-1)-d.g);},
 (d,a,b)=>near(d.end,trajectory([(a-3)/2],([z])=>[z-z**3],d.t)[0]),
 (d,a,b)=>{near(d.exact,trajectory([d.y],([z])=>[z-z*z],d.t)[0]);near(d.linear,1+(d.y-1)/Math.exp(d.t));},
 (d,a,b)=>{A.deepEqual(d.roots,[[],[0],[-.5,.5],[-1,1],[-2,2]][a]);near(d.rate,d.m-(b===1?0:1));},
 (d,a,b)=>{near(d.exact,trajectory([d.y],([z])=>[z-z*z/100],b*Math.LN2)[0]);near(d.pct,(d.local/d.exact-1)*100);A.equal(d.ok,b<=[3,2,1,1][a]);}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 298 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,298);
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
      scenes.add(still.split('</defs>')[1].replace(/diffeq\d+i/g,'key'));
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
