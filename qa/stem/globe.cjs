/* Local, isolated tests of the optional Statistics globe. No player save APIs.
   PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/globe.cjs
   Optional STEM_ENGINE=webkit or STEM_SOFTWARE=1. */
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const playwright=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const preview=require('../preview-site.js');
const engine=process.env.STEM_ENGINE||'chromium', software=process.env.STEM_SOFTWARE==='1';
assert.ok(['chromium','webkit'].includes(engine));
const root=path.resolve(__dirname,'../../../evidence');
fs.mkdirSync(root,{recursive:true});
const dir=fs.mkdtempSync(path.join(root,'globe-'+engine+(software?'-software':'')+'-'));
const html='<!doctype html><html lang="en"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="stem/cosmos.css">'+
  '<link rel="stylesheet" href="stem/statistics/globe.css"><style>main.wrap{max-width:840px;padding:12px 0}</style>'+
  '<main class="wrap"></main><script src="models/engine.js"></script><script src="stem/statistics/atlas.js"></script>'+
  '<script src="genesis/experiments/statistics-globe.js"></script></html>';
(async()=>{
  console.log('Evidence',dir);
  const server=await preview(), errors=[], checks=[];
  let context, page;
  const inspect=async(name)=>{
    const result=await page.evaluate(()=>{
      const stage=document.querySelector('.sg-stage').getBoundingClientRect();
      const pins=Array.from(document.querySelectorAll('.sg-pin:not([hidden])'));
      const rects=pins.map(b=>b.getBoundingClientRect());
      const labels=Array.from(document.querySelectorAll('.sg-pin:not([hidden]) .sg-label:not([hidden])'));
      const clips=labels.filter(node=>{
        const r=node.getBoundingClientRect();
        return r.left<stage.left||r.top<stage.top||r.right>stage.right||r.bottom>stage.bottom;
      });
      const overlaps=rects.some((a,i)=>rects.slice(i+1).some(b=>
        Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&
        Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1));
      return {size:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,
        ids:pins.map(b=>b.dataset.city||b.dataset.country),labels:labels.length,
        clips:clips.map(c=>c.textContent),overlaps,renderer:document.querySelector('.sg-atlas').dataset.renderer};
    });
    checks.push({name,...result});
    assert.equal(result.overflow,false,'Horizontal overflow '+name);
    assert.deepEqual(result.clips,[],'Clipped labels '+name);
    assert.equal(result.overlaps,false,'Overlapping tap targets '+name);
    assert.ok(result.ids.length>0,'Missing markers '+name);
    return result;
  };
  try {
    context=await playwright[engine].launchPersistentContext(path.join(dir,'profile'),{
      ...(engine==='chromium' ? {channel:'chrome',chromiumSandbox:true,
        args:['--disable-background-networking','--mute-audio',software?'--disable-webgl':'--enable-unsafe-swiftshader']} : {}),
      headless:true,serviceWorkers:'block',hasTouch:true,isMobile:true,reducedMotion:'reduce',
      viewport:{width:980,height:740}
    });
    await context.route('**/*',route=>{
      const url=route.request().url();
      if (url===server.url+'globe-test.html') return route.fulfill({status:200,contentType:'text/html',body:html});
      if (url.startsWith(server.url)) return route.continue();
      errors.push('Unexpected external request '+url);
      return route.abort();
    });
    page=context.pages()[0]||await context.newPage();
    page.setDefaultTimeout(7000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,400));});
    await page.goto(server.url+'globe-test.html');
    await page.evaluate(software=>{
      if (software) {
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...args){
          return /webgl/.test(type) ? null : get.call(this,type,...args);
        };
      }
      window.records=[];
      window.openGlobe=(camera=null,selected='01',achieved=0)=>{
        window.closeGlobe?.();
        const countries=StatisticsAtlas.countries.map((c,i)=>({
          ...c,open:i<=achieved,completed:i<achieved,capitalOpen:i<achieved,
          cities:c.cities.map((city,j)=>({...city,open:i<=achieved,
            completed:i<achieved||i===achieved&&achieved>0&&j<3}))
        }));
        window.start=performance.now();
        window.closeGlobe=StatisticsGlobe.mount(document.querySelector('main'),{
          countries,selected,camera,onCamera:cam=>{window.latest=cam; records.push(['camera',cam]);},
          onSelect:(id,city)=>records.push(['select',id,city])
        });
      };
      openGlobe();
    },software);
    const atlas=page.locator('.sg-atlas');
    const country=page.locator('.sg-select');
    const stage=page.locator('.sg-stage');
    const city=id=>page.locator('.sg-pin[data-city="'+id+'"]:not([hidden])');
    const marker=id=>page.locator('.sg-pin[data-country="'+id+'"]:not([data-city]):not([hidden])');
    const after=async()=>page.evaluate(()=>new Promise(done=>
      requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    const ready=async()=>{
      await page.waitForSelector('.sg-atlas[data-renderer] .sg-pin:not([hidden])');
      await after();
    };
    const shot=name=>atlas.screenshot({path:path.join(dir,name+'.png'),animations:'disabled'});
    const select=async id=>{await country.selectOption(id); await after();};
    const last=()=>page.evaluate(()=>records.slice(-2));
    const latest=()=>page.evaluate(()=>window.latest);
    await ready();
    const loadTime=await page.evaluate(()=>Math.round(performance.now()-start));
    const first=await inspect('overview');
    console.log('First render',first.renderer,loadTime+'ms');
    await shot('overview');
    if (software) assert.equal(first.renderer,'canvas');
    if (engine==='chromium' && !software) assert.equal(first.renderer,'webgl');
    assert.equal(await country.locator('option').count(),15);
    assert.equal(await page.evaluate(()=>records.length),0,'Mount must be read-only');
    await marker('01').tap();
    assert.deepEqual(await last(),[['camera',{lon:0,lat:3,zoom:1}],['select','01',null]]);
    await marker('02').click();
    assert.deepEqual((await last())[1],['select','02',null]);
    await page.locator('.sg-controls button').first().focus();
    await page.keyboard.press('Enter');
    assert.deepEqual((await last())[1],['select','01',null]);
    await stage.focus();
    for (const k of ['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','+','+']) await page.keyboard.press(k);
    await after();
    assert.deepEqual(await latest(),{lon:0,lat:3,zoom:2.5});
    await city('cases').tap();
    assert.deepEqual((await last())[1],['select','01','cases']);
    await city('capital').click();
    assert.deepEqual((await last())[1],['select','01','capital']);
    await stage.press('Home'); await after();
    const pos=await marker('01').boundingBox();
    const before=await page.evaluate(()=>records.filter(r=>r[0]==='select').length);
    await page.mouse.move(pos.x+22,pos.y+22);
    await page.mouse.down(); await page.mouse.move(pos.x+110,pos.y+60,{steps:8}); await page.mouse.up();
    await after();
    assert.equal(await page.evaluate(()=>records.filter(r=>r[0]==='select').length),before,'Dragging a marker caused navigation');
    const moved=await latest();
    assert.ok(moved.lon<0 && moved.lat>3,'Dragging failed to rotate both axes');
    const oldLabels=await inspect('dragged');
    await page.evaluate(cam=>openGlobe(cam),moved); await ready();
    assert.deepEqual((await inspect('restored')).ids,oldLabels.ids,'Restored camera shows other countries');
    await stage.press('+'); await after();
    assert.deepEqual(await latest(),{...moved,zoom:moved.zoom+.75},'Camera round trip');
    await page.evaluate(()=>openGlobe(null,'03',2)); await ready();
    await shot('restored');
    const ids=await country.locator('option').evaluateAll(options=>options.map(o=>o.value));
    for (const id of ids) {
      await select(id);
      const visible=await inspect('country '+id);
      assert.ok(visible.ids.includes('capital'),'Capital '+id);
      const expected=await page.evaluate(id=>StatisticsAtlas.country(id).cities.map(c=>c.id),id);
      assert.deepEqual(expected.filter(city=>!visible.ids.includes(city)),[],'Cities unavailable in '+id);
      await city('capital').focus(); await page.keyboard.press('Enter');
      assert.deepEqual((await last())[1],['select',id,'capital']);
    }
    await select('03'); await shot('cities');
    assert.equal((await inspect('city names')).labels,7,'City names suppressed at full size');
    for (const [width,height] of [[320,660],[390,844],[568,320],[844,390]]) {
      await page.setViewportSize({width,height}); await after();
      await page.locator('.sg-fit').tap(); await after();
      await inspect('overview '+width);
      await shot('overview-'+width);
      await select('02'); await inspect('cities '+width);
      await shot('cities-'+width);
      await city('frequency').tap();
      assert.deepEqual((await last())[1],['select','02','frequency']);
      await page.locator('.sg-key summary').tap();
      await page.locator('.sg-key [data-stop=median]').tap();
      assert.deepEqual((await last())[1],['select','02','median']);
      await page.locator('.sg-key summary').tap();
      await page.locator('.sg-controls button').last().tap();
      await after();
      assert.ok((await latest()).zoom>3.35);
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
    await select('11'); await page.waitForFunction(()=>latest.lon===-43 && latest.lat===-50);
    await after(); await inspect('optional flight');
    if (first.renderer==='webgl') {
      await page.evaluate(()=>{
        const c=document.querySelector('.sg-world');
        const ctx=c.getContext('webgl2')||c.getContext('webgl');
        const lose=ctx.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
        else c.dispatchEvent(new Event('webglcontextlost'));
      });
      await page.waitForSelector('[data-renderer="canvas"]'); await after();
      await inspect('context loss'); await shot('context-loss');
      await city('capital').tap();
      assert.deepEqual((await last())[1],['select','11','capital']);
    }
    const done=await page.evaluate(()=>{
      closeGlobe(); closeGlobe();
      for(let i=0;i<20;i++) { openGlobe(); closeGlobe(); }
      return {records:records.length,saveCount:localStorage.length};
    });
    await after();
    assert.equal(await atlas.count(),0,'Dispose left the globe attached');
    assert.equal(await page.evaluate(()=>records.length),done.records,'Events emitted after dispose');
    assert.equal(done.saveCount,0);
    assert.deepEqual(errors,[]);
    console.log('Passed',checks.length,'globe states with',done.records,'recorded callbacks');
    checks.push({loadTime,done});
  } catch (error) {
    if (page) await page.screenshot({path:path.join(dir,'failure.png'),fullPage:true}).catch(()=>{});
    console.log('Last inspected',checks.at(-1),'errors',errors);
    throw error;
  } finally {
    fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify({checks,errors},null,2));
    await context?.close();
    await server.close();
  }
})().catch(error=>{console.error(error); process.exitCode=1;});

