'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/machine-learning.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U07-P02-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U07-P02-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[/genuinely available/],12:[/^Positive$/,/precise outcome/],13:[4,/evaluation labels independent/],14:[2,/same target/],
  21:[12,/Fitting examples/],22:[1,/Remove false alarms/],23:[10,/large miss/],24:[16,/consequences/],
  31:[/Reserve entire/],32:[4,/learned preprocessing/],33:[2,/excessive shrinkage/],34:[3,/may show memorization/,/Reserve entire/],
  41:[/^Positive$/,/Later conditions/],42:[3,/same mistake/],43:[36,/distinction between/],44:[2,/fresh independent/],
  51:[5,/pattern under/],52:[0,/retained coordinates/],53:[3,/names may be swapped/],54:[4,/Justify the feature scales/],
  61:[20,/Across many/],62:[15,/pooled rate can hide/],63:[18,/mix of conditions/],64:[60,/Coverage, errors/]
};
const compare=([yes,p,n,m,f])=>[yes>=5?n:p,m+f,/same target/];
const regress=([x,y,u,v,q])=>{
  const m=(x*y+u*v)/(x*x+u*u);
  return [m,m*q,/Fitting examples/];
};
const moved=([fp,fn,neg,pos])=>[fp-neg,fn+pos,/Remove false alarms/];
const costs=([x,y,u,v,fp,fn])=>{
  const a=x*fp+y*fn,b=u*fp+v*fn;
  return [a,b,a<b?/^Rule A$/:/^Rule B$/,/consequences/];
};
const modelErrors=([both,a,b])=>[a+both,b+both,a<b?/^Linear$/:/^Squared$/,/fresh independent/];
const midpoint=xs=>[xs.reduce((s,y)=>s+y)/xs.length,/pattern under/];
const split=([x,y,k])=>[(y*k)**2,x*x,x<y*k?/^Rows$/:/^Columns$/,/Justify the feature scales/];
const reliability=([n,p,a])=>[n*p/100,n*p/100-a,/Across many/];
const missed=([m,n,j,t])=>[m+j,100*(m+j)/(n+t),/pooled rate can hide/];
const shifted=([a,b,r,s])=>[(a*r+b*s)/100,(a*(100-r)+b*(100-s))/100,/mix of conditions/];
const triage=([k,d,e,t])=>[k+d,100*e/k,100*e>k*t?/^Review the whole/:/^Keep the preset/,/Coverage, errors/];
const transfer={
  11:([n,h])=>[n-h,/genuinely available/],
  12:([n,h])=>[n+h,/precise outcome/],
  13:([y,z,p,n])=>[y>z?n:p,/evaluation labels independent/],
  14:compare,
  21:regress,
  22:moved,
  23:([x,y])=>[Math.abs(x)+Math.abs(y),/large miss/],
  24:costs,
  31:([n])=>[n,n,/Reserve entire/],
  32:([x,y,z,k,m])=>[x+y+z,1+k+m,/learned preprocessing/],
  33:([one,y,l])=>[y/(one+l),/excessive shrinkage/],
  34:([p])=>[3*p,3*p,/may show memorization/,/Reserve entire/],
  41:([x,h])=>[x-h,x-h-2,/Later conditions/],
  42:([n,h])=>[h,2*h>n?/^Positive$/:/^Negative$/,/same mistake/],
  43:([a,b])=>[a*b,/distinction between/],
  44:modelErrors,
  51:midpoint,
  52:([a,b,x])=>[Math.abs(x-a),/retained coordinates/],
  53:([n])=>[n-1,/names may be swapped/],
  54:split,
  61:reliability,
  62:missed,
  63:shifted,
  64:triage
};
const advanced={
  ...transfer,
  11:([n,h])=>[n-h-2,/genuinely available/],
  12:([n])=>[n,/precise outcome/],
  13:([y,z,p,n])=>[y>z?n+1:p+3,/evaluation labels independent/],
  23:([x,y])=>[x*x+y*y,/large miss/],
  31:([n,h])=>[2*h,n-2,/Reserve entire/],
  33:([one,y,l,v])=>[y/(one+l),(v-y/(one+l))**2,/excessive shrinkage/],
  34:([p,n])=>[3*p,3*n,/may show memorization/,/Reserve entire/],
  41:([x,h])=>[x-h,x-h-3,/Later conditions/],
  42:([n,h])=>[h-1,2*h-2>n?/^Positive$/:/^Negative$/,/same mistake/],
  43:([x,z])=>[x*z,x*x*z*z,/distinction between/],
  52:([a,b,x,y])=>[Math.abs(y-b),/retained coordinates/],
  53:([n])=>[n*(n-1)/2-(n-2)*(n-3)/2-1,/names may be swapped/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Machine Learning curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Machine Learning');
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
test('Forecast time, equality at the boundary and baseline selection exclude audit labels',()=>{
  observe(11,([a,b],r)=>check(r['Eligible input'],yn([[true,true,false],[true,false,false]][b][a])));
  observe(12,([a,b],r)=>check(r.Target,b?['+','+','−'][a]:[9,6,4][a]));
  observe(13,([a,b],r)=>{
    check(r.Constant,a===1?'+':'−');
    check(r['Held-out errors'],[[2,4,2],[5,1,5]][b][a]);
  });
  observe(14,([a,b],r)=>{
    check(r.Constant,a?'−':'+');
    check(r['Baseline errors'],[[2,3,2],[4,1,0]][b][a]);
    check(r['Early errors'],[[1,0,1],[3,4,3]][b][a]);
  });
});
test('A fitted slope, every decision boundary, outlier losses and a shift in the best cutoff',()=>{
  observe(21,([a,b],r)=>check(r.Prediction,[[3,6,9],[4,8,12]][b][a]));
  observe(22,([a,b],r)=>{
    const pos=b?[2,6,8]:[3,5,7,8],neg=b?[1,3,4,5,7]:[1,2,4,6];
    const fp=neg.filter(s=>s>=a+2).length,fn=pos.filter(s=>s<a+2).length;
    check(r['False alarms'],fp);
    check(r['Missed positives'],fn);
    check(r.Correct,8-fn-fp);
  });
  observe(23,([a,b],r)=>check(r.Sum,[[5,8,11],[9,30,69]][b][a]));
  observe(24,([a,b],r)=>check(r['Total cost'],[[4,3,2],[4,6,8]][b][a]));
});
test('Disjoint stations, rotation through grouped folds, penalty solutions and unseen-site failures',()=>{
  observe(31,([,b],r)=>{
    check(r['Check frames'],3);
    check(r['Shared sites'],b?0:3);
    assert.equal(r['Fit sites'].split(', ').some(s=>r['Check sites'].includes(s)),!b);
  });
  observe(32,([a,b],r)=>{
    check(r.Prediction,a===0&&!b?'+':'−');
    check(r['Pooled errors of 9'],b?4:7);
  });
  observe(33,([a,b],r)=>{
    const k=[0,1,5][a],f=s=>(6-s)**2+k*s*s;
    const m=Number(r['Fitted slope']);
    for(const x of [m-.01,m+.01])assert.ok(f(x)>f(m));
    check(r['Validation error²'],[[9,0,4],[0,9,25]][b][a]);
  });
  observe(34,([a,b],r)=>{
    check(r['Training errors'],0);
    check(r['Lookup errors'],b?[3,0,3][a]:0);
    check(r['Baseline errors'],b?3:1);
  });
});
test('One leaf, hard class majority, squared product kernel and paired comparisons',()=>{
  observe(41,([a,b],r)=>{
    check(r.Decision,a&&!b?'Positive':'Negative');
    check(r.Tests,a?2:1);
  });
  observe(42,([a,b],r)=>{
    check(r.Prediction,[[1,0,1],[0,1,1]][b][a]?'+':'−');
    check(r.Correct,yn(a===0&&!b||a===1&&b));
  });
  observe(43,([a,b],r)=>check(r['Kernel value'],[[4,-4,-6],[16,16,36]][b][a]));
  observe(44,([a],r)=>{
    check(r['Linear errors'],[4,0,5][a]);
    check(r['Squared errors'],[0,4,1][a]);
    check(r['Baseline errors'],[4,4,3][a]);
  });
});
test('Nearest-center updates, reduced coordinates, permutation invariance and geometry at six scales',()=>{
  observe(51,([a,b],r)=>{
    check(r.Centers,[['0, 4','0, 8','4, 8'],['0.5, 6.25','1.667, 7','2.75, 7.5']][b][a]);
    check(r['Right group size'],[[4,3,2],[4,3,3]][b][a]);
  });
  observe(52,([a,b],r)=>check(r.Separation,[[4,4,0],[0,4,4]][b][a]));
  observe(53,([a,b],r)=>check(r.Disagreements,[[0,3,4],[4,3,0]][b][a]));
  observe(54,([a,b],r)=>{
    // For four rectangle corners, a diagonal partition costs w²+h²
    // and a singleton plus a triangle costs 2(w²+h²)/3.
    const w=b?3:5,h=[2,4,8][a];
    check(r['Squared cost'],Math.min(w*w,h*h,w*w+h*h,2*(w*w+h*h)/3));
    check(r['Best pairs'],w>h?'AB and CD':'AC and BD');
    check(r['Changes from original'],[[0,0,4],[4,0,0]][b][a]);
  });
});
test('Calibration signs, subgroup denominators, mixture weights and coverage at a new site',()=>{
  observe(61,([a,b],r)=>check(r['Gap in percentage points'],[[0,-10,0],[-10,0,30]][b][a]));
  observe(62,([a,b],r)=>check(r['Pooled miss rate'],[[15,12.5,11],[35,22.5,15]][b][a]+'%'));
  observe(63,([a,b],r)=>check(r['New expected errors'],[[14,20,26],[18,30,42]][b][a]));
  observe(64,([a,b],r)=>{
    check(r.Accepted,[10,6,3][a]);
    check(r.Deferred,[0,4,7][a]);
    check(r['Accepted errors'],[[3,1,0],[5,2,1]][b][a]);
    check(r['Error among answers'],[[30,16.67,0],[50,33.33,33.33]][b][a]+'%');
  });
});
