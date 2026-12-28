/* Check cut comparisons and real playback in a fresh local origin. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {serve}=require('./restoration-review.cjs'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
(async()=>{
 const folder=process.env.STEM_GALLERY||'../Mira-Field-Review',server=await serve(path.resolve(folder),0);
 const dest=fs.mkdtempSync(path.resolve('../evidence/field-gallery-'+engine+'-'));
 let ctx;const errors=[];
 try{
   console.log(dest);
   ctx=await driver.launchPersistentContext(path.join(dest,'profile'),{
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
     headless:true,serviceWorkers:'block',viewport:{width:1320,height:1024}
   });
   await ctx.route('**/*',r=>r.request().url().startsWith(server.url)?r.continue():r.abort());
   const p=ctx.pages()[0];p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+': '+r.url())});
   await p.goto(server.url);
   await p.evaluate(async()=>{
     await document.fonts.ready;
     await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}));
   });
   const dims=await p.evaluate(async()=>{
     const clips=[...document.querySelectorAll('audio,video')];
     return Promise.all(clips.map(async m=>{
       m.muted=true;m.preload='auto';m.load();
       await new Promise((ok,failed)=>{m.onloadedmetadata=ok;m.onerror=failed});
       return [m.getAttribute('src'),m.duration,m.videoWidth,m.videoHeight];
     }));
   });
   console.log(dims);
   assert.equal(dims.length,5);
   assert.ok(dims.every(([,seconds])=>seconds>0));
   const intro=dims.find(([src])=>src==='Field.mp4');
   assert.ok(intro[1]>60&&intro[2]===1440&&intro[3]===1060);
   for(const width of [1320,320,390]){
     await p.setViewportSize({width,height:900});
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
     await p.screenshot({path:path.join(dest,width+'.png')});
   }
   await p.evaluate(async()=>{
     const [a,b]=document.querySelectorAll('video');
     await a.play();a.currentTime=40;
     await new Promise(ok=>a.onseeked=ok);
     await b.play();
     if(!a.paused||Math.abs(a.currentTime-40)>1)throw Error('Playback overlap or seek');
     b.pause();
   });
   assert.deepEqual(errors,[]);console.log('PASS local gallery playback, seek, exclusion and layout');
 }finally{await ctx?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
