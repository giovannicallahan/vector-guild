/* Run with PLAYWRIGHT_PATH pointing to Playwright. Use one isolated Chrome
   profile per run, a new loopback port, no account and synthetic data only. */
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const preview = require('../preview-site.js');
const legacyKey = 'vector-guild-save-v2', frozenKey = 'genesis-expedition-v1:a';
const xp = {
  kitchen: { solved:['v1','v2'], clean:['v1'], xp:20, tools:[] },
  chem: { solved:['v1'], clean:['v1'], xp:10, tools:[] },
  found: { solved:['q01'], clean:['q01'], xp:100, tools:[], reviews:{q01:{n:1,last:1577836800000}} }
};
// Already paid by the legacy collection. Merely opening a lesson must never
// add stardust, lose an achievement or change the original completion lists.
const fixture = {v:2,seed:79,intro:true,realms:xp,meta:{
  resume:{realm:'kitchen',mission:'v3'}, v:1, dust:115, earned:115,
  ach:['solve-1','star-1','two-realms'], pulls:0, owned:{}, equipped:null,
  paid:Object.fromEntries(Object.entries(xp).map(([k,v])=>[k,{solved:v.solved,clean:v.clean,chapters:[]}])),
  sinceRare:0,sinceLegend:0,drills:0,looks:{}
}};
const frozen = JSON.stringify({v:1,tag:'opaque-frozen-expedition',checkpoint:'test-only'});
const legacy = JSON.stringify(fixture);
const snapshot = save => ({
  seed:save.seed, dust:save.meta.dust, earned:save.meta.earned, paid:save.meta.paid, ach:save.meta.ach,
  kitchen:save.realms.kitchen,
  scores:Object.fromEntries(Object.entries(save.realms).map(([id,s])=>[id,{xp:s.xp,solved:s.solved,clean:s.clean}]))
});
(async()=>{
  const dir = fs.mkdtempSync(path.join(process.env.STEM_NAV_DIR || os.tmpdir(),'mira-nav-'));
  console.log('Retained disposable profile in',dir);
  const server = await preview(), base = server.url, profile = path.join(dir,'profile');
  let context, p;
  const errors = [], checks = [];
  async function boot(seed) {
    context=await chromium.launchPersistentContext(profile,{
      ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'}),
      headless:true,chromiumSandbox:true,serviceWorkers:'block',reducedMotion:'reduce',
      args:['--mute-audio','--disable-background-networking','--disable-webgl'],
      hasTouch:true,isMobile:true,viewport:{width:390,height:844}
    });
    await context.route('**/*',route => {
      const url = route.request().url();
      if (url.startsWith(base) || /^(blob|data):/.test(url)) return route.continue();
      errors.push('Unplanned external request '+new URL(url).origin);
      return route.abort();
    });
    p=context.pages()[0] || await context.newPage();
    p.setDefaultTimeout(15000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{ if(r.status()>=400 && r.request().resourceType()==='script') errors.push('Script failed '+r.url()); });
    if (seed) await p.addInitScript(({origin,legacyKey,legacy,frozenKey,frozen})=>{
      if (location.origin!==origin || window.top!==window || localStorage.getItem('qa-stem-seeded')) return;
      if (localStorage.getItem(legacyKey)!==null) throw new Error('Unexpected nonempty test origin');
      localStorage.setItem('qa-stem-seeded','1');
      localStorage.setItem(legacyKey,legacy);
      localStorage.setItem(frozenKey,frozen);
      localStorage.setItem('mc-mira-intro','1');
      localStorage.setItem('mc-bridge-intro','1');
      localStorage.setItem('mathcosmos-mira-voice','false');
    },{origin:new URL(base).origin,legacyKey,legacy,frozenKey,frozen});
  }
  async function checkSave(exact=false) {
    const result=await p.evaluate(([old,slot])=>[old,slot,'mira-stem-v1'].map(k=>localStorage.getItem(k)),[legacyKey,frozenKey]);
    if (exact) assert.equal(result[0],legacy,'viewing an archive or the map changed a legacy save');
    const save=JSON.parse(result[0]);
    assert.deepEqual(snapshot(save),snapshot(fixture),'XP, stars, payouts, achievements and archived data');
    assert.equal(result[1],frozen,'expedition checkpoint changed');
    const notebook=result[2] && JSON.parse(result[2]);
    assert.equal(Object.keys(notebook?.concepts||{}).length,0,'navigation silently created mastery');
    return save;
  }
  async function shell(from,to) {
    await p.goto(base+from,{waitUntil:'commit'});
    await p.waitForURL(base+'learn.html#'+to,{waitUntil:'domcontentloaded'});
    await p.locator('#content h1').first().waitFor();
    await p.waitForFunction(()=>document.readyState==='complete');
    const styled = await p.evaluate(()=>Array.from(document.styleSheets).some(s=>s.href?.endsWith('/stem/cosmos.css')));
    assert.ok(styled,'STEM stylesheet unavailable');
    const overflow = await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=1,from+' overflows by '+overflow+'px');
    checks.push(to);
  }
  async function menu() {
    await p.locator('.mcs-atlas .mcs-planet').first().waitFor();
    assert.equal(await p.locator('.mcs-atlas .mcs-planet').count(),5);
    await noArchivedLink();
    assert.deepEqual(await p.locator('.mast nav a').evaluateAll(nodes=>nodes.map(n=>n.hash)),['#map','#menu','#notebook']);
    // Legacy progress counts: a returning player never sees the new-visitor prompt.
    assert.equal(await p.locator('.mc-first').count(),0);
    await p.locator('.mast a[href="#menu"]').tap();
    await p.locator('#content .cu-continue.next').waitFor();
    assert.equal(await p.locator('#content .next').count(),1);
    await noArchivedLink();
  }
  async function noArchivedLink() {
    const ids = /(?:[?&]realm=|#planet\/)(?:kitchen|market|pantry|arena|garden|tailor|home|schedule|parks|clocks|metro|kennel)(?:[#&?]|$)|genesis\/index|#trail\/harvest/;
    const links=await p.locator('a[href]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
    assert.deepEqual(links.filter(url=>ids.test(url)),[]);
  }
  try {
    await boot(true);
    await shell('index.html','map');
    await menu();
    const subjects = await p.locator('#content a[href^="#subject/"]').evaluateAll(nodes=>nodes.map(n=>n.hash));
    assert.equal(new Set(subjects).size,15,'all universes in the curriculum menu, including the four without a 5.2 collection');
    assert.equal(await p.locator('#content .next').getAttribute('href'),'voyage.html?realm=chem&mission=v2');
    await p.locator('#cinema').tap();
    await p.locator('.mco-grid [data-film="splitter"]').waitFor();
    const films = await p.locator('.mco-grid [data-film]').evaluateAll(nodes=>nodes.map(n=>n.dataset.film));
    assert.ok(!films.includes('bakery') && films.includes('orbit') && films.length>=31);
    await p.locator('.mco-exit').tap();
    await checkSave(true);
    for (const entry of [
      'voyage.html?realm=kitchen&mission=v1','voyage.html?realm=market&lesson=2',
      'index.html#planet/kitchen','index.html#trail/harvest','genesis/index.html'
    ]) {
      await shell(entry,'history');
      const archive=await p.locator('#content').innerText();
      assert.match(archive,/130 XP/);
      assert.match(archive,/Kitchen Math\s*·\s*2 solved\s*·\s*20 XP/i);
      assert.match(archive,/115 Stardust/i);
      await noArchivedLink();
      await checkSave(true);
    }
    for (const invalid of ['index.html#planet/__proto__','voyage.html?realm=missing&mission=v1']) {
      await shell(invalid,'map');
      await noArchivedLink();
      await checkSave(true);
    }
    // The retired course directory still opens, now as the Curriculum page.
    await shell('learn.html#worlds','menu');
    assert.equal(await p.locator('.cu-universe').count(),11);
    await noArchivedLink();
    await checkSave(true);
    await shell('learn.html#subject/chemistry','subject/chemistry');
    await p.locator('#content a[href="#planet/chem"]').first().waitFor();
    await noArchivedLink();
    await shell('index.html#planet/chem','planet/chem');
    await p.locator('#content a[href="voyage.html?realm=chem&mission=v1"]').first().waitFor();
    await shell('learn.html#list','list');
    const search=p.locator('input[type="search"]');
    await search.fill('kitchen');
    assert.equal(await p.locator('#matches a').count(),0);
    await noArchivedLink();
    await search.fill('ice sample');
    await p.locator('#content a[href="voyage.html?realm=chem&mission=v1"]').first().waitFor();
    await shell('learn.html#notebook','notebook');
    await noArchivedLink();
    await shell('learn.html#review','review');
    await noArchivedLink();
    await checkSave(true);
    const review=p.locator('#content a[href="realm.html?realm=found&review=q01"]');
    await review.first().tap();
    await p.locator('#dialog[open]').waitFor();
    assert.match(await p.locator('#dialog-content').innerText(),/Counting the rivet crates/i);
    await checkSave();
    checks.push('live review drill');
    await p.goto(base+'voyage.html?realm=chem&mission=v999',{waitUntil:'domcontentloaded'});
    await p.locator('#content.map .lessons').waitFor();
    assert.equal(await p.locator('.lessons .stage').count(),18);
    assert.equal(await p.locator('form.mission-panel').count(),0);
    await checkSave();
    checks.push('invalid stage');
    await p.goto(base+'voyage.html?realm=queues&mission=v13&trail=festival',{waitUntil:'commit'});
    await p.locator('form.mission-panel[data-slot="12"]').waitFor();
    assert.equal(new URL(p.url()).searchParams.get('trail'),null,'retired trail must not be reactivated');
    assert.match(await p.locator('#content h1').innerText(),/Open more booths/i);
    await noArchivedLink();
    await checkSave();
    checks.push('active step in an archived trail');
    await p.goto(base+'realm.html?realm=found&mission=q02',{waitUntil:'domcontentloaded'});
    await p.locator('#dialog[open] #mission-title').waitFor();
    assert.equal(await p.locator('#mission-title').innerText(),'Shuttle day at the depot');
    await checkSave();
    checks.push('active pack');
    await p.goto(base+'voyage.html?realm=chem&mission=v2',{waitUntil:'domcontentloaded'});
    await p.locator('form.mission-panel[data-slot="1"]').waitFor();
    assert.match(await p.locator('#content h1').innerText(),/Read the ice sample/i);
    assert.deepEqual((await checkSave()).meta.resume,{realm:'chem',mission:'v2'});
    checks.push('active voyage');
    await context.close();
    await boot(false);
    await shell('index.html','map');
    await menu();
    await checkSave();
    await p.locator('#content a[href="voyage.html?realm=chem&mission=v2"]').first().tap();
    await p.locator('form.mission-panel[data-slot="1"]').waitFor();
    await checkSave();
    assert.deepEqual(errors,[]);
    console.log('PASS Chrome 390×844 • '+checks.length+' destinations • cold resume • 130 XP, 3 stars, 115 Stardust and archived data preserved');
  } catch(e) {
    if (p && !p.isClosed()) {
      console.error('Stopped on',p.url(),'failures',errors.slice(0,4));
      await p.screenshot({path:path.join(dir,'failure.png'),timeout:4000}).catch(()=>{});
    }
    throw e;
  } finally {
    await context?.close();
    await server.close();
  }
})().catch(e=>{ console.error(e.stack?.slice(0,1000)||e.message); process.exitCode=1; });
