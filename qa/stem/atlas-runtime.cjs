/* Cold installed PWA, range handling, GPU recovery, repeated scene disposal. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),preview=require(process.env.MIRA_RUNTIME_REFERENCE?path.resolve(process.env.MIRA_RUNTIME_REFERENCE,'qa/preview-site.js'):'../preview-site.js');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const out=fs.mkdtempSync(path.resolve('../evidence','runtime-')),stats={errors:[],heap:[]};
const loc=s=>page.locator(s).first(),wait=async s=>loc(s).waitFor(),btn=async key=>loc('[data-s='+key+']').click();
let ctx,page,server;
const go=async hash=>page.evaluate(k=>location.hash=k,hash);
const shot=async name=>page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
async function profile(offline){
 const start=Date.now();
 ctx=await chromium.launchPersistentContext(path.join(out,'profile'),{channel:'chrome',headless:true,chromiumSandbox:true,offline,serviceWorkers:'allow',args:['--mute-audio','--disable-background-networking','--disable-component-update'],viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 page=ctx.pages()[0];page.setDefaultTimeout(11000);
 page.on('pageerror',e=>stats.errors.push(e.message));
 await page.goto(server.url+'learn.html#city/cases',{waitUntil:'domcontentloaded'});
 await wait('h1');
 stats[offline?'offlineStart':'onlineStart']=Date.now()-start;
}
async function main(){
 console.log(out);server=await preview();await profile(false);await wait('video');
 await page.evaluate(async()=>Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,fail)=>setTimeout(()=>fail(Error("No installed service worker")),110000))]));
 stats.cache=await page.evaluate(async()=>Promise.all((await caches.keys()).map(async k=>[k,(await(await caches.open(k)).keys()).length])));
 console.log('cache',stats.cache);
 await btn('predict');await btn('pin');await loc('[data-s=set][aria-pressed=false]').click();
 const copy=await page.evaluate(()=>StatisticsPlanet.db.export());await ctx.close();await profile(true);
 await wait('.pinned');assert.equal(await page.evaluate(()=>StatisticsPlanet.db.export()),copy);
 stats.media=await page.evaluate(async()=>{
   const results=[];
   for(const film of Object.values(StatisticsFilms)){
     try{const res=await fetch(film.src,{headers:{Range:'bytes=64-127'}});results.push([film.id,res.status,(await res.arrayBuffer()).byteLength])}
     catch{results.push([film.id,'offline failure'])}
   }
   return results;
 });
 await btn('rewatch');await wait('video');await page.waitForTimeout(280);await shot('01-offline');
 const bad=stats.media.filter(x=>x[1]!==206||x[2]!==64);
 assert.equal(bad.length,0,'Range errors '+JSON.stringify(bad.slice(0,2)));
 await loc('.mco-play').click();await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.3);
 await loc('.mco-play').click();await btn('stills');await btn('forward');await btn('rewatch');await wait('.pinned');
 await go('statistics');await wait('.sg-world');await page.waitForTimeout(600);
 stats.globe=await page.evaluate(async()=>{
   const c=document.querySelector('.sg-world'),gl=c.getContext('webgl2')||c.getContext('webgl'),times=[];
   const gpu=gl?.getExtension('WEBGL_debug_renderer_info');
   let last;
   for(let i=0;i<100;i++){
     c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
     const t=await new Promise(r=>requestAnimationFrame(r));if(i>9)times.push(t-last);last=t;
   }
   const order=times.slice().sort((a,b)=>a-b),mean=times.reduce((a,b)=>a+b)/times.length;
   return {gpu:gpu?gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL):'fallback',mean,p95:order[Math.floor(.95*order.length)],fps:1000/mean,camera:StatisticsPlanet.db.state().camera};
 });
 console.log('globe',stats.globe);
 const lost=await page.evaluate(()=>{const c=document.querySelector('.sg-world'),gl=c.getContext('webgl2')||c.getContext('webgl'),ext=gl?.getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();return true});
 if(lost){await wait('[data-renderer=canvas]');stats.lost=true;await shot('02-fallback')}
 const cdp=await ctx.newCDPSession(page);
 for(let i=0;i<20;i++){
   await go('city/cases');await wait('.pinned');await btn('rewatch');await wait('video');
   await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
   assert.equal(await page.locator('video').count(),1);
   if(i%5===0){
     await loc('.mco-play').click();await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.05);
     await page.setViewportSize(i%10===0?{width:844,height:390}:{width:390,height:844});
   }
   await btn('rewatch');await wait('.pinned');
   await go('statistics');await wait('.sg-world');await page.waitForTimeout(100);
   assert.equal(await page.locator('video').count(),0);assert.equal(await page.locator('.sg-world').count(),1);
   if([4,9,14,19].includes(i)){
     await cdp.send('HeapProfiler.collectGarbage');const m=await cdp.send('Runtime.getHeapUsage');
     stats.heap.push({cycle:i+1,used:m.usedSize,backing:m.backingStorageSize});
   }
 }
 await shot('03-return');assert.equal(stats.errors.length,0);
 console.log('PASS 105 offline ranges and 20 cycles',stats.onlineStart,stats.offlineStart,stats.heap);
}
main().catch(async e=>{console.error(e.message.slice(0,600));process.exitCode=1;await shot('failure').catch(()=>{})})
.finally(async()=>{fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(stats,null,2));await ctx?.close();server?.close()});
