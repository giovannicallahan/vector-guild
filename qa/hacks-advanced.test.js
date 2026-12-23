/* Arithmetic and scope checks for the advanced and standalone technique cards.
   Reconstruct answers from visible prompts, without calling a production checker.
   Run with node qa/hacks-advanced.test.js. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = {};
const ctx = vm.createContext({window:root});
for (const file of ['shell/catalog','gen-core','hacks/advanced','hacks/frontiers']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',file+'.js'),'utf8'),ctx,{filename:file});
}
const {VG_CATALOG:catalog,VGAdvanced:advanced,VGFrontiers:frontiers,Gen} = root;
assert.deepEqual(Object.keys(advanced).sort(),Object.keys(catalog).filter(key=>key!=='found').sort());
assert.deepEqual(Object.keys(frontiers).sort(),['chem','quantum']);
const exp = word => Number(word.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)));
const zeroTo = n => Array.from({length:n},(_,i)=>i);
const sum = xs => xs.reduce((s,x)=>s+x,0);
const textIsSafe = s => {
  assert.equal(typeof s,'string');
  assert.ok(s.trim());
  assert.doesNotMatch(s,/[<>]|NaN|undefined|Infinity|\$\{/);
};
const near = (a,b,msg) => assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-7,msg+' expected '+b+' got '+a);
const num = s => (s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
const signed = s => (s.replace(/−\s*/g,'-').match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);

// An ordered string can be counted by appending one symbol at a time.
// Track zero successes and exactly one separately from total strings.
function counts(n,symbols,noLeadingZero) {
  let none=1, once=0, all=1;
  for (let i=0;i<n;i++) {
    const options=symbols-Number(i===0 && noLeadingZero);
    all*=options;
    once=none+once*(options-1);
    none*=options-1;
  }
  return {all, none, once};
}
function answers(id,p) {
  const [a,b,c,d,e,f]=num(p);
  switch(id) {
    case 'LA09': {
      const det=a*d-b*c;
      return [det===0?'Yes':'No',det];
    }
    case 'LA24': {
      assert.equal(a,2);assert.equal(b,2);
      const x=p.includes('trace')?c-d:c/d;
      return [x,p.includes('trace')?x*d:x+d];
    }
    case 'C1-18': return [a-b*b,(b+a/b)/2];
    case 'C2-01': {
      const nums=signed(p), hi=nums.pop(), lo=nums.pop(), intercept=nums[1]||0;
      const F=x=>a*x**4/4+intercept*x;
      return [hi-lo,F(hi)-F(lo)];
    }
    case 'C2-03': {
      const k=exp(p.match(/([²³⁴⁵⁶]+) dx/)[1]);
      return [p.includes('Rewrite')?a/2:a/(k+1),k+1];
    }
    case 'C3-15': {
      const grad=[2*a*c,2*b*d];
      return [c===0?'All directions tie':`Along (${a}, ${b})`,Math.hypot(...grad)];
    }
    case 'C3-20': {
      // Simpson's rule on a quadratic or linear ring integrand is exact.
      const radial=p.includes('density '+b+'r'), density=r=>radial?b*r:b, ring=r=>2*r*density(r);
      return [radial?2:1,a*(ring(0)+4*ring(a/2)+ring(a))/6];
    }
    case 'P02': {
      const {all,none,once}=counts(a,b,false);
      return [all,p.includes('exactly')?once:all-none];
    }
    case 'P20': return [b*c/100,a*b*c/100];
    case 'ST01': {
      const total=a+b+c+d+e;
      return [total-5*f,total/5];
    }
    case 'L07': {
      assert.equal(b+c,a);
      return [`Both below ${b}, ${c} respectively`,b-1+c-1];
    }
    case 'D07': {
      const {all,none}=counts(a,c+1,p.includes('forbidden'));
      return [none,all-none];
    }
    case 'D11': {
      assert.equal(a,d);assert.equal(b,c);assert.notEqual(2*a,b);
      // Pascal's rule, one crew member at a time.
      let row=[1];
      for(let i=0;i<b;i++) row=[...row,0].map((x,j)=>x+(row[j-1]||0));
      return [Math.min(a,b-a),row[a]];
    }
    case 'N09': {
      const n=exp(p.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/)[0]), seen=new Set();
      let r=1;
      for(let i=1;i<=n;i++){r=(r*a)%10;seen.add(r)}
      return [seen.size,r];
    }
    case 'G-N1': return [a*b,a%2 && b%2?'Yes':'No'];
    case 'A02': {
      const values=zeroTo(c);
      return [0,b].map(y=>values.find(x=>(x+a)%c===y));
    }
    case 'O03': {
      const rate=(p.includes('−')?-1:1)*Math.log(2)/b;
      return [e/b,d*Math.exp(rate*e)];
    }
    case 'R04': return p.includes('ⁿ/n')?[a,a]:[a+b,a-b];
    case 'CX03': {
      const n=exp(p.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/)[0]), vals=signed(p);
      const x=vals.length===2?vals[0]:0, y=vals.at(-1);
      let re=1, im=0;
      for(let i=0;i<n;i++) [re,im]=[re*x-im*y,re*y+im*x];
      return [re,im];
    }
    case 'T05': return [a,b||1];
    case 'M11': {
      const energy=a*b*c-(d||0);
      return [energy,Math.sqrt(2*energy/a)];
    }
    case 'EM11':return [a+b,1/(1/a+1/b)];
    case 'EM02': {
      const right=p.includes('negative')?b:-b;
      return [right,a+right];
    }
    case 'W05': {
      const newSpeed=p.includes('medium')?b*2:b, newFreq=p.includes('medium')?a:a*2;
      return [b/a,newSpeed/newFreq];
    }
    case 'W11':return [b/c,a+(p.includes('higher')?1:-1)*b/c];
    case 'CH01':return [p.includes('H₂O')?a:2*a,3*a];
    case 'CH02': {
      const glucose=a/6, oxygenSupply=3*a;
      return [glucose,(oxygenSupply-6*glucose)/2];
    }
    case 'CH03': {
      const grams=p.includes(' g of molecules');
      const n=grams?b/a:b;
      return [grams?n:n*a,n*(p.includes('CO₂')?2:1)];
    }
    case 'QM01':return [p.includes('of A')?a*a:b*b,a*a+b*b];
    case 'QM02': {
      const [u,v,w,x]=signed(p), amp=u/v+w/x;
      return [amp*10,amp**2*100];
    }
    case 'QM03': {
      const up=Math.cos(b*Math.PI/360)**2, chance=p.includes('down')?1-up:up;
      return [100*chance,a*chance];
    }
    default:assert.fail('Missing independent solution for '+id);
  }
}
function prediction(id,n) {
  const sizes=['Lower','Equal','Higher'], signs=['Negative','Zero','Positive'];
  switch(id) {
    case 'LA09': return signs[Math.sign(2*n-8)+1];
    case 'LA24': return 12-n;
    case 'C1-18': return ((100+n)/10-10)/2;
    case 'C2-01':return signs[Math.sign(n*8)+1];
    case 'C2-03':return n/2;
    case 'C3-15':return n===90||n===270?'Level':n>90&&n<270?'Descend':'Climb';
    case 'C3-20':return n**2-(n-1)**2;
    case 'P02':return counts(2,7-n,false).none;
    case 'P20':return n*0.5;
    case 'ST01':return signs[Math.sign(47+52+55+49+52-5*n)+1];
    case 'L07':return ['Neither','P implies Q','Q implies P','Neither'][n-1];
    case 'D07':return String(n)+n;
    case 'D11':return `C(10, ${10-n})`;
    case 'N09':return Number(7n**BigInt(n)%10n);
    case 'G-N1':return [2,4,2,2,0,2,4,4,2,0][n-1];
    case 'A02':return zeroTo(7).find(x=>(n+x)%7===0);
    case 'O03':return 3*Math.exp(n*Math.log(2));
    case 'R04':return '1/'+n;
    case 'CX03':return ['1','i','−1','−i'][n%4];
    case 'T05':return n;
    case 'M11':return 'They tie';
    case 'EM11':return sizes[Math.sign(1/(1/6+1/n)-3)+1];
    case 'EM02':return ['Left','Zero','Right'][Math.sign(2-n)+1];
    case 'W05':return ['Shorter','Equal','Longer'][Math.sign(24/n-6)+1];
    case 'W11':return ['Largest','Intermediate','Zero','Intermediate'][n%4];
    case 'CH01':return n*2;
    case 'CH02':return n*6;
    case 'CH03':return 18*n/2;
    case 'QM01':return n*n===16?'Equal':n*n>16?'A':'B';
    case 'QM02':return Math.round(50*(1+Math.cos(n*Math.PI/2)))+'%';
    case 'QM03':return n===3?'Equal':Math.cos(n*Math.PI/6)>0?'Greater':'Less';
    default:assert.fail('Missing prediction for '+id);
  }
}
const ids=new Set();
let dials=0, draws=0;
for (const [realm,entries] of Object.entries({...advanced,...frontiers})) {
  assert.ok(entries.length,realm);
  for (const e of entries) {
    const {id,lesson,explore}=e;
    assert.match(id,/^[A-Za-z][A-Za-z0-9-]{0,39}$/);
    assert.ok(!ids.has(id),id); ids.add(id);
    if (realm in catalog) assert.ok(catalog[realm].some(row=>row[0]===lesson),id+' '+lesson);
    else assert.equal(lesson,'free');
    [e.title,e.hook,e.why,e.trap,e.example,...e.choices].forEach(textIsSafe);
    if(id==='D11'){
      // The worked example is available before q14 is solved. Its generator
      // uses 7–15 crew (seed 2 asks for C(10, 2)), and practice uses 5–14.
      const sizes=[...(e.example+' '+e.trap).matchAll(/C\((\d+),/g)].map(m=>Number(m[1]));
      assert.ok(sizes.length>=2 && sizes.every(n=>n<5||n>15),'D11 example overlaps a generated crew size');
    }
    assert.equal(new Set(e.choices).size,3);
    assert.ok(explore.min<=explore.start&&explore.start<=explore.max);
    for (let n=explore.min;n<=explore.max;n+=explore.step||1) {
      const p=explore.read(n);
      [p.question,p.explain,...p.options].forEach(textIsSafe);
      assert.equal(new Set(p.options).size,p.options.length,id+' repeated option at '+n);
      assert.match(p.visual,/<svg .*role="img".*aria-label="[^"]+"/);
      assert.doesNotMatch(p.visual,/NaN|undefined|Infinity|<script|<foreignObject| on\w+=|href=/i);
      const want=prediction(id,n), got=p.options[p.correct];
      if(typeof want==='number')near(Number(got),want,id+' dial '+n);
      else assert.equal(got,want,id+' dial '+n);
      if(id==='D11'){
        // The linked lesson asks for one of these counts, so no visible or spoken text may give it.
        const seen=(p.visual.match(/aria-label="[^"]*"|>[^<]+</g)||[]).join(' ');
        assert.doesNotMatch([e.hook,e.why,e.example,e.trap,p.question,...p.options,p.explain,seen].join(' '),/\b(?:45|120|210|252)\b/,'D11 count shown at '+n);
        assert.doesNotMatch(p.explain+seen,/\b1 (?:go|stay)\b/);
      }
      dials++;
    }
    const prompts=new Set();
    for (let r=1;r<=200;r++) {
      const q=e.draw(Gen.rng(17,'technique:'+id,r).int);
      [q.prompt,q.reason,q.solution,e.choices[q.choice]].forEach(textIsSafe);
      assert.deepEqual(q,e.draw(Gen.rng(17,'technique:'+id,r).int));
      const want=answers(id,q.prompt);
      if(id==='D11'){
        const [k,size]=num(q.prompt);
        assert.notEqual(size,10,'D11 must not reuse the dial’s crew size');
        assert.ok(!e.example.includes('C('+size+','),'D11 must not reuse the worked example');
        assert.equal(e.choices[q.choice],k>size-k?'Count who stays':'Count who goes',q.prompt);
      }
      assert.equal(q.fields.length,want.length);
      q.fields.forEach(([label,value,options],i)=>{
        textIsSafe(label);
        const msg=id+' '+q.prompt+' / '+label;
        if(options){
          assert.ok(Number.isInteger(value)&&value>=0&&value<options.length);
          options.forEach(textIsSafe);
          assert.equal(options[value],want[i],msg);
        }else near(value,want[i],msg);
      });
      prompts.add(q.prompt);
      draws++;
    }
    assert.ok(prompts.size>=15,id+' insufficient variety');
  }
}
assert.equal(ids.size,31);
console.log(`ok   ${ids.size} techniques in 18 campaign realms and two standalone subjects, ${dials} dial settings, ${draws} fresh-number draws checked independently`);
