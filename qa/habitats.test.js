/* Run node qa/habitats.test.js. Recompute from the numbers in the question
   as the player sees it, without using any of the route's private helpers. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const labs=new Map(),window={MCVoyages:{prior:true},MCDiscovery:{add(id,lab){
  assert.ok(!labs.has(id),'Duplicate lab '+id);
  labs.set(id,lab);
}}};
const load=file=>{
  const filename=path.join(root,'game',file+'.js');
  vm.runInNewContext(fs.readFileSync(filename,'utf8'),{window},{filename});
};
['gen-core','voyages/habitats','voyages'].forEach(load);
assert.equal(window.MCVoyages.prior,true);
delete window.MCVoyages.prior;
const V=window.MCVoyage,lines=require(path.join(root,'tools/voice/habitats-lines.json'));
const values=t=>[...t.matchAll(/−?\d+(?:\.\d+)?/g)].map(m=>Number(m[0].replace('−','-')));
const {ceil,floor,round,abs}=Math;
const ratio=(a,b)=>a/b,pct=(a,b)=>100*a/b,product=(a,b)=>a*b,sum=(a,b)=>a+b,diff=(a,b)=>a-b;
const answers={
  forests:[
    [product,ratio,(x,y,z)=>x*y-z],
    [(n,s)=>pct(s,n),(p,n)=>n*(p/100),(n,a,b,c)=>pct(a+b-c,n)],
    [(h,s,t)=>(h/s)*t,(h,s,t)=>(s/h)*t,(h,s,a,b)=>h*a/s+h*b/s],
    [ratio,product,(n,a,m,b)=>(n+m)/(a+b)],
    [d=>314*d/100,c=>100*c/314,(a,b)=>100*(b-a)/628],
    [(x,y)=>x*y/1e4,(a,x)=>a*1e4/x,(x,y,k)=>(x*y-x*k)/1e4]
  ],
  wildlife:[
    [ratio,(n,g,b)=>b+g*n,(f,b,t,g)=>(f-t-b)/g],
    [ratio,(v,m)=>v*(m/60),(d,t,p)=>d/((t-p)/60)],
    [(a,b,c)=>a+b-c,(n,a,b)=>a-(n-b),(a,b,c)=>(a+c)+(b+c)],
    [(n,m)=>n/(m/60),(r,m)=>r*(m/60),(n,h,k,t)=>n/h-k/t],
    [(n,d)=>d/(n-1),(d,s)=>d/s+1,(x,n,s)=>x+n*s-s],
    [pct,(p,n)=>p*n/100,(a,b,c,d)=>100*(c/d-a/b)]
  ],
  rivers:[
    [(a,b)=>b-a,diff,(a,b,c)=>b-a-c],
    [(a,b,c)=>(a+b+c)/3,(m,a,b)=>m*3-b-a,(w,a,z,b)=>a+(b-a)*z/(w+z)],
    [(w,d,v)=>w*v*d,(w,d,q)=>q/d/w,(a,k,v)=>a*v-k*v],
    [product,(v,t)=>v*t*.06,(n,v,m,w)=>n*v+m*w],
    [sum,diff,(a,b,c)=>b-c+a],
    [diff,(a,b,t)=>t/(a-b),(x,n,a,b)=>x+a*n-b*n]
  ],
  parks:[
    [(a,b,c)=>a+b+c,(n,a,b)=>n-b-a,(s,a,b,c)=>(s+a+b)-(s+c)],
    [product,(d,t,p)=>(t-p)/d,(a,b,r,p)=>a*r+b*r+p],
    [(n,k)=>ceil(n/k),(k,n,t)=>k*t-n,(n,a,k)=>1+ceil((n-a)/k)],
    [(x,d)=>floor(x/d),(x,y,d)=>floor(y/d)*floor(x/d),(x,y,k,d)=>floor(y/d)*floor((x-k)/d)],
    [(x,y)=>2*x+2*y,(r,g,x)=>(r-2*x+g)/2,(x,y,g)=>2*(x+y)+y-g],
    [(n,a,m,b)=>m*b+n*a,(t,n,a,b)=>(t-a*n)/b,(n,a,m,b,f)=>f+b*m+a*n]
  ],
  seasons:[
    [diff,(a,r,t)=>a/(r/t),(a,b)=>(24-b)-(24-a)],
    [sum,diff,(a,b,n)=>a*n+b*n],
    [(a,b)=>a+(b-a)/2,(a,b)=>2*b-a,(a,b,e)=>(a-e)/2+(b-e)/2],
    [(a,b,c)=>a+b+c,(n,dry)=>n/7,(mean,part)=>7*mean-part],
    [(a,b,n)=>(b-a)/n,(a,d,n)=>a+d*n,(a,d,b)=>(b-a)/d],
    [(t,e)=>floor(t/e),(t,p,e)=>floor((t-p)/e),(t,d,p,e)=>floor((60*t-60*d-p)/e)]
  ]
};
function plain(t){
  assert.ok(typeof t==='string'&&t.trim(),String(t));
  assert.doesNotMatch(t,/[<>;]|NaN|undefined|Infinity|\$\{|\d+\.\d{3}| +[?.]|  /);
}
assert.deepEqual(Object.keys(window.MCVoyages).sort(),Object.keys(answers).sort());
assert.equal(Object.keys(lines).length,30);
assert.equal(new Set(Object.values(lines)).size,30);
let trials=0,modeled=0;
const titles=new Set();
for(const [id,solvers] of Object.entries(answers)){
  const route=window.MCVoyages[id];
  [route.name,route.brief,route.goal].forEach(plain);
  assert.equal(route.lessons.length,6);
  route.lessons.forEach((lesson,i)=>{
    const voice=lines[id+'/q0'+(i+1)];
    [lesson.title,lesson.tip,lesson.example,voice].forEach(plain);
    if(lesson.givens)plain(lesson.givens);
    assert.ok(!titles.has(lesson.title),lesson.title);
    titles.add(lesson.title);
    assert.doesNotMatch(voice,/[^a-zA-Z.?, ’]/);
    assert.ok(voice.split(' ').length>=22&&voice.split(' ').length<=38,voice);
    const templates=new Set();
    for(let j=0;j<3;j++){
      const position=i*3+j,key=id+'/v'+(position+1),solve=solvers[i][j];
      const prompts=new Set(),outcomes=new Set(),pictures=new Set();
      for(let k=0;k<192;k++){
        let calls=0;
        const random=window.Gen.rng(817,key,k);
        const q=lesson.draw((a,b)=>{
          assert.ok(++calls<30&&Number.isInteger(a)&&Number.isInteger(b)&&b>=a,key+' range');
          if(k<4)return [a,b,calls%2?a:b,calls%2?b:a][k];
          return random.int(a,b);
        },j);
        const {prompt,label,answer,solution,pic,model}=q;
        [prompt,label,solution].forEach(plain);
        const nums=values(prompt),expected=solve(...nums);
        assert.equal(nums.length,solve.length,key+' '+prompt);
        assert.ok(Number.isFinite(answer)&&answer>0&&abs(answer-expected)<1e-8,key+' '+prompt+' expected '+expected+', got '+answer);
        assert.ok(abs(100*answer-round(100*answer))<1e-8,key+' precision');
        if(label.includes('%'))assert.ok(answer<=100,prompt);
        assert.equal(values(solution).at(-1),answer,solution);
        assert.equal(V.check(answer,answer),true);
        assert.equal(V.check(answer+.01,answer),false);
        const sample=lesson.exampleFor(q);
        plain(sample);
        assert.ok(!values(sample).includes(answer),key+' answer '+answer+' in example '+sample);
        assert.notEqual(!!pic,!!model,key+' visual');
        plain((pic||model).say);
        assert.ok((pic||model).say.length<=(pic?85:60),key+' caption');
        prompts.add(prompt);
        outcomes.add(answer);
        pictures.add(JSON.stringify(pic||model));
        if(k===0){
          templates.add(prompt.replace(/−?\d+(?:\.\d+)?/g,'#'));
          if(model)modeled++;
        }
        if(k<12){
          const store={seed:()=>k+896};
          const draw=r=>V.draw(id,position,r,store),first=draw(k);
          assert.deepEqual(first,draw(k),key+' deterministic replay');
          const next=draw(V.nextRoll(id,position,k,store));
          assert.notEqual(first.prompt,next.prompt,key+' reroll text');
          assert.notEqual(first.answer,next.answer,key+' reroll answer');
        }
        trials++;
      }
      assert.ok(prompts.size>=8&&outcomes.size>=6,key+' variety');
      assert.ok(pictures.size>=6,key+' visual variety');
    }
    assert.equal(templates.size,3,lesson.title+' stage variety');
  });
}
assert.equal(titles.size,30);
assert.ok(modeled>=30);
console.log(`PASS Wild Earth · ${trials} checked questions · ${modeled} modeled stages · ${90-modeled} illustrated`);

load('discovery/habitats');
assert.deepEqual([...labs.keys()].sort(),Object.keys(answers).sort());
let renders=0;
function exercise(id){
  const lab=labs.get(id),s=lab.init(),initial=JSON.stringify(s);
  [lab.title,lab.goal].forEach(plain);
  let sliders,buttons,svg,alt,move,gesture,advance,ok,feedback;
  function paint(){
    renders++;
    const before=JSON.stringify(s);
    sliders=new Map();buttons=new Map();svg=alt=move=advance=gesture=null;
    feedback='';ok=false;
    lab.render(s,{
      draw(markup,label,pointer,action='drag'){
        assert.ok(markup&&!svg,id+' single drawing');
        assert.doesNotMatch(markup,/Infinity|NaN|undefined|null|<script|javascript:|onload=|(?:width|height|r|rx|ry)="-/i);
        plain(label);
        svg=markup;alt=label;move=pointer;gesture=action;
        if(pointer)assert.ok(['drag','tap'].includes(action));
      },
      slider(key,title,a,b,step=1){
        plain(title);
        assert.ok(!sliders.has(key)&&a<b&&step>0&&s[key]>=a&&s[key]<=b,id+' '+key);
        assert.equal((s[key]-a)%step,0);
        sliders.set(key,{a,b,step});
      },
      buttons(rows){
        for(const [label,fn,pressed] of rows){
          plain(label);
          assert.ok(!buttons.has(label));
          assert.equal(typeof fn,'function');
          assert.equal(typeof pressed,'boolean');
          buttons.set(label,fn);
        }
      },
      read(t){plain(t);feedback+=' '+t},
      note(t,tone){
        plain(t);
        assert.ok(tone==='ok'||tone==='try');
        ok=tone==='ok';feedback+=' '+t;
      },
      animate(label,fn,seconds){
        plain(label);
        assert.ok(seconds>0&&seconds<=8&&typeof fn==='function');
        advance=fn;
      }
    });
    assert.equal(JSON.stringify(s),before,id+' rendering must leave controls unchanged');
    assert.ok(svg&&alt&&feedback&&(sliders.size||buttons.size));
    assert.equal(JSON.stringify(lab.init()),initial,id+' state retained after reset');
  }
  paint();
  assert.ok(!ok,id+' starts solved');
  return {
    set(key,value){
      assert.ok(sliders.has(key),id+' '+key);
      s[key]=value;paint();
    },
    press(label){
      assert.ok(buttons.has(label),id+' '+label);
      buttons.get(label)();paint();
    },
    point(x,y,kind='tap'){
      assert.equal(gesture,kind);
      move(x,y);paint();
    },
    play(){
      const snapshots=new Set();
      for(const t of [0,.19,.57,.923,1]){
        advance(t);paint();snapshots.add(svg);
        if(t<1)assert.equal(ok,false,id+' early success');
      }
      // A full rotation returns the marker to its starting angle.
      assert.equal(snapshots.size,id==='seasons'?4:5,id+' animation');
      const final=svg;
      advance(1);paint();
      assert.equal(svg,final,id+' reduced motion final frame');
    },
    result(won,pattern){
      assert.equal(ok,won,id+' '+feedback);
      if(pattern)assert.match(alt+' '+feedback,pattern);
    }
  };
}

{
  const p=exercise('forests');
  for(const [k,angle] of ['High sun','Mid sun','Low sun'].entries()){
    p.press(angle);
    for(let h=4;h<=10;h++){
      p.set('height',h);
      p.result(k===1&&h===8,new RegExp('pine casts a '+h*(k+2)/2+' meter'));
    }
  }
  p.press('Mid sun');
  p.point(110,0,'drag');p.result(false,/10 meter pine/);
  p.point(110,168,'drag');p.result(false,/4 meter pine/);
  p.point(110,57,'drag');p.result(true);
}
{
  // Every subset of the four dusk portraits, with every possible total.
  for(let mask=0;mask<16;mask++){
    const p=exercise('wildlife');
    ['D','F','A','E'].forEach((id,i)=>{if(mask&(1<<i))p.press('Mark '+id)});
    for(let n=4;n<=8;n++){
      p.set('count',n);
      p.result(mask===5&&n===6);
    }
  }
  const p=exercise('wildlife');
  p.set('count',6);p.point(95,113);p.point(219,113);p.result(true);
  p.point(95,35);p.point(0,168);p.result(true);
  p.point(95,113);p.result(false);p.press('Mark D');p.result(true);
}
{
  const p=exercise('rivers');
  for(let a=8;a<=14;a++)for(let b=4;b<=8;b++){
    p.set('input',a);p.set('output',b);p.play();
    const stored=40+a*8-b*8;
    p.result(stored===88,new RegExp('there are '+stored+' liters'));
  }
  p.set('input',11);p.result(false,/there are 40 liters/);
}
{
  const p=exercise('parks');
  for(const [i,name] of ['Ridge path','Shore path'].entries()){
    p.press(name);
    for(let pace=9;pace<=21;pace++){
      p.set('pace',pace);p.play();
      const minutes=(i?6:5)*pace+10;
      p.result(minutes===70,new RegExp('Arrival after '+minutes+' minutes'));
    }
  }
  p.point(70,25);p.set('pace',12);p.play();p.result(true,/Ridge chosen/);
  p.point(80,112);p.result(false,/Shore chosen/);
  p.set('pace',10);p.play();p.result(true);
}
{
  const p=exercise('seasons');
  for(const [i,season] of ['June solstice','Equinox','December solstice'].entries()){
    p.press(season);
    for(let lat=0;lat<=60;lat+=5){
      p.set('latitude',lat);p.play();
      // Count lit sample points in a complete turn. This checks the clock
      // independently of the closed-form arc calculation in the lab.
      const rad=Math.PI/180,beta=(1-i)*23.44*rad,latitude=lat*rad;
      const radius=Math.cos(latitude)*Math.cos(beta),offset=Math.sin(latitude)*Math.sin(beta);
      let lit=0;
      for(let second=0;second<86400;second++){
        if(radius*Math.cos(Math.PI*(second+.5)/43200)<offset)lit++;
      }
      const expected=round(lit/3600);
      p.result(lat>0&&expected===16,new RegExp('about '+expected+' hours of light'));
    }
  }
}
console.log(`PASS Wild Earth · five interactive labs · ${renders} renders with pointer, buttons, sliders and playback`);
