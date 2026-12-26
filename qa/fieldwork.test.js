/* Run node qa/fieldwork.test.js. Recompute from the numbers in the question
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
['gen-core','voyages/fieldwork','voyages'].forEach(load);
assert.equal(window.MCVoyages.prior,true);
delete window.MCVoyages.prior;
const V=window.MCVoyage,lines=require(path.join(root,'tools/voice/fieldwork-lines.json'));
const values=t=>[...t.matchAll(/−?\d+(?:\.\d+)?/g)].map(m=>Number(m[0].replace('−','-')));
const {ceil,floor,round,abs}=Math;
const ratio=(a,b)=>a/b,pct=(a,b)=>100*a/b,product=(a,b)=>a*b,sum=(a,b)=>a+b,diff=(a,b)=>a-b;
const gap=(a,b)=>b-a,times3=(a,b,c)=>a*b*c,scaled=(a,b,c)=>a*b/c;
const answers={
  wetlands:[
    [gap,sum,(a,b,c,d)=>b+d-a-c],
    [sum,diff,(a,b,c)=>a-b-c],
    [(a,b,c,d)=>a*b-c*d,(a,b,c,d)=>(a*b-c)/d,(a,b,c,d)=>(a+b*c)/d],
    [product,ratio,(a,b,c)=>c*a-c*b],
    [product,(a,b,c,d)=>a*b+c*d,(a,b,c,d)=>(a-b*c)/d],
    [(a,b)=>a*b*10,(a,b)=>a/10/b,scaled]
  ],
  reefs:[
    [ratio,product,(a,b)=>a*a/(b*b)],
    [(a,b)=>a+b/2,(a,b)=>2*a-2*b,(a,b,c)=>a*b+a*c/2],
    [(n,g,r)=>pct(r,n-g),(g,n,p)=>p*n/100-p*g/100,(n,r,p)=>n-100*r/p],
    [(n,r,c)=>n*r+c-n,(n,k)=>ceil(k/n),(k,r,n)=>k+n-r*n],
    [(n,w,o)=>o+(w-o)*n,(t,w,o)=>(t-o)/(w-o),(n,w,t)=>(n*w-t)/(n-1)],
    [(p,h)=>p*h/100,pct,(w,h,p)=>100*h*w/p]
  ],
  dunes:[
    [diff,diff,(a,b,c)=>a+b-c],
    [(n,x)=>x/(n-1),(d,x)=>x/d+1,(a,n,d)=>a+n*d-d],
    [pct,(p,r)=>r*p/100,(a,b,p)=>pct(b-a,p)],
    [(b,h)=>b*h*.5,(x,b)=>2*x/b,ratio],
    [product,ratio,(a,b,c)=>c*a*b/2],
    [scaled,scaled,(d,a,p,b)=>p/100*d*a/b]
  ],
  migration:[
    [(a,b,c)=>a+b+c,(n,a,b)=>n-a-b,(a,b,c)=>a+b+c],
    [(d,t,s)=>d/(t-s),(t,s,v)=>v*t-v*s,(d,v,t)=>t+d/v],
    [sum,(a,b,k)=>b-a-k,(a,t,b)=>b-a-t],
    [(a,b)=>Math.hypot(a,b),(c,a)=>Math.sqrt(c*c-a*a),(a,b)=>a+b-Math.hypot(a,b)],
    [(a,x,b,y)=>a*x+b*y,(a,x,b,y)=>x+(y-x)*b/(a+b),(m,a,x,b)=>m+(m-x)*a/b],
    [diff,(a,b,d)=>d/(a-b),(b,d,t)=>b+d/t]
  ],
  canopy:[
    [gap,(s,a,b)=>s+a+b,(a,b,c,d)=>b+d-a-c],
    [(a,b)=>pct(b,a),(a,p)=>a*p/100,(b,p)=>b/(1-p/100)],
    [(p,q)=>p*q/100,(n,p,q)=>n*p*q/1e4,(n,p,v)=>v*1e4/n/p],
    [(n,a,b)=>n-a-b,(a,b)=>100-a-b,(n,p,k)=>n-n*p/100-k],
    [(n,k)=>n/2**k,(k,n)=>n*2**k,(n,a,b)=>n*(1-1/2**(a+b))],
    [product,(x,a,y,b)=>x*a+y*b,(x,a,y,b)=>x+(y-x)*b/(a+b)]
  ],
  clouds:[
    [(a,b)=>12.5*(a+b),(n,k)=>8*n-n*k,(n,p)=>n*p/12.5],
    [gap,(t,z)=>z-t,(h,b,z)=>z-b-h],
    [product,ratio,(w,s,t)=>w/(t-s)],
    [(a,b,c)=>a+b-c,(a,b,c)=>a-c+b,(n,a,b,c)=>n-a-b+c],
    [(x,a,b)=>x+a+b,(x,a,b,t)=>x+a*t+b*t,(x,y,t,a)=>(y-x)/t-a],
    [(n,g)=>n*g-g,(n,r)=>(n-1)/r,product]
  ],
  glaciers:[
    [diff,sum,(a,b,t)=>(a-b)/t],
    [diff,sum,(a,b,c)=>a-(b+c)],
    [ratio,(a,b,t)=>t*a-t*b,(a,b,c,d)=>a/b-c/d],
    [diff,gap,(a,b,c,d)=>a+d-b-c],
    [x=>x*.9,x=>10*x/9,(a,b)=>a*b/10],
    [product,(a,b,c,d)=>a*b-c*d,scaled]
  ],
  climate:[
    [gap,gap,sum],
    [(a,b)=>(a+b)/2,(a,x,b,y)=>x+(y-x)*b/(a+b),(m,a,x,b)=>m+(m-x)*a/b],
    [(y,k)=>12*y-k,(k,m)=>(k+m)/12,(k,y)=>pct(k,12*y)],
    [pct,(a,b)=>pct(b,a+b),(p,n)=>n*(100-p)/p],
    [ratio,(a,b,c)=>a*c/b,(a,b,c,d)=>c/d-a/b],
    [ratio,(a,n,r)=>a+n*r/10,(a,t,b,u)=>10*(b-a)/(u-t)]
  ],
  maps:[
    [(a,n,h)=>a+n*h,(a,b,n)=>(b-a)/n,(n,h,b)=>b-h*n],
    [diff,sum,(a,b,c)=>a+c-2*b],
    [ratio,product,(x,n,k)=>k*x/n],
    [product,ratio,(a,x,y)=>a/(x*y)],
    [ratio,scaled,(x,y,w)=>y*(1-x/w)],
    [gap,(a,b)=>360-a-b,(a,b)=>2*(a+b-180)]
  ],
  coasts:[
    [diff,sum,(a,b,n)=>(a-b)/n],
    [product,(r,d)=>d/r,(a,b,r)=>r*b-r*a],
    [(a,b,c)=>a+b+c,(a,b,c)=>a-b-c,(a,b,c,d)=>a+b+c-d],
    [x=>90-x,x=>x+x,x=>(180-x)/2],
    [diff,(a,b,n)=>n*a-n*b,(a,b,c)=>(a-b)+(b-c)],
    [product,ratio,(n,r,m,d)=>m*d-r*n]
  ]
};
function plain(t){
  assert.ok(typeof t==='string'&&t.trim(),String(t));
  assert.doesNotMatch(t,/[<>;]|NaN|undefined|Infinity|\$\{|\d+\.\d{3}| +[?.]|  /);
}
assert.deepEqual(Object.keys(window.MCVoyages).sort(),Object.keys(answers).sort());
assert.equal(Object.keys(lines).length,60);
assert.equal(new Set(Object.values(lines)).size,60);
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
assert.equal(titles.size,60);
assert.ok(modeled>=60);
console.log(`PASS Fieldwork · ${trials} checked questions · ${modeled} modeled stages · ${180-modeled} illustrated`);

load('discovery/fieldwork');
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
      assert.equal(snapshots.size,5,id+' animation');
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
  const p=exercise('wetlands');
  for(let v=400;v<=1200;v+=50){
    p.set('rate',v);p.play();
    const left=80-v/20,right=20+v/40;
    p.result(left===right,new RegExp('Small pool '+left+' cm, wide pool '+right+' cm'));
  }
  p.set('rate',400);p.result(false,/Small pool 80 cm/);
}
{
  const p=exercise('reefs');
  for(const [i,scale] of ['100%','75%','50%'].entries()){
    p.press(scale);
    for(let a=60;a<=180;a+=10){
      p.set('area',a);
      const factor=1-i/4;
      p.result(factor*16===12&&a*factor===90,new RegExp('measures 10 by '+9/factor+' cm'));
    }
  }
}
{
  const p=exercise('dunes');
  for(let width=6;width<=24;width++){
    p.set('width',width);p.play();
    p.result(width*4===12*6,new RegExp('Deposit depth '+round(7200/width)/100+' cm'));
  }
  p.point(321,43,'drag');p.result(false,/width of 24 m/);
  p.point(255,98,'drag');p.play();p.result(true);
}
{
  const p=exercise('migration');
  for(let speed=24;speed<=44;speed++){
    p.set('speed',speed);p.play();
    p.result(speed*4===120,new RegExp('rear flock is at '+speed*4+' km'));
  }
}
{
  const p=exercise('canopy');
  for(let a=10;a<=95;a+=5)for(let b=10;b<=95;b+=5){
    p.set('upper',a);p.set('lower',b);
    p.result(a*2===120&&a*b===2400,new RegExp('leaving '+a*b/50+'[.]'));
  }
  p.point(135.6,52,'drag');p.point(97.4,104,'drag');p.result(true);
}
{
  // Every interpretation of the cloud charts, including duplicate and
  // missing marks. Moving through the center must leave a correct set intact.
  for(let mask=0;mask<256;mask++){
    const p=exercise('clouds');
    for(let n=0;n<8;n++)if(mask&(1<<n))p.press('ABCDEFGH'[n]);
    const count=mask.toString(2).split('1').length-1;
    p.result(mask===47,new RegExp('cover '+count*12.5+'%'));
  }
  const p=exercise('clouds');
  for(const n of [0,1,2,3,5]){
    const angle=(n-1.5)*Math.PI/4;
    p.point(86+50*Math.cos(angle),84+50*Math.sin(angle));
  }
  p.point(86,84);p.point(317,162);p.result(true);
  p.press('C');p.result(false);
}
{
  const p=exercise('glaciers');
  for(let a=2;a<=12;a++)for(let b=2;b<=8;b++){
    p.set('speed',a);p.set('retreat',b);p.play();
    p.result(a===8&&b===6,new RegExp('rock is at '+(30+5*a)+' m and the ice front at '+(130-5*b)+' m'));
  }
}
{
  const p=exercise('climate');
  for(let years=5;years<=30;years++){
    p.set('years',years);
    const expected=round(100*(12+(18-12)*years/(10+years)))/100;
    p.result(years===20,new RegExp('mean is '+expected+'°C'));
  }
  p.point(20+256/3,37,'drag');p.result(true);
  p.point(320,22,'drag');p.result(false,/spans 5 years/);
}
{
  const p=exercise('maps');
  for(let w=8;w<=17;w++)for(let h=4;h<=9;h++){
    p.set('width',w);p.set('height',h);
    p.result(w===12&&h===6,new RegExp('area is '+w*h+' square'));
  }
  p.point(208,61,'drag');p.result(true);
}
{
  const p=exercise('coasts');
  for(let x=40;x<=140;x+=5){
    p.set('source',x);
    p.result(160-x===240-160,new RegExp('returns to the pier line at '+(320-x)+' m'));
  }
  p.point(80,123,'drag');p.result(true);
}
console.log(`PASS Fieldwork · ten Discovery labs · ${renders} renders with pointer, buttons, ranges and playback`);
