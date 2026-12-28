'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/databases.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U06-P07-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U06-P07-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[2,/One instrument can/],12:[/On the station record/],13:[3,/One station can host many/],14:[1,/On the instrument/],
  21:[/Every row must/],22:[/^A foreign key$/],23:[/explicit NOT NULL/],24:[2,/Duplicate ID and nonpositive reading/,/^A foreign key$/],
  31:[/examples fit/],32:[5,/one station row/],33:[5,/exactly one matching parent/],34:[3,/copies alone cannot/,/exactly one matching parent/],
  41:[3,/partial group/],42:[3,/index may add reads/],43:[1,/Matching records may share/],44:[21,/representative changes/],
  51:[9,/both take effect/],52:[4,/single transaction snapshot/],53:[1,/incorrect update/],54:[12,/different committed states/,/single transaction snapshot/],
  61:[400,/interpret the stored units/],62:[7,/recorded state at its capture/],63:[/Counts alone/],64:[2,/Counts alone/,/inverse recovers/]
};
const directory=([n,dir,data])=>[dir+data,Math.abs(n-(data+dir)),/index may add reads/];
const workload=([x,y,z,a,b,c,d,e,f])=>{
  const calc=(s,t,u)=>[...Array(x).fill(s),...Array(y).fill(t),...Array(z).fill(u)].reduce((n,k)=>n+k);
  const site=calc(a,b,c),time=calc(d,e,f);
  return [site,time,site<time?/^Site index$/:time<site?/^Time index$/:/^Exactly tied$/,/representative changes/];
};
const consistent=([a,b,d,c])=>{
  const x=a-d,y=b+c;
  return [x+y,[x+y!==a+b,Math.min(x,y)<0].filter(Boolean).length,/incorrect update/];
};
const scheduled=([a,b,x],scene)=>{
  const first=scene.includes('reads B first')?1:0;
  const opening=[a,b],closing=[a-x+1,b+x-1];
  return [opening[first]+closing[1-first],a+b,/different committed states/,/single transaction snapshot/];
};
const transfer={
  11:([n,quiet])=>[n-quiet,3*(n-quiet),/One instrument can/],
  12:([n])=>[n,/On the station/],
  13:([x,y])=>[x,x+y,/One station can/],
  14:([n,h])=>[3*(n-h),n-h,/On the instrument/],
  21:([n,h])=>[n+h,2,/Every row must/],
  22:([n,h])=>[n-h,/^A foreign key$/],
  23:([n,h])=>[n+h,/explicit NOT NULL/],
  24:([n,h])=>[h+3,n-h-3,/^A foreign key$/],
  31:([n,h])=>[n-h,/examples fit/],
  32:([n,h])=>[n-h,/one station row/],
  33:([n,h])=>[2*(n-h),/one matching parent/],
  34:([a,b])=>[2,a+b,/copies alone/],
  41:([cap,n])=>[1+Math.floor((n-1)/cap),/partial group/],
  42:directory,
  43:([n,h])=>[n-h,/Matching records may/],
  44:workload,
  51:([a,b])=>[a,b,/both take effect/],
  52:([n,h])=>[n-h,n,/single transaction snapshot/],
  53:consistent,
  54:scheduled,
  61:([n])=>[100*n,/interpret the stored units/],
  62:([n,h])=>[n,h+4,/recorded state at its capture/],
  63:([n,h])=>[n-h-2,/Counts alone/],
  64:([n,pairs])=>[n-pairs*2,0,/Counts alone/,/inverse recovers/]
};
const advanced={
  ...transfer,
  11:([n,h])=>[n-h,4*(n-h),/One instrument can/],
  12:([n,h])=>[n,n-h,/On the station/],
  13:([x,y])=>[x+1,x+y,/One station can/],
  14:([n,h])=>[3*(n-h)+1,n-h,/On the instrument/],
  21:([n,h])=>[n+h,3,/Every row must/],
  22:([n,h])=>[n-h-1,/^A foreign key$/],
  23:([n])=>[n,/explicit NOT NULL/],
  24:([n,h])=>[h+2,n-h-2,/^A foreign key$/],
  31:([n,h])=>[n-h-2,/examples fit/],
  32:([n,h])=>[n-h-2,/one station row/],
  33:([n,h])=>[2*(n-h+1),/one matching parent/],
  34:([a,b])=>[a+b-2,a+b,/copies alone/],
  41:([cap,n])=>[1+Math.floor((n+2)/cap),/partial group/],
  43:([n,h])=>[n-h+3,/Matching records may/],
  51:([a,b])=>[a-2,b+2,/both take effect/],
  52:([n,h])=>[n-h+1,n,/single transaction snapshot/],
  61:([n,h])=>[100*n+h,/interpret the stored units/],
  62:([n,h])=>[n+h,4,/recorded state at its capture/],
  63:([n,h])=>[n-h-1,/Counts alone/],
  64:([n,pairs])=>[n-pairs*2-1,1,/Counts alone/,/inverse recovers/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Databases curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Databases');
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
test('Catalog events, station properties and host counts distinguish entity types',()=>{
  observe(11,([a,b],r)=>check(r.Count,b?[3,2,1][a]:4));
  observe(12,([a,b],r)=>{
    check(r.Value,[['Dawn',124,'West'],['Mira',235,'East']][b][a]);
    check(r.Type,a===1?'integer':'text');
    check(r.Unit,a===1?'m':'None');
  });
  observe(13,([a,b],r)=>check(r['Linked units'],[2,1,0][b]+Number(a===b)));
  observe(14,(xs,r,svg)=>{
    for(const i of [0,1,2])assert.ok(r['Unit links'].includes((i+1)+' → '+'ABC'[xs[i]]));
    check(r['Empty stations'],[0,1,2].filter(id=>!xs.includes(id)).length);
    assert.equal((svg.match(/>Station [ABC]</g)||[]).length,3);
  });
});
test('Evaluate each proposed constraint independently, including a null comparison',()=>{
  observe(21,([a],r)=>check(r['Resulting rows'],[2,3,2][a]));
  observe(22,([a,b],r)=>check(r.Accepted,yn(['AB','AC'][b].includes('ABC'[a]))));
  observe(23,([a,b],r)=>{
    check(r.Comparison,['True','False','Unknown'][a]);
    check(r.Accepted,yn([[true,false,true],[true,false,false]][b][a]));
  });
  observe(24,([a,b],r,svg)=>{
    const [id,station,v]=r.Input.split(', ');
    const flags=[['3','5'].includes(id),!['AB','AC'][b].includes(station),Number(v)<=0];
    check(r.Violations,flags.filter(Boolean).length);
    ['Free ID','Parent exists','Positive'].forEach((name,i)=>check(r[name],yn(!flags[i])));
    assert.equal(new Set(Array.from(svg.matchAll(/<text x="494" y="(\d+)"/g),x=>x[1])).size,3);
  });
});
test('Repeated facts, partial renames and one match per key reconstruct the right view',()=>{
  observe(31,([a,b],r)=>check(r['Fits rule'],yn(a===b)));
  observe(32,([a,b],r)=>{
    check(r['Stale displays'],[[4,3,0],[4,0,0]][b][a]);
    check(r['Rows written'],[[0,1,4],[0,1,1]][b][a]);
  });
  observe(33,([a,b],r)=>{
    const links=['Sky',b?'Sky':'Ray',['Sky','Ray','Fog'][a]];
    check(r['Joined labels'],links.join(', '));
    check(r['Joined rows'],links.length);
    check(r['Absent sites'],['Sky','Ray','Fog'].filter(s=>!links.includes(s)).length);
  });
  observe(34,([a,b],r)=>{
    const canonical=b?'Nova':'Sky';
    check(r['Labels shown'],['Sky, Nova, Ray',canonical+', Ray',canonical+', '+canonical+', Ray'][a]);
    check(r['Unit links'],'1 → A, 2 → A, 3 → B');
    check(r['Corrections needed'],1);
  });
});
test('Cold pages, an already warm page and a workload whose winner changes with maintenance',()=>{
  observe(41,([a,b],r)=>{
    const k=[[2,3,4],[2,2,3]][b][a];
    check(r['Occupied pages'],k);
    check(r['Free slots on occupied pages'],k*(3+b)-[6,7,10][a]);
  });
  observe(42,([a,b],r)=>check(r['Total reads'],b?2:[1,4,1][a]));
  observe(43,([a,b],r)=>check(r['New fetches'],[[1,4,2],[0,3,2]][b][a]));
  observe(44,([a,b],r)=>{
    const [site,time]=[[[28,52],[52,28],[42,46]],[[52,68],[76,44],[66,62]]][b][a];
    check(r['Site index touches'],site);
    check(r['Time index touches'],time);
    check(r['Fewer touches'],site<time?'Site':'Time');
  });
});
test('Aborts are invisible, two balanced commits can produce 12 or 8, one snapshot gives 10',()=>{
  observe(51,([a,b],r)=>{
    check(r['Reader A, B'],a===2?['4, 6','3, 7'][b]:'6, 4');
    check(r['Visible total'],10);
  });
  observe(52,([a,b],r)=>{
    check(r['First read'],[4,6,6][a]);
    check(r['Second read'],[[4,4,6],[4,6,6]][b][a]);
  });
  observe(53,([a,b],r)=>{
    check(r.Accept,yn(a===0&&b===0));
    check(r.Nonnegative,yn(a!==2));
    check(r.Total,[[10,7,5],[15,12,10]][b][a]);
  });
  observe(54,([a,b],r)=>{
    check(r['Stored A, B'],['6, 4','3, 7','4, 6','4, 6'][a]);
    check(r['Stored total'],10);
    check(r['First observation'],[6,4,6][b]);
    check(r['Second observation'],a===3?[6,4,4][b]:'Pending');
    check(r['Reported sum'],a===3?[12,8,10][b]:'Pending');
  });
});
test('An older recovery point, display reversal, broken links, a swapped pair and a substituted ID',()=>{
  observe(61,([a,b],r)=>{
    check(r['Length in cm'],[[200,200,2],[800,800,8]][b][a]);
    check(r['Length preserved'],yn(a!==2));
  });
  observe(62,([a,b],r)=>{
    check(r['Restored rows'],[4,6,b?9:7][a]);
    check(r['Newer rows absent'],[[3,1,0],[5,3,0]][b][a]);
  });
  observe(63,([a],r)=>{
    check(r.Exact,yn(a===0));
    check(r['Broken links'],Number(a===2));
    check(r['Equal counts'],'Yes');
  });
  observe(64,([a,b],r)=>{
    check(r['Original in m'],'R A 3 · S B 5 · T A 8');
    check(r['Current total in m'],16);
    check(r['Original IDs changed or absent'],a===3?[0,2,1][b]:'Pending');
    check(r['Extra IDs'],a===3?Number(b===2):'Pending');
    check(r['Exact round trip'],a===3?yn(!b):'Pending');
  });
});
