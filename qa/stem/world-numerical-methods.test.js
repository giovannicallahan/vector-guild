'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/numerical-methods.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U01-P11-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U01-P11-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[.05,/^It halves\./],12:[0,/forming the large sum/],13:[5,/Both error magnitudes/],14:[.01,/Absolute error and declared/],
  21:[.25,/Strict increase/],22:[1.5,/flat tangent can block/],23:[8,/Nonconvergence/],24:[4.995,/heavily damped/],
  31:[5,/left weight becomes/],32:[3,/One polynomial/],33:[2,/first derivatives agree/],34:[.25,/depend on position/],
  41:[.125,/function increases/],42:[12,/^Four$/],43:[.125,/All new evaluations/],44:[5,/Nine distinct/],
  51:[.005,/division and the multiplier/],52:[2,/Perturb the data/],53:[1.5,/multiplier is negative/],54:[.05,/weak direction masks/],
  61:[3,/ratio persists/],62:[.125,/^Factor −1$/],63:[2,/consumed evaluations/],64:[.1,/stored value/]
};
const transfer={
  11:([n])=>[Math.round(n/10)*10,/declared tie/],
  12:([n,d])=>[Math.round((n+d)/10)*10,d,/rounded input/],
  13:([a,b])=>[Math.abs(a-b),Math.abs(1-b/a)*100,/percentage stays/],
  14:([x,t])=>[x,x-t,/^Undefined$/],
  21:([n,k])=>{
    let width=n;
    for(let i=0;i<k;i++)width/=2;
    return [width,width/2,/bracket containing/];
  },
  22:([x,y,d])=>[(x*d-y)/d,/approximate the curve locally/],
  23:([,r,,f])=>[f/r,/Reject because/],
  24:([,gap])=>[gap/100,.99*gap,/Step passes, residual fails/],
  31:([x,a,y,b])=>[((y-3)*a+(3-x)*b)/(y-x),/Nonnegative weights/],
  32:([,,,h])=>[3*h/4,h/4,/independent measurement/],
  33:([,,,,h,b])=>[b/2,Math.abs(h-(b-h)),/Equal second derivatives/],
  34:([ref,a,b])=>[Math.abs(ref-a),Math.abs(ref-a)-Math.abs(ref-b),/quadratic is closer/],
  41:([,,a,b,c])=>[a+b,b+c,/Between these two totals/],
  42:([w,a,b,c])=>[w*(a+4*b+c)/6,w*(a+c)/2,/independent bound/],
  43:([a,b,c,d])=>{assert.ok(Math.abs(a-b)>Math.abs(c-d));return [Math.abs(a-b),/^Left, with larger/];},
  44:([k,limit])=>{
    let n=1;while(k>n*n)n++;
    assert.equal(n+1,limit);return [n,n+1,/exactly at the cap/];
  },
  51:([a,b])=>[Math.max(a,b),b/a,/Exchange complete/],
  52:([,a,b,u])=>[u*b/a,b/a,/exact solution itself/],
  53:([a,b,c,d,x,y])=>[a-y/b,c-x/d,/stored old pair/],
  54:([,a,b,u])=>[u*b/a,b/a,/weak direction amplifies/],
  61:([a,b])=>[Math.log(a/b)/Math.log(2),b*b/a,/Roundoff/],
  62:([x,q,n])=>{
    let value=x;for(let i=0;i<n;i++)value*=q;
    return [value,/Unbounded amplification/];
  },
  63:([a,b,c])=>[a+b+c,(a+b+c)/2,/failure count and target/],
  64:([,b,c])=>[b/2,c-b/2,/Repeat at higher/]
};
const advanced={
  11:([n,x])=>[n*x,n/2,/Add exactly/],
  12:([a,b,k])=>[k*(Math.round(a/k)+Math.round(b/k)),Math.abs(a-b),/Subtract the original/],
  13:([,a,b])=>[b-a,b/a,/physic|Whether either/],
  14:([n,d,u])=>[Math.abs(n)/100+d,u-Math.abs(n)/100-d,/Use its magnitude/],
  21:([n,a,b])=>{assert.equal((a+b)/2,n);return [n,/Opposite signs/];},
  22:([k,x])=>{const candidate=(x+k/x)/2;return [candidate,candidate**2-k,/residual there/];},
  23:([a,b,x])=>[Math.abs(a*(x-b)),/Stagnation/],
  24:([a,b,x])=>[Math.abs(x-b),Math.abs(a*(x-b)),/Stalled/],
  31:([u,a,v,b,t])=>{const w=(v-t)/(v-u);return [a*w+b*(1-w),w,/outside the observations/];},
  32:([,,,a,,b])=>[b/2-a,2*a-b/2,/nonzero multiple/],
  33:([,a,b])=>[1.5*(b-2*a),.75*(b-2*a),/Prescribing end slopes/],
  34:([a,b,c])=>[Math.max(a,b),c/2,/^The line, with smaller/],
  41:([h])=>[2*h,/linear segment/],
  42:([h])=>[h/4,h/2-h/4,/integrand is cubic/],
  43:([n])=>[2*n+1,n+2,/features can miss/],
  44:([a,b,x,limit,cost])=>{
    const bound=x*(a/b)**2;assert.ok(bound<=limit&&b+1>cost);
    return [bound,b+1,/Neither/];
  },
  51:([,,a,b,v,w])=>[a,(w-v*b)/a,/exchange exposes/],
  52:([a,,n,u])=>[a*n,u/a,/misses the weakest/],
  53:([x,q,n])=>[x*q**n,/multiplier magnitude/],
  54:([,,n,r])=>[n*r,n*r-r,/Equal residual/],
  61:([x,h])=>[x/h**2,x*(.5/h)**2,/trusted reference/],
  62:([d])=>[d+d/2,d/(1-.5),/new disturbance/],
  63:([a,b])=>[5*(b-a),5*b,/shared accuracy/],
  64:([,lo,c,f])=>[Math.log2(c/f),lo-f,/sensitive to arithmetic/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Numerical Methods curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Numerical Methods');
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

test('Independent numerical checks on rounding, interpolation, integration, iteration and refinement',()=>{
  const read=(id,i,j)=>{
    const m=planet.find(q=>code(q)===id);
    return Object.fromEntries(m.experiment({[m.controls[0].id]:i,[m.controls[1].id]:j}).rows);
  };
  const near=(observed,want)=>assert.ok(Math.abs(Number(String(observed).replaceAll('−','-'))-want)<Math.max(1,Math.abs(want))*6e-6,observed+' versus '+want);
  for(let i=0;i<3;i++){
    for(let j=0;j<4;j++){
      const sample=read(12,i,j);
      assert.equal(sample['Exact reference'],j+1);
      assert.equal(sample['Add first'],i===2?[0,2,4,4][j]:j+1);
      assert.equal(sample['Subtract first'],j+1);
      const root=read(21,i,j),target=[2,3,5][i],width=2/2**[0,1,2,4][j];
      assert.ok(Math.sqrt(target)>+root.Left&&Math.sqrt(target)<+root.Right);
      near(root['Midpoint bound'],width/2);
      const update=read(53,i,j),r=[.5,1,1.25][i],count=[1,2,4,6][j];
      near(update['Both coordinates'],1-(-r)**count);
    }
    for(let j=0;j<3;j++){
      // Derive the left natural spline as ax^3+cx via endpoint and middle slope.
      const h=2+i,b=2*j,cub=(b/2-h)/2,c=h-cub;
      near(read(33,i,j)['Spline at 0.5'],cub/8+c/2);
      const n=2**(j+1),power=i+2,q=read(42,i,j);
      let S=0,T=0;
      for(let k=0;k<=n;k++){
        const y=(k/n)**power;
        const edge=k===0||k===n;
        T+=y*(edge ? .5 : 1);S+=y*(edge?1:k%2?4:2);
      }
      near(q.Trapezoids,T/n);near(q.Simpson,S/(3*n));
      if(power<=3)near(q.Simpson,1/(1+power));
      const test=read(44,i,j),count=2**(i+1);
      assert.equal(test['Pass both'],1/(6*count**2)<=.012&&count+1<=[3,5,9][j]?'Yes':'No');
      const weak=read(54,i,j);
      near(weak['Residual magnitude'],[1,5,10][j]/(100**i));
    }
  }
  assert.equal(read(64,3,0)['Stored 1 + h'],'1');
  assert.equal(read(64,3,0)['Derivative estimate'],'0');
  assert.equal(read(64,3,1)['Derivative estimate'],'2');
});
