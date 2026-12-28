/* Run a real, uninterrupted first visit from a clean profile. The only goto
   opens index.html. No preloaded events, journal writes, dispatch shortcuts,
   answer-key lookups or direct links. Requires installed Playwright.
   Screenshots go to STEM_EVIDENCE, or to an existing sibling evidence folder.
   STEM_ENGINE=chromium|webkit PLAYWRIGHT_PATH=… node qa/stem/field-bridge.cjs */
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-field-bridge-'));
const out=fs.mkdtempSync(path.join(process.env.STEM_EVIDENCE||path.resolve(__dirname,'../../../evidence'),'field-bridge-'+engine+'-'));
const report={engine,profile,screens:[],stars:[],journey:[],media:[],errors:[],status:'running'};
const version=()=>fs.readFileSync(path.resolve(__dirname,'../../game/sw.js'),'utf8').match(/var VERSION='([0-9a-f]+)'/)[1];
const journals=['mira-statistics-v1','mira-fields-v1'];
// The fixed, independently solved first two cases of each city from statistics-route.cjs.
const order=['cases','variables','scales','population','bias','design','ethics','capital01'];
const expected=[
 [/one request/i,/own request id/i,/one time point/i,/at one time/i],
 [/telescope id/i,/id digits/i,/mass in grams/i,/same increment/i],
 [/order the grades/i,/express rank/i,/difference is 10/i,/celsius increments/i],
 [/all 400/i,/full registered/i,/30 inspected/i,/selected permits/i],
 [/randomly select/i,/no chance/i,/respondents only/i,/excluded customers/i],
 [/an association/i,/experience could/i,/causal comparison/i,/random assignment helps/i],
 [/combine or withhold/i,/rare combination/i,/coarse region/i,/minimum detail/i],
 [/whole registry/i,/revised frame/i,/randomly sample all/i,/never visit/i]
];

let ctx,p,host;
const loc=css=>p.locator(css),wait=css=>loc(css).first().waitFor();
const click=css=>loc(css).first().click(),link=(hash,scope='main')=>click(scope+' a[href="#'+hash+'"]');
const action=(key,n)=>click('[data-s="'+key+'"]'+(n===undefined?'':'[data-value="'+n+'"]'));
const answer=pattern=>loc('[data-s=answer]').filter({hasText:pattern}).click();
const saved=()=>p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),journals);
const stage=name=>{report.journey.push({name,url:p.url()});console.log(name)};
async function stars(n,why){
 const value=await loc('.score i').innerText();report.stars.push([why,value]);
 assert.equal(value,'★ '+n,why);
}
async function shot(name,fullPage=false){
 await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(180);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');
 await p.screenshot({path:path.join(out,name+'.png'),fullPage});
 report.screens.push(name+'.png');
}
async function playing(css,clip){
 // The welcome seeks to its opening cue before metadata has loaded.
 await p.waitForFunction(({sel,start})=>{
   const v=document.querySelector(sel);
   return v&&v.currentTime>start+0.48&&v.readyState>=2&&v.videoWidth&&v.videoHeight&&!v.paused&&!v.ended;
 },{sel:css,start:clip.endsWith('mira-welcome.mp4')?2.8:0},{timeout:13000});
 const video=await loc(css).evaluate(v=>({src:new URL(v.currentSrc).pathname,time:v.currentTime,
   width:v.videoWidth,height:v.videoHeight,playing:!v.paused&&!v.ended,muted:v.muted}));
 report.media.push(video);
 assert.ok(video.src.endsWith(clip)&&video.width>0&&video.height>0&&video.playing,JSON.stringify(video));
}
async function arrival(){
 await p.goto(host.url+'index.html');
 await wait('dialog.mc-welcome[open] .mcw-audio');
 stage('First arrival');assert.deepEqual(await saved(),[null,null]);
 await shot('01-arrival');await click('.mcw-audio');await wait('.mcw-inflight');
 await p.waitForTimeout(1850);await shot('02-flight');
 await playing('.mcw-contact video','/orbit/mira-welcome.mp4');await shot('03-welcome');
 await p.waitForFunction(()=>!document.querySelector('.mcw-contact video'),null,{timeout:16000});
 await click('.mc-land');await wait('.mcs-atlas .mcs-planet');await p.waitForTimeout(700);
 assert.equal(await loc('dialog.mc-welcome[open]').count(),0);
 await stars(0,'original welcome');assert.ok(await loc('a.mc-first').isVisible(),'first visit start prompt');await shot('04-map');
 await link('menu','.mast');await wait('.cu-hero a.next');assert.equal(await loc('main .next').count(),1);
 await link('subject/mathematics','.cu');await wait('main .catalog a[href="#statistics"]');
 assert.equal(await loc('main h1').first().innerText(),'Mathematics');
 stage('Mathematics');await link('statistics');await wait('.sg-stage');await p.waitForTimeout(680);
 await shot('05-statistics');await loc('.sg-select').selectOption({value:'01'});
 await click('.sg-open');await wait('.country-list');await stars(0,'before first lesson');
 assert.equal(await loc('main h1').first().innerText(),'Foundations');
 await shot('06-foundations');await link('city/cases','.country-list');
}
async function foundations(){
 for(const [i,id] of order.entries()){
   if(i)await linkNext(id);
   await wait('[data-s=predict]');stage('Foundations · '+id);
   if(!i){
     await click('.mco-play');await playing('video.mco-video','/statistics/cases.mp4');
     await shot('07-cases');await click('.mco-play');await stars(0,'opening film');
   }
   for(let k=0;k<2;k++){
     await action('predict','unsure');await action('set',1);await wait('[data-s=answer]');
     if(!i&&!k){await action('pin');await wait('.pinned');await shot('08-claim')}
     if(i===2||i===7){
       const choices=i===2?(k?[0,2]:[0,1,2]):(k?[2,1,0]:[1,3,0,4,2]);
       const classify=i===2?!k:!!k;
       for(const [n,v] of choices.entries()){
         await click('[data-s=craft][data-index="'+(classify?n:v)+'"]'+(classify?'[data-value="'+v+'"]':''));
       }
     }
     await answer(expected[i][2*k]);await answer(expected[i][2*k+1]);await action('check');
     if(!k){await wait('[data-s=next]');await stars(i,id+' guide');await action('next')}
   }
   await wait('.result');await stars(i+1,id+' independent');
 }
 await shot('09-foundations-complete');await linkNext('frequency');
}
const linkNext=id=>click('a.primary[href="#city/'+id+'"]');
async function tally(counts){
 for(const [i,count] of counts.entries()){
   for(let j=0;j<count;j++)await click('[data-s=count][data-index="'+i+'"][aria-label^=Increase]');
 }
 await action('build');
}
async function frequency(){
 await wait('video.mco-video');stage('Frequency tables');
 await click('.mco-play');await playing('video.mco-video','/statistics/frequency.mp4');await shot('10-frequency');
 await p.waitForFunction(()=>document.querySelector('video.mco-video')?.ended,null,{timeout:26000});
 await stars(8,'film before prediction');
 await action('predict','agree');await wait('.tally');
 assert.deepEqual(await loc('.request-cards span').allTextContents(),Array.from('ABACBABACA',(x,i)=>'R'+(i+1)+x));
 await tally([5,3,2]);assert.deepEqual(await loc('tbody td:last-child').allTextContents(),['50%','30%','20%']);
 await action('pin');await wait('[data-s=recover]');await shot('11-frequency-chart');
 await loc('[data-s=recover]').filter({hasText:/R6 · A/}).click();
 await answer(/A leads after/);await answer(/Restoring A adds/);await action('check');
 await wait('[data-s=next]');await stars(8,'frequency guide');await action('next');
 await action('predict','unsure');await tally([3,3,2]);await answer(/J and K tie/);await answer(/same greatest/);
 await action('check');await wait('.result');await stars(9,'frequency independent');await shot('12-frequency-earned');
}

async function checkField(answers){
 await wait('[data-form=check]');
 for(const [i,v] of answers.entries()){
   const sel='input[name=q'+i+']';
   if(typeof v==='string')await loc(sel).fill(v);else await click(sel+'[value="'+v+'"]');
 }
 await click('[data-form=check] [type=submit]');
}
async function study(id,n){
 await wait('[data-field='+id+'] .fl-play');stage('Field study · '+id);
 await click('.fl-play');await p.waitForFunction(()=>+document.querySelector('.fl-controls input').value>.4);
 await click('.fl-play');await stars(n,id+' film');await shot(id+'-observatory');
 const oxygen=id==='M19';
 // A plausible wrong prediction for M21 must not disqualify independent evidence later.
 await click('input[name=idea][value="2"]');await click('input[name=reason][value="'+(oxygen?1:0)+'"]');
 await click('[data-form=predict] .primary');await wait('[data-act=pin]');
 const set=(k,n)=>loc('[data-knob='+k+']').selectOption({value:String(n)});
 if(oxygen){
   for(let j=0;j<4;j++)await click('[data-step=time][data-inc="1"]');
   await click('[data-act=pin]');await set('start',1);await set('start',0);await set('loss',1);
 }else{
   for(const [key,value] of Object.entries({minA:1,maxA:7,minB:2,maxB:6}))await set(key,value);
 }
 await shot(id+'-experiment',true);await click('[data-act=guide]');
 await checkField(oxygen?['4','2',1]:[0,'2',1]);await wait('[data-act=next]');
 await stars(n,id+' guide');await click('[data-act=next]');
 await wait('.fl-prior');
 assert.match(await loc('.fl-prior').innerText(),/Your experiment · Use the new evidence/i);
 if(oxygen)await shot('M19-transfer',true);
 await checkField(oxygen?['4','5',1]:['4','2',0,1]);await wait('[data-act=practice]');
 const title=await loc('.fl-prior').innerText(),scene=await loc('.fl-panel .fl-case').innerText();
 assert.match(title,/Your saved experiment/i);assert.match(scene,/Independent evidence/i);
 if(oxygen){
   const model=await loc('.fl-stage .fl-left').innerText(),spoken=await loc('.fl-stage').getAttribute('aria-label');
   const feedback=await loc('.fl-panel .fl-good').allTextContents();
   report.pond={title,model,spoken,scene,feedback};
   assert.match(model,/06:00\s*·\s*6 mg\/L/);assert.match(spoken,/06:00 6 mg\/L/);
   assert.match(scene,/second pond.*12 hours.*7 mg\/L.*3 hours.*0\.5 mg\/L/i);
   assert.match(feedback.join(' '),/4 losses of 0\.5 mg\/L from 7 mg\/L to get 5 mg\/L/);
 }
 await stars(n+1,id+' independent');await shot(id+'-discovery',true);
}
async function pond(){
 await link('map','nav');await wait('.mcs-atlas .mcs-planet');
 assert.equal(await loc('a.mc-first').count(),0,'start prompt leaves after progress');
 await link('menu','.mast');await wait('.cu-continue.next[href^="#city/"]');
 assert.equal(await loc('main .next').count(),1);assert.equal(await loc('.cu-hero').count(),0);
 await link('subject/biology','.cu');await wait('main a[href="#field-planet/U04-P01"]');
 assert.equal(await loc('main h1').innerText(),'Biology');stage('Biology');
 await link('field-planet/U04-P01');await link('field-country/U04-P01-C04');
 await wait('main a[href="#field/M19"]');await shot('13-biology');
 await link('field/M19');await study('M19',9);
 await click('a.primary[href="#field/M21"]');await study('M21',10);
}
async function join(){
 const [stats,field]=await saved();
 assert.ok(stats&&field);await click('a.option[href="#country/03"]');await wait('.country-list');
 stage('Variability');await stars(11,'enter Variability');
 assert.equal(await loc('main h1').innerText(),'Variability');
 report.gate=await loc('main .callout').innerText();assert.match(report.gate,/Descriptive Statistics/i);
 await wait('.callout a[href="#country/02"]');
 assert.match(await loc('.country-list a[href="#city/range"]').innerText(),/locked/i);
 await shot('14-variability',true);await link('field/M21','.country-list');await wait('[data-act=practice]');
 await stars(11,'return from Variability');assert.equal((await saved())[1],field);
}
async function notebook(){
 const before=await saved();
 await link('notebook','nav');await wait('[data-s=export-stat]');stage('Statistics notebook');
 await stars(11,'combined notebook');
 const lectures=loc('main section.paper:has([data-s=export-stat]) > details');
 report.stats=await lectures.locator('> summary').allTextContents();
 assert.equal(report.stats.length,9);
 for(const name of report.stats)assert.match(name,/★ Restored/);
 const f=lectures.filter({has:loc('a[href="#city/frequency"]')});
 await f.locator('> summary').click();
 const content=await f.innerText();
 assert.match(content,/Tally · 5 \/ 3 \/ 2/);assert.match(content,/Tally · 3 \/ 3 \/ 2/);
 assert.match(content,/Case 2 · Correct · Independent/);
 await shot('15-atlas-notebook',true);await link('field-notes');await wait('#field-backup');
 stage('Field notebook');await stars(11,'field notebook');
 const papers=loc('main section.paper:has(h2 a)');
 report.fields=await papers.locator('h2').allTextContents();
 assert.equal(report.fields.length,2);
 for(const id of ['M19','M21']){
   const row=papers.filter({has:loc('a[href="#field/'+id+'"]')});
   await row.locator('summary').filter({hasText:'Recorded observation'}).click();
   await row.locator('summary').filter({hasText:'Applications and feedback (2)'}).click();
   const record=await row.innerText();
   assert.match(record,/★ Discovered/i);assert.match(record,/On your own 1 · Unaided · Correct/);
   if(id==='M19'){
     assert.match(record,/06:00\s+6 mg\/L/);assert.match(record,/Net loss so far\s+2 mg\/L/);
     assert.match(record,/What is the last reading\? — 5 mg\/L · Correct/);
     report.pond.notebook=record.split('\n').filter(line=>/06:00|last reading/.test(line));
   }else{
     assert.match(record,/Your span · A\s+4 mg\/L/);assert.match(record,/Your span · B\s+2 mg\/L/);
     assert.match(record,/Same range · The two averages/);
   }
   assert.match(record,/Next practice/);assert.ok(await row.locator('table').first().isVisible());
 }
 await shot('16-field-notebook',true);
 await link('notebook','.crumbs');await wait('[data-s=export-stat]');await p.reload();await wait('[data-s=export-stat]');
 await stars(11,'notebooks after reload');assert.deepEqual(await lectures.locator('> summary').allTextContents(),report.stats);
 await link('field-notes');await wait('#field-backup');assert.deepEqual(await papers.locator('h2').allTextContents(),report.fields);
 assert.deepEqual(await saved(),before,'opening both notebooks and reloading preserved exact journals');
 assert.deepEqual(await p.evaluate(()=>['vector-guild-save-v2','genesis-expedition-v1:a','mira-stem-v1'].map(k=>localStorage.getItem(k))),[null,null,null]);
 report.journalBytes=before.map(k=>Buffer.byteLength(k));stage('Both notebooks persisted');
}
async function run(){
 report.build=version();console.log(out,report.build);host=await serve();
 ctx=await driver.launchPersistentContext(profile,{
   headless:true,viewport:{width:1360,height:930},hasTouch:true,reducedMotion:'no-preference',serviceWorkers:'block',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking','--disable-component-update']}:{}),
 });
 await ctx.route('**/*',r=>{
   const value=r.request().url();
   if(value.startsWith(host.url)||/^(blob|data):/.test(value))return r.continue();
   report.errors.push(['external',new URL(value).origin]);return r.abort();
 });
 if(engine==='webkit')await ctx.addInitScript(()=>{
   // Isolate audio output. Leave the player's mute and all journal controls intact.
   const output=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'volume');
   Object.defineProperty(HTMLMediaElement.prototype,'volume',{...output,set(){output.set.call(this,0)}});
   const native=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){this.volume=0;return native.call(this)};
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(dest,...args){
     if(dest!==this.context.destination)return connect.call(this,dest,...args);
     const silent=this.context.createGain();silent.gain.value=0;
     connect.call(silent,dest);connect.call(this,silent,...args);return dest;
   };
 });
 p=ctx.pages()[0]||await ctx.newPage();p.setDefaultTimeout(7800);
 p.on('pageerror',err=>report.errors.push(err.message));p.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url()])});
 await arrival();await foundations();await frequency();await pond();await join();await notebook();
 assert.deepEqual(report.errors,[]);assert.equal(version(),report.build,'Runtime changed during test');report.status='pass';
 console.log('PASS',engine,report.stars.length,'star checks,',report.screens.length,'screenshots,',report.gate,report.journalBytes);
}
run().catch(async e=>{
 process.exitCode=1;report.status='failed';report.failure=e.stack;
 console.error(e.stack.slice(0,1050),p?.url(),report.errors.slice(0,4));
 if(p){
   await p.screenshot({path:path.join(out,'failed.png')}).catch(()=>{});
   fs.writeFileSync(path.join(out,'failure.txt'),await loc('body').innerText().catch(()=>''));
 }
}).finally(async()=>{
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 await ctx?.close();await host?.close();
});
