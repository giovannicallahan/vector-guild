/* Live shell and route verification. Uses only local fixtures, isolated browser
   profiles and an ephemeral loopback site. No player data or external server.
   PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/atlas-nav.cjs
   STEM_EVIDENCE=/existing/folder keeps the screenshots outside ../evidence.
   STEM_ENGINE=webkit PLAYWRIGHT_PATH=/path/to/playwright-core node qa/stem/atlas-nav.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),serve=require('../preview-site.js');
const engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const A=require('../../game/stem/statistics/atlas.js');
const R=require('../../game/stem/routes.js');
const DAY=86400000,FIRST='#study/U01-P02-C01-T01';
const out=fs.mkdtempSync(path.join(process.env.STEM_EVIDENCE||path.resolve(__dirname,'../../../evidence'),'atlas-nav-'+engine+'-'));
const errors=[],findings=[];
function note(label,ok,detail){
 if(!ok){findings.push(label);console.warn('FINDING',label,detail??'')}
}
async function checkStages(){
 const stageHost=require('./preview-stages.cjs');
 const normal=await serve(0),demo=await stageHost(0);
 const stages={telescope:'frequency',sensors:'capital03',bayes:'bayes',pca:'pca',study:'capital15'};
 const origins=[normal,demo].map(x=>new URL(x.url).origin);
 assert.notEqual(...origins);
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-stages-'));
 const ctx=await driver.launchPersistentContext(profile,{
   headless:true,viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
 });
 try{
   console.log(engine,'stage profile',profile);
   await ctx.route('**/*',route=>{
     const u=new URL(route.request().url());
     if(u.protocol==='blob:'||u.protocol==='data:'||origins.includes(u.origin))return route.continue();
     errors.push('Unexpected external stage request '+u.origin);return route.abort();
   });
   await ctx.addInitScript(()=>{
     window.__stageWrites=[];
     for(const name of ['removeItem','setItem','clear']){
       const current=Storage.prototype[name];
       Storage.prototype[name]=function(...args){
         window.__stageWrites.push([name,args[0]]);
         return current.apply(this,args);
       };
     }
   });
   const main=ctx.pages()[0],disk=await ctx.newPage(),stage=await ctx.newPage();
   for(const page of [main,disk,stage]){
     page.setDefaultTimeout(8500);
     page.on('pageerror',e=>errors.push(page.url()+' '+e.message+' '+e.stack?.slice(0,300)));
   }
   const raw=p=>p.evaluate(()=>localStorage.getItem(StatProgress.KEY));
   const rank=p=>p.evaluate(()=>StatProgress.ranks(StatisticsPlanet.db.state()).title);
   const stagesFile=fs.readFileSync(path.resolve(__dirname,'../../game/sw.js'),'utf8');
   assert.doesNotMatch(stagesFile,/tour\.html|preview-stages/);
   // Give each origin different real progress. Only disposable storage is used.
   for(const [page,base,id] of [[main,normal.url,'population'],[disk,demo.url,'cases']]){
     await page.goto(base+'learn.html#city/'+id);
     await page.locator('[data-s=predict][data-value=unsure]').tap();
     await page.locator('[data-s=pin]').tap();
     await page.locator('.pinned').waitFor();
     assert.equal(await rank(page),'New observer');
   }
   const primary=await raw(main),regular=await raw(disk);
   assert.ok(primary&&regular);assert.notEqual(primary,regular);
   const skills=A.countries.flatMap(c=>[...c.cities.map(x=>x.id),'capital'+c.id]);
   const counts={};
   for(const [key,id] of Object.entries(stages)){
     const path='tour.html?stage='+key;
     assert.equal((await ctx.request.get(normal.url+path)).status(),404,'Preview available on main '+key);
     await main.goto(normal.url+'learn.html?stage='+key+'#city/'+id);
     await main.locator('main h1').waitFor();
     assert.equal(await main.locator('.stage-note,[data-s=predict],.portfolio').count(),0);
     assert.equal(await main.evaluate(id=>StatProgress.open(StatisticsPlanet.db.state(),id),id),false,'Grant on main '+key);
     assert.equal(await raw(main),primary);
     const response=await stage.goto(demo.url+path);
     assert.equal(response.status(),200);assert.match(response.headers()['cache-control'],/no-store/);
     await stage.locator('.stage-note').waitFor();
     const start=key==='study'?'.portfolio':'[data-s=predict][data-value=unsure]';
     await stage.locator(start).waitFor();
     assert.equal(await stage.locator('.stage-note a').count(),5);
     assert.equal(await stage.locator('script[src="install.js"]').count(),0);
     assert.equal(new URL(stage.url()).hash,'#city/'+id);
     const initial=await stage.evaluate(()=>({
       native:localStorage instanceof Storage,current:StatisticsPlanet.db.state().current,
       stars:StatisticsPlanet.stars(),writes:window.__stageWrites
     }));
     assert.deepEqual(initial,{native:false,current:id,stars:skills.indexOf(id),writes:[]});
     counts[key]=initial.stars;
     if(key==='study'){
       assert.equal(await rank(stage),'Master');
       assert.equal(await stage.evaluate(()=>StatProgress.earned(StatisticsPlanet.db.state(),'capital15')),false);
     }else{
       await stage.locator(start).tap();
       assert.equal(await stage.evaluate(id=>StatisticsPlanet.db.state().pages[id].run.phase,id),'lab');
       assert.deepEqual(await stage.evaluate(()=>window.__stageWrites),[]);
       await stage.reload();await stage.locator(start).waitFor();
       assert.equal(await stage.evaluate(id=>StatisticsPlanet.db.state().pages[id].run.phase,id),'predict');
     }
     if(key==='telescope'){
       await stage.locator('.mast nav a[href="#notebook"]').tap();await stage.locator('#stat-file').waitFor({state:'attached'});
       for(const sel of ['[data-s=export-stat]','[data-s=import-stat]','#export','#restore','#stat-file']){
         assert.ok(await stage.locator(sel).isHidden(),'Visible demo transfer '+sel);
       }
       await stage.locator('.score').tap();await stage.locator('#legacy-backup').waitFor({state:'attached'});
       assert.ok(await stage.locator('#legacy-backup').isHidden());
     }
     assert.deepEqual(await stage.evaluate(()=>window.__stageWrites),[]);
     assert.equal(await raw(main),primary);assert.equal(await raw(disk),regular);
   }
   assert.equal((await ctx.request.get(demo.url+'tour.html?stage=unknown')).status(),404);
   await disk.reload();await disk.locator('.pinned').waitFor();assert.equal(await raw(disk),regular);
   await main.goto(normal.url+'learn.html#city/population');await main.locator('.pinned').waitFor();
   assert.equal(await raw(main),primary);
   console.log('PASS stage isolation, main route refusal, reload, hidden transfer controls',counts);
 }finally{await ctx.close();await normal.close();await demo.close()}
}
async function run(mobile){
 const screen=mobile?'touch':'desktop',size=mobile?{width:360,height:780}:{width:1440,height:980};
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-atlas-nav-'));
 const host=await serve(),origin=new URL(host.url).origin;
 const ctx=await driver.launchPersistentContext(profile,{
   headless:true,viewport:size,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
 });
 console.log(engine,screen,size.width+'×'+size.height,'profile',profile);
 const report=(label,ok,detail)=>note(screen+' '+label,ok,detail);
 const target=host.url+'learn.html';
 try{
  await ctx.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.protocol==='blob:'||u.protocol==='data:'||u.origin===origin)return r.continue();
   errors.push('External navigation '+u.origin);return r.abort();
  });
  await ctx.addInitScript(()=>{window.MCMiraVoice={get:()=>false}});
  function guards(page){
   page.setDefaultTimeout(6800);
   page.on('pageerror',e=>errors.push(screen+' '+page.url()+' '+e.message+' '+String(e.stack).slice(0,370)));
   page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  }
  const p=ctx.pages()[0];guards(p);
  const get=s=>p.locator(s).first();
  const click=async s=>{if(mobile)await get(s).tap();else await get(s).click()};
  const press=async s=>{await get(s).focus();await p.keyboard.press('Enter')};
  const go=async (hash,selector='main h1')=>{
    await p.evaluate(v=>{location.hash=v},hash);
    await p.waitForFunction(h=>location.hash==='#'+h,hash);
    // Hash writes are synchronous. Give the hashchange event a rendering turn.
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
    await get(selector).waitFor({state:'attached'});
  };
  const shot=async (name,fullPage=false)=>{
    await p.evaluate(async()=>{await document.fonts.ready;scrollTo(0,0)});
    await p.screenshot({path:path.join(out,screen+'-'+name+'.png'),fullPage,animations:'disabled'});
  };
  const pageCheck=async label=>{
    const data=await p.evaluate(()=>({
      h1:document.querySelectorAll('main h1').length,
      overflow:document.documentElement.scrollWidth-innerWidth,
      unnamed:[...document.querySelectorAll('button,a[href],input,textarea,select')].filter(e=>e.getClientRects().length&&
        !e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.textContent.trim()&&!e.labels?.length).map(e=>e.outerHTML.slice(0,68)),
      noAlt:[...document.images].filter(e=>!e.hasAttribute('alt')).length,
      duplicate:document.querySelectorAll('[id]').length-new Set([...document.querySelectorAll('[id]')].map(e=>e.id)).size
    }));
    report(label+' landmarks',data.h1===1&&data.overflow<=1&&!data.unnamed.length&&!data.noAlt&&!data.duplicate,data);
  };
  const db=()=>p.evaluate(()=>StatisticsPlanet.db.state());
  const journal=page=>page.evaluate(()=>localStorage.getItem(StatProgress.KEY));
  const state=async (id,page=p)=>page.evaluate(id=>StatisticsPlanet.db.state().pages[id],id);
  const stable=async selector=>{await get(selector).waitFor();await p.evaluate(()=>document.fonts.ready)};
  const current=async hash=>{await p.waitForFunction(h=>location.hash==='#'+h,hash)};
  await p.goto(host.url+'index.html');
  // Exercise the same first-entry path as a new learner. Reduced motion
  // opens the welcome directly and leaves the original clip opt-in.
  await stable('dialog.mc-welcome[open] .mcw-contact:not([hidden])');
  assert.equal(await p.locator('.mcw-feed video, .mcw-orbit canvas').count(),0);
  await shot('00-welcome');
  await click('.mcw-skip');
  await p.locator('dialog.mc-welcome').waitFor({state:'detached'});
  const menu=async()=>{await stable('.mcs-atlas .mcs-planet');await press('.mast a[href="#menu"]');await stable('.cu-universe')};
  await stable('.mcs-atlas .mcs-planet');await pageCheck('home');
  assert.deepEqual(await p.locator('.mast nav a').evaluateAll(a=>a.map(x=>[x.hash,x.textContent.trim()])),
    [['#map','Explore'],['#menu','Curriculum'],['#notebook','Progress']]);
  assert.deepEqual(await p.locator('.mc-first').evaluateAll(a=>a.map(x=>x.hash)),[FIRST],'New visitor start prompt');
  await shot('01-home',true);await shot('01-home-viewport');
  await menu();await press('#mc-intro');
  await stable('dialog.mc-welcome[open] .mcw-contact:not([hidden])');
  await p.keyboard.press('Escape');
  await p.locator('dialog.mc-welcome').waitFor({state:'detached'});
  assert.equal(await p.evaluate(()=>document.activeElement.id),'mc-intro');
  await stable('.cu-hero');
  await p.waitForTimeout(365);
  assert.equal(await journal(p),null);
  await shot('01-menu',true);await shot('01-menu-viewport');await pageCheck('menu');
  const summary=await p.evaluate(()=>{
    const c=STEMSyllabus,fields=c.universes.flatMap(x=>x.planets);
    // Universes with a released planet get a section. The rest are named below.
    const slug=u=>'#subject/'+(u.legacy||u.id),ready=x=>x.id===c.firstPlanet||CourseProgress.released(x.id);
    const open=c.universes.filter(u=>u.planets.some(ready)),later=c.universes.filter(u=>!open.includes(u));
    const active=[...open,...later].map(slug);
    const chart=[...document.querySelectorAll('.cu-universe')].map(s=>({
      id:s.dataset.universe,name:s.querySelector('h3 a.world').textContent,href:s.querySelector('h3 a.world').hash,
      total:parseInt(s.querySelector('small').textContent),
      planets:[...s.querySelectorAll('a.cu-planet')].map(a=>[a.dataset.planet,a.hash,a.querySelector('span').textContent])
    }));
    const expectedChart=open.map(u=>({id:u.id,name:u.name,href:slug(u),total:u.planets.length,
      planets:u.planets.map(x=>[x.id,x.id===c.firstPlanet?'#statistics':'#world/'+x.id,x.name])}));
    return {universes:c.universes.length,available:active,fields:fields.length,
      unique:new Set(fields.map(p=>p.id)).size,paths:c.pathways.length,worlds:[...document.querySelectorAll('.cu a.world')].map(a=>a.hash),
      chart,expectedChart,later:[...document.querySelectorAll('.cu-later a.world')].map(a=>a.hash),
      courses:CourseCatalog.map(x=>'#world/'+x.id),lazy:[...document.querySelectorAll('.cu-planet img')].every(x=>x.loading==='lazy'),canvases:document.querySelectorAll('main canvas').length,
      broken:c.pathways.flatMap(x=>x.steps.filter(id=>!fields.some(p=>p.id===id))),
      films:Object.keys(StatisticsFilms).length,catalog:Object.keys(StatLessons.catalog).length,
      newLessons:MiraLessons.length,cityFilms:StatisticsAtlas.cities.every(x=>StatisticsFilms[x.id]&&StatLessons.catalog[x.id]),
      activeCTA:document.querySelector('.next').hash};
  });
  console.log(screen,'guide',summary.universes,summary.fields,summary.paths,'home',summary.worlds.length,'city films',summary.films,'assessments',summary.catalog);
  assert.equal(summary.universes,15);assert.equal(summary.fields,86);assert.equal(summary.unique,86);assert.equal(summary.paths,9);
  assert.deepEqual(summary.broken,[]);assert.equal(summary.activeCTA,FIRST);
  assert.equal(await p.locator('main .cu-hero .next').count(),1);assert.equal(await p.locator('main .next').count(),1);
  assert.equal(await p.locator('main a[href="#statistics"]').count(),1,'Duplicate Statistics link');
  assert.equal(summary.available.length,15);assert.deepEqual(summary.worlds,summary.available);
  assert.equal(summary.chart.length,11);assert.deepEqual(summary.chart,summary.expectedChart);
  assert.deepEqual(summary.later,summary.available.slice(11));
  // Every one of the 86 planets is either on the chart or counted as planned.
  assert.equal(parseInt(await get('.cu-later p').innerText()),summary.fields-68);
  const planets=summary.chart.flatMap(u=>u.planets.map(x=>x[1]));
  assert.equal(planets.length,68);
  assert.deepEqual(planets.filter(h=>h!=='#statistics').sort(),[...summary.courses].sort());
  assert.ok(summary.lazy);assert.equal(summary.canvases,0);
  const find=get('.cu-find input'),shown=()=>p.locator('.cu-planet:visible').count();
  await find.fill('statistics');assert.ok(await get('[data-planet=U01-P01]').isVisible());
  const matches=await shown();assert.ok(matches>0&&matches<68);
  assert.equal(parseInt(await get('#cu-count').innerText()),matches);
  await find.fill('zzzzz');assert.equal(await shown(),0);assert.match(await get('#cu-count').innerText(),/No planet/);
  assert.equal(await p.locator('.cu-universe:visible').count(),0);
  await find.fill('');assert.equal(await shown(),68);
  assert.equal(summary.films,105);assert.equal(summary.catalog,120);assert.ok(summary.cityFilms);
  const recording=()=>p.evaluate(()=>{
    window.__attempts=[];
    const methods=['setItem','removeItem','clear'];
    const originals=methods.map(name=>Storage.prototype[name]);
    methods.forEach((name,i)=>{
      Storage.prototype[name]=function(...args){
        window.__attempts.push([name,args[0]]);
        return originals[i].apply(this,args);
      };
    });
    window.__stopRecording=()=>{
      methods.forEach((name,i)=>{Storage.prototype[name]=originals[i]});
      return window.__attempts;
    };
  });
  const noWrite=async()=>assert.deepEqual(await p.evaluate(()=>window.__stopRecording()),[],'Film previews attempted persistence');
  await press('.skip');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'content');
  await recording();
  await press('[href="#statistics-films"]');await stable('.shelf');
  await pageCheck('film shelf');await shot('04-films');
  const filmRows=await p.locator('.shelf a').evaluateAll(rows=>rows.map(a=>[a.dataset.reel,a.hash]));
  assert.deepEqual(filmRows,A.cities.map(x=>[x.id,'#statistics-films/'+x.id]));
  assert.match(await get('#film-count').innerText(),/^105 films$/);
  const text=get('.search input'),filter=get('.search select');
  for(const c of A.countries){
    await filter.selectOption(c.id);
    assert.equal(await p.locator('.shelf a').count(),c.cities.length);
    assert.equal(parseInt(await get('#film-count').innerText()),c.cities.length);
  }
  await filter.selectOption('13');await text.fill('no-such-film');
  assert.equal(await p.locator('.shelf a').count(),0);assert.match(await get('#film-count').innerText(),/No films/);
  await text.fill('MCMC');assert.equal(await p.locator('.shelf a').count(),1);
  await press('[data-reel=mcmc]');await stable('video');
  await current('statistics-films/mcmc');
  assert.match(await get('a[href="#city/mcmc"]').innerText(),/prerequisites/i);
  assert.equal(await p.locator('[data-s=predict]').count(),0);
  await pageCheck('locked preview');
  await press('.guide details summary');await stable('.story img');
  const frames=await p.locator('.story').evaluateAll(frames=>frames.map(f=>[f.querySelector('img').alt,f.querySelector('figcaption').textContent]));
  assert.equal(frames.length,4);assert.ok(frames.every(([desc,cue],i)=>desc.length>8&&cue.startsWith(i*4+' s')));
  await press('.mco-play');
  const playable=await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.08,undefined,{timeout:3500}).then(()=>true,()=>false);
  report('MCMC video play',playable,await p.evaluate(()=>document.querySelector('video')?.error?.message));
  if(playable)await press('.mco-play');
  await press('a[href="#statistics-films"]');await stable('.shelf');
  await p.waitForFunction(()=>document.activeElement.dataset.reel==='mcmc');
  assert.equal(await text.inputValue(),'MCMC');assert.equal(await filter.inputValue(),'13');
  await press('[data-reel=mcmc]');await stable('video');
  const outside='a[href="#statistics-films/convergence"]';
  if(await p.locator(outside).count()){
    await press(outside);await stable('video[src$="convergence.mp4"]');
    await press('a[href="#statistics-films"]');await stable('.shelf');
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
    const returned=await p.evaluate(()=>document.activeElement.dataset.reel||document.activeElement.id);
    report('filtered film return focus',returned==='mcmc'||returned==='convergence',returned);
  }else{
    await press('a[href="#statistics-films"]');await stable('.shelf');
  }
  await text.fill('');await filter.selectOption('');
  await press('[data-reel=cases]');await stable('video');
  assert.equal(await p.locator('a[href="#statistics-films/variables"]').count(),1);
  assert.ok(await get('a[href="#city/cases"]').isVisible());
  await press('a[href="#statistics-films/variables"]');await stable('video[src$="variables.mp4"]');
  assert.equal(await p.locator('video').count(),1);
  await press('a[href="#statistics-films/cases"]');await stable('video[src$="cases.mp4"]');
  await p.goBack();await stable('video[src$="variables.mp4"]');
  await press('a[href="#statistics-films"]');await stable('.shelf');
  await p.waitForFunction(()=>document.activeElement.dataset.reel==='variables');
  await press('.crumbs a[href="#menu"]');await stable('.cu .next');
  await noWrite();assert.equal(await journal(p),null);
  await press('a[href="#curriculum"]');
  await stable('.syllabus');await pageCheck('guide');
  assert.equal(await get('main h1').innerText(),'Learning paths');
  const guide=await p.evaluate(()=>{
   const c=STEMSyllabus,fields=new Map(c.universes.flatMap(u=>u.planets.map(x=>[x.id,x])));
   const paths=[...document.querySelectorAll('.syllabus section')].map(s=>({
     name:s.querySelector('h2').textContent,project:s.querySelector('p').textContent,
     steps:[...s.querySelectorAll('ol>li')].map(li=>{
       const a=li.querySelector('a');
       return a?[a.textContent,a.hash]:[li.firstChild.textContent.trim(),li.querySelector('small').textContent];
     })}));
   const expected=c.pathways.map(t=>({name:t.name,project:t.project,steps:t.steps.map(id=>
     [fields.get(id).name,id===c.firstPlanet?'#statistics':CourseProgress.released(id)?'#world/'+id:'Coming soon'])}));
   return {paths,expected};
  });
  assert.equal(guide.paths.length,9);assert.deepEqual(guide.paths,guide.expected);
  await shot('02-guide',true);await shot('02-guide-viewport');
  await press('.crumbs a[href="#menu"]');await stable('.cu-universe');
  await press('a[href="#curriculum"]');await stable('.syllabus');
  await click('.syllabus a[href="#statistics"]');await stable('#locations');
  assert.equal(await p.locator('main a[href="#statistics-films"]').count(),1);
  await click('.crumbs a[href="#subject/mathematics"]');await stable('.mc-system-title');
  assert.equal(await get('.mc-system-title h1').innerText(),'Mathematics');
  assert.equal(await p.locator('a[href="#statistics"]').count(),1);
  await click('.mc-system-title a[href="#map"]');await menu();
  await press('#cinema');await stable('dialog[open] .mco-card');
  const library=await p.evaluate(()=>{
   const shown=[...document.querySelectorAll('.mco-card')].map(b=>b.dataset.film);
   const expected=MCReels.filter(x=>!STEMRoutes.retired(x.realm));
   return {shown,expected:expected.map(x=>x.id),bad:expected.filter(x=>!STEMRoutes.active(x.realm,x.lesson)).map(x=>x.id)};
  });
  assert.deepEqual(library.shown,library.expected);assert.deepEqual(library.bad,[]);
  await press('.mco-card');await stable('dialog[open] video');
  const href=await get('.mco-go').getAttribute('href');assert.equal(R.guard(href),null);
  await p.keyboard.press('Escape');await stable('.mco-card');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.film),library.shown[0]);
  await p.keyboard.press('Escape');await p.locator('dialog[open]').waitFor({state:'detached'});
  report('film library returns keyboard focus',await p.evaluate(()=>document.activeElement.id==='cinema'));
  // Search left the header. The Curriculum form opens it and carries the query.
  await get('.cu-find input').fill('MCMC');await click('.cu-find button');
  await current('list');await stable('#matches [href="#city/mcmc"]');
  assert.equal(await get('.search input').inputValue(),'MCMC');
  await click('.crumbs a[href="#menu"]');await stable('.cu-universe');
  await click('.cu-find button');await current('list');await stable('#matches a');
  assert.equal(await get('.search input').inputValue(),'');
  const totals=await p.evaluate(()=>{
    const more=document.querySelector('button.more'),results=document.querySelector('#matches');
    const count=parseInt(document.querySelector('#count').textContent.replace(/,/g,''));
    while(!more.hidden){
      const before=results.childElementCount;
      more.click();
      const after=results.childElementCount;
      if(after<=before||after>count)throw Error('Search pages stalled or exceeded the total '+[before,after,count]);
    }
    const links=[...document.querySelectorAll('#matches a')].map(a=>a.getAttribute('href'));
    return {count,loaded:links.length,unique:new Set(links).size,
      studies:links.filter(h=>h.startsWith('#field/')).length,
      courses:links.filter(h=>h.startsWith('#study/')).length,
      stats:links.filter(h=>h.startsWith('#city/')).length,blocked:links.filter(h=>!h.startsWith('#')&&STEMRoutes.guard(h)).length};
  });
  assert.equal(totals.studies,16);
  assert.equal(totals.courses,summary.courses.length*(6*4+1));
  const expected=R.search('').length+summary.newLessons+A.cities.length+16+totals.courses;
  console.log(screen,'search',totals,'legacy films',library.shown.length);
  assert.equal(totals.count,totals.loaded);assert.equal(totals.unique,totals.loaded);
  assert.equal(totals.stats,105);assert.equal(totals.loaded,expected);assert.equal(totals.blocked,0);
  await get('.search input').fill('Kitchen Math');
  assert.equal(await p.locator('#matches a').count(),0);
  await get('.search input').fill('MCMC');
  report('global MCMC search',await p.locator('#matches [href="#city/mcmc"]').count()===1);
  await get('.search input').fill('Record Bay');
  assert.equal(await p.locator('#matches [href="#city/cases"]').count(),1);
  await get('.search select').selectOption('chemistry');
  assert.equal(await p.locator('#matches [href="#city/cases"]').count(),0);
  await get('.search select').selectOption('mathematics');await pageCheck('filtered search');
  await click('#matches a[href="#city/cases"]');await stable('.buildings');
  assert.deepEqual(await p.locator('.buildings a').allTextContents(),['Watch','Experiment','Apply']);
  await stable('video');
  await click('.crumbs a[href="#country/01"]');await stable('a[href="#diagnostic/01"]');
  for(const country of A.countries){
   await go('country/'+country.id,'a[href="#diagnostic/'+country.id+'"]');
   const links=await p.locator('main a.course').evaluateAll(rows=>rows.map(a=>a.hash));
   assert.deepEqual(links,[...country.cities.map(x=>'#city/'+x.id),'#city/capital'+country.id,...(country.id==='03'?['#field/M21']:[])]);
   assert.equal(await get('main .eyebrow').textContent(),'Chapter '+Number(country.id));
   assert.equal(await p.getByRole('heading',{name:'Chapter test',exact:true}).count(),1);
   await pageCheck('country '+country.id);
  }
  await click('.crumbs a[href="#statistics"]');await stable('#locations');
  assert.equal(await p.locator('#locations a').count(),15);
  const mapSearch=get('input[type=search]');
  const probes=await p.evaluate(()=>{
    const field=document.querySelector('.directory [type=search]');
    const links=StatisticsAtlas.countries.flatMap(c=>[
      [c.catalogId,'#country/'+c.id],[c.capital,'#city/capital'+c.id],
      ...c.cities.map(x=>[x.catalogId,'#city/'+x.id])
    ]);
    const failed=links.filter(([q,hash])=>{
      field.value=q;field.dispatchEvent(new Event('input',{bubbles:true}));
      const found=[...document.querySelectorAll('#locations a')].map(a=>a.hash);
      const live=document.querySelector('.directory [role=status]');
      return !found.includes(hash)||new Set(found).size!==found.length||parseInt(live?.textContent)!==found.length;
    });
    return {count:links.length,failed};
  });
  assert.equal(probes.count,135);assert.deepEqual(probes.failed,[]);
  await mapSearch.fill('Foundations');
  const foundation=await p.locator('#locations a').evaluateAll(rows=>rows.map(a=>a.hash));
  assert.ok(A.country('01').cities.every(x=>foundation.includes('#city/'+x.id)));
  await mapSearch.fill('Charter Hall');
  report('capital search',await p.locator('#locations a[href="#city/capital01"]').count()===1,await get('#locations').innerText());
  await mapSearch.fill('zzzzz');assert.equal(await p.locator('#locations a').count(),0);
  report('atlas search live feedback',!!(await p.locator('.directory [role=status],.directory [aria-live]').first().textContent({timeout:500}).catch(()=>'')));
  await mapSearch.fill('MCMC');const abbreviation=await p.locator('#locations a[href="#city/mcmc"]').count();
  report('atlas MCMC search',abbreviation===1);
  await mapSearch.fill('Chain Point');assert.equal(await p.locator('#locations a[href="#city/mcmc"]').count(),1);
  console.log(screen,'MCMC acronym',abbreviation,'exact place name found');
  await click('#locations a[href="#city/mcmc"]');await stable('a[href="#city/capital12"]');
  assert.equal(await p.locator('video').count(),0);
  await click('a[href="#city/capital12"]');await stable('.callout,main a[href="#city/prior"]');
  assert.equal(await p.locator('video').count(),0);
  await go('diagnostic/01','a[href="#test/cases"]');await click('a[href="#test/cases"]');await stable('[data-s=predict]');
  assert.equal(await p.locator('video').count(),0);
  await go('city/cases','video');
  await pageCheck('city film');
  assert.equal(await p.locator('.mco-cue').count(),4);
  await click('[data-s=stills]');
  for(let i=0;i<4;i++){
   await p.waitForFunction(()=>document.querySelector('.story img')?.naturalWidth>0);
   assert.ok((await get('.story img').getAttribute('alt')).length>5);
   if(i<3)await click('[data-s=forward]');
  }
  await click('[data-s=movie]');await stable('video');
  const answer=async()=>{
    await click('[data-s=answer][data-key=claim][data-value="0"]');
    await click('[data-s=answer][data-key=evidence][data-value="0"]');
    await click('[data-s=check]');
  };
  const begin=async()=>{
    await click('[data-s=predict][data-value=unsure]');
    await click('[data-s=set][data-value="1"]');
  };
  await begin();await answer();await click('[data-s=next]');
  await stable('[data-s=predict]');await click('.buildings a[href$="/film"]');
  await current('city/cases/film');await p.waitForTimeout(115);
  const duringSecond=await p.locator('video').count();
  report('independent prediction can re-open film',duringSecond===1,duringSecond);
  if(duringSecond)await click('[data-s=rewatch]');
  await begin();await answer();await stable('[data-s=practice]');
  const first=await state('cases');
  assert.ok(first.earned);assert.equal(first.due-first.evidence.at(-1).at,DAY);
  await click('.mast nav a[href="#notebook"]');await stable('.cu-tabs');await pageCheck('progress');
  assert.deepEqual(await p.locator('.cu-tabs a').evaluateAll(a=>a.map(x=>x.hash)),['#notebook','#review','#history']);
  await click('.cu-tabs a[href="#review"]');await current('review');await stable('main a[href="#city/cases"]');
  assert.equal(await get('.cu-tabs [aria-current=page]').innerText(),'Review');
  assert.equal(await get('.mast nav [aria-current=page]').innerText(),'Progress');
  assert.match(await get('a[href="#city/cases"]').innerText(),/Practice/);
  await go('city/population/film','video');await begin();await click('[data-s=pin]');
  await stable('.pinned');assert.equal(await p.locator('.stat-bars').count(),1);
  const pin=await get('.pinned table').innerText();
  const before=await journal(p);
  await click('a[href="#city/population/film"]');await p.waitForTimeout(120);
  const fromDirect=await p.locator('video').count();
  report('film after predicting from a direct film URL',fromDirect===1,new URL(p.url()).hash);
  if(!fromDirect){
    await go('city/population','.pinned');await click('a[href="#city/population/film"]');
  }
  await stable('video');await click('[data-s=rewatch]');
  await stable('.pinned');assert.equal(await journal(p),before);
  const afterFilm=new URL(p.url()).hash;
  await click('a[href="#city/population/film"]');await p.waitForTimeout(110);
  report('second film opening from lab',await p.locator('video').count()===1,'return hash '+afterFilm);
  if(await p.locator('video').count())await click('[data-s=rewatch]');
  await click('[data-s=answer][data-key=claim][data-value="1"]');
  await click('[data-s=answer][data-key=evidence][data-value="0"]');
  await click('[data-s=check]');await stable('.guide [role=status]');
  const pending=await get('.guide [role=status]').innerText(),wrong=await journal(p);
  assert.equal((await state('population')).run.wrong,'claim');
  await recording();
  await go('statistics-films/population','video');
  await press('a[href="#statistics-films"]');await stable('.shelf');
  await p.waitForFunction(()=>document.activeElement.dataset.reel==='population');
  await noWrite();assert.equal(await journal(p),wrong);
  await go('map','.mcs-atlas .mcs-planet');
  assert.equal(await p.locator('.mc-first').count(),0,'Start prompt after progress');await menu();
  assert.equal(await get('main h1').innerText(),'Curriculum');
  assert.equal(await p.locator('main .cu-continue.next').count(),1);
  assert.equal(await get('.next').getAttribute('href'),'#city/population');
  assert.equal(await p.locator('main .next').count(),1);
  await click('.next');await stable('.pinned');assert.equal(await get('.pinned table').innerText(),pin);
  assert.equal(await get('.guide [role=status]').innerText(),pending);
  assert.equal(await journal(p),wrong);
  const stale=await ctx.newPage();guards(stale);
  await stale.goto(target+'#city/population');await stale.locator('.pinned').waitFor();
  await click('[data-s=set][data-value="2"]');
  const latest=await journal(p);assert.notEqual(latest,before);
  await stale.locator('[data-s=set][data-value="0"]').click();
  assert.match(await stale.locator('#issue').textContent(),/Another tab/);
  assert.equal(await journal(stale),latest,'old tab changed storage');
  await stale.locator('.mast nav a[href="#map"]').click();await stale.locator('.mcs-atlas .mcs-planet').first().waitFor();
  await stale.locator('.mast a[href="#menu"]').click();await stale.locator('.next').waitFor();
  report('stale warning survives navigation',/Another tab/.test(await stale.locator('#issue').textContent()));
  await stale.reload();await stale.locator('.next').click();await stale.locator('.pinned').waitFor();
  assert.equal(await stale.locator('.pinned table').innerText(),pin);
  const resumed=await state('population',stale);
  assert.deepEqual(resumed.run.lab.pin,[1]);assert.deepEqual(resumed.run.lab.values,[2]);
  assert.equal(await journal(stale),latest);
  assert.equal((await state('cases',stale)).due,first.due);await stale.close();
  await p.clock.setFixedTime(new Date(first.due+3600000));
  await go('review','main a[href="#city/cases"]');
  assert.match(await get('a[href="#city/cases"]').innerText(),/Review due/);
  await click('main a[href="#city/cases"]');await stable('[data-s=practice]');
  await click('[data-s=practice]');await begin();await answer();await stable('[data-s=practice]');
  const revised=await state('cases');
  assert.equal(revised.review,1);
  assert.equal(revised.due-revised.evidence.at(-1).at,3*DAY);
  assert.equal(await p.evaluate(()=>StatisticsPlanet.stars()),1);
  await p.reload();await stable('[data-s=practice]');
  assert.deepEqual(await state('cases'),revised);
  await go('city/population','.pinned');assert.deepEqual((await db()).pages.population.run.lab.pin,[1]);
  console.log('PASS',screen,'guide, search, 15 countries, films, active pin, stale tab, due review preserved');
 }finally{await ctx.close();await host.close()}
}
(async()=>{
 console.log('Evidence',out);
 if(process.env.STEM_NAV_STAGES!=='only')for(const mode of [false,true])await run(mode);
 if(process.env.STEM_NAV_STAGES)await checkStages();
 console.log('Findings',findings.length,'errors',errors);
 assert.deepEqual(errors,[]);
 if(findings.length)process.exitCode=1;
})().catch(e=>{console.error(e.stack.slice(0,1150),errors.slice(0,4));process.exitCode=1});
