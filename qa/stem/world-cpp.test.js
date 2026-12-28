'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/cpp.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U06-P04-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U06-P04-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[3,/Use a double operand/],12:[0],13:[4,/parameter receives a separate/],14:[50,/Both operands are integers/],
  21:[2,/Stored char elements/],22:[1,/Capacity for at least/],23:[/^for \(int& x : v\)/],24:[2,/No body execution/],
  31:[9,/Both names designate/],32:[7,/Reading is permitted/],33:[3,/exit from its enclosing/],34:[2,/span is a non-owning/],
  41:[0,/Only a’s own/],42:[/Second constructed/],43:[/destination only/],44:[1,/return exits its scope/],
  51:[/position just past/],52:[12,/argument type/],53:[1,/Every element from/],54:[13,/initial value/],
  61:[/expression that permits moving/],62:[5,/Successive columns/],63:[11,/Check outputs/],64:[6,/Check outputs/]
};
const temp=n=>n*9/5+32;
const interval=([s,e,t])=>[s<=t&&t<e?/^Yes$/:/^No$/,e-s,/exit from its enclosing/];
const viewed=([a,b,c,d],extra)=>[d-c+extra,b-a-(d-c)-extra,/span is a non-owning/];
const mid=xs=>xs.slice().sort((a,b)=>a-b)[1];
const plots=([x,y,z,a,b,c],r)=>[mid([x,y,z]),mid([a,b,c]),r?/results disagree/:/Check outputs/];
const counted=(n,h)=>[Array.from({length:n},()=>[2,5,2]).flat().slice(3*h).filter(x=>x===2).length,/Every element from/];
const lengths=(n,k)=>[Array.from({length:n},(_,j)=>j+1).reduce((x,y)=>x+y,0),n,k?/^No, the candidate records zero/:/^Yes, both include/,/Check outputs/];
const transfer={
  11:([n])=>[Math.trunc(n/2),n/2,/Use a double operand/],
  12:([x,k])=>[x+(x>k?1:-1),/It is skipped/],
  13:([d,n])=>[n+d,n,/parameter receives a separate/],
  14:([c])=>[temp(c),c+32,/Both operands are integers/],
  21:([n,h])=>[n+h,n+h-1,/Stored char elements/],
  22:([n,cap,h])=>[n+h,/Capacity for at least/],
  23:([n,h])=>[n*h,/^for \(int& x : v\)/],
  24:([x,y])=>[x+y,x+y+3,/No body execution/],
  31:([n,h])=>[n+h,n,/Both names designate/],
  32:([n,h])=>[n+h,n,/Reading is permitted/],
  33:interval,
  34:xs=>viewed(xs,0),
  41:([n,h])=>[n,h,/Only a’s own/],
  42:([n])=>[2*n,/Second constructed/],
  43:([n])=>[n,/destination only/],
  44:([n,h])=>[n+n+h,/return exits its scope/],
  51:([n,k])=>[n-k,/position just past/],
  52:([n])=>[n+n,/^int$/,/argument type/],
  53:([n])=>counted(n,0),
  54:([n,h,s])=>[n*h+s,n*h+s,/initial value/],
  61:([n])=>[n,/expression that permits moving/],
  62:([n,w,r,c])=>[w*r+c,/Successive columns/],
  63:xs=>plots(xs,false),
  64:([n])=>lengths(n,false)
};
const advanced={
  11:([n])=>[Math.ceil(n/2),n/2,/Use a double operand/],
  12:([x,k])=>[x+(x>=k?3:1),/It is skipped/],
  13:([d,n])=>[n+d+d,n,/parameter receives a separate/],
  14:([c,d])=>[temp(c+d),temp(c+d)-temp(c),/Both operands are integers/],
  21:([n,h])=>[n+h-2,n+h-3,/Stored char elements/],
  22:([n,cap,h])=>[n+h-1,/Capacity for at least/],
  23:([n,h])=>[n*(h+2),/^for \(int& x : v\)/],
  24:([x,y])=>[y,x+y+3,/No body execution/],
  31:([n,h])=>[n+h,n+1,/Both names designate/],
  32:([n,h])=>[2*(n+h),n,/Reading is permitted/],
  33:interval,
  34:xs=>viewed(xs,3),
  41:([n,h])=>[n+h,h,/Only a’s own/],
  42:([n])=>[n+n+1,/Second constructed/],
  43:([n,h])=>[n-h,/destination only/],
  44:([n,h])=>[2*n+h,2,/return exits its scope/],
  51:([n,k])=>[n-k-2,/position just past/],
  52:([n])=>[n+n+n+n,/^double$/,/argument type/],
  53:xs=>counted(xs[0],xs.at(-1)),
  54:([n,h,s])=>[n*h+s,n*h+s-h,/initial value/],
  61:([n,h])=>[n+h,/expression that permits moving/],
  62:([n,w,r,c])=>[w*r+c,4*(w*r+c),/Successive columns/],
  63:xs=>plots(xs,true),
  64:([n])=>lengths(n,true)
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the C++ curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'C++');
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
const log=[[],[3,1],[2,4,1,3]];
const yes=b=>b?'Yes':'No';
test('Program types, threshold equality, by-value calls and the scaled gauges',()=>{
  observe(11,([a,b],r)=>{const n=[5,7,8][a];check(r['Stored y'],b?n/2:Math.trunc(n/2));});
  observe(12,([a,b],r)=>check(r.flag,Number(b?r.x>=8:r.x>8)));
  observe(13,([a,b],r)=>{check(r.Returned,+r.Input+2);check(r['Caller a'],b?r.Returned:r.Input);});
  observe(14,([a,b],r)=>{
    const c=Number(r.Celsius);check(r['Reference °F'],temp(c));check(r['Program °F'],b?temp(c):c+32);
  });
});
test('ASCII size, capacity floor, by-value loop, reference loop, empty log result',()=>{
  observe(21,([a,b],r)=>{check(r.Size,r.Text.length);check(r['Last letter'],r.Text.at(-1));check(r['Last index'],r.Text.length-1);});
  observe(22,([a,b],r)=>{check(r['Final size'],log[a].length+b);assert.ok(+r['Capacity floor']>=+r['Final size']);});
  observe(23,([a,b],r)=>{
    const v=[1,3,5];if(a)for(let j=0;j<b;j++)v[j]+=2;
    assert.deepEqual(numbers(r.Vector),v);check(r.Sum,v.reduce((x,y)=>x+y));
  });
  observe(24,([a,b],r)=>{check(r.Visits,log[a].length);check(r.Count,log[a].filter(x=>x>=+r.Threshold).length);});
});
test('Borrowed aliases, name visibility and view lifetime at every tick',()=>{
  observe(31,([a,b],r)=>{check(r.x,a?r.r:2);check(r.Objects,a?1:2);});
  observe(32,([a,b],r)=>{check(r.Observed,a?3:r['Owner x']);check(r['Write via r'],'No');});
  observe(33,([a,b],r)=>{
    check(r['Live integers'],[1,2,1,0][b]);check(r['Visible x'],[4,a?9:4,4,'Out'][b]);
  });
  observe(34,([a,b],r)=>{
    check(r['Array alive'],yes(b<4));check(r['Parameter alive'],yes(b===1));
    check(r['Copy out'],b===2?(a?8:3):'Out');
  });
});
test('Separate member state, reverse exit and unique ownership including early return',()=>{
  observe(41,([a,b],r)=>{check(String(Number(r['a.total'])+Number(r['b.total'])),3+2*(b+1));check(r['b.total'],a?2*(b+1):0);});
  observe(42,([a,b],r)=>{
    check(r.Held,[1,2,0][b]);check(r.Released,b===2?2:0);if(b===2)check(r['Release order'],r.Order.split(' then ').reverse().join(' then '));
  });
  observe(43,([a,b],r)=>{check(r.Owner,['a','b','None'][b]);check(r['Live payloads'],1-r.Releases);});
  observe(44,([a,b],r)=>{
    check(r.Acquired,a?1:2);check(r.Held,Number(r.Acquired)-Number(r.Released));
    check(r.Order,b?(a?'a':'b then a'):'Pending');
  });
});
test('Exclusion at end, template parameter and initialized empty accumulation',()=>{
  observe(51,([a,b],r)=>{check(r['At end'],yes(r.Offset===r.Elements));if(b===2)check(r.Available,'No element');});
  observe(52,([a,b],r)=>{check(r.Result,+r.Input*2);check(r['Return type'],b?'double':'int');});
  observe(53,([a,b],r)=>check(r.Matches,[2,5,2,5].slice(b).filter(x=>x===+r.Target).length));
  observe(54,([a,b],r)=>{
    const xs=a===2?[]:[3,1,4];check(r.Total,xs.reduce((x,y)=>x+y,b?5:0));
  });
});
test('Move destination, row-major sequence, median order and actual work with output equality',()=>{
  observe(61,([a,b],r)=>{check(r.Length,numbers(r.Destination).length);check(r.Source,a?'Uninspected':r.Destination);});
  observe(62,([a,b],r)=>{const v=[[1,2,3],[4,5,6]][a][b];check(r.Value,v);check(r.Offset,v-1);});
  observe(63,([a,b],r)=>{const tm=numbers(r.Runs);check(r['Time (µs)'],b?mid(tm):Math.min(...tm));});
  observe(64,([a,b],r)=>{
    const v=numbers(r.Input),ref=numbers(r.Reference),alt=numbers(r.Candidate);
    check(r['Reference additions'],v.length*(v.length+1)/2);
    check(r['Candidate additions'],v.length);check(r.Equal,yes(!b));
    for(const [i] of v.entries()){
      check(String(ref[i]),(i+1)*(i+2)/2);
      check(String(alt[i]),b?i*(i+1)/2:ref[i]);
    }
  });
});
