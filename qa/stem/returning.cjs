/* Who counts as new, what Continue offers, and where Back returns.
   PLAYWRIGHT_PATH=... node qa/stem/returning.cjs */
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),serve=require('../preview-site.js');
(async()=>{
 const site=await serve(),browser=await chromium.launch({channel:'chrome',headless:true});
 const open=async seed=>{
   const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
   await c.addInitScript(s=>{try{if(!sessionStorage.seeded){sessionStorage.seeded=1;for(const [k,v] of Object.entries(s))localStorage.setItem(k,v)}}catch{}},seed);
   const p=await c.newPage();p.setDefaultTimeout(8000);await p.goto(site.url+'learn.html#menu');await p.locator('.cu .next').waitFor();return p;
 };
 try{
   let p=await open({});
   assert.equal(await p.locator('.cu-hero').count(),1);
   // Back returns to the opened planet with its filter.
   const planet=p.locator('a.cu-planet[data-planet="U10-P05"]');
   await planet.scrollIntoViewIfNeeded();await planet.click();await p.locator('.pc-overview').waitFor();
   assert.equal(await p.locator('.mast nav [aria-current]').getAttribute('href'),'#menu');
   await p.goBack();await p.waitForFunction(()=>document.activeElement?.dataset.planet==='U10-P05');
   assert.ok(await p.evaluate(()=>scrollY)>800);
   const short=await p.evaluate(()=>{const db=FieldRecords.open(null,FieldLessons);db.act(FieldLessons.M16,{type:'predict',idea:0,reason:0,confidence:1});return db.export()});
   await p.context().close();
   p=await open({'mira-fields-v1':short});
   assert.equal(await p.locator('.cu-continue.next').getAttribute('href'),'#field/M16');await p.context().close();
   // An unreadable notebook is protected, and its owner is not a newcomer.
   for(const seed of [{'mira-course-v1:U01-P02':'{broken'},{'mira-statistics-v1':'{broken'},{'mira-fields-v1':'{broken'}]){
     p=await open(seed);
     assert.equal(await p.locator('.cu-hero').count(),0,Object.keys(seed)[0]);
     for(const [k,v] of Object.entries(seed))assert.equal(await p.evaluate(k=>localStorage.getItem(k),k),v);
     await p.goto(site.url+'learn.html?arrive=1#map');await p.locator('.mcs-atlas .mcs-planet').first().waitFor();
     assert.equal(await p.locator('.mc-first,dialog.mc-welcome').count(),0);await p.context().close();
   }
   // Asking for a setting keeps keyboard focus on the button.
   p=await open({});await p.goto(site.url+'learn.html#study/U01-P02-C01-T01');
   await p.locator('input[name=idea]').first().check();await p.locator('input[name=reason]').first().check();await p.locator('[data-form=predict] button').click();
   const help=p.locator('[data-act=suggest]');await help.focus();await p.keyboard.press('Enter');
   assert.equal(await help.getAttribute('aria-disabled'),'true');
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'suggest');
   assert.match(await p.locator('.fl-instruction').innerText(),/Try this: /);
   console.log('PASS returning learners, Continue, Back and suggested settings');
 }finally{await browser.close();await site.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
