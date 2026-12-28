/* Local, isolated, real-time capture of Before sunrise → Same average,
   different dawn. Only the test document's audio graph and renderer are
   recorded. No desktop, microphone, notifications or saved progress. */
'use strict';
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const exec=require('node:child_process').execFileSync;
const preview=require('../preview-site'),ff=process.env.FFMPEG||'ffmpeg';
const game=path.resolve(__dirname,'../../game');
const out=fs.mkdtempSync(path.resolve(game,'../../evidence/field-film-'));
const frames=path.join(out,'frames');
fs.mkdirSync(frames);
const write=(name,data)=>fs.writeFileSync(path.join(out,name),data,{flag:'wx'});
let browser,host,page;

function meter(){
  const Native=window.AudioContext;
  const graph=new Native({sampleRate:48000}),output=graph.createMediaStreamDestination();
  const origin=graph.createConstantSource();
  origin.offset.value=0;origin.connect(output);origin.start();
  const tracks=new WeakSet(),kept=[],log=[],cues=[];
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest,...args){
    const result=connect.call(this,dest,...args);
    if(this.context!==graph&&dest===this.context.destination){
      const sink=this.context.createMediaStreamDestination();
      connect.call(this,sink);
      const feed=graph.createMediaStreamSource(sink.stream);
      connect.call(feed,output);
      kept.push(sink,feed);
    }
    return result;
  };
  const original=HTMLMediaElement.prototype.play;
  let epoch,voice=null;
  const seconds=()=>graph.currentTime-epoch;
  HTMLMediaElement.prototype.play=function(...args){
    const file=this.src.split('/').pop();
    const entry={event:'request',file,at:seconds(),muted:this.muted,volume:this.volume};
    log.push(entry);
    if(!this.muted&&!tracks.has(this)){
      const channel=graph.createMediaElementSource(this);
      channel.connect(output);channel.connect(graph.destination);
      kept.push(channel);tracks.add(this);
      if(file==='M19.m4a'||file==='M21.m4a')voice=this;
      for(const event of ['playing','ended','error','waiting']){
        this.addEventListener(event,()=>log.push({event,file,at:seconds(),t:this.currentTime}));
      }
    }
    return original.apply(this,args);
  };
  window.startSound=async()=>{
    await graph.resume();
    const rec=new MediaRecorder(output.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:168000});
    const parts=[];rec.ondataavailable=e=>parts.push(e.data);
    const sync=[],wall=()=>(performance.timeOrigin+performance.now())/1000;
    const start=wall();epoch=graph.currentTime;
    let last='';
    function note(){
      const at=seconds(),stamp=wall();
      sync.push([stamp,at]);
      const caption=document.querySelector('.fl-caption span')?.textContent||'';
      if(voice&&!voice.paused&&last!==caption){
        const file=voice.src.split('/').pop(),id=file.split('.')[0];
        last=caption;
        cues.push({file,caption,index:window.FieldVoice[id].indexOf(caption),at,t:voice.currentTime,stamp});
      }
    }
    note();const every=setInterval(note,40);rec.start(1500);
    window.endSound=()=>new Promise(resolve=>{
      rec.onstop=()=>{
        const blob=new Blob(parts,{type:'audio/webm'}),reader=new FileReader();
        reader.onload=()=>resolve({log,cues,data:reader.result.split(',')[1],start,sync});
        reader.readAsDataURL(blob);
      };
      clearInterval(every);note();rec.stop();
    });
  };
}
function soundtrack(file){
  const bytes=exec(ff,['-nostdin','-v','error','-i',file,'-vn','-ac','1','-ar','8000','-f','s16le','-'],
    {maxBuffer:8*1024*1024});
  return new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2);
}
// Locate one voiced window from each four-second cue in the decoded final
// stream. The original files are read for verification only, never for mixing.
function correlate(source,render,index,expected){
  const rate=8000,n=rate;
  let best=0,start;
  for(let i=rate*4*index;i<rate*(4*index+2.6);i+=800){
    let power=0;
    for(let j=i;j<i+n;j++)power+=source[j]*source[j];
    if(power>best){best=power;start=i}
  }
  assert.ok(best>0);
  const guess=Math.round(expected*rate)+start;
  let corr=-1,offset;
  for(let i=guess-2400;i<=guess+2400;i++){
    let product=0,energy=0;
    for(let j=0;j<n;j++){
      const s=render[i+j];
      product+=s*source[start+j];energy+=s*s;
    }
    const score=product/Math.sqrt(energy*best);
    if(score>corr){corr=score;offset=(i-start)/rate}
  }
  return {corr,offset};
}
function check(take){
  const render=soundtrack(path.join(out,'Field.mp4'));
  const result={duration:render.length/8000,peak:0,cues:[]};
  for(const sample of render)result.peak=Math.max(result.peak,Math.abs(sample)/32768);
  for(const file of ['M19.m4a','M21.m4a']){
    const original=soundtrack(path.join(game,'films/field',file));
    const moments=take.cues.filter(c=>c.file===file);
    assert.deepEqual(moments.map(x=>x.index),[0,1,2,3]);
    for(const cue of moments){
      const {corr,offset}=correlate(original,render,cue.index,cue.at-cue.t);
      const lagMs=Math.round((cue.at-offset-4*cue.index)*1000);
      result.cues.push({file,index:cue.index,at:offset+cue.index*4,lagMs,corr,offset});
    }
  }
  result.maxDriftMs=Math.round(Math.max(...['M19.m4a','M21.m4a'].map(file=>{
    const starts=result.cues.filter(c=>c.file===file).map(x=>x.offset);
    return Math.max(...starts)-Math.min(...starts);
  }))*1000);
  result.endDeltaMs=Math.round(1000*(result.duration-take.sync.at(-1)[1]));
  write('sync.json',JSON.stringify(result,null,2));
  console.log('Final audio checks',JSON.stringify(result));
  assert.ok(Math.abs(result.endDeltaMs)<100);
  assert.ok(result.peak>.08&&result.peak<1);
  assert.ok(result.cues.every(c=>c.corr>.65&&Math.abs(c.lagMs)<200));
  assert.ok(result.maxDriftMs<90);
}

async function run(){
  const revision=fs.readFileSync(path.join(game,'sw.js'),'utf8').match(/var VERSION='([^']+)'/)[1];
  console.log(out,revision);
  host=await preview();
  browser=await pw.chromium.launch({headless:true,channel:'chrome',chromiumSandbox:true,
    args:['--mute-audio','--disable-background-networking','--autoplay-policy=no-user-gesture-required']});
  const viewport={width:1440,height:1060};
  const ctx=await browser.newContext({viewport,serviceWorkers:'block',deviceScaleFactor:1});
  await ctx.route('**/*',r=>r.request().url().startsWith(host.url)?r.continue():r.abort());
  await ctx.addInitScript(meter);
  page=await ctx.newPage();
  const errors=[],shots=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
  page.setDefaultTimeout(9000);
  const el=s=>page.locator(s).first(),see=s=>el(s).waitFor({state:'visible'});
  const click=s=>el(s).click(),hold=t=>page.waitForTimeout(t);
  const shot=async name=>{
    const info=await page.evaluate(()=>({
      wall:(performance.timeOrigin+performance.now())/1000,
      overflow:document.documentElement.scrollWidth-innerWidth,scroll:scrollY,
      stage:document.querySelector('.fl-stage-name')?.innerText,
      warning:document.querySelector('.fl-warning:not([hidden])')?.innerText||'',
      caption:document.querySelector('.fl-caption span')?.innerText
    }));
    shots.push({name,...info});
    assert.ok(info.overflow<=1&&!info.warning,JSON.stringify(info));
    await page.screenshot({path:path.join(out,name+'.png')});
  };
  const choose=(key,i)=>click('label.fl-option:has([name="'+key+'"][value="'+i+'"])');
  const select=(key,i)=>el('[data-knob="'+key+'"]').selectOption({value:String(i)});
  const fill=(key,v)=>el('[name="'+key+'"]').fill(String(v));
  const predict=async(idea,reason,name)=>{
    await choose('idea',idea);await hold(600);
    await choose('reason',reason);await hold(640);
    await el('[name=confidence]').selectOption('1');await hold(570);
    await shot(name);
    await click('[data-form=predict] .primary');await see('[data-act=pin]');await hold(960);
  };
  const play=async names=>{
    await click('.fl-play');
    for(const [i,name] of names.entries()){
      await page.waitForFunction(t=>+document.querySelector('.fl-controls input').value>=t,[1.52,6.08,9.3,13.7][i]);
      await shot(name);
    }
    await page.waitForFunction(()=>document.querySelector('.fl-play')?.getAttribute('aria-label')==='Replay film');
    // The player can pause on the last animation frame just before the
    // browser would dispatch 'ended'. Verify the actual final clock.
    await hold(550);
    assert.equal(+(await el('.fl-controls input').inputValue()),16);
  };
  await page.goto(host.url+'learn.html#field/M19');
  await see('[data-field=M19] .fl-play');await see('.fl-stage .genesis-pond[data-renderer=webgl] canvas:visible');
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.evaluate(()=>localStorage.getItem('mira-fields-v1')),null);
  assert.ok(!(await el('.fl').innerText()).includes('4 mg/L'));
  await hold(550);
  const times=[],client=await ctx.newCDPSession(page);
  client.on('Page.screencastFrame',({data,sessionId,metadata})=>{
    const stamp=metadata.timestamp;
    if(stamp-(times.at(-1)||0)>.024){
      times.push(stamp);fs.writeFileSync(path.join(frames,times.length+'.jpg'),Buffer.from(data,'base64'),{flag:'wx'});
    }
    client.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
  });
  await client.send('Page.startScreencast',{format:'jpeg',quality:94,maxWidth:viewport.width,maxHeight:viewport.height,everyNthFrame:1});
  await page.evaluate(()=>startSound());await hold(760);
  await play(['01-dusk','02-fading','03-life','04-before-sunrise']);
  await predict(2,1,'05-prediction');
  await shot('06-probe');
  for(let i=0;i<4;i++){
    await click('[data-step=time][data-inc="1"]');await hold(680);
  }
  assert.match(await el('.fl-left').innerText(),/4 mg\/L/);
  await shot('07-dawn');
  await click('[data-act=pin]');await hold(680);
  await select('start',1);await hold(1470);assert.match(await el('.fl-left').innerText(),/2 mg\/L/);await shot('08-lower');
  await select('start',0);await hold(790);
  await select('loss',1);await hold(1730);assert.match(await el('.fl-left').innerText(),/6 mg\/L/);await shot('09-shallower');
  assert.ok(await el('[data-act=guide]').isEnabled());
  await click('[data-act=guide]');await see('[data-form=check]');await hold(1150);
  await fill('q0',4);await hold(620);await fill('q1',2);await hold(620);
  await choose('q2',1);await hold(940);await shot('10-application');
  await click('[data-form=check] [type=submit]');await see('[data-act=next]');await hold(2050);
  await click('[data-act=next]');await see('[data-form=check]');await hold(1900);
  await fill('q0',4);await hold(820);await fill('q1',5);await hold(800);
  await choose('q2',1);await hold(1160);await see('.fl-prior');await shot('11-independent');
  await click('[data-form=check] [type=submit]');await see('a.primary[href="#field/M21"]');await hold(960);
  await click('.fl-panel .fl-place summary');await hold(1460);await shot('12-claim');await hold(1640);
  await click('a.primary[href="#field/M21"]');await see('[data-field=M21] .fl-play');await hold(1050);
  await play(['13-equal-means','14-traces','15-extremes','16-compare']);
  await predict(0,2,'17-range-prediction');
  for(const [k,i] of Object.entries({minA:1,maxA:7,minB:2,maxB:6})){
    await select(k,i);await hold(690);
  }
  assert.ok(await el('[data-act=guide]').isEnabled());
  await shot('18-ranges');await hold(2200);
  await client.send('Page.stopScreencast');
  const {data,...take}=await page.evaluate(()=>endSound());
  const finish=await page.evaluate(()=>(performance.timeOrigin+performance.now())/1000);
  Object.assign(take,{revision,errors,shots,first:times[0],frames:times.length,times,finish});
  write('sound.webm',Buffer.from(data,'base64'));
  write('take.json',JSON.stringify(take,null,2));
  await browser.close();browser=null;
  assert.deepEqual(errors,[]);
  assert.deepEqual(take.log.filter(r=>r.event==='request'&&!r.muted).map(r=>r.file),['M19.m4a','M21.m4a']);
  assert.ok(take.log.some(r=>r.file==='pond.mp4'&&r.muted));
  assert.equal(take.log.filter(r=>r.event==='error').length,0);
  console.log('Live frames',times.length,'duration',finish-take.start);
  const list=[],sync=take.sync;
  // Preserve the most recent rendered image at each output frame time.
  // This also preserves pauses on the workbook, with no time compression.
  for(let n=0,j=1,k=0;n<sync.at(-1)[1]*30;n++){
    const at=n/30;
    while(j+1<sync.length&&sync[j][1]<at)j++;
    const [x,y]=sync[j-1],[xx,yy]=sync[j];
    const instant=x+(xx-x)*(at-y)/Math.max(yy-y,1e-6);
    while(k+1<times.length&&times[k+1]<=instant)k++;
    list.push('file frames/'+(k+1)+'.jpg');
  }
  write('timing.txt',list.join('\n')+'\n');
  exec(ff,['-n','-v','error','-r','30','-f','concat','-safe','1','-i','timing.txt','-i','sound.webm',
    '-map','0:v','-map','1:a','-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709',
    '-threads','4','-crf','17','-c:v','libx264','-preset','fast','-c:a','aac','-b:a','164k','-movflags','+faststart','Field.mp4'],{cwd:out});
  check(take);
}

async function probe(){
  const engine=process.env.STEM_ENGINE||'chromium';
  console.log(out,engine);
  host=await preview();
  browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{} )});
  const report={engine,errors:[],screens:[],issues:[]};
  try{
    const ctx=await browser.newContext({viewport:{width:320,height:760},serviceWorkers:'block',hasTouch:true,reducedMotion:'reduce'});
    await ctx.route('**/*',r=>r.request().url().startsWith(host.url)?r.continue():r.abort());
    page=await ctx.newPage();page.setDefaultTimeout(7000);
    page.on('pageerror',e=>report.errors.push(e.message));
    const el=s=>page.locator(s).first();
    const tap=s=>el(s).tap();
    const check=async name=>{
      await page.evaluate(()=>document.fonts.ready);
      const sample=await page.evaluate(()=>{
        const q=s=>document.querySelector(s);
        const stage=q('.fl-stage').getBoundingClientRect();
        const tags=Array.from(document.querySelectorAll('.fl-stage .fl-tag')).map(el=>{
          const {x,y,width,height}=el.getBoundingClientRect();
          return {label:el.textContent,x:x-stage.x,y:y-stage.y,width,height};
        });
        const issues=[];
        if(document.documentElement.scrollWidth>innerWidth+1)issues.push('horizontal overflow');
        for(const [i,a] of tags.entries()){
          if(a.x<0||a.y<0||a.x+a.width>stage.width+1||a.y+a.height>stage.height+1)issues.push(['clipped',a.label]);
          for(const b of tags.slice(i+1)){
            const dx=Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x);
            const dy=Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y);
            if(dx>1&&dy>1)issues.push(['overlap',a.label,b.label,dx,dy]);
          }
        }
        const chart=q('.fl-stage .fl-chart');
        if(chart){
          const r=chart.getBoundingClientRect();
          if(r.top<stage.top-1||r.bottom>stage.bottom+1)issues.push(['chart cut',stage.height,r.height]);
        }
        return {stage:[stage.width,stage.height],tags,issues};
      });
      if(sample.issues.length)report.issues.push({name,issues:sample.issues});
      report.screens.push({name,...sample});await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
    };
    for(const id of ['M19','M21']){
      await page.goto(host.url+'learn.html#field/'+id);await el('[data-field='+id+'] .fl-play').waitFor();
      await check(id+'-start');
      await el('.fl-next').focus();await page.keyboard.press('Enter');await page.keyboard.press('Enter');
      assert.equal(+(await el('.fl-controls input').inputValue()),8);
      assert.equal(await el('.fl-caption span').innerText(),await page.evaluate(id=>FieldVoice[id][2],id));
      await check(id+'-still');
      await tap('.fl-script summary');await tap('[data-seek="12"]');
      assert.equal(+(await el('.fl-controls input').inputValue()),12);
      await page.setViewportSize({width:390,height:844});await check(id+'-transcript');
      await page.setViewportSize({width:320,height:760});
      assert.equal(await page.evaluate(id=>FieldRecords.open(localStorage).page(FieldLessons[id]).prediction,id),null);
      await tap('[name=idea][value="2"]');await tap('[name=reason][value="1"]');
      await tap('[data-form=predict] .primary');await el('[data-act=pin]').waitFor();
      if(id==='M19'){
        assert.ok(!(await el('.fl-data').textContent()).includes('4 mg/L'));
        await el('[data-knob=time]').focus();await page.keyboard.press('End');
        assert.match(await el('.fl-left').innerText(),/4 mg\/L/);
        await tap('[data-act=pin]');await el('[data-knob=loss]').selectOption({value:'1'});
        assert.match(await el('.fl-left').innerText(),/6 mg\/L/);
      }else{
        for(const [key,k] of Object.entries({minA:7,maxA:1,minB:2,maxB:6}))await el('[data-knob='+key+']').selectOption({value:String(k)});
        assert.equal(await el('[data-act=guide]').isEnabled(),false);
        assert.match(await el('.fl-response').innerText(),/reversed/);
        await el('[data-knob=minA]').selectOption({value:'1'});
        await el('[data-knob=maxA]').selectOption({value:'7'});
        assert.equal(await el('[data-act=guide]').isEnabled(),true);
      }
      await check(id+'-lab');
      const before=await page.evaluate(()=>localStorage.getItem('mira-fields-v1'));
      await tap('[data-act=film]');await tap('.fl-next');await tap('[data-act=film]');
      assert.equal(await page.evaluate(()=>localStorage.getItem('mira-fields-v1')),before);
      await page.reload();await el('[data-act=pin]').waitFor();
      assert.equal(await page.evaluate(()=>localStorage.getItem('mira-fields-v1')),before);
    }
    assert.deepEqual(report.errors,[]);
    console.log('Checked stills, touch, keyboard, records, pins and reloads',engine,JSON.stringify(report.issues));
  }finally{
    write('probe.json',JSON.stringify(report,null,2));
  }
}

(process.argv.includes('--probe')?probe():run()).catch(async e=>{
  console.error(e);try{await page.screenshot({path:path.join(out,'failed.png')})}catch{}
  process.exitCode=1;
}).finally(async()=>{await browser?.close();await host?.close()});
