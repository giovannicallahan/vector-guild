/* Run with STEM_ENGINE=chromium or webkit. Only local game requests and private saves. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const roster=require('../../docs/stem/catalog/curriculum.json').universes;
// Derive expected planets from the curriculum, independently of the live route builder.
const subjects=['mathematics','physics','chemistry','biology','botany','programming','ai','U08',
  'astronomy','engineering','earth-science','data-science','U13','U14','U15'];
const pending=new Set(roster.slice(11).flatMap(u=>u.planets.map(p=>p.id)));
assert.equal(new Set(roster.flatMap(u=>u.planets.map(p=>p.id))).size,86);
assert.equal(pending.size,18);
const evidence=path.resolve(__dirname,'../../../evidence');
fs.mkdirSync(evidence,{recursive:true});
const out=fs.mkdtempSync(path.join(evidence,'cosmos-map-'+engine+'-'));
const sky='.mcs-atlas',system='.mc-system:not(.mcs-atlas)',button='button.mcs-planet';
const classic=JSON.stringify({v:2,realms:{found:{xp:100,solved:['v1']}},meta:{dust:45,ach:['first']}});
async function run(browser,url,name,viewport){
 const touch=name==='phone';
 const page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 const q=s=>page.locator(s),hit=el=>touch?el.tap():el.click();
 const shot=label=>page.screenshot({path:path.join(out,name+'-'+label+'.png')});
 const hash=()=>new URL(page.url()).hash;
 const ready=async sel=>{
   await q(sel).first().waitFor();
   await page.evaluate(()=>document.fonts.ready);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow at '+hash());
 };
 const saves=()=>page.evaluate(()=>Object.fromEntries(Object.keys(localStorage)
   .filter(k=>/^(vector-guild-save-v2|mira-(statistics|stem|fields|course)-v1)/.test(k))
   .map(k=>[k,localStorage.getItem(k)])));
 const galaxy=id=>q(sky+' '+button+'[data-planet="'+id+'"]');
 const planet=id=>q(system+' '+button+'[data-planet="'+id+'"]');
 const back=async(sel,expected)=>{
   if(touch)assert.equal(await page.evaluate(()=>window.VectorGuildBack()),true,'Android Back rejected on '+hash());
   else await page.goBack();
   await ready(sel);
   assert.equal(hash(),expected,'Expected Back to return to '+expected);
 };
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
 page.setDefaultTimeout(10000);
 page.setDefaultNavigationTimeout(20000);
 await page.route('**/*',r=>r.request().url().startsWith(url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
 try{
   // Return through index.html as the installed app does. Seed two journals via the
   // lesson controls and make sure browsing the maps leaves both byte-identical.
   await page.goto(url+'learn.html#city/cases');
   await page.evaluate(save=>localStorage.setItem('vector-guild-save-v2',save),classic);
   await hit(q('[data-s=predict][data-value=unsure]'));
   await hit(q('[data-s=pin]'));await q('.pinned').waitFor();
   await page.goto(url+'learn.html#study/U01-P02-C01-T01');
   await q('input[name=idea]').first().check();
   await q('input[name=reason]').first().check();
   await hit(q('[data-form=predict] button'));await q('[data-act=guide]').waitFor();
   const before=await saves();
   assert.equal(before['vector-guild-save-v2'],classic);
   assert.ok(before['mira-statistics-v1']);
   assert.ok(before['mira-course-v1:U01-P02']);
   if(touch){
     // A deep link starts without an in-game parent. Back must not re-open the course.
     await page.goto(url+'index.html#world/U01-P02');
     await ready('.pc-overview');
     await back(system+' '+button,'#subject/mathematics');
     await back(sky+' '+button,'#map');
     assert.deepEqual(await saves(),before,'Deep-link Back changed progress');
   }
   await page.goto(url+'index.html');
   await ready(sky+' '+button);
   assert.equal(hash(),'#map');assert.equal(await q('.score span').innerText(),'100 XP');
   assert.equal(await q(sky+' '+button).count(),5);
   assert.equal(await q('.pc-tile:visible,.cu-planet:visible,main a.world:visible').count(),0);
   assert.equal(await q('a.mc-first').count(),0,'Start prompt shown to a returning learner');
   await q(sky+' canvas.mcs-cosmos[data-renderer]').waitFor();
   await shot('home');
   if(!touch){
     await page.keyboard.press('+');await q(sky+'[data-adjusted]').waitFor();
     await q('.mcs-reset').click();await q(sky+'[data-adjusted]').waitFor({state:'detached'});
   }
   await hit(q('a[href="#menu"]:visible').first());
   await ready('a[href="#curriculum"]');assert.equal(hash(),'#menu');
   await hit(q('a[href="#curriculum"]:visible').first());
   await ready('.syllabus');assert.equal(hash(),'#curriculum');
   await back('a[href="#curriculum"]','#menu');
   await back(sky+' '+button,'#map');
   const opened=[],locked=[];
   for(let sector=0;sector<3;sector++){
     await hit(q('button[data-sector="'+sector+'"]'));
     const group=roster.slice(sector*5,sector*5+5);
     assert.equal(hash(),'#map','Sector navigation pushed a route');
     await ready(sky+' '+button);
     const ids=await q(sky+' '+button).evaluateAll(nodes=>nodes.map(n=>n.dataset.planet));
     assert.equal(ids.length,5);
     for(const [i,u] of group.entries()){
       const key=subjects[sector*5+i];
       assert.ok(ids.includes(key),u.name+' missing in sector '+sector+' ('+ids+')');
       const target=galaxy(key);
       const box=await target.locator('.mcs-name').boundingBox();
       assert.ok(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1,
         u.name+' label outside map '+JSON.stringify(box));
       await hit(target);await ready(system+' '+button);
       const route='#subject/'+key;
       assert.equal(hash(),route);
       assert.equal(await q(system+' '+button).count(),u.planets.length);
       await q(system+' .mcs-body').evaluateAll(images=>Promise.all(images.map(im=>im.decode())));
       if(u.id==='U01'||u.id==='U12')await shot(u.id);
       for(const p of u.planets){
         const node=planet(p.id);
         assert.equal(await node.count(),1,p.id);
         const label=(await node.innerText()).replace(/\s+/g,' ');
         assert.ok(label.toLowerCase().includes(p.name.toLowerCase()),p.id+' label '+label);
         assert.equal(await node.isDisabled(),pending.has(p.id),p.id);
         if(pending.has(p.id)){
           assert.match(label,/coming soon/i,p.id);
           assert.match(await node.getAttribute('aria-label'),/coming soon/i,p.id);
           assert.ok(await node.evaluate(n=>n.disabled),p.id+' keyboard lock missing');
           await node.scrollIntoViewIfNeeded();
           assert.ok(await node.locator('.mcs-locked').isVisible(),p.id+' hidden lock');
           const {x,y,width,height}=await node.boundingBox();
           if(touch)await page.touchscreen.tap(x+width/2,y+height/2);
           else await page.mouse.click(x+width/2,y+height/2);
           await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
           assert.equal(hash(),route,p.id+' opened while locked');
           assert.equal(await q('[data-flying]').count(),0);
           locked.push(p.id);
         }else{
           await hit(node);
           await ready(p.id==='U01-P01'?'#stat-globe':'.pc-overview');
           assert.equal(hash(),p.id==='U01-P01'?'#statistics':'#world/'+p.id);
           assert.equal(await q('main h1').first().innerText(),p.name,p.id);
           if(p.id==='U01-P01'||p.id==='U01-P02')await shot(p.id);
           opened.push(p.id);
           await back(system+' '+button,route);
         }
       }
       await back(sky+' '+button,'#map');
       assert.ok(await galaxy(key).isVisible(),'Back lost '+u.name);
     }
   }
   if(touch){
     assert.equal(await page.evaluate(()=>window.VectorGuildBack()),true,'Back from final sector');
     await galaxy('mathematics').waitFor();
     assert.equal(await page.evaluate(()=>window.VectorGuildBack()),false,'Android cannot leave home');
   }
   assert.equal(new Set(opened).size,68);
   assert.deepEqual(new Set(locked),pending);
   assert.deepEqual(await saves(),before,'Map traversal changed progress');
   await page.reload();await ready(sky+' '+button);
   assert.deepEqual(await saves(),before,'Reload changed progress');
   assert.deepEqual(errors,[]);
   console.log('PASS',name,viewport,opened.length,'playable',locked.length,'locked, Back, curriculum and three saved records');
 }catch(e){
   const state=await page.evaluate(()=>({entries:history.length,location:document.body.dataset.location})).catch(()=>null);
   console.error(name,page.url(),state,errors.slice(0,4));await shot('failure').catch(()=>{});throw e;
 }finally{await page.close()}
}
// The start prompt must leave the galaxies alone. Measure every sector in a new
// profile, then record each kind of earlier work and look for it again.
async function doorway(browser,url){
 const first='#study/U01-P02-C01-T01';
 for(const [width,height,shown] of [[390,844,true],[320,640,true],[1280,800,true],[740,360,false]]){
   const touch=width<1000,size=width+'x'+height;
   const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,serviceWorkers:'block',reducedMotion:'reduce'});
   try{
     const page=await context.newPage(),errors=[],q=s=>page.locator(s),hit=el=>touch?el.tap():el.click();
     page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
     await page.route('**/*',r=>r.request().url().startsWith(url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
     const map=async()=>{
       await page.goto(url+'learn.html#map');await page.reload();
       await q(sky+' '+button).first().waitFor();await q(sky+' canvas.mcs-cosmos[data-renderer]').waitFor();
       await page.evaluate(()=>document.fonts.ready);
     };
     await map();
     const prompt=q('a.mc-first');
     assert.equal(await prompt.count(),1,size);
     assert.equal(await prompt.isVisible(),shown,size+' start prompt visibility');
     assert.equal(await prompt.getAttribute('href'),first);
     for(let sector=0;sector<3;sector++){
       await hit(q('button[data-sector="'+sector+'"]'));
       await page.waitForFunction(n=>document.querySelector('button[data-sector="'+n+'"]').getAttribute('aria-pressed')==='true'&&
         document.querySelectorAll('.mcs-atlas button.mcs-planet').length===5,sector);
       await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
       await page.screenshot({path:path.join(out,'first-'+size+'-'+sector+'.png')});
       const state=await page.evaluate(()=>{
         const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom}};
         const el=document.querySelector('a.mc-first'),a=box(el),clash=[];
         const parts=[...document.querySelectorAll('.mcs-atlas button.mcs-planet')].flatMap(n=>
           [['target',n],['galaxy',n.querySelector('.mcs-zone')],['label',n.querySelector('.mcs-name')]].map(([k,e])=>[n.dataset.planet+' '+k,box(e)]));
         for(const [i,e] of [...document.querySelectorAll('.mast nav,.mc-picker')].entries())parts.push(['chrome '+i,box(e)]);
         for(const [name,b] of parts)if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>0&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>0)clash.push([name,b]);
         const top=document.elementFromPoint((a.left+a.right)/2,(a.top+a.bottom)/2);
         return {a,parts:parts.length,empty:parts.filter(([,b])=>b.right<=b.left||b.bottom<=b.top).map(p=>p[0]),clash,reached:!!top&&el.contains(top),
           overflow:document.documentElement.scrollWidth-innerWidth,inside:a.left>=0&&a.top>=0&&a.right<=innerWidth&&a.bottom<=innerHeight};
       });
       assert.ok(state.overflow<=1,size+' page overflow');
       assert.equal(state.parts,17,size);assert.deepEqual(state.empty,[],size);
       if(!shown)continue;
       assert.deepEqual(state.clash,[],size+' sector '+sector+' start prompt '+JSON.stringify(state.a));
       assert.ok(state.inside&&state.reached,size+' start prompt out of reach '+JSON.stringify(state));
       assert.ok(state.a.bottom-state.a.top>=44,size+' small start prompt');
     }
     // Work saved by any part of the game makes this a return visit.
     for(const [name,hash,act] of [
       ['classic',null,()=>page.evaluate(save=>localStorage.setItem('vector-guild-save-v2',save),classic)],
       ['Statistics','city/cases',async()=>{await hit(q('[data-s=predict][data-value=unsure]'));await q('[data-s=set]').first().waitFor()}],
       ['planet',null,async()=>{
         if(shown)await hit(prompt);else await page.goto(url+'learn.html'+first);
         await q('input[name=idea]').first().check();assert.equal(new URL(page.url()).hash,first);
         await q('input[name=reason]').first().check();
         await hit(q('[data-form=predict] button'));await q('[data-act=guide]').waitFor();
       }]]){
       await page.evaluate(()=>localStorage.clear());await map();
       assert.equal(await prompt.count(),1,size+' cleared profile');
       if(hash)await page.goto(url+'learn.html#'+hash);
       await act();await map();
       assert.equal(await prompt.count(),0,size+' start prompt remains after '+name+' progress');
     }
     assert.deepEqual(errors,[]);
     console.log('PASS start prompt',size,shown?'clear of every galaxy and label, gone after progress':'hidden, gone after progress');
   }finally{await context.close()}
 }
}
(async()=>{
 const server=await serve();let browser;
 try{
   console.log(out);
   browser=await driver.launch({headless:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{})});
   await doorway(browser,server.url);
   await run(browser,server.url,'phone',{width:320,height:700});
   await run(browser,server.url,'desktop',{width:1280,height:840});
 }finally{await browser?.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
