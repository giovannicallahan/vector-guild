/* Local mobile viewport and lifecycle probes. PLAYWRIGHT_PATH selects an
   installed package. STEM_ENGINE=webkit switches to WebKit. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const preview=require('../preview-site.js'),pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const engine=process.env.STEM_ENGINE||'chromium';
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../android-check/evidence/swarm-reentry-'+engine+'-'));
const report={engine,states:[],errors:[]};
console.log('Evidence',out);
(async()=>{
 const server=await preview(0,(req,res)=>{
   if(req.url!=='/away.html')return false;
   res.writeHead(200,{'Content-Type':'text/html'});
   res.end('<title>Off the atlas</title>Local history fixture');
   return true;
 });
 let c,p;
 try{
   c=await pw[engine].launchPersistentContext(path.join(out,'profile'),{
     headless:true,viewport:{width:360,height:731},deviceScaleFactor:3,hasTouch:true,isMobile:true,
     serviceWorkers:'block',reducedMotion:'reduce',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,
       ignoreDefaultArgs:['--disable-back-forward-cache'],
       args:['--mute-audio','--disable-background-networking','--enable-unsafe-swiftshader']}:{} )
   });
   await c.addInitScript(()=>{
     const targets=[],contexts=[];
     const events=['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click','keydown','wheel','webglcontextlost'];
     const add=EventTarget.prototype.addEventListener,remove=EventTarget.prototype.removeEventListener;
     EventTarget.prototype.addEventListener=function(type,fn,opts){
       if(events.includes(type)&&this instanceof Element&&String(this.className).startsWith('sg-'))targets.push({element:this,type,fn});
       return add.call(this,type,fn,opts);
     };
     EventTarget.prototype.removeEventListener=function(type,fn,opts){
       const k=targets.findIndex(t=>t.element===this&&t.type===type&&t.fn===fn);
       if(k>=0)targets.splice(k,1);
       return remove.call(this,type,fn,opts);
     };
     const get=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...args){
       if(/webgl/.test(type)&&location.search==='?fallback')return null;
       const gl=get.call(this,type,...args);
       if(gl&&/webgl/.test(type)&&this.classList.contains('sg-world')&&!contexts.includes(gl))contexts.push(gl);
       return gl;
     };
     window.live=()=>({acquired:contexts.length,live:contexts.filter(g=>!g.isContextLost()).length,
       stale:targets.filter(t=>!t.element.isConnected).map(t=>t.type),total:targets.length,
       pointer:targets.filter(t=>t.type.startsWith('pointer')).length});
     window.remember=(type,event)=>{
       const key='atlas-qa-history',sessions=JSON.parse(sessionStorage.getItem(key)||'[]');
       sessions.push({type,persisted:event.persisted,...live()});
       sessionStorage.setItem(key,JSON.stringify(sessions));
     };
     addEventListener('pageshow',e=>remember('show',e));
     addEventListener('load',()=>addEventListener('pagehide',e=>Promise.resolve().then(()=>remember('hide',e))));
   });
   p=c.pages()[0]||await c.newPage();p.setDefaultTimeout(15000);
   p.on('pageerror',e=>report.errors.push(String(e)));
   p.on('request',r=>{if(!r.url().startsWith(server.url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))report.errors.push('External request '+r.url())});
   const frames=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   const url=server.url+'learn.html#statistics';
   const inspect=async(name,mode='webgl')=>{
     await p.waitForSelector('.sg-atlas[data-renderer='+mode+'] .sg-pin:not([hidden])');
     await frames();
     const result=await p.evaluate(()=>{
       const atlas=document.querySelector('.sg-stage'),box=atlas.getBoundingClientRect();
       const world=atlas.querySelector('canvas.sg-world'),b=world.getBoundingClientRect();
       const current=world.getContext('webgl2')||world.getContext('webgl');
       const vp=current?Array.from(current.getParameter(current.VIEWPORT)):null;
       return {...live(),vp,buffer:[world.width,world.height],stage:[box.width,box.height],canvas:[b.width,b.height],
         error:current?.getError()||0,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
         zoom:atlas.querySelector('.sg-scale').textContent,profile:document.querySelector('.sg-select').value,
         pins:[...atlas.querySelectorAll('.sg-pin:not([hidden])')].map(el=>[el.dataset.country,el.dataset.city||'',el.style.transform]),
         stars:document.querySelector('.cd-stars').dataset.stars,overflow:document.documentElement.scrollWidth>innerWidth};
     });
     report.states.push({name,...result});
     assert.equal(result.reduced,true);assert.equal(result.overflow,false);assert.equal(result.error,0);
     assert.deepEqual(result.stale,[]);assert.equal(result.pointer,4);
     assert.equal(result.live,mode==='webgl'?1:0);
     assert.ok(result.pins.length&&+result.stars>100);
     await p.locator('.sg-stage').screenshot({path:path.join(out,name+'.png')});
     return result;
   };
   const navigate=async(hash)=>{
     await p.evaluate(hash=>{location.hash=hash},hash);
     await p.waitForFunction(()=>location.hash==='#country/01'?document.body.dataset.location==='country':document.body.dataset.location==='statistics');
   };
   await p.goto(url);
   const start=await inspect('start');
   await navigate('country/01');await inspect('country');
   await navigate('statistics');const back=await inspect('back');
   assert.equal(back.acquired,1);
   assert.deepEqual(back.pins,start.pins);
   await p.setViewportSize({width:755,height:308});const land=await inspect('landscape');
   assert.deepEqual(land.buffer,start.buffer);
   await p.locator('.sg-select').selectOption('02');await frames();
   const zoom=await inspect('selected');
   assert.equal(zoom.zoom,'3.4×');assert.ok(zoom.pins.some(x=>x[1]==='frequency'));
   await p.setViewportSize({width:360,height:731});await inspect('portrait');
   await p.evaluate(()=>{location.hash='city/cases'});
   await p.waitForSelector('.sg-atlas',{state:'detached'});await frames();
   const left=await p.evaluate(()=>live());
   report.states.push({name:'left',...left});
   assert.equal(left.live,0);assert.deepEqual(left.stale,[]);assert.equal(left.total,0);
   await navigate('statistics');const resumed=await inspect('resumed');
   assert.equal(resumed.acquired,2);assert.equal(resumed.profile,'02');
   await p.goto(server.url+'away.html');
   await p.goBack({waitUntil:'commit'});
   await p.waitForSelector('.sg-pin:not([hidden])');
   await inspect('history-back');
   report.history=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('atlas-qa-history')));
   const last=report.history.find(e=>e.type==='hide');
   assert.ok(last);assert.equal(last.total,0);assert.equal(last.live,0);
   await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
   await frames();
   const hidden=await p.evaluate(()=>live());
   assert.equal(hidden.live,0);assert.equal(hidden.total,0);
   await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))).catch(e=>{
     if(!/context was destroyed|navigation|Execution context/i.test(String(e)))throw e;
   });
   await inspect('persisted-reload');
   await p.evaluate(()=>{
     const canvas=document.querySelector('.sg-world'),gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
     gl.getExtension('WEBGL_lose_context').loseContext();
   });
   await inspect('loss','canvas');
   await p.goto(server.url+'learn.html?fallback#statistics');await inspect('fallback','canvas');
   assert.deepEqual(report.errors,[]);
   console.log('Passed',report.states.length,'states, history',report.history);
 }catch(err){
   report.error=String(err);throw err;
 }finally{
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
   await c?.close();await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
