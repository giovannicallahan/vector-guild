/* Changing universe on Explore: the galaxies flow into the next ones, and nothing is left behind.
   Run with PLAYWRIGHT_PATH pointing to Playwright. */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),preview=require('../preview-site.js');
(async()=>{
 const s=await preview(),errors=[];
 const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--mute-audio','--enable-unsafe-swiftshader','--js-flags=--expose-gc']});
 try{
  const open=async(extra={})=>{
   const {memory,...rest}=extra;extra=rest;
   const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block',...extra});
   await c.addInitScript(memory=>{
    if(memory)Object.defineProperty(Navigator.prototype,'deviceMemory',{get:()=>memory});
    window.scenes=new Set();const g=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k,...x){const r=g.call(this,k,...x);if(r&&/^webgl/.test(k)&&this.classList.contains('mcs-cosmos'))scenes.add(r);return r};
    window.pictures=[];const d=Document.prototype.createElement;
    Document.prototype.createElement=function(n,...x){const r=d.call(this,n,...x);if(n==='canvas')pictures.push(new WeakRef(r));return r};
   },memory);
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
  // On a first visit the scene is not ready yet: drag, rotate and pause during the change.
  const slow=async()=>{const x=await open();await x.evaluate(()=>{const c=createImageBitmap;window.createImageBitmap=async(...a)=>{await new Promise(r=>setTimeout(r,260));return c(...a)}});return x};
  const f=await slow(),shade=()=>f.evaluate(()=>{const e=document.querySelector('.mcs-early'),c=document.createElement('canvas');c.width=39;c.height=84;const x=c.getContext('2d');x.drawImage(e,0,0,39,84);return [e.width,e.height,[...x.getImageData(0,0,39,84).data].filter((v,i)=>i%4!==3)]});
  await pick(f,1);await f.locator('.mcs-early').waitFor();await f.waitForTimeout(300);
  assert.equal(await f.evaluate(()=>getComputedStyle(document.querySelector('.mcs-zone')).backgroundImage),'none','no simple ovals behind the change');
  const middle=await shade();assert.ok(await f.evaluate(()=>MCLiquid.ready()));assert.ok(middle[2].some(v=>v>90),'the change shows galaxies, not an empty sky');
  await f.waitForTimeout(800);assert.equal(await f.locator('.mcs-cosmos[data-renderer]').count(),0,'still building');
  const still=await shade();
  await f.mouse.move(195,420);await f.mouse.down();await f.mouse.move(265,520,{steps:5});await f.mouse.up();await f.waitForTimeout(120);
  const moved=await shade();assert.ok(moved[2].reduce((n,v,i)=>n+(Math.abs(v-still[2][i])>25),0)>60,'the stand-in follows a drag');
  await f.setViewportSize({width:844,height:390});await f.waitForTimeout(250);
  const wide=await shade();assert.ok(wide[0]>wide[1],'the stand-in follows a rotation');
  await settled(f,1);await f.setViewportSize({width:390,height:844});
  // A flight on a first visit shows at once when the scene is ready.
  await pick(f,2);await f.waitForTimeout(200);await f.evaluate(()=>document.querySelector('.mcs-zone').closest('button').click());
  await f.waitForTimeout(150);const before=await shade();await f.waitForTimeout(500);const later=await shade();
  assert.ok(later[2].reduce((n,v,i)=>n+(Math.abs(v-before[2][i])>25),0)>60,'the stand-in flies');
  await f.waitForFunction(()=>!document.querySelector('.mcs-atlas'));assert.equal(await f.locator('.mcs-early').count(),0);
  // A pause holds the change, and it goes on afterwards.
  const h=await open();await pick(h,1);await h.waitForTimeout(150);
  await h.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await h.waitForTimeout(1500);
  assert.equal(await h.locator('.mcs-early').count(),1,'the change waits');
  await h.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});await h.waitForTimeout(200);
  assert.equal(await h.locator('.mcs-early').count(),1,'the change goes on from where it was');await settled(h,1);
  // Three lost contexts end in the simple drawing, which has to be visible.
  for(let i=0;i<3;i++){
   await h.evaluate(()=>{const x=document.querySelector('.mcs-cosmos');x.old=1;(x.getContext('webgl2')||x.getContext('webgl')).getExtension('WEBGL_lose_context').loseContext()});
   await h.waitForFunction(()=>{const x=document.querySelector('.mcs-cosmos');return !x.old&&x.dataset.renderer&&!document.querySelector('.mcs-early')&&x.style.opacity===''});
  }
  assert.deepEqual(await h.evaluate(()=>{const x=document.querySelector('.mcs-cosmos');return [x.dataset.renderer,x.classList.contains('mcs-composite')]}),['canvas',true]);
  // Reduced motion switched on during a first visit ends the flow.
  const u=await slow();await pick(u,1);await u.waitForTimeout(200);
  await u.evaluate(()=>{const d=VGRadio.display;VGRadio.display=()=>({...d(),reduced:true});dispatchEvent(new Event('mc-display'))});await u.waitForTimeout(200);
  assert.equal(await u.evaluate(()=>document.querySelector('.mcs-early')===MCLiquid.get().canvas),false);await settled(u,1);
  // Small phones keep fewer scenes, and no picture outlives its change.
  for(const [memory,most] of [[2,1],[4,2],[8,3]]){
   const m=await open({memory});
   for(const i of [1,2,0,1,2,0]){await pick(m,i);await settled(m,i)}
   assert.equal(await m.evaluate(()=>[...scenes].filter(g=>!g.isContextLost()).length),most,memory+' GB');
   await m.waitForTimeout(1300);
   const kept=await m.evaluate(async()=>{for(let i=0;i<3;i++){gc();await new Promise(r=>setTimeout(r,60))}
    return pictures.map(p=>p.deref()).filter(c=>c&&!c.isConnected&&!c.classList.contains('mcs-cosmos')&&c.width*c.height>200000).length});
   assert.ok(kept<=1,kept+' old pictures kept');await m.close();
  }
  // The game's own reduced motion setting also stills the sky.
  const n=await open();await n.evaluate(()=>{const d=VGRadio.display;VGRadio.display=()=>({...d(),reduced:true});window.fades=0;const a=Element.prototype.animate;Element.prototype.animate=function(...x){if(this.closest('.mcs-sky'))fades++;return a.apply(this,x)}});
  await pick(n,1);await settled(n,1);assert.equal(await n.evaluate(()=>fades),0);
  assert.deepEqual(errors,[]);
  console.log('Liquid change: orientation, first and repeat visits, quick taps, drag, leaving, entering, reduced motion, no spare context, slow builds, memory limits and cleanup passed.');
 }finally{await b.close();await s.close()}
})().catch(e=>{console.error(e);process.exit(1)});
