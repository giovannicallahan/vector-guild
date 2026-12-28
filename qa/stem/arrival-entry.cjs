/* Test the actual arrival, never a player's browser. Service workers have
   their own restoration-upgrade.cjs test. Set PLAYWRIGHT_PATH and optionally
   STEM_ENGINE=webkit and STEM_EVIDENCE=/existing/folder. Each case uses a fresh origin and isolated profile. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const serve=require('../preview-site.js');
const out=fs.mkdtempSync(path.join(path.resolve(process.env.STEM_EVIDENCE||path.join(__dirname,'../../../evidence')),'arrival-entry-'+engine+'-'));
// The first lesson offered to a visitor with no record of any kind.
const firstLesson='#study/U01-P02-C01-T01';
const errors=[],report={engine,errors,surfaces:[]};
const cases=[
 {id:'desktop',width:1440,height:900},
 {id:'phone',width:360,height:780,blocked:true},
 {id:'reduced',width:320,height:568,reduced:true},
 {id:'landscape',width:740,height:360,reduced:true,blocked:true}
];
async function run({id,width,height,blocked=false,reduced=false}){
 const host=await serve(0),origin=new URL(host.url).origin;
 const mobile=id!=='desktop',profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-arrival-'));
 const ctx=await driver.launchPersistentContext(profile,{
   headless:true,viewport:{width,height},hasTouch:mobile,isMobile:mobile,serviceWorkers:'block',
   reducedMotion:reduced?'reduce':'no-preference',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
 });
 const result={id,width,height,blocked,reduced,profile,checks:[]};report.surfaces.push(result);
 const ok=(label,test,details)=>{result.checks.push([label,!!test,details]);if(!test)errors.push([id,label,details])};
 let step='boot';
 try{
   await ctx.addInitScript(disable=>{
     if(disable)for(const C of [HTMLCanvasElement,window.OffscreenCanvas]){
       if(!C)continue;
       const get=C.prototype.getContext;
       C.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:get.call(this,type,...args)};
     }
     window.__entryCalls=0;
     window.AndroidSpeech={speak(){window.__entryCalls++},stop(){}};
     const play=HTMLMediaElement.prototype.play;
     HTMLMediaElement.prototype.play=function(){this.volume=0;return play.call(this)};
   },blocked);
   await ctx.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(['data:','blob:'].includes(u.protocol)||u.origin===origin)return r.continue();
     errors.push([id,step,'external',u.origin]);return r.abort();
   });
   const listen=p=>{
      p.setDefaultTimeout(9500);p.on('pageerror',e=>errors.push([id,step,p.url(),e.message,e.stack]));
   };
   let p=ctx.pages()[0];listen(p);ctx.on('page',listen);
   const loc=sel=>p.locator(sel).first();
   const wait=sel=>loc(sel).waitFor();
   const act=sel=>mobile?loc(sel).tap():loc(sel).press('Enter');
   const shot=name=>p.screenshot({path:path.join(out,id+'-'+name+'.png')});
   const active=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.className);
   const gone=async()=>p.locator('dialog.mc-welcome').waitFor({state:'detached'});
   const galaxy=async()=>{
     await wait('.mcs-atlas .mcs-planet');
     const canvas=loc('.mcs-atlas canvas.mcs-cosmos[data-renderer]');
     await canvas.waitFor();
     // Renderer selection precedes the first composited frame, especially in WebKit.
     await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
     if(blocked){
       assert.equal(await canvas.getAttribute('data-renderer'),'canvas');
       await p.waitForFunction(()=>document.querySelector('.mcs-cosmos').getContext('2d').getImageData(0,0,1,1).data[3]>0);
     }
     assert.equal(new URL(p.url()).hash,'#map');
     assert.equal(await p.locator('.mcs-atlas .mcs-planet').count(),5);
   };
   const menu=async()=>{await act('.mast a[href="#menu"]');await wait('.next')};
   const reading=()=>p.evaluate(()=>({
      where:location.pathname.split('/').pop()+location.search+location.hash,
      dialogs:document.querySelectorAll('dialog.mc-welcome[open]').length,
      cameras:document.querySelectorAll('.mcw-orbit canvas').length,
      ship:document.querySelector('.mcw-stills img')?.naturalWidth,
      stillVisible:document.querySelector('.mcw-stills')?.hidden===false,
      contact:document.querySelector('.mcw-contact')?.hidden===false,
      playing:[...document.querySelectorAll('video')].some(v=>!v.paused),
      tooWide:document.documentElement.scrollWidth-innerWidth,
      geometry:[innerWidth,document.documentElement.clientWidth,document.body.scrollWidth,document.documentElement.scrollWidth,visualViewport.width,scrollX,visualViewport.scale],
      edges:[...document.querySelectorAll('.mast *,.mcs-atlas .mcs-planet,.mc-first,.cu-hero *,.cu-continue,.cu-bar *,.cu-planet,.world')].map(el=>{
        const r=el.getBoundingClientRect();
        return [el.tagName,el.className?.baseVal||String(el.className),Math.round(r.right+scrollX)];
      }).sort((a,b)=>b[2]-a[2]).slice(0,6),
      overflow:[...document.querySelectorAll('body *')].map(el=>{
        const r=el.getBoundingClientRect();
        if(r.left>=-1&&r.right<=innerWidth+1)return;
        return [el.tagName,el.className?.baseVal||String(el.className),el.id,Math.round(r.left),Math.round(r.right)];
      }).filter(Boolean).slice(0,20),
      land:document.querySelector('.mc-land')?getComputedStyle(document.querySelector('.mc-land')).color:null,
      session:sessionStorage.getItem('mc-opening'),
      saved:['mira-statistics-v1','mira-stem-v1','vector-guild-save-v2'].map(k=>!!localStorage.getItem(k)),
      calls:window.__entryCalls,
      entryCount:document.querySelectorAll('script[src="welcome.js"]').length,
      focus:document.activeElement.className,
      buttons:[...document.querySelectorAll('.mcw-tools button,.mcw-contact:not([hidden]) .mc-land')].map(b=>{
        const r=b.getBoundingClientRect(),hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
        return {name:b.innerText,h:r.height,visible:r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1,tappable:b.contains(hit)};
      })
   }));
   step='fresh index';
   await p.goto(host.url+'index.html');await wait('dialog.mc-welcome[open] .mcw-skip');
   if(!reduced)await p.waitForTimeout(575);
   const first=await reading();
   ok('first entry',first.dialogs===1&&first.where==='learn.html#map'&&first.session==='shown',first);
   ok('motion preference respected',first.contact===reduced&&!first.playing&&!first.calls&&first.tooWide<=1,first);
   ok('fresh profile still empty',first.saved.every(x=>!x));
   if(first.contact)ok('welcome button has dark text on its light surface',first.land?.match(/\d+/g)?.slice(0,3).every(x=>+x<120),first.land);
   ok('reachable controls',first.buttons.length>1&&first.buttons.every(b=>b.h>=43&&b.visible&&b.tappable),first.buttons);
   if(blocked&&!reduced)ok('no GL retains ship',!first.cameras&&first.ship>0&&first.stillVisible,first);
   if(reduced)ok('reduced skips camera',!first.cameras&&first.contact,first);
   await shot('first');
   step='skip';await act('.mcw-skip');await gone();await galaxy();
   ok('skip cleanup',await p.locator('.mcw-orbit,.mcw-feed video').count()===0);
   await shot('skipped');
   ok('header has three places',await p.locator('.mast nav a').evaluateAll(a=>a.map(x=>x.getAttribute('href')+' '+x.textContent.trim()).join())==='#map Explore,#menu Curriculum,#notebook Progress');
   ok('new visitor map offers the first lesson',await p.locator('.mc-first').count()===1&&await loc('.mc-first').getAttribute('href')===firstLesson);
   step='keyboard replay';await menu();
   ok('one guided start',await p.locator('.next').count()===1&&await loc('.cu-hero .next').getAttribute('href')===firstLesson);
   const width=await reading();ok('Curriculum fits the screen',width.tooWide<=1,width);
   await shot('curriculum');
   await loc('#mc-intro').focus();await p.keyboard.press('Enter');await wait('.mcw-skip');
   const replay=await reading();
   ok('single replay and script',replay.dialogs===1&&replay.entryCount===1&&replay.focus.includes('mcw-audio'),replay);
   await p.keyboard.press('Escape');await gone();
   ok('Escape restores focus',await active()==='mc-intro',await active());
   step='welcome route';
   if(id==='phone'||id==='reduced'){
     await act('#mc-intro');await wait('.mcw-skip');
     if(!reduced){
       await p.waitForFunction(()=>!document.querySelector('.mcw-contact').hidden,null,{timeout:15000});
       ok('automatic flight remains quiet',await p.evaluate(()=>document.querySelector('.mcw-feed video')?.muted??true));
     }
     await shot('contact');
     await act('.mc-land');await gone();
   }
   step='repeat direct index';await p.goto(host.url+'index.html');await galaxy();await p.waitForTimeout(140);
   const repeat=await reading();
   ok('repeat session bypass',!repeat.dialogs&&!repeat.entryCount&&!repeat.saved.some(Boolean),repeat);
   if(repeat.tooWide>1){
     result.layoutDiagnostics=await p.evaluate(()=>{
       const sheet=document.createElement('style');
       document.head.append(sheet);
       const diagnostics={};
       for(const sel of ['[data-cosmos-depth]','.cd-distance','.cd-stars','.cd-planet','main','.mcs-atlas','.map','.mc-first','.cu-hero','.cu-continue','.cu-bar','.cu-planets','.cu-later','.cu-more','.mast','main *::before,main *::after']){
         sheet.textContent=sel+'{display:none!important}';
         diagnostics[sel]=document.documentElement.scrollWidth;
       }
       sheet.textContent='';
       return diagnostics;
     });
     console.log(result.layoutDiagnostics);
   }
   step='bookmarks';
   const routes=[
     ['index.html#menu','.cu-universe .world','#menu'],['index.html#worlds','.cu-universe .world','#menu'],
     ['index.html#list','#matches','#list'],['index.html#bridges','.statistics h1','#bridges'],
     ['learn.html?intro=1#country/02','.statistics h1','#country/02'],
     ['index.html#statistics-films/frequency','.mco-video','#statistics-films/frequency'],
     ['index.html#planet/kitchen','#legacy-backup','#history'],['index.html#city/cases','.buildings','#city/cases']
   ];
   for(const [file,selector,hash] of routes){
     await p.goto(host.url+file,{waitUntil:'domcontentloaded'});await wait(selector);await p.waitForTimeout(55);
     const info=await reading();
     ok('direct '+file,!info.dialogs&&!info.entryCount&&info.where==='learn.html'+hash,info);
   }
   step='saved user';
   await act('[data-s=predict][data-value=unsure]');await wait('[data-s=pin]');await act('[data-s=pin]');await wait('.pinned');
   const records=()=>p.evaluate(()=>localStorage.getItem(StatProgress.KEY));
   const saved=await records();assert.ok(saved);
   const firstTab=p;p=await ctx.newPage();await firstTab.close();
   await p.goto(host.url+'index.html');await galaxy();await p.waitForTimeout(200);
   const returning=await reading();
   ok('saved user bypass in fresh tab',!returning.session&&!returning.dialogs&&!returning.entryCount&&returning.saved[0],returning);
   ok('start prompt leaves after progress',!await p.locator('.mc-first').count());
   await menu();
   ok('Continue city and preserved record',await p.locator('.next').count()===1&&!await p.locator('.cu-hero').count()&&await loc('.cu-continue.next').getAttribute('href')==='#city/cases'&&saved===await records());
   step='force saved replay';await p.goto(host.url+'learn.html?intro=1#map');await wait('.mcw-skip');
   await p.evaluate(()=>location.hash='review');await wait('main h1');await p.locator('dialog.mc-welcome').waitFor({state:'detached'});
   ok('navigation releases forced intro',!await p.locator('.mcw-orbit canvas,.mcw-feed video').count()&&saved===await records());
   step='continue';await act('.mast nav [href="#map"]');await galaxy();await menu();await act('.next');await wait('.pinned');
   ok('resume still pinned',saved===await records());
   console.log(id,result.checks.length,'checks, bridge canvases',first.cameras,'findings',result.checks.filter(x=>!x[1]).map(x=>x[0]));
 }catch(e){errors.push([id,step,e.message.slice(0,450)]);console.error(id,step,e.message.slice(0,170))}
 finally{await ctx.close();await host.close()}
}
(async()=>{
 console.log(engine,out);
 for(const surface of cases)if(!process.env.STEM_ENTRY_CASE||surface.id===process.env.STEM_ENTRY_CASE)await run(surface);
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e.stack.slice(0,870));process.exitCode=1});
