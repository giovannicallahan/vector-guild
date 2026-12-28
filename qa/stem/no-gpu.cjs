/* Keyboard-only lesson trace. No locator action, pointer, programmatic click,
   focus, scroll, storage writes or model mutations by the test. Open a fresh
   local Chrome profile per viewport. Keep screenshots and the diagnostic log. */
'use strict';
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const preview=require('../preview-site.js');
const id='chemistry.solutions.dilution';
const output=fs.mkdtempSync(path.join(process.env.STEM_KEY_DIR||os.tmpdir(),'keyboard-'));
const act=(type,value)=>'[data-action="'+type+'"]'+(value?'[data-value="'+value+'"]':'');
const readTable=p=>p.locator('table tbody tr').evaluateAll(rows=>rows.map(row=>Array.from(row.cells,c=>c.innerText.trim().replace(/\s+/g,' '))));
const summarize=(list,key)=>Object.fromEntries(Array.from(new Set(list.map(t=>t[key]))).map(k=>[k,list.filter(r=>r[key]===k).length]));

async function trace(base,width,height){
  const ctx=await chromium.launchPersistentContext(path.join(output,'profile-'+width),{
    ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),
    headless:true,chromiumSandbox:true,viewport:{width,height},isMobile:true,hasTouch:true,
    reducedMotion:'reduce',serviceWorkers:'block',
    args:['--mute-audio','--disable-background-networking','--disable-gpu','--disable-webgl']
  });
  const p=ctx.pages()[0]||await ctx.newPage(), events=[], issues=[], checked=[];
  const shot=async name=>p.screenshot({path:path.join(output,width+'-'+name+'.png')});
  const issue=(code,detail)=>issues.push({code,detail});
  p.setDefaultTimeout(8500);
  p.on('pageerror',e=>issue('page-error',e.message));
  const frame=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const step=async label=>{
    await frame();
    const info=await p.evaluate(()=>{
      const e=document.activeElement,b=e.getBoundingClientRect();
      const x=b.left+b.width/2,y=b.top+b.height/2,hit=document.elementFromPoint(x,y);
      const shown=!e.closest('[hidden],[inert]')&&!e.disabled&&e.getClientRects().length>0;
      return {tag:e.tagName,id:e.dataset.action||e.id||e.className||e.tagName,value:e.dataset.value,
        text:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,76),
        shown,hit:!!hit&&e.contains(hit),top:Math.round(b.top),bottom:Math.round(b.bottom),
        overflow:document.documentElement.scrollWidth-innerWidth,scrollY};
    });
    events.push({label,...info});
    if(info.overflow>1)issue('horizontal-overflow',{label,...info});
    if(['A','BUTTON','SUMMARY','INPUT','P'].includes(info.tag)){
      if(!info.shown)issue('hidden-focus',{label,...info});
      if(!info.hit)issue('obscured-focus',{label,...info});
      if(info.top < -1||info.bottom>height+1)issue('clipped-focus',{label,...info});
    }
    return info;
  };
  async function tab(selector,back=false){
    await p.locator(selector).first().waitFor({state:'attached'});
    for(let n=0;n<38;n++){
      if(await p.evaluate(q=>document.activeElement.matches(q),selector)) return;
      const key=back?'Shift+Tab':'Tab';
      await p.keyboard.press(key); await step(key);
    }
    throw new Error('Control unreachable by Tab: '+selector);
  }
  async function key(selector,k='Enter',back=false) {
    await tab(selector,back);await p.keyboard.press(k);
    return step(k+' '+selector);
  }
  async function choice(value,back=false) {
    await key(act('choose',value),'Space',back);
    assert.equal(await p.locator(act('choose',value)).getAttribute('aria-pressed'),'true');
  }
  const rec=()=>p.evaluate(id=>{
    const raw=localStorage.getItem('mira-stem-v1');
    if(!raw)return null;
    const state=MiraNotebook.replay(GenesisDilution,JSON.parse(raw).concepts[id].events);
    return {step:state.step,experiment:state.experiment,solved:state.solved,assistance:state.assistance,
      evidence:state.evidence,discovery:state.discovery,transfer:state.transfer};
  },id);
  const table=async expected=>{
    assert.deepEqual(await readTable(p),expected);
    assert.equal(await p.getByRole('table',{name:'Sample measurements'}).count(),1);
    assert.equal(await p.getByRole('columnheader').count(),4);
    assert.equal(await p.getByRole('rowheader').count(),expected.length);
    assert.equal(await p.locator('[aria-current=step]').count(),1);
  };
  const captureTree=async name=>fs.writeFileSync(path.join(output,width+'-'+name+'.txt'),
    await p.locator('main').ariaSnapshot(),{flag:'wx'});
  try{
    await p.goto(base+'learn.html#lesson/'+id,{waitUntil:'domcontentloaded'});
    await p.locator('.mco-play').waitFor();
    assert.deepEqual(await p.evaluate(()=>{
      const c=document.createElement('canvas');
      return [innerWidth,innerHeight,!c.getContext('webgl')&&!c.getContext('webgl2'),matchMedia('(prefers-reduced-motion: reduce)').matches];
    }),[width,height,true,true]);
    assert.equal(await p.locator('table,.tanks,.guide [data-action=check]').count(),0);
    assert.equal(await rec(),null);
    await p.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
    await key('.mco-seek','ArrowRight');
    await p.waitForFunction(()=>document.querySelector('video').currentTime>0);
    await key('.mco-play','Space');
    await p.waitForFunction(()=>document.querySelector('video').currentTime>.15&&!document.querySelector('video').paused);
    await key('.mco-play','Space');
    assert.equal(await p.locator('video').evaluate(v=>v.paused),true);
    await key('.mco-voice');
    assert.equal(await p.locator('video').evaluate(v=>v.muted),true);
    await key('.mco-cc');
    assert.equal(await p.locator('.mco-sub').isVisible(),false);
    await key('.mco-cc');
    assert.equal(await p.locator('.mco-sub').isVisible(),true);
    await key('.mco-words summary');
    assert.equal(await p.locator('.mco-cue:visible').count(),4);
    await key('.mco-cue:nth-child(2)');
    await p.waitForFunction(()=>document.querySelector('video').currentTime>=4);
    await key('.mco-play','Space',true);
    await shot('01-transcript');
    checked.push('film seek, play, pause, mute, captions and transcript');
    await key(act('stills'),'Enter',true);
    assert.equal(await p.locator('video').count(),0);
    for(let i=0;i<4;i++) {
      if(i){
        const focus=await key(act('next'));
        if (i<3 && focus.id!=='next') {
          issue('still-next-focus',{frame:i+1,focus:focus.id});
          if(i===1)await shot('02-still-focus');
        }
      }
      await p.waitForFunction(()=>document.querySelector('.story img')?.naturalWidth>0);
      const img=p.locator('.story img');
      assert.match(await img.getAttribute('src'),new RegExp('dilution-'+(i+1)+'[.]webp$'));
      assert.ok((await img.getAttribute('alt')).length>12);
      assert.equal(await p.locator('.story figcaption').innerText(),await p.evaluate(n=>MCDilutionReel.cues[n][1],i));
      if(i===0 || i===3)assert.equal(await p.locator('.story button:disabled').count(),1);
    }
    await key('.story summary');
    assert.equal(await p.locator('.story details[open] p').count(),4);
    assert.equal(await rec(),null);
    checked.push('stills, alternatives, transcript, hidden measurements');
    await key(act('predict','yes'));
    await p.locator(act('add')).waitFor();
    assert.equal((await rec()).experiment.prediction,'yes');
    assert.equal((await rec()).solved.length,0);
    const initial=[['Start','100 mL','12 units','12 units']];
    await table(initial);
    assert.equal(await p.locator('.unit').count(),12);
    await key(act('view','3d'));
    await p.locator('.bench .callout[role=status]').waitFor();
    assert.equal(await p.locator('.model3').count(),0);
    assert.equal(await p.locator(act('view','diagram')).getAttribute('aria-pressed'),'true');
    await table(initial);
    await shot('03-no-gpu');
    checked.push('no WebGL, visible fallback, no prediction award');
    await key(act('add'));
    assert.deepEqual(await p.locator('.vessel').evaluateAll(els=>els.map(el=>el.querySelectorAll('.unit').length)),[12,12]);
    assert.equal(await p.locator('.trace .unit').count(),24);
    assert.equal(await p.locator('.trace .unit').first().evaluate(e=>getComputedStyle(e).animationName),'none');
    await key(act('pin'));
    await key(act('reset'));
    await table(initial);
    assert.equal((await rec()).experiment.pin,null);
    await key(act('view','text'));
    await table(initial);
    assert.equal(await p.locator('.model3,.tanks').count(),0);
    await key('.assume summary');
    await shot('04-table');
    await key(act('add'));
    await table([...initial,['Mixed','200 mL','12 units','6 units']]);
    const coach=await p.locator('.guide').innerText();
    if (/\bsymbols?\b/i.test(coach)&&!await p.locator('.unit').count())issue('table-refers-to-hidden-symbols',coach.slice(0,320));
    await key(act('pin'));
    const pinned=[...initial,['Pinned','200 mL','12 units','6 units']];
    await table(pinned);
    await key(act('rewatch'));
    await p.locator(act('return')).waitFor();
    assert.equal(await p.locator('table').count(),0);
    await key(act('return'));
    await table(pinned);
    await key(act('remove'));
    const remaining=[...pinned,['Remaining','100 mL','6 units','6 units']];
    await table(remaining);
    await key(act('compare'));
    await table(remaining);
    checked.push('reset, text-only lab, pin, revisit, remove, compare');
    assert.equal(await p.locator(act('check')).isDisabled(),true);
    await choice('lost');
    assert.equal(await p.locator(act('check')).isEnabled(),true);
    const wrong=await key(act('check'));
    assert.equal((await rec()).discovery,false);
    await shot('05-guided-retry');
    await captureTree('explanation');
    if(wrong.tag!=='P')issue('feedback-not-focused',wrong);
    const correction=await p.locator('.guide').innerText();
    if(/\bsymbols?\b/i.test(correction)&&!await p.locator('.unit').count())issue('retry-refers-to-hidden-symbols',correction.slice(-420));
    await choice('spread',true);
    await key(act('check'));
    await table([['Sample A','100 mL','6 units','Compare'],['Sample B','300 mL','18 units','Compare']]);
    await captureTree('transfer');
    assert.equal((await rec()).step,'transfer');
    assert.equal(await p.locator(act('check')).isDisabled(),true);
    await choice('B');
    assert.equal(await p.locator(act('check')).isDisabled(),true);
    await choice('ratio');
    if(width===320){
      await key(act('hint'));
      await key(act('check'));
      assert.equal((await rec()).discovery,false);
      await key(act('fresh'));
      assert.equal((await rec()).transfer,1);
      const pair=await readTable(p);
      assert.deepEqual(pair.map(row=>row.slice(1,3)),[['150 mL','15 units'],['50 mL','5 units']]);
      await choice('A');
      await choice('ratio');
    }
    await key(act('check'));
    await p.locator('.earned').waitFor();
    assert.equal((await rec()).discovery,true);
    assert.equal((await rec()).solved.length,width===320?3:2);
    assert.equal(await p.locator('.score i').innerText(),'★ 1');
    await captureTree('discovery');
    await tab('.guide a[href="#notebook"]');
    await shot('06-discovery');
    await p.keyboard.press('Enter');
    await p.waitForURL(base+'learn.html#notebook');
    // The Statistics summary and the closed planet list are papers as well.
    const entry='.paper:has(a[href="#lesson/'+id+'"])';
    await key(entry+' details summary');
    const note=await p.locator(entry).innerText();
    assert.match(note,/Prediction\s*·\s*Yes/i);
    assert.match(note,/12 units in 100 mL/);
    assert.match(note,/Independent attempt/i);
    assert.match(note,/With help/i);
    if(width===320)assert.match(note,/transfer-1/);
    await shot('07-notebook');
    await captureTree('notebook');
    assert.equal(await p.evaluate(()=>localStorage.getItem('vector-guild-save-v2')),null);
    checked.push('wrong answer, partial, retry, valid transfer, single discovery, notebook evidence');
    await key('.paper a[href="#lesson/'+id+'"]');
    await p.locator('.earned').waitFor();
    assert.equal((await rec()).discovery,true);
    assert.equal(await p.locator('.score i').innerText(),'★ 1');
    await key(act('rewatch')); await key(act('return'));
    assert.equal(await p.locator('.score i').innerText(),'★ 1');
    checked.push('keyboard return, replay, no duplicate reward');
  }catch(e){
    issue('incomplete',e.stack?.slice(0,940));
    if(!p.isClosed())await shot('failure').catch(()=>{});
  }finally{
    fs.writeFileSync(path.join(output,width+'-trace.json'),JSON.stringify({width,height,checked,issues,events},null,2),{flag:'wx'});
    console.log(width+'×'+height,checked.length+' phases',events.length+' keyboard checks',summarize(issues,'code'));
    if(issues.some(i=>i.code==='incomplete'))console.error(issues.find(i=>i.code==='incomplete').detail);
    await ctx.close();
  }
  return issues.length;
}
(async()=>{
  const server=await preview();
  console.log(output);
  try{
    let count=0;
    for(const [width,height] of [[320,568],[568,320]])count+=await trace(server.url,width,height);
    if(count)process.exitCode=1;
  }finally{await server.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
