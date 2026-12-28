/* Read a complete course diagram at phone width, without altering a journal.
   Use actual course routes and rotate the viewport with the modal open. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/world-enlarge-'+engine+'-'));
(async()=>{
 const host=await serve(0);let browser,p;
 try{
   console.log(out);
   browser=await driver.launch({headless:true,
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:660},serviceWorkers:'block'});
   const fail=[],q=s=>p.locator(s),tap=s=>q(s).tap({timeout:3200});
   const book=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k.includes('course-v1'))));
   await p.route('**/*',r=>r.request().url().startsWith(host.url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
   p.on('pageerror',err=>fail.push(err.message));p.setDefaultTimeout(5100);
   const capture=name=>p.screenshot({path:path.join(out,name+'.png')});
   const view=async()=>{
     await q('.fl-viewer[open] .fl-window svg').waitFor();
     const state=await p.evaluate(()=>{
       const pane=document.querySelector('.fl-window'),dlg=pane.closest('dialog');
       const ids=[...document.querySelectorAll('.fl-stage svg [id],.fl-window svg [id]')].map(e=>e.id);
       const reachable=[...dlg.querySelectorAll('button')].every(el=>{
         const r=el.getBoundingClientRect();
         return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.height>=43&&r.width>=43;
       });
       return {clash:new Set(ids).size!==ids.length,reachable,scroll:pane.scrollWidth-pane.clientWidth,
        hidden:dlg.scrollWidth-dlg.clientWidth,content:pane.querySelector('svg').innerHTML.length};
     });
     assert.ok(!state.clash&&state.reachable&&state.content>50&&state.hidden<2,JSON.stringify(state));
     return state;
   };
   async function primary(id){
     if(id!=='U04-P01')return;
     const edges=await q('.fl-window [data-inspect="primary"]').evaluate(el=>{
       const b=el.closest('.fl-window').getBoundingClientRect();
       const title=[...el.ownerSVGElement.querySelectorAll('text')].find(x=>/Atlas cell/.test(x.textContent));
       return [el,title].flatMap(item=>{
         const a=item.getBoundingClientRect();
         return [a.left-b.left,b.right-a.right,a.top-b.top,b.bottom-a.bottom];
       });
     });
     assert.ok(edges.every(n=>n>=1),'Cell or scale bar cropped on opening '+JSON.stringify(edges));
   }
   const close=async()=>{
     await p.waitForFunction(()=>document.activeElement.matches('.fl-expand')&&!document.querySelector('.fl-window svg'));
     assert.equal(await q('dialog[open]').count(),0);
   };
   for(const id of ['U01-P02','U02-P06','U03-P01','U03-P02','U04-P01']){
     await p.goto(host.url+'learn.html#study/'+id+'-C01-T01');
     await q('[data-field="'+id+'-C01-T01"] .fl-over svg').waitFor();
     const before=await book();
     await tap('.fl-play');await p.waitForFunction(()=>+document.querySelector('.fl-controls input').value>.28);
     await tap('.fl-expand');
     let a=await view();assert.ok(a.scroll>310);
     assert.match(await q('.fl-play').innerText(),/Resume/);
     const time=await q('.fl-controls input').inputValue();
     await capture(id+'-detail');await primary(id);
     await tap('.fl-fit');assert.ok((await view()).scroll<=1);
     await tap('.fl-grow');assert.ok((await view()).scroll>=120);
     await tap('.fl-shrink');await tap('.fl-grow');
     const pan=await q('.fl-window').evaluate(el=>{el.scrollLeft=55;return el.scrollLeft});
     assert.ok(pan>30);
     await p.setViewportSize({width:660,height:320});
     await p.waitForFunction(()=>innerWidth>=650);
     await tap('.fl-fit');assert.ok((await view()).scroll<2);await capture(id+'-landscape');
     await p.keyboard.press('Escape');await close();
     assert.equal(await q('.fl-controls input').inputValue(),time);
     assert.equal(await book(),before);
     await p.setViewportSize({width:320,height:660});
     for(const kind of ['idea','reason'])await q('input[name='+kind+']').first().check();
     await tap('[data-form=predict] button');await q('.fl-movie.is-lab').waitFor();
     const snap=await book();assert.notEqual(snap,before);
     const drawing=await q('.fl-over svg').evaluate(el=>el.outerHTML);
     await tap('.fl-expand');assert.ok((await view()).scroll>310);await capture(id+'-workbench');await primary(id);
     await tap('.fl-exit');await close();
     assert.equal(await q('.fl-over svg').evaluate(el=>el.outerHTML),drawing);
     assert.equal(await book(),snap);assert.deepEqual(fail,[]);
     console.log('PASS',id,'play, inspect, pan, fit, rotate, return, unchanged lab');
   }
   await tap('.fl-expand');await view();
   await p.evaluate(()=>{location.hash='#worlds'});
   await q('.cu-find input').waitFor();assert.equal(new URL(p.url()).hash,'#menu');assert.equal(await q('dialog[open]').count(),0);assert.deepEqual(fail,[]);
 }catch(e){if(p)await p.screenshot({path:path.join(out,'error.png')}).catch(()=>{});throw e}
 finally{await browser?.close();await host.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
