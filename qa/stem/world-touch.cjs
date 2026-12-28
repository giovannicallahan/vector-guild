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
     const edit=q('.fl-number input').first(),toggle=q('[data-sign]').first();
     const draft=await p.evaluate(()=>JSON.stringify(localStorage));
     const size=await toggle.boundingBox();
     assert.ok(size.width>=44&&size.height>=44);
     assert.equal(await q('input[inputmode=decimal]').count(),await q('[data-sign]').count());
     for(const [value,expected] of [['','-'],['-',''],['+45','-45'],['−9','9'],['1e-3','-1e-3'],['-2.5','2.5'],['7'.repeat(32),'7'.repeat(32)],['4.5','-4.5']]){
       await edit.fill(value);await toggle.tap({timeout:3000});
       assert.equal(await edit.inputValue(),expected);
       assert.ok(await edit.evaluate(e=>document.activeElement===e&&e.selectionStart===e.value.length));
       assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),draft);
     }
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     await toggle.focus();await p.keyboard.press('Enter');assert.equal(await edit.inputValue(),'4.5');
     if(width===320){
       await p.goto(site.url+'learn.html#study/U01-P07-C01-T01');
       for(const kind of ['idea','reason'])await q('input[name='+kind+']').first().check();
       await tap('[data-form=predict] button');
       for(let k=0;k<2;k++)await tap('[data-step=shift][data-inc="1"]');
       await q('[data-knob=rise]').selectOption('1');
       await tap(action);await edit.fill('2');await toggle.tap();
       assert.match(await q('legend').first().innerText(),/north displacement/);
       assert.equal(await edit.inputValue(),'-2');
       await p.screenshot({path:path.join(out,'sign-320.png')});
       await tap('[data-form=check] button.primary');
       await q('[data-act=next]').waitFor({timeout:3200});
       assert.match(await q('.fl-work').innerText(),/First application complete[\s\S]+−2/i);
       await p.reload();await q('[data-act=next]').waitFor({timeout:3200});
       assert.match(await q('.fl-work').innerText(),/First application complete[\s\S]+−2/i);
     }
     await p.close();
   }
   assert.deepEqual(issues,[]);
   console.log('PASS stable controls, Apply activation and numeric sign entry');
 }finally{await browser?.close();await site.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
