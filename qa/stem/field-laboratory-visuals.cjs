/* Isolated laboratory poses and model comparisons. No account, save or network access. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const fixture={window:{},document:{}};
for(const name of ['stem/field/laboratory.js','genesis/experiments/field-laboratory.js']){
 const text=fs.readFileSync('game/'+name,'utf8');
 vm.runInNewContext(text.replace('w.GenesisLaboratory={mount};','w.shot=shot;'),fixture);
}
const {shot,FieldLessons}=fixture.window;
const pose=(id,values,time=0)=>shot(id,FieldLessons[id],{time,mode:values?'experiment':'intro',values},false);
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' should equal '+y);
for(let turn=0;turn<=12;turn++){
 const s=pose('M02',{turn});
 const angle=(a)=>a*Math.PI/180;
 const nx=Math.cos(angle(90-turn)),ny=Math.sin(angle(90-turn)),dx=Math.SQRT1_2,dy=-Math.SQRT1_2;
 const proj=dx*nx+dy*ny;
 close(Math.atan2(dy-2*ny*proj,dx-2*nx*proj)*180/Math.PI,45-s.beam);close(s.target,12);
}
for(const stage of [0,1,2])for(const liquid of [0,1]){
 const s=pose('M03',{stage,liquid});
 close(s.level*100,stage===1?50:100);close(s.markers+5*s.transfer,10);close(s.level+.5*s.transfer,1+.5*s.add);
 close(s.markers/(10*s.level),s.fraction);
}
for(const scaleA of [0,1,2])for(const scaleB of [0,1,2]){
 const s=pose('M04',{scaleA,scaleB});
 close(s.cellA/s.barA,2);close(s.cellB/s.barB,4);close(s.cellA,[100,50,200][scaleA]);close(s.cellB,[100,50,200][scaleB]);
}
for(const i of [0,1,2]){
 const s=pose('M05',{pore:i});close(s.water,[1,3,6][i]);close(s.carbon,[0,4,5][i]);
 assert.equal(s.meets,i===1);
 const c=pose('M07',{policy:i});close(c.alerts,[0,4,10][i]);close(c.falseAlarms,[0,3,9][i]);close(c.accuracy,[99,97,91][i]);
 const n=pose('M08',{delay:i});close(n.peak,[5,7,8][i]);assert.equal(n.fired,i!==0);
}
for(let frame=0;frame<=16*24;frame++){
 const t=frame/24;
 const tank=pose('M03',null,t);close(tank.level+tank.transfer/2,1);close(tank.add,0);
 if(t>=4){const neuron=pose('M08',null,t);assert.equal(neuron.peak,null);assert.equal(neuron.fired,null)}
 assert.notEqual(pose('M05',null,t).pore,1);assert.equal(pose('M07',null,t).alerts,0);
}
console.log('Six models and 385 pre-prediction frames checked');
if(process.env.STEM_GEOMETRY_ONLY==='1')process.exit(0);
const preview=require('../preview-site.js'),pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const engine=process.env.STEM_ENGINE||'chromium';
const out=fs.mkdtempSync(path.resolve('../evidence','field-laboratory-'+engine+'-'));
const report={engine,errors:[],shots:[]};console.log('Evidence',out);
(async()=>{
 const server=await preview(0,(req,res)=>{
   if(req.url!=='/studio.html')return false;
   res.writeHead(200,{'Content-Type':'text/html'});
   res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
     <link rel="icon" href="data:,"><style>*{margin:0}main{position:relative;height:100vh;overflow:hidden}</style>
     <main></main><script src="models/engine.js"></script><script src="stem/field/laboratory.js"></script><script src="genesis/experiments/field-laboratory.js"></script>`);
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
   await p.goto(server.url+'studio.html');
   await p.evaluate(()=>{
     window.model=id=>{
       window.scene?.dispose();
       if(document.querySelector('canvas'))throw Error('retained canvas');
       window.scene=GenesisLaboratory.mount(document.querySelector('main'),id);
     };
     window.surface=()=>document.querySelector('.genesis-laboratory');
   });
   async function start(id,renderer=id==='M07'?'canvas':'webgl'){
     await p.evaluate(id=>model(id),id);await p.waitForSelector('.genesis-laboratory[data-renderer='+renderer+']');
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
     assert.doesNotMatch(state.label,/\d|threshold 7|fires|half|correct/);assert.ok(state.size[0]*state.size[1]<1393000);
     console.log(name,state.renderer,png.length);
   }
   for(const [id,values] of Object.entries({
     M02:[{turn:6}],M03:[{stage:2,liquid:0},{stage:2,liquid:1}],M04:[{scaleA:0,scaleB:2},{scaleA:1,scaleB:0}],
     M05:[{pore:1}],M07:[{policy:1},{policy:2}],M08:[{delay:1},{delay:2}]
   })){
     await start(id);
     for(const t of [3.8,7.8,11.8,15.8])await snap(id+'-intro-'+Math.floor(t),t);
     for(const [k,v] of values.entries())await snap(id+'-lab-'+k,0,v);
   }
   await p.setViewportSize({width:320,height:180});await p.emulateMedia({reducedMotion:'reduce'});
   for(const id of ['M02','M03','M04','M05','M07','M08']){await start(id);await snap('narrow-'+id,8)}
   await p.evaluate(()=>{
     const c=surface().firstElementChild;window.ext=(c.getContext('webgl2')||c.getContext('webgl')).getExtension('WEBGL_lose_context');
     ext?.loseContext();
   });
   if(await p.evaluate(()=>!!ext)){
     await p.waitForSelector('.genesis-laboratory[data-renderer=canvas]');await snap('narrow-lost',8);
     await p.evaluate(()=>ext.restoreContext());await p.waitForSelector('.genesis-laboratory[data-renderer=webgl]');
     await snap('narrow-restored',8);report.recovery=true;
   }
   await p.setViewportSize({width:568,height:320});
   await p.evaluate(()=>{
     const orig=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:orig.call(this,type,...args)};
   });
   for(const id of ['M02','M03','M04','M05','M07','M08']){await start(id,'canvas');await snap('flat-'+id,14)}
   assert.ok(await p.evaluate(()=>{scene.dispose();scene.dispose();scene.set({time:4});return !document.querySelector('canvas')}));
   assert.deepEqual(report.errors,[]);report.pass=true;
 }finally{
   fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
   await c?.close();await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
