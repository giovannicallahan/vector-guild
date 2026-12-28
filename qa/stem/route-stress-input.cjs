/* Interactive diagnostic, keyboard focus and number-entry regression checks.
   Two isolated local origins with synthetic event histories. No real profiles. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const tour=require('./statistics-progress.test.js'),serve=require('../preview-site.js');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/input-review-'+engine+'-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-diagnostic-'));
const result={engine,profile,checks:[],errors:[]};
function check(name,pass,details){
 result.checks.push({name,pass:!!pass,details});
 if(!pass)console.error(name,details);
}
async function run(ctx,before,route,test){
 const host=await serve(0),p=await ctx.newPage();
 try{
   p.setDefaultTimeout(6000);
   p.on('pageerror',e=>result.errors.push([e.message,e.stack]));
   await p.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(u.origin===new URL(host.url).origin||['blob:','data:'].includes(u.protocol))return r.continue();
     result.errors.push(['unexpected request',u.origin]);return r.abort();
   });
   const history=JSON.stringify({v:1,revision:1,events:tour({before}).events});
   await p.addInitScript(s=>{
     const key='mira-statistics-v1';
     if(!localStorage.getItem(key))localStorage.setItem(key,s);
     const play=HTMLMediaElement.prototype.play;
     HTMLMediaElement.prototype.play=function(){this.volume=0;return play.call(this)};
   },history);
   await p.goto(host.url+'learn.html#'+route);
   const q=s=>p.locator(s).first(),press=s=>q(s).press('Enter'),tap=s=>q(s).tap();
   const shot=name=>p.screenshot({path:path.join(out,name+'.png'),scale:'css'});
   const store=()=>p.evaluate(()=>localStorage.getItem('mira-statistics-v1'));
   async function focus(label,expected){
     const a=await p.evaluate(selector=>{
       const el=document.activeElement,{top,bottom}=el.getBoundingClientRect();
       return {ok:el.matches(selector),name:el.getAttribute('aria-label')||el.outerHTML.slice(0,90),top,bottom,enabled:!el.disabled,visible:top>=-1&&bottom<=innerHeight+1};
     },expected);
     check(label,a.ok&&a.enabled&&a.visible,a);
   }
   await test({p,q,tap,press,shot,store,focus});
   check(before+' within viewport',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }catch(e){
   await p.screenshot({path:path.join(out,before+'-failure.png')}).catch(()=>{});
   throw e;
 }finally{await p.close();await host.close()}
}
async function diagnostic({p,q,tap,press,shot,store,focus}){
 const guided='.exam a[href="#city/frequency/film"]',prediction='[data-s=predict][data-value=unsure]';
 const absent=async()=>await p.locator('[data-s=rewatch],video,.mco-play,.buildings').count()===0;
 await tap('a[href="#test/frequency"]');await q(prediction).waitFor();
 check('diagnostic prediction has visible guide and no player',await absent()&&await q(guided).isVisible());
 await press(prediction);await q('.tally').waitFor();
 check('diagnostic lab has visible guide and no dead rewatch',await absent()&&await q(guided).isVisible());
 const before=await store();
 await shot('diagnostic');await press(guided);await q('.mco-play').waitFor();
 check('visible guide opens lesson with video',p.url().endsWith('#city/frequency/film')&&await q('video').isVisible());
 await tap('.mco-play');await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.08);
 await tap('.mco-play');await shot('guided');
 await p.goBack();await q('.tally').waitFor();
 check('back retains diagnostic and progress',p.url().endsWith('#test/frequency')&&await absent()&&await q(guided).isVisible()&&before===await store());
 const plus=i=>'[data-s=count][data-index="'+i+'"][aria-label^=Increase]',minus='[data-s=count][data-index="0"][aria-label^=Decrease]';
 await press(plus(0));await press(minus);
 await focus('reaching zero moves to Increase for same row',plus(0));
 for(let n=0;n<10;n++)await press(plus(0));
 await focus('reaching maximum moves to Decrease for same row',minus);
 await shot('boundary');
 for(let n=0;n<5;n++)await press(minus);
 for(let n=0;n<3;n++)await tap(plus(1));
 for(let n=0;n<2;n++)await press(plus(2));
 check('tally after input',String(await p.locator('.tally output').allTextContents())==='5,3,2');
 await press('[data-s=build]');await press('[data-s=pin]');
 await focus('pin moves focus to first dropped-record control','[data-s=recover][data-index="2"]');
 await shot('pinned');
 await press('[data-s=recover][data-index="5"]');await press('[data-s=hint]');
 await focus('first hint keeps focus on remaining hint','[data-s=hint]');
 await press('[data-s=hint]');await focus('last hint moves focus to guidance','[data-guidance]');
 await shot('hints');await p.reload();await q('[data-guidance]').waitFor();
 check('diagnostic lab after reload retains guide without rewatch',await absent()&&await q(guided).isVisible()&&!await q('[data-s=hint]').count());
 await tap(guided);await q('.mco-play').waitFor();await tap('[data-s=rewatch]');await q('.tally, [data-guidance]').waitFor();
 check('guided lesson back to lab keeps guidance and closes playback',!await q('video').count()&&await q('[data-guidance]').isVisible());
}
async function numeric({p,q,tap,press,shot,store,focus}){
 await tap('[data-s=predict][data-value=unsure]');await tap('[data-s=set][data-value="1"]');
 const digits='1234567890123456789012345678901';
 for(const [name,input,sign] of [['number','[data-numeric]','[data-s=sign]:not([data-field])'],['cell','[data-cell="0"]','[data-s=sign][data-field="0"]']]){
   const n=q(input),value=()=>n.inputValue(),valid=()=>n.evaluate(x=>x.validity.valid);
   await n.fill(digits+'2');
   const raw=await store();
   await tap(sign);
   check(name+' 32 digits with no room for sign remain intact',await value()===digits+'2'&&!(await valid())&&raw===await store());
   await focus(name+' sign overflow returns focus',input);
   await n.fill('+'+digits);await press(sign);
   check(name+' explicit plus converts to minus in 32 characters',await value()==='-'+digits&&await valid());
   await press(sign);
   check(name+' toggles back to unsigned value',await value()===digits&&await valid());
   await n.fill('−'+digits);await tap(sign);
   check(name+' Unicode minus is removed',await value()===digits&&await valid());
   await press(sign);
   check(name+' 31 digits accept a sign',await value()==='-'+digits&&await valid());
   await shot(name);
 }
 const doc=await store();await p.reload();await q('[data-numeric]').waitFor();
 check('both signed values survive reload',await q('[data-numeric]').inputValue()==='-'+digits&&await q('[data-cell="0"]').inputValue()==='-'+digits&&await store()===doc);
}
(async()=>{
 console.log(engine,out);
 const ctx=await driver.launchPersistentContext(profile,{
   headless:true,viewport:{width:360,height:780},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
 });
 try{
   await run(ctx,'frequency','diagnostic/02',diagnostic);
   await run(ctx,'pairs','city/pairs',numeric);
   console.log('checks',result.checks.length,'failed',result.checks.filter(x=>!x.pass).length);
   assert.deepEqual(result.errors,[]);
   assert.deepEqual(result.checks.filter(x=>!x.pass).map(x=>x.name),[]);
 }finally{
   fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2)+'\n');
   await ctx.close();
 }
})().catch(e=>{console.error(e.stack.slice(0,620));process.exitCode=1});
