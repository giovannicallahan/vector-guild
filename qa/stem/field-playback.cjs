/* Test the actual Frequency lesson in clean profiles via local server.
   STEM_ENGINE=chromium|webkit PLAYWRIGHT_PATH=... node qa/stem/field-playback.cjs
   A silent output bus after each media element keeps the native volume
   controls and native play/pause events live without changing system sound. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright'),serve=require('../preview-site');
const engine=process.env.STEM_ENGINE||'chromium';
assert.ok(['chromium','webkit'].includes(engine));
const dest=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/field-playback-'+engine+'-'));
const report={engine,checks:[],errors:[],steps:[],unexpected:[],unavailable:[]};
function check(name,pass,value){
  report.checks.push({name,pass:!!pass,value});
  if(!pass)console.error('FAILED',name,JSON.stringify(value).slice(0,500));
}
function probe(noBus){
  const t=window.meter={events:[],sources:[],reject:'',devices:0};
  window.AndroidSpeech={speak(){t.devices++;return 1},stop(){}};
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
    speak(){t.devices++},cancel(){},getVoices:()=>[]
  }});
  const native=HTMLMediaElement.prototype.play;
  if(noBus){
    // Timing control only. Silence native output without a Web Audio node.
    const key=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'volume');
    Object.defineProperty(HTMLMediaElement.prototype,'volume',{...key,set(){key.set.call(this,0)}});
  }
  const nameOf=e=>(e.currentSrc||e.src).split('/').pop().split('?')[0].replace(/\.(m4a|mp4)$/,'');
  let graph,bus;
  function observe(el){
    if(t.sources.some(s=>s.el===el))return;
    if(!noBus&&!graph){
      graph=new AudioContext();
      bus=graph.createGain();bus.gain.value=0;bus.connect(graph.destination);
    }
    // A fresh node per media element keeps audio muted downstream, including
    // after the WebKit player changes the element's volume during playback.
    const source=graph?.createMediaElementSource(el);
    source?.connect(bus);
    if(noBus)el.volume=0;
    const id=nameOf(el);
    const note=event=>t.events.push({id,event,when:Math.round(performance.now()),vol:el.volume,
      at:el.currentTime,film:document.querySelector('video')?.currentTime,muted:el.muted});
    for(const event of ['playing','pause','waiting','ended','error','seeking','seeked'])el.addEventListener(event,()=>note(event));
    t.sources.push({el,id,note,source});
  }
  t.live=()=>t.sources.filter(s=>!s.el.paused&&!s.el.ended)
    .map(s=>({id:s.id,at:s.el.currentTime,vol:s.el.volume,muted:s.el.muted,loop:s.el.loop}));
  HTMLMediaElement.prototype.play=function(){
    observe(this);
    const {id,note}=t.sources.find(s=>s.el===this);
    if(t.reject===id){t.reject='';note('blocked');return Promise.reject(new DOMException('Denied for test','NotAllowedError'))}
    note('requested');
    if(graph?.state==='suspended')graph.resume().catch(()=>{});
    const promise=native.call(this);
    promise.catch(err=>note('rejected-'+err.name));
    return promise;
  };
}
async function run(){
  const absent=new Set();
  const host=await serve(0,(req,res)=>{
    const file=req.url.split('?')[0];
    if(!absent.has(file))return false;
    report.unavailable.push(file);res.writeHead(503,{'Cache-Control':'no-store'});res.end();return true;
  });
  let ctx,p;
  try{
    console.log(dest);
    ctx=await pw[engine].launchPersistentContext(path.join(dest,'profile'),{
      headless:true,hasTouch:true,isMobile:true,viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block',
      ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--disable-background-networking','--mute-audio','--enable-unsafe-swiftshader']}:{}),
    });
    await ctx.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(['blob:','data:'].includes(url.protocol)||url.origin===new URL(host.url).origin)return route.continue();
      report.unexpected.push(url.origin);return route.abort();
    });
    p=ctx.pages()[0]||await ctx.newPage();
    report.browser=p.context().browser()?.version();
    p.on('pageerror',e=>report.errors.push(String(e)+' '+e.stack));
    const noBus=process.env.STEM_EARLY_PAUSE==='native';
    report.early=process.env.STEM_EARLY_PAUSE||'off';
    p.setDefaultTimeout(6500);await p.addInitScript(probe,noBus);
    // The soundtrack has its own test, tabs-sound.cjs. Every sound counted here belongs to the lesson.
    await p.addInitScript(()=>localStorage.setItem('mathcosmos-radio',JSON.stringify({enabled:false})));
    const q=s=>p.locator(s).first(),tap=s=>q(s).tap(),text=s=>q(s).innerText();
    const shot=key=>p.screenshot({path:path.join(dest,key+'.png'),scale:'css'});
    const wait=ms=>p.waitForTimeout(ms);
    const checkState=async name=>{
      const snapshot=await p.evaluate(()=>({route:location.hash,events:meter.events.splice(0),live:meter.live(),devices:meter.devices,
        hear:document.querySelector('[data-hear]')?.innerText,caption:document.querySelector('[data-cue] p')?.innerText,
        message:document.querySelector('[data-cue] small')?.textContent,main:document.querySelector('.callout[role=status]')?.innerText,
        overflow:document.documentElement.scrollWidth-innerWidth}));
      report.steps.push({name,...snapshot});
      return snapshot;
    };
    const active=(s,id)=>s.live.find(x=>x.id===id);
    const started=(s,id)=>s.events.filter(e=>e.id===id&&e.event==='playing');
    const close=(x,y)=>Math.abs(x-y)<.002;
    const deny=id=>p.evaluate(x=>{meter.reject=x},id);
    const waitForFilm=t=>p.waitForFunction(t=>document.querySelector('video')?.currentTime>t,t);
    const waitForSound=id=>p.waitForFunction(id=>meter.live().some(e=>e.id===id&&e.at>.05),id);
    const open=()=>tap('#mc-sound'),done=()=>tap('.mc-mix form button'),toggle=()=>tap('.mc-mix [name=enabled]');
    const level=(key,value)=>q('.mc-mix [name='+key+']').fill(String(value));
    const mixer=()=>p.evaluate(()=>{
      const panel=document.querySelector('.mc-mix');
      return {width:panel.scrollWidth-panel.clientWidth,controls:[...panel.querySelectorAll(':scope > label input')].map(el=>[el.labels[0].innerText,el.type==='range'?Number(el.value):el.checked]),
        links:panel.querySelectorAll('details a').length,open:panel.open};
    });
    const film='.mco-play',hint='frequency-hint',success='frequency-success',hear='[data-hear]';
    const rewind=async()=>{
      if(!await q('.mco-words[open]').count())await tap('.mco-words summary');
      await tap('.mco-cue');await p.waitForFunction(()=>document.querySelector('video').currentTime<.8);
    };
    await p.goto(host.url+'learn.html#statistics-films/frequency');
    await q(film).waitFor();
    if(noBus||report.early==='bus'){
      await tap('.mco-speed');await tap(film);await waitForFilm(1.2);
      await earlyPause();
      assert.ok(report.checks[0].pass);
      return;
    }
    await open();
    let m=await mixer(),s;
    check('Four named audio controls with separate channels',m.open&&m.width<=1&&m.controls.length===4&&m.controls.every(([name])=>name.length)&&m.links===12,m);
    await level('voice',40);await level('ambient',65);await level('effects',30);
    await shot('01-mix');await tap('.mc-mix summary');
    m=await mixer();check('Six source and license pairs fit',m.links===12&&m.width<=1,m);
    await done();await p.reload();await open();m=await mixer();
    check('Reload retains all gains',m.controls.map(x=>x[1]).join()==='true,40,30,65',m);
    await done();
    await deny('frequency');await tap(film);
    s=await checkState('film denied');
    check('Blocked movie keeps captions and an explicit retry',!s.live.length&&/Hear Mira/.test(await text(film))&&await q('.mco-sub').isVisible(),s);
    await tap(film);await waitForFilm(.4);s=await checkState('opening');
    check('Film, dome and loop start together at the saved levels',
      close(active(s,'frequency')?.vol,.4)&&close(active(s,'open')?.vol,.07*.65)&&close(active(s,'motor')?.vol,.055*.65)&&active(s,'motor')?.loop,s);
    await open();await level('ambient',0);await level('voice',55);
    s=await checkState('live gains');
    check('Live drive mute leaves voice at the selected level',(!active(s,'motor')?.vol)&&close(active(s,'frequency')?.vol,.55),s);
    await level('ambient',65);await done();await waitForFilm(5.1);
    s=await checkState('lock and slide');
    const sync=(id,time)=>started(s,id).length===1&&Math.abs(started(s,id)[0].film-time)<.27;
    check('Lock at 3.95 and slide at 4.60 triggered once on the film clock',
      sync('lock',3.95)&&sync('slide',4.6)&&!active(s,'motor')&&close(started(s,'slide')[0].vol,.16*.30),s);
    await tap(film);await wait(90);s=await checkState('pause');
    check('Pause clears the sound stage',!s.live.length,s);
    await tap('.mco-speed');await rewind();await waitForFilm(.35);
    s=await checkState('rewind from pause');
    check('Jump to zero from pause starts both drive and opening only once',started(s,'open').length===1&&started(s,'motor').length===1,s);
    await tap('.mco-voice');await wait(90);
    s=await checkState('local mute');
    check('Local mute silences film narration',!!active(s,'frequency')?.muted,s);
    await tap('.mco-voice');await wait(180);s=await checkState('local unmute');
    check('Unmute resumes the motor without a second opening',active(s,'motor')&&!started(s,'open').length,s);
    await tap('.mco-cue:nth-child(3)');await waitForFilm(8.2);s=await checkState('jump');
    check('Seek past a cue never starts old effects',!s.live.some(e=>e.id!=='frequency')&&!s.events.some(e=>e.event==='playing'&&e.id!=='frequency'),s);
    await rewind();await waitForFilm(.25);s=await checkState('rewind while playing');
    check('Jump back to zero while playing restores the sound sequence',started(s,'open').length===1&&started(s,'motor').length===1,s);
    await open();await toggle();await done();s=await checkState('global mute');
    check('Hear Mira off silences narration immediately',!!active(s,'frequency')?.muted,s);
    await open();await toggle();await done();s=await checkState('global unmute');
    check('Hear Mira on restores narration when the local player was unmuted',active(s,'frequency')&&!active(s,'frequency').muted,s);
    if(active(s,'frequency')?.muted)await tap('.mco-voice');
    await tap('.mco-voice');await open();await toggle();await toggle();await done();
    s=await checkState('local choice');
    check('Local mute survives changing global Hear Mira',active(s,'frequency')?.muted,s);
    if(active(s,'frequency')?.muted)await tap('.mco-voice');
    await tap(film);await wait(90);await deny('motor');await rewind();await waitForFilm(.4);
    s=await checkState('autoplay denied on drive');
    check('A blocked drive never prevents the film from continuing',s.events.some(e=>e.id==='motor'&&e.event==='blocked')&&active(s,'frequency')&&!active(s,'motor')&&!s.devices,s);
    await waitForFilm(1.15);await tap(film);await wait(180);
    const pausedAt=await q('video').evaluate(v=>v.currentTime);
    await tap(film);await wait(360);
    s=await checkState('resume');
    check('Resuming during movement restores the drive without replaying earlier sounds',pausedAt>1&&active(s,'frequency')?.at>=pausedAt&&active(s,'motor')&&!started(s,'open').length,{pausedAt,s});
    // Stress native pause/resume early in the first second. Record the time
    // before pause, after pause and on the next play request separately.
    async function earlyPause(){
      const trials=[];
      for(const target of [.20,.40,.40,.55,.75,1.1]){
        await tap(film);await wait(90);await deny('motor');await rewind();
        await waitForFilm(target);
        const before=await q('video').evaluate(v=>v.currentTime);
        await tap(film);await wait(90);
        const paused=await q('video').evaluate(v=>v.currentTime);
        await checkState('early pause '+target);
        await tap(film);await wait(350);
        const s=await checkState('early resume '+target);
        trials.push({target,before,paused,atRequest:s.events.find(e=>e.id==='frequency'&&e.event==='requested')?.at,
          after:active(s,'frequency')?.at,openings:started(s,'open').length});
      }
      check('Early pause holds position without a false replay',trials.every(t=>t.paused>=t.before-.01&&t.after>=t.paused-.01&&!t.openings),trials);
    }
    if(process.env.STEM_EARLY_PAUSE==='1')await earlyPause();
    await tap('a[href="#statistics-films"]');await q('#film-count').waitFor();s=await checkState('leave player');
    check('Leaving the player clears video and field sounds',!s.live.length,s);
    // Advance via the existing lesson controls in a clean profile.
    await p.goto(host.url+'learn.html#city/cases');
    await q('[data-s=predict]').waitFor();
    await p.evaluate(require('./depth-path'),'foundations');
    await p.goto(host.url+'learn.html#city/frequency');
    const explore=async name=>{
      await tap('.scope-open');await q('.mc-telescope[open]').waitFor();await wait(100);
      const state=await checkState(name);
      check('Telescope silences '+name,!state.live.length,state);
      await tap('.mc-telescope .split button');await wait(90);
      const after=await checkState('close '+name);
      check('Closing telescope restores focus without resuming '+name,!after.live.length&&await q('.scope-open').evaluate(b=>b===document.activeElement),after);
    };
    await tap(film);await waitForFilm(.25);await explore('film and tracking drive');
    const act=id=>tap('[data-s='+id+']');
    const count=i=>tap('[data-s=count][data-index="'+i+'"][aria-label^=Increase]');
    await tap('[data-s=predict][data-value=agree]');
    await wait(150);s=await checkState('predict');
    check('Prediction slides the cards once',started(s,'slide').length===1,s);
    await count(0);await wait(150);s=await checkState('count');
    check('Count plays one card pickup at the equipment level',started(s,'card').length===1&&close(started(s,'card')[0].vol,.14*.3),s);
    await deny(hint);await act('build');await wait(160);s=await checkState('wrong total, denied');
    check('Wrong total and denied speech leave the transcript and a playable hint',s.caption?.includes('Check each card')&&/Hear Mira/.test(s.hear)&&s.main?.includes('total')&&!active(s,hint),s);
    check('The build switch can finish beneath a hint',started(s,'switch').length===1,s);
    await tap(hear);await waitForSound(hint);s=await checkState('manual retry');
    check('Explicit retry starts one hint',started(s,hint).length===1&&close(active(s,hint)?.vol,.55)&&s.hear==='Stop Mira',s);
    await tap(hear);s=await checkState('stop hint');
    check('Stop button releases feedback',!active(s,hint)&&s.hear==='Hear Mira',s);
    await act('hint');await waitForSound(hint);
    await open();await level('voice',25);s=await checkState('hint gain');
    check('A requested hint respects live level changes',close(active(s,hint)?.vol,.25),s);
    await toggle();await done();s=await checkState('hint mute');
    check('Global mute stops feedback',!active(s,hint)&&s.hear==='Hear Mira',s);
    await tap(hear);s=await checkState('request while muted');
    check('Mute explains why the recording cannot start',!active(s,hint)&&s.message?.includes('muted'),s);
    await open();await toggle();await level('effects',0);await level('voice',0);await done();
    await count(0);await act('build');await wait(150);s=await checkState('zero levels');
    check('Zero equipment and voice levels suppress requests, retaining text',!s.events.some(e=>e.event==='requested')&&!!s.caption,s);
    await open();await level('voice',40);await level('effects',50);await done();
    // A missing offline asset is simulated at the loopback server. The browser
    // cannot recover a stale HTTP response from the isolated context cache.
    const file='/films/statistics/frequency-hint.m4a';
    absent.add(file);await tap(hear);
    await p.waitForFunction(()=>document.querySelector('[data-hear]')?.textContent.includes('Retry'),undefined,{timeout:5700});
    s=await checkState('missing recording');
    check('Missing hint keeps the text and offers Retry without device speech',report.unavailable.includes(file)&&s.message?.includes('unavailable')&&s.caption&&!active(s,hint)&&!s.devices,s);
    await q('[data-cue]').scrollIntoViewIfNeeded();await shot('02-missing');
    absent.delete(file);await tap(hear);await waitForSound(hint);
    await explore('hint');
    await tap(hear);await waitForSound(hint);
    await tap('.crumbs a[href="#statistics"]');await q('.sg-atlas').waitFor();
    s=await checkState('leave hint');check('Route change ends a playing line',!s.live.length,s);
    await p.goBack();await q('[data-s=count]').waitFor();
    for(const i of [0,0,0,0,1,1,2,2])await count(i);
    await act('build');await waitForSound(hint);
    s=await checkState('wrong groups');
    check('Six, two, two earns a distinct explanation plus a single hint',s.main?.includes('groups')&&started(s,hint).length===1,s);
    await tap('[data-s=count][data-index="0"][aria-label^=Decrease]');await count(1);await act('build');
    await q('table').waitFor();await wait(150);s=await checkState('correct groups');
    check('Corrected groups clear the previous hint and show 50%, 30%, 20%',
      !s.caption&&!active(s,hint)&&(await p.locator('tbody td:last-child').allInnerTexts()).join()==='50%,30%,20%',s);
    check('Building bars sounds the switch once',started(s,'switch').length===1,s);
    await act('pin');await tap('[data-s=recover][data-index="2"]');await wait(200);
    s=await checkState('wrong card');
    check('Wrong card keeps the gap explanation without an outdated count prompt',s.main?.includes('gap')&&!active(s,success)&&!s.caption?.includes('each card'),s);
    await tap('[data-s=recover][data-index="5"]');await waitForSound(success);
    s=await checkState('right card');
    check('R6 plays one success recording with its own matching text',started(s,success).length===1&&s.caption?.includes('all ten records')&&close(active(s,success)?.vol,.4),s);
    check('Restoring R6 also plays the card pickup',started(s,'card').length===1,s);
    await q('[data-cue]').scrollIntoViewIfNeeded();await shot('03-success');
    await p.waitForFunction(()=>document.querySelector('[data-hear]')?.innerText==='Hear Mira');
    s=await checkState('completed playback');
    check('Success ends naturally and becomes replayable',s.events.some(e=>e.id===success&&e.event==='ended')&&!s.live.length,s);
    // Turn off networking in this test profile. An already-buffered recording
    // may remain available even with HTTP interception and no service worker.
    await ctx.setOffline(true);await tap(hear);
    await p.waitForFunction(()=>document.querySelector('[data-hear]')?.innerText==='Retry Mira'||
      meter.live().some(e=>e.id==='frequency-success'&&e.at>.05),undefined,{timeout:5700});
    s=await checkState('offline replay');
    check('Offline retains text and plays the cached line or offers a retry',
      !s.devices&&!!s.caption&&(active(s,success)||s.hear==='Retry Mira'),s);
    await ctx.setOffline(false);
    if(active(s,success))await tap(hear);
    await tap(hear);await waitForSound(success);
    await p.locator('[data-s=answer][data-key=claim]').filter({hasText:/A leads after/i}).tap();
    await p.locator('[data-s=answer][data-key=evidence]').filter({hasText:/Restoring A adds/i}).tap();
    await act('check');await q('.result').waitFor();s=await checkState('guided result');
    check('Evidence submission releases playback and respects assisted status',!s.live.length&&!s.devices&&await text('.score i')==='★ 8'&&s.overflow<=1,s);
    check('No unhandled errors or external requests',!report.errors.length&&!report.unexpected.length,{errors:report.errors,unexpected:report.unexpected});
    const failed=report.checks.filter(c=>!c.pass);
    console.log(report.checks.length,'checks,',failed.length,'failed');
    if(failed.length)process.exitCode=1;
  }catch(err){
    report.errors.push(String(err));
    report.last=await p?.evaluate(()=>({route:location.hash,events:window.meter?.events,body:document.body.innerText.slice(-750)})).catch(()=>null);
    throw err;
  }finally{
    fs.writeFileSync(path.join(dest,'result.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
    await ctx?.close();await host.close();
  }
}
run().catch(err=>{console.error(err);process.exitCode=1});
