'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/electromagnetism.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U02-P03-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U02-P03-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[1,/stays zero/],12:[9,/Toward the source/],13:[4,/components cancel/],14:[0,/both forces would point right/],
  21:[-3,/source field/],22:[6,/Flux becomes negative/],23:[2,/^Yes, even/],24:[9,/Total flux/],
  31:[-3,/negative of the energy/],32:[24,/^Zero$/],33:[16,/^Double capacitance$/],34:[-200,/^Left, toward/],
  41:[-2,/^Right$/],42:[1.5,/ratio V\/I/],43:[-1,/^5 V$/],44:[4.5,/^Lower current$/],
  51:[-12,/^No magnetic force$/],52:[-20,/^Average emf magnitude$/],53:[2,/^Counterclockwise$/],54:[-40,/flux slope is zero/],
  61:[-8,/^Displacement current$/],62:[2,/^No, the vacuum/],63:[-4,/^Power crossing/],64:[-4,/^No, opposite/]
};
const direction=f=>f>0?/^Right$/:f<0?/^Left$/:/^Balanced$/;
const transfer={
  11:([x,y,n])=>[x+y-(y-n),/Isolation preserves/],
  12:([q,d,p,k])=>[Math.abs(k*q*p/(d*d)),direction(q*p)],
  13:([x,y])=>[x+y,direction(-(x+y))],
  14:([q,x,d,y,h,k])=>{
    const fromLeft=k*q*x/(d*d),fromRight=-k*q*y/(h*h);
    return [Math.abs(fromRight),fromLeft+fromRight,direction(fromLeft+fromRight)];
  },
  21:([q,f])=>[f/q,direction(f/q)],
  22:([e,a,s])=>[e*s*Math.cos(a*Math.PI/180),/Equal magnitude, opposite sign/],
  23:([a,b])=>[a+b,/Net outward flux/],
  24:([q,r,f,d])=>[f*r*r/(d*d),/normal and equally strong/],
  31:([q,x,y])=>[q*y-q*x,/^The finish$/],
  32:([v,q])=>[q/v,/Draws more charge/],
  33:([c,v])=>[v*(c*v)/2,/Earlier charge/],
  34:([d,v])=>[-v/(d*.01),direction(-v),/^Zero$/],
  41:([q,t])=>[q/t,/Time-resolved evidence/],
  42:([r,v])=>[v/r,/Multiplies power by four/],
  43:([f,t,v,x])=>[f-t,v-x,/Charge conservation/],
  44:([a,b,v])=>{
    const parallel=a*b/(a+b);
    return [v/parallel,v*v/parallel,/voltage and current stay fixed/];
  },
  51:([q,v,b])=>[q*v*b,/Direction of velocity/],
  52:([n,x,y,t])=>[(n*x-n*y)/t,/rate may vary/],
  53:([x,y,t])=>[(x-y)/t,x>y?/^Counterclockwise$/:/^Clockwise$/],
  54:([n,g,v])=>[-g*v*n,/Polarity reverses/],
  61:([c,s])=>[c*s,/Changing electric flux/],
  62:([n,t,c])=>[n/t,c*t/n,/Crest spacing/],
  63:([e,h])=>[e*h,/flow reverses with unchanged/],
  64:([e,h,s])=>[e*s,e*s/2,/relative phase matters/]
};
const advanced={
  11:([x,y,z])=>[z-x-y,/combined charge fixed/],
  12:([f,d,h])=>[f*(d/h)**2,/force becomes attractive/],
  13:([x,y])=>[Math.hypot(x,y),/^Southwest$/],
  14:([q,d,h])=>[q*(h/d)**2,/remains balanced/],
  21:([p,f,q,g])=>[q*f/p,f/p===g/q?/^Yes$/:/^No$/],
  22:([a,x,y])=>[a*(x+y),/other faces can contribute/],
  23:([inner,outer])=>[outer-inner,/many arrangements/],
  24:([e,r,d])=>[e*r/d,/radial field lies along/],
  31:([q,k,v])=>[(q*v-k)/q,/static electric work/],
  32:([c,v])=>[c*v/(2*c),/exchange charge/],
  33:([c,v])=>[.5*(c/2)*(2*v)**2-.5*c*v*v,/Mechanical work/],
  34:([e,d,v])=>[-e*d*.01,/Reverse the sequence/],
  41:([t,x,y])=>[(x-y)/t,/Yes, despite/],
  42:([i,v])=>[v/i,/more than doubles/],
  43:([i,t])=>[i-t,/Reverse the assumed direction/],
  44:([i,v,u])=>[v/(i-u),/resistance is too high/],
  51:([q,v,b])=>[q*b*v,/^A helix$/],
  52:([n,d,t,u])=>[n*d/u,/^Zero$/],
  53:([n,x,y,t])=>[n*(x-y)/t,/circuit is open/],
  54:([n,g,v])=>[-n*g*v,-n*(-g)*(-2*v),/slope can reverse too/],
  61:([c,k,i])=>[i+k*c,/conduction term/],
  62:([e,b,c])=>[e*1e9/(c*1e6),/reported magnetic peak is too high/],
  63:([s,a,t,d])=>[s*a*t*Math.cos(d*Math.PI/180),/Zero energy crosses/],
  64:([e,h,lag,area,seconds])=>{
    // Reconstruct the mean directly from simultaneous samples, independently of
    // the closed-form cycle-average expression.
    let mean=0;
    for(let k=0;k<32;k++){
      const t=2*Math.PI*k/32;
      mean+=e*Math.sin(t)*h*Math.sin(t-lag*Math.PI/180)/32;
    }
    return [mean,mean*area*seconds,/correlation within/];
  }
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Electromagnetism curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Electromagnetism');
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

const read=(id,i,j)=>{
  const m=planet.find(q=>code(q)===id);
  return Object.fromEntries(m.experiment({[m.controls[0].id]:i,[m.controls[1].id]:j}).rows);
};
const value=x=>Number(String(x).replaceAll('−','-'));
const close=(v,w)=>assert.ok(Math.abs(value(v)-w)<=Math.max(1,Math.abs(w))*6e-6,v+' differs from '+w);
test('Independent charge, flux, energy and DC balances for all displayed combinations',()=>{
  for(let i=0;i<3;i++){
    for(let j=0;j<4;j++){
      const q=read(11,i,j),flux=read(22,i,j);
      close(value(q['Final A (e)'])+value(q['Final B (e)']),[-2,0,1][i]+2);
      close(q['Final B (e)'],2-j);
      close(flux['Flux (N m²/C)'],6*[1,2,4][i]*Math.cos([0,60,90,180][j]*Math.PI/180));
    }
    for(let j=0;j<3;j++){
      close(read(12,i,j)['Magnitude (nN)'],[36,36,72][i]/(j+1)**2);
      close(read(13,i,j)['Net (nN)'],2*i+2+[-2,-6,2][j]);
      close(read(14,i,j)['Net (nN)'],9-9*[1,4,-1][i]/(j+1)**2);
      close(read(21,i,j)['Force (nN)'],[3,-3,6][i]*[1,-1,-2][j]);
      close(read(23,i,j)['Scaled flux (nC)'],j===2?0:[2,-2,4][i]);
      const sphere=read(24,i,j);
      close(sphere['Left pole (N/C)'],36/((i+1)*[1,1.5,.5][j])**2);
      close(sphere['Right pole (N/C)'],36/((i+1)*[1,.5,1.5][j])**2);
      const u=read(31,i,j),q=read(32,i,j),energy=read(33,i,j);
      close(u['Work by field (nJ)'],[1,-1,2][j]*(3-i*3));
      close(q['Negative plate (µC)'],-(2**i)*2*(j+1));
      close(energy['Stored energy (µJ)'],value(q['Positive plate (µC)'])**2/(2*2**i));
      close(read(34,i,j)['Rightward field (V/m)'],[400,-400,800][j]/(2**i));
      close(read(41,i,j)['Current (mA)'],[6,-6,12][i]/(j+1));
      close(read(42,i,j)['Power (mW)'],(2*i+2)**2/2**j);
      close(read(43,i,j)['Lower outward (mA)'],3+2*(i-j));
      const r=read(44,i,j),v=2*i+2;
      close(r['Total power (mW)'],v*v/2+v*v/(2**j));
      close(r['Feed (mA)'],v*(1/2+1/2**j));
    }
  }
});
test('Pickup calibration via independent symmetric differences at all 36 position and velocity pairs',()=>{
  const flux=x=>8/(1+(x/2)**2),dt=1e-5;
  for(let i=0;i<=8;i++){
    for(let j=0;j<4;j++){
      const row=read(54,i,j),x=i-4,v=[1,2,-2,0][j];
      const left=flux(x-v*dt),right=flux(x+v*dt);
      close(row['Flux per turn (mWb)'],flux(x));
      close(row['Emf (mV)'],-10*(right-left)/(2*dt));
      close(row['Emf (mV)'],-value(read(54,8-i,j)['Emf (mV)']));
    }
  }
  assert.deepEqual([2,4,6].map(i=>value(read(54,i,1)['Emf (mV)'])),[-40,0,40]);
});
test('Lorentz force, induction, Maxwell correction and local field energy in the stated units',()=>{
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    close(read(51,i,j)['Upward force (nN)'],-2*[-3,3,0][i]*[1,-1,2][j]);
    close(read(52,i,j)['Average emf (mV)'],[0,-40,20][i]/2**j);
    close(read(53,i,j)['Emf (mV)'],[2,-2,4][i]-[2,4,-2][j]);
    close(read(61,i,j)['Displacement (mA)'],[1,2,4][i]*[1,3,-2][j]);
    const wave=read(62,i,j);
    close(wave['Wavelength (m)'],300/(50*i+50));
    close(wave['Peak B (nT)'],(j+1)*3e9/3e8);
    close(read(63,i,j)['Rightward S (W/m²)'],[2,-2,4][i]*[1,-1,2][j]);
    const lead=[0,2,1][i];
    const cycle=[0,1,0,-1];
    close(read(64,i,j)['Mean S (W/m²)'],cycle.reduce((s,e,k)=>s+e*cycle[(k+4-lead)%4],0)*(j+1));
  }
});
