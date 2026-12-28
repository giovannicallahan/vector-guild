#!/usr/bin/env node
/* Render transparent fallbacks directly from the game's original planet
   geometry, light and terrain. Run after registering a course. Existing
   portraits stay untouched. The shader is also exercised on every run. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright').chromium;
const out=path.resolve(__dirname,'../../game/stem/worlds/portraits');
const preview=require('../../qa/preview-site.js');
(async()=>{
 const site=await preview(0);
 let browser;
 try{
   browser=await driver.launch({channel:'chrome',headless:true,chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']});
   const p=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',r=>r.request().url().startsWith(site.url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
   await p.goto(site.url+'learn.html#worlds');await p.locator('.pc-tile').first().waitFor();
   const frames=await p.evaluate(async()=>{
     const T=await MCModels.needThree(),renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
     const frames=[];
     renderer.setSize(512,512,false);renderer.setClearColor(0,0);
     try{
       for(const {id} of CourseCatalog){
         const {surface,variant}=CourseGlobe.look(id),world=MCPlanet.build(T,surface,variant),scene=new T.Scene();
         scene.add(world.object);world.tick(9);
         renderer.render(scene,CourseGlobe.cameraFor(T,surface));
         const data=renderer.domElement.toDataURL('image/webp',.93);
         if(!data.startsWith('data:image/webp;base64,'))throw Error('No WebP encoder');
         frames.push({id,data:data.split(',')[1]});
         MCModels.dispose(world.object);
       }
     }finally{renderer.dispose()}
     return frames;
   });
   assert.deepEqual(errors,[]);
   assert.equal(new Set(frames.map(f=>f.data)).size,frames.length);
   fs.mkdirSync(out,{recursive:true});
   for(const {id,data} of frames){
     assert.match(id,/^U\d\d-P\d\d$/);
     const file=path.join(out,id+'.webp'),bytes=Buffer.from(data,'base64');
     assert.ok(bytes.length>3000,id+' empty');
     if(!fs.existsSync(file)){fs.writeFileSync(file,bytes,{flag:'wx'});console.log(id,bytes.length)}
   }
   console.log(frames.length,'different rendered worlds');
 }finally{await browser?.close();await site.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
