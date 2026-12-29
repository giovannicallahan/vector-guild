/* Switching tabs keeps the galaxy scene, and the soundtrack plays on the learning page.
   Run with PLAYWRIGHT_PATH pointing to Playwright. Needs a Chrome that can play MP3. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),preview=require('../preview-site.js');
const out=process.env.STEM_EVIDENCE;
(async()=>{
 const s=await preview(),errors=[];
 const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--mute-audio','--enable-unsafe-swiftshader']});
 try{
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   window.made=[];const A=window.Audio;window.Audio=function(...x){const a=new A(...x);made.push(a);return a};
   window.audio=[];const X=window.AudioContext;window.AudioContext=class extends X{constructor(...x){super(...x);audio.push(this)}};
   window.lastPlayed=null;const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(/films\/.*m4a/.test(this.src))lastPlayed=this;return P.call(this)};
   window.contexts=0;const g=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(k,...x){const r=g.call(this,k,...x);if(r&&/^webgl/.test(k)&&!this.seen){this.seen=1;if(this.classList.contains('mcs-cosmos'))contexts++}return r};
  });
  const shot=n=>out&&p.screenshot({path:path.join(out,n+'.png')});
  if(out)fs.mkdirSync(out,{recursive:true});
  const galaxy='.mcs-atlas canvas.mcs-cosmos[data-renderer=three]',tab=h=>p.locator('.mast nav a[href="#'+h+'"]').tap();
  const music=()=>p.evaluate(()=>made.filter(a=>/music\//.test(a.src)).map(a=>({src:a.src.split('/').pop(),paused:a.paused,volume:a.volume,time:a.currentTime})));
  await p.goto(s.url+'learn.html#map');await p.locator(galaxy).waitFor();
  assert.equal((await music()).length,0,'nothing plays before the first tap');
  await p.evaluate(()=>{document.querySelector('.mcs-cosmos').kept=true});
  await tab('menu');await p.locator('.cu').waitFor();
  await p.waitForFunction(()=>VGRadio.get().playing&&made.some(a=>/music\//.test(a.src)&&!a.paused&&a.currentTime>.1&&a.volume>.02));
  await tab('map');await p.locator(galaxy).waitFor();
  assert.ok(await p.evaluate(()=>document.querySelector('.mcs-cosmos').kept),'the same galaxy canvas returns');
  assert.equal(await p.evaluate(()=>contexts),1,'one WebGL context for both visits');
  await p.waitForTimeout(500);await shot('map-return');
  // Tap sounds let the audio device sleep again.
  assert.ok(await p.evaluate(()=>audio.length>0),'taps make a sound');
  await p.waitForFunction(()=>audio.every(c=>c.state!=='running'),null,{timeout:8000});
  // So do flight sounds, and the music plays on.
  await p.evaluate(()=>VGRadio.cue('warp'));await p.waitForFunction(()=>audio.some(c=>c.state==='running'));
  await p.waitForFunction(()=>audio.every(c=>c.state!=='running'),null,{timeout:9000});
  await p.waitForTimeout(300);assert.ok(await p.evaluate(()=>VGRadio.get().playing),'music outlives the flight sound');
  await p.evaluate(()=>VGRadio.cue('warp'));await p.waitForFunction(()=>audio.some(c=>c.state==='running'));
  assert.ok(await p.evaluate(()=>VGRadio.get().playing),'a second flight keeps the music');
  // Another sector replaces the kept scene, and coming back still draws.
  for(const i of [1,2,0]){
   await p.locator('[data-sector="'+i+'"]').tap();
   await p.waitForFunction(i=>document.querySelector('[data-sector="'+i+'"]')?.getAttribute('aria-pressed')==='true',i);
   await p.locator(galaxy).waitFor();assert.equal(await p.locator('canvas.mcs-cosmos').count(),1);
  }
  // Losing the GPU rebuilds the map on a new canvas.
  await p.evaluate(()=>{const x=document.querySelector('.mcs-cosmos');x.old=true;(x.getContext('webgl2')||x.getContext('webgl')).getExtension('WEBGL_lose_context').loseContext()});
  await p.waitForFunction(()=>{const x=document.querySelector('.mcs-cosmos');return x&&!x.old&&x.dataset.renderer==='three'});
  // Rapid switching never leaves a second map or a second song behind.
  for(let i=0;i<6;i++){await p.evaluate(h=>{location.hash=h},i%2?'map':'menu');await p.waitForTimeout(60)}
  await p.locator(galaxy).waitFor();await p.waitForTimeout(1500);
  assert.equal(await p.locator('canvas.mcs-cosmos').count(),1);
  assert.equal((await music()).filter(a=>!a.paused).length,1,'one song at a time');
  // Mira lowers the music, and it returns when she stops.
  await p.evaluate(()=>{location.hash='field/M01'});await p.locator('.fl-play').waitFor();
  const loud=(await music()).find(a=>!a.paused).volume;
  await p.locator('.fl-play').tap();
  await p.waitForFunction(v=>made.some(a=>/music\//.test(a.src)&&!a.paused&&a.volume<v*.4),loud);
  await p.locator('.fl-play').tap();
  await p.waitForFunction(v=>made.some(a=>/music\//.test(a.src)&&!a.paused&&a.volume>v*.9),loud);
  // A phone call can pause only the narration. The film stops and the music returns.
  await p.locator('.fl-play').tap();
  await p.waitForFunction(v=>lastPlayed&&!lastPlayed.paused&&made.some(a=>/music\//.test(a.src)&&!a.paused&&a.volume<v*.4),loud);
  // Leaving the Android app stops the narration too.
  assert.ok(await p.evaluate(()=>{VGRadio.pause();const quiet=lastPlayed.paused;VGRadio.resume();return quiet}),'narration stops with the app');
  await p.locator('.fl-play').tap();await p.waitForFunction(()=>!lastPlayed.paused);
  await p.evaluate(()=>lastPlayed.pause());
  await p.waitForFunction(v=>made.some(a=>/music\//.test(a.src)&&!a.paused&&a.volume>v*.9),loud);
  // The panel controls the soundtrack.
  await p.locator('#mc-sound').tap();await p.locator('.mc-mix .mcr-play').waitFor();await p.waitForTimeout(300);await shot('sound-panel');
  assert.ok(await p.evaluate(()=>{const x=document.querySelector('.mc-mix');return x.scrollWidth<=x.clientWidth+1}),'panel fits');
  await p.locator('.mc-mix .mcr-play').tap();
  await p.waitForFunction(()=>!VGRadio.get().playing&&made.filter(a=>/music\//.test(a.src)).every(a=>a.paused));
  await p.locator('.mc-mix form button').tap();await tab('menu');await p.waitForTimeout(600);
  assert.equal((await music()).filter(a=>!a.paused).length,0,'a paused soundtrack stays paused');
  if(out)for(const h of ['world/U08-P01','world/U01-P06','statistics','menu','notebook','world/U01-P02']){
   await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(2200);await shot(h.replace('/','-'));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS one galaxy scene across tabs, sector and context changes; soundtrack starts, dips for Mira, pauses.');
 }finally{await b.close();await s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
