/* Compare releases in identical disposable Chrome contexts. Archives are read only.
   git archive v5.2.0 game qa/preview-site.js | tar -x -C /path/to/reference
   Set MIRA_RELEASE and MIRA_FIRST_ATLAS to the two extracted source roots. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const out=fs.mkdtempSync(path.resolve('../evidence','bridge-pair-'));
const sources={released:path.resolve(process.env.MIRA_RELEASE||'../observatory-shot/v5.2.0'),
  first:path.resolve(process.env.MIRA_FIRST_ATLAS||'../review-runs/candidate.bGk9Yh/source'),current:process.cwd()};
const report={files:{},views:[]};
let browser;
async function main(){
 console.log(out);
 for(const f of ['bridge.js','welcome.css','orbit/mira-welcome.mp4','deep-space.js','skyfield.js','galaxies.js','system-map.js','surveyor.js','flight-deck.js']){
  const hashes=Object.values(sources).map(root=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'game',f))).digest('hex'));
  assert.equal(new Set(hashes).size,1,f);report.files[f]=hashes[0];
 }
 browser=await pw.chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true,args:['--disable-background-networking','--mute-audio']});
 report.chrome=browser.version();
 for(const [name,root] of Object.entries(sources)){
  const host=await require(path.join(root,'qa/preview-site.js'))();
  try{
   for(const [key,viewport] of Object.entries({desktop:{width:1424,height:898},phone:{width:390,height:844}})){
    const phone=key==='phone',c=await browser.newContext({serviceWorkers:'block',viewport,deviceScaleFactor:phone?3:1,hasTouch:phone,isMobile:phone,reducedMotion:'no-preference'});
    const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(9000);
    await p.goto(host.url+'index.html');
    const shot=s=>p.screenshot({path:path.join(out,name+'-'+key+'-'+s+'.png')});
    if(name!=='first'){
     await p.waitForSelector('.mcw-orbit canvas');
     await p.evaluate(()=>document.fonts.ready);
     await p.waitForTimeout(360);
     const v=await p.evaluate(()=>{
       const c=document.querySelector('.mcw-orbit canvas'),r=c.getBoundingClientRect();
       return {dpr:devicePixelRatio,quality:localStorage.getItem('mathcosmos-display')||'auto',zoom:visualViewport.scale,
         buffer:[c.width,c.height],css:[Math.round(r.width),Math.round(r.height)],webgl:!!(c.getContext('webgl2')||c.getContext('webgl'))};
     });
     report.views.push({name,key,...v,errors});assert.ok(v.webgl);
     await shot('bridge');await p.locator('.mcw-skip').click();
    }else{
     await p.waitForSelector('.observatories');
     assert.equal(await p.locator('.mcw-orbit').count(),0);report.views.push({name,key,intro:false,errors});
    }
    await p.waitForTimeout(1100);await shot('map');
    assert.deepEqual(errors,[]);
    await c.close();
   }
  }finally{await host.close()}
 }
 console.log(report.views.map(x=>[x.name,x.key,x.buffer||'skipped',x.zoom]));
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>browser?.close());
