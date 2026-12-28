/* Offline restoration upgrade, with a single disposable profile and loopback
   origin. It never unregisters workers, edits a cache or uses a real profile.
   PLAYWRIGHT_PATH=/installed/playwright node qa/stem/restoration-upgrade.cjs
   STEM_MIXED_ONLY=1 tests just the previous worker serving a newly opened page.
   The earlier player is git archive 76e8353 game qa/preview-site.js. Set
   STEM_EARLIER_PATH to that folder, or STEM_RESTORED_PATH to one of b80cd85.
   STEM_EVIDENCE_PATH is an existing folder for results (../evidence). */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const crypto=require('node:crypto'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
// Select a fresh extraction of the restored player to exercise same-voice
// upgrades. Keep the old controller test for the pre-restoration snapshot.
const previous=process.env.STEM_RESTORED_PATH;
const root=path.resolve(__dirname,'../..'),older=path.resolve(root,previous||process.env.STEM_EARLIER_PATH||'../review-runs/candidate.bGk9Yh/source');
const mixedOnly=process.env.STEM_MIXED_ONLY==='1';
const out=fs.mkdtempSync(path.resolve(root,process.env.STEM_EVIDENCE_PATH||'../evidence','restore-offline-'+engine+'-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-restoration-'));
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
const result={engine,profile,mixedOnly,from:old.version,to:next.version,errors:[],external:[]};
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
   headless:true,offline,viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'allow',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking','--disable-component-update']}:{}),
 });
 await ctx.addInitScript(()=>{
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){this.volume=0;return play.call(this)};
 });
 await ctx.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(['blob:','data:'].includes(u.protocol)||u.origin===new URL(base).origin)return r.continue();
   result.external.push(u.origin);return r.abort();
 });
 const listen=page=>{
   page.setDefaultTimeout(10000);
   page.on('pageerror',e=>result.errors.push([phase,page.url(),e.message,e.stack?.slice(0,290)]));
 };
 ctx.on('page',listen);const p=ctx.pages()[0];listen(p);return p;
}
async function oldInstall(){
 phase='original installation';
 assert.equal(sha(execFileSync('git',['show',(previous?'b80cd85':'76e8353')+':game/sw.js'],{cwd:root})),hash(older,'sw.js'));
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
async function mixed(){
 phase='previous controller plus next page';
 const p=await ctx.newPage();
 await p.goto(base+'learn.html?probe=waiting#statistics-films/cases');
 await p.locator('main .mco-play').waitFor();
 await p.locator('main .mco-play').tap();
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.12);
 const clip='films/statistics/cases.mp4';
 const x=await p.evaluate(async file=>{
   const hash=async buffer=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))).map(x=>x.toString(16).padStart(2,'0')).join('');
   const actual=await hash(await (await fetch(file)).arrayBuffer());
   const v=document.querySelector('.mco-video');
   return {actual,current:MCMiraVerified[file],muted:v.muted,caption:document.querySelector('.mco-sub').innerText,
     warning:document.querySelector('.mco-warning').innerText,controller:!!navigator.serviceWorker.controller};
 },clip);
 result.mixed=x;
 console.log('Mixed page',x);
 assert.equal(x.current,hash(root,clip));assert.equal(x.actual,hash(older,clip));
 if(previous)assert.equal(x.actual,x.current);else assert.notEqual(x.actual,x.current);
 assert.deepEqual(await saveHashes(p),result.records);
 await p.screenshot({path:path.join(out,'mixed.png')});
 await p.close();
 return previous?!x.muted&&!!x.caption&&!x.warning:x.muted&&!!x.caption&&!!x.warning;
}
async function run(){
 console.log(engine,out);
 try{
   const p=await oldInstall();
   if(!mixedOnly)await installNew(p);
   const passed=await mixed();
   if(!mixedOnly)await upgraded(p);
   assert.ok(passed,previous?'A matching recording was incorrectly blocked':'Earlier embedded voice was audible while using a new page');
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
 phase='offline intro';
 await q.goto(base+'learn.html?intro=1#map');
 await q.locator('dialog[open] .mcw-audio').waitFor();
 await tap('.mcw-audio');
 await q.waitForFunction(()=>document.querySelector('.mcw-feed video')?.currentTime>2.9);
 result.intro=await q.evaluate(()=>({src:document.querySelector('.mcw-feed video').getAttribute('src'),caption:document.querySelector('.mcw-copy').innerText}));
 assert.equal(result.intro.src,'orbit/mira-welcome.mp4');
 await shot('offline-welcome');await tap('.mcw-skip');
 await q.locator('dialog.mc-welcome').waitFor({state:'detached'});await saved();
 phase='offline recordings and byte ranges';
 const list=next.files.filter(f=>/^(?:orbit\/mira-welcome\.mp4|films\/(?:statistics\/)?[\w-]+\.mp4|(?:stem\/field|films\/statistics)\/[\w-]+\.m4a)$/.test(f));
 assert.equal(list.filter(f=>f.endsWith('.mp4')).length,139);
 assert.equal(list.filter(f=>f.endsWith('.m4a')).length,8);
 const ranges=await q.evaluate(async files=>{
   const failures=[];
   for(const file of files)try{
     const start=await fetch(file,{headers:{Range:'bytes=32-95'}});
     if(start.status!==206||(await start.arrayBuffer()).byteLength!==64||!/^bytes 32-95\/\d+$/.test(start.headers.get('content-range')))failures.push(file);
   }catch{failures.push(file)}
   return failures;
 },list);
 result.rangeTests=list.length;result.rangeFailures=ranges;assert.deepEqual(ranges,[]);
 const critical=['films/statistics/frequency.webp','films/mira-verified.js',...list];
 const priorAAC=list.filter(f=>f.endsWith('.m4a')&&old.hashes[f]);
 if(previous)assert.equal(priorAAC.length,8);else assert.deepEqual(priorAAC,[]);
 result.priorAAC=priorAAC;
 const approved=await q.evaluate(()=>({...MCMiraVerified,...MCMiraFeedback}));
 assert.equal(Object.keys(approved).length,108);
 const actual=await q.evaluate(async files=>{
   const matches={};
   for(const file of files){
     const payload=await (await fetch(file)).arrayBuffer();
     matches[file]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',payload)),v=>v.toString(16).padStart(2,'0')).join('');
   }
   return matches;
 },critical);
 for(const file of critical)assert.equal(actual[file],hash(root,file),'Stale offline '+file);
 for(const [file,expected] of Object.entries(approved))assert.equal(actual[file],expected,'Unverified '+file);
 result.criticalHashes=actual;
 result.verified=Object.keys(approved).length;
 result.decodedAudio=await q.evaluate(async files=>{
   const lengths={};
   for(const file of files){
     const a=new Audio();
     const duration=await new Promise(resolve=>{
       const timeout=setTimeout(()=>resolve(0),3500);
       a.onloadedmetadata=()=>{clearTimeout(timeout);resolve(a.duration)};
       a.onerror=()=>{clearTimeout(timeout);resolve(0)};
       a.preload='metadata';a.src=file;
     });
     lengths[file]=duration;
     a.removeAttribute('src');a.load();
   }
   return lengths;
 },list.filter(f=>f.endsWith('.m4a')));
 for(const [file,duration] of Object.entries(result.decodedAudio))assert.ok(duration>0&&Number.isFinite(duration),'No AAC metadata '+file);
 phase='offline restored film';
 await q.evaluate(()=>location.hash='statistics-films/frequency');
 await q.locator('.mco-play').waitFor();
 await q.waitForFunction(()=>document.querySelector('.mco-voice')?.textContent==='Mute');
 result.poster=await q.evaluate(async()=>{
   const video=document.querySelector('.mco-video'),poster=new Image();
   poster.src=video.poster;await poster.decode();return [poster.naturalWidth,poster.naturalHeight,video.muted];
 });
 assert.ok(result.poster[0]>=720&&result.poster[0]*9===result.poster[1]*16&&!result.poster[2]);
 await shot('offline-poster');await tap('.mco-play');
 await q.waitForFunction(()=>document.querySelector('.mco-video')?.currentTime>.2);
 await tap('.mco-words summary');await tap('.mco-cue:nth-child(3)');
 await q.waitForFunction(()=>document.querySelector('.mco-video')?.currentTime>8.1);
 await tap('.mco-play');
 result.movie=await q.evaluate(()=>{
   const video=document.querySelector('.mco-video');
   return {width:video.videoWidth,height:video.videoHeight,duration:video.duration,paused:video.paused,muted:video.muted,time:video.currentTime,caption:document.querySelector('.mco-sub').innerText,
    verified:MCNarration.approved(StatisticsFilms.frequency)};
 });
 assert.ok(result.movie.paused&&!result.movie.muted&&result.movie.verified&&Math.abs(result.movie.duration-16)<.1);
 assert.equal(result.movie.width,1280);assert.equal(result.movie.height,720);
 assert.equal(result.movie.caption,await q.evaluate(()=>StatisticsFilms.frequency.cues[2][1]));
 await saved();await shot('offline-third-cue');
 phase='offline overview return';
 await q.goto(base+'index.html');await q.locator('.mcs-atlas .mcs-planet').first().waitFor();
 await tap('.mast a[href="#menu"]');await q.locator('.next').waitFor();
 await tap('main .next');await q.locator('.pinned').waitFor();
 await saved();
 result.noOverlap=await q.evaluate(()=>!document.querySelector('video'));
 assert.ok(result.noOverlap);
 console.log('PASS offline',result.relaunchMs,'ms',result.rangeTests,'range checks, poster',result.poster,'media',result.movie);
}
