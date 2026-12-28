'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/arithmetic.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U01-P02-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U01-P02-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[6,/complete scan/],12:[11,/split/],13:[5,/no extras/],14:[3,/full tray/],
  21:[26,/Total chips/],22:[13,/Add five/],23:[70,/cancels/],24:[56,/drop equally/],
  31:[3,/Five rows of three/],32:[1,/single sample/],33:[15,/Four already/],34:[3,/Six/],
  41:[8,/both counts by four/],42:[50,/^0\.5$/],43:[-2,/Equal distances/],44:[-60,/^−0\.61, −3\/5, −0\.59$/],
  51:[4,/spacing could vary/],52:[40,/base of forty/],53:[15,/no shared lead/],54:[70,/A sends two more/],
  61:[6,/The range/],62:[29,/^25$/],63:[5,/fairness rule changed/],64:[2,/cannot exceed three/]
};
const transfer={
  11:([a,b])=>[a+b,/^No signal/],
  12:([n,m])=>[n*m,new RegExp('^Add '+m+' exactly '+n+' times')],
  13:([a,b])=>[Math.abs(a-b),a>b?/^Only A/:a<b?/^Only B/:/^Both/],
  14:([s,n,k,r])=>[k*s+r,(n-r)/s-k,/^Add the contents/],
  21:([t,u,k])=>[u+10*k,10*t+u,/^Repack/],
  22:([s,x,y])=>[s-x+y,new RegExp('^Subtract '+y+', then add '+x+'\\.')],
  23:([a,b])=>{
    const estimate=10*(Math.round(a/10)+Math.round(b/10)),error=estimate-a-b;
    return [estimate,Math.abs(error),error>0?/^Too high/:error<0?/^Too low/:/^Exact/];
  },
  24:([ledger,actual,loss])=>{
    assert.equal(String(actual),String(ledger)[0]+String(ledger)[2]+String(ledger)[1]);
    return [Number(String(actual)[1]),actual-loss,/Count remaining/];
  },
  31:([r,c])=>[r*(c+1),/^Old total plus the number of rows/],
  32:([n,d])=>[Math.floor(n/d),n%d,/^An incomplete/],
  33:([a,b])=>{let time=1;while(time%a||time%b)time++;return [time,/whole number/];},
  34:([n,d],scene)=>/All must travel/.test(scene)?[Math.ceil(n/d),0,/divides/]:[Math.floor(n/d),n%d,/divides/],
  41:([a,b,k])=>[a*k,b*k,/^No, both counts/],
  42:([x,y])=>[Math.round(Math.abs(x-y)*100),x>y?/^A, after/:/^B, after/],
  43:([x,d])=>[x+d,Math.abs(x+d),x+d<0?/^Left/:x+d>0?/^Right/:/^At zero/],
  44:([n,d,y])=>[100*n/d,n/d<y?/^A, B, C/:/^B, A, C/,100*Math.abs(n/d-y)],
  51:([n,t])=>[n/t,7*n/t,/Counts for/],
  52:([a,b])=>[100*(b-a)/a,new RegExp('^The later count of '+b+'$')],
  53:([rate,f,x])=>[f+rate*2*x,/^No, the fixed/],
  54:([a,b,t,l])=>[b/3,b/3*(t-l)-a/5*t,/different durations/],
  61:([ref,x,y,z,u,v,w])=>{assert.equal(x,y);assert.equal(x,z);assert.equal(u+v+w,3*ref);return [ref-x,/^A repeats/];},
  62:([d,h])=>[d-h/2,d+h/2,/^Lower only/],
  63:([n])=>[Math.floor(n/3),n%3,/sum matches/],
  64:([n])=>{
    const valid=Array.from({length:n+1},(_,x)=>x).filter(x=>Math.abs(3*x-n)<=1.5);
    assert.equal(valid.length,1);
    const total=valid[0]*3;
    return [total,total,total===n?/^Yes/:total>n?/minima/:/maxima/];
  }
};
const integerTens=x=>Array.from({length:21},(_,i)=>x-10+i).filter(v=>10*Math.round(v/10)===x);
function fits(n,minB){
  const valid=Array.from({length:n+1},(_,i)=>i).filter(i=>Math.abs(4*i-n)<=2);
  return [valid.at(-1),valid.some(b=>b>=minB&&valid.some(c=>Math.abs(n-2*(b+c))<=1))];
}
const advanced={
  11:([n,m])=>[n,n+m,/Match pulse/],
  12:([n,m,x])=>[n*m-(m-x),m-x,/Count empty/],
  13:([w,e])=>[(e-w)/2,(e+w)/2,/combined count/],
  14:([n,s,total])=>{const gap=total-n*s-2;return [gap,gap%s?/^No/:/^Yes/,gap%s];},
  21:([h,t,u])=>{const n=100*h+10*t+u;return [Math.floor(n/100),Math.floor(n/10)%10,/extra packs/];},
  22:([end,a,b])=>[end-a+b,2*b,/Subtract the sent count twice/],
  23:([a,b])=>{
    const sums=integerTens(a).flatMap(x=>integerTens(b).map(y=>x+y));
    return [Math.min(...sums),Math.max(...sums),/^Ties/];
  },
  24:([x,a,b])=>[10*x+a-b,9*x,/scale both/],
  31:([r,c])=>[r*c-(r-2)*(c-2),4,/Both full/],
  32:([n,d])=>[Math.ceil(n/d),Math.ceil(n/d)*d-n,/One fewer/],
  33:([a,b])=>{let k=a;while(a%k||b%k)k--;assert.equal(b-a,k);return [k,(a+b)/k,/difference/];},
  34:([a,b,n])=>{const win=[a,b].sort((x,y)=>n%x-n%y||x-y)[0];return [win,Math.floor(n/win),/^No, unused/];},
  41:([A,n,d,m,e,B])=>{assert.equal(n*e,m*d);return [B*m/e-A*n/d,/Equal fractions/];},
  42:([a,b])=>[500*(a+b),1000*(b-a)-1,/^No, only/],
  43:([x,y,z])=>[z-x,Math.abs(y-x)+Math.abs(z-y),/^Reversing/],
  44:([n,d,r,b])=>[100*(n/d+r),100*(n/d+r-b),/second probe is lower/],
  51:([x,t,y])=>[x*t+2*t*y,(x+2*y)/3,/second rate lasts/],
  52:([n,r,s])=>{const end=n*(100+r)*(100-s)/10000;return [end,100*(end-n)/n,/larger base/];},
  53:([x,u,y,v])=>{const k=(v-u)/(y-x);return [k,u-x*k,u===x*k?/^Yes/:/^No/];},
  54:([a,b,lag])=>{
    const delta=t=>b/3*Math.max(0,t-lag)-a/4*t;
    let t=1;while(delta(t)<0&&t<1000)t++;
    assert.equal(delta(t),0);assert.ok(delta(t+1)>0);
    return [t,t+1,/pauses/];
  },
  61:([step,x,y,ref])=>[(x+y)/2-ref,y-x,/several known/],
  62:([a,b])=>[a-1+b-2,a+1+b+2,/^No, both individual/],
  63:([n])=>{
    // Add each extra to the greatest remaining absolute shortfall, in sixths.
    const claims=[3*n,2*n,n],shares=claims.map(x=>Math.floor(x/6));
    while(shares.reduce((x,y)=>x+y)<n){
      const shortfall=claims.map((x,j)=>x-6*shares[j]);
      shares[shortfall.indexOf(Math.max(...shortfall))]++;
    }
    return [...shares,/^No, the rounded/];
  },
  64:([n,f])=>[fits(n,f)[0],fits(n,f)[1]?/^Yes, B fits/:/^No, B’s minimum/,fits(n+3,f)[1]?/can be/:/cannot be/]
};

function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Arithmetic curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Arithmetic');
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
    for(let i=0;i<(phase==='guide'?1:1200);i++){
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
