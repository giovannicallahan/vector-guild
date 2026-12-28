/* Isolated navigation regression. Service workers blocked, synthetic data only.
   STEM_ENGINE=webkit PLAYWRIGHT_PATH=/path/to/playwright-core node qa/stem/route-stress.cjs
   STEM_ROUTE_BASELINE=76e8353 serves every page, style and script from that
   revision (media still comes from this tree), since modules cannot be mixed between builds.
   STEM_EVIDENCE=/existing/folder keeps the output elsewhere. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const serve=require('../preview-site.js');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const out=fs.mkdtempSync(path.join(path.resolve(process.env.STEM_EVIDENCE||path.join(__dirname,'../../../evidence')),'route-stress-'+engine+'-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-routes-'));
const baseline=process.env.STEM_ROUTE_BASELINE||'';
const rounds=Number(process.env.STEM_ROUTE_ROUNDS||12);
const results={engine,baseline,rounds,profile,checks:[],errors:[],native:[],external:[]};
const bad=[],scripts=new Map();
let phase='launch';
if(baseline){
 assert.match(baseline,/^[a-f0-9]{7,40}$/);
 const git=(...args)=>execFileSync('git',args,{cwd:path.resolve(__dirname,'../..'),encoding:'utf8',maxBuffer:1<<28});
 for(const file of git('ls-tree','-r','--name-only','--full-tree',baseline,'game/').split('\n')){
   if(/\.(?:html|js|css)$/.test(file))scripts.set(file.slice(4),git('show',baseline+':'+file));
 }
 assert.ok(scripts.has('/stem/cosmos.js'),'No STEM shell in '+baseline);
}
// An older shell can predate the galaxy map, or only the star-chart Curriculum.
const shell=scripts.get('/stem/cosmos.js')||'';
const galaxy=!baseline||shell.includes('STEMNavigation.map'),chart=!baseline||shell.includes('cu-hero');
function check(label,pass,actual){
 results.checks.push({label,pass,actual});
 if(!pass){bad.push(label);console.log('FAIL',label,JSON.stringify(actual).slice(0,260))}
}
function trace(){
 window.MCMiraVoice={get:()=>false};
 const report=(name,...args)=>console.debug('MIRA-ROUTE',JSON.stringify([location.hash,name,...args]));
 addEventListener('error',e=>report('error',e.message,e.filename,e.lineno,e.colno,e.error?.stack));
 addEventListener('unhandledrejection',e=>report('rejection',e.reason?.message,e.reason?.stack));
 const calls=new Set();
 window.__mediaState=()=>{
   const all=[...calls],live=all.filter(v=>!v.paused&&!v.ended);
   return {played:all.length,detached:live.filter(v=>!v.isConnected).length,playing:live.length,attached:document.querySelectorAll('video').length};
 };
 const guard=(name,fn)=>function(...args){
   if(name==='play')calls.add(this);
   try{return fn.apply(this,args)}
   catch(e){report(name,e.message,args.map(x=>String(x).slice(0,90)),e.stack,new Error().stack);throw e}
 };
 for(const [type,names] of [[HTMLMediaElement,['play','load','pause','currentTime','playbackRate','volume']],
   [CanvasRenderingContext2D,['createLinearGradient','createRadialGradient','arc','ellipse','getImageData','createImageData']],
   [CanvasGradient,['addColorStop']],[HTMLInputElement,['valueAsNumber','stepUp','stepDown']]]){
   for(const name of names){
     const p=type.prototype,d=Object.getOwnPropertyDescriptor(p,name);
     if(d?.configurable&&(d.set||typeof d.value==='function')){
       const prop=d.set?'set':'value';Object.defineProperty(p,name,{...d,[prop]:guard(name,d[prop])});
     }
   }
 }
}
async function run(){
 console.log(engine,'profile',profile,'evidence',out);
 const host=await serve(0),origin=new URL(host.url).origin;
 let ctx;
 try{
   ctx=await driver.launchPersistentContext(profile,{
     headless:true,viewport:{width:360,height:780},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   await ctx.route('**/*',route=>{
     const u=new URL(route.request().url());
     if(u.protocol==='blob:'||u.protocol==='data:')return route.continue();
     if(u.origin!==origin){results.external.push(u.origin);return route.abort()}
     if(scripts.has(u.pathname))return route.fulfill({status:200,contentType:{'.html':'text/html','.css':'text/css'}[path.extname(u.pathname)]||'text/javascript',body:scripts.get(u.pathname)});
     return route.continue();
   });
   await ctx.addInitScript(trace);
   const p=ctx.pages()[0];
   p.setDefaultTimeout(6500);
   p.on('pageerror',e=>{results.errors.push([phase,p.url(),e.message,e.stack]);console.error('page error',phase,e.message)});
   p.on('console',m=>{if(m.text().startsWith('MIRA-ROUTE '))results.native.push([phase,m.text()])});
   const l=sel=>p.locator(sel).first();
   const tick=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   const wait=async sel=>{await l(sel).waitFor();await tick()};
   const snap=name=>p.screenshot({path:path.join(out,name+'.png')});
   const press=sel=>l(sel).press('Enter');
   const tap=sel=>l(sel).tap();
   const go=async(hash,sel)=>{await p.evaluate(h=>location.hash=h,hash);await wait(sel)};
   const load=async(file)=>{await p.goto(host.url+file);await p.waitForFunction(()=>!!window.StatisticsPlanet&&!!window.StatisticsCinema);await tick()};
   const state=()=>p.evaluate(()=>({
     hash:location.hash,heading:document.querySelector('main h1')?.innerText||null,
     focus:document.activeElement.getAttribute('href')||document.activeElement.id,
     query:document.querySelector('main [type=search]')?.value,subject:document.querySelector('main select[aria-label="Subject"]')?.value,
     shown:document.querySelectorAll('#matches a').length,top:Math.round(scrollY)
   }));
   const storage=()=>p.evaluate(()=>localStorage.getItem(StatProgress.KEY));
   const media=()=>p.evaluate(()=>window.__mediaState());
   // The oldest comparison fixture predates the galaxy map and opens the curriculum directly.
   const home=!galaxy?'.next':'.mcs-atlas .mcs-planet';
   const menu=async()=>{
     await wait(home);
     if(galaxy)await tap('.mast a[href="#menu"]');
     await wait('.next');
   };
   // Search left the header and now opens from the Curriculum page. An older
   // shell has no such form; its header link may be absent from today's page.
   const search=async(query='')=>{
     if(chart){
       await tap('.mast nav a[href="#menu"]');await wait('.cu-find');
       await l('.cu-find input').fill(query);await press('.cu-find button');
     }else if(await p.locator('.mast nav [href="#list"]').count())await press('.mast nav [href="#list"]');
     else await p.evaluate(()=>location.hash='list');
     await wait('#matches');
     if(!chart&&query)await l('.search input').fill(query);
     await wait('#matches a');
   };
   phase='skip bookmark';await load('learn.html#content');
   // An old shell can leave this page blank: record that below and carry on comparing.
   await wait(home).catch(e=>{if(!baseline)throw e});
   check(phase,await p.locator(home).count()===(galaxy?5:1),await state());await snap('skip-bookmark');
   await go('map',home);
   const blank=await p.evaluate(()=>StatisticsPlanet.db.export());
   phase='plain bookmark';await load('index.html#bridges');
   let s=await state();check(phase,s.hash==='#bridges'&&s.heading==='Short bridges',s);
   phase='archive bookmark';await load('learn.html#planet/kitchen');
   s=await state();check(phase,s.hash==='#history'&&s.heading==='Your progress',s);
   phase='missing lesson bookmark';await load('learn.html#city/unknown-lesson');
   s=await state();check(phase,!!s.heading&&!!await l('main a').count(),s);
   phase='first visit';await go('map',home);await menu();
   const start=await p.locator('.next').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
   check(phase,start.length===1&&start[0]===(chart?'#study/U01-P02-C01-T01':'#statistics'),start);
   if(chart){
     const links=await p.locator('.mast nav a').evaluateAll(a=>a.map(x=>x.getAttribute('href')).join());
     check('header has three places',links==='#map,#menu,#notebook',links);
   }
   await press('#cinema');await wait('dialog[open] .mco-card');
   await press('.mco-card');await wait('dialog[open] video');
   await p.keyboard.press('Escape');await wait('.mco-card');
   await p.keyboard.press('Escape');await p.locator('dialog[open]').waitFor({state:'detached'});
   check('Classic films Escape', (await state()).focus==='cinema',await state());
   const fresh=await storage();
   phase='shelf returns';await tap('main [href="#statistics-films"]');await wait('.shelf');
   const last=await p.locator('[data-reel]').last().getAttribute('href');
   await p.locator('[data-reel]').last().press('Enter');await wait('.mco-video');
   await press('.mco-play');await press('.mco-speed');await l('.mco-seek').press('ArrowRight');
   await press('main [href="#statistics-films"]');await wait('.shelf');
   s=await state();check('return to last film',s.focus===last,s);
   await tap('.mast nav a[href="#map"]');await menu();
   await tap('main [href="#statistics-films"]');await wait('.shelf');
   s=await state();check('fresh shelf starts at search',s.top<80&&s.focus!==last,s);await snap('fresh-shelf');
   await l('.search input').fill('MCMC');
   await tap('[data-reel="mcmc"]');await wait('.mco-video');
   await p.goBack();await wait('.shelf');
   s=await state();check('Back to filtered shelf',s.focus==='#statistics-films/mcmc'&&s.query==='MCMC',s);
   await l('.search input').fill('');
   check('film only leaves journal unchanged',fresh===await storage(),await media());
   phase='global search';await search('Record Bay');
   s=await state();check('search starts with the query',s.hash==='#list'&&s.query==='Record Bay',s);
   await l('.search select').selectOption('mathematics');
   await press('#matches a[href="#city/cases"]');await wait('.buildings');
   await p.goBack();await wait('#matches a');
   s=await state();check('Back to filtered lessons',s.focus==='#city/cases'&&s.query==='Record Bay'&&s.subject==='mathematics',s);
   await snap('search-back');
   await l('.search input').fill('');await l('.search select').selectOption('');
   await l('button.more').click();await tick();
   const more=await state(),target=await p.locator('#matches a').last().getAttribute('href');
   assert.match(target,/^#city\//);
   await p.locator('#matches a').last().tap();await wait('.statistics h1');
   await p.goBack();await wait('#matches a');
   s=await state();check('Back to paged lessons',s.focus===target&&s.shown===more.shown,s);
   await p.goForward();await wait('.statistics h1');
   s=await state();check('Forward reopens city',s.hash===target,s);
   await search();
   s=await state();check('fresh list has defaults',s.query===''&&s.subject===''&&s.shown<more.shown&&s.top<80,s);
   phase='globe';await go('statistics','#locations');
   await l('.sg-stage').press('ArrowRight');await l('.sg-stage').press('=');await tick();
   await l('.directory input').fill('MCMC');
   await tap('#locations [href="#city/mcmc"]');await wait('.statistics h1');
   await p.goBack();await wait('#locations');
   s=await state();check('Back to globe search',s.focus==='#city/mcmc'&&s.query==='MCMC',s);
   phase='continue';await go('city/cases','.buildings');
   await tap('[data-s=predict][data-value=unsure]');await wait('[data-s=pin]');
   await tap('[data-s=pin]');await wait('.pinned');
   await press('.mast nav [href="#map"]');await menu();
   check('Continue correct destination',await p.locator('.next').count()===1&&await l('.next').getAttribute('href')==='#city/cases'&&!!(await l('.next strong').innerText()).trim(),await state());
   await tap('.next');await wait('.pinned');await snap('continue');
   await press('.skip');await tick();
   s=await state();check('skip link keeps live lesson',s.hash==='#city/cases'&&s.focus==='content'&&!!await l('.pinned').count(),s);
   await press('a[href="#city/cases/film"]');await wait('.mco-video');
   await p.goBack();await wait('.pinned');
   check('Back to pinned work',!(await media()).playing,await media());
   const journal=await storage();assert.ok(journal);
   phase='fast film teardown';
   await p.evaluate(async ({rounds,galaxy})=>{
     const frame=()=>new Promise(r=>requestAnimationFrame(r));
     async function move(hash){
       await new Promise((resolve,reject)=>{
         const old=location.hash;
         const timer=setTimeout(()=>reject(Error('No hashchange '+old+' to '+hash+' at '+location.hash)),2200);
         window.addEventListener('hashchange',()=>{clearTimeout(timer);resolve()},{once:true});
         location.hash=hash;
       });
       await frame();
     }
     for(let i=0;i<rounds;i++){
       for(const film of ['cases','variables','population']){
         await move('#statistics-films/'+film);
         document.querySelector('.mco-play').click();
         document.querySelector('.mco-speed').click();
         if(i%2===1)document.querySelector('.mco-cue').click();
       }
       await move('#statistics-films');await move('#map');
       if(galaxy)await move('#menu');
       if(!document.querySelector('.next strong')?.textContent.trim())throw Error('Blank Continue');
       await move('#list');await move('#city/cases/film');document.querySelector('.mco-play').click();
       await move('#city/cases');
       if(!document.querySelector('.pinned'))throw Error('Lost pin');
       // Pause between bursts so automated hash assignments don't swamp the browser.
       if(rounds>12)await new Promise(r=>setTimeout(r,450));
     }
   },{rounds,galaxy});
   await tick();const videos=await media();
   check('no detached players',videos.played>=rounds*4&&!videos.detached&&!videos.playing&&!videos.attached,videos);
   check('film stress preserves progress',await storage()===journal,await state());
   phase='cancel restore';await go('notebook','#restore');
   const file=text=>({name:'same.json',mimeType:'application/json',buffer:Buffer.from(text)});
   const pick=async(text,yes)=>{
     p.once('dialog',d=>yes?d.accept():d.dismiss());
     await l('#stat-file').setInputFiles(file(text));await tick();
   };
   await pick(blank,false);
   let empty=await l('#stat-file').evaluate(n=>!n.value);
   check('cancel leaves chooser reusable',empty&&await storage()===journal,{empty});
   await pick(blank,false);
   check('repeat cancel on same file',await l('#stat-file').evaluate(n=>!n.value)&&await storage()===journal,await state());
   phase='stale restore';
   const defer=async()=>{
     await p.evaluate(()=>{
       const read=File.prototype.text;
       File.prototype.text=function(){
         File.prototype.text=read;
         return new Promise((resolve,reject)=>{
           window.__finishRead=()=>read.call(this).then(resolve,reject);
         });
       };
     });
   };
   const finish=async()=>{
     await p.evaluate(async()=>{await window.__finishRead();window.__finishRead=null});await tick();
   };
   phase='superseded restore';
   await defer();await pick(blank,true);await p.waitForFunction(()=>!!window.__finishRead);
   await pick(journal,false);await finish();
   check('later file selection cancels stale restore',await storage()===journal,await state());
   for(const text of ['{',blank]){
     phase=text==='{'?'detached feedback':'detached valid restore';
     await defer();await pick(text,true);await p.waitForFunction(()=>!!window.__finishRead);
     await tap('.mast nav [href="#map"]');await wait(home);
     const before=await storage();await finish();s=await state();
     check(phase,s.hash==='#map'&&before===await storage()&&await l(home).isVisible(),s);
     await go('notebook','#restore');
   }
   phase='bad input';await pick('{',true);
   check('invalid file can retry',await l('#stat-file').evaluate(n=>!n.value)&&/unchanged/.test(await l('#importResult').textContent()),await state());
   check('feedback next to Statistics controls',await p.evaluate(()=>document.querySelector('#stat-file').parentElement.nextElementSibling?.id==='importResult'),await state());
   phase='memory-only restore';const onDisk=await storage();
   await p.evaluate(()=>{
     const set=Storage.prototype.setItem;
     Storage.prototype.setItem=function(key,value){
       if(key===StatProgress.KEY)throw new DOMException('Test quota','QuotaExceededError');
       return set.call(this,key,value);
     };
   });
   await pick(journal,true);
   const status=await p.evaluate(()=>({notice:document.querySelector('#importResult')?.innerText,issue:StatisticsPlanet.db.issue(),current:StatisticsPlanet.current()}));
   check('memory-only restore clearly labeled',status.current==='cases'&&/memory/i.test(status.notice)&&!!status.issue&&onDisk===await storage(),status);
   await snap('restore-memory');
   phase='conclusion';check('only loopback requests',!results.external.length,results.external);
   check('no browser exceptions',!results.errors.length&&!results.native.length,results.errors);
   console.log(engine,results.checks.length,'checks',bad.length,'failures',videos,'native',results.native.length,'errors',results.errors.length);
   assert.deepEqual(bad,[]);
 }finally{
   results.phase=phase;
   fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(results,null,2)+'\n');
   await ctx?.close();await host.close();
 }
}
run().catch(e=>{console.error(phase,e);process.exitCode=1});
