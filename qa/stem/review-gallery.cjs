/* Local, read-only review of a generated gallery. Set PLAYWRIGHT_PATH,
   STEM_ENGINE and pass the built review folder as the first argument.
   The two local lesson previews must be running on 45354 and 45355. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {serve}=require('./restoration-review.cjs');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
if(!process.argv[2])throw Error('Expected a local review folder. Usage: node qa/stem/review-gallery.cjs FOLDER');
const folder=path.resolve(process.argv[2]);
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/gallery-review-'+engine+'-'));
const report={engine,folder,checks:[],errors:[],media:[],profiles:[]};
const check=(width,name,pass,value)=>{
 report.checks.push([width,name,!!pass,value]);
 if(!pass)console.error(width,name,JSON.stringify(value)?.slice(0,220));
};
const scenes=['map','bridge','statistics','country','frequency-film','frequency-still','exercise','feedback','correction','return'];
const chapters=[0,10,21,39,57,63,69,87];
const reel=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../game/films/statistics/reels.js'),'utf8')
  .match(/window\.StatisticsFilms\["frequency"\] = (\{[\s\S]*?\n\});/)[1]);
const links=['http://127.0.0.1:45355/tour.html?stage=telescope','http://127.0.0.1:45354/learn.html?intro=1#map'];
async function files(host){
 const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
 const lines=fs.readFileSync(path.join(folder,'SHA256SUMS'),'utf8').trim().split('\n');
 const files=new Set();
 for(const item of lines){
   const name=item.slice(66);files.add(name);
   if(!/^[A-Za-z0-9._-]+$/.test(name))throw Error('Unexpected review filename');
   const src=fs.readFileSync(path.join(folder,name));
   const head=await fetch(host.url+name,{method:'HEAD'});
   check(0,'Manifest '+name,hash(src)===item.slice(0,64)&&head.ok&&+head.headers.get('content-length')===src.byteLength);
   if(/\.(m4a|mp4)$/.test(name)){
     const r=await fetch(host.url+name,{headers:{Range:'bytes=20-87'}});
     const b=Buffer.from(await r.arrayBuffer());
     check(0,'Byte range '+name,r.status===206&&b.equals(src.subarray(20,88))&&r.headers.get('content-range')==='bytes 20-87/'+src.length);
   }
 }
 check(0,'All review files indexed',lines.length===files.size&&fs.readdirSync(folder).every(n=>n==='SHA256SUMS'||files.has(n)),lines.length);
}
function geometry(){
 const box=e=>e.getBoundingClientRect(),shown=e=>e.getClientRects().length>0;
 const edges=[...document.querySelectorAll('body *')].filter(shown).filter(e=>box(e).left< -1||box(e).right>innerWidth+1);
 const controls=[...document.querySelectorAll('button,nav a,.jump a,select')].filter(shown);
 const short=controls.filter(e=>box(e).height<43.5||box(e).width<43.5).map(e=>[e.id||e.innerText.slice(0,18),box(e).height]);
 const clipped=controls.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.innerText.slice(0,18));
 const small=[...document.querySelectorAll('button,nav a,.jump a,select,figcaption,small,p,summary')].filter(shown)
   .filter(e=>parseFloat(getComputedStyle(e).fontSize)<13).map(e=>e.innerText.slice(0,18));
 return {excess:document.documentElement.scrollWidth-innerWidth,edges:edges.map(e=>e.tagName+'#'+e.id),short,clipped,small};
}
async function test(host,width,height){
 const mobile=width<500,profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-gallery-'));
 report.profiles.push({width,height,profile});
 const origins=new Set([host.url,...links].map(u=>new URL(u).origin));
 const ctx=await driver.launchPersistentContext(profile,{
   headless:true,viewport:{width,height},hasTouch:mobile,isMobile:mobile,serviceWorkers:'block',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
 });
 let step='load';
 const ok=(name,pass,data)=>check(width,name,pass,data);
 const p=ctx.pages()[0];p.setDefaultTimeout(7500);
 const q=s=>p.locator(s).first(),act=s=>mobile?q(s).tap():q(s).press('Enter');
 const snap=name=>p.screenshot({path:path.join(out,width+'-'+name+'.png'),scale:'css'});
 try{
   await ctx.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(origins.has(u.origin)||['blob:','data:'].includes(u.protocol))return r.continue();
     report.errors.push([width,step,'external',u.origin]);return r.abort();
   });
   await ctx.addInitScript(()=>{
     const play=HTMLMediaElement.prototype.play;
     HTMLMediaElement.prototype.play=function(){this.muted=true;this.volume=0;return play.call(this)};
   });
   p.on('pageerror',e=>report.errors.push([width,step,e.message,e.stack]));
   await p.goto(host.url);await q('#nextimg').waitFor();
   await p.evaluate(()=>document.fonts.ready);
   ok('Local display and body fonts',await p.evaluate(()=>document.fonts.check('24px Space')&&document.fonts.check('16px Instrument')));
   await snap('arrival');
   const layout=async label=>{
     const g=await p.evaluate(geometry);
     ok(label+' geometry',g.excess<2&&!g.edges.length&&!g.clipped.length&&!g.small.length&&!g.short.length,g);
   };
   await layout('Initial');
   async function jump(section){
     await act('nav [href="#'+section+'"]');
     await p.waitForFunction(id=>location.hash==='#'+id,section);
     const b=await q('#'+section).boundingBox();
     ok('Jump '+section,b.y<height&&b.y+b.height>0,b);
   }
   step='comparison';await jump('views');
   for(const side of ['desktop','phone']){
     await act('#'+side);
     ok(side+' toggle',await q('#'+side).getAttribute('aria-pressed')==='true'&&await p.locator('.bar [aria-pressed=true]').count()===1);
     for(const scene of scenes){
       await q('#view').selectOption(scene);
       const state=await p.evaluate(async()=>{
         const files=await Promise.all([...document.querySelectorAll('#compare img')].map(async img=>{
           await img.decode();
           return [img.getAttribute('src'),img.parentElement.getAttribute('href'),img.alt,img.naturalWidth,img.naturalHeight];
         }));
         return {files,caption:document.querySelector('#previous').innerText,readout:document.querySelector('#readout').innerText};
       });
       const matches=state.files.every(([file,href,alt,w,h],i)=>{
         const ratio=scene==='bridge'?3:1;
         const label=state.readout.replace(/\s+/g,' ');
         return file===(i?'after':'before')+'-'+side+'-'+scene+'.png'&&file===href&&alt.includes(side)&&
           (side==='desktop'?w===1424&&h===898&&label.includes('1424 × 898 CSS pixels'):w===390*ratio&&h===844*ratio&&
             label.includes('390 × 844 CSS pixels')&&label.includes('3× display ratio')&&label.includes(w+' × '+h+' PNG'));
       });
       ok(side+' '+scene,matches&&state.caption.includes(scene==='bridge'?'v5.2.0':'76e8353'),state);
       if(scene==='bridge'||scene==='correction'){
         await q('#views').evaluate(el=>el.scrollIntoView());
         await snap(side+'-'+scene);
       }
     }
     await act('#next');
     ok(side+' wraps',await q('#view').inputValue()==='map');
     await layout(side);
   }
   step='sound';await jump('sound');await q('#sound img').evaluate(img=>img.decode());await snap('sound');
   const metadata=await p.evaluate(async()=>{
     const out=[];
     for(const el of document.querySelectorAll('video,audio')){
       el.muted=true;el.volume=0;
       if(!el.readyState)await new Promise((resolve,reject)=>{
         const t=setTimeout(()=>reject(Error('No metadata '+el.src)),5000);
         el.onloadedmetadata=()=>{clearTimeout(t);resolve()};el.preload='metadata';el.load();
       });
       if(el.poster){const poster=new Image();poster.src=el.poster;await poster.decode()}
       out.push([el.getAttribute('src'),el.duration,el.videoWidth,el.videoHeight,el.controls,el.getAttribute('aria-label')]);
     }
     return out;
   });
   report.media.push([width,metadata]);
   ok('Four controls, native tracks and posters',metadata.length===4&&metadata.every(([name,d,w,h,c,t])=>c&&t&&d>0&&
     (name==='Mira.m4a'?d>87:w>0&&h>0&&(name==='Arrival.mp4'||Math.abs(d-16)<.1))),metadata);
   const exclusive=async(selector,start=0)=>{
     await p.waitForFunction(([sel,t])=>{
       const el=document.querySelector(sel);return !el.paused&&!el.seeking&&el.currentTime>t+.025;
     },[selector,start]);
     const status=await p.evaluate(selector=>({time:document.querySelector(selector).currentTime,live:[...document.querySelectorAll('video,audio')].filter(e=>!e.paused).map(e=>e.getAttribute('src'))}),selector);
     ok('Exclusive '+selector+' '+start,status.live.length===1&&status.time<start+1.7,status);
   };
   const play=async s=>{await q(s).evaluate(v=>v.play());await exclusive(s)};
   const timestamps=await p.locator('#chapters b').allTextContents();
   ok('Chapter times',timestamps.length===chapters.length&&timestamps.every((stamp,i)=>{
     const [m,s]=stamp.split(':').map(Number);return m*60+s===chapters[i];
   }),timestamps);
   await play('#arrival video');
   for(let i=0;i<chapters.length;i++){
     step='chapter '+i;
     await act('#chapters button:nth-child('+(i+1)+')');await exclusive('#listen',chapters[i]);
   }
   step='films';await jump('films');await play('video[src="old.mp4"]');await play('video[src="new.mp4"]');
   await act('#films summary');
   const captions=await p.locator('#films details[open] li').allTextContents();
   ok('Four matching captions',captions.length===4&&captions.every((text,i)=>text===reel.cues[i][1]),captions);
   await q('#films').evaluate(el=>el.scrollIntoView());await snap('films');await layout('Films');
   await act('#films summary');ok('Captions close',!await q('#films details[open]').count());
   await p.evaluate(()=>document.querySelectorAll('audio,video').forEach(v=>v.pause()));
   ok('Gallery writes no browser records',await p.evaluate(()=>localStorage.length===0&&sessionStorage.length===0));
   for(const [sel,title,wait] of [['#prevfile','Before','img'],['#nextfile','Restored','img'],['#sound a','Telescope','img'],['footer a','Credits','body'],['.jump a:first-child','Lesson','.scope-open'],['.jump a:last-child','Replay','.mcw-skip']]){
     step=title;
     try{
       await p.goto(host.url);
       const url=await q(sel).evaluate(a=>a.href);
       if(sel.startsWith('.jump'))ok(title+' link destination',url===links[title==='Lesson'?0:1],url);
       await act(sel);
       await p.waitForURL(u=>u.origin===new URL(url).origin&&u.pathname===new URL(url).pathname);
       await q(wait).waitFor();
       if(wait==='img')ok(title+' original opens',await q(wait).evaluate(e=>e.naturalWidth>0));
       if(title==='Credits'){
         const text=await q('body').innerText();
         ok('Readable credits',/InspectorJ/.test(text)&&!text.includes('../../game/'));
       }
       if(title==='Lesson'){
         ok('Frequency demo opens at the right lesson',await p.evaluate(()=>location.hash==='#city/frequency'&&!!document.querySelector('.stage-note')));
         await act('.scope-open');await q('dialog[open]').waitFor();await snap('lesson-link');await p.keyboard.press('Escape');
       }
       if(title==='Replay'){
         ok('Bridge replay opens welcome',await q('dialog.mc-welcome[open]').isVisible());
         await snap('intro-link');await act('.mcw-skip');
       }
     }catch(e){
       const details=[width,title,e.message.slice(0,280),p.url(),(await q('body').innerText({timeout:500}).catch(()=>''))?.slice(0,250)];
       report.errors.push(details);console.error(JSON.stringify(details));await snap(title+'-failure').catch(()=>{});
     }
   }
 }catch(e){
   report.errors.push([width,step,e.stack.slice(0,490)]);
   await snap('failure').catch(()=>{});
 }finally{await ctx.close()}
}
(async()=>{
 console.log(engine,out);
 const host=await serve(folder,0);
 try{
   await files(host);
   for(const [width,height] of [[1424,898],[390,844],[320,568]]){
     if(process.env.STEM_WIDTH&&+process.env.STEM_WIDTH!==width)continue;
     await test(host,width,height);console.log(width,'checked',report.checks.length,'errors',report.errors.length);
   }
   const failed=report.checks.filter(([, ,ok])=>!ok).length;
   console.log('checks',report.checks.length,'failed',failed,'errors',report.errors.length,JSON.stringify(report.errors.slice(0,4)));
   if(failed||report.errors.length)process.exitCode=1;
 }finally{
   fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(report,null,2)+'\n');host.close();
 }
})().catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1});
