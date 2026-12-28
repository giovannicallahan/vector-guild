'use strict';
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/quantum-mechanics.js');
const modules=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U02-P06-')&&!m.id.endsWith('PROJECT'));
assert.equal(modules.length,24);
const numbers=s=>s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
function answers(country,scene,review){
  const [a,b,c,d,e,f]=numbers(scene);
  switch(country){
    case 1:{
      if(review){
        assert.equal(a-b,c-d);
        return [c-d,/count also depends/];
      }
      assert.ok(b<d&&c>d);
      return [a/c*e/f,/No electrons/];
    }
    case 2:{
      if(review){
        const variance=a/4;
        return [Math.sqrt(variance),(b-a/2)/Math.sqrt(variance)];
      }
      return [c*a/(a+b),c-d];
    }
    case 3:{
      if(review){
        const projected=scene.includes('original first')?a/b:scene.includes('original second')?c/d:Math.hypot(a/b,c/d);
        return [e*projected**2,/projection changes sign/];
      }
      const fraction=(1+Math.cos(a*Math.PI/90))/2;
      return [b*fraction,b*(1-fraction)];
    }
    case 4:{
      if(review){
        const g=(b-a)/2;
        return [g,(a/g-1)/2];
      }
      const gap=(d-c)*(d+c)*b;
      return [gap,gap/(a*a)];
    }
    case 5:{
      const p=b/c;
      if(review)return [a/p,a*p];
      const retained=a*p;
      return [retained*p+(a-retained)*(1-p),retained*p];
    }
    case 6:{
      if(review)return [100*a/b,/identical Z agreement/];
      assert.ok(b>0&&b<=a);
      return [a-b,/always-matching model is excluded/];
    }
  }
}
function assess(m,phase,round){
  const {scene,questions}=m[phase](round);
  const expected=answers(Number(m.id[10]),scene,phase==='advanced');
  assert.equal(expected.length,questions.length);
  return questions.map((q,i)=>{
    const x=expected[i];
    const value=typeof x==='number'?String(Number(x.toFixed(6))):q.options.findIndex(v=>x.test(v));
    assert.equal(R.grade(q,value),true,scene+' / '+q.ask+' / '+x);
    assert.equal(R.grade(q,typeof x==='number'?String(x+1):(value+1)%q.options.length),false);
    return value;
  });
}
let checked=0;
for(const m of modules.filter(m=>m.id.endsWith('CAP'))){
  for(const phase of ['transfer','advanced'])for(let i=0;i<100;i++)checked+=assess(m,phase,i).length;
}
assert.ok(checked===2400);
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
console.log('Verified',checked,'generated answer keys from 1200 Quantum Mechanics capital cases and restored',modules.length,'journals.');

const close=(observed,want,limit=1e-8)=>assert.ok(Math.abs(observed-want)<limit,observed+' versus '+want);
const square=x=>x*x;
const sum=q=>q.reduce((a,b)=>a+b,0);
const rootHalf=Math.SQRT1_2;
const axis=[[1,0],[0,1],[rootHalf,rootHalf],[rootHalf,-rootHalf]];
const dot=([a,b],[x,y])=>a*x+b*y;
let pairs=0;
for(const m of modules){
  const n=Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
  const [ca,cb]=m.controls;
  for(const [a,A] of ca.options.entries())for(const [b,B] of cb.options.entries()){
    const values={a,b},result=m.experiment(values),p=result.model;
    pairs++;
    assert.ok(result.ready&&result.rows.length);
    assert.doesNotMatch(m.draw({mode:'experiment',values,data:result}),/undefined|NaN|Infinity/);
    switch(n){
      case 11:close(p.count,+A>2.1?+B/2:0);if(+A>2.1)close(p.K,+A-2.1);break;
      case 12:close(p.gap,+A-B);close(p.wavelength*(+A-B),1240);break;
      case 13:close(p.L,1/A);close(Math.sin(p.theta),1/(A*B));break;
      case 14:close(p.bulk,B/6);close(p.counts,+A>2.5?B/(2*A):0);break;
      case 21:close(p.p,square(+A));close(p.x*p.x+p.y*p.y,p.p);break;
      case 22:close(p.A,b ? .5 :square(Math.cos(a*Math.PI/8)));break;
      case 23:close(p.p,square(+A/Math.hypot(+A,b+1)));break;
      case 24:close(p.prob,square(Math.cos(a*Math.PI/8)));close(p.count/p.n,p.rate);break;
      case 31:{
        const [x,y]=[[1,0],[-1,0],[0,1]][b];
        close(p.first,A*A/(A*A+1));close(p.plus,(square(+A+x)+y*y)/(2*(A*A+1)));break;
      }
      case 32:close(p.avg,p.x*p.u+p.y*p.v);close(p.norm,Math.hypot(p.u,p.v));break;
      case 33:close(p.plus,square(dot(axis[a],axis[2*b])));close(p.mean,2*p.plus-1);break;
      case 34:close(p.p,(1+Math.cos((A-B)*Math.PI/90))/2);break;
      case 41:close(p.p,square(Math.cos(Math.PI*A*B)));close(p.angle,-2*Math.PI*A*B);break;
      case 42:{
        const samples=3000;
        let area=0;
        for(let j=0;j<samples;j++)area+=square(Math.sin(Math.PI*A*(j+.5)/(4*samples)))/(2*samples);
        close(p.prob,area,1e-7);close(p.E,square(A/B));break;
      }
      case 43:{
        // Direct transfer through the barrier in units of incident wavenumber.
        const k=Math.sqrt(A/(1-A)),real=Math.cosh(+B),imag=(k-1/k)*Math.sinh(+B)/2;
        close(p.T,1/(real*real+imag*imag));
        assert.ok(p.T>0&&p.T<1);
        if(b>0)assert.ok(p.T<m.experiment({a,b:b-1}).model.T);
        if(a===2)close(p.T,m.experiment({a:0,b}).model.T);
        break;
      }
      case 44:{
        const energy=(index,width)=>square(index/width);
        close(Number.parseFloat(result.rows[0][1]),energy(+A+1,1)-energy(+A,1));
        close(Number.parseFloat(result.rows[1][1]),energy(+A+1,B)-energy(+A,B),.00006);break;
      }
      case 51:close(p.p,(1+(b?-1:1)*Math.cos(Math.PI*A/180))/2);break;
      case 52:close(Math.hypot(...p.diff),b===2?0:2);break;
      case 53:close(p.x*p.x+p.y*p.y+p.z*p.z,1);close(p.product**2,p.y*p.y+square(p.x*p.z));break;
      case 54:{
        // Difference between conditioning on the kept branch and the initial ensemble.
        const probability=(1+Math.cos(Math.PI*A/180))/2;
        const yesThenUp=square(probability),noThenUp=square(1-probability);
        close(p.keep,b===1?probability:1);
        close(p.joint,b===2?1:yesThenUp+(b===0?noThenUp:0));
        close(p.conditional*p.keep,p.joint);break;
      }
      case 61:close(sum(p.cells),1);close(p.cells[0],A*B);close(p.cells[0]+p.cells[1],+A);close(p.cells[0]+p.cells[2],+B);break;
      case 62:close(sum(p.cells),1);close(p.det**2,A*(1-A));close(p.purity,1-2*p.det*p.det);close(p.cells[b],+A);break;
      case 63:close(p.p,(1+Number(A)*Math.cos(Math.PI*b/2))/2);close(p.purity,(1+A*A)/2);break;
      case 64:{
        // Joint probabilities from the Pauli correlation tensor and zero local means.
        const correlation=b===0?1:b===1?[1,-1,0][a]:0;
        const expected=[1,-1,-1,1].map(sign=>(1+sign*correlation)/4);
        p.expected.forEach((x,j)=>{
          close(x,expected[j]);
          assert.ok(Number.isInteger(p.cells[j])&&p.cells[j]>=0);
          if(expected[j]===0)assert.equal(p.cells[j],0);
        });
        close(p.left,.5);close(p.right,.5);close(p.match,(1+correlation)/2);
        assert.equal(sum(p.cells),64);assert.equal(p.agree,p.cells[0]+p.cells[3]);break;
      }
    }
  }
}
const barrier=PlanetLessons['U02-P06-C04-T03'];
for(let i=0;i<100;i++){
  const first=barrier.transfer(i),second=barrier.advanced(i);
  const [through,n]=numbers(first.scene);
  const [factor,count]=numbers(second.scene).slice(-2);
  assert.equal(R.grade(first.questions[0],String(n-through)),true);
  assert.equal(R.grade(second.questions[0],String(count/factor**2)),true);
}
console.log('Verified',pairs,'control combinations plus 200 barrier cases.');
