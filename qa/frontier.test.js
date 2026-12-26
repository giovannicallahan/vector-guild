/* Run with node qa/frontier.test.js.
   Solve the printed questions independently, including both ends of every
   parameter range. Exercise the lab controls and their status messages too. */
'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const home=path.resolve(__dirname,'../game'),window={MCVoyages:{existing:true}},ctx=vm.createContext({window});
function run(name){
  vm.runInContext(fs.readFileSync(path.join(home,name+'.js'),'utf8'),ctx,{filename:name+'.js'});
}
for(const name of ['gen-core','voyages/frontier','voyages'])run(name);
const {MCVoyages:routes,MCVoyage:engine}=window;
assert.equal(routes.existing,true,'leave other voyages alone');
delete routes.existing;
const nums=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
const portion=(a,b)=>100*a/b;
const total=a=>a.reduce((s,v)=>s+v,0);
const elapsed=(h,m,g,n)=>60*(g-h)+n-m;
const exactPrice=(n,cap,pack,single,extra=false)=>{
  let cost=Infinity;
  for(let i=0;i<=Math.ceil(n/cap);i++){
    const rest=n-i*cap;
    if(rest>=0||extra)cost=Math.min(cost,i*pack+Math.max(rest,0)*single);
  }
  return cost;
};
const solve={};
Object.assign(solve,{
  kitchen:[
    [(n,p)=>p*n,(m,n)=>m/n,(a,b,n)=>(b-a)/n],
    [(n,p,k)=>k/n*p,(m,n,p)=>n*p/m,(m,n,k,left)=>m*(k/n)-left],
    [n=>n/.25,n=>n*.25,(n,m)=>(n-.5*m)/.25],
    [(a,b,m)=>m/(1+b/a),(a,b,m)=>m+m*a/b,(m,a,b,n)=>m/(1+a/b)-n],
    [(c,n)=>Math.floor(n/c),(c,n)=>Math.ceil(n/c),(n,c)=>Math.ceil(n/c)*c-n],
    [(a,b)=>b-a,(a,b)=>a+b,(a,b,p)=>a-p-p-b]
  ],
  scale:[
    [(p,n)=>p*n,(a,b)=>b/a,(a,b,p)=>p*a+p*b],
    [(m,one,k)=>m*100*one/k,(a,one,k)=>a*k/one/100,(a,b)=>100/(b/a)],
    [(a,b,c)=>c*b/a,(a,b,c)=>c*a/b,(a,b,c,d)=>b*c/a+d+d],
    [(a,k)=>k**2*a,(a,k)=>a/k**2,(a,k)=>a*(k**2-1)],
    [(a,k)=>k**3*a,(a,k)=>a/k**3,(a,k,n)=>a*n*k**3],
    [(n,p)=>n*p/100,(p,n)=>n/(p/100),(n,p,q)=>n*p*q/10000]
  ],
  arena:[
    [(a,x,b,y)=>a*x+b*y,(n,a,x,b)=>(n-a*x)/b,(n,b,y,x)=>(n-b*y)/x],
    [(a,b)=>b-a,(b,a)=>b+1-a,(a,b,p)=>Math.ceil((b+1-a)/p)],
    [(n,m)=>m/n,(p,n)=>p*n,(m,n,t)=>(m-t)/n],
    [portion,(p,n)=>n*(1-p/100),(a,b,c,d)=>portion(a+c,b+d)],
    [(n,t)=>n*t-t,(n,a,t)=>n*(a+t)-t,(m,n,t)=>(m+t)/n-t],
    [(a,b)=>3*a+b,(n,b)=>(n-b)/3,(n,a,b)=>n+2*a-b]
  ],
  clocks:[
    [elapsed,elapsed,(h,m,g,n,p)=>elapsed(h,m,g,n)-p],
    [(h,m,g,n)=>elapsed(h,m,g+24,n),(h,m,n)=>(60*h+m+n)%1440,(h,m,g,n,p)=>elapsed(h,m,g+24,n)-p],
    [(h,m,w,a,b)=>elapsed(a,b,h,m)-w,(h,m,w,v,a,b)=>elapsed(a,b,h,m)-w-v,(h,m,d,v,w,a,b)=>elapsed(a,b,h,m)-d-v-w],
    [(g,n)=>n*g-g,(g,n)=>Math.ceil(n/g)*g-n,(g,n)=>Math.floor(n/g)+1],
    [(d,h,m)=>h+d+m/60,(d,h,m)=>h-d+m/60,(h,m,d)=>(h+d)%24+m/60],
    [(d,a,b)=>Math.max(a+d,b+d),(a,d,b)=>Math.abs(a-b-d),(a,d,b,t)=>Math.max(a+t,d+b+t)]
  ],
  market:[
    [(n,p)=>p/n,(a,b,c,d)=>d/c-b/a,(a,b,c)=>c*(b/a)],
    [(a,p)=>p*a/100,(a,p)=>a*(1-p/100),(a,b)=>100-portion(b,a)],
    [(n,m)=>Math.floor(m/(n+1)),(m,n)=>m-Math.floor(m/(n+1)),(p,n,m)=>p*(Math.floor(m/(n+1))*n+m%(n+1))],
    [(n,v,p)=>(n-v)*(1-p/100),(n,p,v)=>n-v-p*n/100,(n,p,v)=>p*v/100],
    [(n,c)=>c/n,(n,c,a)=>c/n+a,(t,a,b,n)=>(t-a-b)/n+a],
    [(n,m,a)=>a*n-m,(n,c,p,s)=>exactPrice(n,c,p,s),(n,c,p,s)=>exactPrice(n,c,p,s,true)]
  ]
});


// Count ordered outcomes directly, allowing either a single sum or two.
function ways(lo,hi,...targets){
  let matches=0;
  for(let a=lo;a<=hi;a++)for(let b=lo;b<=hi;b++)if(targets.includes(a+b))matches++;
  return matches;
}
const streakPoints=(a,d,n)=>n*(a+(n-1)*d/2);
const spread=items=>Math.max(...items)-Math.min(...items);
Object.assign(solve,{
  samples:[
    [(n,a)=>n-a,(n,d)=>n-d,(n,a,d)=>n-a+d],
    [portion,(p,n)=>n-n*p/100,(a,b,p)=>(a+b)/(p/100)],
    [(s,d,n)=>s+n*d-d,(s,d,m)=>1+(m-s)/d,(m,s,d)=>Math.ceil((1+m-s)/d)],
    [(p,n)=>p*n/100,(a,n,m)=>a*m/n,(a,n,k)=>k*(n-a)/a],
    [(a,b,c)=>a+c,(n,a,b)=>portion(a,n),(n,m,a)=>100-portion(m-a,n)],
    [(a,n,m)=>a*m/n,(n,a,m)=>m-a*m/n,(a,n,b,k,c,d)=>a*c/n+b*d/k]
  ],
  forecast:[
    [(a,b)=>Math.abs(a-b),(a,b,c,d)=>(Math.abs(d-b)+Math.abs(a-c))/2,(a,b,c)=>Math.abs(Math.abs(c-a)-Math.abs(c-b))],
    [(a,b,c)=>(a+b+c)/3,(x,a,b,c)=>(a+b+c)/3,(m,b,c)=>3*m-c-b],
    [(a,b)=>2*b-a,(a,b,d,n)=>a+(b-a)*(n+d)/d,(a,b,d,m)=>d*(b-m)/(a-b)],
    [(a,d)=>a-d,(a,b)=>(a+b)/2-a,(a,d,n)=>n-a-d],
    [(n,p,k)=>portion(k,n),(p,n,a)=>portion(a,n)-p,(n,p,a,m,q)=>q*(n+m)/100-a],
    [(a,b)=>(a+b)/2,(a,x,b,y)=>a+(b-a)*y/(x+y),(m,a,x,y)=>m+x/y*(m-a)]
  ],
  arcade:[
    [(n,a)=>portion(a,n),(n,p)=>n*p/100,(a,n,b)=>portion(a+b,n)],
    [(n,p)=>p*n/100,(n,w,p)=>p*n/100-w,(w,n,p)=>100*w/p-n],
    [(n,a)=>portion(a-1,n-1),(n,a)=>portion(a,n-1),(n,a,k,b)=>portion(a-k,n-k-b)],
    [(a,b,n)=>ways(a,b,n),(a,b,n)=>ways(a,b,n),(a,b,x,y)=>portion(ways(a,b,x,y),(b-a+1)**2)],
    [(n,p)=>n*(1-p/100),(n,p,q)=>n*(1-p/100)*q/100,(p,q)=>100-(100-p)*(100-q)/100],
    [(a,d,n)=>a+d*n-d,streakPoints,(a,d,n,m)=>streakPoints(a,d,n)+streakPoints(a,d,m)]
  ],
  quality:[
    [(a,b)=>a-b,(a,b)=>a+b,(a,b,c)=>c-b-a],
    [(a,b,c,d)=>spread([a,b,c,d]),(a,b,c,d,m)=>Math.min(a,b,c,d)+m,(a,b,c,d,m)=>spread([a,b,c,d,m])-spread([a,b,c,d])],
    [(n,p,q)=>n*p*q/10000,(n,p,q)=>n*p*(100-q)/10000,(p,q,n)=>n*10000/(p*q)],
    [(n,k,m)=>m*k/n,(a,n,m)=>m*(1-a/n),(n,a,p,b,q)=>n*(a/p-b/q)],
    [(a,b,c)=>c+a-b,(a,b,c)=>c+b-a,(a,b,c)=>c+a-b],
    [(a,n,m)=>(m-a)/n,(a,b,n,m)=>a+(b-a)/n*(n+m),(a,d,m)=>Math.ceil((m-a+1)/d)]
  ],
  trials:[
    [n=>n/2,(n,r)=>(n-r)/2,(x,y,m)=>(x-y+m)/2],
    [(a,b)=>a-b,(a,b,c,d)=>(a+c-b-d)/2,(a,b,c,d)=>(a+c-b-d)/2],
    [(a,n,b,m)=>portion(a,n),(a,n,b,m)=>portion(a,n)-portion(b,m),(a,n,m)=>a*m/n],
    [(a,b)=>a-b,(a,b,c,d)=>b+c-d-a,(a,b,c,x)=>c+x+b-a],
    [n=>n/2,(n,b)=>n/2-b,(a,b,c)=>(c+a-b)/2],
    [(a,n,b,m)=>a+b,(p,n,q,m)=>(p*n+q*m)/(n+m),(a,n,m,p)=>(n+m)*p/100-a]
  ]
});


function jumps(start,step,goal){
  let count=0,x=start;
  while(x<goal){x+=step;count++}
  return {count,x};
}
Object.assign(solve,{
  robots:[
    [(a,b)=>a+b,(n,l,r)=>n+r-l,(r,l,end)=>end+l-r],
    [(n,a)=>n+a,(n,a,b)=>n-b,(n,a,b,d)=>n+a-d],
    [(a,b,n)=>a*n,(r,a,b,n)=>r+b*n,(a,b,n)=>n*a+n*b],
    [(n,d)=>n+d+d,(n,d)=>n+d+d-n,(n,m)=>(m-n)/2],
    [(n,a,t,b)=>n*a+t*b,(p,n,a,t,b)=>p-(n*a+t*b),(p,t,b,a)=>(p-t*b)/a],
    [(a,b)=>a+b,(a,b,c)=>a+b-c,(a,b,c,d)=>a+b+c+d-Math.abs(a-c)-Math.abs(b-d)]
  ],
  loops:[
    [(a,b,m)=>m*a+m*b,(a,m,b)=>(a+b)*m-(a*m+b),(b,m,n)=>n/m-b],
    [(a,b,n)=>a+b*n,(a,n,b,d)=>a+n*b-n*d,(a,n)=>a*2**n],
    [(a,x,b,y,c,z,t)=>[[a,x],[b,y],[c,z]].filter(([k,m])=>m>=t).reduce((s,[k])=>s+k,0),
      (a,x,b,y,c,z,t)=>[[a,x],[b,y],[c,z]].filter(([k,m])=>m<=t).reduce((s,[k])=>s+k,0),
      (a,x,b,y,c,z,p,t)=>[[a,x],[b,y],[c,z]].reduce((s,[k,m])=>s+(m>=t?p:1)*k,0)],
    [(a,b)=>a*b,(a,b,c)=>a*b+a*c,(p,a,b,c)=>p*a*b+p*c],
    [(a,b,n)=>jumps(a,b,n).count,(a,b,n)=>jumps(a,b,n).count,(a,b,n)=>jumps(a,b,n).x-n],
    [(a,b)=>b-a+1,(a,b)=>b-a,(a,d,b)=>jumps(a,d,b).count+1]
  ],
  queues:[
    [a=>a+1,(a,b,c)=>a-b,(n,b,k)=>n-k-b],
    [(a,b)=>a*b,(a,b)=>a*b+b,(r,n,t)=>n*t+r],
    [(a,b,c)=>a-c+b,(a,n,b,c)=>a+n*b-n*c,(a,d,b)=>Math.max(0,Math.max(0,a-d)+b-d)+b],
    [(n,a)=>n-a,(n,a,b)=>Math.max(a+b-n,0),(n,a,b,c)=>Math.max(a-b+c-n,0)],
    [(n,t,m)=>Math.ceil(m/n)*t,(n,t,m)=>Math.ceil(m/n)*t,(m,n,t)=>(Math.ceil(m/n)-1)*t],
    [(a,b)=>a+b,(a,b,c)=>b+a+c,(r,n,b,t)=>r+n*t+b*t]
  ],
  pixels:[
    [(a,b)=>b*a,(a,b)=>a/b,(n,a,b)=>n*b*a],
    [(k,r,a)=>r*a,(a,b,c)=>a*b-2*c*b,(a,b,k,x)=>a*b*k*k-2*x*k*(a+b)+4*x*x],
    [(w,f,n)=>w-1-n+2*f,(w,f,n)=>w-1-n+2*f,(w,h,f,c,r)=>h-1-r+2*f],
    [(n,b)=>n*b,(a,b,c)=>a*b*c,(a,b,c,d)=>a*b+c*d],
    [(n,p,a)=>a+(n-a)*p/100,(n,p,a)=>a+(n-a)*p/100,(p,a,b)=>a+(b-a)/(p/100)],
    [(a,b,c)=>a+b+c,(n,b)=>n+n*b,(a,b,c,d,p)=>a+b+c+d-4*p]
  ],
  tables:[
    [(a,b,c)=>a+b,(a,b,c,d)=>a+c,(a,b,c,d)=>a+a+b],
    [(a,b)=>a-b,(a,b,c)=>a+b+b+c+c+c,(n,b,c)=>n-b*2-3*c+b+c],
    [(a,b)=>a+1,(x,a,y,b,z,c)=>[[x,a],[y,b],[z,c]].reduce((t,[s,n])=>t+(s>y?n:0),1),
      (b,y,a,x,c,z)=>[[x,a],[y,b],[z,c]].reduce((t,[s,n])=>t+(s>z?n:0),1)],
    [(a,b,c)=>a+c,(a,b,c,k)=>a*k+c*k,(a,k,c,b,m)=>a*k+c+b*m],
    [(n,m,b,a)=>a*n,(n,m,b,a)=>a*n+b*m,(n,b,a,t)=>(t-n*a)/b],
    [(n,a)=>n-a,(n,a,b)=>n-a-b,(n,a,b,c)=>n-a-b-c]
  ]
});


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
console.log(`PASS ${Object.keys(solve).length} frontier planets, ${slots} stages, ${models} with 3D models, ${draws} independent prompt checks`);


// Use actual lab definitions. Interact via the published control interface,
// not by changing the student's internal record or calling private helpers.
run('discovery/lab');
run('discovery/frontier');
const speech=JSON.parse(fs.readFileSync(path.resolve(home,'../tools/voice/frontier-lines.json'),'utf8'));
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
  const test=lab('kitchen');
  for(const [juice,water] of [[4,6],[3,9],[9,6],[8,4]]){
    for(let i=0;i<juice;i++)test.tap(37,57);
    for(let i=0;i<water;i++)test.click('+ Water');
    test.click('Serve').ok().click('Undo').click('+ Juice').click('Serve').retry().click('New order');
  }
}
{
  const test=lab('scale');
  test.click('Hang poster').retry();
  for(const [w,h] of [[15,9],[8,10],[12,8],[9,15]]){
    test.input('w',w).input('h',h).click('Hang poster').ok().click('New card');
  }
}
{
  const test=lab('arena');
  test.input('guess',24).click('Run the relay').retry().input('guess',30).click('Run the relay').ok();
  test.input('pass',1).tone(undefined).input('runners',6).input('leg',5).input('guess',35).click('Run the relay').ok();
}
{
  const test=lab('clocks');
  for(const [walk,gap,start,ride,show] of [[6,10,9,12,49],[8,12,6,13,51],[5,15,10,9,45],[9,8,7,8,53]]){
    const latest=Array.from({length:45},(_,j)=>j).filter(m=>{
      let departure=start;
      while(departure<m+walk)departure+=gap;
      return departure+ride<=show;
    }).at(-1);
    for(let j=latest-1;j<=latest+1;j++){
      test.input('leave',j).click('Leave at 17:'+String(j).padStart(2,'0')).tone(j===latest?'ok':'try');
    }
    test.click('New trip');
  }
}
{
  const test=lab('market');
  for(const [cap,pack,unit,n] of [[7,16,3,19],[6,14,3,14],[8,19,3,31],[5,13,4,12]]){
    const best=exactPrice(n,cap,pack,unit,true);
    for(let p=0;p<=6;p++)for(let s=0;s<=10;s++){
      const ok=p*cap+s>=n&&p*pack+s*unit===best;
      test.input('packs',p).input('singles',s).click('Check basket').tone(ok?'ok':'try');
    }
    test.click('New offer');
  }
}
{
  const test=lab('samples');
  for(const [start,gap] of [[2,4],[3,5],[1,3],[4,6]]){
    test.click('Check list').retry();
    for(let j=start;j<=24;j+=gap)test.input('cursor',j).click('Invite seat');
    test.click('Check list').ok().click('New draw');
  }
}
{
  const test=lab('forecast');
  for(const list of [[42,30,36,45,24,30,48],[18,33,39,21,42,27,36],[45,24,18,30,48,36,39]]){
    for(let j=3;j<list.length;j++){
      const answer=total(list.slice(j-3,j))/3;
      test.input('guess',answer+1).click('Open gate').retry().input('guess',answer).click('Open gate').ok();
      test.click(j===list.length-1?'New week':'Next day');
    }
  }
}
{
  const test=lab('arcade');
  for(const count of [3,6,2,7]){
    test.click('Spin twenty times').retry();
    for(let j=1;j<=count;j++)test.input('cursor',j).click('Toggle slice');
    test.click('Spin twenty times').ok().click('Spin twenty times').ok().click('New target');
  }
}
{
  const test=lab('quality');
  for(const batch of [[1,0,1,2,1],[0,1,1,2,1],[1,2,1,0,1]]){
    batch.forEach((answer,i)=>{
      const labels=['Too short','Fits','Too long'];
      test.click(labels[(answer+1)%3]).retry().click(labels[answer]).ok();
      test.click(i<4?'Next part':'Next batch');
    });
  }
}
{
  const test=lab('trials');
  for(const n of [8,10,6]){
    for(let j=0;j<=n;j++)test.input('first',j).click('Run test').tone(j===n/2?'ok':'try');
    test.click('New group');
  }
}
{
  const test=lab('robots');
  test.click('Left').click('Left').click('Forward').retry().click('Start over');
  // The six-column crossing ends at the same star in every maze.
  for(const route of ['FFLFFLFFRFFRFFFFFF','LFRFFLFFRFFLFFRFF','FLFFRFLFFRFFFF']){
    for(const letter of route)test.click(({F:'Forward',L:'Left',R:'Right'})[letter]);
    test.ok().click('Undo').click('Forward').ok().click('New maze');
  }
}
{
  const test=lab('loops');
  test.click('Print flag').retry();
  for(const [r,c,d] of [[4,5,1],[5,3,0],[3,6,1],[6,4,1]]){
    test.input('rows',r).input('cols',c).click(d?'Shift alternate rows':'Straight').input('guess',r*c);
    test.click('Print flag').ok().click('New flag');
  }
}
{
  const test=lab('queues');
  for(const pattern of ['112112','121211','112122']){
    test.click('Both booths').click('Undo');
    for(const n of pattern)test.click(n==='1'?'One booth':'Both booths');
    test.ok().click('New rush');
  }
}
{
  const test=lab('pixels');
  for(const cells of [[1,2,8,9,10,11,17,18,19,26,27,34,35],[0,1,8,10,16,17,18,19,24,26,32,33],[3,10,11,17,18,19,24,26,27,33,35]]){
    test.click('Check mirror').retry();
    for(const p of cells)test.input('x',8-p%8).input('y',1+Math.floor(p/8)).click('Toggle pixel');
    test.click('Check mirror').ok().click('New picture');
  }
}
{
  const test=lab('tables');
  for(const [which,amount] of [['ACD',35],['AC',44],['BD',55]]){
    test.input('guess',amount).click('Seal box').retry();
    for(const row of which)test.click('Row '+row);
    test.click('Seal box').ok().click('Next order');
  }
}
console.log(`PASS 90 spoken scripts, 15 interactive Discovery Labs, ${renders} lab renders`);
