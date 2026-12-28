/* Run with PLAYWRIGHT_PATH pointing to the installed Playwright package.
   Isolated loopback profile, optional STEM_ENGINE=webkit. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const preview=require('../preview-site.js');
const root=path.resolve(__dirname,'../../../android-check/evidence');
const engine=process.env.STEM_ENGINE||'chromium';
fs.mkdirSync(root,{recursive:true});
const dir=fs.mkdtempSync(path.join(root,'globe-perf-'+engine+'-'));
console.log('Evidence',dir);
const result={engine,errors:[],passes:[]};
async function check(){
  const url='learn.html#statistics';
  const server=await preview(),profile=path.join(dir,'profile');
  const config={headless:true,viewport:{width:360,height:760},hasTouch:true,reducedMotion:'reduce',
    ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,
       args:['--disable-background-networking','--mute-audio','--enable-unsafe-swiftshader']}:{} )};
  let context,page;
  async function start(){
    context=await pw[engine].launchPersistentContext(profile,config);
    await context.addInitScript(()=>{
      const records=window.workers=[];
      if(location.search==='?probe=unavailable'){
        window.Worker=undefined;
        const orig=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...args){
          return /webgl/.test(type)?null:orig.call(this,type,...args);
        };
        return;
      }
      const Base=window.Worker;
      window.Worker=class extends Base{
        constructor(url,opts){
          super(url,opts);
          const rec={url:String(url),ended:0};
          records.push(rec);
          const stop=super.terminate.bind(this);
          this.terminate=()=>{rec.ended++;stop()};
          if (location.search==='?probe=cancel') this.postMessage=()=>{location.hash='city/cases'};
          this.addEventListener('message',e=>{
            rec.bytes=Object.values(e.data).reduce((sum,v)=>sum+v.byteLength,0);
          });
        }
      };
    });
    page=context.pages()[0]||await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror',err=>result.errors.push(err.message));
  }
  const frames=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  async function inspect(name,expectedWorkers=1){
    await page.waitForSelector('.sg-atlas[data-renderer] .sg-pin:not([hidden])');
    await frames();
    const state=await page.evaluate(()=>{
      const stage=document.querySelector('.sg-stage').getBoundingClientRect();
      const visible=Array.from(document.querySelectorAll('.sg-pin:not([hidden])'));
      const coords=visible.map(p=>{
        const b=p.getBoundingClientRect();
        return [p.dataset.country,p.dataset.city||'',b.left-stage.left,b.top-stage.top];
      });
      const off=visible.filter(p=>{
        const node=p.querySelector('.sg-label'),b=node.getBoundingClientRect();
        return !node.hidden&&(b.top<stage.top||b.bottom>stage.bottom||b.right>stage.right||b.left<stage.left);
      }).map(b=>b.title);
      return {renderer:document.querySelector('.sg-atlas').dataset.renderer,off,coords,workers,
        selected:document.querySelector('.sg-select').value,zoom:document.querySelector('.sg-scale').textContent,
        width:[innerWidth,document.documentElement.scrollWidth],pins:document.querySelectorAll('.sg-pin').length};
    });
    result.passes.push({name,...state});
    assert.equal(state.pins,135);
    assert.equal(state.width[0],state.width[1]);
    assert.deepEqual(state.off,[]);
    assert.equal(state.workers.length,expectedWorkers);
    for(const w of state.workers){
      assert.equal(w.url,server.url+'genesis/experiments/statistics-globe.js');
      assert.equal(w.ended,1);
      assert.equal(w.bytes,4334624);
    }
    return state;
  }
  try {
    await start();
    await page.goto(server.url+'learn.html?probe=cancel#statistics');
    await page.waitForFunction(()=>window.workers[0]?.ended===1);
    assert.equal(await page.locator('.sg-atlas').count(),0);
    result.passes.push({name:'leaving before the worker completes',workers:await page.evaluate(()=>workers)});
    await page.goto(server.url+url);
    const startState=await inspect('online');
    await page.locator('.sg-stage').screenshot({path:path.join(dir,'online.png')});
    await page.locator('.sg-select').selectOption('02');
    const selected=await inspect('selected');
    assert.equal(selected.selected,'02');
    assert.ok(selected.coords.some(x=>x[1]==='frequency'));
    await page.evaluate(()=>{location.hash='city/cases'});
    await page.waitForSelector('.sg-atlas',{state:'detached'});
    await page.evaluate(()=>{location.hash='statistics'});
    const restored=await inspect('restored');
    assert.deepEqual(restored.coords,selected.coords);
    assert.equal(restored.zoom,selected.zoom);
    await page.locator('.sg-stage').screenshot({path:path.join(dir,'restored.png')});
    if(restored.renderer==='webgl'){
      await page.evaluate(()=>{
        const c=document.querySelector('.sg-world');
        const gl=c.getContext('webgl2')||c.getContext('webgl');
        const lose=gl.getExtension('WEBGL_lose_context');
        if(lose)lose.loseContext();
        else c.dispatchEvent(new Event('webglcontextlost'));
      });
      await page.waitForSelector('.sg-atlas[data-renderer=canvas]');
      assert.deepEqual((await inspect('context loss')).coords,selected.coords);
    }
    await page.waitForFunction(async()=>!!(await caches.match('precache-complete')),null,{timeout:90000});
    await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
    await context.close();
    await start();
    await context.setOffline(true);
    await server.close();
    await page.goto(server.url+url);
    const offline=await inspect('offline');
    assert.deepEqual(offline.coords,selected.coords);
    assert.equal(offline.renderer,startState.renderer);
    await page.locator('.sg-stage').screenshot({path:path.join(dir,'offline.png')});
    await page.goto(server.url+'learn.html?probe=unavailable#statistics');
    const fallback=await inspect('offline without workers or WebGL',0);
    assert.equal(fallback.renderer,'canvas');
    assert.deepEqual(fallback.coords,selected.coords);
    await page.locator('.sg-stage').screenshot({path:path.join(dir,'fallback.png')});
    assert.deepEqual(result.errors,[]);
    console.log('Passed',result.passes.map(p=>p.name));
  } catch(e) {
    result.failure=String(e);
    throw e;
  } finally {
    fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(result,null,2));
    await context?.close();
    await server.close();
  }
}
check().catch(e=>{console.error(e);process.exitCode=1});
