/* Real shell screenshots at CSS-pixel widths, against a disposable local profile.
   Run with STEM_ENGINE=chromium|webkit and a matching PLAYWRIGHT_PATH.
   STEM_EVIDENCE moves the output folder. STEM_PREVIEW_SHARD=1/8 visits a part
   of the planets. The shared pages and the planet search always run in full. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const evidence=path.resolve(process.env.STEM_EVIDENCE||path.join(__dirname,'../../../evidence'));
fs.mkdirSync(evidence,{recursive:true});
const proof=fs.mkdtempSync(path.join(evidence,'world-preview-'+engine+'-'));
const result={engine,proof,views:[],errors:[]};
(async()=>{
 const server=await serve();
 let ctx;
 try{
   console.log(proof);
   ctx=await driver.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(),'mira-courses-')),{
     headless:true,hasTouch:true,isMobile:true,viewport:{width:1300,height:960},reducedMotion:'reduce',serviceWorkers:'block',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   await ctx.route('**/*',r=>{
     const url=r.request().url();
     if(url.startsWith(server.url)||/^(blob|data):/.test(url))return r.continue();
     result.errors.push(['external',url]);return r.abort();
   });
   const p=ctx.pages()[0];p.setDefaultTimeout(6500);
   p.on('pageerror',e=>{console.error(e.stack);result.errors.push([p.url(),e.message])});
   p.on('response',r=>{if(r.status()>=400)result.errors.push([r.status(),r.url()])});
   p.on('console',m=>{if(m.type()==='error')result.errors.push(['console',m.text().slice(0,200)])});
   p.on('console',m=>{if(m.type()==='warning'&&/throttl|navigation|excessive|too many|WebGL context/i.test(m.text()))console.log('Browser warning',m.text().slice(0,168))});
   const loc=s=>p.locator(s);
   await p.goto(server.url+'learn.html#map');
   // Hundreds of hash assignments in one page can exhaust WebKit's
   // navigation budget. Pace the driver only. Keep every single visit.
   let nextVisit=0;
   const visit=async(hash,selector,shot)=>{
     if(Date.now()<nextVisit)await p.waitForTimeout(nextVisit-Date.now());
     const start=Date.now();
     nextVisit=start+(engine==='webkit'?140:0);
     if(shot)console.log(p.viewportSize().width,hash);
     await p.evaluate(v=>{location.hash=v},hash);
     try{
       await p.waitForFunction(v=>location.hash===v&&document.body.dataset.location===v.slice(1).split('/')[0],hash);
     }catch(error){
       const info=await p.evaluate(()=>({
         hash:location.hash,location:document.body.dataset.location,visibility:document.visibilityState,
         title:document.querySelector('h1')?.textContent,history:history.length,elapsed:Math.round(performance.now())
       }));
       console.error('Route state',JSON.stringify({expected:hash,visits:result.views.length,...info}));
       throw error;
     }
     await loc(selector).first().waitFor();
     await p.evaluate(()=>document.fonts.ready.then(()=>true));
     // The star chart loads its portraits as they scroll into view. See each one.
     if(hash==='#menu'){
       for(const img of await loc('.cu-planet img').all())await img.scrollIntoViewIfNeeded();
       await p.waitForFunction(()=>[...document.querySelectorAll('.cu-planet img')].every(img=>img.complete&&img.naturalWidth>=(img.src.includes('/portraits/')?512:84)));
       await p.evaluate(()=>scrollTo(0,0));
     }
     if(hash.startsWith('#world/'))await p.waitForFunction(()=>Array.from(document.querySelectorAll('.pc-portrait')).every(img=>img.complete&&img.naturalWidth===512));
     const render=Date.now()-start;
     if(hash.startsWith('#world/'))await loc('.pc-globe[data-ready]').waitFor({timeout:2200}).catch(()=>{});
     await p.evaluate(()=>Promise.all([...document.querySelectorAll('main img')].map(el=>el.decode().catch(()=>{}))));
     const state=await p.evaluate(()=>{
       const links=[...document.querySelectorAll('main a,main input,main select,main button,main summary')].filter(e=>e.getClientRects().length);
       const bad=links.filter(el=>{
         const target=el.closest('label.fl-option')||el;
         const b=target.getBoundingClientRect();
         const min=el.matches('.fl-directory .crumbs a')?44:23;
         return b.left< -1||b.right>innerWidth+1||b.width<min||b.height<min;
       }).map(e=>e.outerHTML.slice(0,100));
       return {width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,bad,controls:links.length,
         globe:!!document.querySelector('.pc-globe[data-ready]'),heading:document.querySelector('h1')?.textContent};
     });
     result.views.push({hash,render,...state});
     if(state.bad.length||state.overflow>1)result.errors.push([hash,state]);
     if(shot&&(result.errors.length||keep(shot)))await p.screenshot({path:path.join(proof,shot+'-'+state.width+'.png'),fullPage:true,timeout:12000});
   };
   const routes=await p.evaluate(()=>CourseCatalog.map(c=>c.id));
   assert.ok(routes.length>=10);
   const keep=require('./proof-policy.cjs')(routes);
   const shard=process.env.STEM_PREVIEW_SHARD||'1/1';
   assert.match(shard,/^[1-9]\d*\/[1-9]\d*$/);
   const [part,total]=shard.split('/').map(Number);
   assert.ok(part<=total&&total<=routes.length);
   const planets=routes.filter((_,i)=>i%total===part-1);
   result.shard={part,total,planets};
   console.log('Preview partition',shard,planets.length,'of',routes.length);
   const chart=await p.evaluate(()=>({first:STEMSyllabus.firstPlanet,playable:STEMSyllabus.universes.filter(u=>u.planets.some(x=>x.id===STEMSyllabus.firstPlanet||CourseCatalog.some(c=>c.id===x.id))).length,all:STEMSyllabus.universes.length}));
   assert.deepEqual([routes.length+1,chart.playable,chart.all],[68,11,15]);
   const shown=()=>loc('.cu-planet:visible').evaluateAll(cards=>cards.map(c=>c.dataset.planet));
   for(const width of [1300,390,320]){
     await p.setViewportSize({width,height:width===1300?960:780});
     await visit('#map','.mcs-atlas .mcs-planet','map');
     assert.equal(await loc('a.mc-first[href="#study/U01-P02-C01-T01"]').count(),1);
     await visit('#menu','.cu-planet','menu');
     assert.deepEqual(await loc('.next').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),['#study/U01-P02-C01-T01']);
     assert.equal(await loc('.cu-hero .next').count(),1);
     assert.equal(await loc('.cu-continue').count(),0);
     assert.equal(await loc('.cu-universe[data-universe]').count(),chart.playable);
     assert.equal(await loc('.cu-universe a.world').count(),chart.playable);
     assert.equal(await loc('.cu-later a.world').count(),chart.all-chart.playable);
     assert.equal(await loc('main canvas').count(),0);
     assert.deepEqual((await loc('.cu-planet').evaluateAll(a=>a.map(x=>[x.dataset.planet,x.getAttribute('href'),x.querySelector('img').loading]))).sort(),
       [[chart.first,'#statistics','lazy'],...routes.map(id=>[id,'#world/'+id,'lazy'])].sort());
     const everyPlanet=await shown();
     assert.equal(everyPlanet.length,routes.length+1);
     await loc('.cu-find input').fill('echoes pendulum');
     assert.deepEqual(await shown(),['U01-P08']);
     assert.equal(await loc('.cu-universe:visible').count(),1);
     assert.equal(await loc('#cu-count').innerText(),'1 planet match');
     await loc('.cu-find input').fill('no such planet');
     assert.deepEqual(await shown(),[]);
     assert.match(await loc('#cu-count').innerText(),/No planet matches/);
     await loc('.cu-find input').fill('');
     assert.deepEqual(await shown(),everyPlanet);
     assert.equal(await loc('.cu-universe:visible').count(),chart.playable);
     assert.equal(await loc('#cu-count').innerText(),'');
     // Submitting carries the words to the search over every lesson.
     await loc('.cu-find input').fill('U01-P02-C01-T01');
     await loc('.cu-find button').tap();
     await p.waitForFunction(()=>location.hash==='#list');
     assert.equal(await loc('.search input').inputValue(),'U01-P02-C01-T01');
     await loc('#matches a[href="#study/U01-P02-C01-T01"]').waitFor();
     // The retired directory address opens the star chart without a history trap.
     await p.evaluate(()=>{location.hash='#worlds'});
     await p.waitForFunction(()=>location.hash==='#menu'&&document.body.dataset.location==='menu');
     assert.equal(await loc('.cu-planet').count(),routes.length+1);
     assert.equal(await loc('.pc-trail,.pc-find,#pc-query,.pc-research,.pc-resume,.pc-group').count(),0);
     await p.goBack();
     await p.waitForFunction(()=>location.hash==='#list'&&document.body.dataset.location==='list');
     for(const id of planets){
       await visit('#world/'+id,'.pc-row[href="#district/'+id+'-C01"]',id);
       assert.equal(await loc('.pc-row').count(),6);
       await visit('#district/'+id+'-C01','.pc-stop[href="#study/'+id+'-C01-T01"]',id+'-cities');
       assert.equal(await loc('.pc-stop').count(),4);
       await visit('#study/'+id+'-C01-T01','[data-field="'+id+'-C01-T01"] .fl-stage',id+'-film');
       await loc('.fl-script summary').tap();
       await loc('[data-seek="12"]').tap();
       assert.equal(await loc('.fl-controls input').inputValue(),'12');
       await visit('#study/'+id+'-C01-CAP','.pc-lock');
       await visit('#study/'+id+'-C02-T01','.pc-lock');
       await visit('#dossier/'+id,'#field-backup');
     }
   }
   await visit('#list','.search input');
   await loc('.search input').fill('U01-P02-C01-T01');
   assert.equal(await loc('a[href="#study/U01-P02-C01-T01"]').count(),1);
   await loc('.search input').fill('Kitchen Math');
   assert.equal(await loc('#matches a').count(),0);
   await visit('#curriculum','.syllabus section ol a');
   assert.equal(await loc('.syllabus section').count(),9);
   assert.equal(await loc('.syllabus section>ol').count(),9);
   // No planet is in use, so every backup link waits in one closed section.
   await visit('#notebook','details.paper>summary');
   assert.equal(await loc('main a[href^="#dossier/"]').count(),routes.length);
   assert.equal(await loc('details.paper:not([open]) a[href^="#dossier/"]').count(),routes.length);
   assert.equal(await loc('main a[href^="#dossier/"]:visible').count(),0);
   await loc('details.paper>summary',{hasText:'another planet'}).tap();
   await loc('main a[href="#dossier/U01-P02"]').waitFor();
   await visit('#subject/mathematics','.pc-tiles');
   assert.equal(await loc('.pc-tile').count(),routes.filter(id=>id.startsWith('U01-')).length);
   await visit('#country/05','a[href="#diagnostic/05"]');
   await visit('#city/likelihood','main h1');
   const keys=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('mira-course-')));
   assert.deepEqual(keys,[]);
   assert.deepEqual(result.errors,[]);
   console.log(result.views.length,'screens checked,',result.views.filter(x=>x.globe).length,'live globes');
 }finally{
   fs.writeFileSync(path.join(proof,'report.json'),JSON.stringify(result,null,2));
   await ctx?.close();await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
