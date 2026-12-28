'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/stellar-evolution.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U09-P02-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U09-P02-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[4,/Both luminosity/],12:[3,/The source luminosity/],13:[2,/Dust can remove/],14:[48,/Distance-corrected/],
  21:[30,/It measures fractional/],22:[/Cold gas can lack/],23:[2,/number of bound/],24:[10,/single line can/],
  31:[3,/Mass inside/],32:[-2,/Higher pressure/],33:[-2,/replenishes energy/],34:[0,/sustained energy/],
  41:[4,/Contraction can turn/],42:[4,/energy use can/],43:[4,/large enough emitting/],44:[2300,/surface temperature and intrinsic/],
  51:[1,/Electron degeneracy/],52:[4,/beam may miss/],53:[8,/event horizon prevents/],54:[/^Neutron star$/,/Mass loss/],
  61:[2,/Different chemical/],62:[3,/Shorter-lived/],63:[3,/Two stars may/],64:[4,/Several ages/]
};
const why=k=>guided[k].at(-1);
const match=([a,b,h])=>[a+h,b+h,a<b?/^A$/:/^B$/,why(24)];
const track=([a,L,b,M])=>[Math.abs(a-b),...(b>a?[M/L]:[]),b>a?/Up and left/:/Up and right/,why(44)];
const outcome=([a,b],s)=>[a-b,/Earth-sized/.test(s)?/^White dwarf$/:/City-sized/.test(s)?/^Neutron star$/:/^Black hole$/,...(/different source/.test(s)?[/endpoint is uncertain/]:[]),why(54)];
const transfer={
  11:([L,d])=>[L/(d*d),why(11)],12:([L,F])=>[Math.sqrt(L/F),Math.sqrt(L/F),why(12)],13:([b,r])=>[b/r,why(13)],14:([a,b,d])=>[a*d*d,b*d*d,/^A$/,why(14)],
  21:([x,c])=>[c-x,100*(1-x/c),why(21)],22:([n,h])=>[h,100*h/n,why(22)],23:([n,e])=>[8-e,n*(8-e),why(23)],24:match,
  31:([m,r])=>[m/r/r,why(31)],32:([a,b,g])=>[a-b,a-b-g,why(32)],33:([a,b])=>[a-b,why(33)],34:([p,g,L,R])=>[p-g,L-R,/Mechanical balance with/,why(34)],
  41:([m,r])=>[m/r,why(41)],42:([e,l])=>[e/l,why(42)],43:([r])=>[(r/4)**2,why(43)],44:track,
  51:([v])=>[v/16,why(51)],52:([n,t])=>[t/n,n,why(52)],53:([r,v])=>[r*v,why(53)],54:outcome,
  61:([m,h,a])=>[m-h-a,why(61)],62:([m,a,b])=>[m-b,/^The second$/,why(62)],63:([a,b])=>[a+b,why(63)],64:([a,b])=>[a,b,why(64)]
};
const advanced={
  11:([L,d])=>[L/(d*d),L/(4*d*d),why(11)],12:([L,F])=>[Math.sqrt(L/F),Math.sqrt(L/F)/2,why(12)],13:([b,r])=>[b/(2*r),why(13)],14:([a,b,d])=>[a*d*d,2*b*d*d,/^B$/,why(14)],
  21:([x,c])=>[2*(c-x),100*(1-x/c),why(21)],22:([n,h,k])=>[k,100*k/n,why(22)],23:([n,e])=>[9-e,n*(9-e),why(23)],24:match,
  31:([m,r])=>[m/r/r,m/r/r,why(31)],32:transfer[32],33:([a,b,h])=>[a-b,2*(a+h-b),why(33)],34:([p,g,L,R])=>[p-g,L-R,/Outward acceleration and/,why(34)],
  41:([m,r,s])=>[m/r,m/s,why(41)],42:([e,l])=>[e/l,2*e/(8*l),why(42)],43:([r,L])=>[(r/4)**2,L*r*r/16,why(43)],44:track,
  51:([v,h])=>[v/16,v*h/16,why(51)],52:([n,t])=>[t/n,n*2,why(52)],53:([r,v])=>[r*v,v/2,why(53)],54:outcome,
  61:([m,h,a])=>[m-h-a,100*(m-h-a)/m,why(61)],62:([m,a,b])=>[m-b,m-a,/^The second$/,why(62)],63:([a,b,m,h,t])=>[a+b,m-h,t+h,why(63)],64:([a,b])=>[a*2,b*2,2*(b-a),why(64)]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Stellar Evolution curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Stellar Evolution');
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

test('Flux, transmission, detector ratios and recovering intrinsic brightness',()=>{
  observe(11,([a,b],r)=>check(r.Flux,[9,18][b]/(a+1)**2));
  observe(12,([a,b],r)=>{
    check(r.Flux,[36,9][b]/(1+a)**2);
    check(r['Inferred distance'],(1+a)*(1+b));
  });
  observe(13,([a,b],r)=>check(r.Ratio,[.5,1,2][a]/(1+b)));
  observe(14,([a,b],r)=>{
    const l=[[4,36,100],[8,72,200]][b][a];
    check(r['B luminosity'],l);check(r['Higher output'],l<32?'A':'B');
  });
});
test('Depth readings, charged states and all nine template distances',()=>{
  observe(21,([a,b],r)=>check(r['At line'],(1+b)*[80,60,40][a]));
  observe(22,([a,b],r)=>check(r['Selected depth'],[[16,73,16],[14,25,63]][b][a]+'%'));
  observe(23,([a,b],r)=>{check(r.Bound,3+b-a);check(r['Net charge'],a);});
  observe(24,([a,b],r)=>{
    const d=[[15,62,17],[70,18,23],[18,8,60]][a],ref=[[16,66,14],[73,16,25],[16,6,63]][b];
    check(r.Gap,d.map((x,j)=>Math.abs(x-ref[j])).reduce((v,x)=>v+x));
  });
});
test('Opposing acceleration terms and independent energy ledger',()=>{
  observe(31,([a,b],r)=>check(r['Inward acceleration'],[[4,8,12],[1,2,3]][b][a]));
  observe(32,([a,b],r)=>check(r['Net outward'],[[-4,0,4],[-6,-2,2]][b][a]));
  observe(33,([a,b],r)=>check(r['Energy change'],2*(a-b-1)));
  observe(34,([a,b],r)=>{check(r['Net outward force'],3*(a-1));check(r['Energy change'],b?0:-3);});
});
test('Contraction, duration, surface area and H–R axis direction',()=>{
  observe(41,([a,b],r)=>check(r['Heating index'],2**(a+b)));
  observe(42,([a,b],r)=>check(r.Duration,[[16,4,1],[12,3,.75]][b][a]));
  observe(43,([a,b],r)=>check(r['Luminosity ratio'],[[1,16,64],[.0625,1,4]][b][a]));
  const x=[0,0],y=[300,300];
  observe(44,([a,b],r,svg)=>{
    const t=Number(r['Effective temperature (K)']),l=Number(r['Solar luminosity units']);
    const point=svg.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="12" fill="none" stroke="#ffd27e"/);
    assert.ok(point&&+point[1]>x[b]&&+point[2]<y[b]);
    x[b]=+point[1];y[b]=+point[2];
    assert.ok(Math.abs(t-(12000-(x[b]-63)/.032))<.02);
    assert.ok(Math.abs(l/10**((240-y[b])/32)-1)<.00005);
  });
});
test('Cooling flux, pulse geometry, orbital dynamics and confidence',()=>{
  observe(51,([a,b],r)=>check(r.Power,[16,1,1/16][a]*(1+b)));
  observe(52,([a,b],r)=>{check(r.Turns,2**(a+1));check(r.Pulses,b?0:2**(a+1));});
  observe(53,([a,b],r)=>check(r['Central mass'],2**(a+b+1)));
  observe(54,([a,b],r)=>check(r['Best fit'],b?['White dwarf','Neutron star','Black hole'][a]:'Uncertain'));
});
test('Mass fraction, every overlaid cluster marker, transfer budget and age brackets',()=>{
  observe(61,([a,b],r)=>{
    assert.equal(+r.Hydrogen+Number(r.Helium)+Number(r['Heavy elements']),100);
    check(r.Z,(a+1)/100);
  });
  const compare=(r,svg,m,n)=>{
    check(r.Rings,m);check(r.Squares,n);
    check(r['Highest trial mass'],[0,.7,1,1.25,1.5,2,3][n]);
    assert.equal((svg.match(/r="10" fill="none" stroke="#ffd27e"/g)||[]).length,m);
    assert.equal((svg.match(/width="8" height="8" rx="1" fill="#75f5e6"/g)||[]).length,n);
  };
  observe(62,([a,b],r,svg)=>compare(r,svg,4-b,5-a));
  observe(63,([a,b],r)=>{
    check(r['Donor mass'],4-a);check(r['Other mass'],1+a);check(r['Total mass'],5);
    check(r['Observed light'],b?'One source of 5':'Separate 3 and 2');
  });
  observe(64,([a,b],r,svg)=>{
    compare(r,svg,3,[[5,4,3,2],[5,4,4,3]][b][a]);
    const t=Number(r['Age (Gyr)']);
    check(r['Bins match'],(b?t>=6&&t<9:t>=4&&t<6)?'Yes':'No');
  });
});
