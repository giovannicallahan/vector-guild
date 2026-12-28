/* Fresh profiles only. Evidence stays outside the source tree. */
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const preview=require('../preview-site.js');
(async()=>{
 const dir=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/legacy-')),server=await preview(),url=server.url+'index.html?classic=1#sector/applied';
 console.log(dir);
 const profile=path.join(dir,'profile');
 let ctx;
 async function boot(offline){
   ctx=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:true,chromiumSandbox:true,offline,args:['--mute-audio','--disable-background-networking'],viewport:{width:1152,height:820}});
   const p=ctx.pages()[0];p.setDefaultTimeout(15000);
   if(!offline)await p.addInitScript(()=>{if(!localStorage.getItem('vector-guild-save-v2')){
    localStorage.setItem('vector-guild-save-v2',JSON.stringify({v:2,seed:40,intro:true,realms:{la:{solved:['q01'],tools:[],xp:10}},meta:{stardust:45}}));
    localStorage.setItem('mc-mira-intro','1');localStorage.setItem('mc-bridge-intro','1');
   }});
   await p.goto(url,{waitUntil:'domcontentloaded'});return p;
 }
 try{
 let p=await boot(false);
 const open=async()=>{await p.locator('.mc-cinema-button').first().click();await p.locator('[data-film="orbit"]').click();await p.waitForFunction(()=>document.querySelector('video.mco-video')?.currentTime>0.08);await p.locator('.mco-play').click()};
 await open();assert.equal(await p.evaluate(()=>MCReels.length),32);
 const raw=()=>p.evaluate(()=>localStorage.getItem('vector-guild-save-v2')),before=await raw();
 await p.locator('.mco-options button').first().click();
 assert.match(await p.locator('.mco-note').innerText(),/Right/);
 await p.locator('.mco-tabs button').last().click();
 await p.locator('.mc3-pin').click();await p.getByRole('button',{name:'Decrease Blue laps'}).click();
 assert.match(await p.locator('.mc3-read').innerText(),/1.59/);
 await p.screenshot({path:path.join(dir,'orbit.png')});
 console.log({now:await p.locator('.mc3-read').innerText(),pinned:await p.locator('.mc3-previous').innerText()});
 await p.locator('.mco-tabs button').first().click();await p.locator('.mco-tabs button').last().click();
 assert.ok(await p.locator('.mc3-pinned').isVisible());
 await p.locator('.mco-exit').click();assert.equal(await raw(),before);
 await p.evaluate(()=>navigator.serviceWorker.ready.then(r=>r.active.state));await p.reload();await open();
 assert.equal(await p.locator('.mco-options [aria-pressed=true]').count(),0);
 await p.locator('.mco-tabs button').last().click();assert.ok(await p.locator('.mc3-pin').isVisible());
 assert.equal(await raw(),before);await ctx.close();
 p=await boot(true);await open();assert.equal(await raw(),before);
 console.log('PASS 32 films, prediction answered, Orbit model pinned, compared, preserved between tabs, transient after reload, save unchanged on offline restart');
 }finally{await ctx?.close();await server.close()}
})().catch(e=>{console.error(e.message.slice(0,640),e.stack?.split('\n').slice(-4));process.exitCode=1});
