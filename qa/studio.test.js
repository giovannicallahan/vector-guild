/* Run with node qa/studio.test.js.
   Solve the printed questions independently, including both ends of every
   parameter range. Exercise the lab controls and their status messages too. */
'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const home=path.resolve(__dirname,'../game'),window={MCVoyages:{existing:true}},ctx=vm.createContext({window});
function run(name){
  vm.runInContext(fs.readFileSync(path.join(home,name+'.js'),'utf8'),ctx,{filename:name+'.js'});
}
for(const name of ['gen-core','voyages/studio','voyages'])run(name);
const {MCVoyages:routes,MCVoyage:engine}=window;
assert.equal(routes.existing,true,'leave other voyages alone');
delete routes.existing;
const nums=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);

const total=xs=>xs.reduce((sum,x)=>sum+x,0);
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const triangle=n=>total(seq(n,i=>i+1));
function shared(a,b){
  const gcd=(x,y)=>y?gcd(y,x%y):x;
  return a*b/gcd(a,b);
}
const solve={
  folds:[
    [n=>2**n,n=>Math.log2(n),(m,n)=>m*2**n],
    [w=>w/2,(w,h)=>w/4,(n,w)=>w*2**n],
    [n=>n-1,n=>n+1,(n,k)=>k*n-n],
    [(n,k)=>k*n,(n,k)=>k/n,(a,n,b)=>n*(a+2*b)],
    [(a,b)=>2*b-a,(a,b)=>2*b-a,(a,b)=>(a+b)/2],
    [n=>4*n,n=>Math.ceil(n/4),(n,p)=>4*n+1-p]
  ],
  patterns:[
    [(n,k)=>k*n,(n,k)=>(k-1)%n+1,(n,k)=>Math.ceil(k/n)],
    [(a,p,n)=>a+p*n-p,(n,a,b)=>(b-a)/(n-1),(a,p,b)=>1+(b-a)/p],
    [n=>360/n,p=>360/p,(n,k)=>360*k/n],
    [(n,m)=>n+n+m,(n,m)=>(n-m)/2,(n,m)=>4*n+m],
    [n=>4*(n+1),(w,h)=>2*(w+h+2),(w,h,b)=>2*b*(w+h+2*b)],
    [triangle,(k,n)=>triangle(n)*k,(n,m)=>triangle(m)-triangle(n)]
  ],
  perspective:[
    [(a,k)=>a/k,(a,k)=>a*k,(d,a,b)=>d*a/b],
    [(n,a,b)=>n*b/a,(n,a,b)=>a*b/n,(n,a,b)=>a*(1-b/n)],
    [(a,b)=>(a+b)/2,(m,a)=>2*m-a,(a,b,k)=>(a+b+2*k)/2],
    [(a,b)=>b-a,(a,b,h)=>b*h/a,(h,a,b)=>h*b/a],
    [(a,b)=>b-a,(a,b,c)=>a+b-c,(a,b,c,d)=>a+b-c+d+d],
    [(a,b,t)=>a*t,(a,b,t)=>a*t-b*t,(a,b,x)=>x/(a-b)]
  ],
  rhythm:[
    [(n,k)=>k*n,(n,k)=>n/k,(a,n,b)=>a+n*b],
    [(n,k)=>n*k,(n,k)=>n/k,(n,k,m)=>n*k*m],
    [(n,m)=>n-m,(a,b,k)=>a*k+b*k,(n,m,k)=>(n*m-k)/n],
    [(b,t)=>t*b/60,(n,t)=>n*60/t,(n,b)=>n*60/b],
    [shared,(n,a,b)=>n+shared(a,b),(a,b,k)=>shared(a,b)*(k-1)],
    [(a,p,b,q)=>60*(a/p+b/q),(a,p,t,b,q)=>t+60*(a/p+b/q),(s,a,p,t,q)=>q*((s-t)/60-a/p)]
  ],
  harmony:[
    [(a,t)=>a/t,(a,t)=>a*t,(n,b)=>n/b],
    [a=>2*a,(n,a)=>a*2**n,(a,n)=>a/2**n],
    [x=>1.5*x,x=>x/1.5,x=>3*x],
    [x=>4*x/3,x=>2*x,x=>x/(1.5*4/3)],
    [x=>1.25*x,x=>x/1.2,x=>x/2],
    [(a,b)=>b-a,(t,a,b)=>t*b-t*a,(a,n,t)=>a+n/t]
  ]
};


// Enumerate actual covers for each strip length. A set bit marks the
// start of a domino. Adjacent starts would put two pieces in one cell.
const covers=seq(17,n=>{
  let count=0;
  for(let i=0;i<2**(n-1);i++)if(!(i&(i>>1)))count++;
  return count;
});
const tilings=(n,m,a,b,t)=>{
  assert.equal(covers[n],a);assert.equal(covers[m],b);
  return covers[t];
};
const plan=(w,h,a,b)=>((w-w%a)/a)*((h-h%b)/b);
const distance=(a,b,c,d)=>Math.abs(a-c)+Math.abs(b-d);
const hanoi=n=>n?2*hanoi(n-1)+1:0;
const edges=(w,h)=>2*w*h+w+h;
// Backwards induction for both versions of take-away. A win requires
// at least one move into a position where the opponent cannot win.
function move(limit,pile,lose=false){
  const wins=[lose];
  for(let n=1;n<=pile;n++){
    const choices=seq(Math.min(limit,n),i=>i+1).filter(k=>!wins[n-k]);
    if(n===pile){
      assert.equal(choices.length,1,'expected a unique winning move');
      return choices[0];
    }
    wins.push(!!choices.length);
  }
}
Object.assign(solve,{
  tiles:[
    [n=>n/2,n=>Math.floor(n/2),(n,m,r)=>m+2*n-2*(n-r)],
    [(a,b)=>2*a+3*b,(n,b)=>(n-3*b)/2,(n,m)=>m-2*n],
    [(a,b,r)=>Math.min(a-r,b),(a,b,r,s)=>(b-s)-(a-r),(n,a,b)=>2*Math.min(n-a,n-b)],
    [plan,(w,h,a,b)=>(w-w%a)*(h-h%b),(w,h,a,b)=>w*(h%b)+(w%a)*(h-h%b)],
    [(a,b)=>Math.abs(b-a),distance,(a,b,c,d)=>2*distance(a,b,c,d)],
    [tilings,(n,a,m,b,t)=>tilings(n,m,a,b,t),tilings]
  ],
  balance:[
    [(a,b)=>b-a,(a,b,t)=>t-a-b,(a,t,b)=>t-a+b],
    [(a,b)=>b/a,(a,b,t)=>(t-b)/a,(a,b,t,n)=>n*(t-b)/a],
    [(a,b,t)=>t/(a-b),(a,b,c,d)=>(d-b)/(a-c),(a,b,c,d)=>c*(d-b)/(a-c)+d],
    [(n,a,b)=>a*n+b,(n,a,b,t)=>t/(a*n+b),(n,a,b,t)=>t/(a+b/n)],
    [(m,a,b)=>m*a/b,(m,a,n)=>m*a/n,(m,a,b)=>m*(1-a/b)],
    [n=>n/3,n=>n/9,k=>3**k]
  ],
  squares:[
    [(a,b,c)=>a+b+c,(t,a,b)=>t-a-b,(a,b,c,d,e)=>a+b+c-d-e],
    [(n,m)=>n*m,(n,m)=>m/n,(n,m)=>(n-1)*m],
    [(c,t)=>2*c,(t,c,p)=>2*c-p,(p,q,r)=>p+q-r],
    [(t,c)=>5*c,(t,c)=>4*c,(t,a)=>a/5],
    [(t,a)=>3*(t/3+a),(m,t)=>t/m,(t,m,a)=>3*(t/3*m+a)],
    [(n,a,b)=>(a+b)/2,(n,a,b)=>n*(a+b)/2,(n,a,t)=>2*(t/n)-a]
  ],
  towers:[
    [hanoi,n=>2*hanoi(n),(n,k)=>hanoi(n)-k],
    [(n,m)=>hanoi(n-1),m=>Math.ceil(m/2),k=>k+k-1],
    [(n,m)=>Math.ceil(m/2),t=>Math.floor(t/2),k=>k+k-1],
    [m=>m+m+1,m=>Math.floor(m/2),m=>4*m+3],
    [(n,k)=>hanoi(n-k),(n,m)=>n-Math.log2(1+m),(n,k)=>hanoi(n)-hanoi(n-k)],
    [(n,t)=>n*t,(n,t,b)=>(n-1)*t+b,(s,n,t)=>s+t-n*t]
  ],
  matches:[
    [n=>edges(n,1),n=>(n-1)/3,(a,b)=>edges(a,1)+edges(b,1)],
    [n=>2*n+1,(n,m)=>2*(n+m)+1,(n,m)=>3*n-2*m-1],
    [(a,b)=>a*b+a,edges,(a,b)=>edges(a+1,b+1)-edges(a,b)],
    [(n,a,b)=>Math.floor(a*n/b),(n,a,b)=>a*n%b,(n,a,k,b)=>Math.floor((a*n+k)/b)],
    [move,(cap,n)=>n-move(cap,n),(cap,n,r)=>move(cap,n-r)],
    [(cap,n)=>move(cap,n,true),(cap,n)=>n-move(cap,n,true),(cap,k,t)=>1+(cap+1)*k+t]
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
console.log(`PASS ${Object.keys(solve).length} studio planets, ${slots} stages, ${models} with 3D models, ${draws} independent prompt checks`);


// Use actual lab definitions. Interact via the published control interface,
// not by changing the student's internal record or calling private helpers.
run('discovery/lab');
run('discovery/studio');
const speech=JSON.parse(fs.readFileSync(path.resolve(home,'../tools/voice/studio-lines.json'),'utf8'));
assert.equal(Object.keys(speech).length,60);
assert.equal(new Set(Object.values(speech)).size,60);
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
  const test=lab('folds');
  test.click('Punch & open').retry().click('Fold left').tap(34,65).click('Punch & open').ok().click('New card');
  for(const [across,down,x,y] of [[0,1,6,2],[1,1,3,1],[2,0,2,3],[2,1,1,2],[2,2,2,1]]){
    for(let i=0;i<across;i++)test.click('Fold left');
    for(let i=0;i<down;i++)test.click('Fold up');
    test.input('x',x).input('y',y).click('Punch & open').ok().click('New card');
  }
  test.click('Fold left').click('Fold left').click('Fold left').click('Fold up').click('Fold up').click('Punch & open').retry();
  test.click('Flatten').tone(undefined);
}
{
  const test=lab('patterns');
  test.click('Stamp the petals').click('Check fit').retry().input('n',6).input('angle',60).click('Check fit').ok();
  for(const [n,angle] of [[6,0],[8,20],[5,30],[9,10],[10,25],[12,5]]){
    test.input('n',n).input('angle',angle).click('Stamp the petals').click('Check fit').ok().click('New flower');
  }
}
{
  const test=lab('perspective');
  test.tap(20,100).click('Check edges').retry();
  for(const [x,y] of [[175,40],[125,65],[210,55],[145,30],[110,50],[190,75]]){
    test.input('x',x+5).input('y',y).click('Check edges').retry().tap(x,y).click('Check edges').ok().click('New road');
  }
}
{
  const test=lab('rhythm');
  test.input('end',24).click('Test stop').retry();
  for(const [a,b] of [[3,4],[4,6],[5,8],[6,9],[6,8],[4,7]]){
    const stop=shared(a,b);
    test.input('end',stop-1).click('Test stop').retry().input('end',stop).click('Run from the start').click('Test stop').ok().click('New periods');
  }
}
{
  const test=lab('harmony');
  for(const upper of [240,300,240,300,300]){
    test.input('hz',upper-5).click('Check ratio').retry().input('hz',upper).click('Check ratio').ok().click('New interval');
  }
}


// Solve every cut-out board by backtracking from the first empty cell.
function fill(blocked){
  const i=seq(20,k=>k).find(k=>!blocked.includes(k));
  if(i===undefined)return [];
  for(const j of [i+1,i+5]){
    if((j===i+1&&i%5===4)||j>=20||blocked.includes(j))continue;
    const more=fill([...blocked,i,j]);
    if(more)return [[i,j],...more];
  }
}
{
  const test=lab('tiles');
  test.tap(175,28).retry().tap(28,28).click('Undo last').tap(28,28).tap(65,28);
  for(const gaps of [[],[0,1,18,19],[0,4,11,17],[2,5,13,18],[1,4,6,13,15,18]]){
    const layout=fill(gaps);
    assert.ok(layout);
    for(const [i,j] of layout){
      test.click(j===i+1?'Right':'Down');
      if(i%2)test.tap(28+37*(i%5),28+37*Math.floor(i/5));
      else test.input('x',1+i%5).input('y',1+Math.floor(i/5)).click('Place or lift');
    }
    test.ok().click('New board');
  }
}
{
  const test=lab('balance');
  test.click('Weigh').retry().click('Name gem').retry().tap(31,93).tap(31,93).tap(31,93);
  // Always compare two equal parts of the surviving candidates. Read the
  // observed tip from the UI so the strategy is independent of the case.
  for(let card=0;card<9;card++){
    let suspects=seq(9,i=>i+1);
    while(suspects.length>1){
      const k=suspects.length/3,groups=[suspects.slice(0,k),suspects.slice(k,2*k),suspects.slice(2*k)];
      for(const n of groups[0])test.input('stone',n).click('Left');
      for(const n of groups[1])test.input('stone',n).click('Right');
      test.click('Weigh');
      const message=test.show().status.at(-1)[0];
      const i=message.includes('left pan')?0:message.includes('right pan')?1:2;
      suspects=groups[i];test.click('Clear pans');
    }
    test.input('stone',suspects[0]).click('Name gem').ok().click('New case');
  }
}
{
  const test=lab('squares');
  test.click('7').click('1').retry().click('Undo').tap(33,29).tap(119,72).ok().click('New square');
  for(const [i,list] of [[1,9,6,3],[8,4,6,7,5,2],[9,5,9,8,2,3,6,4]].entries()){
    for(const n of list)test.click(String((i+2)*n+i+1));
    test.ok().click('New square');
  }
}
// Both direct legal transfers and the hint path after an off-route move.
function transfer(n,from='A',to='C',spare='B'){
  return n?[...transfer(n-1,from,spare,to),[from,to],...transfer(n-1,spare,to,from)]:[];
}
{
  const test=lab('towers');
  test.tap(255,80).retry().tap(50,80).tap(255,80).click('Peg A').click('Peg C').retry().click('Undo');
  for(const n of [3,4,5]){
    for(const [a,b] of transfer(n))test.click('Peg '+a).click('Peg '+b);
    test.ok().click('Restart').click('Peg A').click('Peg B');
    let moves=0;
    while(test.show().status.at(-1)?.[1]!=='ok'){
      assert.ok(moves++<2**n,'hint loop');
      test.click('Hint');
      const message=test.show().status.at(-1)[0],match=/to ([ABC])\./.exec(message);
      assert.ok(match,message);test.click('Peg '+match[1]);
    }
    test.ok().click('Try '+(n===5?3:n+1)+' disks');
  }
}
{
  const test=lab('matches');
  for(const [start,cap,lose] of [[11,3,false],[15,3,true],[17,4,false],[19,4,true],[23,5,false],[21,5,true]]){
    // Opening errors can be punished even in the last-stick-loses variant.
    test.click('Take '+(move(cap,start,lose)===1?2:1));
    for(let t=0;t<start&&test.show().buttons.has('Take 1');t++)test.click('Take 1');
    test.retry().click('Replay');
    let pile=start;
    while(pile){
      const play=move(cap,pile,lose);
      test.click('Take '+play);
      const reply=nums(test.show().msgs[0])[1]||0;
      assert.ok(reply>=0&&reply<=cap&&reply<=pile-play);
      pile-=play+reply;
    }
    test.ok().click('New rule');
  }
}
console.log(`PASS all ${Object.keys(solve).length} studio labs, ${renders} renders with touch, keyboard and replay paths`);
