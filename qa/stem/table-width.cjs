/* Narrow phone regression. Run with PLAYWRIGHT_PATH and optional
   STEM_ENGINE=webkit. STEM_TABLE_BASELINE=ed9b299 serves only the earlier CSS
   on the isolated loopback host for before/after comparison. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const preview=require('../preview-site.js'),tour=require('./statistics-progress.test.js');
const {P}=require('./statistics-load.cjs');
const engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const widths=[320,360,390],baseline=process.env.STEM_TABLE_BASELINE;
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/table-width-'+engine+'-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-tables-'));
const errors=[],failures=[];

function samples(){
 const original=tour({quiet:true}).events;
 const grouped=tour({before:'capital01'}).events;
 const event=(id,type,fields={})=>({id,type,time:40000,...fields});
 const charter=[...grouped,event('capital01','visit'),event('capital01','predict',{edition:2,value:'unsure'}),
   event('capital01','set',{index:0,value:2}),event('capital01','pin'),event('capital01','craft',{index:1})];
 const interpretation=[...original,event('interpretation','visit'),event('interpretation','practice'),
   event('interpretation','predict',{edition:2,value:'unsure'}),event('interpretation','pin')];
 const project=original.slice();
 const edit=(type,args={})=>project.push(event('capital15','project',{value:{type,...args}}));
 const fields=o=>Object.entries(o).forEach(([key,value])=>edit('edit',{key,value}));
 fields({target:'both',unit:'person',exclude:'declared',sign:'negative'});edit('advance');
 const rehearsal=project.slice();
 for(const index of [1,2,3,0])edit('view',{index});
 fields({timeMethod:'within',binaryMethod:'logit',threshold:'below',check:'different',rival:'order',fresh:'spans',contrast:'31.26'});edit('advance');
 const settings={source:'simulation',method:'paired',seed:'1248'};
 fields({...settings,question:'Compare the mean paired change in detection time at the same stations.',
   plan:'Difference B minus A per station, then average over the complete pairs.',
   rule:'Inspect duplicate station identifiers and exclude incomplete pairs.'});
 edit('advance');
 fields({scope:'bounded',figure:'second',estimate:StatProject.results(settings).estimate.toFixed(3),
   audit:'The station identifiers are unique and no pair is missing.',
   analysis:'The paired changes vary across stations in both orders.',
   limits:'A period effect could bias the average change within stations.',
   recipe:'Generate station data with seed 1248 and average each paired change.'});
 edit('advance');
 fields({response:'Compare the two test sequences and check for a reversal by order before drawing conclusions.'});
 edit('advance');
 return {charter,interpretation,protocol:original,rehearsal,pending:project,notebook:original};
}
function probe(){
 const split=[],controls=[],issues=[],metrics=[];
 let numbers=0;
 const visible=e=>e.getClientRects().length>0;
 const box=e=>e.getBoundingClientRect();
 const all=sel=>[...document.querySelectorAll(sel)].filter(visible);
 const checkWords=(cell,out)=>{
   const node=cell.firstChild;
   if(node?.nodeType!==3)return;
   for(const match of node.data.matchAll(/[-−+]?\d+(?:\.\d+)?(?:e[-+]?\d+)?|[\p{L}]{4,}/giu)){
     if(/\d/.test(match[0]))numbers++;
     const range=document.createRange();
     range.setStart(node,match.index);range.setEnd(node,match.index+match[0].length);
     const rects=[...range.getClientRects()];
     if(rects.some(r=>Math.abs(r.top-rects[0].top)>3))out.push(match[0]);
   }
 };
 for(const table of all('.reading table')){
   const host=table.closest('.reading');
   const t=table.caption?.textContent;
   const scroll=host.scrollWidth-host.clientWidth;
   metrics.push([t,host.clientWidth,Math.round(box(table).width),scroll]);
   if(box(host).left< -1||box(host).right>innerWidth+1)issues.push(t+' escapes viewport');
   if(scroll>1){
     if(host.tabIndex!==0||getComputedStyle(host).overflowX!=='auto')issues.push(t+' inaccessible overflow');
     host.scrollLeft=scroll;
     if(host.scrollLeft<scroll-2)issues.push(t+' last column unreachable');
     host.scrollLeft=0;
   }
   for(const cell of table.querySelectorAll('th,td'))checkWords(cell,split);
 }
 for(const c of all('.param button,.practical button'))checkWords(c,controls);
 const selects=all('.portfolio select');
 for(const x of selects){
   if(box(x).height<44||Math.abs(box(x).width-box(x.parentElement).width)>2)issues.push('Select size '+x.dataset.pfield+' '+box(x).width+' × '+box(x).height);
 }
 for(const svg of all('svg.tall'))if(getComputedStyle(svg).maxHeight!=='none')issues.push('Tall SVG constrained');
 const picker=document.querySelector('[data-review]');
 if(picker){
   const holder=picker.parentElement,style=getComputedStyle(holder);
   if(Math.abs(box(holder).width-box(holder.parentElement).width)>2)issues.push('Narrow review field');
   const delta=holder.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-box(picker).width;
   if(Math.abs(delta)>2||box(picker).height<44)issues.push('File control size '+delta);
 }
 if(document.documentElement.scrollWidth>innerWidth+1)issues.push('Page overflow');
 return {split,controls,numbers,issues,metrics};
}
async function main(){
 const host=await preview(),origin=new URL(host.url).origin;
 const ctx=await driver.launchPersistentContext(profile,{headless:true,viewport:{width:360,height:800},
   isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
 });
 try{
   const earlier=baseline?execFileSync('git',['show',baseline+':game/stem/statistics/planet.css'],{cwd:path.resolve(__dirname,'../..'),encoding:'utf8'}):null;
   await ctx.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(u.protocol==='blob:'||u.protocol==='data:')return r.continue();
     if(u.origin!==origin){errors.push('External request '+u.origin);return r.abort()}
     if(u.pathname==='/fixture')return r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Fresh synthetic history</title>'});
     if(earlier&&u.pathname==='/stem/statistics/planet.css')return r.fulfill({status:200,contentType:'text/css',body:earlier});
     return r.continue();
   });
   const p=ctx.pages()[0];p.setDefaultTimeout(8600);
   p.on('pageerror',e=>errors.push(e.message));
   let nr=0,nt=0;
   console.log('Screens',out,'profile',profile);
   for(const [state,events] of Object.entries(samples())){
     const doc={v:1,revision:1,events},s=P.replay(doc);
     if(state==='pending'||state==='rehearsal')assert.equal(s.project.status,state);
     const hash=state==='notebook'?state:'city/'+s.current;
     await p.goto(host.url+'fixture');
     await p.evaluate(([k,v])=>localStorage.setItem(k,v),[P.KEY,JSON.stringify(doc)]);
     await p.goto(host.url+'learn.html#'+hash);
     if(state==='charter')await p.reload();
     const where={charter:'.bench>.reading',interpretation:'.bench>.reading',protocol:'.portfolio select',
       rehearsal:'.reading[aria-label^="Repeated measures"]',pending:'[data-review]',notebook:'#stat-file'}[state];
     await p.locator(where).first().waitFor({state:'attached'});
     if(['notebook','rehearsal'].includes(state))await p.evaluate(()=>document.querySelectorAll('main details').forEach(d=>d.open=true));
     await p.evaluate(()=>document.fonts.ready);
     for(const width of widths){
       await p.setViewportSize({width,height:800});
       const r=await p.evaluate(probe);
       nt+=r.metrics.length;nr+=r.numbers;
       const focus=r.metrics.find(([t])=>/ANOVA|Repeated measures|Repair the observer/.test(t));
       if(state==='charter'){
         assert.equal(await p.locator('th').filter({hasText:'Observed'}).count(),2);
         if(r.metrics.some(x=>x[3]>1))r.issues.push('Charter needs horizontal scroll');
       }
       if(['interpretation','rehearsal'].includes(state)){
         assert.ok(focus&&r.numbers>=12);
         if(r.metrics.some(([t,,,overflow])=>/ANOVA|Repeated measures/.test(t)&&overflow>1))r.issues.push('ANOVA needs horizontal scroll');
       }
       const bad=[...new Set([...r.split,...r.controls,...r.issues])];
       if(bad.length)failures.push([state,width,bad.slice(0,9)]);
       console.log(state,width,r.metrics.length,'tables',r.split.length,'splits',focus?.slice(1)||'',bad.slice(0,3));
       if(state!=='notebook'){
         await p.locator(where).first().evaluate(el=>el.scrollIntoView({block:'center'}));
         await p.screenshot({path:path.join(out,state+'-'+width+'.png'),animations:'disabled'});
       }
     }
   }
   console.log(engine,nt,'tables',nr,'number tokens, including button labels',failures.length,'problem screens');
   assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
 }finally{await ctx.close();await host.close()}
}
main().catch(e=>{console.error(e.stack.slice(0,1450));process.exitCode=1});
