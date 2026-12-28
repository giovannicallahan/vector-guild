/* Exercise actual controls. Answer references here are for UI coverage only.
   See the independently computed keys in the per-subject checks.
   STEM_JOURNEY_SHARD=1/30 runs part of the catalog. STEM_EVIDENCE moves the output. */
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const serve=require('../preview-site.js'),evidenceDir=path.resolve(process.env.STEM_EVIDENCE||path.join(__dirname,'../../../evidence'));
fs.mkdirSync(evidenceDir,{recursive:true});
const out=fs.mkdtempSync(path.join(evidenceDir,'world-journey-'+engine+'-'));
const report={engine,runs:[],failures:[],proof:out};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const quantile=(values,q)=>values.slice().sort((a,b)=>a-b)[Math.floor((values.length-1)*q)];
(async()=>{
 console.log(out);
 const site=await serve();
 let ctx,p;
 try{
   ctx=await driver.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(),'mira-journey-')),{
     headless:true,hasTouch:true,isMobile:true,viewport:{width:390,height:844},serviceWorkers:'block',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   await ctx.route('**/*',r=>r.request().url().startsWith(site.url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
   p=ctx.pages()[0];p.setDefaultTimeout(5500);
   p.on('pageerror',e=>report.failures.push(e.stack));
   p.on('response',r=>{if(r.status()>=400)report.failures.push([r.status(),r.url()])});
   const page=(s)=>p.locator(s);
   const capture=async(name,fullPage=true)=>{if(report.failures.length||keep(name))await p.screenshot({path:path.join(out,name+'.png'),fullPage})};
   const visit=async(h,sel)=>{
     await p.evaluate(hash=>{location.hash=hash},h);
     await p.waitForURL(u=>u.hash===h);
     await page(sel).first().waitFor();
   };
   // An old bookmark of the course directory opens the Curriculum page.
   await p.goto(site.url+'learn.html#worlds');await page('.cu-planet').first().waitFor();
   assert.equal(new URL(p.url()).hash,'#menu');
   assert.equal(await page('.cu-hero .next[href="#study/U01-P02-C01-T01"]').count(),1);
   const evidence=await p.evaluate(()=>{
     const old=JSON.stringify({v:2,xp:610,realms:{kitchen:{solved:['example'],xp:3}},meta:{owned:{a:true},achievements:['kept']}});
     const field=FieldRecords.open(null,FieldLessons);
     field.act(FieldLessons.M19,{type:'predict',idea:0,reason:0,confidence:1});
     const data={'vector-guild-save-v2':old,'mira-fields-v1':field.export()};
     for(const [k,v] of Object.entries(data))localStorage.setItem(k,v);
     return data;
   });
   await visit('#country/01','#stat-globe');
   await page('main a[href="#city/cases"]').first().click();
   await page('.buildings').first().waitFor();
   evidence['mira-statistics-v1']=await p.evaluate(()=>localStorage.getItem('mira-statistics-v1'));
   assert.ok(evidence['mira-statistics-v1']);
   await p.reload();await page('.buildings').first().waitFor();
   const all=await p.evaluate(()=>CourseCatalog.map(x=>x.id));
   const keep=require('./proof-policy.cjs')(all);
   const shard=process.env.STEM_JOURNEY_SHARD||'1/1';
   assert.match(shard,/^[1-9]\d*\/[1-9]\d*$/);
   const [part,total]=shard.split('/').map(Number);
   assert.ok(part<=total&&total<=all.length);
   const planets=all.filter((_,i)=>i%total===part-1);
   report.shard={part,total,planets,all};
   console.log('Journey partition',shard,planets.length,'of',all.length);
   // Statistics is under way, so Curriculum continues it and drops the first-visit opening.
   await visit('#menu','.cu-continue.next');
   assert.equal(await page('h1').innerText(),'Curriculum');
   assert.equal(await page('.cu-hero').count(),0);
   // The short lesson begun above is offered second until a planet course takes its place.
   assert.deepEqual(await page('.cu-continue').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),['#city/cases','#field/M19']);
   assert.equal(await page('.cu-continue.next').getAttribute('href'),'#city/cases');
   assert.equal(await page('.next').count(),1);
   for(const pid of planets){
     const ids=await p.evaluate(k=>CourseProgress.build().open(k).lessons.map(m=>m.id),pid);
     assert.equal(ids.length,25);
     assert.equal(ids.filter(id=>id.endsWith('-CAP')).length,6);
     // Enter through the star chart, as a learner does.
     await visit('#menu','.cu-planet');
     await page('.cu-planet[data-planet="'+pid+'"]').tap();
     await page('.pc-row[href="#district/'+pid+'-C01"]').waitFor();
     assert.equal(new URL(p.url()).hash,'#world/'+pid);
     await page('.pc-row[href="#district/'+pid+'-C01"]').tap();
     await page('.pc-stop[href="#study/'+pid+'-C01-T01"]').waitFor();
     assert.deepEqual(await page('.pc-crumbs a').evaluateAll(a=>a.slice(0,2).map(x=>x.getAttribute('href'))),['#menu','#world/'+pid]);
     for(const [n,id] of ids.entries()){
       const project=n===24;
       if(project)await p.setViewportSize({width:1170,height:908});
       const at=Date.now();
       await visit('#study/'+id,'[data-field="'+id+'"] .fl-over svg');
       const waitMs=Date.now()-at;
       const run={id,waitMs};report.runs.push(run);
       if(n===0||project){
         await page('.fl-play').tap();
         await p.waitForFunction(()=>Number(document.querySelector('.fl-controls input').value)>.23);
         run.started=await page('.fl-warning').isHidden();assert.ok(run.started);
         if(project){
           await p.waitForFunction(()=>document.querySelector('.fl-shot').readyState>=2);
           await page('.fl-play').tap();await page('.fl-script summary').click();await page('[data-seek="0"]').click();
           await page('.fl-script summary').click();
           await p.waitForFunction(()=>{
             const v=document.querySelector('.fl-shot'),art=document.querySelector('.fl-over');
             return v.style.opacity==='1'&&v.videoWidth>0&&+getComputedStyle(v).zIndex>+getComputedStyle(art).zIndex;
           });
           await p.evaluate(()=>scrollTo(0,0));await capture(pid+'-film');
           await page('.fl-play').click();
           await p.waitForFunction(()=>Number(document.querySelector('.fl-controls input').value)>4.07);
           assert.equal(await page('[data-seek="4"]').getAttribute('aria-current'),'step');
           assert.equal(await page('.fl-shot').evaluate(e=>e.style.opacity),'0');
         }
         await page('.fl-play').tap();
       }
       const observe=await p.evaluate(k=>{
         const m=PlanetLessons[k],$=q=>document.querySelector(q);
         $('input[name=idea]').click();$('input[name=reason]').click();$('[data-form=predict] button').click();
         if(!$('[data-act=guide]'))throw Error(k+' no lab');
         $('[data-act=pin]').click();
         const t=[];
         for(const trial of m.trials)for(const [id,v] of Object.entries(trial.values)){
           const knob=$('[data-knob="'+id+'"]');if(!knob)throw Error(k+' missing '+id);
           if(Number(knob.value)===v)continue;
           const start=performance.now();knob.value=v;
           knob.dispatchEvent(new Event('input',{bubbles:true}));
           if(Number(knob.value)!==v)throw Error('change rejected '+k);
           $('.fl-stage').getBoundingClientRect();
           t.push(performance.now()-start);
         }
         if($('[data-act=guide]').disabled)throw Error(k+' blocked '+$('.fl-response').innerText);
         if(!$('.fl-pin')||!$('.fl-readings'))throw Error(k+' readings');
         if(document.documentElement.scrollWidth>innerWidth+1)throw Error(k+' overflow at lab');
         return t;
       },id);
       run.controls=observe;
       if(project){
         await page('[data-act=clear]').click();await p.evaluate(()=>scrollTo(0,0));await capture(pid+'-lab');
       }
       if(n===0){
         // A started course sits beside Statistics. Only one of them is the next step.
         await visit('#menu','.cu-continue.next');
         assert.deepEqual(await page('.cu-continue').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),['#city/cases','#study/'+id]);
         assert.equal(await page('.next').count(),1);
         await visit('#study/'+id,'[data-act=guide]');
       }
       if(n===2){await p.reload();await page('[data-act=guide]').waitFor()}
       await p.evaluate(({k,project,first})=>{
         const m=PlanetLessons[k],$=q=>document.querySelector(q);
         const act=type=>{
           const e=$('[data-act="'+type+'"]');
           if(!e||e.disabled)throw Error(k+' unavailable '+type);
           e.click();
         };
         const retryQuestions=phase=>{
           // Read the assigned index from this test profile, then solve the
           // matching generated case. The ordinal shown in the UI stays 2.
           const log=JSON.parse(localStorage.getItem('mira-course-v1:'+k.slice(0,7)));
           const event=log.streams[FieldRecords.tag(m)].at(-1);
           if(event.type!=='next')throw Error(k+' no retry');
           const task=m[phase](event.caseIndex??1);
           if(!$('.fl-work').textContent.includes(task.scene))throw Error(k+' mismatched scenario');
           return task.questions;
         };
         const send=(list,wrong=false)=>{
           list.forEach((q,i)=>{
             const name='[name=q'+i+']';
             if(q.options){
               const n=wrong&&i===0?(q.answer+1)%q.options.length:q.answer;
               $(name+'[value="'+n+'"]').click();
             }else $(name).value=String(q.number+(wrong&&i===0?12:0));
           });
           const submit=$('[data-form=check] button.primary');
           if(!submit)throw Error(k+' no form');
           submit.click();
           if(document.documentElement.scrollWidth>innerWidth+1)throw Error(k+' overflow after check');
         };
         act('guide');send([].concat(m.guide));act('next');
         if(first||project){
           act('hint');send(m.transfer(0).questions);
           if($('[data-act=practice]'))throw Error(k+' awarded a hint');
           act('next');send(retryQuestions('transfer'));
         }else send(m.transfer(0).questions);
         if(!$('[data-act=practice]'))throw Error(k+' no discovery '+$('.fl-panel').innerText.slice(0,100));
         if(project){
           act('practice');const q=m.advanced(0).questions;send(q,true);
           if(!$('.pc-rubric')||!$('.pc-rubric').innerText.includes('0 / 3'))throw Error(k+' critique');
           send(q);act('next');send(retryQuestions('advanced'));
           if(!$('.pc-rubric')||!$('.fl-kicker').textContent.includes('Scholar'))throw Error(k+' unearned');
         }
       },{k:id,project,first:n===0});
       if(project){
         await p.evaluate(()=>scrollTo(0,0));await capture(pid+'-defended');
         await p.setViewportSize({width:390,height:844});
         await visit('#world/'+pid,'.pc-rank');
         assert.match(await page('.pc-rank').innerText(),/Scholar/);
         assert.match(await page('.pc-rank').innerText(),/25 \/ 25/);
         await visit('#dossier/'+pid,'#field-backup');
         assert.equal(await page('main a[href^="#study/"]').count(),25);
         const bytes=await p.evaluate(k=>localStorage.getItem('mira-course-v1:'+k),pid);
         run.bytes=bytes.length;
         const d=p.waitForEvent('download');
         await page('#field-backup').click();
         const download=await d,stream=await download.createReadStream(),chunks=[];
         for await(const chunk of stream)chunks.push(chunk);
         assert.equal(download.suggestedFilename(),'Mira-'+pid+'.json');
         assert.equal(Buffer.concat(chunks).toString('utf8'),bytes);
         run.exportVerified=true;
         await page('#field-file').setInputFiles({name:pid+'.json',mimeType:'application/json',buffer:Buffer.from(bytes)});
         await page('#field-msg').getByText('Compatible evidence restored.').waitFor();
         await p.reload();await page('#field-backup').waitFor();
         assert.equal(await page('main a[href^="#study/"]').count(),25);
         console.log('Verified',pid,run.bytes);
       }
     }
   }
   await visit('#review','a[href^="#study/"]');
   assert.equal(await page('main a[href^="#study/"]').count(),25*planets.length);
   // Planets in use are listed openly. The others keep a link in a closed section.
   await visit('#notebook','main a[href="#dossier/'+planets[0]+'"]');
   const dossiers=await page('main a[href^="#dossier/"]').evaluateAll(a=>a.map(x=>[x.hash.slice(9),!!x.closest('details:not([open])')]));
   assert.deepEqual(dossiers.filter(x=>!x[1]).map(x=>x[0]).sort(),planets.slice().sort());
   assert.deepEqual(dossiers.map(x=>x[0]).sort(),all.slice().sort());
   const after=await p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(evidence));
   assert.deepEqual(after,evidence);
   await delay(100);
   assert.deepEqual(report.failures,[]);
   const waits=report.runs.map(x=>x.waitMs),inputs=report.runs.flatMap(x=>x.controls);
   report.measurements={routes:waits.length,routeMedianMs:quantile(waits,.5),routeP95Ms:quantile(waits,.95),
     controlChanges:inputs.length,controlMedianMs:quantile(inputs,.5),controlP95Ms:quantile(inputs,.95)};
   console.log(report.measurements);
 }catch(e){
   report.failure=e.message;
   console.log('Last activity',report.runs.at(-1));
   if(p)await p.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
   throw e;
 }finally{
   fs.writeFileSync(path.join(out,'journey.json'),JSON.stringify(report,null,2));
   await ctx?.close();await site.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
