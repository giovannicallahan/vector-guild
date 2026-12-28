/* Offline integration checks for F-01, F-04, F-06 and F-07. All requests to
   synthetic origins are fulfilled from game/ directly. No preview server,
   registered worker, production user profile, network dependency or reviewer. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const tour=require('./statistics-progress.test.js'),{P}=require('./statistics-load.cjs');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const game=path.resolve(__dirname,'../../game');
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/routing-swarm-'+engine+'-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-routing-'));
const result={engine,checks:[],errors:[],requests:0};
const origin=id=>'https://'+id+'.mira.invalid',allowed=new Set();
const serialize=events=>JSON.stringify({v:1,revision:1,events});
function check(name,ok,detail){
 result.checks.push({name,pass:!!ok,detail});
 if(!ok)console.error(name,detail);
}
async function local(route){
 const r=route.request(),u=new URL(r.url());
 if(!allowed.has(u.origin)){result.errors.push(['external request',u.href]);return route.abort()}
 const file=path.resolve(game,'.'+decodeURIComponent(u.pathname));
 if(!file.startsWith(game+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
 result.requests++;
 const range=r.headers().range?.match(/^bytes=(\d+)-(\d*)$/);
 if(!range)return route.fulfill({path:file});
 const data=fs.readFileSync(file),start=Number(range[1]),end=Math.min(data.length-1,Number(range[2]||Infinity));
 if(start>end)return route.fulfill({status:416,headers:{'content-range':'bytes */'+data.length},body:''});
 return route.fulfill({status:206,contentType:file.endsWith('.mp4')?'video/mp4':'audio/mp4',
   headers:{'content-range':'bytes '+start+'-'+end+'/'+data.length,'accept-ranges':'bytes'},body:data.subarray(start,end+1)});
}
function fixture(raw){
 if(raw&&!localStorage.getItem('mira-statistics-v1'))localStorage.setItem('mira-statistics-v1',raw);
 const play=HTMLMediaElement.prototype.play;
 HTMLMediaElement.prototype.play=function(){this.volume=0;return play.call(this)};
 // Hold only the next chosen file and release it after a second action.
 const read=File.prototype.text;
 File.prototype.text=async function(){
   if(window.hold){
     window.hold=false;
     // Capture the original bytes before changing the file at the same path.
     // Chromium otherwise rejects a modified file before the race runs.
     const text=await read.call(this);
     await new Promise(resolve=>window.release=resolve);
     window.release=null;
     setTimeout(()=>window.finished=true,0);
     return text;
   }
   return read.call(this);
 };
}
const predict='[data-s=predict][data-value=unsure]',set='[data-s=set][data-value="1"]';
async function run(ctx,name,hash,events,test){
 allowed.add(origin(name));
 const p=await ctx.newPage();
 p.on('pageerror',e=>result.errors.push([name,e.message,e.stack]));
 p.setDefaultTimeout(6500);
 const q=s=>p.locator(s).first(),tap=s=>q(s).tap(),press=s=>q(s).press('Enter');
 const shot=label=>p.screenshot({path:path.join(out,name+'-'+label+'.png'),scale:'css'});
 const store=()=>p.evaluate(()=>localStorage.getItem('mira-statistics-v1'));
 const live=()=>p.evaluate(()=>StatisticsPlanet.db.state());
 const jump=async(hash,selector)=>{
   await p.evaluate(h=>new Promise(resolve=>{
     if(location.hash===h)return resolve();
     addEventListener('hashchange',()=>requestAnimationFrame(()=>resolve()),{once:true});location.hash=h;
   }),hash);
   if(selector)await q(selector).waitFor();
 };
 const skip=async(label,selector)=>{
   const raw=await store();
   const state=await p.evaluate(async s=>{
     const node=document.querySelector(s),before=location.hash;
     await new Promise(resolve=>{
       addEventListener('hashchange',()=>requestAnimationFrame(()=>resolve()),{once:true});
       location.hash='#content';
     });
     return {before,after:location.hash,same:node?.isConnected&&node===document.querySelector(s),focus:document.activeElement.id};
   },selector);
   check(label+' skip preserves focus, route, element and journal',state.before===state.after&&state.same&&state.focus==='content'&&await store()===raw,state);
 };
 const answer=async()=>{
   for(const k of ['claim','evidence'])await tap('[data-s=answer][data-key='+k+'][data-value="0"]');
 };
 const choose=async(button,file,accept)=>{
   const wait=p.waitForEvent('filechooser');
   const dialog=accept===undefined?null:p.waitForEvent('dialog').then(d=>accept?d.accept():d.dismiss());
   await tap(button);
   await (await wait).setFiles(file);
   if(dialog)await dialog;
 };
 const hold=()=>p.evaluate(()=>{window.hold=true;window.finished=false});
 const paused=()=>p.waitForFunction(()=>typeof window.release==='function');
 const release=async()=>{await p.evaluate(()=>window.release());await p.waitForFunction(()=>window.finished)};
 try{
   await p.addInitScript(fixture,events?serialize(events):null);
   await p.goto(origin(name)+'/learn.html'+hash,{waitUntil:'domcontentloaded'});
   await q('#content > *').waitFor();
   check(name+' is offline',await p.evaluate(()=>!navigator.onLine));
   await test({p,ctx,q,press,tap,shot,store,live,skip,jump,answer,choose,hold,paused,release});
 }catch(e){
   const detail=[name,p.url(),e.stack.slice(0,750)];
   console.error(detail);result.errors.push(detail);await shot('failure').catch(()=>{});
 }finally{await p.close()}
}
async function diagnostic({p,q,tap,press,shot,store,live,skip,jump,answer}){
 const guide='.exam a[href="#city/cases/film"]';
 const absent=async()=>!await p.locator('[data-s=rewatch],video,.mco-play,.buildings,.worked').count();
 await tap('a[href="#test/cases"]');await q(predict).waitFor();
 check('diagnostic only offers a guided exit',await absent()&&await q(guide).isVisible());
 await skip('test prediction',predict);
 await press(predict);await q(set).waitFor();
 check('diagnostic investigation offers no dead control',await absent()&&await q(guide).isVisible());
 const raw=await store();
 await shot('test');await press(guide);await q('.mco-play').waitFor();
 check('guide opens instruction and video',await q('video').isVisible()&&await p.evaluate(()=>document.querySelector('.bench').textContent.includes(StatLessons.catalog.cases.teach)));
 await skip('guided film','video');
 await tap('[data-s=stills]');await tap('[data-s=forward]');
 check('guided stills remain interactive',await q('figure.story').isVisible()&&await q('[data-s=prev]').isEnabled());
 await jump('#city/cases','.worked');
 check('plain city restores normal tools after /film',await q('.buildings').isVisible()&&await q('[data-s=rewatch]').isVisible()&&!await q('.exam').count()&&raw===await store());
 await tap('.buildings a[href="#city/cases/film"]');await q('video').waitFor();
 await tap('[data-s=rewatch]');await q('.worked').waitFor();
 check('Back to the lab replaces /film URL',p.url().endsWith('#city/cases'));
 await skip('returned lab',set);
 await p.reload({waitUntil:'domcontentloaded'});await q('.lesson-title').waitFor();
 check('returned lab reload opens the lab',await q('.worked').isVisible()&&!await q('video').count());
 await jump('#city/cases',set);await tap(set);await answer();await tap('[data-s=check]');
 await tap('[data-s=next]');await tap(predict);await q(set).waitFor();
 const page=(await live()).pages.cases;
 check('prior diagnostic retained and following attempt guided',page.evidence[0]?.diagnostic===true&&page.run.diagnostic===false);
 await jump('#city/variables/film',predict);await tap(predict);await q(set).waitFor();
 check('predict strips /film from a fresh guided city',p.url().endsWith('#city/variables'));
 await skip('prediction to lab',set);await tap(set);await q('[data-s=answer]').waitFor();
 await shot('guided-variables');
}
async function content({p,q,tap,skip,jump,store,shot}){
 await skip('plain lesson',predict);await tap(predict);await q(set).waitFor();
 check('plain lesson prediction still works',await q('.worked').isVisible());
 await jump('#statistics','.directory input');await skip('atlas','.directory input');
 await q('.directory input').fill('cases');
 check('atlas search still works',await q('#locations a[href="#city/cases"]').isVisible());
 await jump('#statistics-films/cases','.mco-play');const raw=await store();
 await skip('film preview','video');
 await tap('.mco-play');await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.06);
 await tap('.mco-play');
 check('preview plays and pauses without awarding credit',await p.evaluate(()=>document.querySelector('video').paused)&&await store()===raw);
 await shot('playing');
}
async function bookmarked({p,q,tap}){
 await q('.mcs-atlas .mcs-planet').waitFor();
 check('direct #content bookmark resolves to the map',p.url().endsWith('#map')&&await p.locator('.mcs-atlas .mcs-planet').count()===5);
 await tap('.mast a[href="#menu"]');await q('.next').waitFor();
 await tap('a[href="#statistics"]');await q('.directory input').waitFor();
 check('bookmarked map opens a working atlas',p.url().endsWith('#statistics'));
}
async function numbers({p,ctx,q,press,tap,shot,store,live,answer}){
 await tap(predict);await tap(set);await q('[data-numeric]').waitFor();
 const number='[data-numeric]',cell=i=>'[data-cell="'+i+'"]',button='[data-s=check]',status='.guide [role=status]';
 for(const [key,input,sign] of [['answer',number,'[data-s=sign]:not([data-field])'],['cell',cell(0),'[data-s=sign][data-field="0"]']]){
   const n=q(input),full='1'.repeat(32);
   await n.fill(full);const raw=await store();await tap(sign);
   check(key+' overflow preserves journal + DOM',await store()===raw&&await n.inputValue()===full&&await n.evaluate(x=>!x.validity.valid));
   await n.fill('−5');await press(sign);
   check(key+' Unicode minus toggles once',await n.inputValue()==='5');
 }
 await answer();
 const before=JSON.parse(await store()).events.length;
 for(const [field,value] of [[cell(0),'-1e0'],[cell(1),'0e0'],[cell(2),'6e0'],[number,'7e0']]){
   await q(field).fill('');await q(field).pressSequentially(value);
 }
 const parsed=JSON.parse(await store()),tail=parsed.events.slice(before);
 check('multi-digit edits compact by field',tail.length===4&&tail.map(x=>x.value).join(',')==='-1e0,0e0,6e0,7e0',tail);
 check('compacted journal exactly reconstructs live data',JSON.stringify(P.replay(parsed))===JSON.stringify(await live()));
 await q(number).fill('7e-');
 check('incomplete exponent blocks checking',await q(button).isDisabled());
 await q(number).fill('7e0');await tap(button);await q(status).waitFor();
 check('complete exponent graded as a number',(await live()).pages.pairs.run.wrong==='number'&&await q(button).isDisabled());
 await q(number).fill('8');await q(number).fill('7e0');
 await p.reload({waitUntil:'domcontentloaded'});await q(button).waitFor();
 check('edit back clears warning after reload',!await q(status).count()&&await q(button).isEnabled()&&await q(number).inputValue()==='7e0');
 await tap(button);await q(status).waitFor();
 const newer=await ctx.newPage();
 try{
   const raw=await store();
   await newer.goto(origin('numbers')+'/learn.html#city/cases',{waitUntil:'domcontentloaded'});
   await newer.waitForFunction(s=>localStorage.getItem('mira-statistics-v1')!==s,raw);
 }finally{await newer.close()}
 const other=await store();
 await q(number).fill('6e0');
 check('stale numeric edit retains feedback and cannot overwrite another tab',await q(status).isVisible()&&await q(button).isDisabled()&&await q(number).inputValue()==='7e0'&&other===await store()&&/another tab/i.test(await q('#issue').innerText()));
 await shot('conflict');
 await p.reload({waitUntil:'domcontentloaded'});await q(number).fill('6e0');await tap(button);await q('.result').waitFor();
 check('exponents correct in practical and numeric fields',(await live()).pages.pairs.evidence.at(-1)?.correct);
}
async function notebook({p,q,store,live,jump,choose,hold,paused,release,shot}){
 const fn=path.join(out,'statistics-atlas.json'),button='[data-s=import-stat]',raw=await store();
 const backup=id=>serialize([{type:'visit',id,time:999}]);
 fs.writeFileSync(fn,backup('cases'));
 await choose(button,fn,false);
 check('cancel leaves picker reusable and save intact',await q('#stat-file').inputValue()===''&&raw===await store());
 await choose(button,fn,true);await q('#importResult').filter({hasText:'Statistics restored'}).waitFor();
 check('same file succeeds on second pick',(await live()).current==='cases');
 await shot('same-file');
 const before=await store();
 fs.writeFileSync(fn,backup('variables'));
 await hold();await choose(button,fn,true);await paused();
 fs.writeFileSync(fn,'{');
 await choose(button,fn,true);await q('#importResult').filter({hasText:'Incompatible'}).waitFor();await release();
 check('newer bad notebook supersedes older slow valid restore',before===await store()&&await q('#stat-file').inputValue()===''&&/Incompatible/.test(await q('#importResult').textContent()));
 fs.writeFileSync(fn,backup('variables'));
 await hold();await choose(button,fn,true);await paused();await jump('#map','.mcs-atlas .mcs-planet');await release();
 check('detached restore ignored with no stray feedback',before===await store()&&!await q('#importResult').count());
 await jump('#notebook',button);await choose(button,fn,true);await q('#importResult').filter({hasText:'Statistics restored'}).waitFor();
 check('same repaired notebook after navigation can be loaded',(await live()).current==='variables');
}
function project(){
 const events=tour({quiet:true,current:true}).events;
 const add=value=>events.push({id:'capital15',type:'project',time:10000+events.length,value});
 const edit=o=>Object.entries(o).forEach(([key,value])=>add({type:'edit',key,value}));
 edit({target:'both',unit:'person',exclude:'declared',sign:'negative'});add({type:'advance',rehearsal:2});
 for(const index of [1,2,3])add({type:'view',index});
 edit({timeMethod:'within',binaryMethod:'logit',contrast:'9.344e0',threshold:'unclear',rival:'order',fresh:'positive',check:'different'});
 add({type:'advance'});edit({source:'cars',question:'What is the slope?',plan:'Fit distance to speed via OLS.',rule:'Check source pairs.',method:'slope'});
 add({type:'advance'});edit({audit:'Twelve pairs.',estimate:String(StatProject.results({source:'cars',method:'slope'}).estimate)+'e0',scope:'bounded',figure:'second',
   analysis:'The archive is a small excerpt.',limits:'Low speeds only.',recipe:'Regress y on x with intercept.'});
 add({type:'advance'});edit({response:'Observed speeds run from 4 to 12 mph.'});add({type:'advance'});
 const pending=P.replay(JSON.parse(serialize(events))).project;
 assert.equal(pending.status,'pending');
 return {events,review:{reference:StatProject.reference(pending),reviewer:'Synthetic QA',independent:true,scores:Array(6).fill(2),
   evidence:['question','method','evidence','uncertainty','reproducible','communication'],comment:'Synthetic exercise.',critiqueAccepted:true}};
}
function inProgress(events,key){
 const n=events.findIndex(e=>e.type==='project'&&e.value.key===key);
 const stop=events.findIndex((e,i)=>i>n&&e.type==='project'&&e.value.type==='advance');
 assert(n>0&&stop>n);
 return {events:events.slice(0,stop).filter((_,i)=>i!==n),answer:events[n].value.value};
}
async function exponential({p,q,store,tap,live},key,answer,expected){
 const field='[data-pfield="'+key+'"]';
 const before=JSON.parse(await store()).events.length;
 await q(field).pressSequentially(answer);
 const journal=JSON.parse(await store());
 check(key+' multi-digit input compacted',journal.events.length===before+1&&journal.events.at(-1).value.value===answer);
 await p.reload({waitUntil:'domcontentloaded'});
 check(key+' exponent restored after reload',await q(field).inputValue()===answer);
 await tap('[data-p=advance]');
 check(key+' validation accepts scientific notation',(await live()).project.status===expected);
}
async function conflict({p,q,ctx,store,live,choose,hold,paused,release,shot},review){
 const fn=path.join(out,'other-review.json');
 fs.writeFileSync(fn,JSON.stringify(review));
 await hold();await choose('input[data-review]',fn);await paused();
 const raw=await store();
 const other=await ctx.newPage();
 try{
   await other.goto(origin('conflict')+'/learn.html#city/cases',{waitUntil:'domcontentloaded'});
   await other.waitForFunction(s=>localStorage.getItem('mira-statistics-v1')!==s,raw);
 }finally{await other.close()}
 const saved=await store();await release();
 const info={banner:await q('#issue').textContent(),local:await q('[data-pmessage]').textContent()};
 check('other tab prevents stale award and protects newer save',(await live()).project.status==='pending'&&saved===await store()&&/another tab/i.test(info.banner),info);
 check('valid review facing a tab conflict is not blamed for malformed input',!/check the submission reference/i.test(info.local),info);
 await shot('message');
}
async function rubric({p,q,store,live,jump,choose,hold,paused,release,shot},review){
 const fn=path.join(out,'review.json'),picker='input[data-review]',message='[data-pmessage]';
 const pending=async()=>{const s=await live();return s.project.status==='pending'&&!s.pages.capital15.earned};
 const upload=async data=>{fs.writeFileSync(fn,data);await choose(picker,fn)};
 const reject=()=>q(message).filter({hasText:'Review rejected'}).waitFor();
 const raw=await store();
 check('exponential contrast and estimate open pending report',await pending());
 await upload('{');await reject();
 check('malformed review leaves picker reusable',await q(picker).inputValue()===''&&await pending()&&raw===await store());
 await hold();await upload(JSON.stringify(review));await paused();await jump('#map','.mcs-atlas .mcs-planet');await release();
 check('late review after navigation cannot award progress',await pending()&&raw===await store());
 await jump('#city/capital15',picker);
 await hold();await upload(JSON.stringify(review));await paused();
 await upload(JSON.stringify({...review,reference:'earlier-draft'}));await reject();await release();
 check('newer stale review supersedes older slow valid review',await pending()&&raw===await store()&&await q(picker).inputValue()==='');
 await shot('stale');
 await upload(JSON.stringify(review));await p.waitForFunction(()=>StatisticsPlanet.db.state().project.status==='defended');
 await p.reload({waitUntil:'domcontentloaded'});await q('.portfolio').waitFor();
 const s=await live();
 check('corrected review at same path accepted once and reloaded',s.project.status==='defended'&&s.project.reviews.length===1&&s.pages.capital15.earned);
 await shot('accepted');
}
(async()=>{
 console.log(engine,out);
 const ctx=await driver.launchPersistentContext(profile,{headless:true,offline:true,viewport:{width:360,height:780},
   isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
 });
 try{
   result.version=ctx.browser()?.version();
   await ctx.route('**/*',local);
   await run(ctx,'diagnostic','#diagnostic/01',null,diagnostic);
   await run(ctx,'content','#city/cases',null,content);
   await run(ctx,'bookmarked','#content',null,bookmarked);
   await run(ctx,'numbers','#city/pairs',tour({before:'pairs',current:true}).events,numbers);
   await run(ctx,'notebook','#notebook',null,notebook);
   const {events,review}=project();
   for(const [key,expected] of [['contrast','proposal'],['estimate','defense']]){
     const f=inProgress(events,key);
     await run(ctx,key,'#city/capital15',f.events,args=>exponential(args,key,f.answer,expected));
   }
   await run(ctx,'rubric','#city/capital15',events,args=>rubric(args,review));
   await run(ctx,'conflict','#city/capital15',events,args=>conflict(args,review));
   console.log(result.checks.length,'checks,',result.checks.filter(c=>!c.pass).length,'failed,',result.errors.length,'errors');
   assert.deepEqual(result.errors,[]);
   assert.deepEqual(result.checks.filter(c=>!c.pass).map(c=>c.name),[]);
 }finally{
   fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2)+'\n');
   await ctx.close();
 }
})().catch(e=>{console.error(e.stack.slice(0,780));process.exitCode=1});
