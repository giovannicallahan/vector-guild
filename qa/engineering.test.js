/* Run with node qa/engineering.test.js. Work from the actual visible questions
   and compare to an independent calculation for each stage. Then operate each
   Discovery Lab through the same slider, drag, button and play callbacks as a phone. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const game=path.resolve(__dirname,'../game');
const labs=new Map(),window={MCVoyages:{earlier:true},MCDiscovery:{add(id,lab){
  assert.ok(!labs.has(id),'Duplicate lab '+id);labs.set(id,lab);
}}};
for(const file of ['gen-core','voyages/engineering','voyages','discovery/engineering']){
  const filename=path.join(game,file+'.js');
  vm.runInNewContext(fs.readFileSync(filename,'utf8'),{window},{filename});
}
assert.equal(window.MCVoyages.earlier,true);
delete window.MCVoyages.earlier;
const narration=require('../tools/voice/engineering-lines.json');
const readings=text=>Array.from(text.matchAll(/−?\d+(?:\.\d+)?/g),m=>Number(m[0].replace('−','-')));
const pct=(a,b)=>100*a/b;
const area=r=>3.14*r**2;
const solve={
  machines:[
    [(a,n,b)=>n/(b/a),(a,b,n)=>n*(b/a),(a,f,r,b)=>f*a/b-r*a/b],
    [(c,n)=>n*c,(c,d)=>d/c,(c,f,r)=>(f*c-r*c)/100],
    [(w,n)=>w/n,(n,t)=>t*n,(n,t,b)=>n*(t-b/n)],
    [(w,a,b)=>w/(b/a),(f,b,a)=>f*b/a,(t,w,a,b)=>t*a/b+w*a/b],
    [(l,n)=>l*n,(d,l)=>d/l,(a,b,l)=>b/l-a/l],
    [(s,a,b)=>s/(a*b),(a,b,s)=>s*a*b,(s,a,b,t)=>s*t/(a*b)]
  ],
  structures:[
    [n=>n+1,n=>n-1,(a,b)=>2*a+2*b+2],
    [(w,l)=>w*l,(w,l)=>w/l,(l,w,g)=>l*w-g*w],
    [w=>w/2,(w,a)=>w-a,(a,b,d)=>a+b-d],
    [(w,x,l)=>w/(l/x),(w,x,l)=>w-w*x/l,(w,x,l,c)=>c/2+w*x/l],
    [t=>t*.6,w=>w/.6,(t,w)=>1.2*t-w],
    [(w,d)=>w*d,(m,d)=>m/d,(w,d,f,x)=>f*x+w*d]
  ],
  materials:[
    [(a,m)=>a*m,(a,m)=>m/a,(cut,a,m)=>m*a-m*cut],
    [(t,c)=>t+c+t,(d,c)=>d/2-c/2,(n,c,t)=>n*c+2*n*t],
    [(total,v)=>pct(v,total),(total,p)=>p*total/100,(solid,v)=>pct(v,v+solid)],
    [(f,a)=>f/a,(a,p)=>a*p,(a,b,f)=>f/a/b],
    [(x,d)=>pct(d,x),(x,p)=>p*x/100,(x,y)=>100*(y/x-1)],
    [(s,p)=>pct(s,p),(e,p)=>e*p/100,(p,s,q)=>s*(q/p)]
  ],
  robotics:[
    [(m,t)=>m*t,(m,n)=>n/m,(a,b,m)=>(b-a)/m],
    [(m,n)=>360*n/m,(m,a)=>m*(a/360),(r,n,m)=>360*(r+n/m)],
    [(a,d)=>a-d-d,(a,b)=>a/2-b/2,(a,b,c)=>(a-b-2*c)/2],
    [(a,b)=>a+b,(a,b)=>Math.abs(a-b),(a,b)=>2*Math.min(a,b)],
    [(x,y)=>y-x,(x,y)=>(x+y)/2,(x,y)=>y-((x+y)/2+y)/2],
    [(a,b,c)=>Math.max(a+c,b+c),(a,b,c)=>Math.min(a,b),(a,b,c,n)=>Math.max(a*n,b*n)+n*c]
  ],
  renewables:[
    [(p,a)=>p*a,(w,a)=>w/a,(a,b,p)=>a*p-b*p],
    [(w,u)=>pct(u,w),(w,p)=>p*w/100,(n,w,p)=>n*p*w/100],
    [area,d=>area(d/2),(r,k)=>area(k*r)-area(r)],
    [(p,t)=>p*t,(p,r,t)=>p*r*t/100,(p,w,t)=>pct(w/t,p)],
    [(p,w)=>p*w/100,(w,r)=>w-w*r/100,(p,w,q)=>p*q*w/10000],
    [(a,b)=>a-b,(a,b,p)=>p*a/100-p*b/100,(a,b,p,n)=>n-(a-b)*p/100]
  ],
  sensors:[
    [(a,b)=>b-a,(n,a)=>a+n,(a,x,y)=>x+y-2*a],
    [(d,v)=>v/d,(r,s,d)=>s+r*d,(d,x,y,t)=>t*(y-x)/d],
    [(v,g)=>v*g,(o,v)=>o/v,(a,b,v)=>v/(a*b)],
    [(v,a,b)=>v-v*a/(a+b),(b,v,a)=>v+v*a/b,(a,b,v,u)=>u*b/(a+b)-v*b/(a+b)],
    [pct,(p,t)=>p*t/100,(v,h,l)=>v*h/(l+h)],
    [(w,v)=>Math.floor(v/w),(w,n)=>w*n,(w,v)=>w-v%w]
  ],
  imaging:[
    [(w,n)=>1000*w/n,(n,p)=>n*p/1000,(w,p)=>500*w/p],
    [(h,d,f)=>h*f/d,(a,f,d)=>d*a/f,(h,a,f)=>f*(h/a+1)],
    [(w,n)=>w/n,(p,n)=>p*n,(n,w,a)=>w*(a/n)],
    [(r,t)=>r*t,(n,r)=>n/r,(r,t,s)=>t*(r/s)],
    [(r,t)=>r*t,(r,d)=>d/r,(r,w,t)=>r*t-w*t],
    [(w,d)=>2*w-d,(w,a)=>2*w-a,(n,w,d)=>w+(w-d)*(n-1)]
  ],
  audio:[
    [(r,t)=>r*t,(n,r)=>n/r,(r,s,f)=>f*r/1000-s*r/1000],
    [(c,b,n)=>b*c*n,(v,c,b)=>v/b/c,(n,c,b,h)=>h+c*b*n],
    [(s,g)=>s*g/100,(g,o)=>o/(g/100),(s,a,b)=>s*(a/100)*(b/100)],
    [(a,b)=>a+b,(v,n)=>n-v,(a,b)=>b+a*.5],
    [(n,t)=>n-Math.min(n,t),(m,h)=>m+h,(a,b,m)=>Math.max(a+b-m,0)],
    [(n,r)=>1000*n/r,(t,r)=>r*(t/1000),(a,b,r)=>1000*a/r+1000*b/r]
  ],
  flight:[
    [(r,t)=>(r+t)/2,(b,r,t)=>b*(r+t)/2,(b,r,t)=>b*(r+t)],
    [(b,a)=>b/(a/b),(b,r)=>b*b/r,(h,a)=>2*h*h/a],
    [(l,d)=>l/d,(l,r)=>l/r,(l,d,o)=>l/(d-o)],
    [(r,h)=>r*h,(x,r)=>x/r,(h,b,r)=>h*r-b*r],
    [(s,t)=>s*t,(h,t)=>h/t,(a,r,b)=>a/r-b/r],
    [(a,v)=>a+v,(a,v,t)=>a*t-v*t,(d,t,a)=>(d-a*t)/t]
  ],
  fabrication:[
    [(n,h)=>n*h,(h,t)=>h/t,(h,f,t)=>(h-f)/t+1],
    [(w,d)=>w/d,(n,l)=>n*l,(n,w,d,l)=>n*w*l/d],
    [(w,t)=>w-t-t,(a,b)=>a/2-b/2,(a,b)=>4*b*(a-b)],
    [(a,p)=>p*a/100,(s,c,p)=>s+c*p/100,(t,s,p)=>t-(s+(t-s)*p/100)],
    [(a,b)=>a*b,(a,b)=>a/b,(n,a,b)=>n*(a/b)],
    [(d,v)=>d/v,(d,v,x,s)=>d/v+x/s,(n,d,r,p)=>n*(d/r+p)-p]
  ],
  weather:[
    [(n,w)=>n*w,(x,w)=>x/w,(a,b,w)=>b*w-a*w],
    [(a,b)=>b-a,(a,b)=>a+b,(a,x,b,y)=>(a-b)-(x-y)],
    [pct,(p,s)=>p*s/100,(p,s)=>s-s*p/100],
    [(d,r)=>d/r,(t,d,r)=>(t-d)/r,(h,d,t,u)=>1000*d/(t-u)+h],
    [(n,t)=>n/t,(k,n,t)=>k*n/t,(n,t,s)=>s/(n/t)],
    [(n,h)=>h*n,(a,b,n)=>a/n-b/n,(a,b,d)=>Math.abs(a-b)/d]
  ],
  geology:[
    [(a,b)=>b-a,(a,h)=>a+h,(t,a,b)=>t-a-b],
    [(s,t)=>s*t,(h,s)=>h/s,(h,t)=>h*10/t],
    [(x,y)=>x+y,(s,x)=>s-x,(a,b,t)=>a*t+b*t],
    [(a,b)=>Math.abs(b-a),(a,b)=>a+b,(a,b,d)=>(a+b)-(a-d)],
    [(u,d)=>u-d,(u,c)=>u-c,(u,d,t)=>t*u/10-t*d/10],
    [d=>d/3-d/6,t=>t/(1/3-1/6),(p,s)=>2*p-s]
  ],
  oceans:[
    [(h,l)=>h-l,(l,d)=>l+d,(h,l)=>h-l],
    [(n,p)=>n*p,(n,t)=>t/(n-1),(h,p,n)=>h+n*p-p],
    [(v,t)=>v*t,(d,t)=>d/t,(t,v,r)=>t*v-r*v],
    [(n,l)=>n*l,(n,d)=>d/(n-1),(n,d,t)=>d/((n-1)*t)],
    [t=>1500*t/2000,d=>2000*d/1500,(h,t)=>h+1500*t/2000],
    [(a,b)=>a/2+b/2,(a,t,b,v)=>v+(t-v)*a/(a+b),(a,b,v,t)=>t+(t-v)*b/a]
  ],
  navigation:[
    [(r,l)=>r*l,(d,r)=>d/r,(x,y,r)=>2*(x*r+y*r)],
    [(a,b)=>(a+b)%360,(a,b)=>(a+360-b)%360,(a,b)=>(a+b)%360],
    [(a,b)=>a+b,(b,a)=>b-a,(b,a,c)=>b+a-c],
    [(k,a)=>k*a,(a,b,k)=>b*k-a*k,(a,b,k)=>2*a*k+2*b*k],
    [a=>a/360*24,(h,a)=>h+a*24/360,(a,b)=>a/15+b/15],
    [(l,a)=>l-a,(l,d)=>l/2-d/2,(l,d,x)=>l/2-d/2+x]
  ],
  planets:[
    [(t,n)=>n*t,(n,t)=>t/n,(n,t)=>t/(n-1)],
    [n=>n-1,d=>d+1,(h,n)=>1/(n/h-1/h)],
    [(y,a)=>a*y/360,(y,t)=>t*360/y,(a,b,y)=>y*((b-a+360)%360)/360],
    [(n,a)=>n/a,(n,r)=>n/r,(a,b,c,d)=>(a+c)/(b+d)],
    [pct,(t,p)=>t-t*p/100,(t,p,q)=>t*q/100-t*p/100],
    [(m,r)=>m/(r*r),(r,g)=>g*r*r,(g,m,r)=>m*g/(r*r)]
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
assert.equal(Object.keys(solve).length,15);
assert.equal(Object.keys(narration).length,90);
assert.equal(new Set(Object.values(narration)).size,90);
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
assert.equal(pics+models,270);
assert.ok(models>=90);
console.log(`PASS ${titles.size} engineering lessons, ${checks} independent numerical checks, ${pics} illustrated and ${models} 3D missions`);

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
  const p=play('machines');
  p.tap('Clockwise');p.playTo();p.ok(false);
  p.tap('Counterclockwise');
  for(let a=8;a<=24;a+=4)for(let b=12;b<=36;b+=4){
    p.slide('motor',a);p.slide('drum',b);p.playTo(.25);p.ok(false);p.playTo();p.ok(2*a===b);
    assert.ok(p.desc().includes('Drum '+Number((4*a/b).toFixed(2))+' turns.'));
  }
}
{
  const p=play('structures');
  for(const load of [12,24,36])for(let x=0;x<=12;x++){
    p.slide('weight',load);p.drag(28+x*22,50);
    p.ok(load===24 && x===9);
    const [,left,right]=p.desc().match(/Left support (\d+) N, right support (\d+) N/).map(Number);
    assert.equal(left+right,load);assert.equal(right*12,load*x);
  }
}
{
  const p=play('materials');p.tap('A stiffer');p.tap('Match sections');p.ok(false);
  p.tap('B stiffer');
  for(let force=5;force<=30;force+=5){
    p.slide('force',force);p.ok();
    const [,a,b]=p.desc().match(/A extends ([0-9.]+).* B extends ([0-9.]+)/).map(Number);
    assert.ok(a>b && Math.abs(a-force/2)<.01 && Math.abs(b-force/3)<.01);
  }
  p.tap('Original strips');p.ok(false);
}
{
  const p=play('robotics');assert.ok(p.disabled('Pick up parcel'));
  p.slide('base',0);p.slide('elbow',90);assert.match(p.desc(),/Tip at 3, 2/);
  p.tap('Pick up parcel');p.ok(false);p.slide('base',90);assert.match(p.desc(),/Tip at -2, 3/);
  p.tap('Pick up parcel');p.ok();assert.ok(p.disabled('Pick up parcel'));
}
{
  const p=play('renewables');
  for(let n=2;n<=10;n++){
    p.slide('panels',n);p.playTo(.5);p.ok(false);assert.ok(p.desc().includes('Store holds '+(5*n-10)+' kWh'));
    p.playTo();p.ok(n===7);assert.ok(p.desc().includes('Delivered at night '+(n-2)*4+' kWh'));
  }
}
{
  const p=play('sensors');p.slide('offset',4);p.tap('Full light');p.slide('gain',2.5);p.ok(false);
  assert.match(p.desc(),/display 80/);p.tap('Dark');assert.match(p.desc(),/display 0/);
  p.tap('Half light');p.ok();assert.match(p.desc(),/display 40/);
  p.slide('offset',0);p.ok(false);
}
{
  const p=play('imaging');assert.ok(p.disabled('Move object to 180 mm'));
  p.drag(252,58);assert.match(p.desc(),/height 12 mm/);p.tap('Move object to 180 mm');p.ok(false);
  for(let v=6;v<=60;v+=3){
    p.slide('screen',v);p.ok(v===54);
    assert.ok(p.desc().includes('height '+Number((40*v/180).toFixed(2))+' mm'));
  }
}
{
  const p=play('audio');
  for(const sign of ['Keep sign','Invert B'])for(let delay=-3;delay<=3;delay++)for(let gain=50;gain<=150;gain+=25){
    p.tap(sign);p.slide('delay',delay);p.slide('gain',gain);
    const samples=[0,3,6,4,-3,-5,-1,0],factor=(sign==='Invert B'?-1:1)*gain/100;
    const peak=Math.max(...Array.from({length:16},(_,i)=>Math.abs((samples[i-4]||0)+factor*(samples[i-4-delay]||0))));
    p.ok(peak===0);assert.ok(p.desc().includes('amplitude '+peak+'.'));
  }
}
{
  const p=play('flight');p.slide('height',5);p.playTo();p.ok(false);assert.match(p.text(),/Increase/);
  p.slide('height',6);p.playTo();p.tap('Try the headwind');
  p.slide('height',12);p.playTo(.5);p.ok(false);assert.match(p.desc(),/Distance 30 m/);p.playTo();p.ok();
}
{
  const p=play('fabrication');
  for(let h=2;h<=8;h++)for(let n=4;n<=16;n++){
    p.slide('thick',h/10);p.slide('layers',n);p.playTo();
    p.ok(h*n===48 && n<=12);
    assert.ok(p.desc().includes('is '+((2+h*n)/10)+' mm tall'));
  }
}
{
  const p=play('weather');p.playTo();p.ok(false);p.slide('mark',1.5);p.playTo();
  assert.match(p.desc(),/Height 1.5 km. Air 3°C. Dew point 3°C/);p.tap('Try drier air');
  p.drag(140,40);p.playTo();p.ok();assert.match(p.desc(),/Height 2 km. Air -2°C. Dew point -2°C/);
}
{
  const p=play('geology');
  for(const [gap,distance] of [[9,54],[14,84]]){
    p.playTo(.1);assert.doesNotMatch(p.desc(),/arrives/);p.playTo();p.ok(false);
    const [a,b]=Array.from(p.desc().matchAll(/arrives at (\d+)/g),m=>Number(m[1]));
    assert.equal(b-a,gap);p.slide('gap',gap);p.ok(false);p.slide('dist',distance);p.ok();p.tap('Change station');
  }
}
{
  const p=play('oceans');
  for(const [i,name] of ['A','B','C'].entries()){
    p.tap('Buoy '+name);p.playTo(.5);assert.match(p.desc(),/Waiting/);p.playTo();
    const ms=Number(p.desc().match(/Return time (\d+)/)[1]);
    p.slide('guess',60);p.tap('Log depth');p.ok(false);assert.equal(p.s.found[i],0);
    p.slide('guess',ms*.75);p.tap('Log depth');p.ok(i===2);
  }
  assert.deepEqual([...p.s.found],[36,72,48]);
}
{
  const p=play('navigation');p.drag(146+50*Math.sin(Math.PI/3),60);assert.equal(p.s.reading,45);
  p.tap('Change the reference');p.ok(false);p.slide('reading',355);assert.match(p.desc(),/true 25 degrees/);
  p.slide('reading',30);p.ok();
}
{
  const p=play('planets');
  for(let spins=2;spins<=8;spins++){
    p.slide('spins',spins);p.slide('days',spins);p.playTo();p.ok(false);
    p.slide('days',spins-1);
    for(let i=0;i<=spins-1;i++){
      p.playTo(i/(spins-1));p.ok(i===spins-1);
      assert.ok(p.desc().includes('Completed solar days '+i+'. Near local noon.'));
    }
  }
}
assert.deepEqual(exercised,new Set(labs.keys()));
console.log(`PASS all ${exercised.size} engineering labs through ${renders} redraws including motion, drag and reset checks`);
