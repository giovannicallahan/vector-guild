/* Exercise the animated (non-reduced-motion) flight path and Android Back. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const serve=require('../preview-site.js');
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/flight-'+engine+'-'));
(async()=>{
 const server=await serve(0);let browser;
 try{
   console.log(out);
   browser=await driver.launch({headless:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio']}:{} )});
   const page=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
   const errors=[];
   page.setDefaultTimeout(15000);
   page.on('pageerror',e=>errors.push(String(e)));
   page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
   await page.route('**/*',r=>r.request().url().startsWith(server.url)||/^(data|blob):/.test(r.request().url())?r.continue():r.abort());
   const get=s=>page.locator(s),tap=s=>get(s).tap(),wait=s=>get(s).waitFor(),back=async()=>{
     assert.equal(await page.evaluate(()=>window.VectorGuildBack()),true);
   };
   const snap=name=>page.screenshot({path:path.join(out,name+'.png')});
   const atlas='.mcs-atlas canvas[data-renderer]',math='.mcs-planet[data-planet="mathematics"]';
   const stats='.mcs-planet[data-planet="U01-P01"]';
   await page.goto(server.url+'learn.html#map');await wait(atlas);
   await tap('#mc-sound');await wait('.mc-mix[open]');await wait('.mc-system.mcs-paused');
   await back();await wait('.mc-system:not(.mcs-paused)');
   await tap(math);await wait('[data-flying]');await back();
   await wait('.mcs-atlas:not([data-flying])');
   await snap('galaxies');
   await tap(math);await wait('[data-flying]');await wait(stats);
   await page.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('.mcs-body'),i=>i.decode())));
   await snap('mathematics');
   await tap(stats);await wait('[data-flying]');await tap('.mcs-skip');
   await wait('#stat-globe');await back();await wait(stats);
   await tap('.mc-system-title a');await wait(atlas);
   await tap('[data-sector="1"]');await wait(atlas);
   await tap('[data-planet="engineering"]');await wait('[data-flying]');await tap('.mcs-skip');
   await wait('.mcs-planet[data-planet="U10-P01"]');
   await tap('.mcs-planet[data-planet="U10-P01"]');await wait('.pc-overview');
   await back();await wait('.mc-system-title');await back();await wait('.mcs-atlas');
   assert.equal(await get('[data-sector="1"]').getAttribute('aria-pressed'),'true');
   await tap('[data-sector="2"]');await wait(atlas);await tap('[data-planet="data-science"]');
   await wait('.mcs-planet:disabled[data-planet="U12-P01"]');
   assert.equal(await get('.mcs-planet:disabled').count(),5);
   await snap('locked');
   await back();await wait(atlas);
   await page.setViewportSize({width:740,height:360});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   await snap('rotated');
   for(const box of await get('.mcs-name').evaluateAll(items=>items.map(i=>i.getBoundingClientRect().toJSON()))){
     assert.ok(box.x>=0&&box.y>=0&&box.right<=741&&box.bottom<=360,JSON.stringify(box));
   }
   assert.deepEqual(errors,[]);
   console.log('PASS animated galaxy and planet flights, skip, pause, cancel, locks, Back, rotation and three sector renderers');
 }finally{await browser?.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
