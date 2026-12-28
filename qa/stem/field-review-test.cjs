/* Check cut comparisons and real playback in a fresh local origin. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {serve}=require('./restoration-review.cjs'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
(async()=>{
 const folder=process.env.STEM_GALLERY||'../Mira-Field-Review-0c07e5abc723',server=await serve(path.resolve(folder),0);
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
   const voice=fs.readFileSync(path.resolve(__dirname,'../../game/stem/field/voice.js'),'utf8');
   const lines=JSON.parse(voice.slice(voice.indexOf('{'),voice.lastIndexOf('}')+1));
   const narration=await p.locator('#observations').textContent();
   for(const caption of [...lines.M19,...lines.M21])assert.ok(narration.includes(caption),caption);
   assert.equal(await p.locator('video:not([aria-label]),audio:not([aria-label])').count(),0);
   assert.equal(await p.locator('details[open]').count(),0);
   const dims=await p.evaluate(async()=>{
     const clips=[...document.querySelectorAll('audio,video')];
     return Promise.all(clips.map(async m=>{
       m.muted=true;m.preload='auto';m.load();
       await new Promise((ok,failed)=>{m.onloadedmetadata=ok;m.onerror=failed});
       return [m.getAttribute('src'),m.duration,m.videoWidth,m.videoHeight];
     }));
   });
   console.log(dims);
   assert.equal(dims.length,7);
   for(const src of ['pond.mp4','orchard.mp4']){
     const [,seconds,w,h]=dims.find(d=>d[0]===src);
     assert.ok(Math.abs(seconds-4)<.1&&w===1280&&h===720,src);
     assert.ok(await p.locator('video[src="'+src+'"]').evaluate(v=>v.muted));
   }
   assert.ok(dims.every(([,seconds])=>seconds>0));
   const intro=dims.find(([src])=>src==='Field.mp4');
   assert.ok(intro[1]>60&&intro[2]===1440&&intro[3]===1060);
   for(const width of [1320,320,390]){
     await p.setViewportSize({width,height:900});
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
     await p.screenshot({path:path.join(dest,width+'.png')});
     await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
     assert.equal(await p.locator('details[open]').count(),4);
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
     await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=false));
   }
   await p.evaluate(async()=>{
     const [a,b]=document.querySelectorAll('video');
     await a.play();a.currentTime=40;
     await new Promise(ok=>a.onseeked=ok);
     await b.play();
     if(!a.paused||Math.abs(a.currentTime-40)>1)throw Error('Playback overlap or seek');
     b.pause();
   });
   assert.equal(await p.locator('[data-at]').count(),8);
   for(const at of [21,39,69,87,0,10,57,63]){
     await p.locator('[data-at="'+at+'"]').click();
     await p.waitForFunction(t=>{
       const a=document.querySelector('#voice');
       return !a.paused&&!a.seeking&&Math.abs(a.currentTime-t)<1;
     },at,{timeout:6000});
     assert.equal(await p.locator('#message').textContent(),'');
   }
   await p.locator('#voice').evaluate(a=>a.pause());
   assert.deepEqual(errors,[]);console.log('PASS local gallery playback, seek, exclusion and layout');
 }finally{await ctx?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
