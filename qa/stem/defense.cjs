/* A fictional assessor and a synthetic report exercise the offline rubric.
   This fixture does not constitute an academic or personal approval. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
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
 assert.equal((await download('raw')).trim().split('\n').length,385);
 for(const i of [1,2,3,0]){
   await p.locator('[data-p=view][data-i="'+i+'"]').click();
   if(i===1){assert.match(await p.locator('.bench').innerText(),/366 valid/);await p.reload();await p.locator('#project-title').waitFor();assert.match(await p.locator('.bench').innerText(),/366 valid/)}
 }
 await choices({timeMethod:'within',binaryMethod:'logit',threshold:'below',check:'different',rival:'order',fresh:'spans'});
 await fill({contrast:'21'});await next();assert.equal(await status(),'rehearsal');
 await fill({contrast:'31.26'});await next();assert.equal(await status(),'proposal');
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
 assert.equal(first.registrationAndResponse.response,response);
 assert.equal(first.observations.trim().split('\n').length,19);
 assert.equal(first.reference,form.reference);
 await review(form);assert.equal(await status(),'pending');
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
 await mark('fixture-scholar');console.log('PASS fictional review, revisions, stale rejection and restored Scholar with 120 stars');
};
