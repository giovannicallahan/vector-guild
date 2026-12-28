'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/optics.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U02-P04-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const numbers=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
const yes=x=>x?/^Yes$/:/^No$/;
function answers(country,scene,review){
  const [a,b,c,d,e,f,g]=numbers(scene);
  switch(country){
    case 1:{
      const tangent=Math.atan(b),theta=Math.atan(c);
      const faceGap=a*(b-c),perpendicular=a*Math.sin(tangent-theta)/Math.cos(theta);
      return [a*c,review?perpendicular:faceGap,/second interface reverses/];
    }
    case 2:{
      const distance=1/(1/c-1/b),h=-a*distance/b;
      return [distance,h,scene.includes('mirror')?/^Left$/:/^Right$/];
    }
    case 3:{
      const phase=c/(review?a:b);
      return [phase*(review?b:-a),phase,/Each bright stripe/];
    }
    case 4:{
      const percent=(c-d)*100/c;
      return [percent,yes(a>=b),yes(percent>=e)];
    }
    case 5:{
      const total=review?c+d:d;
      const power=(theta,analyzer)=>total*Math.cos((theta-analyzer)*Math.PI/180)**2;
      const axes=[a,b].filter(theta=>Math.abs(power(theta,0)-c)<1e-7&&Math.abs(power(theta,e)-f)<.0050001);
      assert.equal(axes.length,1);
      return [axes[0],review?total:power(axes[0],90),/oscillates along the entire line/];
    }
    case 6:{
      const prediction=Math.round(100*a*c*d/b);
      const allowance=Math.round(100*(f+(g||0)));
      return [prediction/100,yes(Math.abs(prediction-Math.round(e*100))<=allowance),/ideal model alone misses/];
    }
  }
}
function assess(m,phase,round){
  const {scene,questions}=m[phase](round);
  const expected=answers(Number(m.id[10]),scene,phase==='advanced');
  assert.equal(expected.length,questions.length);
  return questions.map((q,i)=>{
    const x=expected[i];
    const value=typeof x==='number'?String(x):q.options.findIndex(v=>x.test(v));
    assert.equal(R.grade(q,value),true,scene+' / '+q.ask+' / '+x);
    assert.equal(R.grade(q,typeof x==='number'?String(x+1):(value+1)%q.options.length),false);
    return value;
  });
}
let checked=0;
for(const m of modules.filter(m=>m.id.endsWith('CAP'))){
  for(const phase of ['transfer','advanced'])for(let i=0;i<100;i++)checked+=assess(m,phase,i).length;
}
assert.ok(checked===3600);
const journal=R.open(null,globalThis.PlanetLessons);
for(const m of modules){
  const current=()=>journal.page(m);
  const act=(type,props)=>assert.ok(journal.act(m,{type,...props}),m.id+' '+type);
  const answer=()=>{
    const {phase,round}=current(),{questions}=R.task(m,current());
    const answers=m.id.endsWith('CAP')&&phase!=='guide'?assess(m,phase,current().caseIndex??round):questions.map(q=>q.options?q.answer:String(q.number));
    act('check',{answers});
  };
  act('predict',{idea:0,reason:0,confidence:1});
  for(const trial of m.trials){
    for(const [id,value] of Object.entries(trial.values))if(current().values[id]!==value)act('set',{id,value});
  }
  assert.ok(R.ready(m,current()),m.id);
  act('guide');answer();act('next');
  act('hint');answer();
  assert.equal(current().mastered,false);
  act('next');answer();
  assert.ok(current().mastered);
  act('practice');answer();
  assert.equal(current().recalls,1);
}
const copy=R.open(null,globalThis.PlanetLessons);
assert.ok(copy.restore(journal.export()));
for(const m of modules)assert.deepEqual(copy.page(m),journal.page(m));
console.log('Verified',checked,'generated answer keys from 1200 Optics capital cases and restored',modules.length,'journals.');

// Separate pupil calculation. Use squared radius as the integration variable,
// equal-area annuli and the power series for the circular harmonic integral.
// Search the smooth summed signal continuously around its largest sample.
const pupil=new Map();
function airy(r,w){
  const key=r.toFixed(9)+':'+w;
  if(pupil.has(key))return pupil.get(key);
  const n=160,s=-((Math.PI*r/2)**2);
  let re=0,im=0;
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,alpha=2*Math.PI*w*t;
    let term=1,osc=1;
    for(let j=1;j<40;j++){
      term*=s*t/(j*j);
      osc+=term;
      if(Math.abs(term)<1e-13)break;
    }
    re+=osc*Math.cos(alpha);im+=osc*Math.sin(alpha);
  }
  const intensity=(re*re+im*im)/(n*n);
  pupil.set(key,intensity);
  return intensity;
}
const pair=PlanetLessons['U02-P04-C04-CAP'];
const single=PlanetLessons['U02-P04-C06-T02'];
const aperture=PlanetLessons['U02-P04-C06-CAP'];
let peakError=0,dipError=0,widthError=0;
for(const [diameter,D] of [75,100,150].entries()){
  for(const [focus,w] of [0,.25,.5].entries()){
    const response=single.experiment({diameter,focus}).model;
    const scale=180*3600/Math.PI*500e-9/(D/1e3);
    const center=w===0?1:(Math.sin(Math.PI*w)/(Math.PI*w))**2;
    assert.ok(Math.abs(center-response.peak)<.00001);
    let lo=0,hi=1;
    for(let j=0;j<28;j++){
      const m=(lo+hi)/2;
      if(airy(m,w)>center/2)lo=m;else hi=m;
    }
    const width=(lo+hi)*scale;
    widthError=Math.max(widthError,Math.abs(width-response.width));
    for(const band of [0,1]){
      const check=Object.fromEntries(aperture.experiment({diameter,record:focus,band}).rows);
      const expected=Math.round(width*100);
      const ideal=Math.round(1.029*scale*100);
      assert.equal(Math.round(parseFloat(check['Measured width'])*100),expected);
      assert.equal(Math.round(parseFloat(check['Ideal full width'])*100),ideal);
      assert.equal(check['Within allowance'],Math.abs(ideal-expected)<=(band?6:1)?'Yes':'No');
    }
    for(const [gap,d] of [.7,1.2,1.8].entries()){
      const signal=x=>airy(Math.abs(x+d/2)/scale,w)+airy(Math.abs(x-d/2)/scale,w);
      const step=d/80;
      let best=0,peak=signal(0);
      for(let j=1;j<=70;j++){
        const v=signal(j*step);
        if(v>peak){peak=v;best=j;}
      }
      let a=Math.max(0,best-1)*step,b=(best+1)*step;
      for(let j=0;j<20;j++){
        const x=(2*a+b)/3,y=(a+2*b)/3;
        if(signal(x)>signal(y))b=y;else a=x;
      }
      peak=Math.max(peak,signal((a+b)/2));
      const dip=1-signal(0)/peak;
      for(const zoom of [0,1,2]){
        const {model,rows}=pair.experiment({diameter,focus,gap,zoom});
        peakError=Math.max(peakError,Math.abs(model.peak-peak));
        dipError=Math.max(dipError,Math.abs(model.dip-dip));
        const output=Object.fromEntries(rows);
        assert.equal(output['Meets 20% dip rule'],dip>=.2?'Yes':'No');
        assert.equal(output['Passes ideal criterion'],d>=1.22*scale?'Yes':'No');
      }
    }
  }
}
// Normalized left, center, right fixture coordinates match the drag regions.
// Points over the trace instead of the image must leave the aperture untouched.
for(const [value,x] of [.05,.48,.93].entries()){
  assert.deepEqual(pair.drag({x,y:.26}),{id:'diameter',value});
  assert.equal(pair.drag({x,y:.68}),null);
  for(const zoom of [0,1,2]){
    const model=pair.experiment({diameter:value,focus:0,gap:1,zoom}).model;
    assert.equal(model.D,[75,100,150][value]);
    assert.equal(model.zoom,1+.5*zoom);
  }
}
console.log('Maximum deviations for independent detector checks:',{peakError,dipError,widthError});
assert.ok(peakError<.001);
assert.ok(dipError<.001);
assert.ok(widthError<.001);
