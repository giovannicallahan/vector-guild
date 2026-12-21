/* Verify the Foundations dial states and derive both expected entries from
   the player-facing prompts, independently of the toolkit's arithmetic. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const window = {};
for (const name of ['gen-core','methods/found','methods/prob','hacks/found']) {
  const file = path.resolve(__dirname,'../game',name+'.js');
  vm.runInNewContext(fs.readFileSync(file,'utf8'),{window},{filename:file});
}
const entries = window.VGFoundTechniques;
const methods = window.VG_METHODS.found;
assert.doesNotMatch(methods.q39.join(' '),/⁻/);
assert.doesNotMatch(methods.q40.join(' '),/\btan\b/);
assert.match(window.VG_METHODS.prob.q30.join(' '),/68%.*95%.*99\.7%/);

const oracle = {
  F12:([a,b,c])=>[a-b+c,a-b],
  F14:([a,b,c])=>[100-a,a+b+c],
  F04:([,n])=>[Number(String(n)[0])+n%10,n*11],
  F05:([k,size,round])=>[round*size-k*size,k*size],
  F07:([n])=>[Math.trunc(n/4),25*n],
  F19:([n])=>[Math.floor(n/5),n%5],
  F21:([n,d])=>[Number(String(n).slice(d===4?-2:-3)),n%d],
  F26:([a,b,c])=>[c-(c/b)*a,(c/b)*a],
  F28:([a,b,c,d,unit])=>[unit/b*a,Math.sign(c/d-a/b)+1],
  F06:([p,b,share])=>[100/share,p*b/100],
  F37:([p,left])=>{const full=left*100/(100-p);return [full-left,full];},
  F38:([n,p],q)=>{
    const up=q.prompt.includes('goes up');
    const changed=n*(100+(up?p:-p))/100;
    return [changed,changed*(100+(up?-p:p))/100];
  },
  F40:([total,a,b])=>[total/(a+b),total*a/(a+b)],
  F48:([total,d],q)=>{
    const loads=[(total+d)/2,(total-d)/2];
    return q.fields[0][0].startsWith('Heavy')?loads:loads.reverse();
  },
  F52:([,factor,a,b])=>[a,b].map(k=>Array(k).fill(factor).reduce((x,y)=>x*y)),
  F10:([n,g])=>[n/g,(g*g+n)/(2*g)]
};
const predictions = {
  F12:()=>29, F14:n=>100-n, F04:n=>Math.floor(11*n/10)%10, F05:n=>240-(10-n)*24,
  F07:n=>n*25%100, F19:n=>n%5, F21:n=>(3700+n)%4, F26:n=>80-10*n,
  F28:n=>n===4?'Equal':n>4?'Tank A':'Tank B', F06:n=>'25% of '+n, F37:n=>2*n,
  F38:n=>(100*n+n*n)/100, F40:n=>(n+4)*9-36, F48:n=>24+n,
  F52:n=>Math.log2((2**n)*(2**n)),
  F10:n=>{const g=Math.round(Math.sqrt(n));return ((g*g+n)/(2*g)).toFixed(2);}
};
assert.deepEqual(Array.from(entries,e=>e.id).sort(),Object.keys(oracle).sort());
const plain = s => {
  assert.ok(typeof s==='string' && s.trim().length>0);
  assert.doesNotMatch(s,/undefined|NaN|Infinity|<\w|\^[\w(]/);
};
let dials=0, draws=0;
for (const e of entries) {
  assert.ok(methods[e.lesson],e.id);
  const {min,max,start,label,read}=e.explore;
  assert.ok(min<=start && start<=max && min<max);
  const lines=[e.title,e.hook,e.example,e.trap,e.why,label,...e.choices];
  assert.equal(new Set(e.choices).size,3);
  for (let n=min;n<=max;n++) {
    const {question,options,correct,explain,visual}=read(n);
    lines.push(question,...options,explain);
    assert.equal(new Set(options).size,3,e.id+' '+n);
    assert.equal(options[correct],String(predictions[e.id](n)),e.id+' '+n);
    assert.match(visual,/^<svg .*role="img" aria-label="[^"]+"/);
    assert.doesNotMatch(visual,/<script|on\w+=|(?:NaN|Infinity|undefined)|\b(?:x|y|width|height)="-/i);
    assert.ok(visual.endsWith('</svg>'));
    dials++;
  }
  const scenarios=new Set(), routes=new Set();
  for(let roll=1;roll<=250;roll++) {
    const rng=()=>window.Gen.rng(45,'technique:'+e.id,roll).int;
    const q=e.draw(rng());
    assert.deepEqual(q,e.draw(rng()),e.id+' must reproduce from seed and roll');
    scenarios.add(q.prompt);
    routes.add(q.choice);
    assert.ok(e.choices[q.choice]);
    lines.push(q.prompt,q.solution,q.reason);
    const expected=oracle[e.id](q.prompt.match(/\d+/g).map(Number),q);
    assert.deepEqual(Array.from(q.fields,f=>f[1]),expected,e.id+' '+q.prompt);
    for(const [name,value,options] of q.fields) {
      lines.push(name);
      assert.ok(Number.isSafeInteger(value) && value>=0);
      if(options) {
        assert.ok(options[value]);
        lines.push(...options);
      }
    }
    draws++;
  }
  assert.ok(scenarios.size>=15 && routes.size>=2,e.id+' needs varied examples and routes');
  lines.forEach(plain);
  if(Number(e.lesson.slice(1))<30)assert.doesNotMatch(lines.join(' '),/[²³⁰¹⁴⁵⁶⁷⁸⁹]|\bpowers?\b|√/,e.id);
}
console.log('PASS '+entries.length+' Foundations techniques, '+dials+' dial positions, '+draws+' fresh checks');
