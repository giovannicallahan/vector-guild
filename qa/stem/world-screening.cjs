/* The local gallery runs the actual player, without the game or a journal. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const serve=require('./world-reels.cjs'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const proof=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/world-reels-'+engine+'-'));
const result={engine,proof,clips:[],errors:[]};
(async()=>{
 const server=await serve(0);
 let ctx;
 try{
   console.log(proof);
   ctx=await driver.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(),'mira-preview-')),{
     headless:true,hasTouch:true,isMobile:true,viewport:{width:1300,height:960},reducedMotion:'no-preference',serviceWorkers:'block',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   await ctx.route('**/*',r=>r.request().url().startsWith(server.url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
   const p=ctx.pages()[0];p.setDefaultTimeout(4800);
   p.on('pageerror',e=>{console.error(e);result.errors.push([p.url(),e.message])});
   p.on('response',r=>{if(r.status()>=400)result.errors.push([r.status(),r.url()])});
   const loc=s=>p.locator(s);
   const shot=name=>p.screenshot({fullPage:true,path:path.join(proof,name+'.png')});
   const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
   await p.goto(server.url+'reels.html');await loc('.pc-tile').first().waitFor();
   const planets=await p.evaluate(()=>CourseCatalog.map(s=>s.id));
   assert.equal(await loc('.pc-tile').count(),planets.length);
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await fits();await shot('gallery');
   const before=await p.evaluate(()=>JSON.stringify(localStorage));
   for(const [idx,pid] of planets.entries()){
     await p.setViewportSize(idx%2?{width:320,height:700}:{width:1180,height:900});
     await fits();
     await loc('a[href="#'+pid+'-PROJECT"]').tap();
     await loc('.fl-over svg').waitFor();await fits();
     await loc('.fl-play').tap();
     await p.waitForFunction(()=>document.querySelector('.fl-shot').readyState>=2&&+document.querySelector('.fl-controls input').value>.3);
     await loc('.fl-play').tap();
     assert.ok(await loc('.fl-warning').isHidden());
     await loc('#voice').tap();assert.match(await loc('.fl-warning').innerText(),/muted/);
     await loc('#voice').tap();assert.ok(await loc('.fl-warning').isHidden());
     await loc('.fl-script summary').tap();await loc('[data-seek="12"]').tap();
     assert.equal(await loc('.fl-controls input').inputValue(),'12');
     await loc('.fl-script summary').tap();await fits();await shot(pid+'-diagram');
     await p.evaluate(k=>{
       const m=PlanetLessons[k+'-PROJECT'],$=s=>document.querySelector(s);
       const click=a=>$('[data-act="'+a+'"]').click();
       const send=list=>{
         list.forEach((q,i)=>{
           const field='[name=q'+i+']';
           if(q.options)$(field+'[value="'+q.answer+'"]').click();
           else $(field).value=String(q.number);
         });
         $('[data-form=check] button.primary').click();
       };
       $('input[name=idea]').click();$('input[name=reason]').click();$('[data-form=predict] button').click();
       for(const t of m.trials)for(const [name,val] of Object.entries(t.values)){
         const knob=$('[data-knob="'+name+'"]');if(+knob.value===val)continue;
         knob.value=val;knob.dispatchEvent(new Event('input',{bubbles:true}));
       }
       click('guide');send([].concat(m.guide));click('next');send(m.transfer(0).questions);
       click('practice');send(m.advanced(0).questions);
       if(!$('.fl-kicker').innerText.toLowerCase().includes('practice defense complete'))throw Error(k+' practice status');
       if(/Review scheduled|Scholar/.test($('.fl-panel').innerText))throw Error(k+' preview claims credit');
     },pid);
     await fits();
     await loc('#fresh').tap();assert.equal(await loc('.fl-controls input').inputValue(),'0');
     assert.equal(await loc('input[name=idea]:checked').count(),0);
     await loc('.crumbs a').first().tap();await loc('.pc-tile').first().waitFor();
     if(idx===1)await shot('small');
     result.clips.push(pid);
   }
   assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),before);
   assert.deepEqual(result.errors,[]);
   console.log(planets.length,'previews · playback, seek, voice, restart and exit checked');
 }finally{
   fs.writeFileSync(path.join(proof,'report.json'),JSON.stringify(result,null,2));
   await ctx?.close();await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
