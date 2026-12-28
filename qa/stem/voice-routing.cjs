/* Disposable local browser profiles only. Run once per engine with
   STEM_ENGINE=webkit or chromium and PLAYWRIGHT_PATH. If requested, serve
   the original scripts from STEM_VOICE_BASELINE=76e8353 to reproduce the
   device voice defects. No real device speech, data or external requests. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const root=path.resolve(__dirname,'../..'),serve=require('../preview-site.js');
const out=fs.mkdtempSync(path.resolve(root,'../evidence/voice-routing-'+engine+'-'));
const baseline=process.env.STEM_VOICE_BASELINE||'';
if(baseline)assert.match(baseline,/^[a-f0-9]{7,40}$/);
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-voice-'));
const report={engine,baseline,checks:[],errors:[],unexpected:[]};
function check(name,value,detail){
 report.checks.push({name,pass:!!value,detail});
 if(!value)console.error('FAILED',name,detail);
}
const html='<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="observatory.css"><link rel="stylesheet" href="welcome.css"><link rel="stylesheet" href="mira-briefing.css">'+
 '<link rel="stylesheet" href="fonts.css"><style>*{box-sizing:border-box}</style><body style="background:#0b1734;color:white"><dialog class="mc-welcome"></dialog><div id="lesson"></div><div class="mco" id="player"></div>'+
 ['films/reels','films/statistics/reels','films/mira-verified','observatory','welcome','mira-briefing'].map(file=>'<script src="'+file+'.js"></script>').join('')+
 '<script>window.MCMiraClip="orbit/mira-welcome.mp4"</script>';
function setup(){
 const test=window.test={audio:[],device:[],web:[],duck:[],stops:0,heard:0,ended:0};
 test.original=HTMLMediaElement.prototype.play;
 HTMLMediaElement.prototype.play=function(){
   this.volume=0; // The test never changes system volume.
   if(test.reject){
     const name=test.reject;test.reject='';
     return Promise.reject(new DOMException('Fixture playback failure',name));
   }
   return test.original.call(this);
 };
 test.startWelcome=()=>{
   const dialog=document.querySelector('dialog');dialog.showModal();
   test.welcome=MCWelcome.create(dialog,{finish(){dialog.close()}});
   test.welcome.show();
 };
 test.destroyWelcome=()=>{test.welcome.destroy();document.querySelector('dialog').close()};
 window.VGRadio={duck:on=>test.duck.push(on),display:()=>({reduced:true})};
 window.AndroidSpeech={speak(s){return test.device.push(s)},stop(){test.stops++}};
 Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
   getVoices:()=>[{lang:'en-US',name:'Local',localService:true},{name:'Remote',localService:false,lang:'en-US'}],
   speak(line){test.web.push(line)},cancel(){test.stops++}
 }});
 window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
 test.media=Audio;
 window.Audio=class extends EventTarget{
   constructor(src){super();this.src=src;this.paused=true;this.currentTime=0;this.duration=34;test.audio.push(this)}
   play(){
     if(test.reject){
       const name=test.reject;test.reject='';
       return Promise.reject(new DOMException('Fake audio rejection',name));
     }
     this.paused=false;this.onplaying?.();this.dispatchEvent(new Event('play'));return Promise.resolve();
   }
   pause(){this.paused=true;this.onpause?.();this.dispatchEvent(new Event('pause'))}
 };
 test.bind=(id,extra={})=>{
   test.binding?.destroy();
   const host=document.querySelector('#lesson');
   host.innerHTML='<article class="mission-mentor"><div class="mira-text"><div class="mira-actions"><button id="narrate"></button><button class="mb-voice"></button></div><p role="status"></p></div></article>';
   test.binding=MCMiraBriefing.bind({id,realm:'found',title:'Numbers',src:'voice/found/'+id+'.m4a',transcript:'Read '+id+' with care.',
     button:host.querySelector('#narrate'),voice:host.querySelector('.mb-voice'),status:host.querySelector('[role=status]'),
     autoplay:true,onListen:()=>test.heard++,...extra});
 };
 test.film=(mode,autoplay=false)=>{
   test.cleanup?.();
   const root=document.querySelector('#player');root.replaceChildren();
   const original=MCReels[0];
   const film=mode==='pending'?{...original,id:'pending'}:mode==='stats'?StatisticsFilms.frequency:original;
   test.cleanup=MCObservatory.mountFilm(film,root,autoplay);
 };
 test.state=()=>({
   device:test.device.length,browser:test.web.length,heard:test.heard,playing:test.audio.filter(a=>!a.paused).length,
   text:document.querySelector('#lesson [role=status]')?.innerText,
   transcript:document.querySelector('.mb-reader')?.open,button:document.querySelector('#narrate')?.innerText,
   welcome:document.querySelector('.mcw-audio span')?.innerText,film:document.querySelector('.mco-play')?.innerText,
   warning:document.querySelector('.mco-warning')?.innerText,muted:document.querySelector('#player video')?.muted,
   time:document.querySelector('#player video')?.currentTime,ducked:test.duck.at(-1)
 });
}
async function run(){
 const host=await serve(0,(req,res)=>{
   if(req.url!=='/voice-fixture.html')return false;
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);return true;
 });
 const origin=new URL(host.url).origin;
 let ctx;
 console.log(engine,out);
 try{
   ctx=await driver.launchPersistentContext(profile,{
     headless:true,viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   await ctx.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(['blob:','data:'].includes(u.protocol))return r.continue();
     if(u.origin!==origin){report.unexpected.push(u.origin);return r.abort()}
     if(baseline&&['/welcome.js','/mira-briefing.js','/observatory.js'].includes(u.pathname)){
       const body=execFileSync('git',['show',baseline+':game'+u.pathname],{cwd:root});
       return r.fulfill({status:200,contentType:'text/javascript',body});
     }
     return r.continue();
   });
   const p=ctx.pages()[0];p.setDefaultTimeout(6500);
   p.on('pageerror',e=>report.errors.push([p.url(),String(e),e.stack]));
   await p.goto(host.url+'voice-fixture.html');await p.evaluate(setup);
   const get=selector=>p.locator(selector).first();
   const shot=name=>p.screenshot({path:path.join(out,name+'.png')});
   const state=()=>p.evaluate(()=>test.state());let s;
   const tap=selector=>get(selector).tap();
   await p.evaluate(()=>{test.startWelcome();test.reject='NotAllowedError'});
   await tap('.mcw-audio');s=await state();
   check('welcome autoplay denied still offers Hear Mira without TTS',!s.device&&s.welcome==='Hear Mira',s);
   if(!baseline){
     await p.evaluate(()=>test.reject='NotSupportedError');
     await tap('.mcw-audio');s=await state();
     check('welcome decode failure offers Retry and retains text',!s.device&&s.welcome==='Retry Mira'&&await get('.mcw-copy').isVisible(),s);
     await shot('welcome-retry');
     await tap('.mcw-audio');
     await p.waitForFunction(()=>document.querySelector('.mcw-feed video')?.currentTime>2.9);
     check('welcome retry seeks original clip',await p.evaluate(()=>document.querySelector('.mcw-feed video').src.endsWith('/orbit/mira-welcome.mp4')),await state());
     await p.evaluate(()=>MCMiraVoice.set(false));
     check('welcome stops on mute',!await get('.mcw-feed video').count(),await state());
     await p.evaluate(()=>MCMiraVoice.set(true));
   }
   await p.evaluate(()=>{test.destroyWelcome();test.reject='NotSupportedError';test.bind('q01')});s=await state();
   check('no Android speech substitution',!s.device&&s.transcript&&/Retry Mira/.test(s.button),s);
   await shot('briefing-retry');
   await p.evaluate(()=>{test.binding.destroy();window.AndroidSpeech=null;test.reject='NotSupportedError';test.bind('q02')});s=await state();
   check('no browser speech substitution',!s.browser&&s.transcript,s);
   if(baseline){
     assert.ok(s.device>0&&s.browser>0,'Earlier fallback failed to reproduce');
     console.log('Reproduced earlier automatic device substitutions',s.device,s.browser);return;
   }
   await tap('.mb-reader button');s=await state();
   check('local reader only through labeled action',s.browser===1&&s.playing===0&&await p.evaluate(()=>test.web[0].voice.localService),s);
   await tap('#narrate');s=await state();
   check('recorded retry cancels reader',s.playing===1&&(await p.evaluate(()=>test.stops))===1,s);
   await p.evaluate(()=>{test.reject='NotAllowedError';test.bind('q03')});s=await state();
   check('briefing denial offers Hear Mira',s.playing===0&&/Hear Mira/.test(s.button)&&/Tap Hear Mira/.test(s.text),s);
   await tap('#narrate');
   await p.evaluate(()=>test.audio.at(-1).onerror());
   await p.evaluate(()=>{window.AndroidSpeech={speak(s){return test.device.push(s)},stop(){test.stops++}}});
   await tap('.mb-reader button');s=await state();
   check('explicit Android action only',s.device===1&&s.playing===0,s);
   await p.evaluate(()=>{test.old=MCMiraSpeechDone;test.old(1,false)});
   await tap('.mb-reader button');await p.evaluate(()=>test.old(1,false));s=await state();
   check('older completion cannot end latest reader',s.device===2&&s.ducked&&/device voice/.test(s.text),s);
   await p.evaluate(()=>MCMiraSpeechDone(2,false));
   await tap('#narrate');
   await p.evaluate(()=>{test.reject='NotAllowedError';test.film('original',true)});s=await state();
   check('denied film silences prior cue and offers Hear Mira',!s.playing&&s.film==='Hear Mira'&&!s.ducked,s);
   await shot('movie-gesture');
   await tap('.mco-play');
   await p.waitForFunction(()=>document.querySelector('#player video')?.currentTime>.1);
   await tap('.mco-words summary');await tap('.mco-cue:nth-child(3)');
   await p.waitForFunction(()=>document.querySelector('#player video')?.currentTime>=8);
   await tap('.mco-play');await tap('.mco-speed');s=await state();
   check('film seeks, pauses and changes speed',s.time>=8&&await p.evaluate(()=>document.querySelector('#player video').paused&&document.querySelector('#player video').playbackRate===.75),s);
   await p.evaluate(()=>{test.reject='NotSupportedError'});await tap('.mco-play');s=await state();
   check('film failure retains transcript and retry',s.film==='Retry film'&&await get('.mco-words[open]').isVisible(),s);
   await tap('.mco-play');await p.waitForFunction(()=>document.querySelector('#player video')?.currentTime>.05);
   await p.evaluate(()=>MCMiraVoice.set(false));s=await state();
   check('film mute changes immediately',s.muted&&!s.ducked,s);
   await p.evaluate(()=>{MCMiraVoice.set(true);test.film('pending',true)});
   await p.waitForFunction(()=>document.querySelector('#player video')?.currentTime>.05);
   await tap('.mco-voice');s=await state();
   check('unverified film remains silent with captions',s.muted&&/unfinished/.test(s.warning)&&await get('.mco-sub').isVisible(),s);
   await p.evaluate(()=>test.film('stats'));
   check('Statistics source follows verified cue map',await p.evaluate(()=>document.querySelector('#player video').muted===!MCMiraVerified[StatisticsFilms.frequency.src]),await state());
   const bursts=await p.evaluate(async()=>{
     const live=()=>test.audio.filter(a=>!a.paused).length+[...document.querySelectorAll('video')].filter(v=>!v.paused).length;
     let worst=0;
     for(let i=0;i<20;i++){
       test.bind('round'+i);worst=Math.max(worst,live());
       test.film('original',true);worst=Math.max(worst,live());
       await new Promise(r=>requestAnimationFrame(r));
       document.querySelector('#narrate').click();worst=Math.max(worst,live());
       MCNarration.stop();test.cleanup();
       if(live())throw Error('Active media after stop');
     }
     return {worst,end:live(),ducked:test.duck.at(-1)};
   });
   check('20 alternating lesson and movie starts',bursts.worst===1&&!bursts.end&&!bursts.ducked,bursts);
   await p.evaluate(()=>{
     test.bind('nav-one');window.dispatchEvent(new Event('pagehide'));
   });s=await state();
   check('page hide releases ownership',!s.playing&&!s.ducked,s);
   await p.evaluate(()=>test.binding.destroy());
   // Force a real clip load failure on each live legacy page, then serve the
   // same local file on retry. Only fixture counters can receive speech.
   await p.addInitScript(()=>{
     window.deviceCalls=0;
     window.AndroidSpeech={speak(){window.deviceCalls++;return 1},stop(){}};
     const real=HTMLMediaElement.prototype.play;
     HTMLMediaElement.prototype.play=function(){this.volume=0;return real.call(this)};
     localStorage.setItem('mathcosmos-mira-voice','true');
     localStorage.setItem('mathcosmos-feel',JSON.stringify({sound:false}));
     if(!localStorage.getItem('vector-guild-save-v2')){
       localStorage.setItem('vector-guild-save-v2',JSON.stringify({v:2,intro:true,seed:105,realms:{found:{solved:['q01'],tools:[]}}}));
       localStorage.setItem('mc-mira-intro','1');
       localStorage.setItem('mc-bridge-intro','1');
     }
   });
   const lessons=[
     ['campaign','realm.html?realm=found&mission=q02','/voice/found/q02.m4a'],
     ['voyage','voyage.html?realm=telescopes&mission=v1','/voice/voyages/telescopes/q01.m4a']
   ];
   for(const [kind,url,file] of lessons){
     let fail=true;
     const intervene=route=>fail?route.fulfill({status:404,body:''}):route.continue();
     const match=u=>u.origin===origin&&u.pathname===file;
     await p.route(match,intervene);
     await p.goto(host.url+url);
     await get('#narrate').waitFor();
     if(await get('#narrate').innerText().then(t=>/Hear Mira/.test(t)))await tap('#narrate');
     await p.waitForFunction(()=>document.querySelector('details.mb-reader')?.open);
     const data=await p.evaluate(()=>{
       const reader=document.querySelector('.mb-reader button');
       return {calls:window.deviceCalls,caption:document.querySelector('.mb-reader p').innerText.length,
         retry:document.querySelector('#narrate').textContent,width:document.documentElement.scrollWidth-innerWidth,
         height:reader.getBoundingClientRect().height};
     });
     check(kind+' preserves text, offers retry',!data.calls&&data.caption>40&&/Retry Mira/.test(data.retry)&&data.width<=1&&data.height>=44,data);
     await get('.mb-reader').scrollIntoViewIfNeeded();await shot(kind+'-missing');
     fail=false;await tap('#narrate');
     await p.waitForFunction(()=>document.querySelector('.mb-clock')?.innerText.includes('/'));
     check(kind+' retry plays the local file',!await p.evaluate(()=>window.deviceCalls),await get('.mb-clock').innerText());
     await tap('#narrate');await p.unroute(match,intervene);
   }
   check('local requests only',!report.unexpected.length,report.unexpected);
   check('no asynchronous browser errors',!report.errors.length,report.errors);
   const bad=report.checks.filter(x=>!x.pass);
   console.log(report.checks.length,'checks',bad.length,'failures');
   assert.deepEqual(bad,[]);
 }finally{
   fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(report,null,2)+'\n');
   await ctx?.close();await host.close();
 }
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
