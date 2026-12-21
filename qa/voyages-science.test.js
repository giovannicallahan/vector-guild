/* Run with node qa/voyages-science.test.js. Read each question as presented
   and independently solve it using the units visible to the player. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const window={MCVoyages:{earlier:true}};
for (const file of ['gen-core','voyages/science']) {
  const filename=path.resolve(__dirname,'../game',file+'.js');
  vm.runInNewContext(fs.readFileSync(filename,'utf8'),{window},{filename});
}
assert.equal(window.MCVoyages.earlier,true);
const probability=percent=>percent/100;
const ratio=(a,b)=>100*a/b;
const kinetic=v=>v*v/2;
const kelvin=c=>c+273.15;
const stellarPeriod=(hours,factor)=>hours*Math.sqrt(factor**3);
const observed=(amp,other)=>Math.pow(amp/Math.hypot(amp,other),2);
const numbers=text=>Array.from(text.matchAll(/−?\d+(?:\.\d+)?/g),m=>Number(m[0].replace('−','-')));

// Each row follows one lesson. Arguments come only from the numeric readings
// in the prompt. Constants are taken from the corresponding model in the tip.
const solve={
  chem:[
    [n=>n+n,n=>n/4,(a,b)=>a+a+b],
    [(n,m)=>n*m,(m,g)=>m/g,(full,tare,g)=>(full-tare)/g],
    [(n,v)=>n/v,(v,c)=>v*c,(v,c,final)=>c/(final/v)],
    [n=>n/2,n=>2*n,(m,h2o,o2)=>m*o2/(2*h2o)],
    [n=>n/2,(h,o)=>2*Math.min(h/2,o),(h,o)=>h-2*o],
    [(a,b)=>ratio(b,a),(m,p)=>m*probability(p),(m,p,q)=>m*probability(p)*probability(q)]
  ],
  astro:[
    [t=>t*300000/1000,d=>d/300000,t=>t*300000/2000],
    [(angle,dist)=>dist*angle,(size,dist)=>size/dist,(a,b,d)=>(a*d)*(b*d)],
    [(f,k)=>f/k**2,(f,k)=>f/(1/k)**2,(f,k,area)=>(area*f)/k**2],
    [stellarPeriod,(t,k)=>stellarPeriod(t,1/k),(t,k,orbits)=>stellarPeriod(t*orbits,k)],
    [p=>1/(p*.001),d=>1000/d,shift=>2000/shift],
    [k=>100*probability(k)**2,(r,dip)=>Math.sqrt(r*r*probability(dip)),k=>50*probability(k)**2]
  ],
  heat:[
    [kelvin,k=>k-273.15,(c,rise)=>kelvin(c)+rise],
    [(m,c,dt)=>m*c*dt,(m,q,c)=>q/(m*c),(m,t,c,q)=>t+q/(m*c)],
    [m=>m*334,q=>q/334,(q,m)=>q+m*334],
    [(p,a,b)=>p*b/a,(p,t,q)=>t*q/p,(p,t,q)=>t*(q/p-1)],
    [(input,out)=>input-out,(work,kept)=>work-kept,(a,b,w)=>b-a+w],
    [(q,w)=>ratio(w,q),(hot,cold)=>ratio(hot-cold,hot),(hot,cold,q)=>q-q*cold/hot]
  ],
  fluid:[
    [(v,m)=>m/v,(v,d)=>v*d,(empty,full,v)=>(full-empty)/v],
    [(area,p)=>area*p,(f,area)=>f/area,(out,inside,a)=>out*a-inside*a],
    [d=>1000*10*d/1000,(p,d)=>p+10*d,(d,a,b)=>d+(b-a)/10],
    [v=>v*10,f=>f/10,(v,m)=>(10*v-10*m)/10],
    [(a,v)=>v*a,(a,v,b)=>v*(a/b),(m,t,a)=>m/(t*a)],
    [kinetic,(u,v)=>kinetic(u)-kinetic(v),(p,u,h,v)=>p+kinetic(u)-10*h-kinetic(v)]
  ],
  photons:[
    [(f,t)=>f*t,(cycles,t)=>cycles/t,(n,f,t)=>(n-f*t)/f],
    [f=>300000/f,w=>300000/w,(f,v)=>(300000-v)/f],
    [f=>f*414/100,e=>e*100/414,(a,b)=>(b-a)*414/100],
    [(n,e)=>n*e,(q,e)=>q/e,(n,e,p)=>n*e*probability(p)],
    [(e,w)=>e-w,(e,k)=>e-k,(initial,w,k)=>w+k-initial],
    [(a,b)=>a+b,(a,b)=>100*(a-b)**2,(a,b,n)=>n*(a+b)**2]
  ],
  qubits:[
    [(n,k)=>n-k,(k,n)=>ratio(k,n),(p,n)=>n-n*probability(p)],
    [a=>100*a*a,b=>100*(1-b*b),(a,b,n)=>n*observed(b,a)],
    [p=>100-p,(n,k)=>n-k,(p,flips,n)=>{
      let chance=probability(p);
      for(let i=0;i<flips;i++) chance=1-chance;
      return chance*n;
    }],
    [n=>n/2,(all,minus)=>all-minus,(plus,minus,zero)=>minus+zero/2],
    [(a,b)=>100*probability(a)*probability(b),(a,b,n)=>n*probability(a)*(1-probability(b)),(a,b)=>a+b-2*a*b/100],
    [n=>n/2,(all,x)=>all-x,(n,p,q)=>n*.5*probability(p)*probability(q)]
  ]
};
const plain=s=>{
  assert.ok(typeof s==='string'&&s.trim().length>0);
  assert.doesNotMatch(s,/[<>]|undefined|NaN|Infinity|\$\{|\d+\.\d{3}/);
};
let checked=0;
for (const [routeId,answers] of Object.entries(solve)) {
  const route=window.MCVoyages[routeId];
  [route.name,route.brief,route.goal].forEach(plain);
  assert.equal(route.lessons.length,6);
  assert.equal(new Set(route.lessons.map(l=>l.title)).size,6);
  for(const [i,l] of route.lessons.entries()) {
    [l.title,l.tip,l.example].forEach(plain);
    const types=new Set();
    for(let stage=0;stage<3;stage++) {
      const prompts=new Set(),values=new Set(),id=routeId+' '+i+' '+stage;
      for(let roll=0;roll<162;roll++) {
        const run=()=>{
          const int=roll===0?(a,b)=>a:roll===1?(a,b)=>b:window.Gen.rng(48,id,roll).int;
          return l.draw((lo,hi)=>{
            assert.ok(Number.isInteger(lo)&&Number.isInteger(hi)&&lo<=hi,id);
            return int(lo,hi);
          },stage);
        };
        const task=run();
        assert.deepEqual(task,run(),id+' must be reproducible');
        const {prompt,label,answer,solution}=task;
        [prompt,label,solution].forEach(plain);
        const nums=numbers(prompt),calc=answers[i][stage];
        assert.equal(nums.length,calc.length,id+' readings in '+prompt);
        const expected=calc(...nums);
        assert.ok(Number.isFinite(answer)&&answer>=0,prompt);
        assert.ok(Math.abs(expected-answer)<1e-8,id+' '+prompt+' expected '+expected+', got '+answer);
        assert.ok(Math.abs(100*answer-Math.round(100*answer))<1e-8,id+' keypad precision');
        assert.ok(numbers(solution).includes(answer),id+' answer missing in '+solution);
        if (label.includes('%')) assert.ok(answer<=100,prompt);
        if (routeId==='photons'&&i===5) assert.ok(nums[0]+nums[1]<=1+1e-10,prompt);
        prompts.add(prompt);
        values.add(answer);
        if (roll===0) types.add(prompt.replace(/\d+(?:\.\d+)?/g,'#'));
        checked++;
      }
      assert.ok(prompts.size>=8&&values.size>=6,id+' needs more variants');
    }
    assert.equal(types.size,3,l.title+' must change the task for each stage');
  }
}
console.log('PASS 6 science and quantum routes, 36 lessons, 108 task types, '+checked+' independent checks');
