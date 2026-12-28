/* PLAYWRIGHT_PATH=... node qa/stem/depth.cjs
   STEM_DEPTH_BASE=76e8353 adds a matched Atlas comparison using local history.
   STEM_ENGINE=webkit uses compatible Playwright WebKit. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright'), preview=require('../preview-site');
const engine=process.env.STEM_ENGINE||'chromium';
const out=fs.mkdtempSync(path.resolve('../evidence','depth-'+engine+'-'));
console.log('Evidence',out);
const ref=process.env.STEM_DEPTH_BASE;
const tour=process.env.STEM_DEPTH_TOUR==='1',canvasOnly=process.env.STEM_DEPTH_CANVAS==='1';
const result={engine,ref,tour,canvasOnly,states:[],errors:[]};
const capture=async(label,size,baseline)=>{
 const oldFiles=new Map();
 const server=await preview(0,(req,res)=>{
   if(!baseline)return;
   const key=new URL(req.url,'http://localhost').pathname.slice(1);
   const movie=/^films\/statistics\/(cases|frequency)\.mp4$/.test(key);
   const poster=/^films\/statistics\/(cases|frequency)(-[1-4])?\.webp$/.test(key);
   if(!movie&&!poster&&(!/^[A-Za-z0-9_./-]+\.(js|css|html)$/.test(key)||key.includes('..')))return;
   if(!oldFiles.has(key))oldFiles.set(key,cp.execFileSync('git',['show',ref+':game/'+key],{maxBuffer:8*1024*1024}));
   if(poster){
     res.writeHead(200,{'Content-Type':'image/webp'});
     res.end(oldFiles.get(key));return true;
   }
   if(movie){
     const data=oldFiles.get(key),range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
     const start=range?+range[1]:0,end=range&&range[2]?Math.min(+range[2],data.length-1):data.length-1;
     res.writeHead(range?206:200,{'Content-Type':'video/mp4','Content-Length':end-start+1,'Accept-Ranges':'bytes',
       ...(range?{'Content-Range':'bytes '+start+'-'+end+'/'+data.length}:{})});
     res.end(data.subarray(start,end+1));return true;
   }
   res.writeHead(200,{'Content-Type':key.endsWith('.js')?'text/javascript':key.endsWith('.css')?'text/css':'text/html'});
   res.end(oldFiles.get(key));return true;
 });
 const isMobile=size.width<700;
 const config={headless:true,serviceWorkers:'block',hasTouch:isMobile,isMobile,
   deviceScaleFactor:isMobile?3:1,viewport:size,reducedMotion:'reduce',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--disable-background-networking','--mute-audio','--enable-unsafe-swiftshader']}:{} )};
 const name=(baseline?'before-':'after-')+label;
 let context,page;
 try{
   context=await pw[engine].launchPersistentContext(path.join(out,name+'-profile'),config);
   page=context.pages()[0]||await context.newPage();
   if(canvasOnly)await page.addInitScript(()=>{
     const original=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(name,...args){
       return /webgl/.test(name)?null:original.call(this,name,...args);
     };
   });
   page.on('pageerror',error=>result.errors.push(name+' '+error.message));
   page.setDefaultTimeout(10000);
   await page.goto(server.url+'learn.html#map');
   const frames=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   const go=async hash=>{
     await page.evaluate(hash=>{location.hash=hash},hash);
     await page.waitForFunction(h=>location.hash==='#'+h,hash);
     await frames();
   };
   const view=async(tag,field,shot=true,focus=null)=>{
     if(!baseline){
       await page.waitForFunction(field=>document.querySelector('[data-cosmos-depth]')?.dataset.field===field,field);
       await page.waitForFunction(()=>Array.from(document.querySelectorAll('canvas[data-world]')).every(n=>n.dataset.portrait));
       await page.evaluate(()=>Promise.all([...document.querySelectorAll('.cd-planet')].map(im=>im.decode())));
     }
     // Curriculum planets are plain lazy images. Load every one before checking it.
     if(tag==='map'&&!baseline)await page.evaluate(()=>Promise.all([...document.querySelectorAll('.cu-planet img')].map(im=>{im.loading='eager';return im.decode()})));
     if(tag==='statistics'||tag==='return')await page.waitForSelector('.sg-atlas[data-renderer] .sg-pin:not([hidden])');
     await page.evaluate(async focus=>{
       await document.fonts.ready;
       if(focus)document.querySelector(focus).scrollIntoView({block:'center'});else scrollTo(0,0);
     },focus);
     await frames();
     const state=await page.evaluate(()=>{
       const sky=document.querySelector('[data-cosmos-depth]'),gas=sky?.querySelector('.cd-plate img');
       const c=sky?.querySelector('canvas')||document.querySelector('#sky');
       const rect=c?.getBoundingClientRect();
       const title=document.querySelector('main h1')?.getBoundingClientRect();
       let foreground=null;
       if(sky&&title&&title.height&&title.bottom>0&&title.top<innerHeight){
         // A pointer-transparent element can still hide a static heading.
         // Temporarily include only the host in the paint-order hit test.
         sky.style.pointerEvents='auto';
         const stack=document.elementsFromPoint(title.left+4,Math.max(1,Math.min(innerHeight-1,title.top+title.height/2)));
         const heading=stack.indexOf(document.querySelector('main h1'));
         foreground=heading>=0&&stack.indexOf(sky)>heading;
         sky.style.pointerEvents='';
       }
       const info=sky&&{
         foreground,
         host:document.querySelectorAll('[data-cosmos-depth]').length,hidden:sky.getAttribute('aria-hidden'),
         pointer:getComputedStyle(sky).pointerEvents,z:getComputedStyle(sky).zIndex,
         asset:gas?.getAttribute('src'),decoded:[gas?.naturalWidth,gas?.naturalHeight],
         pose:gas?.style.transform,fit:gas&&getComputedStyle(gas).objectFit,
         plates:sky.querySelectorAll('.cd-plate').length,
         detail:sky.dataset.detail,motion:sky.dataset.motion,stars:Number(c.dataset.stars),
         planets:[...sky.querySelectorAll('.cd-planet')].map(im=>[im.src.split('/').pop(),im.naturalWidth]),
         portraits:[...document.querySelectorAll('.cu-planet img')].map(im=>[im.getAttribute('src'),im.naturalWidth]),
         worlds:new Set([...document.querySelectorAll('main a.world')].map(a=>a.hash)).size,canvases:document.querySelectorAll('main canvas').length,
         live:sky.getAnimations({subtree:true}).length
       };
       return {route:location.hash,dpr:devicePixelRatio,width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,
         title:document.querySelector('h1')?.textContent,renderer:document.querySelector('.sg-atlas')?.dataset.renderer,
         buffer:c&&[c.width,c.height],css:c&&[rect.width,rect.height],info};
     });
     result.states.push({name,tag,...state});
     if(shot)await page.screenshot({path:path.join(out,name+'-'+tag+'.png'),scale:'css'});
     if(baseline){assert.ok(!state.info);return state}
     const s=state.info;
     if(canvasOnly&&tag==='statistics')assert.equal(state.renderer,'canvas');
     assert.equal(state.overflow,0);
     assert.notEqual(s.foreground,false,'Sky hides the main heading');
     assert.equal(s.host,1);assert.equal(s.hidden,'true');assert.equal(s.pointer,'none');assert.equal(s.z,'0');
     assert.equal(s.fit,'cover');assert.ok(s.stars>300);assert.equal(s.plates,1);
     assert.equal(s.live,0);
     assert.ok(s.planets.every(([name,width])=>width===1280));
     assert.ok(state.buffer[0]*state.buffer[1]<=5500000);
     if(isMobile)assert.deepEqual(s.decoded,[1620,2880]);
     if(tag==='map'){
       assert.equal(s.worlds,15);assert.equal(s.canvases,0);
       assert.equal(new Set(s.portraits.map(([src])=>src)).size,68);
       assert.ok(s.portraits.every(([,width])=>width>0));
     }
     return state;
   };
   if(!baseline){
     await page.waitForSelector('.mcs-atlas .mcs-planet');
     await page.locator('.mast a[href="#menu"]').click();
   }
   await page.waitForSelector('.world');
   await view('map','core');
   await go('statistics');await view('statistics','math');
   if(!tour){await go('country/02');await view('country','math')}
   await go('city/cases');await page.waitForSelector('[data-s=predict]');await view('film','math');
   if(tour){
     const step=stage=>page.evaluate(require('./depth-path.js'),stage);
     await step('foundations');
     await go('country/02');await view('country','math');
     await go('city/frequency');
     await page.waitForSelector('video');
     await view('frequency-poster','math',true,'video');
     // WebKit can defer decoded frames until the first user gesture, even
     // when the poster and metadata have loaded successfully.
     await page.locator('.mco-play').first().click();
     await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.05);
     await page.locator('.mco-play').first().click();
     await step('film');await view('frequency-film','math',true,'video');
     await page.locator('[data-s=stills]').first().click();
     await page.evaluate(()=>document.querySelector('.story img').decode());
     await view('frequency-still','math',true,'.story img');
     await step('exercise');await view('exercise','math',true,'.stat-bars');
     await step('mistake');await view('feedback','math',true,'.callout[role=status]');
     await step('repair');await view('correction','math',true,'.result');
     await go('statistics');await view('return','math');
     await go('city/frequency');await page.reload();await page.waitForSelector('.result');
     await view('resume','math',false);
   }else{
     await page.locator('[data-s=predict]').first().click();
     await page.waitForSelector('[data-s=set]');await view('exercise','math');
   }
   if(baseline)return;
   const near=await page.evaluate(()=>document.querySelector('.cd-limb').style.transform);
   await page.emulateMedia({reducedMotion:'no-preference'});await frames();
   await go('statistics');
   await page.waitForSelector('.sg-atlas[data-renderer] .sg-pin:not([hidden])');
   const moving=await page.evaluate(()=>Array.from(document.querySelectorAll('.cd-distance,.cd-planet,.cd-stars'),n=>n.style.transform));
   assert.equal(new Set(moving).size,4);
   assert.ok(!moving.includes(near));
   await page.keyboard.press('Escape');await frames();
   await view('settled','math',false);
   if(isMobile){
     await page.setViewportSize({width:size.height,height:size.width});
     await view('landscape','math');
   }
   const recovered=await page.evaluate(async()=>{
     const c=document.querySelector('.cd-stars');
     const signature=()=>{const g=c.getContext('2d');let n=0;
       const data=g.getImageData(0,0,c.width,c.height).data;
       for(let i=3;i<data.length;i+=4)n+=data[i];return n};
     const a=signature();
     c.dispatchEvent(new Event('contextlost'));const lost=c.dataset.stars;
     c.getContext('2d').clearRect(0,0,c.width,c.height);
     c.dispatchEvent(new Event('contextrestored'));
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
     return [a,lost,signature()];
   });
   assert.equal(recovered[1],'0');assert.ok(recovered[0]>0);assert.equal(recovered[0],recovered[2]);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>{
     const sky=document.querySelector('[data-cosmos-depth]');
     for(let i=0;i<20;i++)CosmosDepth.setRoute(i%2?'country':'city',i%2?'02':'frequency');
     if(sky!==document.querySelector('[data-cosmos-depth]'))throw Error('Background remounted');
   });
   await frames();
   await view('continuity','math',false);
   await page.evaluate(()=>{CosmosDepth.destroy();CosmosDepth.destroy()});
   assert.equal(await page.locator('[data-cosmos-depth]').count(),0);
   await page.evaluate(()=>CosmosDepth.setRoute('map'));
   await view('remount','core',false);
   if(!isMobile){
     await page.evaluate(()=>{localStorage.setItem('mathcosmos-display',JSON.stringify({detail:'high'}));window.dispatchEvent(new StorageEvent('storage',{key:'mathcosmos-display'}))});
     await page.setViewportSize({width:2320,height:1160});
     await page.evaluate(()=>CosmosDepth.setRoute('statistics'));
     await page.waitForFunction(()=>document.querySelector('[data-cosmos-depth]')?.dataset.pixels==='7680');
     const hi=await view('large','math',false);
     assert.deepEqual(hi.info.decoded,[7680,4320]);
     await page.evaluate(()=>{localStorage.setItem('mathcosmos-display',JSON.stringify({detail:'low'}));window.dispatchEvent(new StorageEvent('storage',{key:'mathcosmos-display'}));CosmosDepth.setRoute('statistics')});
     await page.waitForFunction(()=>document.querySelector('[data-cosmos-depth]')?.dataset.pixels==='2880');
     const light=await view('light','math',false);
     assert.ok(light.buffer[0]*light.buffer[1]<=1050000);
   }
 }catch(error){
   await page?.screenshot({path:path.join(out,name+'-failure.png'),scale:'css'}).catch(()=>{});
   throw error;
 }finally{await context?.close();await server.close()}
};
(async()=>{
 for(const [label,size] of Object.entries({desktop:{width:1424,height:898},phone:{width:390,height:844}})){
   if(ref){assert.match(ref,/^[0-9a-f]{7,40}$/);await capture(label,size,true)}
   await capture(label,size,false);
 }
 assert.deepEqual(result.errors,[]);
 console.log('Passed',result.states.length,'states');
})().catch(e=>{console.error(e,result.errors);result.failure=String(e);process.exitCode=1})
.finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(result,null,2)));
