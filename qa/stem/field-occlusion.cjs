/* Instrument the actual draw callback. Only compare while fully obscured.
   Optional FIELD_BASE=<checkout with 2a9f321’s player> runs a matched pair. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const engine=process.env.STEM_ENGINE||'chromium',pw=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const dest=fs.mkdtempSync(path.resolve('../evidence/field-occlusion-'+engine+'-'));
const report={engine,results:[],errors:[]};
async function run(variant){
 const before=variant==='previous';
 const serve=require(before?path.resolve(process.env.FIELD_BASE,'qa/preview-site.js'):'../preview-site.js');
 const server=await serve();let ctx;
 try{
  ctx=await pw.launchPersistentContext(path.join(dest,variant),{headless:true,serviceWorkers:'block',
    ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
    viewport:{width:390,height:844},hasTouch:true});
  await ctx.route('**/*',r=>r.request().url().startsWith(server.url)?r.continue():r.abort());
  const p=ctx.pages()[0];p.on('pageerror',e=>report.errors.push(e.message));
  await p.goto(server.url+'learn.html#field');
  await p.waitForSelector('[data-study=M19]');
  await p.evaluate(()=>{
    const mount=GenesisPond.mount;
    const values=window.sampled={calls:[],covered:[],revealed:[],outside:[],ticks:[]};
    GenesisPond.mount=box=>{
      const a=mount(box),v=box.querySelector('video'),range=()=>document.querySelector('.fl-controls input');
      const visible=()=>!v.paused&&v.style.opacity==='1'&&!v.seeking&&v.readyState>=3;
      let token;
      function frame(){
        if(range()){
          const t=+range().value;
          values.ticks.push([performance.now(),t,visible()]);
        }
        token=requestAnimationFrame(frame);
      }
      frame();
      return {set(b){
        const t=b.time;values.calls.push(t);
        if(t>.6&&t<3.25)(visible()?values.covered:values.outside).push(t);
        if(t>=3.55&&t<4.5)values.revealed.push(t);
        a.set(b);
      },dispose(){cancelAnimationFrame(token);a.dispose()}};
    };
  });
  await p.click('[data-study=M19]');
  await p.waitForFunction(()=>document.querySelector('.genesis-pond')?.dataset.renderer);
  await p.click('.fl-play');
  await p.waitForFunction(()=>+document.querySelector('.fl-controls input')?.value>4.55,null,{timeout:10000});
  const measure=await p.evaluate(()=>{
    const q=sampled,clip=document.querySelector('video.fl-shot'),stat=clip.getVideoPlaybackQuality?.();
    const ok=q.ticks.filter(([,t,c])=>t>.6&&t<3.25&&c);
    return {renderer:document.querySelector('.genesis-pond').dataset.renderer,
      rendered:q.calls.length,covered:q.covered.length,coveredTicks:ok.length,visibleDraws:q.outside.length,
      crossfade:q.revealed.length,first:q.revealed[0],total:stat?.totalVideoFrames,dropped:stat?.droppedVideoFrames};
  });
  console.log(variant,measure);report.results.push({variant,...measure});
  assert.ok(measure.coveredTicks>8&&measure.crossfade>5&&measure.first<3.8);
  if(before)assert.ok(measure.covered>20);
  else assert.equal(measure.covered,0);
  await p.click('.fl-play');
  await p.click('[data-seek="0"]',{timeout:1800}).catch(async()=>{await p.click('.fl-script summary');await p.click('[data-seek="0"]')});
  assert.equal(await p.evaluate(()=>sampled.calls.at(-1)),0);
  await p.click('.fl-next');assert.equal(await p.evaluate(()=>sampled.calls.at(-1)),4);
  await p.screenshot({path:path.join(dest,variant+'-fade.png')});
  assert.deepEqual(report.errors,[]);
 }finally{await ctx?.close();await server.close()}
}
(async()=>{
 console.log(dest);
 if(process.env.FIELD_BASE)await run('previous');
 await run('current');
 console.log('PASS live foreground, covered scene, crossfade and manual seeks');
})().finally(()=>fs.writeFileSync(path.join(dest,'summary.json'),JSON.stringify(report,null,2))).catch(e=>{console.error(e);process.exitCode=1});
