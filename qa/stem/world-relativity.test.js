'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/relativity.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U02-P05-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U02-P05-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[-3,/grid moved/],12:[10,/gap is overestimated/],13:[-2,/wait before sending/],14:[5,/more distant/],
  21:[3,/^One c$/],22:[5,/longer path at the same/],23:[8,/coasting clock/],24:[15,/that mixes frames/],
  31:[-3,/events are spacelike/],32:[4,/moving observer/],33:[-16,/distance is too great/],34:[16,/timelike order would reverse/],
  41:[12,/^Momentum$/],42:[.5,/Total energy in the zero-momentum frame/],43:[60,/the reciprocal/],44:[.6,/^90 MHz$/],
  51:[24,/a rocket can match/],52:[-.08,/proper acceleration of that probe/],53:[.8,/grid itself can bend/],54:[20,/supported lab/],
  61:[40,/^1\.25$/],62:[57.6,/becomes the reciprocal/],63:[.2,/weak-field expansion/],64:[.25,/miss exceeds/]
};
// Light-cone coordinates. Under a rapidity change their factors are reciprocal.
function lightPair(t,x,b){
  const d=Math.exp(-Math.atanh(b)),u=d*(t+x),v=(t-x)/d;
  return [(u+v)/2,(u-v)/2];
}
const separation=(t,x)=>(t-x)*(t+x);
const travel=(t,x)=>Math.sqrt(separation(t,x));
const shift=(f,g)=>Math.tanh(Math.log(f/g));
const typeSign=b=>b<0?/^Approach$/:/^Recession$/;
const transfer={
  11:([x,t,y])=>[x-y,/^Emission time$/],
  12:([t,d])=>[t+d,/different place/],
  13:([s,e])=>[s+(e-s)/2,/same local clock/],
  14:([d,h,t])=>[t-d,t-h,/delays differ/],
  21:([x,t,d])=>[x/t*d,/Distance and elapsed time in the same/],
  22:([x,y])=>[Math.hypot(x,y),/paths differ/],
  23:([t,x])=>[travel(t,x),/separation is timelike/],
  24:([x,t,log])=>[travel(t,x),log-travel(t,x),/too long/],
  31:([x,b])=>{
    const [t]=lightPair(0,x,b);
    return [t,t>0?/^A$/:/^B$/];
  },
  32:([t,x,b])=>[...lightPair(t,x,b),/Spacetime interval/],
  33:([t,x])=>[separation(t,x),t>x?/^Timelike$/:/^Spacelike$/],
  34:([t,x,b,u,y])=>{
    const [t2,x2]=lightPair(t,x,b);
    return [separation(t,x),separation(u,y),Math.abs(t2-u)+Math.abs(x2-y)<1e-8?/coordinates and order agree/:/reverses timelike order/];
  },
  41:([e,p])=>[travel(e,p),e-travel(e,p),/^Rest energy$/],
  42:([u,k])=>[u/k,/external energy input/],
  43:([f,b])=>[f*Math.exp(-Math.atanh(b)),typeSign(b)],
  44:([r,s,f])=>[shift(r,f),f*s/r,typeSign(shift(r,f))],
  51:([m,a])=>[m*a,/in this local comparison/],
  52:([d,k])=>[d*k,k>0?/^It opens/:/^It closes/],
  53:([x,y,k])=>[y+k*x*x,/events are relabeled/],
  54:([a,t])=>[50*a*t*t,0,/free-fall frame can hide/],
  61:([u,t])=>[Math.sqrt(t*t*(1-u)),/path includes spatial motion/],
  62:([f,l,r])=>[f*l/r,/emitted frequency/],
  63:([r,b])=>[1000*2*r/(1000*b),/preserving/],
  64:([u,l,a,b,t,k])=>{
    const actual=Math.sqrt(1-u)*t,miss=Math.abs(t-t*u/2-actual);
    return [actual,miss,miss<=k?/^Yes$/:/^No$/];
  }
};
const advanced={
  11:([x,y,z])=>[(y+z)-(x+z),/grids share their velocity/],
  12:([t,d])=>[(t-d)/2,/increases the delay/],
  13:([s,e,r])=>[(s+e)/2-r,/later exchanges/],
  14:([x,t,y,d,e])=>[(e-y)-(t-x),/A emitted first/],
  21:([x,y])=>[y,/mixes frames/],
  22:([t,x])=>[travel(t,x),/squared magnitude/],
  23:([x,y])=>[x+y,/reverses velocity/],
  24:([t,x])=>[Math.hypot(x,t),x/Math.hypot(x,t),/detour/],
  31:([t,x])=>[t/x,Math.abs(lightPair(t,x,t/x)[1]),/pair is spacelike/],
  32:([b,u,y])=>[...lightPair(u,y,-b),/depends on β squared/],
  33:([t,x,d])=>[d*x/t,/no inertial rest frame/],
  34:([t,x,b])=>[lightPair(t,x,b)[0],separation(t,x),/spacelike order can reverse/],
  41:([e])=>[travel(e+e,e-e),/Total four-momentum/],
  42:([m,u,k])=>[(m*k-2*u)/k,/Capsule plus both/],
  43:([a,b])=>[Math.sqrt(a*b),/reciprocal factors/],
  44:([s,t,f,h])=>[shift(s,f),t*f/s-h,/line identification/],
  51:([m,f])=>[f/m,/support force has vanished/],
  52:([d,x,y])=>[(y-x)/d,/common part cancels/],
  53:([v,a,k])=>[2*k*v*v,/onboard accelerometer/],
  54:([d,a])=>[a/d,/Nonzero tidal acceleration/],
  61:([u,d])=>[d/Math.sqrt(1-u),/factor varies with radius/],
  62:([l,f,r])=>[f*l/r,/local wavelength decreased/],
  63:([a,b])=>[a*b/2,/would double/],
  64:([a,b,e])=>[Math.floor(e/(b-a)+1e-8),/motion contributes/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Relativity curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Relativity');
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
      const s=state(),task=R.task(m,s),expected=solve(m,s.phase,s.round);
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

const value=x=>Number(String(x).replaceAll('−','-'));
const close=(v,w)=>assert.ok(Math.abs(value(v)-w)<Math.max(1,Math.abs(w))*6e-6,v+' versus '+w);
const read=(id,a,b)=>{
  const m=planet.find(q=>code(q)===id);
  return Object.fromEntries(m.experiment({[m.controls[0].id]:a,[m.controls[1].id]:b}).rows);
};
test('Sixty dual-frame views preserve interval and causal orientation, with inverse checks and moving coordinates',()=>{
  const sign=["B then A","Simultaneous","A then B"];
  let count=0;
  for(const id of [31,32,33,34])for(let a=0;a<5;a++)for(let b=0;b<3;b++){
    const q=read(id,a,b),v=[-.8,-.6,0,.6,.8][a],t=value(q['Station t (s)']),x=value(q['Station x (ls)']);
    const [u,y]=lightPair(t,x,v),interval=separation(t,x);
    close(q['β'],v);
    close(q['Observer t′ (s)'],u);
    close(q['Observer x′ (ls)'],y);
    close(q['Station s² (ls²)'],interval);
    close(q['Observer s′² (ls²)'],interval);
    assert.equal(q.Interval,interval===0?'Lightlike':interval>0?'Timelike':'Spacelike');
    assert.equal(q['Observer order'],sign[Math.abs(u)<1e-9?1:u>0?2:0]);
    const [backT,backX]=lightPair(u,y,-v);
    close(backT,t);close(backX,x);
    if(interval>=0)assert.equal(Math.sign(t),Math.sign(u));
    count++;
  }
  assert.equal(count,60);
  assert.deepEqual([0,2,4].map(j=>read(31,j,1)['Observer order']),['A then B','Simultaneous','B then A']);
  assert.equal(read(34,4,1)['Observer order'],'B then A');
  assert.equal(read(34,3,2)['Observer order'],'B then A');
});
test('Synchronized grids, echoes, light clocks and inertial trip data match independent distances',()=>{
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    close(read(11,i,j)['Gold position (km)'],3*(i+1-j));
    close(read(12,i,j)['Delay (s)'],2*(i+1)*(j?2:1)+(j===2?2:0));
    const echo=read(13,i,j);
    close(echo['Correction (s)'],[0,-2,2][j]);
    close(echo['Midpoint (s)'],value(echo['Remote stamp (s)'])+value(echo['Correction (s)']));
    close(read(14,i,j)['B arrives (s)'],2*(i+1)+1+j);
    const crossing=read(22,i,j);
    close(crossing['Lab interval (s)'],Math.hypot(2*j+2,value(crossing['Sideways (light-seconds)'])));
    close(read(23,i,j)['Carried time (s)'],[5,4,3][i]*(j+1));
    close(read(24,i,j)['Traveler time (s)'],[20,15,7][i]*(j+1));
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const pulse=read(21,i,j);
    close(pulse['Moving speed of light (c)'],1);
    close(pulse['Moving distance (light-seconds)'],[3,2,1,.5,1/3][i]*(2*j+2));
  }
});
test('Energy, spectral ratios, support, tide, metric, lens and tolerance experiments',()=>{
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const e=read(41,i,j),p=read(42,i,j);
    close(separation(value(e['Total (MeV)']),value(e['pc (MeV)'])),(12+12*j)**2);
    close(p['Final mass (fg)'],i+1+value(p['Input (mJ)'])*.001/((3e8)**2)*1e18);
    close(read(51,i,j)['Scale (N)'],(i===2?0:8)*(j+1));
    close(read(52,i,j)['Estimated gap at 1 s (m)'],(j+1)*[2,2.02,1.98][i]);
    const grid=read(53,i,j),v=j+1,k=[0,.1,-.1][i];
    const f=t=>k*(v*t)**2;
    close(grid['Chart acceleration (m/s²)'],f(2)-2*f(1)+f(0));
    close(grid['Proper acceleration (m/s²)'],0);
    close(read(54,i,j)['Relative drop (cm)'],i===2?0:5*(j+1)**2);
    const l=Math.sqrt(1-[.19,.36,.64][i]);
    close(read(61,i,j)['Static local (s)'],l*[10,50,100][j]);
    close(read(61,i,j)['Radial factor'],1/l);
    close(read(62,i,j)['Received (MHz)'],72*l/[1,.9,.8][j]);
    close(read(63,i,j)['Leading angle (mrad)'],.2*2**(i-j));
    const q=read(64,i,j),u=[.0199,.19,.36][i],t=[10,50,100][j];
    // Rationalize the difference to avoid cancellation.
    const miss=t*(u*u/4)/(1-u/2+Math.sqrt(1-u));
    close(q['Miss (s)'],miss);
    assert.equal(q['At most 0.1 s?'],miss<=.1?'Yes':'No');
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const beta=[-.8,-.6,0,.6,.8][i],D=Math.exp(-Math.atanh(beta));
    close(read(43,i,j)['Received (MHz)'],(120+120*j)*D);
    const check=read(44,i,j);
    close(check['First β'],beta);
    close(check['Second raw β'],shift(180,180*D+[0,10,-10][j]));
    assert.equal(check['One exact raw fit?'],j===0?'Yes':'No');
  }
});
