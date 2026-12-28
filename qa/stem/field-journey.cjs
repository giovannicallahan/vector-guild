/* Synthetic achievements. Use a fresh browser and an ephemeral port.
   Also guards the lesson flow: suggestions, prediction outcome and feedback.
   Screenshots go to STEM_EVIDENCE, or to an existing sibling evidence folder. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const preview=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const out=fs.mkdtempSync(path.resolve(process.env.STEM_EVIDENCE||'../evidence','field-journey-'+engine+'-'));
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
   const visible=async s=>(await loc(s).innerText()).replace(/\s+/g,' ');
   // Document position, so a scroll cannot hide or fake a layout shift.
   const applyAt=()=>loc('[data-act=guide]').evaluate(el=>{const r=el.getBoundingClientRect();return [r.left+scrollX,r.top+scrollY,r.width,r.height]});
   // The learner sees an open goal. Only a request shows the exact setting.
   const suggestion=async(id,labels)=>{
     const now=await visible('.fl');
     for(const label of labels)assert.ok(!now.includes(label),id+' shows a setting before it is requested: '+label);
     assert.ok(!now.includes('Try this:'),id);
     assert.equal(await loc('[data-act=suggest]').isEnabled(),true);
     const before=await applyAt();await click('[data-act=suggest]');
     const response=await visible('.fl-response');
     const shown=labels.filter(label=>response.includes('Try this: '+label));
     assert.equal(shown.length,1,id+' suggests exactly one setting');
     (await applyAt()).forEach((v,i)=>assert.ok(Math.abs(v-before[i])<1,id+' Apply moved: '+before));
     assert.equal(await loc('[data-act=suggest]').isEnabled(),false);
   };
   const outcome=async(id,q,idea)=>{
     await wait('.fl-outcome');
     const text=await visible('.fl-outcome'),name=i=>q.options[i].replace(/\.$/,'').replace(/\s+/g,' ');
     assert.ok(text.includes('You predicted “'+name(idea)+'.”'),id+' outcome: '+text);
     assert.ok(text.includes(idea===q.answer?'Your prediction held up':'The evidence changed the answer'),id+' outcome: '+text);
     if(idea!==q.answer)assert.ok(text.includes('supports “'+name(q.answer)+'.”'),id+' outcome: '+text);
   };
   // Two wrong answers to question k. The rest stay right. Notes must differ,
   // while the two stored attempts differ only in the submitted answer.
   const twoWrong=async(id,k,right,wrong,read)=>{
     const seen=[],start=(await read()).checks.length;
     for(const value of wrong){
       const answers=right.map((v,i)=>i===k?value:v);
       for(const [i,v] of answers.entries()){
         if(typeof v==='number')await choose('q'+i,v);else await loc('input[name=q'+i+']').fill(v);
       }
       await click('[data-form=check] [type=submit]');await wait('#fl-help-q'+k+'.fl-clue strong');
       seen.push(await loc('#fl-help-q'+k+' strong').innerText());
       const s=await read(),{at,...record}=s.checks.at(-1);
       assert.equal(s.checks.length,start+seen.length);assert.ok(Number.isSafeInteger(at));
       assert.deepEqual(record,{phase:'guide',round:0,assisted:true,answers,results:right.map((_,i)=>i!==k),passed:false},id);
       assert.equal(s.phase,'guide');assert.equal(s.passed,false);assert.equal(s.mastered,false);
     }
     assert.ok(seen.every(Boolean));assert.notEqual(seen[0],seen[1],id+' feedback is specific');
     const stored=await p.evaluate(()=>Object.values(localStorage).join('\n'));
     for(const note of seen)assert.ok(!stored.includes(note),id+' feedback stays out of the journal');
     report.flows.push({id,seen});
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
     const idea=id==='M21'?2:0;
     await choose('idea',idea);await choose('reason',0);
     await click('[data-form=predict] button.primary');
     await wait('[data-act=pin]');
     const trials=await p.evaluate(id=>FieldRecords.trials(FieldLessons[id]),id);
     const lesson=await p.evaluate(id=>{const m=FieldLessons[id];return {prediction:{options:m.prediction.options,answer:m.prediction.answer},guide:[].concat(m.guide).map(q=>q.options?q.answer:String(q.number))}},id);
     if(trials.length){
       if(id==='M19')await p.setViewportSize({width:320,height:744});
       await suggestion(id,trials.map(t=>t.label));
       if(id==='M19')await p.setViewportSize({width:1340,height:900});
     }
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
     await click('[data-act=guide]');await outcome(id,lesson.prediction,idea);
     if(id==='M19')await twoWrong(id,0,lesson.guide,['-'+lesson.guide[0],lesson.guide[0]+'0'],()=>state(id));
     await form('[data-form=check]');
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
   assert.equal(got,report.completed.length);
   // The front-door planet lesson: every wrong choice carries its own note.
   const first='U01-P02-C01-T01';
   await p.goto(server.url+'learn.html#study/'+first);await wait('[data-field="'+first+'"] [data-form=predict]');
   const course=await p.evaluate(id=>{
     const m=CourseProgress.build().sites.get(id).m,qs=[].concat(m.guide);
     return {labels:FieldRecords.trials(m).map(t=>t.label),trials:FieldRecords.trials(m).map(t=>t.values),
       prediction:{options:m.prediction.options,answer:m.prediction.answer},
       guide:qs.map(q=>q.options?q.answer:String(q.number)),options:qs.map(q=>q.options?.length||0)};
   },first);
   const read=()=>p.evaluate(id=>CourseProgress.build().open(id.slice(0,7),localStorage).page(id),first);
   const guess=(course.prediction.answer+1)%course.prediction.options.length;
   await choose('idea',guess);await choose('reason',0);await click('[data-form=predict] button.primary');
   await wait('[data-act=pin]');await suggestion(first,course.labels);
   for(const t of course.trials)for(const [c,v] of Object.entries(t))await change(c,v);
   await click('[data-act=guide]');await outcome(first,course.prediction,guess);
   const k=course.options.findIndex(n=>n>2);assert.notEqual(k,-1);
   await twoWrong(first,k,course.guide,[0,1,2].filter(v=>v!==course.guide[k]),read);
   assert.deepEqual(await keys(),original);assert.deepEqual(report.errors,[]);
   console.log('PASS',got,'field studies with reload, old slots unchanged');
 }finally{
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));await ctx?.close();await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
