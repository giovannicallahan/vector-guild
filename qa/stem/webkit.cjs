/* Isolated browser regression for Chemistry / Solutions. No real profiles or saves.
   PLAYWRIGHT_PATH=/path/to/playwright-core node qa/stem/webkit.cjs
   Set STEM_ENGINE=chromium for a direct comparison using installed Chrome.
   Playwright WebKit is an engine check, not a result for Safari or iOS hardware. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const preview = require('../preview-site.js');
const engine = process.env.STEM_ENGINE || 'webkit';
assert.ok(['webkit','chromium'].includes(engine), 'Use WebKit or Chromium');
const directory = path.resolve(process.env.STEM_EVIDENCE || path.join(__dirname, '../../../evidence'));
fs.mkdirSync(directory, {recursive:true});
const run = fs.mkdtempSync(path.join(directory, 'webkit-' + engine + '-'));
const noteKey = 'mira-stem-v1', lesson = 'chemistry.solutions.dilution';
const anchor = '#lesson/' + lesson;
const initial = ['Start','100 mL','12 units','12 units'];
const mixed = ['Mixed','200 mL','12 units','6 units'];
const pinned = ['Pinned',...mixed.slice(1)];
const after = ['Remaining','100 mL','6 units','6 units'];
const observations = [];
const wait = async (p, selector) => p.locator(selector).first().waitFor({state:'visible'});
const action = (type, value) => '[data-action="' + type + '"]' + (value === undefined ? '' : '[data-value="' + value + '"]');
const rows = p => p.locator('tbody tr').evaluateAll(trs => trs.map(r => Array.from(r.cells,c => c.innerText.trim())));
const saved = p => p.evaluate(key => localStorage.getItem(key),noteKey);
const tap = async (p,type,value) => p.locator(action(type,value)).tap();
const events = async p => JSON.parse(await saved(p)).concepts[lesson].events;
const count = async p => p.locator('main .unit').count();
const stars = async p => Number((await p.locator('.score i').innerText()).match(/[0-9]+/)[0]);

async function exercise(width, height) {
  const server = await preview();
  const profile = path.join(run,'profile-'+width);
  const errors = [];
  const result = {width,height,engine,checks:[],errors};
  observations.push(result);
  const check = text => { result.checks.push(text); console.log(width, text); };
  const mark = async (p,label) => {
    await p.evaluate(async () => {await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
    const layout = await p.evaluate(() => {
      const visible = Array.from(document.querySelectorAll('.lesson button,.lesson input,.lesson summary,.lesson fieldset,.lesson table,main a,nav a'))
        .filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible');
      const name = e => (e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,80);
      const overflow = visible.filter(e=>{
        const r=e.getBoundingClientRect();
        return r.left < -2 || r.right > innerWidth+2 || e.scrollWidth>e.clientWidth+3 && e.clientWidth>0;
      }).map(name);
      const unlabeled = visible.filter(e=>!name(e)).map(e=>e.outerHTML.slice(0,100));
      const skip=document.querySelector('.skip');
      return {width:innerWidth,scroll:document.documentElement.scrollWidth,unlabeled,overflow,
        focus:document.activeElement.tagName,skipTop:skip?.getBoundingClientRect().top,skipFocus:skip===document.activeElement};
    });
    // A full-page capture translates fixed content by the current scroll offset.
    // Capture from the top so an offscreen skip link stays above the image.
    const offset=await p.evaluate(()=>{const at=scrollY;scrollTo(0,0);return at});
    try{
      await p.screenshot({path:path.join(run,width+'-'+label+'.png'),fullPage:true});
    }finally{
      await p.evaluate(top=>scrollTo(0,top),offset);
    }
    result.layouts ??= {};
    result.layouts[label] = layout;
    assert.ok(layout.scroll<=layout.width+1, label+' horizontal overflow '+JSON.stringify(layout));
    assert.deepEqual(layout.unlabeled, [], label+' unlabeled controls');
    assert.deepEqual(layout.overflow, [], label+' clipped controls');
    if(!layout.skipFocus)assert.ok(layout.skipTop<0,'Skip link must be offscreen until focused');
  };
  let ctx,p;
  try {
    ctx = await playwright[engine].launchPersistentContext(profile,{
      headless:true,isMobile:true,hasTouch:true,deviceScaleFactor:1,
      viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference',
      serviceWorkers:'block',
      ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{})
    });
    result.version=ctx.browser()?.version();
    // No background audio. Leave app controls intact for mute/captions tests.
    await ctx.addInitScript(()=>{
      addEventListener('play',e=>{if(e.target instanceof HTMLMediaElement)e.target.muted=true},true);
    });
    ctx.setDefaultTimeout(9000);
    p=ctx.pages()[0] || await ctx.newPage();
    p.on('pageerror',e=>errors.push(String(e)));
    await p.goto(server.url);
    await wait(p,'dialog.mc-welcome .mcw-skip');
    await p.locator('dialog.mc-welcome .mcw-skip').tap();
    await wait(p,'.mcs-atlas .mcs-planet');
    await mark(p,'map');
    await p.locator('.mast a[href="#menu"]').tap();
    await wait(p,'a.world[href="#subject/chemistry"]');
    await mark(p,'menu');
    await p.locator('a.world[href="#subject/chemistry"]').tap();
    await wait(p,'a.course[href="'+anchor+'"]');
    await p.locator('a.course[href="'+anchor+'"]').tap();
    await wait(p,'.lesson video');
    await p.goBack();
    await wait(p,'a.course[href="'+anchor+'"]');
    assert.equal(await p.locator('video').count(),0);
    await p.goForward();
    await wait(p,'.lesson video');
    assert.equal(await p.locator('video').count(),1);
    assert.equal(await p.locator('table').count(),0);
    assert.equal(await saved(p),null);
    assert.equal(await p.getByRole('heading',{name:'Did any dye leave?'}).count(),1);
    for(const label of ['Yes','No','Not sure yet'])assert.equal(await p.getByRole('button',{name:label,exact:true}).count(),1);
    check('map, lesson, Back, Forward and an unscored prediction prompt');

    await p.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
    assert.equal(await p.locator('video').evaluate(v=>v.duration),16);
    await p.locator('.mco-play').tap();
    await p.waitForFunction(()=>document.querySelector('video').currentTime>.32);
    await p.locator('.mco-play').tap();
    assert.ok(await p.locator('video').evaluate(v=>v.paused));
    await p.locator('.mco-words summary').tap();
    assert.equal(await p.locator('.mco-cue').count(),4);
    await p.locator('.mco-cue').nth(1).tap();
    await p.waitForFunction(()=>document.querySelector('video').currentTime>4.5&&document.querySelector('.mco-sub').textContent.includes('Pure water'));
    await p.locator('.mco-play').tap();
    await mark(p,'film');
    const oldVideo=await p.locator('video').elementHandle();
    await tap(p,'stills');
    assert.ok(await oldVideo.evaluate(v=>v.paused&&!v.hasAttribute('src')&&!v.isConnected));
    for(let i=0;i<4;i++){
      await p.waitForFunction(()=>document.querySelector('figure.story img')?.naturalWidth>0);
      assert.ok(await p.locator('figure.story img').getAttribute('alt'));
      assert.match(await p.locator('figure.story img').getAttribute('src'),new RegExp('dilution-'+(i+1)+'\\.webp$'));
      assert.ok(await p.locator('figure.story figcaption').innerText());
      if(i<3)await tap(p,'next');
    }
    assert.ok(await p.locator(action('next')).isDisabled());
    await mark(p,'stills');
    await tap(p,'prev');
    await tap(p,'film');
    assert.equal(await p.locator('video').count(),1);
    assert.equal(await saved(p),null);
    check('film, pause, transcript seek, timed caption, stills and media disposal');

    await tap(p,'predict','yes');
    await wait(p,action('add'));
    assert.deepEqual(await rows(p),[initial]);
    assert.equal(await count(p),12);
    assert.equal(await stars(p),0);
    await mark(p,'start');
    await tap(p,'add');
    assert.deepEqual(await rows(p),[initial,mixed]);
    assert.equal(await count(p),24);
    await mark(p,'mixed');
    await tap(p,'pin');
    assert.deepEqual(await rows(p),[initial,pinned]);
    await p.reload();
    await wait(p,action('remove'));
    assert.deepEqual(await rows(p),[initial,pinned]);
    await tap(p,'view','text');
    assert.deepEqual(await rows(p),[initial,pinned]);
    assert.equal(await count(p),0);
    await tap(p,'remove');
    assert.deepEqual(await rows(p),[initial,pinned,after]);
    const stored=await saved(p);
    await p.setViewportSize({width:height,height:width});
    await mark(p,'landscape');
    await p.setViewportSize({width,height});
    await tap(p,'view','diagram');
    assert.equal(await count(p),18);
    assert.equal(await saved(p),stored);
    await mark(p,'removed');
    check('100/12/12 → 200/12/6 → 100/6/6, pin reload, rotation and table equivalence');

    await tap(p,'view','3d');
    // A narrow canvas can be smaller than the HTML default width of 300 px.
    // Wait for a sized backing store, or an explicit non-GPU fallback.
    await p.waitForFunction(()=>{
      const c=document.querySelector('.model3 canvas');
      return c&&c.height!==150&&c.width>0&&c.height>0 || document.querySelector('[data-value="diagram"][aria-pressed="true"]');
    });
    if(await p.locator('.model3 canvas').count()){
      const canvas=p.locator('.model3 canvas');
      const inspectCanvas=async name=>{
        await canvas.focus();
        await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        return canvas.screenshot({path:path.join(run,width+'-model-'+name+'.png')});
      };
      const home=await inspectCanvas('home');
      await canvas.press('ArrowLeft');
      assert.ok(!home.equals(await inspectCanvas('key')),'ArrowLeft should rotate the sample model');
      await canvas.press('Home');
      assert.ok(home.equals(await inspectCanvas('recenter')),'Home should restore the starting orientation');
      await p.locator('[data-turn="1"]').tap();
      assert.ok(!home.equals(await inspectCanvas('touch')),'Turn right should rotate the sample model');
      await p.locator('[data-turn="0"]').tap();
      assert.ok(home.equals(await inspectCanvas('button-center')),'Center should restore the starting orientation');
      await mark(p,'3d');
      result.graphics='Rendered 3D, tested keyboard and touch controls';
    }else{
      result.graphics='Diagram fallback after unavailable WebGL';
      assert.equal(await count(p),18);
    }
    assert.deepEqual(await rows(p),[initial,pinned,after]);
    assert.equal(await saved(p),stored);
    await tap(p,'view','text');
    await tap(p,'rewatch');
    await wait(p,'video');
    await tap(p,'return');
    assert.deepEqual(await rows(p),[initial,pinned,after]);
    assert.equal(await saved(p),stored);
    await tap(p,'compare');
    assert.ok(await p.locator(action('check')).isDisabled());
    await tap(p,'choose','lost');
    await tap(p,'check');
    assert.match(await p.locator('.guide [role=status]').innerText(),/drain/i);
    assert.equal(await stars(p),0);
    await mark(p,'feedback');
    await tap(p,'reset');
    assert.deepEqual(await rows(p),[initial]);
    assert.equal(await p.locator('.guide [role=status],.guide fieldset,'+action('compare')+','+action('remove')).count(),0);
    assert.equal(await count(p),12);
    assert.equal((await events(p)).at(-1).type,'reset');
    await p.reload();
    await wait(p,action('add'));
    assert.deepEqual(await rows(p),[initial]);
    check('view input, replay, rejected misconception and reset without a stale comparison');

    // A stale second view must not roll back a newer pin, even at the same step.
    const other=await ctx.newPage();
    other.on('pageerror',e=>errors.push(String(e)));
    await other.goto(server.url+'learn.html'+anchor);
    await wait(other,action('add'));
    await p.bringToFront();
    await tap(p,'add');
    await tap(p,'pin');
    const authoritative=await saved(p);
    await other.bringToFront();
    await tap(other,'add');
    await other.waitForFunction(()=>document.querySelector('#issue')?.textContent.includes('another tab'));
    assert.equal(await saved(other),authoritative);
    await other.reload();
    await wait(other,action('remove'));
    assert.deepEqual(await rows(other),[initial,pinned]);
    await other.close();
    await p.bringToFront();
    check('second-tab stale write refused and cured by reload');

    await tap(p,'remove');
    await tap(p,'compare');
    await tap(p,'choose','spread');
    await tap(p,'check');
    await wait(p,action('choose','B'));
    assert.equal(await stars(p),0);
    assert.equal(await p.locator('.guide fieldset legend').count(),2);
    assert.equal(await p.locator('.guide fieldset legend').nth(1).innerText(),'Why do the concentrations match?');
    await tap(p,'choose','B');
    assert.ok(await p.locator(action('check')).isDisabled());
    await tap(p,'choose','ratio');
    assert.ok(await p.locator(action('check')).isEnabled());
    await mark(p,'transfer');
    await p.locator(action('check')).press('Enter');
    await wait(p,'.earned');
    assert.equal(await stars(p),1);
    await mark(p,'discovery');
    await p.locator('.mast nav a[href="#notebook"]').tap();
    await wait(p,'.paper details summary');
    // Statistics keeps its own page above the experiment pages.
    const lessonTitle=await p.evaluate(id=>MiraLessons.find(d=>d.id===id).title,lesson);
    const notebookPage=p.locator('.paper').filter({has:p.locator('h2',{hasText:lessonTitle})});
    assert.equal(await notebookPage.count(),1);
    await notebookPage.locator('details summary').first().tap();
    assert.match(await notebookPage.innerText(),/12 units in 100 mL/);
    await p.reload();
    await wait(p,'.paper details summary');
    assert.equal(await stars(p),1);
    check('partial answer blocked, keyboard submit, one earned discovery and reload');
    assert.deepEqual(errors,[]);
  }catch(e){
    result.failure=String(e);
    if(p&&!p.isClosed()){
      result.lastText=(await p.locator('body').innerText().catch(()=>'')).slice(-1200);
      await p.screenshot({path:path.join(run,width+'-failure.png'),fullPage:true}).catch(()=>{});
    }
    throw e;
  }finally{
    if(ctx)await ctx.close();
    await server.close();
  }
}

(async()=>{
  console.log('Evidence',run);
  for(const [w,h] of [[390,844],[320,568]]){
    try{await exercise(w,h)}catch(e){console.error(e);process.exitCode=1}
  }
  fs.writeFileSync(path.join(run,'results.json'),JSON.stringify(observations,null,2),{flag:'wx'});
  if(!process.exitCode)console.log('PASS',engine,observations.map(r=>[r.width,r.graphics]));
})().catch(e=>{console.error(e);process.exitCode=1});
