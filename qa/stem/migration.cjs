/* Browser half of the migration drill. Each synthetic player receives a new
   loopback origin. No installed browser profile, server writes or downloads.
   PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/migration.cjs
   Optional STEM_ENGINE=webkit with compatible WebKit binaries. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {fixtures,original,V1,V2,A,B,NOTE,STEM,STATS}=require('./migration.test.js');
const checkpoint=require('../../game/genesis/host/checkpoint.js');
const preview=require('../preview-site.js');
const engine=process.env.STEM_ENGINE||'chromium';
assert.ok(['chromium','webkit'].includes(engine));
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const legacyKeys=[V1,V2,A,B,NOTE],allKeys=legacyKeys.concat(STEM,STATS);
const files=Object.fromEntries(Object.entries(fixtures).map(([k,source])=>[k,original(source)]));
// Without an active mission, Curriculum offers the first short lesson.
const firstLesson='#study/U01-P02-C01-T01';
const destinations={fresh:firstLesson,partial:'realm.html?realm=found&mission=q02',
 archived:firstLesson,festival:'voyage.html?realm=queues&mission=v2',activeTrail:'voyage.html?realm=astro&mission=v16',
 trip:firstLesson,both:'realm.html?realm=found&mission=q02'};
const file=content=>({name:'migration-synthetic.json',mimeType:'application/json',
 buffer:Buffer.from(typeof content==='string'?content:JSON.stringify(content))});
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mira-migration-'+engine+'-'));
const errors=[],servers=[];
const allowed=new Set();
let ctx,checks=0;
const read=(p,keys=allKeys)=>p.evaluate(keys=>Object.fromEntries(keys.flatMap(k=>{
 const v=localStorage.getItem(k);return v===null?[]:[[k,v]];
})),keys);
async function start(source) {
 const host=await preview();servers.push(host);allowed.add(new URL(host.url).origin);
 const p=await ctx.newPage();p.setDefaultTimeout(9500);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('dialog',d=>d.type()==='confirm'&&/restore|replace/i.test(d.message())?d.accept():d.dismiss());
 await p.goto(host.url+'migration-seed.html');
 await p.evaluate(source=>{
   if(localStorage.length)throw Error('Nonempty synthetic origin');
   for(const [k,v] of Object.entries(source))localStorage.setItem(k,v);
 },source);
 return {p,base:host.url};
}
async function shell(p,base,from,where) {
 await p.goto(base+from,{waitUntil:'commit'});
 await p.waitForURL(base+'learn.html#'+where,{waitUntil:'domcontentloaded'});
 await p.locator('#content h1').first().waitFor();
 await p.waitForFunction(()=>document.readyState==='complete');
 const count=await p.evaluate(()=>({
   stars:StatisticsPlanet.stars(),ranks:StatProgress.ranks(StatisticsPlanet.db.state()).achieved.length,
   archive:[...document.querySelectorAll('#content a')].map(a=>a.getAttribute('href')).filter(h=>
     /realm=(kitchen|market|garden|pantry)|#planet\/kitchen|#trail\/(festival|harvest)|genesis\/index/.test(h))
 }));
 assert.deepEqual(count,{stars:0,ranks:0,archive:[]},from);
 checks++;
}
// The opening film greets a player without a map save once per session.
// Leaving it must not write, and a returning player must never be stopped.
async function menu(p,greeted=false) {
 await p.locator('.mcs-atlas .mcs-planet').first().waitFor();
 const film=p.locator('dialog.mc-welcome');
 if(greeted){
   await film.locator('.mcw-skip').tap();
   await film.waitFor({state:'detached'});
 }else assert.equal(await film.count(),0,'Unexpected opening film');
 await p.locator('.mast a[href="#menu"]').tap();
 await p.locator('#content .next').waitFor();
}
async function inspect(name,source) {
 const {p,base}=await start(source);
 try {
   await shell(p,base,'index.html','map');await menu(p,!source[V2]);
   const link=p.locator('#content .next');
   assert.equal(await link.getAttribute('href'),destinations[name],name+' Continue');
   assert.ok((await link.locator('strong').innerText()).trim().length>0);
   assert.deepEqual(await read(p),source,name+' changed on startup');
   await shell(p,base,'learn.html#statistics','statistics');
   assert.equal(await p.locator('.map-head .primary').first().getAttribute('href'),'#city/cases');
   assert.match(await p.locator('.rank').first().innerText(),/New observer/);
   assert.equal(await p.locator('#locations a').count(),15);
   await shell(p,base,'learn.html#history','history');
   if (name==='archived'||name==='both'){
     const h=await p.locator('#content').innerText();
     assert.match(h,/Kitchen Math\s*·\s*18 solved\s*·\s*180 XP/);
     const meta=JSON.parse(source[V2]).meta;
     assert.ok(h.includes(meta.dust+' Stardust') && h.includes(meta.ach.length+' achievements'));
     assert.match(h,/Voyager/);
   }
   await shell(p,base,'learn.html#review','review');
   await shell(p,base,'learn.html#list','list');
   await p.locator('#content [type=search]').fill('Kitchen Math');
   assert.equal(await p.locator('#matches a').count(),0);
   await shell(p,base,'learn.html#notebook','notebook');
   assert.deepEqual(await read(p),source,name+' wrote while browsing');
   if (['archived','festival','both','trip'].includes(name)) {
     for(const route of ['voyage.html?realm=kitchen&mission=v13&trail=festival','index.html#trail/harvest','genesis/index.html'])
       await shell(p,base,route,'history');
     assert.deepEqual(await read(p),source,name+' changed on retired deep link');
   }
   await shell(p,base,'index.html','map');await menu(p);
   assert.equal(await link.getAttribute('href'),destinations[name],name+' restored CTA');
   await link.tap();
   if (destinations[name]===firstLesson) {
     await p.locator('[data-field="U01-P02-C01-T01"] .fl-play').waitFor();
     assert.equal(await p.evaluate(()=>localStorage.getItem(CourseProgress.key('U01-P02'))),null,name+' wrote a planet journal on opening');
     assert.deepEqual(await read(p),source);
   } else if(destinations[name].startsWith('realm')){
     await p.locator('#dialog[open] #mission-title').waitFor();
     assert.match(await p.locator('#mission-title').innerText(),/Shuttle day at the depot/i);
   } else {
     await p.locator('form.mission-panel').waitFor();
     assert.equal(new URL(p.url()).searchParams.get('trail'),null);
   }
   if(name==='festival'){
     await p.goto(base+'voyage.html?realm=queues&mission=v13&trail=festival',{waitUntil:'commit'});
     await p.locator('form.mission-panel[data-slot="12"]').waitFor();
     assert.equal(new URL(p.url()).searchParams.get('trail'),null);
     assert.equal(await p.locator('a[href*="trail/"]').count(),0);
   }
   if(name==='activeTrail'){
     await p.goto(base+'voyage.html?realm=astro&mission=v16&trail=eclipse');
     await p.locator('form.mission-panel[data-slot="15"]').waitFor();
     assert.equal(new URL(p.url()).searchParams.get('trail'),'eclipse');
   }
   // Playing a valid original stage may move its resume marker. Rewards and
   // old records must remain intact even though the new marker is legitimate.
   const raw=await read(p);
   assert.equal(raw[STATS],undefined);
   assert.equal(raw[STEM],undefined);
   for(const key of [A,B,NOTE])assert.equal(raw[key],source[key],name+' legacy checkpoint');
   if(source[V2]) {
     const after=JSON.parse(raw[V2]),before=JSON.parse(source[V2]);
     for(const [id,prior] of Object.entries(before.realms)){
       const slice=after.realms[id];
       assert.equal(slice.xp,prior.xp,name+' XP '+id);
       assert.deepEqual(slice.solved,prior.solved,name+' starts paid credit '+id);
       if(id==='kitchen')assert.deepEqual(slice,prior);
     }
     for(const field of ['dust','earned','owned','ach','paid'])assert.deepEqual(after.meta[field],before.meta[field],name+' '+field);
   }
   console.log('ok',name);
 } finally {await p.close()}
}
const recovery='mira-stem-legacy-recovery-v1';
const journals={
 [STATS]:JSON.stringify({v:1,revision:1,events:[{type:'visit',id:'cases',time:231}]}),
 [STEM]:JSON.stringify({v:1,revision:0,current:null,concepts:{}}),
 [V1]:JSON.stringify({solved:['la01'],tools:[]})
};
async function panel(source={...journals,...fixtures.partial,[A]:fixtures.trip[A],[NOTE]:JSON.stringify({title:'Søren',text:'☄ Earlier world'})}){
 const {p,base}=await start(source);
 let permit=true;
 const prompts=[];
 p.removeAllListeners('dialog');
 p.on('dialog',d=>{
   prompts.push(d.message());
   return permit&&d.type()==='confirm'&&/restore/i.test(d.message())?d.accept():d.dismiss();
 });
 const status=p.locator('#legacy-status');
 const copy=async()=>JSON.parse((await read(p,[recovery]))[recovery]||'null');
 const action=async(data,message,prompted=true)=>{
   const n=prompts.length;
   await status.evaluate(e=>{e.textContent=''});
   if(data)await p.locator('#legacy-file').setInputFiles(file(data));
   else await p.locator('#legacy-undo').tap();
   await p.waitForFunction(()=>!!document.querySelector('#legacy-status')?.textContent);
   assert.match(await status.textContent(),message);
   assert.equal(prompts.length,n+Number(prompted),message.source+' confirm count');
   if(prompted)assert.match(prompts.at(-1),/verified local copy/i);
 };
 const native=async which=>{
   await p.evaluate(()=>{window.AndroidSave={exportFile(name,b64){window.__captured={name,b64}}}});
   await p.locator('#legacy-'+which).tap();
   const out=await p.evaluate(()=>{window.AndroidSave=null;return window.__captured});
   assert.ok(out?.name.endsWith('.json'));
   return JSON.parse(Buffer.from(out.b64,'base64').toString('utf8'));
 };
 const quota=async key=>p.evaluate(key=>{
   const write=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,value){
     if(k!==key)return write.call(this,k,value);
     Storage.prototype.setItem=write;
     if(k.startsWith('genesis-'))write.call(this,k,value.slice(0,12));
     throw new DOMException('Synthetic full storage','QuotaExceededError');
   };
 },key);
 try{
   await shell(p,base,'learn.html#history','history');
   assert.ok(await p.locator('#legacy-undo').isHidden());
   assert.equal(await copy(),null);
   if(!source[A]){
     assert.ok(await p.locator('#legacy-export').isDisabled());
     await action(files.both.full,/Restored the map and archived expedition/);
     assert.deepEqual(await read(p),{...source,...fixtures.both});
     await action(null,/Reinstated/);
     assert.deepEqual(await read(p),source,'Previously absent records must return to absent');
     console.log('ok empty map, restored and undone');
     return;
   }
   if(!source[V2]){
     assert.deepEqual(await native('export'),files.trip.standalone);
     assert.deepEqual(await read(p),source,'Export seeded an empty map');
     console.log('ok standalone expedition export');
     return;
   }
   assert.deepEqual(await native('export'),original(source).full,'Android export bridge payload');
   // Intercept Blob bytes in memory before a browser download can start.
   await p.evaluate(()=>{
     const click=HTMLAnchorElement.prototype.click;
     HTMLAnchorElement.prototype.click=function(){
       HTMLAnchorElement.prototype.click=click;
       window.__capturedBlob=fetch(this.href).then(res=>res.json());
     };
   });
   await p.locator('#legacy-export').tap();
   assert.deepEqual(await p.evaluate(()=>window.__capturedBlob),original(source).full);
   const trip=files.trip.standalone,both=files.both.full,g=both.genesis;
   const elsewhere=checkpoint.wrap({...JSON.parse(trip.body),planetId:'elsewhere'});
   for(const invalid of ['{"v":2,',journals[STATS],journals[STEM],elsewhere,
      {v:2,realms:{}},{v:2,realms:{kitchen:{solved:1}}},{...trip,sum:trip.sum+'!'},
      {...both,genesis:{...g,keys:{[A]:g.keys[A]}}},
      {...both,genesis:{...g,keys:{...g.keys,[STATS]:journals[STATS]}}}]){
     await action(invalid,/No changes made/i,false);
     assert.deepEqual(await read(p),source,'Bad file altered progress');
     assert.equal(await copy(),null);
   }
   permit=false;
   await action(both,/Canceled/);
   assert.deepEqual(await read(p),source);assert.equal(await copy(),null);
   permit=true;
   await action(files.archived.full,/Restored the map\./);
   await p.waitForFunction(()=>document.activeElement?.id==='legacy-status');
   assert.deepEqual(await read(p),{...source,...fixtures.archived});
   assert.match(await p.locator('#content').innerText(),/Kitchen Math\s*·\s*18 solved/);
   assert.deepEqual(await native('copy'),files.partial.full);
   const journal=await copy();
   assert.deepEqual(journal.before,{[V2]:source[V2]});
   await action(files.archived.full,/already here/i,false);
   assert.deepEqual(await copy(),journal,'Repeated map restore spent recovery');
   await action(null,/Reinstated the previous map/);
   assert.deepEqual(await read(p),source);
   await action(trip,/Restored the archived expedition/);
   const standalone=await read(p);
   assert.deepEqual(original(standalone).standalone,trip);
   assert.deepEqual({...standalone,[B]:null},{...source,[B]:null},'Unexpected standalone changes');
   await action(trip,/already here/i,false);
   assert.deepEqual(await read(p),standalone);
   await action(null,/Reinstated the previous archived expedition/);
   assert.deepEqual(await read(p),source);
   const old=await copy();
   await quota(recovery);
   await action(both,/Could not verify a recovery copy/);
   assert.deepEqual(await read(p),source);
   assert.deepEqual(await copy(),old);
   for(const k of [V2,B]){
     await quota(k);
     await action(both,/original records were put back/);
     assert.deepEqual(await read(p),source,'Failed write left partial progress at '+k);
     assert.deepEqual(await copy(),old,'Failed write consumed the previous recovery journal');
   }
   await action(both,/Restored the map and archived expedition/);
   assert.deepEqual(await read(p),{...source,...fixtures.both});
   const confirmed=await copy();
   assert.deepEqual(confirmed.before,{[V2]:source[V2],[A]:source[A],[B]:null,[NOTE]:source[NOTE]});
   assert.deepEqual(await native('copy'),original(source).full);
   await action(both,/already here/i,false);
   assert.deepEqual(await copy(),confirmed,'Repeated combined restore spent recovery');
   await p.reload();
   permit=false;await action(null,/Canceled/);permit=true;
   assert.deepEqual(await copy(),confirmed);
   assert.deepEqual(await read(p),{...source,...fixtures.both});
   await action(null,/Reinstated the previous map and archived expedition/);
   assert.deepEqual(await read(p),source,'Exact rollback after reload');
   // Simulate a legitimate save arriving after the checkpoint write. The
   // historical reader distinguishes this from corrupt/torn bytes.
   const foreign=checkpoint._seal({...JSON.parse(trip.body),t:770},8,'other-tab');
   assert.equal(checkpoint._open(foreign).state,'good');
   await p.evaluate(([key,foreign])=>{
     const write=Storage.prototype.setItem;
     Storage.prototype.setItem=function(k,value){
       write.call(this,k,value);
       if(k===key){Storage.prototype.setItem=write;write.call(this,key,foreign)}
     };
   },[B,foreign]);
   await action(both,/Another tab changed progress/);
   assert.deepEqual(await read(p),{...source,[B]:foreign},'Concurrent checkpoint overwritten on rollback');
   console.log('ok History import, validation, cancellation, repeated restore, read-back, quota, rollback');
 }finally{await p.close()}
}
async function restore(){
 const {p,base}=await start(fixtures.both);
 try{
   await shell(p,base,'learn.html#notebook','notebook');
   for(const incompatible of [files.partial.full,files.both.full,files.trip.standalone,'{"v":1,']) {
     const picker=p.locator('#stat-file');
     await picker.setInputFiles(file(incompatible));
     await p.waitForFunction(()=>/incompatible/i.test(document.querySelector('#importResult')?.textContent||''));
     assert.deepEqual(await read(p),fixtures.both,'foreign input replaced data');
     await p.reload();
   }
   const events=[{type:'visit',id:'cases',time:300},{type:'predict',id:'cases',value:'unsure',time:310},
     {type:'set',id:'cases',index:0,value:1,time:320},{type:'pin',id:'cases',time:330},
     {type:'camera',value:{lon:33,lat:-7,zoom:2.7},time:340}];
   const notebook={v:1,revision:5,events};
   for(let i=0;i<2;i++){
     await p.locator('#stat-file').setInputFiles(file(notebook));
     await p.waitForFunction(()=>/statistics restored/i.test(document.querySelector('#importResult')?.textContent||''));
     const state=await p.evaluate(()=>StatisticsPlanet.db.state());
     assert.equal(state.current,'cases');assert.deepEqual(state.camera,events.at(-1).value);
     assert.deepEqual(state.pages.cases.run.lab.pin,[1]);assert.equal(state.pages.cases.earned,false);
     assert.deepEqual((JSON.parse((await read(p))[STATS])).events,events);
     assert.deepEqual(await read(p,legacyKeys),fixtures.both);
     await p.reload();
   }
   await shell(p,base,'learn.html#map','map');await menu(p);
   assert.equal(await p.locator('#content .next').getAttribute('href'),'#city/cases');
   const journal=(await read(p))[STATS];
   await p.goto(base+'index.html?classic=1');
   await p.locator('#vg-file').waitFor({state:'attached'});
   for(const imported of [files.partial.full,files.partial.full,files.both.full,files.both.full]){
     await p.evaluate(()=>{document.querySelector('#vg-backup-msg').textContent=''});
     await p.locator('#vg-file').setInputFiles(file(imported));
     await p.waitForFunction(()=>/restored/i.test(document.querySelector('#vg-backup-msg')?.textContent||''));
     assert.doesNotMatch(await p.locator('#vg-backup-msg').textContent(),/not restored/i);
     const raw=await read(p);
     assert.equal(raw[STATS],journal);
     assert.equal(raw[A],fixtures.trip[A]);assert.equal(raw[B],fixtures.trip[B]);assert.equal(raw[NOTE],fixtures.trip[NOTE]);
     const active=JSON.parse(raw[V2]);
     assert.deepEqual(active.realms,imported.realms);
     for(const field of ['dust','earned','owned','ach','paid'])assert.deepEqual(active.meta[field],imported.meta[field],field);
   }
   await shell(p,base,'learn.html#history','history');
   assert.equal((await read(p))[STATS],journal);
   console.log('ok isolated notebook compatibility and original backup dialog');
 } finally {await p.close()}
}
(async()=>{
 console.log('Retained isolated browser profile',dir);
 try {
   ctx=await driver.launchPersistentContext(dir,{
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--disable-background-networking','--mute-audio','--disable-webgl']}:{}),
     headless:true,isMobile:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844},serviceWorkers:'block'
   });
   await ctx.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(u.protocol==='data:'||u.protocol==='blob:')return r.continue();
     if(!allowed.has(u.origin)){errors.push('External request '+u.origin);return r.abort()}
     if(u.pathname==='/migration-seed.html')return r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Migration fixture</title>'});
     return r.continue();
   });
   await panel();await panel(fixtures.trip);await panel(journals);
   if(!process.env.STEM_PANEL_ONLY){
     for(const [name,source] of Object.entries(fixtures))await inspect(name,source);
     await restore();
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',engine,checks,'navigation states with isolated saves and repeated restores');
 }finally{
   if(errors.length)console.log('Page errors',errors.slice(0,5));
   await ctx?.close();for(const server of servers)await server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
