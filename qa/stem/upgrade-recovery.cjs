/* Synthetic quota and conflict checks through the real file controls.
   Each notebook uses its own loopback origin. No user's records are read. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const serve=require('../preview-site.js');
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/upgrade-recovery-'+engine+'-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-recovery-'));
const result={engine,profile,checks:[],errors:[]};
const stats=events=>JSON.stringify({v:1,revision:2,events:events.map((e,i)=>({...e,time:1700000000000+i}))});
const visit=id=>({type:'visit',id});
const chem=(value,extra=false)=>{
 const id='chemistry.solutions.dilution';
 return JSON.stringify({v:1,revision:3,current:id,concepts:{[id]:{events:[{type:'predict',value},...(extra?[{type:'add'}]:[])]}}});
};
const fixtures=[
 {name:'Statistics',key:'mira-statistics-v1',file:'#stat-file',trigger:'[data-s=import-stat]',
  large:stats([visit('cases'),{type:'predict',id:'cases',value:'unsure'},{type:'pin',id:'cases'}]),
  small:stats([visit('population')]),other:stats([visit('variables')]),link:'#city/population'},
 {name:'Chemistry',key:'mira-stem-v1',file:'#upload',trigger:'#restore',
  large:chem('unsure',true),small:chem('no'),other:chem('yes'),link:'#lesson/chemistry.solutions.dilution'}
];
const parse=raw=>{if(!raw)return null;const {revision,...data}=JSON.parse(raw);return data};
const same=(a,b)=>JSON.stringify(parse(a))===JSON.stringify(parse(b));
function check(name,label,pass,data){
 result.checks.push({name,label,pass:!!pass,data});if(!pass)console.error(name,label,data);
}
async function test(ctx,fixture){
 const {name,key,file,trigger,large,small,other,link}=fixture;
 const server=await serve(0);
 const open=async()=>{
   const p=await ctx.newPage();p.setDefaultTimeout(7000);
   p.on('pageerror',e=>result.errors.push([name,e.message,e.stack]));
   await p.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(u.origin===new URL(server.url).origin||['blob:','data:'].includes(u.protocol))return r.continue();
     result.errors.push([name,'unexpected request',u.origin]);return r.abort();
   });
   await p.addInitScript(key=>{
     const save=Storage.prototype.setItem;window.__count=0;
     Storage.prototype.setItem=function(k,v){
       if(k===key){
         window.__count++;
         if(window.__quota)throw new DOMException('Simulated full disk','QuotaExceededError');
       }
       return save.call(this,k,v);
     };
   },key);
   await p.goto(server.url+'learn.html#notebook');await p.locator(trigger).waitFor();return p;
 };
 const stored=async p=>p.evaluate(key=>localStorage.getItem(key),key);
 const setQuota=(p,value)=>p.evaluate(q=>window.__quota=q,value);
 const attempt=async(p,data)=>{
   const dialog=p.waitForEvent('dialog').then(async d=>{assert.equal(d.type(),'confirm');await d.accept()});
   const chosen=p.waitForEvent('filechooser');await p.locator(trigger).tap();
   await (await chosen).setFiles({name:'notebook.json',mimeType:'application/json',buffer:Buffer.from(data)});
   await dialog;
   await p.waitForFunction(()=>!!document.querySelector('#importResult')?.textContent.trim());
   await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
   return p.evaluate(file=>({
     message:document.querySelector('#importResult').textContent,issue:document.querySelector('#issue').textContent,
     count:window.__count,empty:!document.querySelector(file).value
   }),file);
 };
 const p=await open();
 try{
   assert.equal(await stored(p),null);
   await setQuota(p,true);
   const first=await attempt(p,large);
   check(name,'memory restore disclosed',first.count===1&&/memory/i.test(first.message)&&/memory/i.test(first.issue)&&first.empty&&(await stored(p))===null,first);
   await p.screenshot({path:path.join(out,name+'-quota.png')});
   await setQuota(p,false);
   const retry=await attempt(p,small);
   check(name,'smaller file persisted after quota',same(await stored(p),small)&&retry.count===2&&!retry.issue&&!/memory|unavailable/i.test(retry.message)&&retry.empty,retry);
   await p.reload();await p.locator(trigger).waitFor();
   const details=p.locator('main details').filter({has:p.locator('a[href="'+link+'"]')}).first();
   if(await details.count()&&!await details.evaluate(node=>node.open))await details.locator('summary').first().tap();
   const target=await p.locator('main section.paper').filter({hasText:'Prediction ·'}).locator('a[href="'+link+'"]').first().isVisible();
   check(name,'survives reload',target&&same(await stored(p),small),{target});
   await setQuota(p,true);
   const prior=await stored(p),held=await attempt(p,large);
   check(name,'quota leaves prior bytes',prior===await stored(p)&&held.count===1,held);
   await setQuota(p,false);
   const exact=await attempt(p,large);
   check(name,'same file retried after quota',same(await stored(p),large)&&exact.count===2&&!exact.issue&&!/memory|unavailable/i.test(exact.message)&&exact.empty,exact);
   await p.reload();await p.locator(trigger).waitFor();
   const previous=await stored(p);
   check(name,'same file survives reload',same(previous,large));
   await setQuota(p,true);
   const pending=await attempt(p,small);
   check(name,'stale-tab fixture held only in memory',pending.count===1&&previous===await stored(p)&&/memory/i.test(pending.message),pending);
   const second=await open();
   const refreshed=await attempt(second,other);
   const newer=await stored(second);
   check(name,'newer tab saved',same(newer,other)&&newer!==previous,refreshed);
   await setQuota(p,false);await p.bringToFront();
   const stale=await attempt(p,small);
   check(name,'stale restore refused with explicit notice',stale.count===1&&await stored(second)===newer&&/another tab|reload/i.test(stale.message),stale);
   const notices=await p.evaluate(()=>{
     const rect=selector=>document.querySelector(selector).getBoundingClientRect();
     const {top,bottom}=rect('#importResult'),banner=rect('#issue');
     return {inline:top>=0&&bottom<=Math.min(innerHeight,banner.top),banner:banner.height>0&&banner.top>=0&&banner.bottom<=innerHeight};
   });
   check(name,'reload instruction visible above fold',notices.inline||(notices.banner&&/reload/i.test(stale.issue)),{...notices,issue:stale.issue});
   await p.screenshot({path:path.join(out,name+'-conflict.png')});
   await p.reload();await p.locator(trigger).waitFor();
   check(name,'newer copy survives both tabs',await stored(p)===newer&&await stored(second)===newer);
   await second.close();
   check(name,'other slots untouched',await p.evaluate(key=>['vector-guild-save-v2','mira-stem-v1','mira-statistics-v1'].filter(k=>k!==key).every(k=>localStorage.getItem(k)===null),key));
 }finally{await p.close();await server.close()}
}
(async()=>{
 console.log(engine,out);
 const ctx=await driver.launchPersistentContext(profile,{
   headless:true,viewport:{width:360,height:780},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
 });
 try{
   for(const f of fixtures)await test(ctx,f);
   console.log('checks',result.checks.length,'failed',result.checks.filter(x=>!x.pass).length);
   assert.deepEqual(result.errors,[]);
   assert.deepEqual(result.checks.filter(x=>!x.pass).map(x=>x.name+' '+x.label),[]);
 }finally{
   fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2)+'\n');
   await ctx.close();
 }
})().catch(e=>{console.error(e.stack.slice(0,580));process.exitCode=1});
