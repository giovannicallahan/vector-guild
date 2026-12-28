/* A fictional assessor and a synthetic report exercise the offline rubric.
   This fixture does not constitute an academic or personal approval. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
// Derive the result from the two downloaded files, independently of the
// game's audit, grouped statistics, paired-contrast and decision functions.
function contrast(csv){
 const rows=csv.trim().split('\n').slice(1).map(line=>line.split(','));
 assert.equal(rows.length,384);
 const people=new Map();
 for(const [id,,,,cell,ms] of rows){
   if(!people.has(id))people.set(id,{LL:[],HL:[],LH:[],HH:[]});
   people.get(id)[cell].push(Number(ms));
 }
 assert.equal(people.size,12);
 const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
 const changes=[...people.values()].map(c=>{
   for(const v of Object.values(c))assert.equal(v.length,8);
   return mean(c.HH)+mean(c.LL)-mean(c.HL)-mean(c.LH);
 });
 const value=mean(changes);
 const margin=2.200985160091639*Math.sqrt(changes.reduce((sum,x)=>sum+(x-value)**2,0)/132);
 return {value,lo:value-margin,hi:value+margin};
}
module.exports=async function defend(p,shot,out){
 const find=k=>p.locator('[data-pfield="'+k+'"]');
 const next=async()=>p.locator('[data-p=advance]').click();
 const status=()=>p.evaluate(()=>StatisticsPlanet.db.state().project?.status||'protocol');
 const choices=async o=>{for(const [k,v] of Object.entries(o))await find(k).selectOption(v)};
 const fill=async o=>{for(const [k,v] of Object.entries(o))await find(k).fill(v)};
 const download=async key=>{
   const [d]=await Promise.all([p.waitForEvent('download'),p.locator('[data-p='+key+']').click()]);
   const file=path.join(out,d.suggestedFilename());await d.saveAs(file);return fs.readFileSync(file,'utf8');
 };
 const review=async o=>{
   await p.locator('[data-review]').setInputFiles({name:'synthetic-review.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(o))});
   await p.waitForTimeout(110);
 };
 async function checkLabels(){
   const pts=await p.evaluate(()=>[...document.querySelectorAll('.portfolio svg.tall text')].filter(node=>/^S\d+$/.test(node.textContent)).map(node=>{
     const {top,bottom}=node.getBoundingClientRect();return [top,bottom]
   }));
   assert.equal(pts.length,18,'All 18 stations labeled');
   assert.ok(pts.every(([t,b],i)=>b>t&&(!i||t>=pts[i-1][1])),'Station labels must have independent rows');
 }
 const mark=async label=>{
   await p.setViewportSize({width:390,height:844});await shot(label+'-phone');
   const width=await p.evaluate(()=>document.documentElement.scrollWidth);
   assert(width<=391,'Phone overflow '+label+' '+width);
   if(label==='critique')await checkLabels();
   await p.setViewportSize({width:1440,height:920});await shot(label+'-desktop');
   if(label==='critique')await checkLabels();
 };
 await p.locator('#project-title').waitFor();assert.equal(await status(),'protocol');
 assert.equal(await p.locator('.portfolio table').count(),0);
 await next();assert.equal(await status(),'protocol');await mark('protocol');
 await choices({target:'both',unit:'person',exclude:'declared',sign:'negative'});await next();assert.equal(await status(),'rehearsal');
 await mark('rehearsal');
 const modern=await p.evaluate(()=>StatisticsPlanet.db.state().project.rehearsal===2);
 const inspect=async()=>{
   const balanced=contrast(await download('raw'));
   let repeated;
   for(const i of [1,2,3,0]){
     await p.locator('[data-p=view][data-i="'+i+'"]').click();
     if(i===1){assert.match(await p.locator('.bench').innerText(),/366 valid/);await p.reload();await p.locator('#project-title').waitFor();assert.match(await p.locator('.bench').innerText(),/366 valid/)}
     if(i===3&&modern)repeated=contrast(await download('raw'));
   }
   return {balanced,repeated};
 };
 const firstSample=await inspect();
 await choices({timeMethod:'within',binaryMethod:'logit',threshold:'below',check:'different',rival:'order',fresh:'spans'});
 await fill({contrast:modern?'31.26':'21'});await next();assert.equal(await status(),'rehearsal');
 if(modern){
   await p.reload();await p.locator('#project-title').waitFor();
   assert.match(await p.locator('.portfolio').innerText(),/Failed checks 1/);
   assert.equal(await find('contrast').inputValue(),'');
   const {balanced:b,repeated:r}=await inspect();
   assert.notDeepEqual(b,firstSample.balanced);
   assert.notDeepEqual(r,firstSample.repeated);
   const region=b.hi<0?'negative':b.lo>40?'above':b.hi<40?(b.lo>0?'below':'unclear'):(b.lo>0?'cross':'both');
   await choices({threshold:region,fresh:r.hi<0?'negative':r.lo>0?'positive':'spans'});
   await fill({contrast:b.value.toFixed(3)});
 }else await fill({contrast:'31.26'});
 await next();assert.equal(await status(),'proposal');
 if(modern){
   await p.locator('details').filter({hasText:'Compare the samples and the model'}).locator('summary').first().click();
   await mark('rehearsal-results');
 }
 await choices({source:'simulation',method:'rows'});
 await fill({seed:'1248',question:'What is the mean change in detection time at these simulated stations?',plan:'Use each station as its own baseline. Estimate revised minus original in ms. Compare both test orders.',rule:'Check unique identifiers, missing pairs and clock range. Report incomplete stations separately.'});
 await next();assert.equal(await status(),'proposal');
 await choices({method:'paired'});await next();assert.equal(await status(),'report');
 const csv=(await download('data')).trim().split('\n').slice(1).map(x=>x.split(','));
 assert.equal(csv.length,18);
 const mean=rows=>rows.reduce((a,r)=>a+(Number(r[2])-Number(r[1])),0)/rows.length;
 const effect=mean(csv);
 await fill({audit:'All 18 station IDs are unique and both time measurements are present. No observations excluded.',estimate:effect.toFixed(3),analysis:'The observed mean change is '+effect.toFixed(3)+' ms. The difference view shows dispersion around zero.',limits:'A late-period penalty may affect the two sequences differently. The interval assumes independent station differences with a plausible normal distribution.',recipe:'Use simulation version 1 with seed 1248. Subtract column x from y in every row and average all eighteen changes.'});
 await choices({scope:'broad',figure:'second'});await next();assert.equal(await status(),'report');await choices({scope:'bounded'});await mark('project');
 await next();assert.equal(await status(),'defense');
 const response='The AB change is '+mean(csv.filter(r=>r[3]==='AB')).toFixed(2)+' ms and BA is '+mean(csv.filter(r=>r[3]==='BA')).toFixed(2)+' ms. A reversal would weaken the setting effect. Counterbalance sequence to check for a period effect.';
 await fill({response});await next();assert.equal(await status(),'pending');await mark('critique');
 const first=JSON.parse(await download('report')),form=JSON.parse(await download('rubric'));
 if(modern){
   assert.equal(first.rehearsal.failedChecks,1);
   assert.equal(first.rehearsal.samplePairs,2);
   assert.match(first.reviewTrust,/reviewer not verified/i);
 }
 assert.equal(first.registrationAndResponse.response,response);
 assert.equal(first.observations.trim().split('\n').length,19);
 assert.equal(first.reference,form.reference);
 await review(form);assert.equal(await status(),'pending');assert.equal(await p.locator('[data-review]').inputValue(),'');
 const record={reference:form.reference,reviewer:'Synthetic QA fixture',independent:true,scores:[3,3,3,1,3,3],
   evidence:['The paired study is specified.','The paired estimator uses station IDs.','Figure 2 and the sign agree with the rows.','Add a leave-one-out sensitivity check.','Seed and order are recorded.','Sequence means address the critique.'],comment:'Explain deletion sensitivity in ms.',critiqueAccepted:true};
 await review(record);assert.equal(await status(),'report');
 await fill({limits:'Removing one row at a time gives estimates from '+first.leaveOneOutRange.map(x=>x.toFixed(2)).join(' to ')+' ms. This checks single-station influence. It cannot exclude order bias. The paired interval assumes independent, approximately normal differences.'});
 await next();await next();assert.equal(await status(),'pending');
 const second=JSON.parse(await download('report'));assert.notEqual(first.reference,second.reference);
 record.scores.fill(3);await review(record);assert.equal(await status(),'pending');
 record.reference=second.reference;record.evidence[3]='Bounds reproduce from all 18 omissions.';record.comment='Synthetic acceptance fixture only.';
 await review(record);assert.equal(await status(),'defended');
 await p.reload();await p.locator('#project-title').waitFor();
 const done=await p.evaluate(()=>[StatisticsPlanet.stars(),StatProgress.ranks(StatisticsPlanet.db.state()).achieved.length,StatProgress.ranks(StatisticsPlanet.db.state()).title]);
 assert.deepEqual(done,[120,8,'Scholar']);
 assert.match(await p.locator('.portfolio').innerText(),/locally attested, reviewer not verified/i);
 await mark('fixture-scholar');console.log('PASS fictional review, revisions, stale rejection and restored Scholar with 120 stars');
};
// Standalone smoke test starts at the Institute with a legal synthetic replay.
// Existing atlas-tour.cjs imports the same exercise through module.exports.
if(require.main===module)(async()=>{
 const engine=process.env.STEM_ENGINE||process.env.BROWSER||'chromium';
 const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
 const events=require('./statistics-progress.test.js')({quiet:true}).events;
 const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/defense-'+engine+'-'));
 const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'mira-defense-'));
 const host=await require('../preview-site.js')(0),origin=new URL(host.url).origin,errors=[];
 let ctx;
 console.log(engine,out);
 try{
   ctx=await driver.launchPersistentContext(profile,{
     headless:true,viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   await ctx.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(u.origin===origin||['blob:','data:'].includes(u.protocol))return r.continue();
     errors.push('External '+u.origin);return r.abort();
   });
   const p=ctx.pages()[0];p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(events=>{
     const key='mira-statistics-v1';
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:1,revision:1,events}));
   },events);
   await p.goto(host.url+'learn.html#city/capital15');
   const shot=async label=>{
     await p.evaluate(async()=>{await document.fonts.ready;scrollTo(0,0)});
     await p.screenshot({path:path.join(out,label+'.png'),fullPage:true});
   };
   await module.exports(p,shot,out);
   assert.deepEqual(errors,[]);
   const data=await p.evaluate(()=>StatisticsPlanet.db.state().project);
   assert.equal(data.rehearsal,2);assert.equal(data.rejected,1);
   fs.writeFileSync(path.join(out,'test-result.json'),JSON.stringify({engine,errors,data},null,2)+'\n');
 }finally{await ctx?.close();await host.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1});
