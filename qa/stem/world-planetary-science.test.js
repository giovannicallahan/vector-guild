'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/planetary-science.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U09-P01-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U09-P01-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[90,/distant fixed/],12:[75,/Tilt changes/],13:[50,/different portions/],14:[/^First quarter$/,/increasing or decreasing/,/different portions/],
  21:[3,/center of the attracting/],22:[8,/semimajor axis/],23:[9,/long-term phase/],24:[24,/same dominant mass/],
  31:[/Ice becomes possible/,/can persist/],32:[11,/escape or fragment/],33:[9,/Enough internal/],34:[18,/planet can migrate/],
  41:[4,/Impact exposure/],42:[/rim had to exist/],43:[/younger than the affected/],44:[/^Impact$/,/relative order alone/],
  51:[75,/intercepting disk/],52:[80,/returns infrared/],53:[3,/range of speeds/],54:[2,/earlier imbalances/],
  61:[4,/No detectable/],62:[3,/projected motion/],63:[4,/survey can favor/],64:[1,/possible interiors/,/projected motion/]
};
const day=([period,t])=>[Math.floor(t/period),360*(t%period)/period,t%period,/distant fixed/];
const noon=([phi,d])=>[90-Math.abs(phi-d),Math.abs(phi-d),/Tilt changes/];
const counts=([m,n,h])=>[m*h,n*h,/long-term phase/];
const ratio=([a,p])=>[Math.sqrt(p*p*a**3),Math.sqrt(a**3),/same dominant mass/];
const disk=([r,d,x])=>[r-d,x-r+d,x>=r-d?/^Yes$/:/^No$/,/can persist/];
const gas=([m,h,t],s)=>{
  const gain=s.includes('before dispersal.')&&m>=t?h:0;
  return [m+gain,gain,/planet can migrate/];
};
const albedo=([s,f])=>[s*f/400,s*(100-f)/400,/intercepting disk/];
const layer=([e,s])=>{
  const r=e*s/(200-e);
  return [s+r,r,/returns infrared/];
};
const escape=([m,r,v])=>[Math.sqrt(m/r),v*v*r>=m?/^Yes$/:/^No$/,/range of speeds/];
const heat=([x,y,c])=>[x+y,(x+y)/c,/earlier imbalances/];
const planetSize=([p,r,b])=>{
  const k=Math.sqrt(r*r*p/100);
  return [k,b<r+k?/^Yes$/:/^No$/,/No detectable/];
};
const transfer={
  11:day,12:noon,
  13:([n])=>[n/4,50,/different portions/],
  14:([n])=>[n/4,/larger bright fraction/,/increasing or decreasing/],
  21:([m,r])=>[m/r/r,/center of the attracting/],
  22:([a])=>[Math.sqrt(a**3),/semimajor axis/],
  23:counts,24:ratio,
  31:disk,
  32:([n,h])=>[n+h/2,h/2,/escape or fragment/],
  33:([n,h])=>[h,n-h,/Enough internal/],
  34:gas,
  41:([a,b,c])=>[(b+c)/a,/Impact exposure/],
  42:([n,h])=>[n,h,/rim had to exist/],
  43:([n,h])=>[n-h,/younger than the affected/],
  44:([n,h])=>[h,n+h,/^Channel$/,/relative order alone/],
  51:albedo,52:layer,53:escape,54:heat,61:planetSize,
  62:([a,b])=>[(a-b)/2,(a-b)/2,/projected motion/],
  63:([n,h])=>[n-h-2,h+2,/survey can favor/],
  64:([r,m,u])=>[m/r**3,u/r**3,/possible interiors/,/projected motion/]
};
const advanced={
  ...transfer,
  13:([n])=>[n/2,100,/different portions/],
  14:([n])=>[n*3/4,/smaller bright fraction/,/increasing or decreasing/],
  21:([m,r])=>[m/r/r,m/(2*r)**2,/center of the attracting/],
  22:([a,b])=>[Math.sqrt(((a+b)/2)**3),/semimajor axis/],
  32:([n,h])=>[n+h/4,3*h/4,/escape or fragment/],
  33:([n,h])=>[h/2,n-h/2,/Enough internal/],
  41:([a,b])=>[b/a,/Impact exposure/],
  42:([n,h])=>[n+2,h,/rim had to exist/],
  43:([n,h])=>[n-h+2,/younger than the affected/],
  44:([n,h])=>[h,n+h,/^Flow$/,/relative order alone/],
  62:([a,b])=>[(a-b)/2,a-b,/projected motion/],
  63:([n,h])=>[n-h-3,h+3,/survey can favor/],
  64:([r,t,m,u])=>[m/t**3,u/r**3,/possible interiors/,/projected motion/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Planetary Science curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Planetary Science');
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
test('Sidereal angles, zenith distance and opposite equal-brightness arcs',()=>{
  observe(11,([a,b],r)=>check(r.Angle,[[90,180,270],[45,90,135]][b][a]+'°'));
  observe(12,([a,b],r)=>check(r['Noon altitude'],[[75,55,35],[35,55,75]][b][a]+'°'));
  observe(13,([a,b],r)=>{
    check(r['Bright disk'],[0,50,100][a]+'%');
    if(a===1)check(r.Phase,b?'Last quarter':'First quarter');
  });
  observe(14,([a,b],r)=>{
    check(r['Fraction bright'],[15,50,85][a]+'%');
    check(r['Bright side'],b?'Left':'Right');
  });
});
test('Acceleration, invariant period under eccentricity and common mass cancellation',()=>{
  observe(21,([a,b],r)=>check(r.Field,[[9,2.25,1],[18,4.5,2]][b][a]));
  observe(22,([a],r)=>{
    check(r.Period,[1,8,27][a]);
    assert.equal((+r.Nearest + +r.Farthest)/2,+r['Semimajor axis']);
  });
  observe(23,([a,b],r)=>{
    check(r['Inner turns'],[2,3,4][a]*(1+b));
    check(r['Outer turns'],[1,2,3][a]*(1+b));
  });
  observe(24,([a,b],r)=>{
    check(r['Inner turns per outer year'],[8,27,27/8][a]);
    check(r['Outer period'],[8,27,27][a]/(b+1));
  });
});
test('Condensation area, accretion ledger, material redistribution and gas timing',()=>{
  observe(31,([a,b],r)=>check(r['Ice possible'],yn(a+b>=2)));
  observe(32,([a,b],r)=>{
    check(r.Remnant,[[10,12,14],[9,10,11]][b][a]);
    assert.equal(+r.Remnant + +r.Debris,+r.Total);
  });
  observe(33,([a,b],r)=>{
    check(r['Distinct core mass'],b?2+2*a:'None');
    assert.equal(+r.Dense + +r.Light,12);
  });
  observe(34,([a,b],r)=>check(r['Final mass'],[[3,18,21],[3,6,9]][b][a]));
});
test('Resolution bias, relative ages and all three contact histories',()=>{
  observe(41,([a,b],r)=>check(r['Per area'],[[2,4,3],[1,1,2]][b][a]));
  observe(42,([a,b],r)=>check(r.Second,a?b?'Impact':'Lava':'Pending'));
  observe(43,([a,b],r)=>check(r.Younger,a===0?'Pending':a===1?'Channel':b?'Lava':'Impact'));
  observe(44,([a,b],r)=>{
    const order=[['Impact','Lava','Channel'],['Lava','Channel','Impact'],['Channel','Impact','Lava']][b];
    check(r.Youngest,order[a]);check(r['From oldest'],order.slice(0,a+1).join(', '));
  });
});
test('Fourth-power equilibrium, two balanced radiation boundaries and changing storage',()=>{
  observe(51,([a,b],r)=>{
    const net=[100,75,50][a]*(b+1);
    check(r['Mean absorbed'],net);
    assert.ok(Math.abs(100*Number(r['Equilibrium T'])**4-net)<.4);
  });
  observe(52,([a,b],r)=>{
    check(r['Surface emission'],[60,80,120][a]*(1+b));
    assert.equal(+r['Surface emission']-Number(r['Downward IR']),+r['Absorbed sunlight']);
    check(r['Outgoing to space'],r['Absorbed sunlight']);
  });
  observe(53,([a,b],r)=>check(r.Unbound,yn(a<=b)));
  observe(54,([a,b],r)=>check(r['Final change'],[[4,4,2],[2,2,1]][b][a]));
});
// A distinct area calculation by numerical integration of horizontal chord
// intersections. No circular segment formula or runtime geometry helper.
function blocked(radius,distance){
  let area=0;
  const dy=radius/12000;
  for(let j=0;j<24000;j++){
    const y=-radius+(j+.5)*dy;
    const x1=Math.sqrt(1-y*y),x2=Math.sqrt(radius*radius-y*y);
    area+=dy*Math.max(0,Math.min(x1,distance+x2)-Math.max(-x1,distance-x2));
  }
  return 100*area/Math.PI;
}
test('Independent quadrature at five transit phases, projected velocity and density bounds',()=>{
  observe(61,([a,b],r)=>{
    const k=(a+1)/10,cosI=Math.sin([0,6,8][b]*Math.PI/180);
    check(r.Pass,['Full','Grazing','Miss'][b]);
    const light=r['Light % at −0.15, −0.075, 0, +0.075, +0.15'].split(', ').map(Number);
    for(let j=0;j<5;j++){
      const t=(j-2)*.075;
      const d=10*Math.sqrt(1-(1-cosI*cosI)*Math.cos(t)**2);
      assert.ok(Math.abs(100-light[j]-blocked(k,d))<.00051);
    }
    assert.equal(light[0],light.at(-1));assert.equal(light[1],light.at(-2));
    assert.ok(Math.abs(100-light[2]-Number(r['Depth percent']))<1e-6);
  });
  observe(62,([a,b],r)=>{
    check(r['Observed amplitude'],[2,4,6][a]/(1+b));
    assert.equal(+r.Minimum,-Number(r.Maximum));
  });
  observe(63,([a,b],r)=>{
    check(r.Detected,[[8,5,2],[4,2,1]][b][a]);
    assert.equal(+r.Detected + +r['Geometry misses'] + +r['Below floor'],10);
  });
  observe(64,([a,b],r)=>{
    const ratios=[6,10].flatMap(m=>[-1,1].map(s=>m/(a+1+s*.1*b)**3));
    assert.ok(Math.abs(+r['Density low']-Math.min(...ratios))<.00051);
    assert.ok(Math.abs(+r['Density high']-Math.max(...ratios))<.00051);
  });
});
