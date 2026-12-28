/* Exercise the local asset path without a web server or relaxed file permissions.
   A successful image load alone does not prove that WebGL can use the texture. */
'use strict';
const { chromium }=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const {sectors}=require('../game/galaxies.js');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,
    args:['--enable-unsafe-swiftshader','--disable-background-networking','--mute-audio']});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,
      hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
    p.setDefaultTimeout(20000);
    const failures=[],requested=[];
    p.on('console',m=>{
      if(m.type()==='error'||/DOMException|WebGLState|invalid.*texture/i.test(m.text()))failures.push(m.text().slice(0,200));
    });
    p.on('pageerror',e=>failures.push(e.message));
    p.on('request',r=>{if(r.url().includes('/orbit/discs-'))requested.push(path.basename(r.url()))});
    await p.addInitScript(()=>{
      localStorage.setItem('vector-guild-save-v2',JSON.stringify({v:2,seed:45,intro:true,realms:{}}));
      localStorage.setItem('mc-mira-intro','1');localStorage.setItem('mc-bridge-intro','1');
      localStorage.setItem('mathcosmos-display',JSON.stringify({detail:'high'}));
    });
    await p.goto(pathToFileURL(path.resolve(__dirname,'../game/index.html')).href);
    const maps=p.locator('.mc-sectors button[data-sector]');
    await maps.first().waitFor();
    assert.equal(await maps.count(),3);
    for(const i of [0,2,1,2,0]){
      if(await maps.nth(i).getAttribute('aria-pressed')!=='true')await maps.nth(i).tap();
      await p.waitForFunction(index=>document.querySelectorAll('.mc-sectors button[data-sector]')[index]?.getAttribute('aria-pressed')==='true',i);
      await p.locator('.mcs-atlas canvas[data-renderer="three"]').waitFor();
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const counts=await p.evaluate(names=>names.filter(n=>window.MCDiscs['galaxy-'+n]?.startsWith('data:image/webp;base64,')).length,
        sectors[i].map(([n])=>n));
      assert.equal(counts,6);
      assert.deepEqual(failures,[]);
      assert.equal(await p.locator('.mcs-atlas canvas[data-renderer="three"]').count(),1);
      if(i===0&&requested.length===0)assert.equal(await p.evaluate(()=>Object.keys(MCDiscs).length),7);
    }
    assert.deepEqual(requested,['discs-2.js','discs-1.js']);
    console.log('PASS WebGL from local files. Core → Beyond → Applied → Beyond → Core, six textures per map. Loaded each new bundle once.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
