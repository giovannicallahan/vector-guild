/* Drop the notebook at startup. No network outside the loopback host. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/notebook-retry-'+engine+'-'));
(async()=>{
 const site=await serve(0);let b;
 try{
   console.log(out);
   b=await driver.launch({headless:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{})});
   const page=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:320,height:690},serviceWorkers:'block'});
   const errors=[];let dropped=0,hits=0,dropStats=false,stats=0,lab=0;
   await page.route('**/*',r=>{
     const url=r.request().url();
     if(!url.startsWith(site.url)&&!/^(data|blob):/.test(url))return r.abort();
     if(url.endsWith('/genesis/experiments/field-laboratory.js')&&dropStats&&++lab===1)return r.abort('failed');
     if(url.endsWith('/stem/statistics/ui.js')&&dropStats&&++stats===1)return r.abort('failed');
     if(url.endsWith('/stem/notebook.js')&&++hits<=dropped)return r.abort('failed');
     return r.continue();
   });
   page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
   const target=site.url+'learn.html#study/U04-P06-C01-T01';
   const play=page.locator('[data-field="U04-P06-C01-T01"] .fl-play');
   await page.goto(target);await play.waitFor();assert.equal(hits,1);
   await page.evaluate(()=>{
     const m=FieldLessons.M19,b=FieldRecords.open(null,FieldLessons);
     b.act(m,{type:'predict',idea:0,reason:0,confidence:1});
     localStorage.setItem('mira-fields-v1',b.export());
     localStorage.setItem('vector-guild-save-v2',JSON.stringify({v:2,xp:3,meta:{achievements:['kept']}}));
   });
   const read=()=>page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])));
   const before=await read();
   hits=0;dropped=1;
   await page.reload();await play.waitFor();assert.equal(hits,2);assert.deepEqual(await read(),before);
   hits=0;stats=0;dropStats=true;
   await page.reload();await play.waitFor();
   assert.equal(hits,2);assert.equal(stats,2);assert.equal(lab,2);
   assert.ok(await page.evaluate(()=>!!StatisticsPlanet.db&&typeof GenesisLaboratory.mount==='function'));
   assert.deepEqual(await read(),before);
   hits=0;dropped=99;dropStats=false;
   await page.reload();await page.getByRole('alert').filter({hasText:'progress is unchanged'}).waitFor();
   // WebKit may repeat a failed speculative request. Count actual script
   // insertions separately from browser transport attempts.
   const scripts=await page.locator('script[src="stem/notebook.js"]').count();
   assert.equal(scripts,2);assert.ok(hits===2||engine==='webkit'&&hits===3);
   console.log('Persistent miss',{hits,scripts});assert.deepEqual(await read(),before);
   await page.screenshot({path:path.join(out,'recover-320.png')});
   hits=0;dropped=0;await page.getByRole('button',{name:'Try again'}).tap();
   await play.waitFor();assert.equal(hits,1);assert.equal(page.url(),target);
   assert.deepEqual(await read(),before);assert.deepEqual(errors,[]);
   console.log('PASS transient and persistent misses, manual retry, deep link, unchanged journals');
 }finally{await b?.close();await site.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
