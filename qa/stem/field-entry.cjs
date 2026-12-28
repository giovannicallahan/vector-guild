/* Isolate the index → learn handoff from the catalog. WebKit uses a
   rejecting loopback proxy by default. Set FIELD_ENTRY_MODE=routed to
   diagnose the old interception race, or settled to also await load
   and fonts. Profiles are local fixtures. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const mode=process.env.FIELD_ENTRY_MODE||(engine==='webkit'?'native':'routed'),driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const count=Number(process.env.FIELD_ENTRY_COUNT||30);
const lanes=process.env.FIELD_ENTRY_LANE?[process.env.FIELD_ENTRY_LANE]:['reused','clean'];
assert.ok(lanes.every(x=>x==='reused'||x==='clean'));
assert.ok(['routed','native','settled'].includes(mode)&&Number.isInteger(count)&&count>0&&count<=150);
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/field-entry-'+engine+'-'+mode+'-'));
const report={engine,mode,count,lanes,visits:[],errors:[],failures:[],external:[]};
report.worker=fs.readFileSync(path.resolve(__dirname,'../../game/sw.js'),'utf8').match(/var VERSION='([a-f0-9]+)'/)[1];
const routes=[
 ['#field','.fl-library'],['#field-notes','#field-backup'],
 ['#field-planet/U04-P01','a[href="#field-country/U04-P01-C04"]'],
 ['#field-country/U04-P01-C04','.catalog a[href="#field/M19"]'],
 ['#field/M19','[data-field=M19] [data-form=predict]'],
 ['#field-country/U04-P01-C99','main h1'],['#field-planet/U04-P99','main h1']
];
const checkpoint=()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
const stamp=()=>Math.round(performance.now()),key=u=>u.startsWith('http')?new URL(u).pathname:u;
const critical=u=>/^\/(?:index\.html|learn\.html|stem\/(?:entry|routes|cosmos)\.js)?$/.test(key(u));
const short=u=>u.replace(/^http:\/\/127\.0\.0\.1:\d+\//,'/');
const pending=new Map(),started=new WeakMap();
async function state(p){
 return p.evaluate(()=>({
   href:location.pathname+location.hash,ready:document.readyState,epoch:performance.timeOrigin,
   title:document.title,heading:document.querySelector('main h1')?.textContent,
   hasBody:!!document.body,chars:document.body?.innerText.length,
   scripts:document.scripts.length,routes:!!window.STEMRoutes,entry:window.MiraSTEMEnabled,
   timing:performance.getEntriesByType('navigation').map(n=>[n.domInteractive,n.domContentLoadedEventEnd,n.loadEventEnd]),
   media:[...document.querySelectorAll('video,audio')].map(x=>[x.tagName,x.readyState,x.paused,x.error?.code]),
   changed:['vector-guild-save-v2','genesis-expedition-v1:a','mira-statistics-v1','mira-stem-v1','mira-fields-v1'].filter(k=>localStorage.getItem(k)!==null)
 })).catch(e=>({error:e.message}));
}
function observe(p){
 p.setDefaultTimeout(6000);p.setDefaultNavigationTimeout(6000);
 const signal=(...a)=>{if(p.row)p.row.events.push([stamp()-p.row.start,...a])};
 p.on('framenavigated',f=>{if(f===p.mainFrame())signal('commit',short(f.url()))});
 p.on('pageerror',e=>report.errors.push([p.row?.id,short(p.url()),e.message]));
 p.on('crash',()=>report.errors.push([p.row?.id,'crash']));
 p.on('console',m=>{
   if(m.text().startsWith('entry-observer '))signal(...JSON.parse(m.text().slice(15)));
   else if(m.type()==='error')signal('console',m.text().slice(0,160));
 });
 p.on('request',r=>{
   if(!p.row)return;
   started.set(r,p.row);pending.set(r,p.row.id);
   if(critical(r.url()))signal('request',key(r.url()));
 });
 p.on('response',r=>{
   if(critical(r.url()))signal('response',key(r.url()),r.status());
   if(r.status()>=400)report.errors.push([p.row?.id,r.status(),key(r.url())]);
 });
 p.on('requestfinished',r=>pending.delete(r));
 p.on('requestfailed',r=>{
   pending.delete(r);
   const row=started.get(r);if(!row)return;
   const kind=r.resourceType(),msg=r.failure()?.errorText;
   row.failed[kind]=(row.failed[kind]||0)+1;
   if(critical(r.url())||kind==='media'||/\.(mp4|m4a)$/.test(key(r.url())))row.canceled.push([key(r.url()),msg,p.row?.id]);
 });
}
async function visit(p,server,id,i){
 const [h,selector]=routes[i%routes.length],start=Math.floor(i/routes.length)%2===0?'index.html':'';
 const row=p.row={id,start:stamp(),from:short(p.url()),entry:'/'+start+h,events:[],failed:{},canceled:[]};
 report.visits.push(row);
 try{
   await p.goto(server.url+start+h,{waitUntil:'commit'});
   await p.waitForURL(u=>u.pathname==='/learn.html',{waitUntil:'domcontentloaded'});
   await p.locator('main h1').first().waitFor();
   await p.locator(selector).first().waitFor();
   row.page=await state(p);
   assert.equal(row.page.href,'/learn.html'+h);
   assert.deepEqual(row.page.changed,[]);
   assert.ok(row.events.some(e=>e[1]==='commit'&&e[2]===row.entry),'missing entry document commit');
   assert.ok(row.events.some(e=>e[1]==='commit'&&e[2]===row.page.href),'missing target document commit');
   if(h.endsWith('99'))assert.equal(row.page.heading,'Location unavailable');
   if(mode==='settled'){
     await p.waitForLoadState('load');
     await p.evaluate(()=>document.fonts.ready.then(()=>true));
   }
   row.ms=stamp()-row.start;
 }catch(e){
   row.ms=stamp()-row.start;row.failure=e.message;row.url=short(p.url());
   row.pending=[...pending].map(([r,origin])=>[origin,key(r.url())]);
   row.page=await state(p);report.failures.push(id);checkpoint();
   console.error('Failure',id,row.url,e.message.split('\n')[0],row.page);
   await p.screenshot({path:path.join(out,id+'.png'),timeout:1800}).catch(()=>{});
   await p.waitForTimeout(3400);row.late=await state(p);
 }
 if(i%5===4||row.failure){console.log(id,row.ms,'ms',report.failures.length,'failures');checkpoint()}
}
(async()=>{
 let ctx,active;
 const reject=http.createServer((req,res)=>{report.external.push('HTTP');res.writeHead(403);res.end()});
 reject.on('connect',(_,socket)=>{report.external.push('HTTPS');socket.destroy()});
 await new Promise(r=>reject.listen(0,'127.0.0.1',r));
 const server=await serve(0,(req,res)=>{
   const current=active?.row;
   if(current&&critical(req.url)){
     current.events.push([stamp()-current.start,'server',req.url]);
     res.once('close',()=>current.events.push([stamp()-current.start,'server-end',req.url,res.writableFinished]));
   }
 });
 console.log(out);
 try{
   ctx=await driver.launchPersistentContext(path.join(out,'profile'),{
     headless:true,viewport:{width:320,height:700},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
     ...(mode==='native'?{proxy:{server:'http://127.0.0.1:'+reject.address().port,bypass:'127.0.0.1'}}:{})
   });
   if(mode==='native')ctx.on('request',r=>{
     if(!r.url().startsWith(server.url)&&!/^(blob|data):/.test(r.url()))report.external.push(new URL(r.url()).origin);
   });
   if(mode!=='native')await ctx.route('**/*',async r=>{
     const u=r.request().url();
     if(u.startsWith(server.url)||/^(blob|data):/.test(u)){
       const row=started.get(r.request());
       if(!row||!critical(u))return r.continue();
       row.events.push([stamp()-row.start,'continue',key(u)]);
       await r.continue();
       row.events.push([stamp()-row.start,'continued',key(u)]);
       return;
     }
     report.external.push(new URL(u).origin);return r.abort();
   });
   await ctx.addInitScript(()=>{
     const trace=(evt,...args)=>console.debug('entry-observer '+JSON.stringify([evt,location.pathname+location.hash,performance.timeOrigin,...args]));
     trace('init');
     for(const name of ['DOMContentLoaded','load','pagehide'])addEventListener(name,()=>trace(name));
     addEventListener('error',e=>{if(e.target instanceof HTMLMediaElement)trace('mediaError',e.target.error?.code)},true);
   });
   for(const lane of lanes){
     if(lane==='reused'){active=ctx.pages()[0]||await ctx.newPage();observe(active)}
     for(let i=0;i<count;i++){
       if(lane==='clean'){active=await ctx.newPage();observe(active)}
       await visit(active,server,lane+'-'+String(i+1).padStart(2,'0'),i);
       if(lane==='clean')await active.close();
       if(report.failures.length>=4)break;
     }
     if(lane==='reused')await active.close();
   }
   const media=report.visits.flatMap((row,i)=>row.events.filter(e=>e[1]==='mediaError').map(e=>({
     visit:row.id,document:e[2],ms:e[0],code:e[4],
     priorDocument:!!i&&Math.abs(report.visits[i-1].page?.epoch-e[3])<=1
   })));
   report.mediaErrors=media;
   report.summary={
     verified:report.visits.filter(r=>!r.failure).length,
     oldMediaErrors:media.filter(e=>e.priorDocument).length,
     entryStalls:report.visits.filter(r=>r.failure&&r.events.some(e=>e[1]==='request'&&e[2]==='/learn.html')&&
       !r.events.some(e=>e[1]==='server'&&e[2]==='/learn.html')).map(r=>r.id)
   };
   assert.deepEqual(report.failures,[]);assert.deepEqual(report.errors,[]);assert.deepEqual(report.external,[]);
   report.pass=true;console.log('PASS',report.visits.length,'verified handoffs');
 }finally{
   await ctx?.close();await server.close();reject.close();checkpoint();
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
