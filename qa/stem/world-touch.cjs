/* Changing a trial prompt must never move the workshop action under a thumb. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/world-touch-'+engine+'-'));
(async()=>{
 const site=await serve(0);let browser;
 try{
   console.log(out);
   browser=await driver.launch({headless:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{} )});
   const issues=[];
   for(const [width,height] of [[360,730],[320,620],[390,746],[650,309]]){
     const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height},serviceWorkers:'block'});
     await p.route('**/*',r=>r.request().url().startsWith(site.url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
     p.on('pageerror',e=>issues.push(String(e)));
     const q=s=>p.locator(s),tap=s=>q(s).tap({timeout:4000});
     const plus='[data-step=sites][data-inc="1"]',action='[data-act=guide]';
     await p.goto(site.url+'learn.html#study/U03-P02-C01-T01');
     for(const kind of ['idea','reason'])await q('input[name='+kind+']').first().check();
     await tap('[data-form=predict] button');
     await q(plus).waitFor({timeout:3600});
     await p.evaluate(async()=>{await document.fonts.ready;scrollTo(0,document.documentElement.scrollHeight)});
     const rows=[];
     for(let i=0;i<4;i++){
       if(i===2)await q('select[data-knob=order]').selectOption('1');
       else if(i)await tap(plus);
       assert.ok((await q('.fl-response').innerText()).includes(i+' of 3'));
       assert.equal(await q(action).isEnabled(),i===3);
       const dims=await p.evaluate(()=>Object.fromEntries(['[data-act=guide]','[data-step=sites][data-inc="1"]','.fl-response'].map(sel=>{
         const r=document.querySelector(sel).getBoundingClientRect();
         return [sel,{screen:r.top,doc:r.top+scrollY,h:r.height}];
       })));
       rows.push(dims);
       if(width===360)await p.screenshot({path:path.join(out,'step-'+i+'.png')});
     }
     const delta=(key,field)=>{const nums=rows.map(s=>s[key][field]);return Math.max(...nums)-Math.min(...nums)};
     const change=[delta(action,'doc'),delta('.fl-response','h')];
     if(height>=600)change.push(delta(action,'screen'),delta(plus,'screen'));
     console.log(width,'px, displacement',change);
     if(change.some(x=>x>1))issues.push({width,change});
     if(height>=600){
       const {x,y,width:w,height:h}=await q(action).boundingBox();
       await p.touchscreen.tap(x+w/2,rows[0][action].screen+h/2);
     }else await tap(action);
     await q('.fl-work input[inputmode=decimal]').waitFor({timeout:2000}).catch(()=>issues.push(width+' missed Apply'));
     await p.close();
   }
   assert.deepEqual(issues,[]);
   console.log('PASS stable controls and Apply activation');
 }finally{await browser?.close();await site.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
