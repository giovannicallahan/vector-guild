/* M19 label regression. Four real film/workshop states × six viewport
   sizes × two root text scales. Run once per engine, in a new profile.
   STEM_ENGINE=chromium|webkit PLAYWRIGHT_PATH=… node qa/stem/field-labels.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
assert.ok(['chromium','webkit'].includes(engine),'Set STEM_ENGINE to chromium or webkit');
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const sizes=[[280,760],[320,760],[390,844],[640,300],[755,308],[1280,800]];
const scales=[1,2],start={width:390,height:844};
const evidence=path.resolve(__dirname,'../../../evidence');
fs.mkdirSync(evidence,{recursive:true});
const out=fs.mkdtempSync(path.join(evidence,'pond-labels-'+engine+'-'));
const sw=fs.readFileSync(path.resolve(__dirname,'../../game/sw.js'),'utf8');
const report={engine,revision:sw.match(/var VERSION='([^']+)'/)?.[1],views:[],problems:[],errors:[]};

// Runs in the page. Use the responsive root for this viewport, even after
// switching from the 16 px phone layout to the 17 px desktop layout.
async function measure(scale){
 const root=document.documentElement,stage=document.querySelector('.fl-stage');
 root.style.removeProperty('font-size');
 const base=parseFloat(getComputedStyle(root).fontSize);
 if(scale!==1)root.style.setProperty('font-size',base*scale+'px','important');
 await document.fonts.ready;
 stage.scrollIntoView({block:'center',behavior:'instant'});
 await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
 const area=stage.getBoundingClientRect();
 const inside=(r,b)=>r.left>=b.left-.5&&r.top>=b.top-.5&&r.right<=b.right+.5&&r.bottom<=b.bottom+.5;
 function tag(selector){
   const el=stage.querySelector(selector),r=el.getBoundingClientRect(),style=getComputedStyle(el);
   const range=document.createRange();
   range.selectNodeContents(el);
   const fits=inside(range.getBoundingClientRect(),r)&&inside(r,area);
   // A word can wrap at a discretionary hyphen, but never in the middle
   // of a syllable. Box bounds alone missed a lone "n" in Respiration.
   const splits=[],walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
   for(let node=walk.nextNode();node;node=walk.nextNode()){
     for(const word of node.data.matchAll(/[a-zA-Z₂]+/g)){
       // Chromium includes the previous line's soft hyphen in a range
       // starting just after it. The final rectangle is the letter itself.
       const lineAt=i=>{
         range.setStart(node,i);range.setEnd(node,i+1);
         return [...range.getClientRects()].at(-1)?.top;
       };
       const first=lineAt(word.index),last=lineAt(word.index+word[0].length-1);
       if(first==null||last==null||Math.abs(first-last)>1)splits.push(word[0]);
     }
   }
   return {text:el.innerText.replace(/\u00ad/g,'').replace(/\s+/g,' ').trim(),
     visible:r.width>0&&r.height>0&&style.visibility==='visible'&&style.opacity!=='0',
     fits,splits,font:style.fontSize,left:r.left-area.left,right:r.right-area.left,
     top:r.top-area.top,bottom:r.bottom-area.top};
 }
 const light=tag('.fl-light'),life=tag('.fl-life'),meter=tag('.fl-left');
 return {scale,base,root:parseFloat(getComputedStyle(root).fontSize),width:innerWidth,height:innerHeight,
   overflow:root.scrollWidth-innerWidth,stage:[area.width,area.height],count:stage.querySelectorAll('.fl-tag').length,
   time:document.querySelector('.fl-controls input').value,light,life,meter,
   horizontalGap:life.left-light.right,verticalGap:Math.min(light.top,life.top)-meter.bottom};
}

(async()=>{
 console.log(out);
 const server=await serve();let browser,p;
 try{
   browser=await driver.launch({headless:true,...(engine==='chromium'?{
     channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']
   }:{})});
   report.version=browser.version();
   const ctx=await browser.newContext({viewport:start,serviceWorkers:'block',reducedMotion:'no-preference'});
   await ctx.route('**/*',r=>{
     const url=r.request().url();
     if(url.startsWith(server.url)||/^(blob|data):/.test(url))return r.continue();
     report.errors.push('Unexpected external request');return r.abort();
   });
   p=await ctx.newPage();p.setDefaultTimeout(6000);
   p.on('pageerror',e=>report.errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),new URL(r.url()).pathname])});
   const loc=s=>p.locator(s),click=s=>loc(s).click();
   const inspect=async(name,source,meter,time)=>{
     await loc('.fl-life').waitFor();
     for(const scale of scales)for(const [width,height] of sizes){
       await p.setViewportSize({width,height});
       const x=await p.evaluate(measure,scale),issues=[];
       const label=[name,width,scale].join('-');
       if(x.width!==width||x.height!==height||x.root!==x.base*scale)issues.push('viewport or text scale');
       if(x.overflow>1)issues.push('page overflow');
       if(x.count!==3||x.light.text!==source||x.life.text!=='Respiration uses O₂'||x.meter.text!==meter)issues.push('label content');
       if(time!==undefined&&Number(x.time)!==time)issues.push('film time');
       for(const key of ['meter','light','life']){
         const t=x[key];
         if(!t.fits||!t.visible)issues.push(key+' clipped or hidden');
         if(t.splits.length)issues.push(key+' split '+t.splits.join(', '));
       }
       if(x.horizontalGap<0||x.verticalGap<0)issues.push('overlapping labels');
       report.views.push({label,...x});
       if(issues.length){report.problems.push({label,issues});console.warn(label,issues)}
       await loc('.fl-stage').screenshot({path:path.join(out,label+'.png')});
     }
     await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
     await p.setViewportSize(start);
   };
   await p.goto(server.url+'learn.html#field/M19');
   await loc('[data-field=M19] .fl-next').waitFor();
   assert.equal(await p.evaluate(()=>localStorage.getItem('mira-fields-v1')),null);
   await click('.fl-next');await inspect('cue4','Light fading','18:00 · 8 mg/L',4);
   await click('.fl-next');await inspect('cue8','Photosynthesis off','18:00 · 8 mg/L',8);
   await click('input[name=idea][value="2"]');await click('input[name=reason][value="1"]');
   await click('[data-form=predict] .primary');await loc('[data-act=pin]').waitFor();
   await inspect('lit','Photosynthesis adds O₂','18:00 · 8 mg/L');
   await click('[data-step=time][data-inc="1"]');
   await inspect('dark','Photosynthesis off','21:00 · 7 mg/L');
   assert.equal(report.views.length,4*sizes.length*scales.length);
   assert.deepEqual(report.errors,[]);assert.equal(report.problems.length,0);
   console.log('PASS',engine,report.views.length,'pond label views',report.revision);
 }catch(e){
   report.failure=e.message;
   await p?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
   throw e;
 }finally{
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
   await browser?.close();await server.close();
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1});
