'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/aerospace-engineering.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U10-P04-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U10-P04-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[-2,/Velocity stays/],12:[15,/Orientation and/],13:[4,/air itself moves/],14:[8,/Check zero vertical/],
  21:[4,/net force depends/],22:[14,/Flow separation/],23:[16,/density, area and drag/],24:[8,/Drag can rise/],
  31:[4,/rate alone does/],32:[8,/moving air mass/],33:[4,/density is another/],34:[6,/distance also depends/],
  41:[-8,/perpendicular distance/],42:[2,/nearby responses/],43:[1,/Successive absolute peaks/],44:[/earlier sample exceeds/,/met this criterion/],
  51:[110,/appears above the same/],52:[2,/All required conditions/],53:[-4,/stored energy and other/],54:[3,/cloud feature may/],
  61:[2,/Values can be misread/],62:[-2,/Both independent/],63:[/^Incomplete$/,/checked outputs/],64:[5,/Verify each resource/]
};
const why=k=>guided[k].at(-1);
const pair=([k,a,b,c,d],s)=>{const x=Math.max(Math.abs(a),Math.abs(b)),y=Math.max(Math.abs(c),Math.abs(d));assert.notEqual(x<=k,y<=k);return [x,...(s.includes('B ends at '+k+' and')?[y]:[]),x<=k?/^A$/:/^B$/,why(44)];};
const mode=([e,p,q,v])=>[e/p,e/q,...(v===3?[e/q*v]:[]),e/p===e*v/q?/^Tied$/:/^Mode B$/,why(34)];
const transfer={
  11:([l,w])=>[l-w,why(11)],12:([u,v])=>[u-v,why(12)],13:([a,b])=>[a+b,why(13)],14:([w,d])=>[w,d,/Yes, under/,why(14)],
  21:([s,l,u])=>[s*(l-u),why(21)],22:([a,b,c])=>[Math.max(a,b,c)-c,why(22)],23:([d,m])=>[d*m*m,why(23)],24:([l,d,L,D])=>[L-l,L/D,l/d>L/D?/^A$/:/^B$/,why(24)],
  31:([e,p,t])=>[p*t,why(31)],32:([k,h])=>[k*h,why(32)],33:([u])=>[u/2,why(33)],34:mode,
  41:([f,l])=>[f*l,why(41)],42:([m,f,l])=>[f*l,m-f*l,why(42)],43:([u])=>[u/4,why(43)],44:pair,
  51:([a,b])=>[b-a,why(51)],52:([a,b,c])=>[Math.min(a,c)-b,why(52)],53:([a,b,c])=>[a+b-c,why(53)],54:([v,l,s,t,k])=>[Math.min(v,l,t)-s,/^Yes$/,why(54)],
  61:([a,b])=>[b-a,/Yes, capacity/,why(61)],62:([a,b,c,d])=>[a-b,c-d,why(62)],63:([n,k])=>[n-k,k,/^Incomplete$/,why(63)],64:([a,b,l,x,y])=>[a+b,Math.max(x,y),/Yes, all requirements/,why(64)]
};
const advanced={
  11:([l,w,t,d])=>[l-w,t-d,why(11)],12:([u,v,d])=>[u-v,(u+d)-(v+d),why(12)],13:([a,b,c])=>[a+b,a+c,why(13)],14:([w,d])=>[w,d,/rotation begins/,why(14)],
  21:([s,l,u,d])=>[s*(l-u),s*(l-u)-d,why(21)],22:([a,b,c,k])=>[Math.max(a,b,c)-c,(Math.max(a,b,c)-c)*k,why(22)],23:([d,m])=>[d*m*m,d*m*m/2,why(23)],24:([l,d,L,D,c])=>[L-l,L/D,c*(L-l),l/d>L/D?/^A$/:/^B$/,why(24)],
  31:([e,p,t,k])=>[p*t,e-p*t-k,why(31)],32:([k,h,d])=>[k*h,k*h-d,why(32)],33:([u,m])=>[u/2,u*m*m/2,why(33)],34:mode,
  41:([f,l,g])=>[f*l,f*l-g,why(41)],42:([m,f,l])=>[f*l,m/f,why(42)],43:([u])=>[u/4,-u/8,why(43)],44:pair,
  51:([a,b,c])=>[b-a,b+c-a,why(51)],52:([a,b,c])=>[Math.min(a,c)-b,Math.min(a,c)-b-2,why(52)],53:([a,b,c])=>[a+b-c,b-c,why(53)],54:([v,l,s,t,k])=>[Math.min(v,l,t)-s,k-(Math.min(v,l,t)-s),/^No$/,why(54)],
  61:([a,b])=>[b-a,2*(b-a),/No, units/,why(61)],62:([a,b,c,d,e])=>[a-b,c-d,c-d+e,why(62)],63:([n,k])=>[n-k,k,/^Fail$/,why(63)],64:([a,b,l,x,y,z])=>[a+b,Math.max(x,y),z-x-y,/timing requirement fails/,why(64)]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Aerospace Engineering curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Aerospace Engineering');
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

test('Signed forces, attitude, air frame and angular balance',()=>{
  observe(11,([a,b],r)=>{check(r['Net up'],2*a-2);check(r['Net right'],2*b);});
  observe(12,([a,b],r)=>check(r['Separation (°)'],[[-5,0,10],[0,5,15]][b][a]));
  observe(13,([a,b],r)=>check(r['Over ground'],2+2*a+2*b));
  observe(14,([a,b],r)=>check(r['Steady level'],a===1&&!b?'Yes':'No'));
});
test('Every pressure arrow length, tunnel force, stall and ratio comparison',()=>{
  observe(21,([a,b],r,svg)=>{
    const lens=Array.from(svg.matchAll(/<path d="M(\d+\.?\d*) (\d+)L\1 (\d+)" stroke="#(?:ffd27e|75f5e6)" stroke-width="4"/g),m=>Number(m[2])-Number(m[3]));
    assert.equal(lens.length,6*(b+1));
    for(let j=0;j<lens.length;j+=2){assert.equal(lens[j],-48);assert.equal(lens[j+1],24*(1+a));}
    assert.equal(lens.reduce((u,v)=>u+v,0)/36,Number(r['Net upward']));
  });
  const L=[0,16,32,40,26],D=[2.4,3.2,4,8,13],q=[0,5,8,5,2];
  observe(22,([a,b],r)=>{check(r.Lift,L[a]*(b?4:1));check(r['Angle (°)'],4*a);});
  observe(23,([a,b],r)=>check(r.Drag,D[a]*(b?4:1)));
  observe(24,([a,b],r)=>{
    check(r['Lift per drag'],q[a]);check(r.Lift,L[a]*(b?4:1));check(r.Drag,D[a]*(b?4:1));
  });
  assert.equal(L.indexOf(Math.max(...L))*4,12);assert.equal(q.indexOf(Math.max(...q))*4,8);assert.ok(L[4]<L[3]);
});
test('Finite energy, glide, density and performance comparisons',()=>{
  observe(31,([a,b],r)=>{
    assert.equal(+r.Spent+Number(r.Reserved)+Number(r['Still usable']),16);
    check(r.Spent,(a+1)*(2+2*b));
  });
  observe(32,([a,b],r)=>check(r['Horizontal travel'],[[4,8,12],[8,16,24]][b][a]));
  observe(33,([a,b],r)=>check(r.Lift,[[8,6,4],[32,24,16]][b][a]));
  observe(34,([a,b],r)=>{check(r.Duration,[12,6,3][a]/(b+1));check(r.Distance,[12,18,12][a]/(b+1));});
});
test('Trim, signed turning moments and actual plotted extrema',()=>{
  observe(41,([a,b],r)=>check(r.Moment,[[4,0,-4],[8,0,-8]][b][a]));
  observe(42,([a,b],r)=>{check(r['Net moment'],2*(a-b));check(r.Trim,a===b?'Yes':'No');});
  const verify=(svg,ys)=>{
    const samples=svg.match(/<path d="M([^"]+)" stroke="#75f5e6" stroke-width="4"/)[1].split(' L').map(pt=>(178-Number(pt.split(' ')[1]))/13);
    assert.equal(samples.length,151);
    for(let j=0;j<4;j++){
      const k=50*j;
      assert.ok(Math.abs(ys[j]-samples[k])<.00005);
      if(j<3)for(let m=k+1;m<=k+50;m++)assert.ok((samples[m]-samples[m-1])*Math.sign(ys[j])<=0);
    }
  };
  observe(43,([a,b],r,svg)=>verify(svg,[0,1,2,3].map(j=>(b+1)*2*[-.5,-1,-1.25][a]**j)));
  observe(44,([a,b],r,svg)=>{
    verify(svg,[[4,-2,1,-.5],[4,-4,4,-4],[4,-5,6.25,-7.8125]][a]);
    check(r.Pass,a===0&&b===0?'Yes':'No');
  });
});
test('Meridian readings, enumerated common time slots and heat ledger',()=>{
  const count=f=>Array.from({length:12},(_,i)=>i+.5).filter(f).length;
  observe(51,([a,b],r)=>check(r['Point latitude (°)'],b?55*(a-1):0));
  observe(52,([a,b],r)=>check(r.Overlap,count(t=>t>2&&t<6+3*b&&t>1+3*a&&t<5+3*a)));
  observe(53,([a,b],r)=>check(r['Net energy'],[[-12,-4,4],[-8,0,8]][b][a]));
  observe(54,([a,b],r)=>{
    const n=count(t=>t>1&&t<10&&t>3&&t<9&&t>2+3*a&&t<6+3*a);
    check(r.Common,n);check(r.Fits,n>=2+2*b?'Yes':'No');
  });
});
test('Both interface constraints, signed budget margins, incomplete records and shared slots',()=>{
  observe(61,([a,b],r)=>check(r.Usable,a!==2&&!b?'Yes':'No'));
  observe(62,([a,b],r)=>{check(r['Mass margin'],2-2*a);check(r['Power margin'],2-4*b);check(r['Both met'],a!==2&&!b?'Yes':'No');});
  observe(63,([a,b],r)=>check(r.Decision,[['Pass','Fail','Incomplete'],['Fail','Fail','Incomplete']][b][a]));
  observe(64,([a,b],r)=>{
    check(r.Mass,[3,4,7][a]);check(r['Peak power'],[5,4,b?5:9][a]);check(r['All met'],a===2&&b?'Yes':'No');
  });
});
