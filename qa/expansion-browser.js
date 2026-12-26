/* Local-only layout and navigation sweep. Chrome via Playwright, no app
   install or real player profile. Includes the GPU-free fallback on purpose. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const preview=require('./preview-site.js');
async function run(browser,url){
  const context=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,
    isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
  const errors=[];
  context.on('weberror',e=>errors.push(e.error().message));
  try{
    const p=await context.newPage();
    p.setDefaultTimeout(10000);
    await p.addInitScript(()=>{
      if(localStorage.getItem('vector-guild-save-v2'))return;
      localStorage.setItem('vector-guild-save-v2',JSON.stringify({v:2,seed:42,intro:true,realms:{}}));
      localStorage.setItem('mc-mira-intro','1');localStorage.setItem('mc-bridge-intro','1');
    });
    await p.goto(url+'index.html');
    await p.locator('.mcs-atlas').waitFor();
    const planets=await p.evaluate(()=>VGHacks.worlds.flatMap(([world,,,ids])=>ids.map(id=>({id,world}))));
    const landing=await p.evaluate(async planets=>{
      const warnings=[];
      const frame=()=>new Promise(ok=>requestAnimationFrame(ok));
      const find=s=>document.querySelector(s);
      const wide=s=>[...document.querySelectorAll(s)].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2)
        .map(e=>String(e.className)+' '+e.scrollWidth+'/'+e.clientWidth);
      for(const {id,world} of planets){
        location.hash='planet/'+id;
        for(let j=0;j<30&&!find('.mc-land')?.href.includes('realm='+id+'&');j++)await frame();
        const here=location.hash,land=find('.mc-land');
        if(new URL(land.href).searchParams.get('realm')!==id||find('#mc-title').textContent!==VGHacks.name(id))warnings.push([id,'heading']);
        const links=[...document.querySelectorAll('.mc-neighbours button')];
        if(links.length!==2||links.some(b=>!b.innerText||b.offsetHeight<40))warnings.push([id,'neighbors']);
        find('.mc-experiment').click();await frame();
        if(find('dialog.mclab[open] h2')?.textContent!==MCDiscovery.get(id).title)warnings.push([id,'lab']);
        const bad=wide('.mc-info,.mc-info a,.mc-info button,dialog.mclab,.mclab-body,.mclab-goal,.mclab-actions,.mclab button,.mclab-slider,.mclab-header');
        if(bad.length)warnings.push([id,bad]);
        if(!VectorGuildBack()||location.hash!==here||find('.mclab[open]'))warnings.push([world,id,'exit lab']);
      }
      return warnings;
    },planets);
    console.log(planets.length,'landings and labs on a 320px phone.',landing.length,'warnings',landing.slice(0,12));
    assert.deepEqual(landing,[]);
    const frames=[[320,568],[390,844],[844,390],[768,1024],[1366,768]];
    for(const [width,height] of frames){
      await p.setViewportSize({width,height});
      const clips=await p.evaluate(async()=>{
        const frame=()=>new Promise(ok=>requestAnimationFrame(ok));
        const issues=[];
        for(const [key,,,ids] of VGHacks.worlds){
          location.hash='system/'+key;
          for(let attempt=0;attempt<25&&!document.querySelector('.mcs-planet[data-planet="'+ids[0]+'"]');attempt++)await frame();
          await document.fonts.ready; await frame();await frame();
          const labels=[...document.querySelectorAll('.mcs-name')],boxes=labels.map(n=>{
            // A decorative shadow extends 5px past the label. Measure the text itself.
            const range=document.createRange();range.selectNodeContents(n);
            return range.getBoundingClientRect();
          });
          if(labels.length!==ids.length)issues.push([key,'missing labels']);
          for(const [j,r] of boxes.entries()){
            const tag=labels[j];
            if(!r.height||r.left < -1||r.right>innerWidth+1||r.width>tag.clientWidth+2)issues.push([ids[j],'clipped',r.left,r.right,r.width,tag.clientWidth]);
            boxes.slice(0,j).forEach((b,i)=>{
              if(Math.max(b.left,r.left)<Math.min(b.right,r.right)-1&&Math.max(b.top,r.top)<Math.min(b.bottom,r.bottom)-1)issues.push([ids[j],ids[i],'overlap']);
            });
          }
        }
        return issues;
      });
      console.log(width+'x'+height,'planet labels',clips.length,'warnings',clips.slice(0,10));
      assert.deepEqual(clips,[]);
    }
    await p.setViewportSize({width:390,height:844});
    await p.goto(url+'index.html#sector/beyond');
    await p.locator('.mc-atlas-button').tap();
    assert.equal(await p.locator('.mcg-planet').count(),planets.length);
    await p.locator('.mcg-search input').fill('clock');
    assert.ok(await p.locator('.mcg-planet').count());
    await p.locator('.mcg-search input').fill('NOTHING_MATCHES_THIS');
    assert.ok(await p.locator('.mcg-random').isDisabled());
    await p.getByRole('button',{name:'Show all'}).tap();
    await p.locator('[data-section=lessons]').tap();
    assert.equal(await p.locator('.mcg-total').innerText(),(788+6*(planets.length-19))+' lessons');
    await p.locator('[data-section=trails]').tap();
    await p.locator('[data-trail=eclipse]').tap();
    await p.locator('.mcg-detail .mco-go').tap();
    for(let i=0;i<3;i++){
      await p.locator('.mission-panel').waitFor();
      const answer=await p.evaluate(()=>{
        const realm=new URL(location.href).searchParams.get('realm'),{slot,roll}=document.querySelector('.mission-panel').dataset;
        return ''+MCVoyage.draw(realm,+slot,+roll).answer;
      });
      await p.locator('#answer').fill(answer);
      await p.locator('button[type=submit]').tap();
      await p.locator('.mc-hop').tap();
    }
    await p.locator('.mcg-list').waitFor();
    assert.match(await p.locator('[data-trail=eclipse]').innerText(),/Completed/i);
    await p.locator('[data-trail=eclipse]').tap();
    await p.locator('[data-trail-scene="eclipse"][data-open=true]').waitFor();
    assert.equal(await p.evaluate(()=>VGSave.totalXp()),30);
    await p.keyboard.press('Escape');await p.keyboard.press('Escape');
    assert.equal(await p.locator('dialog[open]').count(),0);
    await p.goto(url+'index.html#sky/eclipse');
    await p.locator('.sb-figure').waitFor();
    assert.match(await p.locator('.sb-total').innerText(),/1 \/ 46 lit/);
    assert.equal(await p.locator('.sb-name option:checked').innerText(),'Dubhe');
    const save=await p.evaluate(()=>VGSave.exportAll());
    for(let i=0;i<9;i++){
      await p.locator('.sb-select').selectOption(String(i));
      const j=await p.evaluate(i=>MCSkyBook.charts[i].stars.findIndex(s=>s[0]===MCSkyBook.charts[i].answer),i);
      const wrong=j===0?1:0;
      await p.locator('.sb-name').selectOption(String(wrong));await p.locator('.sb-hunt').tap();
      assert.equal(await p.locator('.sb-reaction').getAttribute('data-correct'),'false');
      assert.ok(!(await p.locator('.sb-reaction').innerText()).includes(await p.locator('.sb-fact').innerText()));
      if(i===1)assert.match(await p.locator('.sb-sky').getAttribute('aria-label'),/belt.+Mintaka, Alnilam, Alnitak/);
      await p.locator('.sb-name').selectOption(String(j));await p.locator('.sb-hunt').tap();
      assert.equal(await p.locator('.sb-reaction').getAttribute('data-correct'),'true');
    }
    await p.locator('.sb-fly').tap();await p.locator('.mcg-stops').waitFor();
    assert.equal(await p.evaluate(()=>VectorGuildBack()),true);
    assert.equal(await p.locator('.sb-name option:checked').innerText(),'Spica');
    assert.deepEqual(await p.evaluate(()=>VGSave.exportAll()),save);
    await p.setViewportSize({width:320,height:568});
    await p.evaluate(()=>document.documentElement.style.fontSize='150%');
    await p.locator('.sb-select').selectOption('2');
    assert.equal(await p.locator('.sb-pattern').innerText(),'Southern Cross');
    assert.equal(await p.locator('.sb-count').innerText(),'0/4');
    assert.equal(await p.locator('.mcg-tabs button,.sb-pattern,.sb-count').evaluateAll(els=>
      els.every(e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)),true);
    assert.deepEqual(errors,[]);
    console.log('PASS Atlas search and three real missions, progress and back navigation.');
  }finally{await context.close()}
}
(async()=>{
  const server=await preview();
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,
      args:['--disable-webgl','--disable-background-networking','--mute-audio']});
    await run(browser,server.url);
  }finally{await browser?.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
