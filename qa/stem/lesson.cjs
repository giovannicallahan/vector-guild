/* Whole journey on a fresh loopback origin, including cold offline restart.
 * PLAYWRIGHT_PATH may point to any local installation of playwright. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('../preview-site.js');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const out=fs.mkdtempSync(path.resolve(process.env.STEM_EVIDENCE||'../evidence','lesson-'));
const worker=!process.argv.includes('--quick'), cycle=process.argv.includes('--cycles');
const report={url:'',errors:[],sizes:{},cycles:[]};
const KEY='mira-stem-v1', V2='vector-guild-save-v2',id='chemistry.solutions.dilution';
const sample=JSON.stringify({v:2,seed:42,intro:true,realms:{kitchen:{xp:30,solved:['v1','v2','v3'],tools:[],clean:['v1']},la:{solved:['q01'],tools:[],xp:10}},meta:{ach:['first'],dust:45,resume:{realm:'kitchen',mission:'v1'}}});
let ctx,page,server;
const loc=s=>page.locator(s);
const act=async(type,value)=>loc('[data-action="'+type+'"]'+(value!==undefined?'[data-value="'+value+'"]':'')).first().click();
const click=async s=>loc(s).first().click();
const wait=async s=>loc(s).first().waitFor({state:'visible'});
const tick=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
const saved=async()=>page.evaluate(({KEY,V2})=>[localStorage.getItem(KEY),localStorage.getItem(V2)],{KEY,V2});
async function shot(name,full=true){
 await page.evaluate(()=>document.fonts.ready);await tick();
 const fit=await page.evaluate(()=>[window.innerWidth,document.documentElement.scrollWidth]);
 assert.equal(fit[0],fit[1],'overflow '+name);
 await page.screenshot({path:path.join(out,name+'.png'),fullPage:full,animations:'disabled'});
}
async function profile(offline=false){
 ctx=await chromium.launchPersistentContext(path.join(out,'profile'),{
  headless:true,channel:'chrome',chromiumSandbox:true,serviceWorkers:worker?'allow':'block',offline,
  args:['--mute-audio','--disable-background-networking','--disable-component-update'],viewport:{width:1340,height:878},hasTouch:true
 });
 page=ctx.pages()[0];page.setDefaultTimeout(12000);
 page.on('pageerror',e=>report.errors.push(e.message));
 if(!offline)await page.addInitScript(({V2,sample})=>{
   if(!localStorage.getItem(V2))localStorage.setItem(V2,sample);
 },{V2,sample});
 await page.goto(server.url,{waitUntil:'domcontentloaded'}).catch(e=>{if(!/ERR_ABORTED/.test(e.message))throw e});
 await wait('.mcs-atlas .mcs-planet');
}
const status=async()=>page.evaluate(()=>({
 screens:document.querySelectorAll('video').length,
 players:[...document.querySelectorAll('video,audio')].filter(v=>!v.paused).length,
 heap:performance.memory?.usedJSHeapSize||null,canvases:document.querySelectorAll('canvas').length,
 nodes:document.getElementsByTagName('*').length
}));
async function open(){
 await click('[href="#subject/chemistry"]');await click('[href="#lesson/'+id+'"]');
 await wait('.guide');
}
async function film(){
 await click('.mco-play');await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.12);
 assert.equal((await status()).players,1);await click('.mco-play');assert.ok(await loc('video').evaluate(v=>v.paused));
}
async function check(){
 console.log(out);server=await http();report.url=server.url;await profile();
 await shot('01-map');
 await click('.mast a[href="#menu"]');await wait('.world');
 assert.equal(await loc('.world').count(),15);
 const menuCanvases=(await status()).canvases;
 // The star chart shows planet portraits and holds no canvas of its own.
 assert.equal(await loc('.cu-planet[data-planet] img').count(),68);
 assert.equal(await loc('main canvas').count(),0);
 await open();await wait('video');await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
 assert.equal(await loc('table').count(),0);
 assert.equal(await page.evaluate(()=>typeof window.GenesisDilution),'undefined');
 report.mapMs=await page.evaluate(()=>performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd);
 await shot('02-film');await film();await click('.mco-words summary');await click('.mco-cue:nth-child(3)');
 await page.waitForFunction(()=>document.querySelector('video').currentTime>=7.9);
 await act('stills');assert.equal((await status()).players,0);await act('next');
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'next');
 await act('next');await act('next');await shot('03-stills');
 await act('film');await page.setViewportSize({width:390,height:844});await shot('04-phone-film');
 await act('predict','yes');await wait('[data-action=add]');assert.equal(await loc('.unit').count(),12);
 assert.match(await loc('table').innerText(),/100 mL\s+12 units\s+12 units/);
 await act('add');assert.equal(await loc('.unit').count(),24);await shot('05-phone-trace');
 await act('pin');await shot('06-pin');
 const pin=await saved();
 await page.reload();await wait('[data-action=remove]');assert.deepEqual(await saved(),pin);
 await act('remove');assert.equal(await loc('.unit').count(),18);await shot('07-portion');
 const table=await loc('table').innerText();
 assert.match(table,/200 mL\s+12 units\s+6 units/);assert.match(table,/100 mL\s+6 units\s+6 units/);
 await act('view','text');assert.equal(await loc('table').innerText(),table);
 assert.equal(await loc('.unit').count(),0);await shot('08-table');
 await act('reset');assert.equal(await loc('tbody tr').count(),1);
 await act('add');await act('pin');await act('remove');
 await page.setViewportSize({width:1340,height:915});
 await act('view','diagram');await shot('09-compare');
 await act('view','3d');
 await page.waitForFunction(()=>document.querySelector('.model3 canvas')?.width>300||document.querySelector('.bench .callout'));
 await tick();
 if(await loc('.model3 canvas').count()){
   report.graphics='3D';await click('[data-turn="1"]');await shot('10-model');
   const perf=await page.evaluate(async()=>{
     const c=document.querySelector('.model3 canvas'),ctx=c.getContext('webgl2')||c.getContext('webgl');
     const info=ctx.getExtension('WEBGL_debug_renderer_info'),gpu=info?ctx.getParameter(info.UNMASKED_RENDERER_WEBGL):ctx.getParameter(ctx.RENDERER);
     const deltas=[];let last;
     for(let i=0;i<80;i++){document.querySelector('[data-turn="1"]').click();const t=await new Promise(r=>requestAnimationFrame(r));if(last)deltas.push(t-last);last=t}
     const sum=deltas.reduce((a,b)=>a+b,0);deltas.sort((a,b)=>a-b);
     return {gpu,frames:deltas.length,avgMs:sum/deltas.length,p95Ms:deltas[Math.floor(deltas.length*.95)],fps:1000*deltas.length/sum};
   });report.frame=perf;
   const loss=await loc('.model3 canvas').evaluate(c=>{const g=c.getContext('webgl2')||c.getContext('webgl'),ex=g.getExtension('WEBGL_lose_context');if(ex){ex.loseContext();return true}return false});
   if(loss){await wait('.tanks');assert.equal(await loc('table').innerText(),table);await act('view','3d');await page.waitForFunction(()=>document.querySelector('.model3 canvas')?.width>300);report.recovery=true}
 }else report.graphics='fallback';
 await act('view','diagram');await act('compare');await act('choose','lost');await act('check');await wait('.guide .callout');await shot('11-wrong');
 assert.equal(await loc('.guide .callout').count(),1);
 await act('view','text');assert.match(await loc('.guide .callout').innerText(),/Dye column/);
 await act('view','diagram');await act('choose','spread');await act('check');await wait('[data-value="B"]');await shot('12-transfer');
 assert.match(await loc('table').innerText(),/100 mL\s+6 units/);assert.match(await loc('table').innerText(),/300 mL\s+18 units/);
 await act('choose','A');assert.ok(await loc('[data-action=check]').isDisabled());
 await act('choose','ratio');await act('check');await act('choose','B');await act('check');await wait('[data-action=fresh]');
 assert.equal(await loc('.score i').innerText(),'★ 0');
 await act('fresh');const amounts=await loc('tbody tr td:nth-child(3)').allTextContents();
 assert.equal(amounts.length,2);await act('choose',parseFloat(amounts[0])>parseFloat(amounts[1])?'A':'B');await act('choose','ratio');await act('check');
 await wait('.award');assert.equal(await loc('.score i').innerText(),'★ 1');await shot('13-earned');
 if(cycle){
   for(let i=0;i<20;i++){
     await act('rewatch');await click('.mco-play');await page.waitForFunction(()=>document.querySelector('video').currentTime>0);
     await act('return');assert.equal((await status()).players,0);
     await act('view','3d');await page.waitForFunction(()=>document.querySelector('.model3 canvas')?.width>300||document.querySelector('.bench .callout'));
     await click('nav a[href="#map"]');await wait('.mcs-atlas .mcs-planet');
     await click('.mast a[href="#menu"]');await wait('.world');await tick();
     const stats=await status();assert.equal(stats.screens,0);assert.equal(stats.players,0);assert.equal(stats.canvases,menuCanvases);
     report.cycles.push(stats);await open();await wait('.award');
   }
 }
 await click('.guide a[href="#notebook"]');await wait('.paper details');await click('.paper details summary');await shot('14-notebook');
 const final=await saved();assert.equal(final[1],sample);console.log('Core flow complete.',JSON.stringify(report.frame));
 if(worker){
   await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,null,{timeout:95000});
   report.worker=await page.evaluate(async()=>{const names=await caches.keys();return Promise.all(names.map(async n=>[n,(await(await caches.open(n)).keys()).length]))});
   await ctx.close();await profile(true);await click('.mast a[href="#menu"]');await open();await wait('.award');assert.deepEqual(await saved(),final);
   await act('rewatch');await film();await shot('15-offline');report.coldOffline=true;
 }
 assert.deepEqual(report.errors,[]);console.log('PASS',report.worker,report.coldOffline,report.graphics,report.recovery,report.cycles.length);
}
check().catch(async e=>{console.error(String(e.stack).slice(0,860),report.errors.slice(0,4));process.exitCode=1;await page?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{})})
.finally(async()=>{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));await ctx?.close();await server?.close()});
