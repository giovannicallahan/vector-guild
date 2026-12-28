/* Install a7030cb14, upgrade, close both the origin and browser, then open
   the same disposable profile offline. No worker cache or profile edits.
   STEM_ENGINE=chromium|webkit PLAYWRIGHT_PATH=… node qa/stem/field-upgrade.cjs
   STEM_SWARM_PATH can point to another unmodified copy of that QA snapshot,
   such as git archive a7030cb14 game qa/preview-site.js in a new folder.
   STEM_EVIDENCE_PATH is an existing folder for results (../evidence). */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const crypto=require('node:crypto'),assert=require('node:assert/strict');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const root=path.resolve(__dirname,'../..');
// Set STEM_FIELD_BASE to the unmodified c76225a4b game and preview-site.js
// for the later upgrade from Field Studies to the Mathematics courses.
const mathUpgrade=!!process.env.STEM_FIELD_BASE;
const older=path.resolve(root,process.env.STEM_FIELD_BASE||process.env.STEM_SWARM_PATH||'../review-runs/statistics-swarm.vghDLz/source');
const {lessons}=require('./field-voice-manifest.json');
const media=[...Object.values(lessons).map(a=>a.src),'films/field/pond.mp4','films/field/orchard.mp4'];
const out=fs.mkdtempSync(path.resolve(root,process.env.STEM_EVIDENCE_PATH||'../evidence','field-upgrade-'+engine+'-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-fields-'));
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const bytes=(site,file)=>fs.readFileSync(path.join(site,'game',file));
const hash=(site,file)=>sha(bytes(site,file));
const manifest=site=>{
 const text=String(bytes(site,'sw.js'));
 const version=text.match(/var VERSION='([\w-]+)'/)[1];
 const files=JSON.parse(text.match(/var FILES=(.+);/)[1]),hashes=JSON.parse(text.match(/var HASHES=(.+);/)[1]);
 return {version,files,hashes:Object.fromEntries(files.map((f,i)=>[f,hashes[i]])),name:'mathcosmos-'+version};
};
const old=manifest(older),next=manifest(root);
// Optional: supply the reviewed worker digest to exercise a course-to-course
// upgrade. The earlier baseline is still tested independently.
const courseBase=process.env.STEM_COURSE_BASE_SHA;
const priorBooks={};
const worldMedia=next.files.filter(x=>/^films\/worlds\/.*\.(mp4|m4a)$/.test(x));
const result={engine,profile,from:old.version,to:next.version,errors:[],external:[]};
const oldServe=require(path.join(older,'qa/preview-site.js')),serve=require('../preview-site.js');
const sleep=n=>new Promise(r=>setTimeout(r,n));
async function eventually(p,fn,value,timeout=30000){
 const end=Date.now()+timeout;
 do{if(await p.evaluate(fn,value))return;await sleep(85)}while(Date.now()<end);
 throw Error('Timeout '+phase);
}
let ctx,server,base,phase='boot',started,requests=[];
const watch=req=>{requests.push([req.url.slice(1).split('?')[0],req.headers.range||'']);return false};
const clock=()=>performance.now();
const took=()=>Math.round(clock()-started);
const saveHashes=p=>p.evaluate(()=>['vector-guild-save-v2','mira-statistics-v1','mira-stem-v1','mathcosmos-mira-voice'].map(k=>localStorage.getItem(k)))
 .then(data=>data.map(v=>v==null?null:sha(v)));
const cache=async(p,current)=>{
 const stats=await p.evaluate(async name=>{
   const keys=await caches.keys();
   const reg=await navigator.serviceWorker.getRegistration();
   if(!keys.includes(name))return {keys};
   const bucket=await caches.open(name),response=await bucket.match('precache-complete');
   const marker=response?await response.json():{};
   return {keys,count:(await bucket.keys()).length,version:marker.version,hashes:marker.hashes,controller:!!navigator.serviceWorker.controller,
     active:reg.active?.state,waiting:reg.waiting?.state};
 },current.name);
 assert.equal(stats.version,current.version);assert.equal(stats.count,current.files.length+1);
 assert.deepEqual(stats.hashes,current.hashes);
 const {hashes,...summary}=stats;
 return summary;
};
async function launch(offline){
 ctx=await driver.launchPersistentContext(profile,{
   headless:true,offline,viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference',serviceWorkers:'allow',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking','--disable-component-update']}:{}),
 });
 await ctx.addInitScript(()=>{
   const play=HTMLMediaElement.prototype.play;
   window.lastFieldNarrator=null;
   HTMLMediaElement.prototype.play=function(){
     this.volume=0;
     if(this.tagName==='AUDIO'&&/films\/field\/M\d+.m4a/.test(this.src))window.lastFieldNarrator=this;
     return play.call(this);
   };
 });
 await ctx.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(['blob:','data:'].includes(u.protocol)||u.origin===new URL(base).origin)return r.continue();
   result.external.push(u.origin);return r.abort();
 });
 const listen=page=>{
   page.setDefaultTimeout(10000);
   page.on('requestfailed',req=>{
     if(req.resourceType()==='script')console.log('Script request failed',phase,new URL(req.url()).pathname,req.failure()?.errorText);
   });
   page.on('pageerror',e=>result.errors.push([phase,page.url(),e.message,e.stack?.slice(0,290)]));
 };
 ctx.on('page',listen);const p=ctx.pages()[0];listen(p);return p;
}
async function oldInstall(){
 phase='original installation';
 if(courseBase){
   assert.ok(mathUpgrade&&/^[a-f0-9]{64}$/.test(courseBase));
   assert.equal(hash(older,'sw.js'),courseBase);
   const prior=old.files.filter(x=>/^films\/worlds\/.*\.(mp4|m4a)$/.test(x));
   assert.ok(prior.length>=78);
   for(const f of prior){
     assert.ok(worldMedia.includes(f),f);
     assert.equal(hash(root,f),hash(older,f),f);
   }
 }else if(mathUpgrade){
   assert.equal(hash(older,'sw.js'),'c9bc39be842bdfbbd276d284d5a449e1ba5508738337eaa4ea9d687498a25d63');
   assert.equal(old.version,'b85fde77fdef');
   assert.ok(worldMedia.length>=78);
   for(const f of worldMedia){
     assert.equal(old.hashes[f],undefined);
     assert.equal(next.hashes[f],hash(root,f).slice(0,12));
   }
 }else{
   assert.equal(hash(older,'sw.js'),'85e44258217360826b16ed4dcda10ceb5f360c2a699b11640aee238a64eace21');
   assert.equal(old.version,'77cf3adaa144');
 }
 assert.equal(media.length,23);
 for(const src of media){
   assert.equal(next.hashes[src],hash(root,src).slice(0,12));
   assert.equal(old.hashes[src],mathUpgrade?next.hashes[src]:undefined);
 }
 server=await oldServe(0,watch);base=server.url;
 const p=await launch(false);
 started=clock();
 await p.goto(base+'learn.html#city/cases');
 if(!await p.evaluate(()=>'serviceWorker' in navigator))throw Error('Service workers unavailable in this engine');
 await p.locator('[data-s=predict][data-value=unsure]').tap();await p.locator('[data-s=pin]').tap();
 await p.locator('.pinned').waitFor();
 await p.evaluate(()=>{
   localStorage.setItem('vector-guild-save-v2',JSON.stringify({v:2,intro:true,seed:991,realms:{kitchen:{solved:['v1'],xp:13},found:{solved:['q01'],xp:18}}}));
   localStorage.setItem('mathcosmos-mira-voice','true');
 });
 result.records=await saveHashes(p);
 assert.ok(result.records[0]&&result.records[1]);
 result.pin=await p.locator('.pinned table').innerText();
 await eventually(p,async()=>!!(await caches.match('precache-complete')),null,140000);
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 result.installMs=took();result.old=await cache(p,old);
 console.log('Old installed',result.old,result.installMs,'ms');
 if(!result.old.controller){await p.reload();await p.locator('.pinned').waitFor()}
 assert.ok(await p.evaluate(()=>!!navigator.serviceWorker.controller));
 if(courseBase){
   phase='grade synthetic journals in the previous course build';
   Object.assign(priorBooks,await p.evaluate(()=>{
     const roster=CourseProgress.build(),prior={};
     for(const [i,p] of CourseCatalog.entries()){
       const c=roster.open(p.id,localStorage);
       const finish=(m,defend=false)=>{
         const act=(type,fields={})=>{if(!c.db.act(m,{type,...fields}))throw Error(m.id+' '+type)};
         const answer=()=>{
           const qs=FieldRecords.task(m,c.page(m.id)).questions;
           act('check',{answers:qs.map(q=>q.options?q.answer:String(q.number))});
         };
         act('predict',{idea:0,reason:0,confidence:1});
         for(const t of m.trials)for(const [id,value] of Object.entries(t.values)){
           if(c.page(m.id).values[id]!==value)act('set',{id,value});
         }
         act('guide');answer();act('next');answer();
         if(defend){act('practice');answer()}
         if(!c.page(m.id).mastered)throw Error('No mastery '+m.id);
       };
       if(i===0)for(const m of c.lessons)finish(m,m.id===c.project);
       else finish(c.lessons[2]);
       const n=i===0?25:1;
       if(c.stars()!==n)throw Error(p.name+' missing stars');
       prior[p.id]={stars:n,rank:c.rank(),raw:localStorage.getItem(CourseProgress.key(p.id))};
     }
     return prior;
   }));
 }
 await server.close();
 server=await serve(Number(new URL(base).port),watch);assert.equal(base,server.url);requests=[];
 return p;
}
async function installNew(p){
 phase='new worker waiting';
 assert.notEqual(old.version,next.version,'Regenerate the updated precache before running the full upgrade');
 started=clock();
 await p.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update()});
 await eventually(p,async name=>{
   const registration=await navigator.serviceWorker.getRegistration();
   return registration?.waiting?.state==='installed'&&await caches.has(name)&&!!(await (await caches.open(name)).match('precache-complete'));
 },next.name);
 result.upgradeMs=took();
 result.waiting=await cache(p,next);
 assert.ok(result.waiting.keys.includes(old.name));
 const fetched=requests.filter(([file])=>next.hashes[file]).map(([file])=>file);
 const changed=next.files.filter(f=>old.hashes[f]!==next.hashes[f]);
 const reused=next.files.filter(f=>old.hashes[f]===next.hashes[f]);
 const bytesOf=files=>files.reduce((sum,f)=>sum+fs.statSync(path.join(root,'game',f)).size,0);
 result.transfer={newFiles:next.files.length,downloaded:fetched.length,changed:changed.length,reused:reused.length,
   changedBytes:bytesOf(changed),reusedBytes:bytesOf(reused),redundant:fetched.filter(f=>reused.includes(f)),
   omitted:changed.filter(f=>!fetched.includes(f))};
 console.log('Transfer',result.transfer,result.upgradeMs,'ms');
 assert.deepEqual(result.transfer.redundant,[]);assert.deepEqual(result.transfer.omitted,[]);
 assert.deepEqual(await saveHashes(p),result.records);
}
async function run(){
 console.log(engine,out);
 try{
   const p=await oldInstall();
   await installNew(p);
   await upgraded(p);
   await checkMedia();
   await checkWorkshop();
   if(mathUpgrade)await checkCourses();
   assert.deepEqual(result.errors,[]);assert.deepEqual(result.external,[]);
 }finally{
   result.lastPhase=phase;result.lastRequests=requests.slice(-8);
   fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2)+'\n');
   await ctx?.close();await server?.close();
 }
}
run().catch(e=>{console.error('Stopped at',phase,e.stack);process.exitCode=1});
async function upgraded(p){
 phase='activate after last earlier client exits';
 await p.goto('about:blank');
 await sleep(850);
 await p.goto(base+'learn.html#map');
 await eventually(p,async name=>{
   const keys=await caches.keys(),registration=await navigator.serviceWorker.getRegistration();
   return keys.length===1&&keys[0]===name&&registration.active?.state==='activated'&&!!navigator.serviceWorker.controller;
 },next.name);
 result.new=await cache(p,next);
 assert.deepEqual(await saveHashes(p),result.records);
 await p.locator('.mcs-atlas .mcs-planet').first().waitFor();
 await p.locator('.mast a[href="#menu"]').tap();
 assert.equal(await p.locator('main .next').getAttribute('href'),'#city/cases');
 console.log('Activated',result.new);
 await ctx.close();ctx=null;
 await server.close();server=null;
 phase='offline warm launch';
 started=clock();
 const q=await launch(true);
 const shot=name=>q.screenshot({path:path.join(out,name+'.png')});
 const tap=sel=>q.locator(sel).first().tap();
 const saved=async()=>assert.deepEqual(await saveHashes(q),result.records);
 const warm=await q.goto(base+'learn.html?arrive=1#map',{waitUntil:'domcontentloaded'});
 await q.locator('.mcs-atlas .mcs-planet').first().waitFor();
 result.relaunchMs=took();
 result.workerResponse=warm.fromServiceWorker();
 result.offline=await cache(q,next);
 assert.equal(result.offline.controller,true);
 assert.equal(await q.evaluate(()=>navigator.onLine),false);
 await saved();
 assert.equal(await q.locator('dialog.mc-welcome[open]').count(),0,'Resume should avoid automatically replaying welcome');
 await shot('resumed-map');await tap('.mast a[href="#menu"]');await tap('main .next');
 await q.locator('.pinned').waitFor();
 assert.equal(await q.locator('.pinned table').innerText(),result.pin);
 await saved();await shot('pinned');
}
async function checkMedia(){
 const q=ctx.pages()[0];
 phase='offline 206 and content verification';
 const samples=await q.evaluate(async files=>{
   const checks={};
   const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
   for(const file of files){
     const full=await fetch(file);
     const data=await full.arrayBuffer();
     const ranges=[];
     for(const range of ['bytes=32-95','bytes=-64']){
       const response=await fetch(file,{headers:{Range:range}});
       ranges.push([response.status,response.headers.get('content-range'),await digest(await response.arrayBuffer())]);
     }
     const bad=await fetch(file,{headers:{Range:'bytes='+data.byteLength+'-'}});
     checks[file]={status:full.status,sha:await digest(data),ranges,bad:bad.status};
   }
   return checks;
 },mathUpgrade?media.concat(worldMedia):media);
 result.samples=samples;
 for(const [src,a] of Object.entries(samples)){
   const data=bytes(root,src),size=data.length;
   assert.equal(a.status,200,src);
   assert.equal(a.sha,sha(data),src);
   assert.deepEqual(a.ranges,[[206,'bytes 32-95/'+size,sha(data.subarray(32,96))],
     [206,'bytes '+(size-64)+'-'+(size-1)+'/'+size,sha(data.subarray(-64))]],src);
   assert.equal(a.bad,416,src);
 }
 const lines=await q.evaluate(()=>FieldVoice);
 for(const [id,a] of Object.entries(lessons)){
   assert.equal(samples[a.src].sha,a.sha256,id);
   assert.equal(sha(lines[id].join('\n')),a.textSha256,id);
 }
 console.log('PASS',Object.keys(samples).length,'complete files with two partial responses and an invalid range each, field voices and transcripts verified');
 phase='offline field directory';
 await q.evaluate(()=>location.hash='field');
 await q.locator('.fl-library').waitFor();
 const ids=await q.locator('[data-study]').evaluateAll(cards=>cards.map(c=>c.dataset.study));
 const held=['M12','M13','M14','M15','M20'];
 assert.deepEqual(ids.slice().sort(),Object.keys(lessons).filter(id=>!held.includes(id)).sort());
 for(const id of held){
   await q.evaluate(id=>location.hash='field/'+id,id);
   const pid=({M12:'U12-P02',M13:'U13-P02',M14:'U14-P02',M15:'U15-P02',M20:'U15-P02'})[id];
   await q.locator('main [data-locked="'+pid+'"][aria-disabled=true]').waitFor();
   assert.equal(await q.locator('main article[data-field],main .fl-play,main form').count(),0);
 }
 result.films={};
 const tap=sel=>q.locator(sel).first().tap();
 for(const id of ids){
   phase='offline seek '+id;
   await q.evaluate(id=>location.hash='field/'+id,id);
   await q.locator('[data-field="'+id+'"] .fl-play').waitFor();
   const plate=id==='M19'?'pond':id==='M16'?'orchard':null;
   const offset=id==='M16'?8:0,at=plate?offset+1.3:12.25;
   if(plate){
     // Android WebView can substitute a gray play bitmap without a poster.
     // Decode the assigned first frame while the origin is still stopped.
     const frame=await q.locator('video.fl-shot').evaluate(async v=>{
       const img=new Image();img.src=v.poster;await img.decode();
       return [new URL(v.poster).pathname.split('/').pop(),img.naturalWidth,img.naturalHeight,v.paused];
     });
     assert.deepEqual(frame,[plate+'.jpg',1280,720,true]);
     console.log('PASS offline poster',id,...frame);
   }
   // WebKit can defer decoding the first frame until a play gesture.
   await q.locator('.fl-controls input').evaluate((el,x)=>{
     el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}));
   },String(at));
   await tap('.fl-play');
   await eventually(q,({id,at,plate,offset})=>{
     const a=window.lastFieldNarrator,v=document.querySelector('.fl-shot');
     return a?.src.endsWith(id+'.m4a')&&!a.paused&&a.currentTime>at+.15&&
       (!plate||v?.currentTime>at-offset+.05&&!v.paused&&+v.style.opacity>.5);
   },{id,at,plate,offset},3000).catch(async e=>{
     result.fail=await q.evaluate(()=>{
       const read=m=>m&&[m.src,m.currentTime,m.readyState,m.networkState,m.paused,m.error?.code,m.error?.message,m.style.opacity];
       return {voice:read(window.lastFieldNarrator),plate:read(document.querySelector('.fl-shot')),
         warning:document.querySelector('.fl-warning')?.textContent};
     });
     console.log(result.fail);throw e;
   });
   await tap('.fl-play');
   const playback=await q.evaluate(()=>{
     const a=window.lastFieldNarrator,v=document.querySelector('.fl-shot');
     return {time:a.currentTime,paused:a.paused,duration:a.duration,error:a.error?.code,
       caption:document.querySelector('.fl-caption span').textContent,
       fallback:document.querySelector('.fl-warning').innerText.includes('unavailable'),
       ...(v?{plate:v.src.split('/').pop(),videoTime:v.currentTime,width:v.videoWidth,height:v.videoHeight,pausedVideo:v.paused,muted:v.muted}:{})};
   });
   result.films[id]=playback;
   assert.ok(!playback.error&&!playback.fallback&&playback.paused&&Math.abs(playback.duration-16)<.1,id);
   assert.equal(playback.caption,lines[id][Math.floor(at/4)],id);
   if(plate){
     assert.equal(playback.plate,plate+'.mp4');
     assert.ok(playback.width>0&&playback.height>0&&playback.pausedVideo&&playback.muted,id);
     assert.ok(Math.abs(playback.time-offset-playback.videoTime)<.35,id);
     await q.screenshot({path:path.join(out,'seek-'+id+'.png')});
     console.log('Plate seek',id,playback);
   }
 }
 assert.deepEqual(await saveHashes(q),result.records);
 assert.equal(await q.evaluate(()=>localStorage.getItem('mira-fields-v1')),null);
 console.log('PASS',ids.length,'offline player seeks and',held.length,'locked shortcuts, no credit');
}
async function checkWorkshop(){
 const q=ctx.pages()[0];
 const tap=sel=>q.locator(sel).first().tap();
 phase='record an offline investigation';
 await q.evaluate(()=>location.hash='field/M19');
 await q.locator('[data-field=M19] [data-form=predict]').waitFor();
 await tap('input[name=idea][value="0"]');await tap('input[name=reason][value="0"]');
 await tap('[data-form=predict] button.primary');
 for(let i=0;i<4;i++)await tap('[data-step=time][data-inc="1"]');
 await tap('[data-act=pin]');
 const snap=p=>p.evaluate(()=>localStorage.getItem('mira-fields-v1'));
 const raw=await snap(q);assert.ok(raw);
 result.fields=sha(raw);
 await q.goto(base+'learn.html#field/M21');
 await q.locator('[data-field=M21] .fl-play').waitFor();
 assert.equal(await snap(q),raw);
 assert.deepEqual(await saveHashes(q),result.records);
 await ctx.close();ctx=null;
 phase='offline field return after another restart';
 const p=await launch(true);
 await p.goto(base+'learn.html#map');
 await p.locator('.mcs-atlas .mcs-planet').first().waitFor();
 await p.locator('.mast a[href="#menu"]').tap();
 // Curriculum links to Short lessons, whose banner resumes the last one.
 await p.locator('.cu-more a[href="#field"]').tap();
 assert.match(await p.locator('.fl-banner[href="#field/M19"]').innerText(),/Continue short lesson/i);
 await p.locator('.fl-banner[href="#field/M19"]').tap();
 await p.locator('[data-act=clear]').waitFor();
 result.readback=await p.evaluate(()=>FieldRecords.open(localStorage).page(FieldLessons.M19));
 assert.deepEqual(result.readback.pinned,{time:4,start:0,loss:0});
 assert.deepEqual(result.readback.visited,[0]);
 assert.equal(result.readback.mastered,false);
 assert.equal(await snap(p),raw);
 assert.deepEqual(await saveHashes(p),result.records);
 const pin=p.locator('.fl-data').filter({hasText:'Pinned observation'});
 if(!await pin.evaluate(el=>el.open))await pin.locator('summary').tap();
 assert.match(await pin.locator('table').innerText(),/4 mg\/L/);
 await p.screenshot({path:path.join(out,'offline-field-return.png'),fullPage:true});
 console.log('PASS pinned field notebook persisted alongside prior saves. Reopen',result.relaunchMs,'ms');
}

async function checkCourses(){
 phase='offline courses after a field journal restart';
 const p=ctx.pages()[0],readback=await p.evaluate(()=>localStorage.getItem('mira-fields-v1'));
 const planets=await p.evaluate(()=>CourseCatalog.map(p=>p.id));
 assert.equal(worldMedia.filter(f=>f.endsWith('.m4a')).length,planets.length*25);
 const saved={};
 if(courseBase){
   phase='verify saved independent evidence before any new course writes';
   for(const [pid,book] of Object.entries(priorBooks)){
     assert.ok(planets.includes(pid));
     const evidence=await p.evaluate(id=>{
       const c=CourseProgress.build().open(id,localStorage);
       return {stars:c.stars(),rank:c.rank(),raw:localStorage.getItem(CourseProgress.key(id))};
     },pid);
     assert.deepEqual(evidence,book);
   }
   result.priorCourses=Object.keys(priorBooks).length;
   console.log('PASS prior course journals, including a defended Scholar project',result.priorCourses);
 }
 for(const pid of planets){
   if(priorBooks[pid]?.stars===25){saved[pid]=priorBooks[pid].raw;continue}
   const lesson=pid+'-C01-T01';
   await p.goto(base+'index.html#study/'+lesson);
   await p.locator('[data-field="'+lesson+'"] .fl-play').waitFor();
   await p.locator('.fl-play').tap();
   await eventually(p,()=>Number(document.querySelector('.fl-controls input').value)>.25);
   assert.ok(await p.locator('.fl-warning').isHidden());
   await p.locator('.fl-play').tap();
   await p.locator('input[name=idea]').first().tap();
   await p.locator('input[name=reason]').first().tap();
   await p.locator('[data-form=predict] button').tap();
   await p.locator('[data-act=pin]').tap();await p.locator('.fl-pin').waitFor();
   saved[pid]=await p.evaluate(k=>localStorage.getItem(CourseProgress.key(k)),pid);
   assert.ok(saved[pid]);
 }
 await ctx.close();ctx=null;
 const q=await launch(true);
 // The retired directory address must still open the planets offline.
 await q.goto(base+'learn.html#worlds');
 await q.locator('a.cu-planet').first().waitFor();
 assert.equal(await q.evaluate(()=>location.hash),'#menu');
 assert.equal(await q.evaluate(()=>navigator.onLine),false);
 assert.equal(await q.evaluate(()=>localStorage.getItem('mira-fields-v1')),readback);
 assert.deepEqual(await saveHashes(q),result.records);
 // A planet page leads back through its universe, a lesson straight to Curriculum.
 const curriculum=async pid=>{
   const direct=q.locator('.pc-crumbs a[href="#menu"]');
   await (await direct.count()?direct:q.locator('.mast a[href="#menu"]')).tap();
   await q.locator('a.cu-planet[data-planet="'+pid+'"]').waitFor();
 };
 for(const pid of planets){
   assert.equal(await q.evaluate(k=>localStorage.getItem(CourseProgress.key(k)),pid),saved[pid]);
   await q.locator('a.cu-planet[href="#world/'+pid+'"]').tap();
   if(priorBooks[pid]?.stars===25){
     assert.match(await q.locator('.pc-rank').innerText(),/Scholar/);
     await curriculum(pid);
     continue;
   }
   await q.locator('.pc-overview .primary').tap();
   await q.locator('.fl-pin').waitFor();
   await curriculum(pid);
 }
 result.worlds=Object.keys(saved);
 console.log('PASS after two offline browser restarts',result.worlds);
}
