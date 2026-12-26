/* Smoke-test every 3D experiment and its non-WebGL counterpart. Use a local
   server with byte ranges and a fresh profile. No player data is needed. */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const preview=require('./preview-site.js');

async function run(url,gpu){
  const browser=await chromium.launch({
    executablePath:process.env.CHROME_PATH||undefined,
    args:[gpu?'--enable-unsafe-swiftshader':'--disable-webgl','--disable-background-networking','--mute-audio']
  });
  try{
    const page=await browser.newPage({viewport:{width:gpu?390:320,height:gpu?844:568},
      isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
    page.setDefaultTimeout(15000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'||/DOMException|WebGLState/.test(m.text()))errors.push(m.text().slice(0,180))});
    await page.addInitScript(()=>{
      if(localStorage.getItem('vector-guild-save-v2'))return;
      localStorage.setItem('vector-guild-save-v2',JSON.stringify({v:2,seed:45,intro:true,realms:{}}));
      localStorage.setItem('mc-mira-intro','1');
      localStorage.setItem('mc-bridge-intro','1');
      localStorage.setItem('mathcosmos-mira-voice','false');
    });
    const tap=selector=>page.locator(selector).first().tap();
    await page.goto(url+'index.html#sector/applied');
    await tap('.mc-cinema-button');
    await tap('[data-film="gears"]');
    await page.waitForFunction(()=>document.querySelector('video.mco-video')?.currentTime>.1);
    await tap('.mco-play');
    await tap('.mco-words summary');
    await tap('.mco-cue:nth-child(3)');
    const muted=()=>page.locator('video.mco-video').evaluate(v=>v.muted);
    assert.equal(await muted(),true,'film opens with the selected voice preference');
    await tap('.mco-voice');assert.equal(await muted(),false);
    await tap('.mco-voice');
    await page.waitForFunction(()=>{
      const v=document.querySelector('video.mco-video');
      return v.muted&&v.currentTime>=7.9&&v.seekable.length;
    });
    await tap('.mco-speed');await tap('.mco-cc');await tap('.mco-cc');
    await tap('.mco-options button:nth-child(3)');
    await page.keyboard.press('Escape');
    await page.getByText('3D labs',{exact:true}).first().tap();
    const ids=await page.locator('.mco-grid [data-film]').evaluateAll(els=>els.map(e=>e.dataset.film));
    assert.equal(new Set(ids).size,32);
    for(const id of ids){
      await tap('[data-film="'+id+'"]');
      await page.waitForFunction(()=>document.querySelector('.mc3-status')?.hidden||document.querySelector('.mc3-window img'));
      assert.equal(await page.locator('.mc3-canvas').count(),gpu?1:0,id);
      if(!gpu)await page.locator('.mc3-window img').waitFor();
      const dial=page.locator('.mc3-dial input').first();
      const original=await dial.inputValue();
      await tap('.mc3-pin');
      await dial.focus();
      await page.keyboard.press(original===await dial.getAttribute('min')?'End':'Home');
      assert.notEqual(await dial.inputValue(),original,id);
      await tap('.mc3-swap');
      assert.equal(await dial.inputValue(),original,id);
      await tap('.mc3-clear');
      await page.locator('.mc3-pin').waitFor();
      if(gpu){
        await tap('.mc3-nav button:first-child');
        await tap('.mc3-nav button:last-child');
        await page.locator('.mc3-playback input').focus();
        await page.keyboard.press('End');
      }
      assert.ok(await page.locator('.mco').evaluate(el=>el.scrollWidth<=el.clientWidth+2),id);
      await tap('.mco-up');
    }
    await tap('.mco-exit');
    assert.equal(await page.evaluate(()=>VGSave.totalXp()),0);
    for(const [src,field] of [['voyage.html?realm=exoplanets&mission=v1','#answer'],['realm.html?realm=la&mission=q01','#answer-0']]){
      await page.goto(url+src);
      await page.locator(field).fill('417');
      await tap('.mco-link');await page.locator('.mco-video').waitFor();
      assert.equal(await page.evaluate(()=>VectorGuildBack()),true);
      assert.equal(await page.locator(field).inputValue(),'417');
      assert.equal(await page.locator('.mco').count(),0);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS 32 labs, Pin/Swap/Clear, captions, seek, both mission entry points and draft answers. WebGL',gpu);
  }finally{await browser.close()}
}

(async()=>{
  const server=await preview();
  try{await run(server.url,true);await run(server.url,false)}
  finally{await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
