/* Isolated Chromium demonstration. Sound comes exclusively from the Web Audio
   graph and media elements of this local test document, never a microphone,
   player profile, desktop capture or another application. */
'use strict';
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright'), fs=require('node:fs'), path=require('node:path');
const preview=require('../preview-site'),tour=require('./statistics-progress.test.js');
const assert=require('node:assert/strict'),spawn=require('node:child_process').execFileSync;
const ff=process.env.FFMPEG||'ffmpeg';
const out=fs.mkdtempSync(path.resolve(process.env.STEM_EVIDENCE||'../evidence','arrival-')),frames=path.join(out,'frames');
fs.mkdirSync(frames);
let browser,host,page;
function audioTap(){
 const Native=window.AudioContext;
 const graph=new Native({sampleRate:48000});
 const output=graph.createMediaStreamDestination(),kept=[],log=[];
 // Supply an input from the very first (silent) frame. Otherwise Chromium's
 // audio recorder begins at the first click and omits the opening silence.
 const origin=graph.createConstantSource();origin.offset.value=0;origin.connect(output);origin.start();
 const connect=AudioNode.prototype.connect;
 // Bridge electronics live in a second AudioContext.
 AudioNode.prototype.connect=function(to,...args){
   const result=connect.call(this,to,...args);
   if(this.context!==graph&&to===this.context.destination){
     const sink=this.context.createMediaStreamDestination();
     connect.call(this,sink);
     const feed=graph.createMediaStreamSource(sink.stream);
     connect.call(feed,output);
     kept.push(sink,feed);
   }
   return result;
 };
 const play=HTMLMediaElement.prototype.play,tapped=new WeakSet();
 HTMLMediaElement.prototype.play=function(...args){
   if(!tapped.has(this)){
     const channel=graph.createMediaElementSource(this);
     channel.connect(output);channel.connect(graph.destination);kept.push(channel);
     tapped.add(this);
   }
   log.push({start:performance.now(),file:this.src.split('/').pop(),muted:this.muted});
   return play.apply(this,args);
 };
 window.startSound=async()=>{
   await graph.resume();
   const rec=new MediaRecorder(output.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});
   const parts=[];rec.ondataavailable=e=>parts.push(e.data);
   const start=(performance.timeOrigin+performance.now())/1000; const ms=performance.now();
   const zero=graph.currentTime;
   const sync=[];
   const note=()=>sync.push([(performance.timeOrigin+performance.now())/1000,graph.currentTime-zero]);
   note();const every=setInterval(note,80);
   rec.start(1500);
   window.endSound=()=>new Promise(resolve=>{
     rec.onstop=async()=>{
       const blob=new Blob(parts,{type:'audio/webm'}),reader=new FileReader();
       reader.onload=()=>resolve({log,data:reader.result.split(',')[1],start,sync,ms});
       reader.readAsDataURL(blob);
     };
     clearInterval(every);note();rec.stop();
   });
 };
}
async function run(){
 console.log(out);host=await preview();
 const opts={headless:true,channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking','--autoplay-policy=no-user-gesture-required']};
 browser=await pw.chromium.launch(opts);
 const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block',deviceScaleFactor:1});
 const state={v:1,revision:1,events:tour({before:'frequency'}).events.map(e=>({...e,time:Date.now()-120000+e.time}))};
 await context.addInitScript(x=>localStorage.setItem('mira-statistics-v1',JSON.stringify(x)),state);
 await context.addInitScript(audioTap);
 page=await context.newPage();
 const errors=[];page.on('pageerror',err=>{errors.push(err.message);console.log('page error',err.message)});
 const shot=name=>page.screenshot({path:path.join(out,name+'.png')});
 page.setDefaultTimeout(9500);
 const see=x=>page.locator(x).first().waitFor({state:'visible'});
 const click=x=>page.locator(x).first().click();
 const hold=ms=>page.waitForTimeout(ms);
 await page.goto(host.url+'learn.html?intro=1#map');
 await see('.mcw-audio');await see('.mcw-orbit canvas');
 const times=[],client=await context.newCDPSession(page);
 client.on('Page.screencastFrame',({data,sessionId,metadata})=>{
   const stamp=metadata.timestamp;
   if(stamp-(times.at(-1)||0)>.025){
     times.push(stamp);
     fs.writeFileSync(path.join(frames,times.length+'.jpg'),Buffer.from(data,'base64'));
   }
   client.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
 });
 await client.send('Page.startScreencast',{format:'jpeg',quality:93,maxWidth:1440,maxHeight:1000,everyNthFrame:1});
 await page.evaluate(()=>startSound());await hold(400);await shot('01-bridge');
 await click('.mcw-audio');await hold(2640);await shot('02-flight');
 await see('.mcw-contact video');await hold(980);await shot('03-mira');
 assert.equal(await page.locator('.mcw-contact video').evaluate(v=>v.muted),false);
 await page.waitForFunction(()=>!document.querySelector('.mcw-contact video'),null,{timeout:14000});
 await click('.mc-land');await hold(1650);await shot('04-map');
 assert.equal(await page.locator('.mcw-orbit').count(),0);
 await click('.mast a[href="#menu"]');await click('.cu-planet[href="#statistics"]');await see('.sg-stage');await hold(1770);
 await page.locator('.sg-select').selectOption('02');await hold(1370);await shot('05-statistics');
 await click('.sg-open');await see('.country-list');await hold(1920);await shot('06-country');
 await click('.country-list a[href="#city/frequency"]');await see('.mco-play');
 await hold(850);await click('.mco-play');
 await page.waitForFunction(()=>document.querySelector('.mco-video')?.currentTime>1.25);
 await shot('07-movie');
 await page.waitForFunction(()=>document.querySelector('.mco-video')?.ended,null,{timeout:21500});
 assert.equal(await page.locator('.mco-video').evaluate(v=>v.muted),false);
 await hold(570);
 const saved=await page.evaluate(()=>StatisticsPlanet.db.export());
 await click('.scope-open');await see('.gt-optics canvas:visible');await hold(590);await shot('07-instrument');
 const rect=await page.locator('.gt-optics canvas').boundingBox();
 const read=()=>page.locator('.gt-angles').innerText();
 const firstView=await read();
 if(process.env.MIRA_SLEW==='1'){
   await click('[data-gt=aim]');
   await page.waitForFunction(()=>document.querySelector('[data-gt=aim]').textContent==='Align telescope');
   assert.match(await read(),/Bearing 27° · Tilt 34°/);
   await hold(440);await shot('07-target');
 }
 await page.mouse.move(rect.x+rect.width*.33,rect.y+rect.height*.64);await page.mouse.down();
 await page.mouse.move(rect.x+rect.width*.69,rect.y+rect.height*.48,{steps:68});
 await page.mouse.up();
 await hold(410);assert.notEqual(await read(),firstView);
 await click('[data-gt=plus]');await hold(820);await shot('07-pointing');
 await click('[data-gt=home]');await hold(340);assert.equal(await read(),firstView);
 await page.keyboard.press('Escape');await hold(285);
 assert.equal(await page.locator('.mc-telescope').count(),0);
 assert.equal(await page.evaluate(()=>StatisticsPlanet.db.export()),saved);
 await click('[data-s=predict][data-value=agree]');
 await see('.request-cards');await hold(600);await shot('08-count');
 for(const [i,n] of [5,3,2].entries())for(let j=0;j<n;j++){
   await click('[data-s=count][data-index="'+i+'"][aria-label^=Increase]');await hold(215);
 }
 await click('[data-s=build]');await see('[data-s=pin]');await hold(800);await click('[data-s=pin]');
 await see('[data-s=recover]');await hold(1000);
 await click('[data-s=recover][data-index="5"]');
 await see('[data-cue=success]');await page.locator('[data-cue=success]').scrollIntoViewIfNeeded();
 await hold(850);await shot('09-repaired');await hold(4650);
 await click('.crumbs a[href="#statistics"]');await see('.sg-world');await hold(1700);
 await client.send('Page.stopScreencast');
 const {data,log,start,sync,ms}=await page.evaluate(()=>endSound());
 const finish=await page.evaluate(()=>(performance.timeOrigin+performance.now())/1000);
 fs.writeFileSync(path.join(out,'sound.webm'),Buffer.from(data,'base64'));
 const report={errors,frames:times.length,first:times[0],start,finish,log,sync,times,ms};
 fs.writeFileSync(path.join(out,'take.json'),JSON.stringify(report,null,2));
 assert.ok(!errors.length);
 for(const name of ['frequency.mp4','mira-welcome.mp4','frequency-success.m4a','card.m4a','motor.m4a','lock.m4a'])
   assert.ok(log.some(r=>r.file===name&&!r.muted),name);
 console.log('Verified live cues',log.length,'frames',times.length,'duration',finish-start);
 await browser.close();browser=null;
 // Match frames to the game audio clock. Frame intervals can be irregular
 // when a static table is on screen. Preserve them without accumulating
 // the JPEG demuxer's frame rounding or changing the pitch of the voice.
 const list=[];
 for(let n=0,j=1,k=0;n<sync.at(-1)[1]*30;n++){
   const at=n/30;
   while(j+1<sync.length&&sync[j][1]<at)j++;
   const [x,y]=sync[j-1],[xx,yy]=sync[j];
   const instant=x+(xx-x)*(at-y)/Math.max(yy-y,1e-6);
   while(k+1<times.length&&times[k+1]<=instant)k++;
   list.push('file frames/'+(k+1)+'.jpg');
 }
 fs.writeFileSync(path.join(out,'timing.txt'),list.join('\n')+'\n');
 spawn(ff,['-n','-v','error','-r','30','-f','concat','-safe','1','-i','timing.txt','-i','sound.webm',
    '-map','0:v','-map','1:a','-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-threads','4','-crf','17','-c:v','libx264','-preset','fast','-c:a','aac','-b:a','160k','-movflags','+faststart','Arrival.mp4'],{cwd:out});
}
run().catch(async e=>{console.error(e);try{await page.screenshot({path:path.join(out,'failed.png')})}catch{}process.exitCode=1}).finally(async()=>{await browser?.close();await host?.close()});
