/* Run with node qa/systems.test.js. Work from the actual visible questions
   and compare to an independent calculation for each stage. Then operate each
   Discovery Lab through the same slider, drag, button and play callbacks as a phone. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const game=path.resolve(__dirname,'../game');
const labs=new Map(),window={MCVoyages:{earlier:true},MCDiscovery:{add(id,lab){
  assert.ok(!labs.has(id),'Duplicate lab '+id);labs.set(id,lab);
}}};
for(const file of ['gen-core','voyages/systems','voyages','discovery/systems']){
  const filename=path.join(game,file+'.js');
  vm.runInNewContext(fs.readFileSync(filename,'utf8'),{window},{filename});
}
assert.equal(window.MCVoyages.earlier,true);
delete window.MCVoyages.earlier;
const narration=require('../tools/voice/systems-lines.json');
const readings=text=>Array.from(text.matchAll(/−?\d+(?:\.\d+)?/g),m=>Number(m[0].replace('−','-')));
const pct=(a,b)=>100*a/b;
const {floor,ceil,min,max,abs}=Math;
const solve={
  storage:[
    [n=>n*1000,b=>b/1000,(s,b)=>s-b/1000],
    [(a,b)=>a+b,(a,b,n)=>a*n+b*n,(v,h,t,b)=>(v-h)/(t+b)],
    [(b,s)=>ceil(b/s),(n,s,o)=>n*s+o,(a,b,s)=>ceil(a/s)+ceil(b/s)],
    [(a,b)=>b-a,(b,n,s)=>n*s-b,(n,u,b)=>n*b-n*u],
    [(b,s)=>floor(b/s),(b,r,s)=>floor((b-r)/s),(r,b,s)=>(b-r)%s],
    [(a,n,b)=>n*b+a,(v,b,n)=>(v-b)/n,(n,b,u)=>n*b-b-(n-1)*u]
  ],
  compression:[
    [(b,s)=>b/s,(b,r)=>b/r,(n,b,r)=>n*b-n*b/r],
    [(a,n,k)=>a+n*k,(b,a,k)=>(b-a)/k,(a,n,k)=>a*(n-1)-n*k],
    [(a,c,b,d)=>a*c+b*d,(v,a,c,d)=>(v-a*c)/d,(a,c,b,d)=>(a*c+b*d)/(a+b)],
    [(a,b,c)=>a+b+c,(a,b,c)=>c-a-b,(b,c,d)=>d-b+c],
    [(v,x,y)=>abs(v-x)<abs(v-y)?x:y,(v,x,y)=>min(v-x,y-v),(n,v,x,y)=>n*min(v-x,y-v)],
    [(a,b,h)=>h/(a-b),(h,a,b)=>floor(h/(a-b))+1,(n,a,b,h)=>n*a-n*b-h]
  ],
  search:[
    [(n,p)=>n-p+1,(n,k)=>n-k,(n,p)=>n+n-p+1],
    [(a,b)=>(a+b)/2,(a,b)=>floor((a+b)/2),(a,n)=>floor((2*a+n-1)/2)],
    [(_a,b,m)=>b-m,(a,_b,m)=>m-a,(a,b)=>b-a-1],
    [(n,t)=>n/(2**t),(t,n)=>n*(2**t),(n,t)=>Math.log2(n)-t],
    [(v,x,y)=>v<(x+y)/2?x:y,(v,x,y)=>min(v-x,y-v),(v,x,y)=>abs(2*v-x-y)],
    [(s,n)=>ceil(n/s),(s,p,i)=>p+s*i-s,(s,n)=>(n-1)%s+1]
  ],
  graphics:[
    [n=>n-2,(m,n)=>m*n-m*2,(m,n,k)=>m*n+k*4-2*(m+k)],
    [(a,b)=>a*b+a+b+1,(n,b)=>n/(b+1)-1,(a,b)=>3*a*b-a-b-1],
    [(x,k,d)=>k*x+d,(k,t,x)=>(x-t)/k,(x,k,t)=>(x+t)*k-(x*k+t)],
    [(w,d,f)=>w*(f/d),(w,p,f)=>f*w/p,(w,d,m,f)=>f*w/(d-m)],
    [(b,a,t)=>min(a-t,b-t),(a,b)=>b-a,(b,t,a)=>min(a,b-t)],
    [n=>1000/n,(n,u)=>1000/n-u,(n,a,b)=>a+b-1000/n]
  ],
  network:[
    [(n,r)=>n/r,(b,r)=>b/(r/8),(r,t)=>t*r/8],
    [(d,v)=>d/v,(v,t)=>t*v/2,(t,d,v)=>d/v+t],
    [(b,s)=>ceil(b/s),(b,s,h)=>ceil(b/s)*h,(b,s,h)=>b+ceil(b/s)*h],
    [(a,b,c,t)=>min(a*t,b*t,c*t),(a,b,c,n)=>max(n/a,n/b,n/c),(a,b,c,n)=>max(n-a,n-b,n-c)],
    [(a,b)=>a+b,(n,a,b)=>n-a-b,(n,a,b,d)=>n*a+n*b+(n-1)*d],
    [(n,l)=>l+n-1,(n,l,t)=>t*l+t*(n-1),(l,t,s)=>s/t-l+1]
  ],
  sailing:[
    [(v,t)=>t*v,(d,v)=>d/v,(d,t,p)=>d/(t-p)],
    [(v,c)=>v+c,(v,c,t)=>t*v-t*c,(d,t,c)=>(d+t*c)/t],
    [(v,t)=>t*v/60,(d,t)=>60*d/t,(d,r,w)=>60*d/r+w],
    [(l,p)=>l*p/100,(n,l,p)=>n*l*p/100,(d,_l,p)=>100*d/p],
    [(n,d)=>n*d-d,(n,t,d)=>n*(t+d)-d,(n,a,t)=>(a-n*t)/(n-1)],
    [(v,w,t)=>w*t-v*t,(d,v,w)=>d/(w-v),(v,t,w)=>t*w/(w-v)]
  ],
  rail:[
    [(a,n,l)=>a+n*l,(n,l,a,d)=>a+n*l+n*d,(b,a,l,d)=>(b-a)/(l+d)],
    [(d,v)=>d/v,(t,v)=>t*v,(a,b,t)=>a/t+b/t],
    [(l,d)=>l+d,(l,v,d)=>l/v+d/v,(l,t,v)=>v*t-l],
    [(t,n,w)=>t+n*w,(n,t,w)=>(n-1)*t+(n-2)*w,(n,t,v)=>(t-n*v)/(n-1)],
    [(g,n)=>n*g-g,(n,t)=>t/(n-1),(g,t)=>floor(t/g)+1],
    [(t,g)=>ceil(t/g),(t,g)=>ceil(t/g),(n,g,t)=>n*g-t]
  ],
  cities:[
    [pct,(p,a)=>a*p/100,(p,a,b)=>a*(1-p/100)-b],
    [(n,a)=>a*n,(n,a,l)=>a*n/l,(r,l,a)=>r*l/a],
    [(p,a)=>p/a,(a,d)=>d*a,(n,a,m,b)=>(n+m)/(a+b)],
    [(h,v)=>h*v,(x,y,w)=>w*x+w*(y-w),(h,x,v,y,w)=>w*x*h+w*(y-w*h)*v],
    [pct,(t,p)=>t*(1-p/100),(a,b,c)=>100*(a+b)/(a+b+c)],
    [(a,b,k)=>a*k+b*k,(s,a,b)=>s/(a+b),(a,b,k,s)=>k*a+k*b-s]
  ],
  survey:[
    [(d,n)=>d/n,(d,n,m)=>m*d/n,(d,n,x)=>n*x/d],
    [(a,b)=>a-b,(a,b)=>a-b,(h,a,b)=>h+a-b],
    [(a,b)=>b-a,(a,x)=>a+x,(a,b)=>(a+b)/2],
    [(a,b)=>(a+b)/2,(a,b,d,c)=>d*(c-a)/(b-a),(a,b,d,x)=>b-(b-a)*(d-x)/d],
    [(a,b)=>a/2+b/2,(a,b,d)=>a*d/2+b*d/2,(a,b,s)=>2*s/(a+b)],
    [(a,b,c,d)=>(a+b)*d/2+(b+c)*d/2,(a,b,c,d,e)=>a*d/2+b*(d+e)/2+c*e/2,(d,s,a,c)=>s/d-(a+c)/2]
  ],
  logistics:[
    [(w,s)=>floor(w/s),(w,d,s)=>floor(w/s)*floor(d/s),(w,d,h,s)=>floor(w/s)*floor(d/s)*floor(h/s)],
    [(s,b,m)=>min(s,floor(b/m)),(s,b,m)=>max(s-floor(b/m),0),(s,b,m)=>b-m*min(s,floor(b/m))],
    [(v,s)=>ceil(v/s),(v,s)=>ceil(v/s)*s-v,(a,b,s)=>ceil(a/s)+ceil(b/s)],
    [(v,a,b)=>v+a-b,(a,b,n)=>n-a+b,(n,a,b,c,d)=>n+a+c-b-d],
    [(m,d)=>d*m,(t,d,b)=>t/(d-b),(m,d,p,e)=>(d+e)*m-p*e],
    [(r,t,a,b)=>floor(min(a/r,b/t)),(r,t,a,b)=>a-r*floor(min(a/r,b/t)),(n,r,t,a,b)=>max(0,n*r-a)+max(0,n*t-b)]
  ]
};
const plain=text=>{
  assert.ok(typeof text==='string' && text.trim().length);
  assert.doesNotMatch(text,/[<>;]|NaN|undefined|Infinity|\$\{|\d+\.\d{3}| +[?.]|  /);
};
const untouched=structuredClone(narration);
const titles=new Set();
let checks=0,pics=0,models=0;
assert.deepEqual(new Set(Object.keys(window.MCVoyages)),new Set(Object.keys(solve)));
assert.equal(Object.keys(solve).length,10);
assert.equal(Object.keys(narration).length,60);
assert.equal(new Set(Object.values(narration)).size,60);
for(const [id,answers] of Object.entries(solve)){
  const data=window.MCVoyages[id];
  [data.name,data.brief,data.goal].forEach(plain);
  assert.equal(data.lessons.length,6);
  for(const [i,l] of data.lessons.entries()){
    [l.title,l.tip,l.example].forEach(plain);
    if(l.givens)plain(l.givens);
    assert.ok(!titles.has(l.title),'Repeated title '+l.title);
    titles.add(l.title);
    const line=narration[id+'/q0'+(i+1)];
    plain(line);
    assert.doesNotMatch(line,/[^a-zA-Z.?, ’]/);
    assert.ok(line.split(' ').length>=22 && line.split(' ').length<=38,line);
    const templates=new Set();
    for(let stage=0;stage<3;stage++){
      const key=id+' '+l.title+' '+stage, solver=answers[i][stage],prompts=new Set(),values=new Set(),visuals=new Set();
      const pos=i*3+stage;
      for(let roll=0;roll<164;roll++){
        const rng=window.Gen.rng(721,key,roll);
        let draws=0;
        const q=l.draw((lo,hi)=>{
          assert.ok(++draws<30 && Number.isInteger(lo) && Number.isInteger(hi) && lo<=hi,key+' invalid random range');
          if(roll<4)return [lo,hi,draws%2?lo:hi,draws%2?hi:lo][roll];
          return rng.int(lo,hi);
        },stage);
        const {prompt,label,answer,solution,pic,model}=q;
        [prompt,label,solution].forEach(plain);
        const nums=readings(prompt);
        assert.equal(nums.length,solver.length,key+' has unexpected readings in '+prompt);
        const expected=solver(...nums);
        assert.ok(Number.isFinite(answer) && Math.abs(expected-answer)<1e-8,key+' '+prompt+' expected '+expected+', got '+answer);
        assert.ok(Math.abs(100*answer-Math.round(100*answer))<1e-8,key+' keypad precision');
        if(label.includes('%'))assert.ok(answer>=0 && answer<=100,prompt);
        assert.equal(readings(solution).at(-1),answer,key+' '+solution);
        assert.ok(window.MCVoyage.check(String(answer),answer));
        assert.ok(!window.MCVoyage.check(String(answer+.01),answer));
        const ex=l.exampleFor(q);
        plain(ex);
        assert.ok(!readings(ex).includes(answer),key+' live number in example '+answer+' in '+ex);
        assert.notEqual(!!pic,!!model,key+' needs one visual');
        const visual=pic||model;
        plain(visual.say);
        assert.ok(visual.say.length<=(pic?85:60),visual.say);
        prompts.add(prompt);values.add(answer);visuals.add(JSON.stringify(visual));
        if(!roll){
          templates.add(prompt.replace(/−?\d+(?:\.\d+)?/g,'#'));
          if(model)models++;else pics++;
        }
        if(roll<8){
          const V=window.MCVoyage,storage={seed:()=>719};
          const draw=n=>V.draw(id,pos,n,storage),a=draw(roll);
          assert.deepEqual(a,draw(roll),key+' nondeterministic draw');
          const b=draw(V.nextRoll(id,pos,roll,storage));
          assert.notEqual(a.prompt,b.prompt);
          assert.notEqual(a.answer,b.answer);
        }
        checks++;
      }
      assert.ok(prompts.size>=8 && values.size>=6,key+' needs more variety');
      assert.ok(visuals.size>1,key+' picture or model does not respond to question data');
    }
    assert.equal(templates.size,3,l.title+' needs distinct stages');
  }
}
assert.deepEqual(narration,untouched);
assert.equal(pics+models,180);
assert.ok(models>=60);
console.log(`PASS ${titles.size} systems lessons, ${checks} independent numerical checks, ${pics} illustrated and ${models} 3D missions`);

assert.deepEqual(new Set(labs.keys()),new Set(Object.keys(solve)));
const exercised=new Set();
let renders=0;
function play(id){
  exercised.add(id);
  const lab=labs.get(id),s=lab.init(),initial=JSON.stringify(s);
  [lab.title,lab.goal].forEach(plain);
  let sliders,buttons,draw,description,move,frame,notes,text;
  function render(){
    const before=JSON.stringify(s);
    buttons=new Map();sliders=new Map();draw='';notes=[];text=[];move=null;frame=null;
    lab.render(s,{
      draw(value,desc,fn){
        assert.ok(!draw && value && desc);
        assert.doesNotMatch(value,/NaN|Infinity|undefined|null|<script|javascript:|onload=/i,id);
        assert.doesNotMatch(value,/(?:width|height|r)="-/i,id+' invalid dimensions');
        assert.doesNotMatch(desc,/NaN|Infinity|undefined|null|<script/i,id);
        draw=value;description=desc;move=fn;
      },
      slider(key,label,lo,hi,step=1){
        assert.ok(label && !sliders.has(key),id);
        assert.ok(s[key]>=lo && s[key]<=hi,id+' slider range '+key);
        assert.ok(Math.abs(round((s[key]-lo)/step)-(s[key]-lo)/step)<1e-8,id+' slider step '+key);
        sliders.set(key,{lo,hi,step});
      },
      buttons(items){
        for(const [label,fn,,disabled] of items){
          assert.ok(label&&typeof fn==='function'&&!buttons.has(label),id+' button '+label);
          buttons.set(label,{fn,disabled:!!disabled});
        }
      },
      animate(name,fn,seconds){
        assert.ok(name && typeof fn==='function' && seconds>0,id);
        frame=fn;
      },
      read(content){text.push(content);},
      note(content,tone){text.push(content);notes.push(tone);}
    });
    assert.ok(draw && description && buttons.size+sliders.size+(frame?1:0)>0,id+' interactive');
    assert.doesNotMatch(text.join(' '),/undefined|NaN|Infinity|\d+\.\d{3}/);
    assert.equal(JSON.stringify(s),before,id+' redraw mutated state');
    assert.equal(JSON.stringify(lab.init()),initial,id+' reset shared state');
    renders++;
  }
  function tap(label){
    const button=buttons.get(label);
    assert.ok(button&&!button.disabled,id+' missing/disabled button '+label);
    button.fn();render();
  }
  function slide(key,v){
    const r=sliders.get(key);
    assert.ok(r && v>=r.lo && v<=r.hi,id+' slider '+key+'='+v);
    s[key]=v;render();
  }
  function playTo(t=1){assert.ok(frame,id+' expected launch control');frame(t);render();}
  function drag(x,y){assert.ok(move,id+' expected draggable diagram');move(x,y);render();}
  function ok(expected=true){assert.equal(notes.at(-1)==='ok',expected,id+' '+text.join(' '));}
  function reset(){for(const k of Object.keys(s))delete s[k];Object.assign(s,lab.init());render();}
  function disabled(label){return !!buttons.get(label)?.disabled;}
  render();
  const fresh=draw;
  ok(false);
  // Test all endpoint combinations, drag corners, the first and last frame
  // (including the reduced-motion jump to the final frame), and a fresh reset.
  const controls=[...sliders];
  for(let mask=0;mask<2**controls.length;mask++){
    for(const [index,[key,r]] of controls.entries())slide(key,mask&(1<<index)?r.hi:r.lo);
    if(move){drag(0,0);drag(320,168);}
    if(frame){playTo(0);playTo(.5);playTo(1);}
    reset();
    assert.equal(draw,fresh,id+' fresh graphic after reset');
  }
  return {s,tap,slide,drag,playTo,ok,disabled,desc:()=>description,text:()=>text.join(' '),graphic:()=>draw};
}
const round=Math.round;
{
  const p=play('storage');
  for(let n=12;n<=36;n++){
    p.slide('a',n);p.ok(n===24);
    const [ca,cb]=[n,48-n].map(a=>ceil(a/8));
    assert.ok(p.desc().includes(`Total ${ca+cb} blocks, ${8*(ca+cb)-48} bytes unused`));
  }
}
{
  const p=play('compression');
  for(const freq of [[8,4,18,11],[17,5,9,20]]){
    const names=['A','B','C','D'];
    const ordered=[...freq].sort((a,b)=>b-a);
    for(let i=0;i<2;i++){
      const name='ABCD'[freq.indexOf(ordered[i])];
      for(let j=names.indexOf(name);j>i;j--){
        p.tap('Swap '+names[j-1]+' and '+name);[names[j-1],names[j]]=[names[j],names[j-1]];
      }
    }
    p.ok();
    const cost=ordered[0]+2*ordered[1]+3*(ordered[2]+ordered[3]);
    assert.ok(p.desc().includes('Total '+cost+' bits.'));
    p.tap('Swap '+names[2]+' and '+names[3]);p.ok();
    p.tap('Change log');p.ok(false);
  }
}
{
  const p=play('search');
  p.drag(34,25);p.tap('Check bay');p.ok(false);assert.ok(p.disabled('Check bay'));
  for(let n=2;n<=4;n++){p.slide('slot',n);p.tap('Check bay');p.ok(false);}
  assert.ok(p.disabled('Check bay'));p.tap('New beacon');
  for(let i=0;i<6;i++){
    for(let tries=0;tries<4;tries++){
      const [,lo,hi]=p.desc().match(/Possible bays (\d+) through (\d+)/);
      p.slide('slot',floor((Number(lo)+Number(hi))/2));p.tap('Check bay');
      if(p.desc().includes('located'))break;
    }
    p.ok();assert.ok(p.disabled('Check bay'));p.tap('New beacon');p.ok(false);
  }
}
{
  const p=play('graphics');
  for(let d=8;d<=24;d++)for(let f=180;f<=360;f+=20){
    p.slide('depth',d);p.slide('lens',f);
    p.ok(d===12&&f===300);
    const [,near,far]=p.desc().match(/Near image ([0-9.]+) pixels.*Far image ([0-9.]+) pixels/).map(Number);
    assert.ok(abs(near*d/f-3)<.001&&abs(far*(d+8)/f-2)<.001);
  }
}
{
  const p=play('network');
  for(let l=2;l<=5;l++)for(let n=2;n<=7;n++){
    const end=l+n-1;
    p.slide('links',l);p.slide('packets',n);p.slide('guess',end-1);p.playTo();p.ok(false);
    p.slide('guess',end);
    for(let k=0;k<end;k++){
      p.playTo((k+.5)/end);p.ok(false);assert.ok(p.desc().includes('Received '+max(0,k-l+1)+'.'));
    }
    p.playTo();p.ok();assert.ok(p.desc().includes('Received '+n+'. Time '+end+' intervals.'));
  }
}
{
  const p=play('sailing');
  for(let wait=2;wait<=4;wait++)for(let speed=5;speed<=12;speed++){
    p.slide('delay',wait);p.slide('speed',speed);
    p.playTo(wait/6);p.ok(false);assert.match(p.desc(),/mint has traveled 0 km/);
    p.playTo();p.ok(speed*(6-wait)===24);
    assert.ok(p.desc().includes('mint has traveled '+speed*(6-wait)+' km'));
  }
}
{
  const p=play('rail');
  for(const [mode,need] of [['Short loop',4],['Long loop',6]]){
    p.tap(mode);
    for(let n=1;n<=7;n++){
      p.slide('trains',n);p.playTo(.5);p.ok(false);
      p.playTo();p.ok(n===need);
      const [,served,missed]=p.desc().match(/(\d+) departures served. Misses (\d+)/).map(Number);
      assert.equal(served+missed,9);assert.equal(!missed,n>=need);
    }
  }
}
{
  const p=play('cities');
  for(let w=1;w<=10;w++)for(let d=1;d<=8;d++){
    p.drag(13+14*w,26+14*d);
    for(let n=1;n<=6;n++){
      p.slide('floors',n);p.ok(w*d===30&&n===4);
      assert.ok(p.desc().includes(`Park ${80-w*d} squares. Total indoor area ${n*w*d} squares`));
    }
  }
}
{
  const p=play('survey');
  p.drag(118,102);p.drag(202,68);p.ok();
  p.tap('Change hillside');p.ok(false);
  p.slide('first',30);p.slide('second',90);p.ok();
  assert.match(p.desc(),/reads 40 m.*reads 80 m/);
  p.tap('Change hillside');p.ok(false);
}
{
  const p=play('logistics');
  for(const [blue,gold,limit] of [[4,7,30],[3,8,38],[5,9,34]]){
    for(let a=0;a<=6;a++)for(let b=0;b<=6;b++){
      p.slide('a',a);p.slide('b',b);
      const mass=blue*a+gold*b;
      p.ok(a+b===6&&mass===limit);
      assert.ok(p.desc().includes(`Used ${a+b} of 6 slots and ${mass} of ${limit} kg`));
    }
    p.drag(90,43);assert.equal(p.s.a,1);p.drag(90,43);assert.equal(p.s.a,0);
    p.tap('Change order');p.ok(false);
  }
}
assert.deepEqual(exercised,new Set(labs.keys()));
console.log(`PASS all ${exercised.size} systems labs through ${renders} redraws including motion, drag and reset checks`);
