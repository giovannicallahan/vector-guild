const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const out=fs.mkdtempSync(path.resolve(process.env.STEM_EVIDENCE||'../evidence','showcase-')),engine=process.env.BROWSER||'chromium';
let ctx,s;
(async()=>{
 console.log(out);s=await require('./preview-stages.cjs')(0);
 ctx=await pw[engine].launchPersistentContext(path.join(out,'profile'),{viewport:{width:1400,height:915},headless:true,serviceWorkers:'block',...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}: {})});
 const p=ctx.pages()[0]||await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7000);
 const shot=async n=>{await p.evaluate(async()=>{await document.fonts.ready;scrollTo(0,0)});await p.waitForTimeout(280);await p.screenshot({path:path.join(out,n+'.png')})};
 await p.goto(s.url+'learn.html#map');await p.locator('.mcs-atlas .mcs-planet').first().waitFor();await shot('01-home');
 await p.locator('.mast a[href="#menu"]').click();await p.locator('.cu-hero .next[href="#study/U01-P02-C01-T01"] strong').waitFor();await shot('01-menu');
 await p.locator('a[href="#statistics-films"]').click();
 await p.locator('.shelf a').first().waitFor();
 assert.equal(await p.locator('.shelf a').count(),105);await shot('02-films');
 await p.locator('[data-reel=quartiles]').click();await p.locator('.mco-words summary').click();await p.locator('.mco-cue').first().waitFor();
 await shot('03-quartiles');assert.equal(await p.evaluate(()=>localStorage.getItem(StatProgress.KEY)),null);
 for(const [name,id] of Object.entries({telescope:'frequency',sensors:'capital03',bayes:'bayes',pca:'pca',study:'capital15'})){
   await p.goto(s.url+'tour.html?stage='+name);
   await p.locator('.lesson-title').waitFor();assert(await p.locator('.stage-note').isVisible());
   if(name==='study'){
     await p.locator('#project-title').waitFor();
     for(const [k,v] of Object.entries({target:'both',unit:'person',exclude:'declared',sign:'unsure'}))await p.locator('[data-pfield='+k+']').selectOption(v);
     await p.locator('[data-p=advance]').click();await p.locator('[data-p=raw]').waitFor();
   }else{
     await p.locator('[data-s=predict]').first().click();
     if(name!=='telescope'){
       await p.locator('[data-s=pin]').click();await p.locator('[data-s=set][aria-pressed=false]').first().click();
     }else await p.locator('[data-s=count]').first().waitFor({state:'attached'});
   }
   assert.equal(await p.evaluate(()=>StatisticsPlanet.db.state().current),id);
   await shot('04-'+name);await p.reload();await p.locator('.lesson-title').waitFor();
   assert.equal(await p.evaluate(()=>StatisticsPlanet.db.state().pages[StatisticsPlanet.current()]?.run.phase||'predict'),name==='study'?'portfolio':'predict');
 }
 await p.goto(s.url+'learn.html#statistics');await p.waitForSelector('.sg-atlas[data-renderer] .sg-world');
 await p.waitForTimeout(410);await shot('05-globe');
 assert.equal(await p.evaluate(()=>localStorage.getItem(StatProgress.KEY)),null);
 assert.deepEqual(errors,[]);console.log('PASS demonstrations, film library and unchanged origin',engine);
})().catch(e=>{console.error(e.message.slice(0,320));process.exitCode=1}).finally(async()=>{await ctx?.close();s?.close()});
