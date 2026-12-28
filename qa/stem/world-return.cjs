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
   await go('worlds','.cu-hero .next');
   assert.equal(new URL(p.url()).hash,'#menu');
   assert.equal(await q('.cu-continue').count(),0);
   assert.equal(await q('.next').count(),1);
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
   // Statistics leads because it is the open journal. The latest planet course
   // stays one tap away, and only one of them is the marked next step.
   const course='.cu-continue:not(.next)';
   await go('menu',course);
   await p.reload();await q(course).waitFor();
   assert.equal(await q('.cu-hero').count(),0);
   assert.equal(await q('.next').count(),1);
   assert.equal(await q('.cu-continue').count(),2);
   assert.equal(await q('.cu-continue.next').getAttribute('href'),'#city/cases');
   assert.match(await q('.cu-continue.next').innerText(),/Continue/);
   assert.equal(await q(course).getAttribute('href'),'#study/U02-P01-C01-T01');
   await shot('home');
   await q(course).tap();await q('[data-act=guide]').waitFor();
   assert.equal(await q('article.fl').getAttribute('data-field'),'U02-P01-C01-T01');
   await go('menu','.cu-find input');
   const find=q('.cu-find input'),seen=()=>q('.cu-planet:visible').evaluateAll(els=>els.map(e=>e.dataset.planet));
   const chemistry=await p.evaluate(()=>CourseCatalog.filter(c=>c.id.startsWith('U03-')).map(c=>c.id));
   assert.deepEqual(await q('[data-universe="U03"] .cu-planet').evaluateAll(els=>els.map(e=>e.dataset.planet)),chemistry);
   await find.fill('U03');
   assert.deepEqual(await seen(),chemistry);
   assert.equal(await q('.cu-universe:visible').count(),1);
   assert.equal(await q('#cu-count').innerText(),chemistry.length+' planets match');
   await find.fill('statistics likelihood');
   assert.ok((await seen()).includes('U01-P01'));
   assert.equal(await q('[data-planet="U01-P01"]').getAttribute('href'),'#statistics');
   await shot('statistics');
   await find.fill('U02-P01 mechanics');
   assert.deepEqual(await seen(),['U02-P01']);
   assert.equal(await q('#cu-count').innerText(),'1 planet match');
   await shot('filtered');
   await find.fill('likelihood zzzz');
   assert.deepEqual(await seen(),[]);
   assert.match(await q('#cu-count').innerText(),/No planet matches/);
   await find.fill('');
   assert.equal((await seen()).length,68);
   assert.equal(await q('#cu-count').isVisible(),false);
   await find.fill('likelihood');await q('.cu-find button').tap();
   await q('#matches a[href="#city/likelihood"]').waitFor();
   assert.equal(await q('.search input').inputValue(),'likelihood');
   assert.equal(await stats(),first);
   // Only the two journals in use are listed. The rest wait in a closed section.
   await go('notebook','.cu-tabs');
   assert.deepEqual((await q('main a[href^="#dossier/"]:visible').evaluateAll(els=>els.map(e=>e.hash.slice(9)))).sort(),ids);
   assert.equal(await q('main details:not([open]) a[href^="#dossier/"]').count(),65);
   await q('.score').tap();await q('#legacy-backup').waitFor({state:'attached'});
   assert.match(await q('main').innerText(),/Discovery stars/);
   assert.match(await q('main').innerText(),/Classic campaign/);
   await shot('history');
   assert.equal(await notes(),state);assert.deepEqual(fail,[]);
   console.log('PASS course selection, two untouched journals, latest workshop, classic history and static globe at 320px');
 }finally{await ctx?.close();await host.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
