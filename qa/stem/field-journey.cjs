/* Synthetic achievements. Use a fresh browser and an ephemeral port. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const preview=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const out=fs.mkdtempSync(path.resolve('../evidence/field-journey-'+engine+'-'));
const report={engine,errors:[],shots:[],completed:[],flows:[]};
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const single=process.env.FIELD_SMOKE==='1';
(async()=>{
 console.log(out);const server=await preview();let ctx;
 try{
   ctx=await pw.launchPersistentContext(path.join(out,'profile'),{
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
     headless:true,serviceWorkers:'block',hasTouch:true,viewport:{width:1380,height:936}
   });
   await ctx.route('**/*',r=>r.request().url().startsWith(server.url)?r.continue():r.abort());
   const p=ctx.pages()[0]||await ctx.newPage();p.setDefaultTimeout(5400);
   p.on('pageerror',e=>{console.error(e.message);report.errors.push(e.message)});
   p.on('response',r=>{if(r.status()>=400)report.errors.push([r.url(),r.status()])});
   const loc=s=>p.locator(s).first(),click=async s=>loc(s).click(),wait=s=>loc(s).waitFor();
   const shot=async(name,fullPage=false)=>{
     await p.evaluate(()=>document.fonts.ready);
     const metrics=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,width:innerWidth,stage:document.querySelector('.fl-stage')?.getBoundingClientRect()?.width}));
     if(metrics.overflow>1)report.errors.push([name,metrics]);
     await p.screenshot({path:path.join(out,name+'.png'),fullPage});report.shots.push({name,...metrics});
   };
   const state=async id=>p.evaluate(id=>{const m=FieldLessons[id],db=FieldRecords.open(localStorage);return db.page(m)},id);
   const choose=async(key,k)=>click('input[name="'+key+'"][value="'+k+'"]');
   const form=async(sel,submit=true)=>{
     const qs=await p.evaluate(()=>{
       const m=FieldLessons[document.querySelector('article.fl[data-field]').dataset.field];
       const s=FieldRecords.open(localStorage).page(m);
       return FieldRecords.task(m,s).questions;
     });
     for(const [i,q] of qs.entries()){
       if(q.options)await choose('q'+i,q.answer);
       else await loc('input[name=q'+i+']').fill(String(q.number));
     }
     if(submit)await click(sel+' [type=submit]');
   };
   const change=async (id,value)=>{
     const control=loc('[data-knob="'+id+'"]');
     if(await control.evaluate(x=>x.type)==='range')await control.evaluate((x,v)=>{x.value=String(v);x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))},value);
     else await control.selectOption({value:String(value)});
   };
   await p.goto(server.url+'learn.html#field');await wait('.fl-library');
   await shot('00-library');
   const ids=await p.evaluate(()=>FieldStudio.active().map(m=>m.id));
   if(process.env.FIELD_COUNT)assert.equal(ids.length,+process.env.FIELD_COUNT);
   await p.evaluate(()=>{localStorage.setItem('vector-guild-save-v2','{"v":2,"realms":{},"tag":"untouched"}');localStorage.setItem('mira-statistics-v1','{"v":1,"revision":4,"events":[]}')});
   const keys=()=>p.evaluate(()=>['vector-guild-save-v2','mira-statistics-v1'].map(k=>localStorage.getItem(k)));
   const original=await keys();
   for(const [index,id] of ids.entries()){
     if(single&&index>1)break;
     if(index===0)await click('[data-study="'+id+'"]');else await click('a.primary[href="#field/'+id+'"]');
     await wait('[data-field="'+id+'"]');
     const stage=()=>loc('.fl-stage');
     if(id==='M19'){
       assert(!await loc('.fl').innerText().then(x=>x.includes('4 mg/L')));
       assert.equal(await p.evaluate(()=>localStorage.getItem('mira-fields-v1')),null);
       await click('.fl-play');await p.waitForFunction(()=>+document.querySelector('.fl-controls input').value>.55);
       await click('.fl-play');await shot('01-opening');
       await click('.fl-next');await click('.fl-next');await p.waitForTimeout(240);await shot('02-cutaway');
     }
     if(index<2){
       await p.setViewportSize({width:320,height:744});
       await shot(id+'-narrow');
       await p.setViewportSize({width:1340,height:900});
     }
     if(!single&&index>=2)await p.setViewportSize(index%2?{width:390,height:844}:{width:1300,height:865});
     await choose('idea',id==='M21'?2:0);await choose('reason',0);
     await click('[data-form=predict] button.primary');
     await wait('[data-act=pin]');
     const trials=await p.evaluate(id=>FieldRecords.trials(FieldLessons[id]),id);
     for(const [i,t] of trials.entries()){
       for(const [c,value] of Object.entries(t.values))await change(c,value);
       if(!i)await click('[data-act=pin]');
       if(id==='M19'&&!i){
         const data=await state(id);await p.reload();await wait('[data-act=pin]');
         assert.deepEqual(await state(id),data);
       }
     }
     if(id==='M21')for(const [c,v] of Object.entries({minA:1,maxA:7,minB:2,maxB:6}))await change(c,v);
     if(id==='M06'){
       for(const i of [2,5,7])await click('[data-sample="'+i+'"]');
       assert.match(await loc('.fl-counter').innerText(),/Count = 3.*All starts matched/);
       await click('.fl-python summary');
       assert.match(await loc('.fl-python pre').innerText(),/if dim and not was_dim:/);
       await change('threshold',1);
       assert.match(await loc('.fl-counter').innerText(),/Count = 0.*Recheck/);
       await change('threshold',0);
     }
     await shot(id+'-experiment',true);
     assert.equal(await loc('[data-act=guide]').isEnabled(),true,id+' trials');
     await click('[data-act=guide]');await form('[data-form=check]');
     await click('[data-act=next]');await wait('[data-form=check]');
     if(id==='M19'){
       assert.ok(await loc('.fl-prior').isVisible());
       await click('[data-act=hint]');await form('[data-form=check]');
       assert.equal((await state(id)).mastered,false);await click('[data-act=next]');
     }
     await form('[data-form=check]');await wait('[data-act=practice]');
     assert.equal((await state(id)).mastered,true);
     assert.ok(await loc('.fl-prior').isVisible(),id+' identify the saved run');
     assert.match(await loc('.fl-prior').innerText(),/saved experiment/i);
     const solved=await p.evaluate(id=>{
       const m=FieldLessons[id],last=FieldRecords.open(localStorage).page(m).checks.at(-1);
       return FieldRecords.task(m,last).scene;
     },id);
     assert.ok((await loc('.fl-case').innerText()).replace(/\s+/g,' ').includes(solved.replace(/\s+/g,' ')),id+' distinct evidence');
     assert.deepEqual(await keys(),original);
     report.completed.push(id);
     if(index<2)await shot(id+'-reward');
     console.log(id,'passed');
   }
   await click('a[href="#field-notes"]');await wait('#field-backup');
   await shot('notes');await p.reload();await wait('#field-backup');
   assert.deepEqual(await keys(),original);
   const got=await p.evaluate(()=>{const db=FieldRecords.open(localStorage);return FieldStudio.stars(db)});
   assert.equal(got,report.completed.length);assert.deepEqual(report.errors,[]);
   console.log('PASS',got,'field studies with reload, old slots unchanged');
 }finally{
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));await ctx?.close();await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
