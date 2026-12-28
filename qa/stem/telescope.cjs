/* Local QA profiles only. Use PLAYWRIGHT_PATH pointing at compatible Playwright.
   Optional STEM_ENGINE=webkit or STEM_TELESCOPE_STILL=1. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const preview=require('../preview-site.js'),steps=require('./depth-path.js');
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const engine=process.env.STEM_ENGINE||'chromium',still=process.env.STEM_TELESCOPE_STILL==='1';
const out=fs.mkdtempSync(path.resolve('../evidence','telescope-'+engine+(still?'-still':'')+'-'));
const report={engine,still,errors:[],shots:[]};
console.log('Evidence',out);
(async()=>{
 const server=await preview();
 let c,p;
 try{
   c=await pw[engine].launchPersistentContext(path.join(out,'profile'),{
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking',still?'--disable-webgl':'--enable-unsafe-swiftshader']}:{}),
     headless:true,serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:1440,height:932},hasTouch:true
   });
   p=c.pages()[0]||await c.newPage();
   p.on('pageerror',e=>report.errors.push(e.message));
   p.on('console',msg=>{if(msg.type()==='error')report.errors.push(msg.text().slice(0,480))});
   if(still)await p.addInitScript(()=>{
     const orig=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...args){
       return /webgl/.test(type)?null:orig.call(this,type,...args);
     };
   });
   p.setDefaultTimeout(10000);
   await p.goto(server.url+'learn.html#city/cases');
   await p.evaluate(steps,'foundations');
   await p.evaluate(()=>{location.hash='city/frequency'});
   const open=p.locator('.scope-open'),dialog=p.locator('.mc-telescope'),canvas=dialog.locator('canvas');
   const read=()=>dialog.locator('.gt-angles').textContent();
   const button=name=>dialog.locator('[data-gt='+name+']');
   const frames=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   const saved=()=>p.evaluate(()=>localStorage.getItem('mira-statistics-v1'));
   const show=async()=>{
     await open.click();
     await p.waitForSelector('.gt-model:is([data-renderer=webgl],[data-renderer=still])');
     await frames();
     report.renderer=await dialog.locator('.gt-model').getAttribute('data-renderer');
   };
   const shot=async name=>{
     await frames();
     const result=await dialog.evaluate(el=>{
       const stage=el.querySelector('.gt-optics').getBoundingClientRect();
       const c=el.querySelector('canvas');
       const sizes=[...el.querySelectorAll('.gt-input button')].flatMap(b=>[b.clientWidth,b.clientHeight]);
       return {viewport:[innerWidth,innerHeight],size:[stage.width,stage.height],buffer:[c.width,c.height],smallest:Math.min(...sizes),
         overflow:el.scrollWidth-el.clientWidth,renderer:el.querySelector('.gt-model').dataset.renderer,angle:el.querySelector('.gt-angles').textContent};
     });
     report.shots.push({name,...result});
     await p.screenshot({path:path.join(out,name+'.png')});
     assert.equal(result.overflow,0);assert.ok(Math.abs(result.size[0]/result.size[1]-16/9)<.01);
     if(result.renderer==='webgl'){
       assert.ok(result.smallest>=42);
       assert.ok(result.buffer[0]*result.buffer[1]<=1330000);
     }
   };
   const close=async()=>{
     await p.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
     assert.ok(await open.evaluate(b=>document.activeElement===b));
   };
   await open.waitFor();
   const before=await saved();
   await show();await shot('01-opening');
   if(still||report.renderer==='still'){
     assert.ok(still||engine==='webkit');
     assert.equal(report.renderer,'still');
     const image=dialog.locator('img');
     await image.evaluate(im=>im.decode());
     assert.match(await image.getAttribute('alt'),/pivots/);
     assert.equal(await canvas.isVisible(),false);
   }else{
     const initial=await read();await canvas.focus();
     const aim=button('aim'),model='.gt-angles';
     await p.emulateMedia({reducedMotion:'no-preference'});
     await aim.click();
     await p.waitForFunction(s=>document.querySelector(s).textContent.includes('Tilt 25°'),model,{timeout:6000});
     await aim.click();await frames();
     const held=await read();await p.waitForTimeout(180);assert.equal(await read(),held);
     await button('home').click();await frames();
     await aim.click();
     await p.waitForFunction(s=>document.querySelector(s).textContent.includes('Tilt 29°')||document.querySelector(s).textContent.includes('Tilt 30°'),model);
     await shot('10-slewing');
     await p.waitForFunction(()=>document.querySelector('[data-gt=aim]').textContent==='Align telescope');
     assert.match(await read(),/Bearing 27° · Tilt 34°/);await shot('11-aligned');
     await aim.click();await frames();await canvas.focus();await p.keyboard.press('ArrowRight');await frames();
     assert.equal(await aim.innerText(),'Align telescope');
     await p.emulateMedia({reducedMotion:'reduce'});
     await aim.click();await frames();assert.match(await read(),/Bearing 334° · Tilt 16°/);
     await button('home').click();await frames();assert.equal(await read(),initial);
     await canvas.focus();
     await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowRight');await p.keyboard.press('+');
     await frames();assert.notEqual(await read(),initial);await shot('02-movement');
     await p.keyboard.press('Home');await frames();assert.equal(await read(),initial);
     const r=await canvas.boundingBox(),x=r.x+r.width*.12,y=r.y+r.height*.5;
     await p.mouse.move(x,y);await p.mouse.down();
     await p.mouse.move(x+r.width*.74,y-r.height*.2,{steps:7});await p.mouse.up();
     await frames();assert.notEqual(await read(),initial);await shot('03-aperture');
     await button('home').tap();await frames();assert.equal(await read(),initial);
     await button('plus').tap();await button('left').tap();await shot('04-close');
     await button('home').tap();
     await p.setViewportSize({width:320,height:700});await shot('05-phone');
     await p.setViewportSize({width:844,height:390});await shot('06-landscape');
     await p.setViewportSize({width:1240,height:900});await frames();
     const lost=await canvas.evaluate(c=>{
       const gl=c.getContext('webgl2')||c.getContext('webgl');
       const ext=gl.getExtension('WEBGL_lose_context');
       if(!ext)return false;
       window.resumeContext=()=>ext.restoreContext();ext.loseContext();return true;
     });
     if(lost){
       await p.waitForSelector('.gt-model[data-renderer=still]');await shot('07-context-lost');
       await p.evaluate(()=>window.resumeContext());
       await p.waitForSelector('.gt-model[data-renderer=webgl]');await shot('08-context-restored');
     }
   }
   await close();assert.equal(await saved(),before);
   if(report.renderer==='webgl'){
     await p.evaluate(()=>{
       const Base=THREE.WebGLRenderer;
       const trace=window.drawTrace={frames:0,closed:0,instances:0};
       THREE.WebGLRenderer=class extends Base{
         constructor(options){
           super(options);
           if(!options.canvas.closest('.gt-optics'))return;
           trace.instances++;
           const draw=this.render.bind(this),end=this.dispose.bind(this);
           this.render=(...args)=>{
             draw(...args);trace.frames++;
             const {calls,triangles}=this.info.render;
             trace.calls=calls;trace.triangles=triangles;
             trace.textures=this.info.memory.textures;
           };
           this.dispose=()=>{trace.closed++;end()};
         }
       };
     });
   }
   await p.locator('[data-s=predict][data-value=agree]').click();
   await open.waitFor();
   const after=await saved();
   await show();await shot('09-workshop');
   if(report.renderer==='webgl'){
     const beforeIdle=await p.evaluate(()=>drawTrace.frames);
     await p.waitForTimeout(400);
     assert.equal(await p.evaluate(()=>drawTrace.frames),beforeIdle,'Idle rendered frames');
     await canvas.focus();
     for(let i=0;i<10;i++)await p.keyboard.press('ArrowUp');
     await frames();assert.ok(await button('up').isDisabled());
     for(let i=0;i<11;i++)await p.keyboard.press('ArrowDown');
     await frames();assert.ok(await button('down').isDisabled());
     await p.keyboard.press('Home');await frames();
   }
   await close();
   for(let i=0;i<4;i++){await show();await close()}
   assert.equal(await saved(),after);
   await show();await p.evaluate(()=>{location.hash='statistics'});
   await dialog.waitFor({state:'detached'});assert.equal(await p.locator('.gt-model').count(),0);
   if(report.renderer==='webgl'){
     report.trace=await p.evaluate(()=>drawTrace);
     assert.equal(report.trace.instances,6);
     assert.equal(report.trace.closed,6);
   }
   assert.deepEqual(report.errors,[]);
   console.log('Passed',report.shots.length,'views',report.renderer);
 }catch(e){
   await p?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
   report.error=String(e);throw e;
 }finally{
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
   await c?.close();await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
