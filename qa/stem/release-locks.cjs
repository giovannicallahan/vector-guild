/* Release check for the 68 playable planets. Uses an isolated synthetic journal. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const serve=require('../preview-site.js');
const roster=require('../../docs/stem/catalog/curriculum.json').universes;
const pending=roster.slice(11).flatMap(u=>u.planets);
assert.equal(pending.length,18);
const ids=pending.map(p=>p.id);
const held={M12:'U12-P02',M13:'U13-P02',M14:'U14-P02',M15:'U15-P02',M20:'U15-P02'};
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/release-locks-'+engine+'-'));
(async()=>{
 const server=await serve();let browser;
 try{
   console.log(out);
   browser=await driver.launch({headless:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{})});
   const page=await browser.newPage({serviceWorkers:'block',viewport:{width:1280,height:840},hasTouch:true,reducedMotion:'reduce'});
   const errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
   await page.route('**/*',r=>r.request().url().startsWith(server.url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
   page.setDefaultTimeout(8500);
   const loc=s=>page.locator(s);
   const go=async(id,selector)=>{
     await page.evaluate(id=>location.hash=id,id);
     await loc(selector).first().waitFor();
   };
   await page.goto(server.url+'learn.html#worlds');
   await loc('#pc-query').waitFor();
   const locked=async sel=>loc(sel+' [data-locked]').evaluateAll(els=>els.map(e=>{
     if(e.querySelector('a,button,input,[tabindex]')||e.matches('a,button,[tabindex]')||e.getAttribute('aria-disabled')!=='true'||!e.textContent.includes('Coming soon'))throw Error(e.outerHTML);
     return e.dataset.locked;
   }));
   assert.deepEqual(await locked('main'),ids);
   assert.equal(await loc('.pc-tile[href]').count(),67);
   assert.equal(await loc('.pc-research a[href="#statistics"]').count(),1);
   assert.equal(await loc('#pc-count').innerText(),'68 playable · 18 coming soon');
   assert.equal(await page.evaluate(ids=>ids.some(id=>CourseProgress.build().open(id,localStorage)),ids),false);
   await loc('#pc-universe').selectOption('U12');
   assert.equal(await loc('.pc-soon:visible').count(),5);
   await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:path.join(out,'planets.png')});
   await loc('.pc-soon:visible').first().tap();
   assert.equal(new URL(page.url()).hash,'#worlds');
   await loc('#pc-query').fill('predictive');
   assert.equal(await loc('.pc-soon:visible').count(),1);
   await loc('#pc-active').tap();
   assert.equal(await loc('.pc-soon:visible').count(),0);
   await loc('#pc-none button').tap();
   await page.setViewportSize({width:320,height:740});
   await loc('#pc-universe').selectOption('U13');
   await loc('#pc-query').fill('memory');
   await loc('#pc-query').blur();
   await page.screenshot({path:path.join(out,'phone.png'),fullPage:true});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await go('curriculum','.syllabus');
   assert.deepEqual(await locked('main'),ids);
   for(const u of roster.slice(11)){
     await go('subject/'+(u.id==='U12'?'data-science':u.id),'main [data-locked="'+u.planets[0].id+'"]');
     assert.deepEqual(await locked('main'),u.planets.map(p=>p.id));
     assert.equal(await loc('main a[href^="#world/"],main a[href^="#field-"]').count(),0);
   }
   await go('list','#matches');
   for(const p of pending){
     await loc('.search input').fill(p.name);
     assert.equal(await loc('#pending-matches [data-locked="'+p.id+'"]').count(),1,p.id);
     assert.equal(await loc('main a[href*="'+p.id+'"]').count(),0);
   }
   // Represent a previous learner who already earned a now unavailable discovery.
   const saved=await page.evaluate(()=>{
     const db=FieldRecords.open(localStorage),m=FieldLessons.M12;
     const act=(type,fields={})=>{if(!db.act(m,{type,...fields}))throw Error(type)};
     const answer=()=>act('check',{answers:FieldRecords.task(m,db.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
     act('predict',{idea:0,reason:0,confidence:1});
     for(const t of m.trials)for(const [id,value] of Object.entries(t.values)){
       if(db.page(m).values[id]!==value)act('set',{id,value});
     }
     act('guide');answer();act('next');answer();
     if(!db.page(m).mastered)throw Error('fixture');
     return localStorage.getItem('mira-fields-v1');
   });
   await page.goto(server.url+'learn.html#map');await page.reload();
   await loc('.mcs-atlas .mcs-planet').first().waitFor();
   assert.equal(await loc('.score i').innerText(),'★ 1');
   assert.equal(await loc('a[href="#field/M12"]').count(),0);
   await go('field-notes','#field-backup');
   assert.equal(await loc('main a[href="#field/M12"]').count(),0);
   assert.match(await loc('main').innerText(),/The disappearing storms · Coming soon/i);
   await go('review','main h1');
   assert.equal(await loc('main a[href="#field/M12"]').count(),0);
   const tries=[];
   for(const id of ids){
     for(const url of ['world/'+id,'district/'+id+'-C01','study/'+id+'-C01-T01','study/'+id+'-C01-CAP','study/'+id+'-PROJECT','dossier/'+id,'field-planet/'+id,'field-country/'+id+'-C01'])tries.push([url,id]);
   }
   for(const [m,id] of Object.entries(held))tries.push(['field/'+m,id]);
   for(const [url,id] of tries){
     await page.evaluate(url=>location.hash=url,url);
     await page.waitForFunction(([url,id])=>location.hash==='#'+url&&document.body.dataset.location===url.split('/')[0]&&document.querySelector('main .pc-lock')?.dataset.locked===id,[url,id]);
     assert.equal(await loc('main form,main .fl-play,main .pc-row,main article[data-field],main [href^="#study/"]').count(),0,url);
   }
   await page.reload();await loc('main .pc-lock').waitFor();
   await page.screenshot({path:path.join(out,'direct.png')});
   assert.equal(await page.evaluate(()=>localStorage.getItem('mira-fields-v1')),saved);
   assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).filter(k=>/^mira-course-v1:U1[2-5]/.test(k))),[]);
   await go('world/U11-P04','main .pc-row');
   assert.equal(await loc('.pc-row').count(),6);
   assert.deepEqual(errors,[]);
   console.log('PASS 68 playable, 18 locked, '+tries.length+' deep links, saved discovery, search, touch and reload');
 }finally{await browser?.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
