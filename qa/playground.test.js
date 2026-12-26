/* Run with node qa/playground.test.js.
   Solve the printed questions independently, including both ends of every
   parameter range. Exercise the lab controls and their status messages too. */
'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const home=path.resolve(__dirname,'../game'),window={MCVoyages:{existing:true}},ctx=vm.createContext({window});
function run(name){
  vm.runInContext(fs.readFileSync(path.join(home,name+'.js'),'utf8'),ctx,{filename:name+'.js'});
}
for(const name of ['gen-core','voyages/playground','voyages'])run(name);
const {MCVoyages:routes,MCVoyage:engine}=window;
assert.equal(routes.existing,true,'leave other voyages alone');
delete routes.existing;
const nums=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);

const total=xs=>xs.reduce((sum,x)=>sum+x,0);
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const {max,min,ceil,floor,abs}=Math;
const solve={};


solve.garden=[
  [(l,g)=>1+l/g,(n,l)=>l/(n-1),(l,m,g)=>1+(l-m-m)/g],
  [(n,w,p)=>n*(w+p)-p,(l,n,p)=>(l+p)/n-p,(n,w,l)=>(l-n*w)/(n-1)],
  [(w,b,h,a)=>w*b+a*(h-b),(w,h,a)=>(w-a)*(h-a),(w,h,b,a)=>(w-a)*(h-b)],
  [(a,b,g)=>2*a+2*b-g,(a,b,g)=>a+b+b-g,(n,a,b)=>n*2*(a+b)-(n-1)*b],
  [(a,b,h)=>a*b*h,(a,b,v)=>v/a/b,(k,a,b,h,s)=>ceil(a*b*h*k/s)],
  [(a,h)=>a*h/2,(v,a)=>v*2/a,(v,n,h)=>v*2/n/h]
];


solve.tailor=[
  [(a,d)=>a+d+d,(h,d)=>h-d-d,(w,h,r)=>w*h+2*r*(w+h)+4*r*r],
  [w=>w*2,w=>w/2,(w,a,r)=>w*2+2*a-2*r],
  [(w,h,a,b)=>floor(w/a)*floor(h/b),(w,h,a,b)=>max(floor(w/a)*floor(h/b),floor(w/b)*floor(h/a)),(w,h,a,b)=>w*h-floor(w/a)*floor(h/b)*a*b],
  [(p,h)=>ceil(h/p)*p,(p,h)=>(p-h%p)%p,(n,h,p)=>n*h+(n-1)*((p-h%p)%p)],
  [(n,d)=>2*d*n,(w,n,d)=>w-2*n*d,(w,a,d)=>(w-a)/2/d],
  [(n,l,o)=>l+(n-1)*(l-o),(n,l,a)=>(n*l-a)/(n-1),(a,l,o)=>(a-o)/(l-o)]
];


solve.pantry=[
  [(a,b,c)=>a+b-c,(b,c,t)=>t-b+c,(a,c,t)=>t-a+c],
  [(a,b)=>a-b,(a,b,c)=>a-b+c,(a,b,d,z)=>b-(a-z-d)],
  [(x,y,a,b)=>floor(min(x/a,y/b)),(x,y,a,b)=>y-b*floor(min(x/a,y/b)),(n,a,b,x,y)=>max(0,n*a-x)+max(0,n*b-y)],
  [(a,g,b)=>ceil((g-a)/b),(a,c,g,b)=>ceil((g-a-c)/b),(a,c,b,g)=>(b-(g-a-c)%b)%b],
  [(a,b,c,n)=>min(b,max(0,n-a)),(a,b,c,n)=>a+b+c-n,(a,b,c,left)=>a+b-left],
  [(n,d)=>n-d,(n,d,m)=>n+m-d,(t,n,d)=>t+d-n]
];


solve.home=[
  [(w,a)=>(a-w)/2,(a,m)=>a-2*m,(a,b,w,h)=>a*(b-h)+h*(a-w)],
  [(a,b,x,y)=>b*(a-x)+x*(b-y),(a,b,v,y)=>(a*b-v)/y,(a,b,x,y,s)=>ceil((a*b-x*y)/s)],
  [(a,b,d)=>a*b-d,(a,b,d,n)=>(a*b-d)*n,(n,v,a,b)=>a*b-v/n],
  [(h,l)=>floor(l/h),(n,h,l)=>ceil(n/floor(l/h)),(a,w,h,l)=>ceil(ceil(a/w)/floor(l/h))],
  [(n,w,g)=>n*(w+g)-g,(a,n,w)=>(a-n*w)/(n+1),(a,n,g)=>(a-g)/n-g],
  [(s,p,n)=>s+p*n,(l,s,p)=>floor((l-s)/p),(n,p,t,all)=>all-n*p*t]
];


function bestFinish(...jobs){
  return min(...seq(2**jobs.length,i=>{
    const side=jobs.filter((_,j)=>i&(1<<j));
    if(jobs.length===4&&side.length!==2)return Infinity;
    return max(total(side),total(jobs)-total(side));
  }));
}
solve.schedule=[
  [(n,t,p)=>n*(t+p)-p,(n,t,a)=>(a-n*t)/(n-1),(a,t,p)=>(a+p)/(t+p)],
  [(a,s)=>ceil(a/s),(a,b,s)=>ceil(a/s)+ceil(b/s),(m,t,s)=>m*ceil(t/s)-ceil(m*t/s)],
  [(a,t)=>a-t,(t,a,d)=>a-d-t,(t,a,d,e)=>max(0,t+d+e-a)],
  [(a,b,c)=>max(a+b,a+c),(a,b,c,d)=>max(a+b+d,a+c+d),(a,b,c,p)=>max(a+b+p,a+c)-max(a+b,a+c)],
  [(a,c,b,d)=>min(c,d)-max(a,b),(a,c,b,d,e,f)=>min(c,d,f)-max(a,b,e),(a,c,b,d,k)=>floor((min(c,d)-max(a,b))/k)],
  [(a,b,c)=>max(a+b,c),(a,b,c)=>bestFinish(a,b,c),(a,b,c,d)=>bestFinish(a,b,c,d)]
];


const only=(tags,check)=>{
  const kept=tags.filter(check);assert.equal(kept.length,1);return kept[0];
};
const order=(...items)=>items.sort((a,b)=>a-b);
const exactly=(n,...truths)=>truths.filter(Boolean).length===n;
function trade(a,b,c,...moves){
  const arr=[a,b,c];
  for(const [i,j] of moves)[arr[i],arr[j]]=[arr[j],arr[i]];
  return arr;
}
solve.kennel=[
  [(a,b,c,x,y)=>a+b+c-x-y,(a,b,c,d,x,y,z)=>only([a,b,c,d],n=>![x,y,z].includes(n)),(a,b,c,x,y,z)=>{
    const tags=[a,b,c],pip=only(tags,n=>n!==x&&n!==y),fox=only(tags,n=>n!==pip&&n!==z);
    return only(tags,n=>n!==pip&&n!==fox);
  }],
  [(a,b,c)=>order(a,b,c)[1],(a,b,c)=>max(a,b,c),(a,b,c,d)=>order(a,b,c,d)[2]],
  [(x,t,a,b)=>x<t?b:a,(x,y,t,a,b)=>min(x,y)>t?a:b,(x,y,t,a,b)=>exactly(1,x>t,y>t)?a:b],
  [(a,b,c)=>trade(a,b,c,[0,2])[2],(a,b,c)=>trade(a,b,c,[0,1],[1,2])[1],(a,b,c)=>trade(a,b,c,[1,2],[0,1])[0]],
  [(a,b,c,x,y)=>only([a,b,c],n=>exactly(1,n>=x,n>=y)),
    (a,b,c,x,y,z)=>only([a,b,c],n=>exactly(1,n<x,n>y,n===z)),
    (a,b,c,d,x,y,z)=>only([a,b,c,d],n=>exactly(2,n>=x,n<=y,n===z))],
  [(a,b)=>a+b-1,(n,b)=>n+1-b,(n,a,b)=>n+1-b-a-1]
];


solve.mazes=[
  [(a,d,b)=>a+d+d+b,(a,t)=>(t-a)/2,(t,n,d)=>t+2*n*d],
  [(a,b,c,d)=>min(a+b,c+d),(a,b,c,d)=>abs(a+b-c-d),(t,a,b)=>t-a-b-1],
  [(a,d,b)=>a+2*d+b,(c,b,d)=>min(c,b+d+d),(h,b)=>floor((h-b)/2)],
  [(a,b,c)=>b+c,(a,b,c,k)=>k*(a+b+c)+a,(k,a,t,b)=>(t-(k+1)*a-k*b)/k],
  [(a,b,c,d,e,f)=>min(a+b+c,d+e+f),(a,b,c,d,e,f)=>abs(a+b+c-d-e-f),(a,b,d)=>abs(a+d-b)],
  [(a,b)=>a*b,(a,b,c,d)=>a*b+c*d,(a,b,c)=>a*b*c-c]
];


const ray=(a,b)=>seq(a,i=>i+1).filter(x=>x<=b).length;
solve.moves=[
  [(a,b)=>a+b-2,(a,b,c,d)=>a+b+c+d,(a,b,p)=>b-1+min(a-1,p-1)],
  [ray,(a,b,c)=>ray(a,b)+ray(a,c),(a,b,c,d)=>ray(a,b)+ray(a,c)+ray(d,b)+ray(d,c)],
  [(a,b)=>a+b-ray(a,b),ray,(a,b,c,d)=>a+b+c+d-ray(a,b)-ray(c,d)],
  [(m,lo,start,n)=>lo+(start-lo+n)%m,(lo,m,start,n)=>lo+(start-lo+n)%m,(lo,m,s,k,e)=>m*k+(e-s+m)%m],
  [(s,n,b)=>2*b-s-n,(s,b,e)=>2*b-s-e,(n,b,e)=>2*b-e-n],
  [(n,a)=>n-a,(n,a,b)=>n-a*b,(n,l,b)=>(n-l)/b]
];


const rise=(fn,...row)=>row.length===1?row[0]:rise(fn,...row.slice(1).map((x,i)=>fn(row[i],x)));
const sumTop=(...row)=>rise((a,b)=>a+b,...row);
solve.pyramids=[
  [(a,b)=>a+b,(t,a)=>t-a,(a,l,r)=>a+r-l],
  [(a,b,c)=>sumTop(a,b,c),(a,c,t)=>(t-a-c)/2,(a,b,t)=>t-sumTop(a,b,0)],
  [a=>sumTop(0,a,0,0),(a,b)=>sumTop(b,a,0,0),t=>t/sumTop(0,1,0,0)],
  [(a,b)=>a*b,(t,a)=>t/a,(a,b,c)=>rise((x,y)=>x*y,a,b,c)],
  [(a,b)=>abs(a-b),(a,b,c)=>rise((x,y)=>abs(x-y),a,b,c),(b,a)=>a+b],
  [(a,b)=>(a+b)/2,(a,b,c)=>sumTop(a,b,c)/4,(a,c,t)=>2*t-(a+c)/2]
];


const flips=(n,lit,k)=>k?flips(n,n-lit,k-1):lit;
function pairs(a,b,parity){
  const cards=seq(a+b,i=>i<a?1:0);
  return total(cards.map((v,i)=>cards.slice(i+1).filter(w=>(v+w)%2===parity).length));
}
function endPoints(n){
  let cells=[0];
  while(n--)cells=[...new Set(cells.flatMap(c=>[c-1,c+1]))];
  return cells;
}
function wall(w,h,r,c,changes){
  return seq(w*h,i=>Number(i%w<c)+Number(floor(i/w)<r)).filter(changes).length;
}
solve.parity=[
  [flips,(n,a,b,c)=>n-flips(n,a,b+c),(n,t,b)=>flips(n,t,b)],
  [(a,b)=>pairs(a,b,1),(a,b)=>pairs(a,b,0),(a,b)=>min(a,b)],
  [(a,b,c)=>a-c+b-c,(a,b,c,n)=>n-(a-c)-(b-c),(a,b,n)=>(a+b-n)/2],
  [n=>endPoints(n).length,n=>endPoints(n).filter(x=>x>=0).length,(n,d)=>only(seq(n+1,i=>i),left=>n-left-left===d)],
  [(w,h,r,c)=>wall(w,h,r,c,k=>k===2),(w,h,r,c)=>wall(w,h,r,c,k=>k===1),(w,h,r,c)=>wall(w,h,r,c,k=>k!==1)],
  [n=>n/2,(n,e)=>(n-e)/2,(n,p)=>n-p-p]
];


solve.mosaics=[
  [n=>n+n,(w,h)=>2*h*w,(t,w)=>t/2/w],
  [(a,b,t)=>t*a/(a+b),(a,b,t)=>t*b/a,(a,b,x,y)=>floor(min(x/b,y/a))*(a+b)],
  [(n,w,g)=>n*(w+g)-g,(l,n,w)=>(l-n*w)/(n-1),(a,b,w,g)=>a*w+(a-1)*g-b*w-(b-1)*g],
  [(a,d)=>a*a/(d*d),(k,a,d)=>k*a*a/(d*d),(a,n)=>Math.sqrt(a*a/n)],
  [(n,k,p)=>n-k+k*p,(n,t,p)=>(t-n)/(p-1),(n,a,t)=>1+(t-n)/a],
  [n=>6*n,n=>1+total(seq(n,i=>6*i+6)),(a,n)=>total(seq(n-a,i=>6*(a+i+1)))]
];


solve.stencils=[
  [(x,d)=>x+d,(x,y,a,b)=>x-a,(a,b,x)=>x+b-a],
  [(x,m)=>2*m-x,(a,b)=>(a+b)/2,(a,b,t)=>2*((a+b)/2+t)-a],
  [(y,d)=>y+d,(x,y,a,b)=>x+y-a,(x,y,b)=>x+b-y],
  [(d,k)=>d*k,(x,a,k)=>x+k*(a-x),(k,x,b)=>x+(b-x)/k],
  [(x,d,m)=>2*m-x-d,(x,m,d)=>2*m-x+d,(x,d,m)=>abs(2*m-(x+d)-(2*m-x+d))],
  [(a,b,h,c)=>c*h,(a,b,h,c)=>(a+b)*h-c*h,(a,b,h,c)=>(a+b-c-c)*h]
];


solve.colour=[
  [(a,b)=>a+b,(a,t)=>t-a,(a,b,t)=>max(0,a+b-t)],
  [(a,b)=>b-a,(r,g,b)=>3*max(r,g,b)-r-g-b,(r,g,b)=>total([r,g,b].map(x=>x-min(r,g,b)))],
  [(r,g,b,t)=>t-g,(r,g,b,t)=>total([r,g,b].map(x=>t-x)),(r,g,b,t)=>(t-g)-(t-b)],
  [(a,b)=>(a+b)/2,(n,a,b)=>total([...Array(n).fill(a),b])/(n+1),(n,a,t)=>t+n*(t-a)],
  [(a,t)=>a+(t-a)/2,b=>b-b/4,(t,b)=>b-(t-b)],
  [a=>a*.5,a=>a*.5*.25,b=>b/.25]
];


const bounce=n=>seq(n,i=>i+1).concat(seq(n-2,i=>n-i-1));
solve.animation=[
  [(t,f)=>t*f,(n,f)=>n/f,(n,m,t)=>(n+m)/t],
  [(a,b)=>b-a-1,(n,k)=>n*(k+1)-k,(n,m)=>(n-1)/(m-1)-1],
  [(a,b,t)=>(b-a)/t,(a,b,t,k)=>a+(b-a)*k/t,(a,b,t,x)=>(x-a)*t/(b-a)],
  [d=>d*.5**2,d=>d*.75**2,(d,p)=>d*(1-((p-1)/p)**2)],
  [n=>bounce(n).length,(n,k)=>bounce(n).length*k,(first,n,start,t)=>bounce(n)[t%bounce(n).length]],
  [(n,g)=>(n-1)*g,(n,g,t)=>n*g+t-g,(n,t,d)=>(t-d)/(n-1)]
];


function shellCount(n,t){
  let cells=0;
  for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(min(x,y,z,n-x-1,n-y-1,n-z-1)<t)cells++;
  }
  return cells;
}
solve.sculpture=[
  [(a,b,c,d)=>a+b+c+d,(t,a,c,d)=>t-a-c-d,(n,a,b,c)=>n*a+n*b+n*c],
  [n=>4*n+2,(n,k)=>6*n-2*k,(n,a)=>3*n-a/2],
  [n=>shellCount(n,1),(n,t)=>n**3-shellCount(n,t),(a,t)=>shellCount(a+2*t,t)],
  [n=>n*12,(a,b,h)=>4*a+4*b+4*h,(t,a,b)=>(t-4*a-4*b)/4],
  [(a,b,c)=>total([a,b,c].map(n=>n*n)),(k,a,b,c)=>k*a*a+b*b+c*c,(n,a,b)=>Math.sqrt(n-a*a-b*b)],
  [(a,b,c,d)=>a+b+c,(a,b,c,d)=>a*d+b*d+c*d,(a,b,c,d)=>a*d+b*d+c*d-a-b-c]
];


function clean(value){
  assert.ok(typeof value==='string'&&value.trim().length);
  assert.doesNotMatch(value,/[<>]|NaN|undefined|Infinity|\$\{|\d+\.\d{3}/);
}
const store={seed:()=>90183},ends=[()=>0,()=>1,t=>t%2,t=>1-t%2];
let draws=0,models=0,slots=0;
assert.deepEqual(Object.keys(routes).sort(),Object.keys(solve).sort());
for(const [id,checks] of Object.entries(solve)){
  const planet=routes[id];
  [planet.name,planet.brief,planet.goal].forEach(clean);
  assert.equal(planet.lessons.length,6);
  assert.equal(new Set(planet.lessons.map(l=>l.title)).size,6);
  const before=models;
  for(const [i,l] of planet.lessons.entries()){
    [l.title,l.tip,l.example].forEach(clean);
    const templates=new Set();
    for(let j=0;j<3;j++){
      const n=3*i+j,key=id+' v'+(n+1),expected=checks[i][j];
      const prompts=new Set(),answers=new Set(),images=new Set();
      for(let roll=-ends.length;roll<150;roll++){
        const draw=()=>{
          let t=0;
          const rng=window.Gen.rng(123,key,roll).int;
          return l.draw((a,b)=>{
            assert.ok(Number.isInteger(a)&&Number.isInteger(b)&&a<=b,key+' invalid integer draw');
            assert.ok(++t<100,key+' unbounded draw');
            return roll<0?(ends[-roll-1](t)?b:a):rng(a,b);
          },j);
        };
        const q=draw(),{prompt,label,answer,solution,pic,model}=q;
        const description=key+' · '+prompt;
        if(roll<=1)assert.deepEqual(q,draw(),description+' must be reproducible');
        const example=l.exampleFor(q);
        [prompt,label,solution,example].forEach(clean);
        assert.notEqual(nums(example).at(-1),answer,description+' needs a different worked example');
        const values=nums(prompt);
        assert.equal(values.length,expected.length,description);
        const correct=expected(...values);
        assert.ok(Number.isFinite(answer)&&answer>=0&&Math.abs(answer-correct)<1e-8,`${description} expected ${correct}, got ${answer}`);
        assert.ok(solution.endsWith(' = '+answer+'.'),description);
        assert.ok(Math.abs(100*answer-Math.round(100*answer))<1e-8,description+' unsuitable precision');
        assert.ok(engine.check(String(answer).replace('.',','),answer),description);
        assert.equal(engine.check(String(answer+1),answer),false,description);
        if(label.includes('%'))assert.ok(answer<=100,description);
        assert.ok(!!model!==!!pic,description+' needs one visual');
        const art=model||pic;
        clean(art.say);
        assert.ok(art.say.length<=(model?60:85),description+' long caption');
        images.add(JSON.stringify(art));
        if(roll===0){
          templates.add(prompt.replace(/\d+(?:\.\d+)?/g,'#'));
          if(model)models++;
        }
        prompts.add(prompt);answers.add(answer);draws++;
      }
      assert.ok(prompts.size>=8&&answers.size>=6,`${key} variety ${prompts.size} prompts, ${answers.size} results`);
      assert.ok(images.size>1,key+' picture ignores generated values');
      for(let roll=0;roll<12;roll++){
        const q=engine.draw(id,n,roll,store),next=engine.nextRoll(id,n,roll,store),retry=engine.draw(id,n,next,store);
        assert.ok(next>roll&&next<=roll+50,key);
        assert.notEqual(retry.prompt,q.prompt,key);
        assert.notEqual(retry.answer,q.answer,key);
      }
      slots++;
    }
    assert.equal(templates.size,3,l.title+' repeated task');
  }
  assert.ok(models>before,id+' should use a rotatable model');
}
console.log(`PASS ${Object.keys(solve).length} playground planets, ${slots} stages, ${models} with 3D models, ${draws} independent prompt checks`);


// Use actual lab definitions. Interact via the published control interface,
// not by changing the student's internal record or calling private helpers.
run('discovery/lab');
run('discovery/playground');
const speech=JSON.parse(fs.readFileSync(path.resolve(home,'../tools/voice/playground-lines.json'),'utf8'));
assert.equal(Object.keys(speech).length,90);
assert.equal(new Set(Object.values(speech)).size,90);
for(const id of Object.keys(solve))for(let i=1;i<=6;i++){
  const phrase=speech[`${id}/q0${i}`];
  clean(phrase);
  assert.doesNotMatch(phrase,/[^A-Za-z ’,?.!]/);
  assert.ok(phrase.split(/\s+/).length>=22&&phrase.split(/\s+/).length<=38);
}
let renders=0;
function lab(id){
  const experiment=window.MCDiscovery.get(id),state=experiment.init();
  clean(experiment.title);clean(experiment.goal);
  assert.notEqual(state,experiment.init());
  function show(){
    const buttons=new Map(),fields=new Map(),msgs=[],status=[],views=[];
    const ui={
      draw(markup,label,fn,gesture){
        assert.match(markup,/<(?:rect|path|circle)/);
        assert.doesNotMatch(markup,/undefined|NaN|Infinity|<script|on\w+=|\[object/);
        assert.ok(label&&String(label).trim().length,id+' missing description');
        assert.ok(!gesture||gesture==='tap'||gesture==='drag');
        views.push({markup,fn});
      },
      slider(key,name,min,max,step=1){
        clean(name);
        assert.ok(Number.isFinite(state[key])&&min<=state[key]&&state[key]<=max,id+' bad slider '+name);
        fields.set(key,{min,max,step});
      },
      number(key,name){clean(name);fields.set(key,{})},
      buttons(rows){for(const [text,fn,,disabled] of rows){
        clean(text);assert.equal(typeof fn,'function');if(!disabled)buttons.set(text,fn);
      }},
      read(t){clean(t);msgs.push(t)},
      note(t,tone){clean(t);status.push([t,tone])},
      animate(t,fn){buttons.set(t,()=>{for(const value of [0,.35,.8,1]){fn(value);show()}})}
    };
    experiment.render(state,ui);
    assert.equal(views.length,1,id);
    renders++;
    return {buttons,fields,msgs,status,...views[0]};
  }
  const result={
    show,
    click(label){
      const {buttons}=show();
      assert.ok(buttons.has(label),`${id} cannot click ${label} in ${Array.from(buttons.keys())}`);
      buttons.get(label)();show();return this;
    },
    input(key,v){
      const field=show().fields.get(key);
      assert.ok(field,id+' missing input '+key);
      if(field.step)assert.ok(v>=field.min&&v<=field.max&&(v-field.min)%field.step===0);
      state[key]=v;show();return this;
    },
    tap(x,y){show().fn(x,y);show();return this},
    tone(expected){
      const {status}=show();
      assert.equal(status.at(-1)?.[1],expected,id+' '+JSON.stringify(status));
      return this;
    },
    ok(){return this.tone('ok')},retry(){return this.tone('try')}
  };
  result.tone(undefined);
  return result;
}
// Exercise slider limits and touch corners on every model before the routes.
for(const id of Object.keys(solve)){
  const test=lab(id),first=test.show();
  for(const [key,range] of first.fields)if(range.step)test.input(key,range.max).input(key,range.min);
  if(first.fn)for(const x of [0,160,320])for(const y of [0,84,168])test.tap(x,y);
  assert.equal(lab(id).show().markup,first.markup,id+' should start fresh');
}

{
  const t=lab('garden').click('Check plot').retry();
  for(const [w,h] of [[6,4],[8,3],[7,6],[10,5],[9,4],[11,3]]){
    t.tap(40+20*w,28+20*h).click('Check plot').ok().click('New plot');
  }
  t.input('w',4).input('h',6).click('Check plot').ok();
}
{
  const t=lab('tailor');
  for(const [x,y] of [[2,1],[2,1],[1,2],[1,2],[2,1],[2,1]]){
    t.click('Check cut').retry().click('Upright row').click('Undo');
    for(let i=0;i<x;i++)t.click('Upright row');
    for(let i=0;i<y;i++)t.click('Turned row');
    t.click('Check cut').ok().click('New cloth');
  }
}
{
  const t=lab('pantry');
  for(const [a,b] of [[3,2],[2,5],[4,2],[5,3],[4,4],[6,1]]){
    t.click('Check shelf').retry().input('small',a).input('large',b).click('Check shelf').ok().click('New shelf');
  }
}
{
  const t=lab('home');
  for(const [n,w,g] of [[3,20,6],[4,14,8],[5,18,5],[2,32,12],[4,21,4],[3,26,9]]){
    t.click('Check spacing').retry().input('gap',g).tap(13+(g*2)*294/(n*w+(n+3)*g),84).click('Check spacing').ok().click('New wall');
  }
}
{
  const t=lab('schedule');
  for(const row of [[9,8,7,6,4],[12,11,8,7,5],[14,11,10,8,6],[8,6,5,4,3],[19,12,11,9,7],[13,10,9,8,7]]){
    t.click('Check finish').retry();
    const options=[{time:0,indexes:[]}];
    row.forEach((d,i)=>options.push(...options.map(o=>({time:o.time+d,indexes:[...o.indexes,i]}))));
    const sorted=options.sort((a,b)=>abs(total(row)-2*a.time)-abs(total(row)-2*b.time));
    for(const i of sorted[0].indexes)t.tap(35+61*i,28);
    t.click('Run shifts').click('Check finish').ok().click('New jobs');
  }
}


{
  const t=lab('kennel');
  const swaps=['Pip ↔ Fox','Fox ↔ Jo','Pip ↔ Jo'];
  for(const route of [[2],[0],[0],[0,1],[1],[2]]){
    t.click('Check tags').retry().click(swaps[2]).click('Undo').retry();
    for(const i of route)t.click(swaps[i]);
    t.click('Check tags').ok().click('New clue');
  }
}
{
  const t=lab('mazes'),step={U:'Up',L:'Left',R:'Right',D:'Down'};
  for(const path of ['DDDDRRRRRRUUUU','DDRRDDLLRRUUUURRDDRRUU','RRDDLLRRDDRRRRUULLUURR','RRRRDDRRUUDDDD','DRRDRRLLUURRRR']){
    t.click('Up').retry().tap(path[0]==='D'?20:50,path[0]==='D'?53:23).click('Undo').tone(undefined);
    t.click('Restart');
    for(const char of path)t.click(step[char]);
    t.ok();
    assert.match(t.show().status[0][0],/shortest/);
    t.click('Undo').tone(undefined).click('New maze');
  }
  for(const char of 'RRDDRRUURR')t.click(step[char]);
  t.retry();
  assert.match(t.show().status[0][0],/needs the star/);
}
{
  const t=lab('moves');
  for(const [deck,goal] of [[[2,3,7],10],[[5,6,8],7],[[4,7,9],8],[[3,5,9],9],[[3,6,10],11],[[2,4,11],9]]){
    let good=0;
    for(const a of deck)for(const b of deck)if(a!==b){
      const seq=[a,b,deck.find(c=>c!==a&&c!==b)];
      const last=seq.reduce((n,d)=>12-abs(12-n-d),4);
      for(const n of seq)t.click('Move '+n);
      t.click('Watch moves').tone(last===goal?'ok':'try');
      good+=last===goal;
      t.click('Undo').tone(undefined).click('Undo').click('Undo');
    }
    assert.ok(good>0&&good<6);
    t.click('New cards');
  }
}
{
  const t=lab('pyramids');
  for(let i=0;i<6;i++){
    t.click('Check stones').retry().click('Swap middle').click('Undo').retry();
    const [a,b,c,d,...upper]=[...t.show().markup.matchAll(/>(\d+)<\/text>/g)].map(m=>Number(m[1]));
    const [,top,pair]=t.show().markup.match(/Top (\d+).*First pair (\d+)/);
    assert.equal(upper.at(-1),a+3*b+3*c+d);
    const todo=[{base:[a,b,c,d],moves:[]}],seen=new Set();
    let done=false;
    for(const {base,moves} of todo){
      if(seen.has(String(base)))continue;
      seen.add(String(base));
      const [w,x,y,z]=base;
      if(w+x===+pair&&w+3*x+3*y+z===+top){
        done=true;
        for(const index of moves)t.click('Swap '+['left','middle','right'][index]);
        t.click('Build upward').click('Check stones').ok();
        break;
      }
      for(let j=0;j<3;j++){
        const next=[...base];[next[j],next[j+1]]=[next[j+1],next[j]];
        todo.push({base:next,moves:[...moves,j]});
      }
    }
    assert.ok(done);
    t.click('New stones');
  }
}
{
  const t=lab('parity');
  for(const switches of [[0,5],[2,3,4],[0,1,4,6],[1,5,6],[3,4,5],[0,2,7]]){
    const original=t.show().markup;
    t.tap(18,45).retry().click('Undo').tone(undefined);
    assert.equal(t.show().markup,original);
    t.click('Col 3').click('Col 3').retry();
    for(const i of switches)i<4?t.click('Row '+(1+i)):t.tap(50+33*(i-4),17);
    t.ok().click('New lights');
  }
}


{
  const t=lab('mosaics');
  for(const [corner,...offsets] of [[2,1,8,15],[5,2,4,9],[1,5,3,14],[4,3,1,2],[0,4,2,16],[3,2,10,5]]){
    t.click('Check stars').retry();
    ['one','two','three'].forEach((slot,index)=>{
      const ring=index+1;
      t.input(slot,((6+corner)*ring-offsets[index])%(6*ring));
    });
    t.click('Check stars').ok().click('Reset').tone(undefined);
    for(const ring of [1,2,3]){
      const angle=corner*2*Math.PI/6;
      t.tap(89+22*ring*Math.sin(angle),84-22*ring*Math.cos(angle));
    }
    t.click('Check stars').ok().click('New turn');
  }
}
{
  const t=lab('stencils');
  for(const [x,y,d] of [[7,6,1],[5,7,-1],[8,8,-1],[4,5,1],[8,4,1],[4,8,-1]]){
    const label=s=>s===1?'Counterclockwise':'Clockwise';
    t.click(label(-d)).tap(18+11*x,145-11*y).click('Check print').retry();
    t.click(label(d)).click('Check print').ok();
    for(let a=4;a<=8;a++)for(let b=4;b<=8;b++){
      t.input('pinX',a).input('pinY',b).click('Check print').tone(a===x&&b===y?'ok':'try');
    }
    t.click('New print');
  }
}
{
  const t=lab('colour');
  for(let i=0;i<6;i++){
    t.click('Check color').retry();
    const clue=t.show().msgs[0].toLowerCase();
    const [a,b,again,mid]=clue.match(/red|blue|green/g);
    assert.equal(a,again);
    const [sum,difference]=nums(clue);
    t.input(mid,sum/2).click('Check color').retry();
    t.input(a,(sum+difference)/2).input(b,(sum-difference)/2).click('Check color').ok().click('New color');
  }
}
{
  const t=lab('animation');
  for(const [cue,goal] of [[6,50],[4,25],[8,64],[9,75],[6,56.25],[8,40]]){
    const accepted=[];
    for(const mode of [1,2])for(let n=8;n<=24;n++){
      const fits=100*Math.min(cue,n)**mode===goal*n**mode;
      t.click(mode===1?'Steady':'Speed up').input('ticks',n).click('Launch comet').tone(fits?'ok':'try');
      if(fits)accepted.push([mode,n]);
    }
    assert.ok(accepted.length);
    if(cue===4)assert.deepEqual(accepted,[[1,16],[2,8]]);
    t.click('New shot').tone(undefined);
  }
}
{
  const t=lab('sculpture');
  t.tap(43,85).click('Add cube').click('Remove cube').click('Undo').click('Undo').click('Clear');
  for(const outline of [
    [0,0,1, 2,0,0, 0,1,0], // valid alternate to the authored first sculpture
    [1,0,0, 0,2,0, 0,0,3],
    [0,0,2, 1,0,1, 0,3,0],
    [3,0,2, 0,1,0, 2,0,1],
    [3,1,0, 0,1,1, 0,2,1],
    [2,0,0, 1,3,0, 0,0,3]
  ]){
    t.click('Check shadows').retry();
    for(const [i,n] of outline.entries()){
      t.input('row',1+Math.floor(i/3)).input('column',1+i%3);
      for(let j=0;j<n;j++)t.click('Add cube');
      assert.equal(t.show().buttons.has('Add cube'),n<3);
    }
    t.click('Check shadows').ok();
    const extra=outline.indexOf(0);
    t.input('row',1+Math.floor(extra/3)).input('column',1+extra%3).click('Add cube').click('Check shadows').retry();
    assert.match(t.show().status[0][0],/Both shadows match/);
    t.click('Undo').click('Check shadows').ok().click('New sculpture');
  }
}

console.log(`PASS ${Object.keys(solve).length} playground labs, ${renders} renders through touch, buttons, sliders and replay`);
