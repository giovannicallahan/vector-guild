/* Narrow-screen course resume and grade visibility on a private journal.
   Use two different universes. Exercise the portrait-only fallback. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),os=require('node:os');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/world-return-'+engine+'-'));
(async()=>{
 const host=await serve(0);let ctx;
 try{
   console.log(out);
   ctx=await driver.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(),'mira-return-')),{
     headless:true,isMobile:true,hasTouch:true,viewport:{width:320,height:720},serviceWorkers:'block',reducedMotion:'reduce',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   const p=ctx.pages()[0],fail=[];
   await ctx.route('**/*',r=>r.request().url().startsWith(host.url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
   await ctx.addInitScript(()=>{
     const orig=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(kind,...args){if(/webgl/i.test(kind))return null;return orig.call(this,kind,...args)};
   });
   p.on('pageerror',err=>fail.push(err.message));p.setDefaultTimeout(6000);
   const q=s=>p.locator(s);
   const shot=async name=>{
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     await p.screenshot({path:path.join(out,name+'.png'),fullPage:true});
   };
   const go=async (hash,sel)=>{
      await p.goto(host.url+'learn.html#'+hash);
      await q(sel).first().waitFor();
   };
   const ids=['U01-P02','U02-P01'];
   await go('worlds','#pc-query');
   assert.equal(await q('.pc-resume').count(),0);
   assert.equal(await q('.score span').isVisible(),false);
   const notes=async()=>p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mira-course-')).sort().map(k=>[k,localStorage.getItem(k)]))));
   for(const pid of ids){
     await go('world/'+pid,'.pc-globe img');
     await p.waitForFunction(()=>document.querySelector('.pc-globe img')?.naturalWidth===512);
     assert.equal(await q('.pc-globe[data-ready]').count(),0);
     if(pid==='U02-P01'){
       await q('.pc-skills summary').tap();
       assert.equal(await q('[data-skill]').count(),2);
       const item=q('[data-skill="0"]');
       await item.getByText('Divide v by u.',{exact:true}).tap();
       assert.equal(await item.locator('a').getAttribute('href'),'#study/U01-P03-C01-T01');
       await item.locator('[data-again]').tap();
       await item.getByText('Subtract b on both sides.',{exact:true}).tap();
       assert.equal(await item.locator('a').count(),0);
       assert.match(await item.innerText(),/Ready/);
       assert.equal(await p.evaluate(()=>localStorage.getItem('mira-course-v1:U02-P01')),null);
       await shot('optional');
     }
     await q('.pc-overview a.primary').tap();
     await q('.fl-stage').waitFor();
     await q('input[name=idea]').first().check();
     await q('input[name=reason]').first().check();
     await q('[data-form=predict] button').tap();
     await q('[data-act=guide]').waitFor();
   }
   const state=await notes();
   // A learner following a Chemistry skill link to Statistics must rejoin
   // the original journal, including a pinned observation, without grading.
   await go('city/cases','[data-s=predict][data-value=unsure]');
   await q('[data-s=predict][data-value=unsure]').tap();
   await q('[data-s=pin]').tap();await q('.pinned').waitFor();
   const stats=()=>p.evaluate(()=>localStorage.getItem(StatProgress.KEY));
   const first=await stats();assert.ok(first);
   await go('world/U03-P04','.pc-skills summary');await q('.pc-skills summary').tap();
   assert.equal(await q('[data-skill]').count(),2);
   const card=q('[data-skill="1"]');
   await card.getByText('A date',{exact:true}).tap();
   assert.equal(await card.locator('a').getAttribute('href'),'#city/cases');
   await shot('bridge');await card.locator('a').tap();await q('.pinned').waitFor();
   assert.equal(await stats(),first);assert.equal(await notes(),state);
   await go('world/U03-P02','.pc-skills summary');await q('.pc-skills summary').tap();
   await q('[data-skill="0"]').getByText('One pure element',{exact:true}).tap();
   assert.equal(await q('[data-skill="0"] a').getAttribute('href'),'#study/U03-P01-C01-T02');
   await q('[data-skill="0"] a').tap();
   await q('[data-field="U03-P01-C01-T02"] .fl-stage').waitFor();
   assert.equal(await notes(),state);assert.equal(await stats(),first);
   assert.equal(Object.keys(JSON.parse(state)).length,2);
   await go('map','.pc-resume');
   await p.reload();await q('.pc-resume').waitFor();
   assert.equal(await q('.pc-resume').getAttribute('href'),'#study/U02-P01-C01-T01');
   await shot('home');
   await q('.pc-resume').tap();await q('[data-act=guide]').waitFor();
   assert.equal(await q('article.fl').getAttribute('data-field'),'U02-P01-C01-T01');
   await go('worlds','#pc-active');
   await q('#pc-universe').selectOption('U03');
   const chemistry=await p.evaluate(()=>CourseCatalog.filter(c=>c.id.startsWith('U03-')).length);
   assert.equal(await q('.pc-tile:visible').count(),chemistry);
   assert.ok(await q('.pc-research').isHidden());
   await q('#pc-query').fill('likelihood');
   assert.ok(await q('#pc-none').isVisible());
   await q('#pc-none button').tap();
   assert.equal(await q('#pc-universe').inputValue(),'');
   await q('#pc-query').fill('statistics likelihood');
   assert.ok(await q('.pc-research').isVisible());
   assert.equal(await q('.pc-research a[href="#city/likelihood"]').count(),1);
   assert.match(await q('.pc-research a[href="#city/cases"]').innerText(),/Continue/);
   await shot('statistics');
   await q('#pc-query').fill('');
   await q('#pc-active').tap();
   assert.equal(await q('#pc-count').innerText(),'3 playable');
   assert.equal(await q('[data-locked]:visible').count(),0);
   assert.equal(await stats(),first);
   assert.equal(await q('.pc-tile:visible').count(),2);
   await q('#pc-query').fill('Mechanics');
   assert.equal(await q('.pc-tile:visible').count(),1);
   assert.equal(await q('.pc-tile:visible').getAttribute('data-planet'),'U02-P01');
   await shot('filtered');
   await q('.score').tap();await q('#legacy-backup').waitFor({state:'attached'});
   assert.match(await q('main').innerText(),/Discovery stars/);
   assert.match(await q('main').innerText(),/Classic campaign/);
   await shot('history');
   assert.equal(await notes(),state);assert.deepEqual(fail,[]);
   console.log('PASS course selection, two untouched journals, latest workshop, classic history and static globe at 320px');
 }finally{await ctx?.close();await host.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
