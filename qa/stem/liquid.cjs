/* Changing universe on Explore: the galaxies flow into the next ones, and nothing is left behind.
   Run with PLAYWRIGHT_PATH pointing to Playwright. */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),preview=require('../preview-site.js');
(async()=>{
 const s=await preview(),errors=[];
 const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--mute-audio','--enable-unsafe-swiftshader']});
 try{
  const open=async(extra={})=>{
   const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block',...extra});
   const p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
   await p.goto(s.url+'learn.html#map');await p.locator('.mcs-cosmos[data-renderer=three]').waitFor();
   await p.waitForFunction(()=>!document.querySelector('.mcs-early')&&document.querySelector('.mcs-composite'));
   return p;
  };
  const pick=(p,i)=>p.evaluate(i=>document.querySelectorAll('.mc-sectors button[data-sector]')[i].click(),i);
  const settled=async(p,i)=>{
   await p.waitForFunction(i=>document.querySelector('.mc-sectors button[aria-pressed=true]')?.dataset.sector===String(i)&&
    document.querySelector('.mcs-cosmos[data-renderer=three].mcs-composite')&&!document.querySelector('.mcs-early')&&document.querySelectorAll('.mcs-distant').length===1,i);
   assert.deepEqual(await p.evaluate(()=>[document.querySelectorAll('.mcs-cosmos').length,document.querySelector('.mcs-cosmos').style.opacity]),[1,'']);
  };
  const p=await open();
  // The pictures keep the right way up.
  assert.deepEqual(await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#f00';x.fillRect(0,0,64,32);x.fillStyle='#00f';x.fillRect(0,32,64,32);
   const l=MCLiquid.get(),spots=Array(5).fill({x:32,y:32,d:10});l.start(null,c,64,64,spots);l.draw(1);
   const o=document.createElement('canvas');o.width=o.height=64;const y=o.getContext('2d');y.drawImage(l.canvas,0,0);
   const at=(a,b)=>[...y.getImageData(a,b,1,1).data].slice(0,3).map(v=>v>128);const r=[at(32,8),at(32,56)];l.rest();return r;
  }),[[true,false,false],[false,false,true]]);
  // Every universe is covered at once, on a first visit and on a return.
  for(const i of [1,2,0,1]){
   const wait=await p.evaluate(i=>new Promise(r=>{const t=performance.now();document.querySelectorAll('.mc-sectors button[data-sector]')[i].click();
    const f=()=>document.querySelector('.mcs-early')?r(performance.now()-t):performance.now()-t>3000?r(Infinity):requestAnimationFrame(f);f()}),i);
   assert.ok(wait<400,'the morph to '+i+' starts at once, not after '+wait);await settled(p,i);
  }
  // Quick taps, and a drag in the middle of a change.
  for(const i of [2,0,1,2,0]){await pick(p,i);await p.waitForTimeout(90)}
  await settled(p,0);
  await pick(p,1);await p.waitForTimeout(200);
  await p.mouse.move(195,420);await p.mouse.down();await p.mouse.move(240,470,{steps:4});await p.mouse.up();
  await settled(p,1);
  // Leaving for another tab during a change, then coming back.
  await pick(p,2);await p.waitForTimeout(150);await p.evaluate(()=>{location.hash='#menu'});await p.locator('.cu').waitFor();
  assert.equal(await p.locator('.mcs-early').count(),0);
  await p.goBack();await p.locator('.mcs-cosmos[data-renderer=three]').waitFor();await p.waitForFunction(()=>!document.querySelector('.mcs-early'));
  // A galaxy can be entered while it is still taking shape.
  await pick(p,0);await p.waitForTimeout(200);await p.locator('.mcs-atlas button.mcs-planet, .mcs-atlas .mcs-node, .mcs-atlas [data-key]').first().evaluate(e=>e.click()).catch(()=>p.evaluate(()=>document.querySelector('.mcs-zone').closest('button').click()));
  await p.waitForFunction(()=>!/#map|sector/.test(location.hash)||!document.querySelector('.mcs-atlas'));
  // Without motion the galaxies simply appear.
  const q=await open({reducedMotion:'reduce'});
  await q.evaluate(()=>{window.flowed=0;const g=MCLiquid.get;MCLiquid.get=()=>{flowed++;return g()}});
  await pick(q,1);await settled(q,1);assert.equal(await q.evaluate(()=>flowed),0);
  // A device that refuses the morph its own context still shows the next galaxies, every time.
  const r=await open();
  await r.evaluate(()=>{const c=MCLiquid.get().gl.getExtension('WEBGL_lose_context');c.loseContext();
   const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){return k==='webgl'&&o?.preserveDrawingBuffer?null:g.call(this,k,o)}});
  for(const i of [1,2,0]){await pick(r,i);await settled(r,i)}
  assert.equal(await r.evaluate(()=>MCLiquid.get()),null);
  assert.deepEqual(errors,[]);
  console.log('Liquid change: orientation, first and repeat visits, quick taps, drag, leaving, entering, reduced motion and no spare context passed.');
 }finally{await b.close();await s.close()}
})().catch(e=>{console.error(e);process.exit(1)});
