/* Offline review of three running loopback services. Select STEM_ENGINE=webkit
   for WebKit. Use --links-only or --gallery-only while preparing evidence. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const engine=process.env.STEM_ENGINE||'chromium',pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const gallery='http://127.0.0.1:45357/',demo='http://127.0.0.1:45355/tour.html?stage=telescope';
const main='http://127.0.0.1:45354/learn.html#statistics';
const allowed=new Set([gallery,demo,main].map(x=>new URL(x).origin));
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/swarm-review-'+engine+'-'));
const report={engine,errors:[],gallery:[]},errors=report.errors;
const shot=(p,id)=>p.screenshot({path:path.join(out,id+'.png')});
async function profile(name,width,height,run){
  const ctx=await pw[engine].launchPersistentContext(path.join(out,'profile-'+name),{
    viewport:{width,height},hasTouch:width<500,isMobile:width<500,headless:true,
    serviceWorkers:'block',reducedMotion:'no-preference',
    ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
  });
  try{
    await ctx.route('**/*',route=>{
      const u=new URL(route.request().url());
      if(allowed.has(u.origin)||['data:','blob:'].includes(u.protocol))return route.continue();
      errors.push([name,'blocked external request',u.origin]);return route.abort();
    });
    const p=ctx.pages()[0]||await ctx.newPage();
    p.setDefaultTimeout(12000);
    p.on('pageerror',e=>errors.push([name,e.message]));
    p.on('response',r=>{if(r.status()>=400)errors.push([name,r.status(),r.url()])});
    await run(p);
  }finally{await ctx.close()}
}
async function visit(p,url){
  const r=await p.goto(url,{waitUntil:'domcontentloaded'});
  assert.equal(r.status(),200,url);return r.status();
}
async function routes(p){
  const links=report.links={};
  links.main=await visit(p,main);
  await p.locator('.sg-stage').first().waitFor();
  assert.equal(new URL(p.url()).hash,'#statistics');
  await shot(p,'main');
  links.demo=await visit(p,demo);
  await p.locator('.stage-note').waitFor();
  assert.equal(new URL(p.url()).hash,'#city/frequency');
  const saved=()=>p.evaluate(()=>localStorage.getItem('mira-statistics-v1'));
  const before=await saved();assert.ok(before);
  await p.getByRole('button',{name:'Explore telescope in 3D',exact:true}).click();
  await p.locator('.gt-optics canvas').waitFor();
  const read=()=>p.locator('.gt-angles').innerText();
  links.initial=await read();assert.match(links.initial,/Bearing 319° · Tilt 23°/);
  await shot(p,'instrument');
  await p.evaluate(()=>{
    const button=document.querySelector('[data-gt=aim]'),angles=document.querySelector('.gt-angles');
    const trace=window.alignmentTrace={seen:[]};
    const observer=new MutationObserver(()=>{
      if(button.textContent==='Stop alignment')trace.start??=performance.now();
      if(trace.start&&!trace.end&&button.textContent==='Align telescope'){
        trace.end=performance.now();observer.disconnect();
      }
      if(angles.innerText!==trace.seen.at(-1))trace.seen.push(angles.innerText);
    });
    for(const el of [button,angles])observer.observe(el,{childList:true,subtree:true,characterData:true});
  });
  await p.getByRole('button',{name:'Align telescope',exact:true}).click();
  await p.waitForFunction(()=>window.alignmentTrace.seen.length>=3);
  await p.waitForTimeout(1300);await shot(p,'aligning');
  await p.waitForFunction(()=>window.alignmentTrace.end);
  links.final=await read();
  const trace=await p.evaluate(()=>window.alignmentTrace);
  links.durationMs=Math.round(trace.end-trace.start);
  links.positions=trace.seen.length;
  assert.ok(links.durationMs>=3900&&links.durationMs<5500&&links.positions>=5,JSON.stringify(links));
  assert.match(links.final,/Bearing 27° · Tilt 34°/);
  await shot(p,'aligned');
  await p.keyboard.press('Escape');
  await p.locator('.mc-telescope').waitFor({state:'detached'});
  links.savePreserved=before===await saved();assert.ok(links.savePreserved);
  console.log('PASS local routes',links);
}

async function review(p,width){
  const row={width};
  report.gallery.push(row);
  await visit(p,gallery);
  const assets=await p.evaluate(async()=>{
    const links=[...document.links].map(a=>a.href);
    const images=[...document.images];
    for(const image of images)image.loading='eager';
    const videos=[...document.querySelectorAll('video')];
    for(const v of videos){
      if(v.poster){const poster=new Image();poster.src=v.poster;images.push(poster)}
      v.preload='metadata';
    }
    await Promise.all([document.fonts.ready,...images.map(i=>i.decode())]);
    return {links,images:images.map(i=>[i.src,i.naturalWidth,i.naturalHeight])};
  });
  Object.assign(row,assets);
  for(const url of [main,demo])assert.ok(row.links.includes(url),'Missing '+url);
  assert.ok(row.images.length>=4&&row.images.every(([src,w,h])=>w>0&&h>0),JSON.stringify(row.images));
  await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.readyState>=1||v.error));
  row.videos=await p.locator('video').evaluateAll(videos=>videos.map(v=>({
    url:v.currentSrc,error:v.error?.code,duration:v.duration,width:v.videoWidth,height:v.videoHeight
  })));
  for(const [name,duration,w,h] of [['Arrival.mp4',58.5,1440,1000],['Reference.mp4',4,1280,720]]){
    const url=gallery+name;
    const video=row.videos.find(v=>v.url===url);
    assert.ok(video&&!video.error&&video.width===w&&video.height===h&&Math.abs(video.duration-duration)<.1,JSON.stringify(row.videos));
    const response=await p.request.get(url,{headers:{Range:'bytes=0-63'},maxRedirects:0});
    const bytes=await response.body();
    video.range=response.headers()['content-range'];
    assert.equal(response.status(),206,name);
    assert.match(video.range,/^bytes 0-63\/\d+$/);
    assert.equal(bytes.length,64);assert.equal(bytes.toString('ascii',4,8),'ftyp');
    await p.locator('video').nth(row.videos.indexOf(video)).evaluate(v=>{v.currentTime=v.duration/2});
    await p.waitForFunction(src=>{
      const v=[...document.querySelectorAll('video')].find(v=>v.currentSrc===src);
      return !v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-v.duration/2)<.2;
    },url);
  }
  const layout=await p.evaluate(()=>{
    const overflow=document.documentElement.scrollWidth-innerWidth;
    const clipped=[...document.querySelectorAll('a,button,figure,figcaption,img,video,p,h1,h2,summary')].filter(el=>{
      const r=el.getBoundingClientRect();
      return r.width&&(r.left< -1||r.right>innerWidth+1||el.clientWidth&&el.scrollWidth>el.clientWidth+2);
    }).map(el=>[el.tagName,el.innerText?.slice(0,48)]);
    return {inner:innerWidth,overflow,clipped};
  });
  Object.assign(row,layout);
  await p.screenshot({path:path.join(out,width+'-gallery.png'),fullPage:true});
  assert.equal(row.inner,width);
  assert.ok(row.overflow<=1&&!row.clipped.length,JSON.stringify(layout));
  console.log('PASS gallery',width,row.images.length,'images and posters, both routes and MP4 ranges, metadata and seeks');
}
(async()=>{
  console.log(out);
  if(!process.argv.includes('--gallery-only'))await profile('routes',1440,1000,routes);
  if(!process.argv.includes('--links-only')){
    for(const [w,h] of [[320,680],[390,844],[1440,1000]])await profile(w,w,h,p=>review(p,w));
  }
  assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e);errors.push(String(e));process.exitCode=1})
  .finally(()=>fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(report,null,2),{flag:'wx'}));
