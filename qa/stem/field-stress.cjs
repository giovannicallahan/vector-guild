/* Same document throughout a circuit. No user profile, service worker or
   internet. Exercise stock lesson links, mounts, audio and player clocks.
   PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/field-stress.cjs */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const preview=require('../preview-site');
const game=path.resolve(__dirname,'../../game');
const out=fs.mkdtempSync(path.resolve(game,'../../evidence/field-stress-'));
const write=(name,v)=>fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(v,null,2),{flag:'wx'});
const revision=()=>fs.readFileSync(path.join(game,'sw.js'),'utf8').match(/var VERSION='([^']+)'/)[1];
const results={startRevision:revision(),layouts:[],errors:[]};
// Serve the exact same in-memory page and first-party scripts to both
// browser contexts, even when another tester changes files during a tour.
const source=new Map([['/learn.html',fs.readFileSync(path.join(game,'learn.html'))]]);
for(const m of source.get('/learn.html').toString().matchAll(/<script[^>]+src="([A-Za-z0-9_.\/-]+\.js)"/g)){
  if(m[1].includes('..'))throw Error('Outside game');
  source.set('/'+m[1],fs.readFileSync(path.join(game,m[1])));
}
source.set('/shell/vendor/three.min.js',fs.readFileSync(path.join(game,'shell/vendor/three.min.js')));
assert.ok(source.has('/stem/field/player.js'));
results.scripts=Object.fromEntries([...source].map(([file,body])=>[file,require('node:crypto').createHash('sha256').update(body).digest('hex')]));
function frozen(req,res){
  if(!source.has(req.url))return false;
  const body=source.get(req.url);
  res.writeHead(200,{'Content-Type':req.url.endsWith('.html')?'text/html':'text/javascript','Cache-Control':'no-cache','Content-Length':body.length});
  res.end(body);return true;
}
const rendererIds=new Set(['M01','M02','M03','M04','M05','M06','M08','M09','M10','M18','M19','M21']);
const brief=process.argv.includes('--smoke');
const round=n=>Math.round(n*100)/100;
function distribution(a){
  if(!a.length)return null;
  const values=a.slice().sort((x,y)=>x-y),p=q=>round(values[Math.max(0,Math.ceil(q*values.length)-1)]);
  return {count:a.length,median:p(.5),p95:p(.95),max:p(1)};
}

// Weak references keep the observer itself from owning the objects tested.
// No game instances or media streams are stored outside the page.
function instrument(){
  const refs={gl:[],media:[]},known=new WeakSet(),pending=new Set();
  let totalGL=0,totalMedia=0,clears=0,ticks=0,edits=0,started=0,active=null,voice;
  const clean=()=>{for(const k of Object.keys(refs))refs[k]=refs[k].filter(r=>!!r.deref())};
  const realGet=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){
    const gl=realGet.call(this,type,...args);
    if(gl&&/^webgl/.test(type)&&this.closest('.fl-stage')&&!known.has(gl)){
      known.add(gl);refs.gl.push(new WeakRef(gl));totalGL++;
    }
    return gl;
  };
  for(const proto of [window.WebGLRenderingContext?.prototype,window.WebGL2RenderingContext?.prototype]){
    if(!proto)continue;
    const clear=proto.clear;
    proto.clear=function(...args){
      if(known.has(this))clears++;
      return clear.apply(this,args);
    };
  }
  const realPlay=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(...args){
    if(this.src.includes('/films/field/')&&!known.has(this)){
      known.add(this);refs.media.push(new WeakRef(this));totalMedia++;
      if(this.tagName==='AUDIO'&&active){
        const sample=active;
        sample.request=performance.now();voice=new WeakRef(this);
        this.addEventListener('playing',()=>{sample.first=performance.now()},{once:true});
      }
    }
    return realPlay.apply(this,args);
  };
  const realRAF=requestAnimationFrame.bind(window),realCancel=cancelAnimationFrame.bind(window);
  window.requestAnimationFrame=function(callback){
    if(callback.name!=='tick'&&callback.name!=='step')return realRAF(callback);
    const handle=realRAF(t=>{
      pending.delete(handle);ticks++;
      const when=performance.now(),previous=clears;
      callback(t);
      if(active&&active.first&&callback.name==='tick'){
        if(!active.moved&&voice?.deref()?.currentTime>=active.seek+.025)active.moved=when;
        if(active.prev!=null)active.gaps.push(t-active.prev);
        active.prev=t;
        active.cost.push(performance.now()-when);
        if(clears>previous)active.gpuFrames++;
        if(active.id==='M19'||active.id==='M16'){
          const plate=document.querySelector('.fl-shot');
          if(plate?.style.opacity==='1'&&plate.readyState>=3&&!plate.seeking&&!plate.paused){
            active.covered++;
            if(clears>previous)active.coveredDraws++;
          }
        }
      }
    });
    pending.add(handle);return handle;
  };
  window.cancelAnimationFrame=function(token){pending.delete(token);return realCancel(token)};
  document.addEventListener('click',e=>{
    if(e.target?.closest?.('[data-study]'))started=performance.now();
  },true);
  const observer=new MutationObserver(a=>{edits+=a.length});
  function life(){
    clean();
    const gl=refs.gl.map(r=>r.deref()).filter(x=>x&&!x.isContextLost());
    const media=refs.media.map(r=>r.deref()).filter(Boolean);
    const playing=media.filter(m=>!m.paused&&!m.ended);
    return {live:gl.length,detached:gl.filter(g=>!g.canvas.isConnected).length,
      mounted:document.querySelectorAll('.fl-stage [data-renderer="webgl"]').length,
      glRefs:refs.gl.length,mediaRefs:refs.media.length,totalGL,totalMedia,
      audible:playing.filter(m=>!m.muted&&m.volume>0).map(m=>m.src.split('/').pop()),
      clips:playing.filter(m=>m.tagName==='VIDEO').length,
      sources:media.filter(m=>m.hasAttribute('src')).length,
      pending:pending.size,clears,ticks,edits};
  }
  function begin(id,seek){
    const slider=document.querySelector('.fl-controls input');
    const film=document.querySelector('article.fl[data-field]');
    if(film?.dataset.field!==id)throw Error('Incorrect lesson');
    if(seek){
      slider.value=String(seek);
      slider.dispatchEvent(new Event('input',{bubbles:true}));
    }
    active={id,seek,gaps:[],cost:[],gpuFrames:0,covered:0,coveredDraws:0,openMs:performance.now()-started,begin:life()};
    observer.observe(document.querySelector('.fl-over'),{childList:true});
  }
  function finish(){
    observer.disconnect();
    const a=active;
    active=null;
    const slider=document.querySelector('.fl-controls input');
    const snapshot={clock:+slider.value,paused:document.querySelector('.fl-play').getAttribute('aria-label')!=='Pause film',
      fallback:!document.querySelector('.fl-warning').hidden,caption:FieldVoice[a.id].indexOf(document.querySelector('.fl-caption span').textContent),
      renderer:document.querySelector('.fl-stage [data-renderer]')?.dataset.renderer||'svg',
      end:life(),startMs:a.first-a.request,clockMs:a.moved-a.request,elapsed:performance.now()-a.first};
    return {...a,...snapshot};
  }
  window.__fieldStress={begin,finish,life};
}

async function runLayout(browser,host,mobile){
  const label=mobile?'reduced-phone':'desktop',viewport=mobile?{width:390,height:844}:{width:1440,height:1000};
  const entry={label,viewport,visits:[],checkpoints:[],warnings:[]};
  results.layouts.push(entry);
  const ctx=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1,
    serviceWorkers:'block',reducedMotion:mobile?'reduce':'no-preference'});
  try{
    await ctx.route('**/*',r=>{
      if(r.request().url().startsWith(host.url))return r.continue();
      results.errors.push(label+' blocked a request outside loopback');return r.abort();
    });
    await ctx.addInitScript(instrument);
    const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);
    page.setDefaultTimeout(7500);
    page.on('pageerror',e=>results.errors.push(label+' '+e.message));
    page.on('console',m=>{if(/too many active WebGL contexts|context (?:lost|creation failed)/i.test(m.text()))entry.warnings.push(m.text().slice(0,180))});
    const loc=s=>page.locator(s).first(),act=async s=>mobile?loc(s).tap():loc(s).click();
    const life=()=>page.evaluate(()=>__fieldStress.life());
    const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const quiet=l=>!l.live&&!l.mounted&&!l.detached&&!l.sources&&!l.audible.length&&!l.clips&&!l.pending;
    const library=async()=>{
      await act('.fl .crumbs [href="#field"]');
      await loc('.fl-library').waitFor();
      await settle();
      return life();
    };
    async function sample(name){
      await page.waitForTimeout(750);
      // Only collect on the library between circuits. Run two GC cycles
      // to distinguish reclaimed wrappers from active or retained media.
      const before=await cdp.send('Runtime.getHeapUsage');
      for(let i=0;i<2;i++){
        await cdp.send('HeapProfiler.collectGarbage');
        await page.waitForTimeout(90);
      }
      const m=await cdp.send('Runtime.getHeapUsage');
      const dom=await cdp.send('Memory.getDOMCounters');
      const state=await life();
      const snapshot={name,before:before.usedSize,used:m.usedSize,backing:m.backingStorageSize,...dom,...state};
      entry.checkpoints.push(snapshot);
      console.log(label,name,'heap',m.usedSize,'backing',m.backingStorageSize,'nodes',dom.nodes,'listeners',dom.jsEventListeners,
        'live GL',state.live,'pending',state.pending,'sources',state.sources);
      if(!quiet(state))results.errors.push(label+' '+name+' active while in library');
      if(state.glRefs||state.mediaRefs)results.errors.push([label,name,'wrappers retained after GC',state.glRefs,state.mediaRefs]);
      write(label+'-'+name,snapshot);
    }
    const open=async id=>{
      await act('[data-study="'+id+'"]');
      await loc('[data-field='+id+'] .fl-play').waitFor();
      if(rendererIds.has(id)||id==='M07')await loc('.fl-stage [data-renderer]').waitFor();
      await settle();
    };
    await page.goto(host.url+'learn.html#field');
    await loc('.fl-library').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const ids=await page.locator('.fl-library [data-study]').evaluateAll(cards=>cards.map(c=>c.dataset.study));
    assert.deepEqual(ids.slice().sort(),Array.from({length:21},(_,k)=>'M'+String(k+1).padStart(2,'0')));
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),mobile);
    assert.equal(await page.evaluate(()=>localStorage.getItem('mira-fields-v1')),null);
    const route=brief?['M19','M16','M02','M07','M10','M13']:ids;
    await sample('initial');
    for(let pass=0;pass<(brief?2:3);pass++){
      const visits=[];
      for(const [i,id] of route.entries()){
        await open(id);
        const seek=pass<2?(id==='M16'?8:0):[3.7,7.7,11.7][i%3];
        await page.evaluate(([id,t])=>__fieldStress.begin(id,t),[id,seek]);
        await act('.fl-play');
        await page.waitForFunction(t=>+document.querySelector('.fl-controls input').value>t+.08,seek);
        await page.waitForTimeout(pass===0?130:465);
        const v=await page.evaluate(()=>__fieldStress.finish());
        v.pass=pass;
        v.after=await library();
        const issues=[];
        if(!quiet(v.after))issues.push('resources after exit');
        if(v.paused||v.fallback||v.clock<=seek+.08||v.clock>=15.9||!v.gaps.length||!Number.isFinite(v.startMs)||!Number.isFinite(v.clockMs))issues.push('playback');
        if(v.end.audible.length!==1||v.end.audible[0]!==id+'.m4a')issues.push('unexpected audio');
        if(v.end.detached||v.end.live!==v.end.mounted||v.end.live>1||v.end.live!==Number(rendererIds.has(id)))issues.push('context count');
        // M07 deliberately uses a 2D canvas for its fixed validation mosaic.
        const expected=rendererIds.has(id)?'webgl':id==='M07'?'canvas':'svg';
        if(v.renderer!==expected)issues.push('renderer');
        if(Math.abs(Math.floor(v.clock/4)-v.caption)>0&&Math.abs(Math.round(v.clock/4)*4-v.clock)>.06)issues.push('wrong caption');
        if(mobile&&v.end.clips)issues.push('video in reduced motion');
        if(v.coveredDraws)issues.push('draw behind opaque video');
        if(!mobile&&pass<2&&['M19','M16'].includes(id)&&v.end.clips!==1)issues.push('establishing shot absent');
        if(issues.length)results.errors.push([label,pass,id,...issues]);
        entry.visits.push(v);visits.push(v);
      }
      write(label+'-visits-'+pass,visits);
      await sample(pass?'tour-'+pass:'warm');
    }
    const timed=entry.visits.filter(v=>v.pass>0);
    if(!mobile&&!timed.some(v=>v.id==='M19'&&v.covered>0))results.errors.push([label,'never observed opaque video']);
    entry.summary={routes:entry.visits.length,interruptions:entry.visits.filter(v=>!v.paused&&v.clock<16).length,
      maxGL:Math.max(...entry.visits.map(v=>v.end.live)),maxAfter:Math.max(...entry.visits.map(v=>v.after.live)),
      measuredVisits:timed.length,openMs:distribution(timed.map(v=>v.openMs)),firstPlayingMs:distribution(timed.map(v=>v.startMs)),
      firstClockMs:distribution(timed.map(v=>v.clockMs)),
      frameGapMs:distribution(timed.flatMap(v=>v.gaps)),workMs:distribution(timed.flatMap(v=>v.cost)),
      over50ms:timed.flatMap(v=>v.gaps).filter(n=>n>50.5).length,
      largestGaps:timed.map(v=>[v.id,v.pass,round(Math.max(...v.gaps))]).sort((a,b)=>b[2]-a[2]).slice(0,4),
      glFrames:timed.reduce((n,v)=>n+v.gpuFrames,0),
      opaquePondCallbacks:timed.filter(v=>v.id==='M19').reduce((n,v)=>n+v.covered,0),
      coveredDraws:timed.reduce((n,v)=>n+v.coveredDraws,0)};
    const c=entry.checkpoints;
    entry.summary.afterWarmupBytes=c.at(-1).used-c[1].used;
    console.log(label,entry.summary);
    assert.equal(await page.evaluate(()=>localStorage.getItem('mira-fields-v1')),null);
    // A short split view lets the sticky desktop visual scroll fully away.
    if(!mobile)await page.setViewportSize({width:760,height:440});
    await open('M19');
    await act('.fl-next');
    await act('.fl-play');
    await page.waitForFunction(()=>+document.querySelector('.fl-controls input').value>4.21);
    // Distinguish a deliberately playing lesson below the fold from a
    // paused lesson. Measure this behavior separately from route cleanup.
    await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
    await page.waitForTimeout(240);
    const folded=await page.evaluate(()=>document.querySelector('.fl-stage').getBoundingClientRect().bottom<=0);
    const playing=await life();
    await page.waitForTimeout(550);
    const playback=await life();
    entry.playingOffscreen={folded,playing,playback};
    await act('.fl-play');
    await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
    await page.waitForTimeout(360);
    const offscreen=await page.evaluate(()=>document.querySelector('.fl-stage').getBoundingClientRect().bottom<=0);
    const paused=await life();
    await page.waitForTimeout(900);
    const later=await life();
    const left=await library();
    await page.waitForTimeout(800);
    const idle=await life();
    entry.idle={offscreen,paused,later,left,idle};
    if(!folded||!offscreen||paused.ticks!==later.ticks||paused.clears!==later.clears||later.pending||later.audible.length||later.clips)
      results.errors.push([label,'paused offscreen']);
    if(!quiet(left)||!quiet(idle)||left.ticks!==idle.ticks||left.clears!==idle.clears)
      results.errors.push([label,'post-route idle']);
    if(entry.warnings.length)results.errors.push([label,'context warnings']);
  }finally{
    write(label+'-report',entry);await ctx.close();
  }
}
async function main(){
  console.log(out,results.startRevision);
  const host=await preview(0,frozen);let browser;
  try{
    browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,headless:true,
      args:['--mute-audio','--disable-background-networking','--disable-component-update']});
    results.browser=browser.version();
    for(const mobile of [false,true])await runLayout(browser,host,mobile);
    results.endRevision=revision();
    assert.deepEqual(results.errors,[]);
    console.log('PASS',results.layouts.map(x=>x.summary.routes),'mid-film exits');
  }finally{
    await browser?.close();await host.close();write('report',results);
  }
}

async function offscreenProbe(browser,host,engine){
  const entry={engine,version:browser.version(),probes:[]};
  results.layouts.push(entry);
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  try{
    await ctx.route('**/*',r=>r.request().url().startsWith(host.url)?r.continue():r.abort());
    await ctx.addInitScript(instrument);
    const p=await ctx.newPage();p.setDefaultTimeout(8500);
    p.on('pageerror',e=>results.errors.push([engine,e.message]));
    const tap=s=>p.locator(s).first().tap(),snap=()=>p.evaluate(()=>__clockCheck.read());
    const fold=async()=>{
      await p.evaluate(()=>{
        const b=document.querySelector('.fl-stage').getBoundingClientRect();
        scrollTo({top:scrollY+b.bottom+8,behavior:'instant'});
      });
      await p.waitForTimeout(200);
    };
    const restore=async()=>{
      await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await p.waitForTimeout(175);
    };
    await p.goto(host.url+'learn.html#field');
    await p.locator('.fl-library').waitFor();
    await p.evaluate(()=>{
      // Observe the times actually sent to the renderer. Compare them with
      // the precise slider setter value before the DOM rounds to .05 s.
      const mount=GenesisPond.mount,proto=HTMLInputElement.prototype;
      const value=Object.getOwnPropertyDescriptor(proto,'value');
      let calls=0,last=-1,clock=-1,disposed=0,restoring=false,first=null;
      Object.defineProperty(proto,'value',{...value,set(v){
        if(this.closest('.fl-controls'))clock=Number(v);
        return value.set.call(this,v);
      }});
      GenesisPond.mount=function(...args){
        const scene=mount.apply(this,args);
        return {set(x){
          calls++;last=x.time;
          if(restoring){
            restoring=false;
            queueMicrotask(()=>{first={frame:x.time,clock}});
          }
          return scene.set(x);
        },dispose(){disposed++;return scene.dispose()}};
      };
      window.__clockCheck={arm(){restoring=true;first=null},read(){
        const stage=document.querySelector('.fl-stage'),play=document.querySelector('.fl-play');
        const r=stage?.getBoundingClientRect(),b=play?.getBoundingClientRect();
        return {calls,last,clock,disposed,first,button:b?document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('.fl-play')===play:false,
          visible:r?r.bottom>0&&r.top<innerHeight:false,renderer:stage?.querySelector('[data-renderer]')?.dataset.renderer,
          ...__fieldStress.life()};
      }};
    });
    for(const stop of [false,true]){
      const trial={mode:stop?'pause-while-hidden':'resume-while-playing'};entry.probes.push(trial);
      await tap('[data-study=M19]');await p.locator('.fl-play').waitFor();
      await tap('.fl-next');await tap('.fl-play');
      await p.waitForFunction(()=>__clockCheck.read().last>4.18);
      trial.shown=await snap();
      await fold();
      trial.hidden=await snap();
      await p.waitForTimeout(510);trial.held=await snap();
      if(stop){
        await tap('.fl-play');await p.waitForTimeout(140);
        trial.paused=await snap();
      }
      await p.evaluate(()=>__clockCheck.arm());await restore();trial.restored=await snap();
      if(!stop){
        await fold();
        await p.evaluate(()=>document.querySelector('.fl .crumbs [href="#field"]').click());
      }else await tap('.fl .crumbs [href="#field"]');
      await p.locator('.fl-library').waitFor();
      await p.waitForTimeout(160);trial.left=await snap();
      await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await p.waitForTimeout(380);trial.idle=await snap();
      const {hidden:a,held:b,restored:c,left:d,idle:e}=trial;
      const test=(ok,what)=>{if(!ok)results.errors.push([engine,trial.mode,what])};
      test(!a.visible&&!b.visible&&b.button,'stage hidden and button reachable');
      test(b.clock>a.clock+.05&&b.audible.length===1,'narration continues');
      test(a.calls===b.calls&&a.clears===b.clears,'no hidden redraw');
      if(stop)test(!trial.paused.visible&&!trial.paused.audible.length,'paused offscreen');
      test(c.visible&&c.calls>b.calls&&c.first&&c.first.frame===c.first.clock,'exact first restored frame');
      // Subsequent moving frames quantize to 24 Hz. A still must match exactly.
      test(stop?c.last===c.clock:Math.abs(c.last-c.clock)<1/24+.001,'restored frame follows clock');
      test(d.disposed===entry.probes.length&&!d.live&&!d.sources&&!d.pending&&!d.audible.length,'dispose');
      test(e.calls===d.calls&&e.clears===d.clears&&e.ticks===d.ticks&&!e.live&&!e.sources,'idle');
      console.log(engine,trial.mode,'hidden delta',round(b.clock-a.clock),'draws',b.calls-a.calls,
        'first',c.first,'latest',c.last,c.clock,'disposed',e.disposed,'renderer',b.renderer);
    }
  }finally{
    write(engine+'-offscreen',entry);await ctx.close();
  }
}
async function focused(){
  console.log(out,results.startRevision);
  const host=await preview(0,frozen);
  try{
    for(const engine of ['chromium','webkit']){
      const browser=await require(process.env.PLAYWRIGHT_PATH||'playwright')[engine].launch({headless:true,
        ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{} )});
      try{await offscreenProbe(browser,host,engine)}finally{await browser.close()}
    }
    results.endRevision=revision();
    assert.deepEqual(results.errors,[]);
    console.log('PASS offscreen freeze, restoration and disposal');
  }finally{
    await host.close();write('report',results);
  }
}

(process.argv.includes('--offscreen')?focused():main()).catch(e=>{console.error(e);process.exitCode=1});
