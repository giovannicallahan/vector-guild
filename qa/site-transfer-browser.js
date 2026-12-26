/* Run node qa/site-transfer-browser.js [--live] with Playwright available.
   Two top-level HTTPS origins share a fresh test profile, never a player's data.
   Local mode serves the real builds at those origins without sending requests. */
'use strict';
const path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const game = path.resolve(__dirname, '../game'), live = process.argv.includes('--live');
const old = 'https://giovannicallahan.github.io/vector-guild/', target = 'https://mirascosmos.space/';
const key = 'vector-guild-save-v2';
async function test(legacy) {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH, args:['--enable-unsafe-swiftshader']});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
      reducedMotion:'reduce',serviceWorkers:'block'});
    context.setDefaultTimeout(live?35000:10000);
    const errors=[];
    context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
    if(!live) await context.route('**/*',route=>{
      const u = route.request().url().split(/[?#]/)[0];
      const prefix = [old,target].find(origin=>u.startsWith(origin));
      if (!prefix) return route.abort();
      const file=path.resolve(game,u.slice(prefix.length)||'index.html');
      return file.startsWith(game+path.sep)?route.fulfill({path:file}):route.abort();
    });
    const source=await context.newPage();
    // Populate a real old-origin profile and settle achievements before comparison.
    await source.goto(old,{waitUntil:'domcontentloaded'});
    await source.waitForFunction(()=>window.VGSave && window.MCVoyages);
    const planets=await source.evaluate(legacy=>{
      const realms={};
      for(const realm of window.VG_REALMS)for(const part of realm.parts)
        realms[part.id]={solved:['q01'],clean:['q01'],tools:[],xp:10,reviews:{q01:{n:2,last:9}}};
      const original=['geometry','risk','data','circuits','quantum','chem','astro','heat','fluid','photons','qubits'];
      for(const id of legacy?original:Object.keys(window.MCVoyages))
        realms[id]={solved:['v1'],clean:['v1'],tools:[],xp:10,retries:{v2:1}};
      localStorage.setItem('mc-mira-intro','1');
      localStorage.setItem('mc-bridge-intro','1');
      localStorage.setItem('mathcosmos-mira-voice','off');
      const r=VGSave.importAny({v:2,intro:true,seed:17,seeds:{la:29},realms,
        meta:{dust:2015,earned:2015,daily:{day:20221,streak:12,best:30},resume:{realm:'geometry',mission:'v2'}}});
      if(!r.ok)throw new Error(r.error);
      return Object.keys(realms).length;
    },legacy);
    if(legacy)assert.equal(planets,30);
    else assert.equal(planets,150);
    const xp=10*planets;
    await source.reload({waitUntil:'domcontentloaded'});
    await source.waitForFunction(x=>window.VGSave?.totalXp()===x,xp);
    const read = p=>p.evaluate(k=>localStorage.getItem(k),key);
    const before=await read(source);
    console.log('Source retained all '+planets+' planets after reload');
    const page=await context.newPage();
    await page.goto(target,{waitUntil:'domcontentloaded'});
    const button=page.locator('.mcw-recover');
    await button.waitFor();
    const shot=async name=>{
      if(process.env.MC_SCREEN_DIR)await page.screenshot({path:path.join(process.env.MC_SCREEN_DIR,name+'.png')});
    };
    await shot('returning');
    const tabPromise=page.waitForEvent('popup');
    await button.click();
    const popup=await tabPromise;
    await popup.locator('#send-save').waitFor();
    assert.equal(await popup.locator('#summary').textContent(),
      planets+' missions · '+xp+' XP · '+JSON.parse(before).meta.dust+' stardust');
    assert.notEqual(await read(page),before,'the copy needs explicit confirmation');
    await popup.locator('#send-save').click();
    await page.locator('#mc-transfer-title').filter({hasText:'Progress copied'}).waitFor();
    assert.equal(await read(page),before);
    assert.equal(await read(source),before);
    await shot('verified');
    console.log('Confirmed two-tab save transfer and byte-for-byte copy');
    await page.locator('#mc-transfer-done').click();
    await page.waitForURL(target+'index.html');
    await page.waitForFunction(x=>window.VGSave?.totalXp()===x,xp);
    assert.equal(await read(page),before);
    assert.equal(await page.evaluate(()=>localStorage.getItem('mathcosmos-mira-voice')),'off');
    await page.getByRole('button',{name:'Flight log'}).click();
    await page.getByRole('button',{name:/Back up (now|or restore save)/}).click();
    await page.getByRole('button',{name:'Copy my MathCosmos save'}).click();
    await page.locator('#mc-transfer-status').filter({hasText:'Neither save'}).waitFor();
    assert.equal(await read(page),before);
    await page.evaluate(()=>{
      const slice=VGSave.realm('found');
      slice.xp+=10;slice.solved.push('q02');
      if(!VGSave.putRealm('found',slice))throw new Error('Failed to store');
    });
    await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await page.evaluate(()=>VGSave.totalXp()),xp+10);
    assert.equal(await read(source),before);
    assert.deepEqual(errors,[]);
    console.log('Existing progress protected. New progress persists independently at '+(xp+10)+' XP.');
  } finally { await browser.close(); }
}
test(true).then(()=>live?undefined:test(false)).catch(e=>{ console.error(e); process.exitCode=1; });
