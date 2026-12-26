/* Run with node qa/workshop.test.js. Work from the actual visible questions
   and compare to an independent calculation for each stage. Then operate each
   Discovery Lab through the same slider, drag, button and play callbacks as a phone. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const game=path.resolve(__dirname,'../game');
const labs=new Map(),window={MCVoyages:{earlier:true},MCDiscovery:{add(id,lab){
  assert.ok(!labs.has(id),'Duplicate lab '+id);labs.set(id,lab);
}}};
for(const file of ['gen-core','voyages/workshop','voyages','discovery/workshop']){
  const filename=path.join(game,file+'.js');
  vm.runInNewContext(fs.readFileSync(filename,'utf8'),{window},{filename});
}
assert.equal(window.MCVoyages.earlier,true);
delete window.MCVoyages.earlier;
const narration=require('../tools/voice/workshop-lines.json');
const readings=text=>Array.from(text.matchAll(/−?\d+(?:\.\d+)?/g),m=>Number(m[0].replace('−','-')));
const pct=(a,b)=>100*a/b;
const {floor,ceil,min,max,abs}=Math;
const match=(a,b)=>{let n=a;while(n%b)n+=a;return n};
const solve={
  gears:[
    [(n,v)=>v*(-1)**(n-1),(n,v)=>v*(-1)**(n+1),(n,v)=>v*(-1)**n],
    [(a,n,_b,c)=>a*n/c,(a,_b,c,k)=>k*c/a,(a,n,b,_c)=>a*n/b],
    [(a,b)=>a/2+b/2,(d,a)=>d-a,(_a,b,c)=>c/2-b/2],
    [(a,b,n)=>n*a*b,(a,b,d)=>d/b/a,(a,b,n,r)=>n*a*b-r*a*b],
    [match,(a,b)=>match(a,b)/a,(a,b,t)=>match(a,b)*t],
    [(a,r,b,c,d)=>r*a*c/(b*d),(a,r,b,c,n)=>a*c*r/(b*n),(a,r,c,d,n)=>a*r*c/(n*d)]
  ],
  trusses:[
    [n=>3+n-1,n=>3+2*(n-1),r=>(r+3)/2],
    [n=>n+1,(n,k)=>2*n+n+1+k,r=>(r-1)/4],
    [(a,b)=>Math.hypot(a,b),(a,c)=>Math.sqrt(c*c-a*a),(n,a,b)=>2*n*Math.hypot(a,b)],
    [(b,a,x)=>x*b/a,(b,a,y)=>y*a/b,(d,b,v,x)=>v+2*b*x/d],
    [(a,b)=>a*b/2,(s,a)=>2*s/a,(n,a,b)=>2*n*(a*b/2)],
    [(r,p)=>r+r+p,(n,r)=>n-r-r,(r,p,m)=>m*(p+r+r)]
  ],
  hydraulics:[
    [(a,d)=>a*d,(v,a)=>v/a,(a,d,n)=>n*d*a],
    [(f,a)=>f/a,(a,p)=>p*a,(v,a,d)=>v/a+d/a],
    [(x,a,b)=>b*x/a,(b,y,a)=>a*y/b,(x,a,y)=>a*y/x],
    [(a,v,b)=>a*v/b,(b,d,a)=>b*d/a,(a,v,b)=>v*(1-a/b)],
    [(v,a)=>v-a,(a,b)=>a+b,(v,a,t)=>t*v-t*a],
    [(a,b,r)=>ceil((a+b)/r),(n,r,a)=>r*n-a,(a,b,r)=>ceil((a+b)/r)*r-a-b]
  ],
  motors:[
    [v=>v/60,(n,t)=>60*n/t,(t,r,v)=>(t-r)*v/60],
    [(a,b,t)=>b/t-a/t,(a,k,t)=>a+k*t,(b,a,t)=>a/t-b/t],
    [(a,b,t)=>a*t+(b-a)*t/2,(a,b,n)=>2*n/(a+b),(a,b,t,r)=>a*t+(b-a)*t/2+r*b],
    [(v,d,n)=>v-d*n,(v,w,d)=>(v-w)/d,(v,w,n)=>(v-w)/n],
    [(p,d)=>p*d,(v,d)=>v/d,(p,q,d)=>p*d-q*d],
    [(p,t,_o)=>p*t,(p,t,o)=>p*t/(o+t),(p,t,_o,n)=>n*p*t]
  ],
  assembly:[
    [(n,a,b)=>a*n+b,(t,b,n)=>(t-b)/n,(n,a,b,k)=>n*a*k+b*k],
    [(a,b,c)=>max(a+c,b+c),(a,b,c)=>a+b+c-max(a+c,b+c),(a,b,t)=>min(t-a,t-b)],
    [(a,b,c)=>max(a,b,c),(a,b,c,n)=>a+b+c+(n-1)*max(a,b,c),(a,b,c,t)=>floor(min(t/a,t/b,t/c))],
    [(n,a)=>n-a,(n,a,p)=>n-(n-a)*(1-p/100),(n,a,v)=>100*(v-a)/(n-a)],
    [(n,s)=>ceil(n/s),(n,s,u,v)=>n*v+ceil(n/s)*u,(n,s,v,t)=>(t-n*v)/ceil(n/s)],
    [(n,a,_b)=>n*a,(c,n,_a,b)=>c+n*b,(n,a,b)=>n*b-n*a]
  ],
  solar:[
    [(_p,n,m)=>n*m,(p,n,m)=>n*m*p/60,(p,v,m)=>v*60/p/m],
    [(a,t,p,u)=>u*t+(p-u)*a,(p,a,t,u)=>t*p-a*p-(t-a)*u,(t,v,p,a)=>(v-p*a)/(t-a)],
    [(a,b,p)=>a+b*p/100,(a,p,v)=>(v-a)*100/p,(r,a,b,p)=>r*a+r*b*p/100],
    [(d,k)=>ceil(d/k),(d,k)=>(k-d%k)%k,(d,k)=>ceil(ceil(d/k)/2)],
    [(n,d,w)=>w*n-w*d,(n,w,a,d,b)=>n*w*(a+b)-d*b*w,(n,w,a,b,v)=>n-(v-a*n*w)/(b*w)],
    [(v,a,b)=>v-a-b,(v,a,b,k)=>floor((v-a-b)/k),(v,a,b,k)=>(v-a-b)%k]
  ],
  screens:[
    [(n,d)=>n*d-d,(n,v)=>v/(n-1),(v,d)=>v/d+1],
    [c=>4*c/5,a=>Math.hypot(a,.75*a),(d,n)=>n*d*.6],
    [(r,w,h)=>(h-w/r)/2,(r,w,h)=>w*h-w*w/r,(r,w,b)=>w/r+2*b],
    [(r,n)=>r/n,(n,k)=>n*k,(r,n,t)=>r*t-n*t],
    [(r,n)=>r*n-r,(r,t)=>t/r+1,(r,a,b)=>b*r-(a-1)*r],
    [(a,b,v,w)=>(w-v)/(b-a),(a,v,k,b)=>v+k*b-k*a,(a,v,b,w,q)=>a+(b-a)*(q-v)/(w-v)]
  ],
  optics:[
    [a=>a,b=>90-b,a=>90-a],
    [a=>a+a,n=>n/2,(a,b)=>2*a-2*b],
    [a=>a+a,d=>d/2,(a,m)=>2*a-2*m],
    [(a,b,d)=>d/(a+b)*a,(a,b,d)=>d-d*a/(a+b),(a,b,x)=>x+x*b/a],
    [(a,b,c)=>c+b+a,(v,a,c)=>v-a-c,(a,b,c)=>2*a+2*b+2*c],
    [(p,l,d)=>d*p/l,(p,l,h)=>l*h/p,(p,h,d)=>p*d/h]
  ],
  signals:[
    [(a,d,n)=>a+n*d-d,(a,n,e)=>(e-a)/(n-1),(a,b,d)=>1+(b-a)/d],
    [(a,b,t)=>(b-a)/t,(b,a,v,c)=>(v-b)/(c-a),(a,k,t)=>a+t*k],
    [(x,y,d)=>d*(-x)/(y-x),(a,x,b,y)=>a+(b-a)*(-x)/(y-x),(x,y,d)=>d*y/(y-x)],
    [(a,b,c)=>(a+b+c)/3,(m,a,c)=>m*3-c-a,(a,b,c,d)=>(b+c+d)/3-(a+b+c)/3],
    [(a,b)=>b-a,(a,b,d)=>d*b-d*a,(a,t,d)=>a+t/d],
    [(n,t)=>t/(n-1),(a,n,t)=>(t-a)/(n-1),(t,d)=>d/t+1]
  ],
  batteries:[
    [pct,(n,p)=>n*p/100,(p,v)=>100*v/p],
    [(v,r)=>v-r,(v,r,k)=>floor((v-r)/k),(v,r,k)=>(v-r)%k],
    [(a,b,t,k)=>min(a+t*k,b),(b,a,k)=>ceil((b-a)/k),(a,b,k)=>(k-(b-a)%k)%k],
    [(x,y)=>x-y,(a,y,x,n)=>a+n*y-n*x,(v,a,x,y)=>(v-a)/(y-x)],
    [(a,b)=>(a+b)/2,(a,b)=>a-(a+b)/2,(a,b,k)=>a-(a+b+k)/2],
    [(a,k,n)=>a-k*n,(a,v,k)=>(a-v)/k,(a,k,r)=>floor((a-r)/k)]
  ],
  cycling:[
    [(r,t)=>r*t/60,(v,t)=>60*v/t,(u,r,n)=>n*u/60-n*r/60],
    [(a,_b,n)=>n*a,(a,b,n)=>a*n/b,(a,n,t)=>a*n/t],
    [(c,r)=>r*c,(c,r,n)=>n*r*c/100,(c,r,d)=>100*d/c/r],
    [(_a,_b,p,r)=>p+r,(a,p,b,t)=>60*(a+b)/(p+t),(a,b,t,d)=>60*(a+b)/d-t],
    [(h,a)=>h*100/a,(p,a)=>p*a/100,(a,h,_p,d)=>100*(h+a*d/100)/(2*a)],
    [(a,b)=>b-a,(a,b)=>a+b,(a,b,c,d)=>(d-c)-(b-a)]
  ],
  metro:[
    [(a,x,y)=>a+y-x,(a,x,n)=>n+x-a,(x,y,n)=>n+x-y],
    [(p,x,n)=>n*p+n*x,(v,n,p,x)=>v-n*(x+p),(v,p,x)=>v/(p+x)],
    [(a,k,b,c)=>a+k<=b?b:c,(a,k,b,c)=>[b,c].find(x=>x>=a+k)-k-a,(a,k,b,c,t)=>[b,c].find(x=>x>=a+k)+t-a],
    [(n,a)=>n-a,(p,c,a)=>ceil(p/(c-a)),(p,c,a)=>(p-1)%(c-a)+1],
    [(a,p)=>p/a,(a,p)=>floor(p/a)+1,(r,a,p)=>r*a-p],
    [(n,k)=>n-k,(n,k)=>min(k,n-k),(n,k,t)=>abs(n-2*k)*t]
  ],
  canals:[
    [(s,a,v)=>s-v+a,(_s,k,a,v)=>k*a-v,(s,k,v,x)=>(x-s+v)/k],
    [(a,b,h)=>b*a*h,(a,b,v)=>v/b/a,(d,h,a,b)=>a*b*h-a*b*d],
    [(a,b)=>a-b,(v,a,b)=>v/(a-b),(a,n,v)=>(a*n-v)/n],
    [n=>n+1,n=>n-1,(n,d,p)=>(n+1)*p+(d+1)*p],
    [(v,p)=>v*(1-p/100),(n,v,p)=>n*v*p/100,(n,v,r)=>100*r/v/n],
    [(a,c)=>2*a+c/2,(k,a,n,c)=>k*a+c*n/2,(v,a)=>v*2-a*4]
  ],
  harbor:[
    [(n,a,g)=>n*(a+g)-g,(n,a,g,m)=>n*(a+g)-g+2*m,(n,a,v)=>(v-n*a)/(n-1)],
    [(a,b,c,d)=>min(b,d)-max(a,c),(a,b,c,d,u)=>min(b,d)-max(a,c)-u,(a,b,c,d)=>max(b,d)-min(a,c)],
    [(a,b,t)=>(b-a)/t,(b,a,t,h)=>a+(b-a)*(t-h)/t,(a,b,t,k)=>(k-a)*t/(b-a)],
    [(m,a)=>m/a,(a,d)=>a*d,(m,a,k)=>m/a+k/a],
    [(p,k)=>ceil(p/k),(p,k,a,b)=>ceil(p/k)*(a+b)-b,(p,k,a,t)=>(t-ceil(p/k)*a)/(ceil(p/k)-1)],
    [match,(a,b)=>match(a,b)/min(a,b),(a,b,t)=>floor(t/match(a,b))]
  ],
  routes:[
    [(a,b)=>a-1+b,(a,b)=>a+b-2,(n,a)=>n-a+1],
    [(a,b,c)=>a+b+c,(t,a,c)=>t-a-c,(t,a,c)=>(t-a-c)/2],
    [(a,b)=>a*b,(a,b,n)=>a*b-n,(a,b,r)=>a*b-b*r],
    [(a,b,c,d)=>min(a+b,c+d),(a,b,c,d)=>abs(a+b-c-d),(a,b,c,d,h)=>min(a+b+h,c+d)],
    [(n,t,p)=>n*p+t-p,(n,t,v)=>(v-t)/(n-1),(b,n,t,p)=>min(t+n*p-p,b)],
    [(a,b)=>max(a,b),(a,b,c,d)=>min(max(a,b),max(c,d)),(a,c,b,d,r)=>min(max(a,b+r),max(c,d+r))]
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
console.log(`PASS ${titles.size} workshop lessons, ${checks} independent numerical checks, ${pics} illustrated and ${models} 3D missions`);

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
        if(id==='gears')assert.equal(seconds*40/60,1,'driver turns exactly once at 40 rpm');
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
  return {s,tap,slide,drag,playTo,ok,reset,disabled,desc:()=>description,text:()=>text.join(' '),graphic:()=>draw};
}
const round=Math.round;
{
  const p=play('gears');
  for(let i=12;i<=24;i+=2)for(let o=16;o<=32;o+=2){
    p.slide('middle',i);p.slide('out',o);p.ok(i===18&&o===24);
    assert(p.desc().includes('Spacing '+(12+i+i+o)+' units.'));
    p.playTo(1);p.ok(i===18&&o===24);
  }
}
{
  const p=play('trusses');
  for(let j=0;j<2;j++){
    for(let a=3;a<=15;a++)for(let b=2;b<=10;b++){
      p.slide('width',a);p.slide('height',b);
      p.ok(j?a===8&&b===6:a===12&&b===5);
    }
    p.drag(53+11*(j?8:12),136-11*(j?6:5));p.ok();
    p.tap(j?'Long brace':'Short brace');p.ok(false);
  }
}
{
  const p=play('hydraulics');
  for(let a=2;a<=8;a++)for(let d=2;d<=12;d++){
    p.slide('area',a);p.slide('stroke',d);p.playTo(.5);p.ok(false);
    p.playTo(1);p.ok(a===4&&d===9);
    assert(p.desc().includes('rises '+Number((a*d/12).toFixed(2))+' cm'));
  }
}
{
  const p=play('motors');
  for(let d=2;d<=6;d++)for(let r=6;r<=16;r++){
    p.slide('ramp',d);p.slide('rate',r);p.playTo(1);
    const turns=d*r/2+(8-d)*r;
    p.ok(turns===72);assert(p.desc().includes('turned '+turns+' times'));
  }
}
{
  const p=play('assembly');
  for(let mask=0;mask<32;mask++){
    let t=0;p.reset();
    for(const [i,v] of [2,3,4,7,8].entries())if(mask&(1<<i)){p.tap(v+' min → B');t+=v}
    p.ok(t===12);
  }
}
{
  const p=play('solar');
  for(const haze of [25,50]){
    p.tap(haze+'% haze light');
    for(let k=1;k<=8;k++)for(let n=1;n<=14;n++){
      p.slide('pairs',k);p.slide('scans',n);
      const pair=18+12*haze/100,budget=pair*k-15;
      p.ok(budget>=7*13&&budget-pair<7*13&&floor(budget/13)===n);
    }
  }
}
{
  const p=play('screens');
  for(const [label,ratio] of [['2 by 1',.5],['16 by 9',9/16]]){
    p.tap(label);
    for(let w=64;w<=144;w+=8)for(let y=0;y<=32;y++){
      p.slide('width',w);p.slide('top',y);p.ok(w===128&&80===w*ratio+2*y);
    }
    p.slide('width',128);p.drag(160,25+40*1.44);p.ok();
  }
}
{
  const p=play('optics');
  for(const hit of [40,20]){
    for(let x=10;x<=50;x++){p.slide('run',x);p.ok(x===hit)}
    p.drag(40+hit*4,130);p.ok();p.tap('Swap towers');p.ok(false);
  }
}
{
  const p=play('signals');
  for(let b=0;b<=18;b++)for(let c=0;c<=18;c++){
    p.slide('b',b);p.slide('c',c);p.ok(b===12&&c===9);
  }
  p.drag(100,125-4.7*12);p.drag(160,125-4.7*9);p.ok();
}
{
  const p=play('batteries');
  p.tap('3 to left');p.tap('5 to left');assert(p.disabled('3 to left'));p.tap('Undo');p.tap('Undo');
  for(const a of [3,5]){
    p.tap('5 to right');p.tap('3 to right');p.tap(a+' to right');p.ok();
    assert(p.disabled('5 to left'));p.tap('Undo');p.ok(false);
    p.tap('Change packs');p.ok(false);
  }
}
{
  const p=play('cycling');
  for(const a of [30,40,50])for(const b of [10,20,25])for(let r=40;r<=90;r+=5){
    p.tap('Front '+a);p.tap('Rear '+b);p.slide('rpm',r);p.playTo(1);
    p.ok(r>=55&&r<=65&&a*r===180*b);
  }
}
{
  const p=play('metro');
  for(let a=3;a<=45;a+=7)for(let b=6;b<=54;b+=8){
    p.slide('city',a);p.slide('port',b);p.playTo(1);
    p.ok(a===10&&b===30);
  }
  p.drag(25+4.35*10,32);p.drag(25+4.35*30,93);p.playTo(1);p.ok();
}
{
  const p=play('canals');
  p.tap('Remove 2');assert(p.disabled('Remove 2'));p.tap('Undo');
  for(const step of [3,3,-2,3,-2,3]){
    assert(p.disabled('Open gate'));p.tap(step===3?'Add 3':'Remove 2');
  }
  assert(p.disabled('Add 3')&&p.disabled('Remove 2'));
  p.tap('Open gate');p.ok();p.tap('Undo');p.ok(false);p.tap('Open gate');p.ok();
}
{
  const p=play('harbor');
  for(let a=0;a<=22;a++){
    p.slide('arrival',a);p.playTo(1);p.ok(a===12);
    const overlap=(u,v)=>Array.from({length:14},(_,i)=>a+i).filter(k=>u<=k&&k<v).length;
    assert(p.desc().includes('Shared minutes '+overlap(9,17)+' and '+overlap(21,30)));
  }
  p.drag(18+19*7.8,85);p.playTo(1);p.ok();
}
{
  const p=play('routes');
  for(const [start,best] of [['Together','Park'],['Mira later','Pier'],['Sol later','Plaza']]){
    p.tap(start);
    for(const place of ['Pier','Park','Plaza']){
      p.tap(place);p.playTo(1);p.ok(place===best);
    }
  }
  p.drag(160,35);p.playTo(1);p.ok(false);
}
assert.deepEqual(exercised,new Set(labs.keys()));
console.log(`PASS all ${exercised.size} workshop labs through ${renders} redraws including motion, drag and reset checks`);
