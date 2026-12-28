/* Local studio QA, isolated browser profiles. PLAYWRIGHT_PATH may name
   an existing compatible installation. STEM_ENGINE=webkit for WebKit. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const script=fs.readFileSync('game/genesis/experiments/field-mechanics.js','utf8');
const fixture={window:{},document:{}};
vm.runInNewContext(script.replace('w.GenesisMechanics={mount};','w.fixture={shot,frame,contour};'),fixture);
const {shot,frame,contour}=fixture.window.fixture;
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' should equal '+y);
const tau=Math.PI*2;
// Sample one whole mesh pitch. Test the actual polygon points against
// their opposite wheel by independent even-odd crossings in local space.
function mesh(D,N){
  const A=contour(D),B=contour(N),spacing=(D+N)/2;
  function verify(points,angle,dx,other,rev,R){
    const c=Math.cos(angle),s=Math.sin(angle),m=Math.cos(rev),n=Math.sin(rev);
    for(const [x,y] of points){
      const h=x*c-y*s+dx,k=x*s+y*c;
      if(h*h+k*k>(R+1)**2)continue;
      const u=h*m+k*n,v=-h*n+k*m;
      let inside=false;
      for(let i=0,j=other.length-1;i<other.length;j=i++){
        const [a,b]=other[j],[c,d]=other[i];
        if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))inside=!inside;
      }
      assert.equal(inside,false,'Overlapping active profiles '+D+' / '+N);
    }
  }
  for(let i=0;i<64;i++){
    const a=Math.PI/(2*D)+tau*i/(64*D);
    const b=Math.PI+Math.PI/(2*N)-tau*i/(64*N);
    verify(A,a,-spacing,B,b,N/2);verify(B,b,spacing,A,a,D/2);
  }
}
function check(){
 for(const [gear,N] of [36,37,39,35].entries()){
   mesh(18,N);
   let initial=0;
   for(let turn=0;turn<=39;turn++){
     const s=shot('M18',{mode:'experiment',values:{gear,turn}}),f=frame(s,16/9);
     close(s.N,N);close(f.right-f.left,(18+N)/2);close(s.partner,initial);
     close(Math.sin(s.driver-Math.PI/36),0);
     close(Math.sin(s.output+tau*initial/N-Math.PI/(2*N)),0);
     close(Math.cos(s.output+tau*initial/N-Math.PI/(2*N)),-1);
     initial+=18;if(initial>=N)initial-=N;
   }
 }
 close(shot('M18',{time:4}).turns,0);close(shot('M18',{time:8}).partner,18);close(shot('M18',{time:16}).turns,1);
 for(const [gear,N] of [12,24,36].entries()){
   mesh(12,N);
   const pose=time=>shot('M10',{mode:'experiment',values:{gear,load:1},time});
   const p=pose(0),q=pose(1.5);
   close(q.N,N);close((q.output-p.output)/tau,N===12?0:-12/N);
   close(q.travel,(p.output-q.output)*1.37);close(pose(16).travel,N===12?0:7);
 }
 // Uniform disks. Integrate overlapping strips independently of the analytic
 // lens-area expression and verify the exact on-screen grazing brightness.
 const overlap=s=>{
   let sum=0;
   for(let j=0;j<20000;j++){
     const x=s.r*(2*(j+.5)/20000-1),d=Math.sqrt(s.r*s.r-x*x);
     const y=Math.sqrt(Math.max(0,1-(s.x+x)**2));
     sum+=Math.max(0,Math.min(y,s.y+d)-Math.max(-y,s.y-d))*2*s.r/20000;
   }
   return sum/Math.PI;
 };
 for(let sight=0;sight<3;sight++)for(let phase=0;phase<3;phase++){
   const s=shot('M09',{mode:'experiment',values:{sight,phase}});
   close(s.x,[-1.25,0,1.25][phase]);
   close(s.y,[1.2,1,0][sight]);
   const loss=phase===1?[0,.0048938702,.01][sight]:0;
   close(overlap(s),loss);
 }
 for(let diameter=0;diameter<4;diameter++)for(const pin of [0,1]){
   const s=shot('M01',{mode:'experiment',values:{diameter,pin}});
   close(overlap(s),[.01,.04,.09,.16][diameter]);close(s.outline,pin?.1:0);
 }
 for(let time=0;time<=8;time++){
   const s=shot('M06',{time});
   close(s.front?overlap(s):0,[0,.04,.04,.04,0,.04,.04,.04,0][time]);
 }
 for(let step=1;step<=10;step++){
   const s=shot('M06',{mode:'experiment',values:{step}});
   close(s.front?overlap(s):0,[0,.04,.04,0,.04,0,.04,.04,.04,0][step-1]);
 }
}
check();console.log('Geometry and observation checks passed');
if(process.env.STEM_GEOMETRY_ONLY==='1')process.exit(0);
const preview=require('../preview-site.js'),pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const engine=process.env.STEM_ENGINE||'chromium';
const out=fs.mkdtempSync(path.resolve('../evidence','field-mechanics-'+engine+'-'));
const report={engine,errors:[],shots:[]};console.log('Evidence',out);
// Measure the projected world-space centers after the real renderer submits
// each image. Observe the actual player from a fresh profile, not a replay of
// the formulas. No production script, object transforms or model are edited.
async function integration(p,url){
  await p.goto(url+'learn.html#field');
  await p.waitForSelector('.fl-library');
  await p.evaluate(async()=>{
    const T=await MCModels.needThree(),rendered=window.rendered=[];
    class Metered extends T.WebGLRenderer{
      constructor(options){
        super(options);
        if(!options.canvas?.parentElement?.matches('.genesis-mechanics'))return;
        const original=this.render.bind(this);
        this.render=(scene,camera)=>{
          original(scene,camera);
          const frame={at:performance.now(),time:window.shotTime};
          scene.traverseVisible(o=>{
            if(!o.isMesh||!o.material?.color)return;
            const hex=o.material.color.getHex();
            if(![0xb36836,0xffecc1,0x061121].includes(hex))return;
            const position=o.getWorldPosition(new T.Vector3()),scale=o.getWorldScale(new T.Vector3());
            const [x,y,z]=position.toArray();
            frame[hex===0xb36836?'crate':hex===0x061121?'planet':'star']={x,y,z,scale:scale.x};
          });
          rendered.push(frame);
        };
      }
    }
    window.THREE={...T,WebGLRenderer:Metered};
    const mount=GenesisMechanics.mount;
    GenesisMechanics.mount=(holder,id)=>{
      const scene=mount(holder,id),set=scene.set;
      scene.set=params=>{window.shotTime=params.time;return set(params)};
      return scene;
    };
  });
  const loc=s=>p.locator(s).first();
  const select=async(key,i)=>loc('[data-knob="'+key+'"]').selectOption(String(i));
  const reset=()=>p.evaluate(()=>{rendered.length=0});
  const sample=()=>p.evaluate(()=>rendered);
  const still=async name=>loc('.fl-stage').screenshot({path:path.join(out,name+'.png')});
  const study=async id=>{
    await p.evaluate(id=>{location.hash='field/'+id},id);
    await p.waitForSelector('[data-field="'+id+'"] .genesis-mechanics[data-renderer=webgl]');
  };
  const predict=async()=>{
    for(const name of ['idea','reason'])await loc('input[name='+name+'][value="0"]').click();
    await loc('[data-form=predict] button.primary').click();
    await p.waitForSelector('[data-act=pin]');
  };
  await study('M09');await reset();
  report.orbit=[];
  for(const time of [2,6,10,14,16]){
    await p.evaluate(t=>{const c=document.querySelector('.fl-controls input');c.value=t;c.dispatchEvent(new Event('input',{bubbles:true}))},time);
    const f=(await sample()).at(-1),value=(f.planet.y-f.star.y)/f.star.scale;
    close(value,[0,1.2,0,1,1][report.orbit.length]);
    report.orbit.push(value);
  }
  await predict();
  report.projections=[];
  for(const sight of [0,1,2])for(const phase of [0,1,2]){
    await select('sight',sight);await select('phase',phase);
    const f=(await sample()).at(-1),x=(f.planet.x-f.star.x)/f.star.scale,y=(f.planet.y-f.star.y)/f.star.scale;
    close(x,[-1.25,0,1.25][phase]);close(y,[1.2,1,0][sight]);close(f.planet.scale/f.star.scale,.10);
    const covered=await p.evaluate(planet=>{
      const stage=document.querySelector('.fl-stage').getBoundingClientRect();
      const x=stage.left+stage.width/2+planet.x*stage.height,y=stage.top+stage.height*(.5-planet.y);
      return [...document.querySelectorAll('.fl-tag')].some(el=>{
        const r=el.getBoundingClientRect();
        return Math.hypot(Math.max(0,r.left-x,x-r.right),Math.max(0,r.top-y,y-r.bottom))<planet.scale*stage.height;
      });
    },f.planet);
    report.projections.push({sight,phase,x,y,r:f.planet.scale/f.star.scale,covered});
    await still('M09-sight-'+sight+'-'+phase);
    assert.ok(!covered,'M09 overlay intersects planet at sight '+sight+', phase '+phase);
  }
  await study('M10');await predict();await reset();await select('load',1);await p.waitForTimeout(250);
  report.crate={};
  for(const gear of [0,1,2]){
    if(gear){await reset();await select('gear',gear)}
    const n=[12,24,36][gear];
    await still('M10-'+n+'-first');
    await p.waitForTimeout(gear?3900:480);
    await still('M10-'+n+'-settled');
    const frames=(await sample()).filter(f=>f.crate),a=frames[0],b=frames.at(-1);
    assert.ok(a&&b,'Visible crate');
    const rise=(b.crate.y-a.crate.y)/(a.crate.scale/3.32*Math.cos(.164));
    report.crate[n]={n:frames.length,rise,first:a.time,last:b.time,settledY:b.crate.y};
    console.log('Integrated',n,report.crate[n]);
    if(!gear)close(rise,0);
  }
  const journal=()=>p.evaluate(()=>localStorage.getItem('mira-fields-v1'));
  const before=await journal();
  await reset();await loc('[data-act=rerun]').click();await p.waitForTimeout(490);
  const replay=(await sample()).filter(f=>f.crate);
  assert.ok(replay.length>1&&replay.at(-1).crate.y>replay[0].crate.y,'Rerun starts a visible lift');
  assert.equal(await journal(),before,'Rerun leaves observations intact');
  await select('gear',0);await reset();await p.waitForTimeout(310);
  assert.equal((await sample()).length,0,'A stall cancels the previous ratio');
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(120);await reset();
  await select('gear',1);await p.waitForTimeout(410);
  const frozen=(await sample()).filter(f=>f.crate);
  assert.equal(frozen.length,1,'Still mode has no lift timer');
  close(frozen[0].crate.y,report.crate[24].settledY);
  report.replay={sampledFrames:replay.length,unscored:true,reduced:frozen.length};
  await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForTimeout(120);
  await loc('[data-act=rerun]').click();await p.waitForTimeout(250);
  await p.evaluate(()=>{location.hash='field'});await p.waitForSelector('.fl-library');
  await reset();await p.waitForTimeout(320);
  assert.equal((await sample()).length,0,'No stale render on route exit');
  assert.deepEqual(report.errors,[]);
  for(const n of [24,36])close(report.crate[n].rise,7);
  report.pass=true;
}
(async()=>{
 const server=await preview(0,(req,res)=>{
   if(req.url!=='/studio.html')return false;
   res.writeHead(200,{'Content-Type':'text/html'});
   res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
     <link rel="icon" href="data:,"><style>*{margin:0}main{position:relative;height:100vh;overflow:hidden}</style>
     <main></main><script src="models/engine.js"></script><script src="genesis/experiments/field-mechanics.js"></script>`);
   return true;
 });
 let c,p;
 try{
   c=await pw[engine].launchPersistentContext(path.join(out,'profile'),{
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking','--enable-unsafe-swiftshader']}:{}),
     headless:true,serviceWorkers:'block',reducedMotion:'no-preference',viewport:{width:1184,height:666},hasTouch:true
   });
   p=c.pages()[0]||await c.newPage();
   await p.route('**/*',r=>r.request().url().startsWith(server.url)?r.continue():r.abort());
   p.on('pageerror',e=>report.errors.push(e.message));
   p.on('console',msg=>{if(msg.type()==='error'){report.errors.push(msg.text());console.log(msg.text().slice(0,420))}});
   p.setDefaultTimeout(12000);
   if(process.env.STEM_FIELD_INTEGRATION==='1')return await integration(p,server.url);
   await p.goto(server.url+'studio.html');
   await p.evaluate(()=>{
     window.model=id=>{
       window.scene?.dispose();
       if(document.querySelector('canvas'))throw Error('retained canvas');
       window.scene=GenesisMechanics.mount(document.querySelector('main'),id);
     };
     window.surface=()=>document.querySelector('.genesis-mechanics');
   });
   async function start(id,renderer='webgl'){
     await p.evaluate(id=>model(id),id);await p.waitForSelector('.genesis-mechanics[data-renderer='+renderer+']');
   }
   async function snap(name,time,values,motion=true){
     const state=await p.evaluate(params=>{
       scene.set(params);
       const root=surface(),canvas=[...root.children].find(c=>getComputedStyle(c).display!=='none');
       return {renderer:root.dataset.renderer,size:[canvas.width,canvas.height],label:root.getAttribute('aria-label')};
     },{time,values,mode:values?'experiment':'intro',motion});
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
     const png=await p.screenshot({path:path.join(out,name+'.png')});
     report.shots.push({name,viewport:p.viewportSize(),...state});
     assert.ok(png.length>12000,'Empty '+name);
     assert.doesNotMatch(state.label,/\d/);assert.ok(state.size[0]*state.size[1]<1382500);
     console.log(name,state.renderer,png.length);
   }
   await start('M18');await snap('01-first',0);await snap('02-turn',6);await snap('03-partner',8);
   await snap('04-prime',0,{gear:1,turn:16});await snap('05-repeat',0,{gear:2,turn:13});
   await start('M10');await snap('06-load',5);await snap('07-bigger',10);await snap('08-ratio',4,{gear:2,load:1});
   await start('M09');await snap('09-center',2);await snap('10-miss',6);await snap('11-graze',14);
   for(const phase of [0,1,2])await snap('11-chord-'+phase,0,{sight:1,phase});
   await start('M01');await snap('12-width',4);await snap('13-expanded',11);await snap('14-compare',0,{diameter:3,pin:1});
   await start('M06');await snap('15-sample',1);await snap('16-gap',4);
   await p.setViewportSize({width:320,height:400});await p.emulateMedia({reducedMotion:'reduce'});
   await start('M18');await snap('17-narrow',7);
   await p.evaluate(()=>{
     const c=surface().lastElementChild;window.ext=(c.getContext('webgl2')||c.getContext('webgl')).getExtension('WEBGL_lose_context');
     ext?.loseContext();
   });
   if(await p.evaluate(()=>!!ext)){
     await p.waitForSelector('.genesis-mechanics[data-renderer=canvas]');await snap('18-lost',7);
     await p.evaluate(()=>ext.restoreContext());await p.waitForSelector('.genesis-mechanics[data-renderer=webgl]');
     await snap('19-restored',7);report.recovery=true;
   }
   await p.setViewportSize({width:568,height:320});
   await p.evaluate(()=>{
     const orig=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:orig.call(this,type,...args)};
   });
   for(const id of ['M18','M10','M09','M01','M06']){await start(id,'canvas');await snap('20-flat-'+id,14)}
   assert.ok(await p.evaluate(()=>{scene.dispose();scene.dispose();scene.set({time:4});return !document.querySelector('canvas')}));
   assert.deepEqual(report.errors,[]);report.pass=true;
 }finally{
   fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
   await c?.close();await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
