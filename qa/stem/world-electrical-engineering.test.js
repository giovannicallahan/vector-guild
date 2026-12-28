'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/electrical-engineering.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U10-P02-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U10-P02-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[-3,/Swap the two/],12:[.5,/Nowhere along/],13:[24,/rate at which energy/],14:[24,/resistors dissipate/],
  21:[4,/No net charge/],22:[2,/relation between terminal/],23:[25,/meter draws current/],24:[225,/larger input resistance/],
  31:[3,/require transferring finite charge/],32:[-4,/Current through/],33:[2,/sixty-three percent/],34:[2,/same first-order/],
  41:[250,/Multiplying its amplitude/],42:[8,/attenuation increases gradually/],43:[4,/Limit the input band/],44:[1,/Different input tones/],
  51:[200,/conducting and blocking/],52:[2,/collector circuit can limit/],53:[-6,/positive input excursion/],54:[4,/Several input heights/],
  61:[2,/fraction of the output is subtracted/],62:[1,/offset shared/],63:[-2,/mismatch away/],64:[16,/reduce available bandwidth/]
};
const why=k=>guided[k].at(-1);
const node=([a,b,v])=>{const i=v/(a+b);return [i,b*i,...(a===2?[a*i]:[]),why(21)];};
const rc=([r,c,l])=>[r*c,l/r,r*c>l/r?/^Current$/:/^They tie/,why(34)];
const vbe=([a,b,m])=>[a*b,Math.min(a*b,m),...(a*b>m?[a*b-m]:[]),why(52)];
const systems=([g,p,s,k,t,w,limit])=>{
  const bw=p/g,u=s/g/Math.sqrt(k),all=Math.sqrt(u*u+t*t);
  return [bw,...(k>1?[u]:[]),all,bw>=w&&all<=limit?/Yes, all three/:/uncertainty exceeds/,why(64)];
};
const transfer={
  11:([a,b])=>[a-b,why(11)],12:([v,r])=>[v/r,why(12)],13:([v,i])=>[v*i,why(13)],14:([a,b,i])=>[a*i,(a+b)*i,why(14)],
  21:node,22:([o,v,i])=>[(o-v)/i,why(22)],23:([m,v])=>[v*m/(m+1),why(23)],24:([s,v,m])=>[v*(m+s)/m,why(24)],
  31:([c,q])=>[q/c,why(31)],32:([l,i])=>[l*i,why(32)],33:([r,c])=>[r*c,why(33)],34:rc,
  41:([n,t])=>[n/t,why(41)],42:([h,v])=>[h*v/5,why(42)],43:([f,s])=>[s/f,why(43)],44:([f,s])=>[s-f,why(44)],
  51:([d,v])=>[Math.max(0,v-d),why(51)],52:vbe,53:([g,a])=>[g*a,why(53)],54:([u,g,m])=>[u*g,u*g-m,why(54)],
  61:([a,b])=>[a/(1+b),why(61)],62:([s,n])=>[s/Math.sqrt(n),why(62)],63:([a,x,b])=>[(b-a)/x,why(63)],64:systems
};
const advanced={
  11:([a,b,c])=>[a-b,(b+c)-(a+c),why(11)],12:([v,r])=>[v/r,v/(2*r),why(12)],13:([v,i,t])=>[v*i,v*i*t,why(13)],14:([a,b,i,t])=>[a*i,(a+b)*i,(a+b)*i*t,why(14)],
  21:node,22:([o,v,i,j])=>[(o-v)/i,o-j*(o-v)/i,why(22)],23:([m,v])=>[v*m/(m+1),100/(m+1),why(23)],24:([s,v,m,z])=>[v*(m+s)/m,v*(m+s)*z/m/(z+s),why(24)],
  31:([c,q,d])=>[q/c,(q+d)/c,why(31)],32:([l,i])=>[l*i,0,why(32)],33:([r,c,t])=>[r*c,r*c*t,why(33)],34:rc,
  41:([n,t,a])=>[n/t,2*a,why(41)],42:([h,v])=>[h*v/5,v*h*h/25,why(42)],43:([f,s])=>[s/f,Math.floor(2*f)+1,why(43)],44:([f,s])=>[s-f,s-f,why(44)],
  51:([d,v,u])=>[Math.max(0,v-d),Math.max(0,u-d),why(51)],52:vbe,53:([g,a,b])=>[g*a,b*g*a,why(53)],54:([u,g,m])=>[u*g,u*g-m,Math.floor(m/u),why(54)],
  61:([a,b,c])=>[a/(1+b),c*a/(1+b),why(61)],62:([s,n,b])=>[s/Math.sqrt(n),b,why(62)],63:([a,x,b,t,k])=>{const m=(b-a)/x;return[m,a+m*t,k-a-m*t,why(63)];},64:systems
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Electrical Engineering curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Electrical Engineering');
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

const display=x=>Number(x.toFixed(3))||0;
const near=(x,y,tol=.00051)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y);
test('Potential signs, conservation and the energy budget close',()=>{
  observe(11,([a,b],r)=>check(r['Reading (V)'],[[-1,1,3],[1,-1,-3]][b][a]));
  observe(12,([a,b],r)=>{
    check(r['Entering (mA)'],[[2,1,.5],[4,2,1]][b][a]);
    check(r['Leaving (mA)'],r['Entering (mA)']);
  });
  observe(13,([a,b],r)=>check(r['Energy (mJ)'],[[2,4,6],[8,16,24]][b][a]));
  observe(14,([a,b],r)=>{
    const losses=numbers(r['Energies (mJ)']);
    const expected=(1+b)*36/(2+a);
    check(r['Delivered (mJ)'],expected);
    near(losses[0]+losses[1],expected);near(losses[1]/losses[0],1+a);
    near(numbers(r['Drops (V)']).reduce((v,d)=>v+d),6);
  });
});
test('Open and loaded sources checked with separate current equations',()=>{
  observe(21,([a,b],r)=>{
    const x=Number(r['X (V)']);near(3+3*b-x,x/(1+a));near(x/(1+a),+r['Out of X (mA)']);
  });
  observe(22,([a,b],r)=>check(r['Terminal (V)'],[[6,5,4],[6,4,2]][b][a]));
  observe(23,([a,b],r)=>{
    check(r['Shortfall (%)'],[50,25,10][a]);
    near(Number(r['Loaded (V)'])+Number(r['Lost (V)']),2+2*b);
  });
  observe(24,([a,b],r)=>{
    const i=3/([2,6,18][a]+b+1);
    near(+r['Displayed (V)'],3-i*(b+1));near(+r['Shortfall (%)'],100*i*(b+1)/3);
    check(r['Within limit'],a===2?'Yes':'No');
  });
});
test('Both ideal storage laws and the normalized transient',()=>{
  observe(31,([a,b],r,svg)=>{
    check(r['Voltage (V)'],2*(a+1)/(1+b));check(r['Negative plate (µC)'],-2*(a+1));
    for(const sign of ['+','−'])assert.equal(svg.split('>'+sign+'<').length-1,2*(a+1));
  });
  observe(32,([a,b],r)=>check(r['Voltage (V)'],[[0,2,-2],[0,4,-4]][b][a]));
  observe(33,([a,b],r)=>{
    const t=Number(r['Time (ms)']),rest=Number(r['Remaining (%)']);
    near(rest,100/Math.exp(t/(b+1)));near(rest+Number(r['Fraction reached (%)']),100);
  });
  observe(34,([a,b],r)=>check(r['Time constant (ms)'],[[1,2,4],[4,2,1]][b][a]));
});
const tau=2*Math.PI;
const ordinate=(svg,c)=>svg.match(new RegExp('<path d="M([^"]+)" stroke="'+c+'" stroke-width="3"'))[1].split(' L').map(point=>Number(point.split(' ')[1]));
test('Independent sampled-data transform predicts all 3372 plotted reconstruction ordinates',()=>{
  observe(41,([a,b],r)=>{check(r['Period (ms)'],[1000,500,250][a]);check(r['Peak to peak (mV)'],2+2*b);});
  observe(42,([a,b],r)=>near(+r['Amplitude ratio'],[1,2,4][b]/Math.hypot(2**a,2**b)));
  observe(43,([a,b],r)=>{
    check(r['Distinct levels'],b?[1,1,3][a]:[1,2,3][a]);
    check(r['Samples per cycle'],2**a);
  });
  observe(44,([a,b],r,svg)=>{
    const n=[8,12,20][a],pass=[true,false,true,false][b],wanted=b!==3;
    const x=Array.from({length:n},(_,i)=>(wanted?Math.cos(2*tau*i/n):0)+(pass?.65*Math.cos(7*tau*i/n):0));
    const samples=Array.from(svg.matchAll(/<circle cx="[^"]+" cy="([^"]+)" r="5" fill="#ffd27e"/g),m=>Number(m[1]));
    assert.equal(samples.length,n+1);
    samples.forEach((y,k)=>near(y,121-21*x[k%n]));
    assert.deepEqual(numbers(r['Stored first four samples']),x.slice(0,4).map(display));
    // Compute complex spectral coefficients directly from observations. Do not use the runtime folding formula.
    const coeff=Array.from({length:n},(_,k)=>x.reduce(([re,im],v,j)=>[re+v*Math.cos(tau*k*j/n)/n,im-v*Math.sin(tau*k*j/n)/n],[0,0]));
    const ids=coeff.slice(0,n/2+1).flatMap(([re,im],k)=>Math.hypot(re,im)>.001?[k]:[]);
    const reported=txt=>txt==='None'?[]:numbers(txt);
    const tones=xs=>xs.sort((x,y)=>x-y).join(', ')||'None';
    check(tones(reported(r['Stored tones (Hz)'])),tones(ids));
    check(tones(reported(r['Reconstructed tones (Hz)'])),tones(ids.filter(k=>b!==2||k<=3)));
    const ys=ordinate(svg,'#75f5e6'),src=ordinate(svg,'#9fc2de');
    assert.equal(ys.length,281);assert.equal(src.length,281);
    ys.forEach((y,j)=>{
      const t=j/(ys.length-1);
      const v=coeff.reduce((s,[re,im],k)=>{
        const f=k>n/2?k-n:k;
        return b===2&&Math.abs(f)>3?s:s+re*Math.cos(tau*f*t)-im*Math.sin(tau*f*t);
      },0);
      near(y,244-21*v);
      near(src[j],121-21*(Math.cos(2*tau*t)+.65*Math.cos(7*tau*t)));
    });
  });
});
test('Piecewise device regions, inverted signs and symmetric clipping',()=>{
  observe(51,([a,b],r)=>check(r['Load voltage (V)'],[[0,.5,2],[0,0,1.3]][b][a]));
  observe(52,([a,b],r)=>check(r['Delivered (mA)'],[[1,2,2],[1,3,4]][b][a]));
  observe(53,([a,b],r)=>check(r['At positive crest (mV)'],[[2,4,6],[-3,-6,-9]][b][a]));
  observe(54,([a,b],r)=>{
    const e=[[0,2,8],[0,0,4]][b][a];
    check(r['Excess (mV)'],e);check(r['Delivered peak (mV)'],3*2**a-e);
  });
});
test('Feedback equilibrium, record mean, calibration and simultaneous design constraints',()=>{
  observe(61,([a,b],r)=>{
    const g=Number(r['Closed gain']),A=4*(1+a);
    near(g/A+b*g/4,1);
  });
  observe(62,([a,b],r)=>{
    const xs=numbers(r['Readings (mV)']);check(r['Sample mean (mV)'],xs.reduce((x,y)=>x+y)/xs.length);
    check(r['Random u (mV)'],[3,1.5,1][a]);
  });
  observe(63,([a,b],r)=>{
    const anchors=numbers(r['Anchor outputs (mV)']),mid=(anchors[0]+anchors[1])/2;
    check(r['Check prediction (mV)'],mid);near(+r['Observation (mV)']-mid,-2*b);
  });
  let passes=0;
  observe(64,([a,b],r)=>{
    const noiseVar=[[16,4,1],[4,1,.25]][b][a],w=[32,16,8][a];
    near(+r['Input u (mV)'],Math.sqrt(noiseVar+.25));check(r['Bandwidth (Hz)'],w);
    check(r['All met'],a===1&&b===1?'Yes':'No');
    if(r['All met']==='Yes')passes++;
  });
  assert.equal(passes,1);
});
