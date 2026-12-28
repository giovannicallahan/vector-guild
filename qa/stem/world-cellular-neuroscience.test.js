'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/cellular-neuroscience.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U08-P02-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U08-P02-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
const numbers=scene=>scene.replaceAll('−','-').match(/[+-]?\d+(?:\.\d+)?/g).map(Number);
const svgCheck=svg=>{
  assert.match(svg,/^<svg .*viewBox="0 0 640 360".*<\/svg>$/);
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|href=|onload=|url\([^#]/i);
  assert.doesNotMatch(svg,/(?:width|height|r)="-/);
};
function checkQuestion(q,want){
  for(const part of [q.ask,q.why,q.clue])assert.ok(typeof part==='string'&&part.trim());
  let key;
  if(typeof want==='number'){
    assert.ok(Number.isFinite(q.number)&&q.unit&&Math.abs(q.number-want)<1e-7,q.ask+' expected '+want+' / got '+q.number);
    key=String(+want.toFixed(7));
    assert.equal(R.grade(q,String(want+0.01)),false);
    assert.equal(R.grade(q,'NaN'),null);
  }else{
    assert.equal(q.options.length,3);
    assert.equal(new Set(q.options).size,3);
    key=q.options.findIndex(x=>want.test(x));
    assert.equal(q.options.filter(x=>want.test(x)).length,1,q.ask+' '+want+' '+q.options.join(' / '));
    assert.equal(q.answer,key,q.ask+' '+want+' '+q.options.join(' / '));
    assert.equal(R.grade(q,(key+1)%3),false);
    assert.equal(R.grade(q,-1),null);
  }
  assert.equal(R.grade(q,key),true);
  return key;
}
// Explicit guided examples. Generated cases below are solved from the numbers and
// conditions visible in each scene. They do not share seeds or runtime helpers.
const guided={
  11:[/changing electrical signal/],12:[/Glia can support/],13:[/^Initial segment$/,/specialize/],14:[2,/below threshold/],
  21:[-3,/opposite directions/],22:[0,/pathway is impermeable/],23:[-2,/net effect can cancel/],24:[/^Falling$/,/weighted balance/],
  31:[/fixed shape/],32:[10,/Peak value minus/],33:[3,/temporary unavailable/],34:[4,/rate changed/,/Peak value minus/],
  41:[5,/closer to triggering/],42:[4,/Both reduce/],43:[2,/More of the first/],44:[/^Yes, at the second/,/Arrival times/],
  51:[4,/history-dependent/],52:[8,/previous activity/],53:[4,/same elapsed/],54:[1,/sampled trace/],
  61:[4,/exact placement/],62:[3,/different times/],63:[/different patterns/],64:[/^Count only$/,/predicts those labels/]
};
const balance=([lo,hi,k])=>{
  const v=(lo*k+hi)/(k+1);
  return [v,v-lo,/net effect can cancel/];
};
const direction=([a,b])=>[a+b,Math.abs(a),a+b>0?/^Rising$/:/^Falling$/,/weighted balance/];
const refractory=([a,k,b])=>[a+1+k,b-a>k?/^Yes$/:/^No$/,/temporary unavailable/];
const add=([a,b,t])=>[a+b,a+b>=t?/^Yes$/:/^No$/, /closer to triggering/];
const pair=([a,b,h,t],delay)=>{
  let v=a;
  for(let k=0;k<delay;k++)v/=2;
  v+=b-h;
  return [v,Math.max(a,v)>=t?/^Yes$/:/^No$/,/Arrival times/];
};
const curve=xs=>{
  const delta=k=>xs.slice(0,3).reduce((n,y,j)=>n+Math.abs(y-xs[j+k]),0);
  return [delta(3),delta(6),delta(3)<delta(6)?/^A$/:/^B$/, /sampled trace/];
};
const jitter=([x,y,a,b])=>[Math.abs(x-a)+Math.abs(y-b),b<y?/^Earlier$/:/^Later$/, /different times/];
const codeError=([n,h,j])=>[n+h,n+j,h<j?/^Count$/:/^Timing$/, /predicts those labels/];
const transfer={
  11:([n,h])=>[n*h,n,/changing electrical signal/],
  12:([n,h])=>[n*h,n,/Glia can support/],
  13:([n,h])=>[n*h,n,/specialize/],
  14:([n,h])=>[n-h,2*(n-h),/below threshold/],
  21:([a,b])=>[a+b,a,/opposite directions/],
  22:([a,b])=>[a*b,0,/pathway is impermeable/],
  23:balance,24:direction,
  31:([n,h])=>[n+h,/fixed shape/],
  32:([v,z])=>[z-v,/Peak value minus/],
  33:refractory,
  34:([n,h])=>[n/2,h,/rate changed/],
  41:add,
  42:([n,h])=>[n/2,n-h,/Both reduce/],
  43:([n,h])=>[n/4,n/4+h,/More of the first/],
  44:xs=>pair(xs,1),
  51:([n,h])=>[n-2*h,2*h,/history-dependent/],
  52:([n,h])=>[n/2,h-n/2,/previous activity/],
  53:([n])=>[n/4,n/2,/same elapsed/],
  54:curve,
  61:([n,k])=>[n/k,/exact placement/],
  62:jitter,
  63:([n,h])=>[n+h+2,n-2,/different patterns/],
  64:codeError
};
const advanced={
  ...transfer,
  11:([n])=>[2*n,n,/changing electrical signal/],
  12:([n,h])=>[n*h,n+2,/Glia can support/],
  13:([n,h])=>[n*(h-1),n,/specialize/],
  14:([n,h])=>[n-h,3*(n-h),/below threshold/],
  31:([n])=>[n,/fixed shape/],
  32:([v,z,y])=>[z-v,v-y,/Peak value minus/],
  34:([n,h])=>[n/3,h,/rate changed/],
  42:([n,h])=>[n/2,n/2-h,/Both reduce/],
  43:([n,h])=>[n/8,n/8+h,/More of the first/],
  44:xs=>pair(xs,2),
  51:([n,h])=>[n-3*h,3*h,/history-dependent/],
  52:([n,h])=>[n/4,h-n/4,/previous activity/],
  53:([n])=>[n/16,n/4,/same elapsed/],
  61:([n,k])=>[n/(2*k),/exact placement/],
  63:([n,h])=>[n+h+2,n-3,/different patterns/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Cellular Neuroscience curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Cellular Neuroscience');
    assert.equal(m.lines.length,4);
    assert.ok(m.lines.every(x=>x.split(' ').length>=5&&x.split(' ').length<=8));
    for(const q of [m.prediction,m.reason])assert.equal(R.grade(q,q.answer),true);
    assert.equal(m.trials.length,3);
    for(const {values,label} of m.trials){
      assert.ok(label);
      for(const c of m.controls)assert.ok(Number.isInteger(values[c.id])&&c.options[values[c.id]]!==undefined);
    }
  }
});
test('Every control pair changes the instrument and its text equivalent',t=>{
  let count=0;
  for(const m of planet){
    const figures=new Set(),tables=new Set(),frames=new Set();
    for(const values of cases(m)){
      const data=m.experiment(values),svg=m.draw({mode:'experiment',time:16,values,data});
      assert.ok(data.ready&&data.note&&data.task&&data.rows.length>=2);
      assert.doesNotMatch(JSON.stringify(data.rows),/NaN|Infinity|null/);
      svgCheck(svg);
      figures.add(svg);tables.add(JSON.stringify(data.rows));count++;
    }
    assert.equal(figures.size,cases(m).length,m.id+' figure');
    assert.equal(tables.size,cases(m).length,m.id+' table');
    for(let t=0;t<16;t+=.5){
      const p={mode:'intro',time:t},svg=m.draw(p);
      svgCheck(svg);frames.add(svg);
      assert.equal(m.draw({...p,motion:false}),m.draw({...p,time:t+.25,motion:false}));
    }
    assert.equal(frames.size,32);
  }
  t.diagnostic(count+' unique experiment states and '+planet.length*32+' sampled intro frames');
});
for(const m of planet)test(m.id+' · Read the scene, solve independently and reject alternative answers',()=>{
  for(const phase of ['guide','transfer','advanced']){
    const scenes=new Set();
    if(phase!=='guide'){
      const responses=i=>m[phase](i).questions.map(q=>q.number??q.options[q.answer]);
      for(let i=1;i<=180;i++)assert.notDeepEqual(responses(i-1),responses(i),m.id+' '+phase+' repeated response at '+i);
    }
    for(let i=0;i<(phase==='guide'?1:180);i++){
      const obj=phase==='guide'?{scene:'guide',questions:m.guide}:m[phase](i);
      if(i<100){assert.ok(!scenes.has(obj.scene));scenes.add(obj.scene);}
      const want=solve(m,phase,i);
      assert.equal(want.length,obj.questions.length);
      for(const [j,q] of obj.questions.entries()){
        try{checkQuestion(q,want[j]);}catch(err){throw Error(phase+' '+i+', '+obj.scene+' '+err.message);}
      }
    }
  }
});
test('Unassisted completion, assisted retry, recall, and replay of an isolated journal',()=>{
  const book=R.open(null,globalThis.PlanetLessons);
  for(const m of planet){
    const state=()=>book.page(m);
    const move=(type,data={})=>assert.ok(book.act(m,{type,...data}),m.id+' '+type);
    const answer=()=>{
      const s=state(),task=R.task(m,s),expected=solve(m,s.phase,s.caseIndex??s.round);
      move('check',{answers:task.questions.map((q,j)=>checkQuestion(q,expected[j]))});
    };
    move('predict',{idea:0,reason:0,confidence:1});
    assert.ok(!R.ready(m,state()));
    assert.ok(!book.act(m,{type:'guide'}));
    for(const {values} of m.trials){
      for(const [id,value] of Object.entries(values))if(state().values[id]!==value)move('set',{id,value});
      move('pin');
    }
    assert.ok(R.ready(m,state()));
    move('guide');answer();move('next');
    assert.equal(state().phase,'transfer');
    move('hint');answer();
    assert.equal(state().mastered,false);
    move('next');
    assert.equal(state().round,1);
    answer();
    assert.equal(state().phase,'done');
    assert.ok(state().mastered&&state().due>0);
    move('practice');
    assert.equal(state().phase,'advanced');
    answer();
    assert.equal(state().recalls,1);
    assert.equal(state().phase,'done');
  }
  const restored=R.open(null,globalThis.PlanetLessons);
  assert.ok(restored.restore(book.export()));
  for(const m of planet)assert.deepEqual(restored.page(m),book.page(m));
});
const observe=(c,f)=>{
  const m=planet.find(m=>code(m)===c);
  for(const values of cases(m)){
    const result=m.experiment(values),rows=Object.fromEntries(result.rows);
    f(Object.values(values),rows,m.draw({mode:'experiment',motion:false,values,data:result}));
  }
};
const check=(observed,n)=>assert.equal(observed,String(n));

const yn=v=>v?'Yes':'No';
test('Branch focus changes without creating another body, sheath or output',()=>{
  observe(11,([a],r)=>{check(r['Cell bodies'],1);check(r.Role,['Receive','Integrate','Propagate','Signal onward'][a]);});
  observe(12,([a],r)=>{check(r.Focus,['Astrocyte','Myelin','Axon'][a]);check(r['Main axons'],1);check(r['Sheath segments'],3);});
  observe(13,([a],r)=>check(r.Function,['Receive','Initiate','Carry','Contact'][a]));
  observe(14,([a,b],r)=>{
    check(r['Spike at axon'],a<2?'Pending':yn(!b));
    check(r['Terminal arrivals'],a===3?b?0:2:'Pending');
  });
});
test('Signed contributions, unavailable paths and zero net charging at the weighted balance',()=>{
  observe(21,([a,b],r)=>check(r['Total drive'],[[-2,0,2],[4,6,8]][b][a]));
  observe(22,([a,b],r)=>check(r.Index,a*(b?-3:3)));
  observe(23,([a,b],r)=>{
    check(r.Balance,[[0,-2,-3],[-3,-4,-4.5]][b][a]);
    assert.equal(+r['Low contribution'] + +r['High contribution'],0);
  });
  observe(24,([a,b],r)=>{
    check(r.Net,[[12,0,-12],[8,-16,-40]][b][a]);
    check(r.Balance,b?-4:0);
  });
});
test('Inclusive threshold, fixed shape, refractory endpoints and duration-normalized rate',()=>{
  observe(31,([a,b],r)=>{
    check(r.Peak,[[3,10,10],[3,5,10]][b][a]);
    check(r.Spike,yn(a>b));
  });
  observe(32,([a,b],r)=>{
    check(r.Amplitude,10);
    check(r['At tick'],[5,4,-2][a]+(b?0:-3));
  });
  observe(33,([a,b],r)=>{
    check(r['First eligible'],b?7:5);
    check(r['Event ticks'],a>b?'2, '+[3,5,7][a]:'2');
  });
  observe(34,([a,b],r)=>{
    check(r.Count,[[2,4,6],[4,8,12]][b][a]);
    check(r['Rate per 12 ticks'],[2,4,6][a]);
    check(r.Peak,8);
  });
});
test('Addition, subtraction, attenuation and geometric retention before the second input',()=>{
  observe(41,([a,b],r)=>check(r['Peak sum'],[1,3,5][a]+3*b));
  observe(42,([a,b],r)=>check(r.Peak,[[6,4,3],[8,6,4]][b][a]));
  observe(43,([a,b],r)=>check(r.Combined,[[6,4,3],[9,7,6]][b][a]));
  observe(44,([a,b],r)=>{
    check(r['Combined at second'],[6,5,4.5][a]-b);
    check(r['First crossing'],!a&&!b?2:'None');
  });
});
test('Adaptation, decaying history, paired half-lives and distinct winners including ties',()=>{
  observe(51,([a],r)=>check(r.Drop,[0,3,6][a]));
  observe(52,([a,b],r)=>check(r.Response,[[10,6,2],[10,9,8]][b][a]));
  observe(53,([a,b],r)=>{
    check(r['Fast value'],[16,4,1][a]);
    check(r['Slow value'],[[16,8,4],[16,11.314,8]][b][a]);
  });
  observe(54,([a,b],r)=>check(r['Absolute error'],[[1,10,5],[9,2,5]][b][a]));
});
test('Timing, rates and pooled versus unit-resolved recordings distinguish coding hypotheses',()=>{
  observe(61,([a,b],r)=>check(r['Rate per 8 ticks'],[[4,4,2],[2,2,1]][b][a]));
  observe(62,([a,b],r)=>check(r['Total gap'],[[0,3,4],[3,0,3]][b][a]));
  observe(63,([a,b],r)=>{
    check(r['Pooled total'],10);
    check(r['Dominant shown'],b?'ACB'[a]:'Hidden');
  });
  observe(64,([a],r)=>{
    check(r['Count errors'],[0,2,2][a]);
    check(r['Timing errors'],[2,0,2][a]);
  });
});
