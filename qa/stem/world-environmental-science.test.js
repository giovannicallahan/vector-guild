'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/environmental-science.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U11-P04-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U11-P04-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[-6,/Water held/],12:[16,/Yes, if total/],13:[12,/An increase in storage raises/],14:[-2,/At least one term/],
  21:[6,/soil can accept/],22:[11,/remain above the water table/],23:[14,/Different surfaces/],24:[10,/timing and routing/],
  31:[20,/same amount leaves/],32:[8,/larger water volume/],33:[4,/Flood storage/],34:[4,/Carbon moved/],
  41:[1,/Stored energy increases/],42:[6,/Downward atmospheric/],43:[-3,/Only that this/],44:[4,/makes differences/],
  51:[12,/service provided/],52:[4,/Groups can have/],53:[4,/Participation by/],54:[8,/cannot determine each/],
  61:[5,/Testing how a conclusion/],62:[38,/change in how strongly/],63:[/Keep observing/,/decision rule explicit/],64:[3,/stays the same/]
};
const why=k=>guided[k].at(-1);
const ranking=([s,a,t,b,l])=>[2*s+a,2*t+b,...(l===s/2?[2*(s-l)+a]:[]),2*(s-l)+a>2*t+b?/Yes, A leads/:/No, B overtakes/,why(64)];
const transfer={
  11:([a,b])=>[b-a,why(11)],12:([v,a,b,t])=>[(a-b)*t,why(12)],13:([x,v])=>[x/2+v,why(13)],14:([v,a,b,o])=>[v+a-b,o-v-a+b,/Water leaving/,why(14)],
  21:([r,h])=>[r-h,why(21)],22:([h])=>[h/4,why(22)],23:([p,s])=>[4*p+2*s,why(23)],24:([r,x,a,y,b])=>[r-x-a,r-y-b,why(24)],
  31:([v,s,t])=>[s+t,v+s,why(31)],32:([v,c])=>[v*c,why(32)],33:([s,a,t,b])=>[s-t,/^B$/,why(33)],34:([l,v,x,h])=>[x-h,l-x+h,why(34)],
  41:([i,r,o])=>[i-r-o,why(41)],42:([x,a])=>[a/2,x-a/2,why(42)],43:([x,y,z])=>[z-x,why(43)],44:([a,b])=>[(b-a)/3,/block mean rose/,why(44)],
  51:([a,b,x,y])=>[a+b,x+y,/^B$/,why(51)],52:([a,b])=>[(3*a+b)/4,why(52)],53:([o,a,b])=>[(a+b)/2,b-o,why(53)],54:([a,b])=>[(3*a+b)/4,b-a,/^X$/,why(54)],
  61:([a,b,t])=>[a-b,/^Yes$/,why(61)],62:([x,y,z])=>[x+y+z,why(62)],63:([t,a,b])=>[t-a,/^Yes$/,why(63)],64:ranking
};
const advanced={
  11:([a,b,c])=>[b-a,c-b,why(11)],12:([v,a,b,t])=>[(a-b)*t,v+(a-b)*t,why(12)],13:([x,v])=>[x/2+v,x/4+1.5*v,why(13)],14:([v,a,b,o,e])=>[v+a-b,o-v-a+b,o-v-a+b+e,/Water leaving/,why(14)],
  21:([r,h,z])=>[r-h,r-h-z,why(21)],22:([h,s,k])=>[h/4,s+h/4-k,why(22)],23:([p,s])=>[4*p+2*s,4*(p-2)+2*(s+2),why(23)],24:([r,x,a,y,b])=>[r-x-a,r-y-b,y+b-x-a,why(24)],
  31:([v,s,t,d])=>[s+t,v+s,v+s-d,why(31)],32:([v,c])=>[v*c,v*c*2,why(32)],33:([s,a,t,b])=>[s-t,t+b-s-a,/^B$/,why(33)],34:([l,v,x,h,t])=>[x-h,l-x+h,l+t,why(34)],
  41:([i,r,o,x])=>[i-r-o,i-r-o-x,why(41)],42:([x,a])=>[a/2,x-a/2,a/2,why(42)],43:([x,y,z])=>[z-x,z-y,why(43)],44:([a,b])=>[a/3,b/3,(b-a)/3,/block mean rose/,why(44)],
  51:([a,b,x,y,z,k])=>[a+b,x+y,x+y+k,/^A$/,why(51)],52:([a,b])=>[(3*a+b)/4,3*(b-a)/4,why(52)],53:([o,a,b,c])=>[(a+b)/2,b-o,(a+b)/2-c,why(53)],54:([a,b,v,d])=>[(3*a+b)/4,b-a,(3*a+b-d)/4,/^X$/,why(54)],
  61:([a,b,t])=>[a-b,t-b,/^No$/,why(61)],62:([x,y,z])=>[x+y+z,3*x+y+z,why(62)],63:([t,a,b])=>[t-a,t-b,/^No$/,why(63)],64:ranking
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Environmental Science curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Environmental Science');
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

test('Storage, rates, feedback release and residuals',()=>{
  observe(11,([a,b],r)=>check(r.Change,2+4*(b-a)));
  observe(12,([a,b],r)=>{check(r['End storage'],[[8,10,12],[4,10,16]][b][a]);check(r['Total out'],4*(1+2*b));});
  observe(13,([a,b],r)=>{check(r['After two'],[[4,8,16],[7,8,10]][b][a]);check(r['After one'],[[4,8,16],[6,8,12]][b][a]);});
  observe(14,([a,b],r)=>check(r.Residual,2*a+2*b-4));
});
test('Storm balances and aquifer exchanges',()=>{
  observe(21,([a,b],r)=>{check(r.Runoff,[[0,2,6],[0,0,2]][b][a]);assert.equal(+r.Runoff+Number(r.Infiltration),+r.Rain);});
  observe(22,([a,b],r)=>{check(r.Groundwater,7+(1+a)*(1+b));assert.equal(+r.Recharge+Number(r['Soil retention']),+r['Entered soil']);});
  observe(23,([a,b],r)=>check(r['Total runoff'],(10+4*a)*(1+b)));
  observe(24,([a,b],r)=>{
    check(r.Runoff,[[10,14,18],[6,10,14]][b][a]);
    assert.equal(+r.Runoff+Number(r.Infiltrated)+Number(r['Surface storage']),20);
  });
});
test('Nested carbon boundaries, wetland indicators and river load markers',()=>{
  observe(31,([a,b],r)=>check(r.Combined,20+4*b));
  observe(32,([a,b],r,svg)=>{
    const n=(1+b)*(2+2*a);check(r['Mass carried'],n);
    assert.equal((svg.match(/r="6" fill="#ffd27e"/g)||[]).length,n);
  });
  observe(33,([a,b],r)=>check(r['Priority score'],[[9,7,5],[2,7,10]][b][a]));
  observe(34,([a,b],r)=>{
    check(r.Air,5+2*(a-b));check(r.Total,22);assert.equal(+r.Vegetation+Number(r.Soil),+r.Land);
  });
});
test('Incoming and outgoing energy, short changes, period means and their chart positions',()=>{
  observe(41,([a,b],r)=>check(r['Net inward'],2-a-2*b));
  observe(42,([a,b],r)=>{
    check(r['Total to space'],8+4*b-2*a);assert.equal(+r['Direct to space']+Number(r['Layer up']),+r['Total to space']);
    assert.equal(+r['Layer down']+Number(r['Layer up']),+r['Layer absorption']);
  });
  observe(43,([a,b],r)=>check(r.Change,[[-3,3,-3],[5,-3,0]][b][a]));
  observe(44,([a,b],r,svg)=>{
    const pair=[[[8,4],[2,2],[1,2]],[[2,6],[0,3],[5,1]]][b][a];
    check(r.Earlier,pair[0]);check(r.Later,pair[1]);check(r.Change,pair[1]-pair[0]);
    if(b){
      const lines=Array.from(svg.matchAll(/<path d="M[\d.]+ ([\d.]+)L[\d.]+ \1" stroke="#ffd27e" stroke-width="4"/g),m=>+m[1]);
      assert.deepEqual(lines,pair.map(y=>218-11*y));
    }
  });
});
test('Boundary reversal, weighted means and subgroup gaps',()=>{
  observe(51,([a,b],r)=>{
    check(r['Lower burden'],a?'B':'A');check(r['A burden'],[3,12,13][a]*(1+b));check(r['B burden'],[7,9,11][a]*(1+b));
  });
  observe(52,([a,b],r)=>check(r['Regional mean'],[[5,4,3],[8,6,4]][b][a]));
  observe(53,([a,b],r)=>{check(r['Regional mean'],b?[6,6,5][a]:8);check(r['Change for B'],b?[4,-2,3][a]:0);});
  observe(54,([a,b],r)=>{
    check(r['Regional mean'],4);
    if(b)check(r.Gap,[0,8,4][a]);else assert.equal(r['A index'],undefined);
  });
});
test('All 18 selected-plan, priority and stress combinations plus a missing report',()=>{
  const expected=[
    [[38,35,27],[20,21,19],[26,42,49]],
    [[23,29,24],[15,19,18],[21,40,48]]
  ];
  const names=['Marsh','Mosaic','Path'];
  observe(61,([a,b],r)=>{check(r.Storage,[[9,7,4],[4,5,3]][b][a]);check(r['Storage met'],a===1||(!b&&!a)?'Yes':'No');});
  observe(62,([a,b],r)=>check(r.Total,expected[0][b][a]));
  observe(63,([a,b],r)=>check(r.Decision,[['Observe','Observe','Check data'],['Review','Observe','Check data']][b][a]));
  let combinations=0;
  observe(64,([a,b,c],r)=>{
    const x=expected[c][b],leader=x.indexOf(Math.max(...x));
    assert.deepEqual(names.map(k=>+r[k]),x);
    check(r.Leader,names[leader]);check(r['Gap to lead'],x[leader]-x[a]);combinations++;
  });
  assert.equal(combinations,18);
});
