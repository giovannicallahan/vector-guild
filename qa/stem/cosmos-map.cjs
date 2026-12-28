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
   assert.equal(await q('.pc-tile:visible,.observatories:visible,.map a.world:visible').count(),0);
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
(async()=>{
 const server=await serve();let browser;
 try{
   console.log(out);
   browser=await driver.launch({headless:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{})});
   await run(browser,server.url,'phone',{width:320,height:700});
   await run(browser,server.url,'desktop',{width:1280,height:840});
 }finally{await browser?.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
