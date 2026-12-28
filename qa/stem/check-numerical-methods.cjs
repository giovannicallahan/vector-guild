'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/numerical-methods.js');
require('../../game/stem/worlds/projects.js');
const missions=Object.values(PlanetLessons).filter(m=>/^U01-P11-(C\d\d-CAP|PROJECT)$/.test(m.id));
const bench=PlanetLessons['U01-P11-PROJECT'];
const key=q=>q.options?q.options[q.answer]:q.number;
const numbers=s=>[...s.replaceAll('−','-').matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>Number(m[0]));
const choices=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const check=(x,y,eps=1e-10)=>assert(Math.abs(Number(x)-y)<=eps*Math.max(1,Math.abs(y)),x+' vs '+y);
const yes=x=>x?'Yes':'No';
test('Reconstruct 57 capital workshops from control labels',()=>{
  let count=0;
  for(const m of missions.filter(m=>m!==bench)){
    for(const values of choices(m)){
      const [a,b]=m.controls.map(c=>+c.options[values[c.id]].replaceAll('−','-'));
      const v=Object.fromEntries(m.experiment(values).rows);
      switch(m.id.slice(-7)){
        case 'C01-CAP':
          check(v.Limit,.01+.02*Math.abs(a));
          assert.equal(v.Pass,yes(b<=.01+.02*Math.abs(a)));
          assert.equal(v.Relative,a===0?'Undefined':String(Math.round(b*100/a))+'%');break;
        case 'C02-CAP':{
          const x=10+b,y=x-a*(x-10);
          check(v.Step,Math.abs(y-x));check(v.Residual,Math.abs(y-10));
          assert.equal(v['Step pass'],yes(Math.abs(y-x)<=.01));break;
        }
        case 'C03-CAP':{
          const line=4*(1-Math.abs(a-1)),curve=4-4*(a-1)**2;
          const e=Math.abs(line-b),f=Math.abs(curve-b);
          check(v['Line error'],e);check(v['Quadratic error'],f);
          assert.equal(v.Closer,e===f?'Tie':e<f?'Line':'Quadratic');break;
        }
        case 'C04-CAP':{
          let T=0;
          for(let i=0;i<a;i++)T+=((i/a)**2+((i+1)/a)**2)/(2*a);
          check(v.Error,Math.abs(T-1/3),1e-7);
          assert.equal(v['Pass both'],yes(Math.abs(T-1/3)<=.012&&a+1<=b));break;
        }
        case 'C05-CAP':
          check(v['Condition number'],Math.max(1,a)*Math.max(1,1/a));
          check(v['Solution error'],Math.abs(b));check(v['Residual magnitude'],Math.abs(a*(1+b)-a));break;
        case 'C06-CAP':{
          const f=x=>x*x;
          const derivative=[(f(1+a)-f(1))/a,2+a,(f(1+a)-f(1-a))/(a+a)][values.method];
          assert.equal(Number(v['Derivative estimate']),derivative);
          assert.equal(Number(v['Exact arithmetic error']),values.method===2?0:a);break;
        }
        default:throw Error(m.id);
      }
      count++;
    }
  }
  assert.equal(count,57);
});
function capital(code,scene,defense){
  const [a,b,c,d,e]=numbers(scene);
  switch(code){
    case 'C01-CAP':{
      const tol=defense?b+.01*Math.abs(a):b;
      return defense?[tol,c-tol,/magnitude/]:[Math.abs(a),Math.abs(a)-tol,/Undefined/];
    }
    case 'C02-CAP':{
      if(defense){
        const x=c;
        assert(a*(x-b)>d);
        return [Math.abs(x-b),Math.abs(a*(x-b)),/Stalled/];
      }
      const correction=b/100,r=a+b-correction-a;
      assert(correction<=c&&Math.abs(r)>d);
      return [correction,Math.abs(r),/Step passes, residual fails/];
    }
    case 'C03-CAP':{
      if(defense){
        assert(Math.max(a,b)<c);
        return [Math.max(a,b),c/2,/line, with smaller maximum/];
      }
      const first=Math.abs(a-b),second=Math.abs(c-a);
      assert(first>second);return [first,first-second,/quadratic is closer at this checkpoint/];
    }
    case 'C04-CAP':{
      if(defense){
        const bound=c*(a/b)**2;
        assert(c>d&&bound<=d&&b+1>e);
        return [bound,b+1,/Neither/];
      }
      let n=1;
      while(a/n**2>1)n++;
      assert.equal(b,n+1);return [n,n+1,/exactly at the cap/];
    }
    case 'C05-CAP':{
      const miss=Math.abs(d*c/b);
      return [miss,defense?miss-Math.abs(d/a):miss/d,defense?/Equal residual/:/weak direction/];
    }
    case 'C06-CAP':{
      if(defense){
        assert(b>a&&c>d);
        return [Math.log2(c/d),b-d,/sensitive to arithmetic precision/];
      }
      return [b/2,c-b/2,/higher precision/];
    }
    default:throw Error(code);
  }
}
test('2,160 capital transfers and advanced challenges across all 180 indices',()=>{
  let count=0;
  for(const m of missions.filter(m=>m!==bench))for(const stage of ['transfer','advanced'])for(let i=0;i<180;i++){
    const p=m[stage](i),got=p.questions.map(key),[a,b,label]=capital(m.id.slice(-7),p.scene,stage==='advanced');
    assert.deepEqual(got.slice(0,2),[a,b],m.id+' '+p.scene);
    assert.match(got[2],label);
    count++;
  }
  assert.equal(count,2160);
});
test('Focus bench across 30 settings including the zero-derivative stop',()=>{
  const configs=choices(bench);
  assert.equal(configs.length,30);
  for(const values of configs){
    const {model:a,ready,rows}=bench.experiment(values);
    const [y,calls,x0]=bench.controls.map(c=>+c.options[values[c.id]]);
    const root=Math.sqrt(y);
    assert.equal(a.B.length,calls-1);
    // The positive root identifies a dyadic cell at each refinement.
    for(const [j,estimate] of a.B.entries()){
      const cells=2**j;
      assert.equal(estimate,(Math.floor(root*cells)+.5)/cells);
      assert(Math.abs(root-estimate)<=.5/cells);
    }
    assert.equal(a.N.length,x0===0?1:1+calls/2);
    assert.equal(ready,x0!==0);
    if(x0===0)assert.match(Object.fromEntries(rows)['Newton · residual magnitude'],/zero slope/);
    else{
      // The local tangent through (p,p²−y) crosses the horizontal axis here.
      let p=x0;
      for(const x of a.N){check(x,p);p-=(p*p-y)/(2*p);}
    }
  }
});
test('Research briefs and defenses with exact-hit and insufficient-bound cases',()=>{
  let exact=0,uncertified=0,stops=0;
  for(const stage of ['transfer','advanced'])for(let i=0;i<180;i++){
    const p=bench[stage](i);
    const [lo,hi,y,q,bright,n,start,target]=numbers(p.scene);
    assert.equal(lo,0);assert.equal(q*q,y);assert(hi>=bright&&bright>q&&q>0);
    const [metric,budget,guarantee,sensitivity,log,decision]=p.questions.map(key);
    assert.match(metric,/Absolute distance/);
    assert.deepEqual(numbers(budget),[n+2,Math.floor((n+2)/2)]);
    let a=lo,b=hi,ceiling=(hi-lo)/2;
    for(let j=0;j<n;j++){
      ceiling/=2;
      const mid=(a+b)/2;
      if(mid*mid<y)a=mid;
      else if(mid*mid>y)b=mid;
      else a=b=mid;
    }
    assert.equal(guarantee,ceiling);
    assert(Math.abs((a+b)/2-q)<=ceiling);
    assert.equal(bright/q,10);
    assert.deepEqual(numbers(sensitivity),[1,2*q]);
    assert.match(log,start===0?/Zero derivative/:/residual and derivative calls/);
    assert.match(decision,ceiling<=target?/bracket certifies/:/bound alone is insufficient/);
    if(start===0)stops++;
    if(a===b)exact++;
    if(a===b&&ceiling>target)uncertified++;
  }
  assert.equal(stops,180);assert(exact>0&&uncertified>0);
});
test('All seven journals admit guided completion, transfer, subsequent defense and replay',()=>{
  let raw=null;
  const fake={getItem:()=>raw,setItem:(_,value)=>{raw=value}};
  const db=R.open(fake,PlanetLessons);
  assert.equal(missions.length,7);
  for(const m of missions){
    const act=e=>assert(db.act(m,e),m.id+' '+JSON.stringify(e));
    const check=()=>act({type:'check',answers:R.task(m,db.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
    act({type:'predict',idea:1,reason:0,confidence:1});
    for(const trial of m.trials){
      for(const [id,value] of Object.entries(trial.values))if(db.page(m).values[id]!==value)act({type:'set',id,value});
      act({type:'pin'});
    }
    assert(R.ready(m,db.page(m)),m.id);
    act({type:'guide'});check();act({type:'next'});check();act({type:'practice'});check();
    assert.equal(db.page(m).recalls,1);
  }
  const reload=R.open(fake,PlanetLessons);
  assert(!reload.locked());
  for(const m of missions)assert.deepEqual(reload.page(m),db.page(m));
});
