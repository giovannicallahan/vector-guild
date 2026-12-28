/* Offline renderer verification. Run from source, with PLAYWRIGHT_PATH
   pointing to an existing local install, optionally STEM_ENGINE=webkit. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const crypto=require('node:crypto'),preview=require('../preview-site.js');
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const engine=process.env.STEM_ENGINE||'chromium';
const out=fs.mkdtempSync(path.resolve('../evidence','pond-scene-'+engine+'-'));
const report={engine,errors:[],shots:[]};
console.log('Evidence',out);
(async()=>{
 const server=await preview(0,(req,res)=>{
   if(req.url!=='/pond-test.html')return false;
   res.writeHead(200,{'Content-Type':'text/html'});
   res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
     <link rel="icon" href="data:,"><style>*{margin:0}#pond{position:relative;height:100vh;overflow:hidden}</style>
     <div id="pond"></div><script src="models/engine.js"></script><script src="genesis/experiments/pond.js"></script>`);
   return true;
 });
 let c,p;
 try{
   c=await pw[engine].launchPersistentContext(path.join(out,'profile'),{
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking','--enable-unsafe-swiftshader']}:{}),
     headless:true,serviceWorkers:'block',reducedMotion:'no-preference',viewport:{width:1280,height:720},hasTouch:true
   });
   p=c.pages()[0]||await c.newPage();
   await p.route('**/*',r=>r.request().url().startsWith(server.url)?r.continue():r.abort());
   p.on('pageerror',e=>report.errors.push(e.message));
   p.on('console',msg=>{if(msg.type()==='error'){report.errors.push(msg.text());console.log(msg.text().slice(0,400))}});
   p.setDefaultTimeout(12000);
   await p.goto(server.url+'pond-test.html');
   await p.evaluate(()=>{
     const get=HTMLCanvasElement.prototype.getContext;
     window.cpuMatte=[];
     HTMLCanvasElement.prototype.getContext=function(type,opts,...rest){
       if(type==='2d'&&this.width===2048&&this.height===480)
         cpuMatte.push(opts?.willReadFrequently===true);
       return get.call(this,type,opts,...rest);
     };
     window.pondAPI=GenesisPond.mount(document.querySelector('#pond'));
     window.surface=()=>document.querySelector('.genesis-pond');
     window.render=value=>{
       pondAPI.set(value);
       const screen=surface(),canvas=[...screen.children].find(c=>getComputedStyle(c).display!=='none');
       return {renderer:screen.dataset.renderer,size:[canvas.width,canvas.height],label:screen.getAttribute('aria-label')};
     };
   });
   await p.waitForSelector('.genesis-pond[data-renderer=webgl]');
   report.cpuMatte=await p.evaluate(()=>cpuMatte);
   assert.deepEqual(report.cpuMatte,[true],'Static watershed must rasterize before GPU texture upload');
   async function shot(name,time,night=0,mode='intro',motion=true,renderer='webgl'){
     const frame=await p.evaluate(s=>render(s),{time,night,mode,motion});
     // Flush compositing after a viewport or emulated media change.
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
     const png=await p.screenshot({path:path.join(out,name+'.png')});
     assert.ok(png.length>20000,'Blank or nearly empty '+name);
     const sha=crypto.createHash('sha256').update(png).digest('hex');
     report.shots.push({name,viewport:p.viewportSize(),...frame,sha});
     assert.equal(frame.renderer,renderer);
     assert.ok(frame.size[0]*frame.size[1]<1362500);
     assert.doesNotMatch(frame.label,/\d|fall|dawn|rise|oxygen/i);
     console.log(name,frame.renderer,png.length);
     return sha;
   }
   async function equivalent(a,b){
     if(a===b)return;
     // WebKit can dither a handful of antialiased edge pixels. Preserve
     // exact hashes and also bound both the count and size of any changes.
     const delta=await p.evaluate(async frames=>{
       const bits=await Promise.all(frames.map(async bytes=>{
         const image=new Image();image.src='data:image/png;base64,'+bytes;await image.decode();
         const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
         const g=c.getContext('2d');g.drawImage(image,0,0);
         return g.getImageData(0,0,c.width,c.height).data;
       }));
       let count=0,max=0;
       for(let i=0;i<bits[0].length;i++)if(bits[0][i]!==bits[1][i]){
         max=Math.max(max,Math.abs(bits[0][i]-bits[1][i]));count++;
       }
       return {count,max,ratio:count/bits[0].length};
     },[a,b].map(sha=>fs.readFileSync(path.join(out,report.shots.find(s=>s.sha===sha).name+'.png'),'base64')));
     (report.pixelDifferences??=[]).push(delta);
     assert.ok(delta.ratio<.0001&&delta.max<=4,JSON.stringify(delta));
   }
   const first=await shot('01-opening',0);
   const day=await shot('02-day',4);
   const dusk=await shot('03-dusk',7.7);
   const night=await shot('04-night',14,.5,'experiment');
   const dawn=await shot('05-dawn',16,1,'compare');
   assert.equal(new Set([first,day,dusk,night,dawn]).size,5);
   await equivalent(await shot('06-replay',0),first);
   await equivalent(await shot('07-reverse',4),day);
   const sunset=await shot('07a-sunset',16,0,'experiment',false);
   await equivalent(sunset,await shot('07b-sunlit',4,0,'intro',false));
   assert.notEqual(sunset,await shot('07c-dark',16,.25,'experiment',false));
   await p.setViewportSize({width:320,height:450});
   await shot('08-portrait',4);
   await p.setViewportSize({width:568,height:320});
   await p.emulateMedia({reducedMotion:'reduce'});
   await equivalent(await shot('09-static',8),await shot('10-static',12));
   await p.emulateMedia({reducedMotion:'no-preference'});
   await equivalent(await shot('11-still',8,0,'intro',false),await shot('12-still',15,0,'intro',false));
   const live=await shot('12b-before-loss',4);
   await p.evaluate(()=>{
     const c=surface().lastElementChild;
     window.ext=(c.getContext('webgl2')||c.getContext('webgl')).getExtension('WEBGL_lose_context');
     ext?.loseContext();
   });
   if(await p.evaluate(()=>!!ext)){
     await p.waitForSelector('.genesis-pond[data-renderer=canvas]');
     await shot('13-lost',4,0,'intro',true,'canvas');
     await p.evaluate(()=>ext.restoreContext());
     await p.waitForSelector('.genesis-pond[data-renderer=webgl]');
     await equivalent(await shot('14-restored',4),live);report.recovery=true;
   }
   await p.evaluate(()=>{
     pondAPI.dispose();pondAPI.dispose();pondAPI.set({time:4});
     if(surface())throw Error('Retained renderer');
     const orig=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:orig.call(this,type,...args)};
     window.pondAPI=GenesisPond.mount(document.querySelector('#pond'));
   });
   await shot('15-fallback',0,0,'intro',true,'canvas');
   await shot('16-fallback',10,.45,'experiment',true,'canvas');
   assert.ok(await p.evaluate(()=>{pondAPI.dispose();return !document.querySelector('canvas')}));
   assert.deepEqual(report.errors,[]);report.pass=true;
 }finally{
   fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
   await c?.close();await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
