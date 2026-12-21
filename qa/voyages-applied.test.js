/* Run with node qa/voyages-applied.test.js. Read the numbers a player sees
   and solve each stage independently, including the extreme parameter draws. */
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const window={MCVoyages:{other:true}};
const ctx=vm.createContext({window});
for(const key of ['gen-core','voyages/applied']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',key+'.js'),'utf8'),ctx,{filename:key});
}
assert.equal(window.MCVoyages.other,true);
const sum=xs=>xs.reduce((t,x)=>t+x,0);
const median=xs=>{
  const s=xs.slice().sort((a,b)=>a-b);
  return (s[Math.floor(xs.length/2)]+s[Math.ceil(xs.length/2)-1])/2;
};
const square=a=>a*a;
const numbers=s=>s.replaceAll('1,000','1000').match(/−?\d+(?:\.\d+)?/g).map(t=>Number(t.replace('−','-')));

// Rows follow lessons, columns follow the three individually worded stages.
const answers={
  geometry:[
    [(a,b)=>a+a+b+b,(a,b,c)=>2*(a+b)-c,(a,b,c)=>(a+b-2*c)/2],
    [(a,b)=>a*b,(a,b,c)=>a*b-c*c,(a,b,c,d)=>Math.ceil((a*b-c)/d)],
    [(a,b)=>a/2*b,(a,b)=>a/(b/2),(n,a,b,p)=>n*a*b/2*(1+p/100)],
    [(d,pi)=>pi*d,(r,n,pi)=>n*2*pi*r,(s,d,pi)=>s/(pi*d)],
    [Math.hypot,(c,a)=>Math.sqrt((c+a)*(c-a)),(a,b)=>a+b-Math.hypot(a,b)],
    [(a,b,h)=>a*b*h*1000,(v,a,b)=>100*v/(1000*a*b),(a,b,s,h,r)=>a*b*(h-s)*1000/r]
  ],
  risk:[
    [a=>100-a,(n,b)=>100-100*b/n,(n,b,c)=>100-100*(b+c)/n],
    [(p,n)=>p*n/100,(a,n)=>100*a/n,(n,m,p)=>n*m*p/100],
    [(a,b)=>a*b/100,(a,b)=>100-a*b/100,p=>100-p*p/100-(100-p)**2/100],
    [(a,p)=>a*p/100,(a,p,b)=>b+(a-b)*p/100,(a,p,c)=>(a-c)*p/100-c*(1-p/100)],
    [(n,a,b,both)=>a-both+b,(n,a,b,any)=>a-(any-b),(n,a,b,both)=>100*((a-both)+(b-both))/n],
    [(n,b)=>n-b,(n,p,f)=>n*p/100+f,(n,m,p)=>100/(1+2*m*p/(100*n))]
  ],
  data:[
    [(a,s,n)=>a+n*s,(a,b,n)=>(b-a)/n,(a,b,n,k)=>a+(b-a)*(n-k)/n],
    [(...x)=>sum(x)/x.length,(m,n,k,t)=>m*n-t,(n,a,m,b)=>a+(b-a)*m/(m+n)],
    [(...x)=>median(x),(...x)=>median(x),(...x)=>sum(x)/x.length-median(x)],
    [(a,b,n)=>n*a/b,(a,b,c,d,n)=>n*(a/b-c/d),(a,b,n)=>n*b/a],
    [(a,b)=>b-a,(a,b)=>100*(b/a-1),(p,n)=>100*n/(100+p)],
    [(a,b,p,q)=>(a*p+b*q)/100,(p,q)=>p/2+q/2,(n,a,b,p)=>(100*n-a*p)/b]
  ],
  quantum:[
    [(a,d)=>100*square(a/d),(a,d,n)=>n*square(a/d),(a,n)=>Math.sqrt(a/n)],
    [(a,b)=>square(Math.hypot(a,b)),(a,b,n)=>n*square(a/Math.hypot(a,b)),
      (a,b,c,n)=>n*(1-square(b/Math.hypot(a,b,c)))],
    [(a,r,b,s)=>100*square(a/r+b/s),(a,r,b,s,n)=>n*square(a/r+b/s),
      (a,r,b,s)=>100*(square(a/r+b/s)-square(a/r-b/s))],
    [(a,r,b,s)=>100*square(Math.hypot(a/r,b/s)),(a,r,b,s)=>100*(square(a/r+b/s)-square(a/r)-square(b/s)),
      (a,r,b,s,n)=>n*(square(a/r)+square(b/s)-square(a/r+b/s))],
    [(a,r,b,s)=>100*square(Math.hypot(a/r,b/s)),(a,r,b,s,n)=>n*square(Math.hypot(a/r,b/s)),
      (a,r,b,s,c,t)=>{
        assert.ok(a/r+b/s+c/t<=1+1e-10,'combined path magnitudes');
        return 100*square(Math.hypot(a/r-c/t,b/s));
      }],
    [n=>n,n=>n*.5,n=>n*.25]
  ]
};

// Model five physical wires with booleans. Keep the leading zeroes in each
// binary word. No bitwise operations from the production gates are reused.
function circuit(prompt,i,j) {
  const groups=prompt.match(/\d+/g);
  const wires=groups.filter(x=>x.length===5).map(word=>[...word].map(d=>d==='1'));
  const extra=groups.filter(x=>x.length<5).map(Number);
  const decimal=word=>word.reduce((n,b)=>2*n+Number(b),0);
  const [a,b,c]=wires, [k]=extra;
  if (i===0) return [decimal(a),decimal(a)+k,k-decimal(a)][j];
  if (i===1) {
    if (j===1) return 31-k;
    let out=a;
    for(let n=0;n<(j===2?k:1);n++) out=out.map(bit=>!bit);
    return decimal(out);
  }
  if (i===2) return decimal(a.map((bit,t)=>j===0?bit&&b[t]:j===1?bit||b[t]:(bit||b[t])&&c[t]));
  if (i===3) return decimal(a.map((bit,t)=>sum([Number(bit),Number(b[t]),j===2?Number(c[t]):0])%2===1));
  if (i===4) return decimal(a.map((bit,t)=>j===0?!(bit&&b[t]):j===1?!(bit||b[t]):!(bit&&b[t])!==c[t]));
  if (j===2) return k*32+decimal(a)-decimal(b);
  let carry=0;
  const result=[];
  for (let t=4;t>=0;t--) {
    const n=carry+Number(a[t])+Number(b[t]);
    result.unshift(n%2);
    carry=Math.floor(n/2);
  }
  assert.equal(carry,j);
  return decimal(result);
}

function readable(text) {
  assert.ok(typeof text==='string'&&text.trim().length>0);
  assert.doesNotMatch(text,/[<>]|NaN|undefined|Infinity|\$\{|\d+\.\d{4}/);
}
let checked=0;
for (const id of ['geometry','risk','data','circuits','quantum']) {
  const world=window.MCVoyages[id];
  [world.name,world.brief,world.goal].forEach(readable);
  assert.equal(world.lessons.length,6);
  world.lessons.forEach((lesson,i)=>{
    [lesson.title,lesson.tip,lesson.example].forEach(readable);
    const templates=new Set();
    for (let stage=0;stage<3;stage++) {
      const prompts=new Set(),results=new Set();
      for(let seed=0;seed<130;seed++) {
        const int=seed===0?a=>a:seed===1?(a,b)=>b:window.Gen.rng(seed,id,100*i+stage).int;
        const q=lesson.draw((lo,hi)=>{
          assert.ok(Number.isInteger(lo)&&Number.isInteger(hi)&&lo<=hi);
          return int(lo,hi);
        },stage);
        [q.prompt,q.label,q.solution].forEach(readable);
        const expected=id==='circuits'?circuit(q.prompt,i,stage):answers[id][i][stage](...numbers(q.prompt));
        assert.ok(Number.isFinite(q.answer)&&Math.abs(q.answer-expected)<1e-8,
          `${id} / ${i} / ${stage} · ${q.prompt} Expected ${expected}, got ${q.answer}`);
        assert.ok(q.solution.endsWith(' = '+q.answer+'.'),q.solution);
        assert.ok(q.answer>=0&&Math.abs(Math.round(100*q.answer)-100*q.answer)<1e-8);
        if (q.label.includes('%')) assert.ok(q.answer<=100);
        if (!seed) templates.add(q.prompt.replace(/\d+(\.\d+)?/g,'#'));
        prompts.add(q.prompt);results.add(q.answer);checked++;
      }
      assert.ok(prompts.size>=7&&results.size>=4,`${id} / ${i} / ${stage} has too little variety`);
    }
    assert.equal(templates.size,3,lesson.title);
  });
}
console.log(`PASS 5 applied worlds, 30 lessons, 90 stages, ${checked} independent prompt checks`);
