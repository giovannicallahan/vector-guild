/* Inspect the actual SVG letter bounds with native browser fonts.
   Interior collisions are review candidates, since some are intentional
   superpositions. Clipping past a stage edge is a blocking regression. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/world-labels-'+engine+'-'));
(async()=>{
 const host=await serve(0);let ctx;
 try{
   console.log(out);
   ctx=await driver.launch({headless:true,
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   const p=await ctx.newPage({viewport:{width:960,height:650},serviceWorkers:'block'});
   const fail=[];
   await p.route('**/*',r=>r.request().url().startsWith(host.url)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
   p.on('pageerror',err=>fail.push(err.message));
   await p.goto(host.url+'learn.html#menu');await p.locator('.cu-find input').waitFor();
   const ids=await p.evaluate(()=>Object.keys(PlanetLessons));
   let frames=0,labels=0;const issues=[];
   for(let off=0;off<ids.length;off+=25){
     const batch=await p.evaluate(async names=>{
       await document.fonts.ready;
       const stage=document.createElement('div');
       stage.className='fl-over';stage.style.cssText='display:block;position:fixed;top:0;left:0;width:800px;height:450px';
       document.body.append(stage);
       let frames=0,labels=0;const issues=[];
       for(const id of names){
         const m=PlanetLessons[id];
         const values=Object.fromEntries(m.controls.map(c=>[c.id,c.initial]));
         const runs=[1.7,5.7,9.7,13.7,15.7].map(time=>({mode:'intro',values:{...values},time}));
         for(const trial of [{values:{}},...m.trials]){
           Object.assign(values,trial.values);
           runs.push({mode:'experiment',values:{...values},time:16});
         }
         for(const state of runs){
           const tag=[id,frames,state.mode,state.mode==='intro'?state.time:state.values];
           const svg=m.draw({...state,motion:true,data:m.experiment(state.values)});
           if(/\bNaN\b|="(?:Infinity|undefined)"/.test(svg))throw Error('Bad frame '+JSON.stringify(tag));
           stage.innerHTML=svg;
           const root=stage.querySelector('svg');
           if(!root)throw Error('Missing frame '+id);
           const r=root.getBoundingClientRect(),texts=[];
           for(const el of root.querySelectorAll('text')){
             const b=el.getBoundingClientRect();
             if(!b.width||!b.height||!el.textContent.trim()||el.closest('defs,[opacity="0"]'))continue;
             const over=Math.max(r.left-b.left,b.right-r.right,r.top-b.top,b.bottom-r.bottom);
             if(over>2)issues.push([...tag,'clip',Math.round(over),el.textContent]);
             for(const [prior,a] of texts){
               const x=Math.min(b.right,a.right)-Math.max(b.left,a.left);
               const y=Math.min(b.bottom,a.bottom)-Math.max(b.top,a.top);
               if(x>3&&y>Math.min(b.height,a.height)*.55&&prior!==el.textContent)
                 issues.push([...tag,'overlap',Math.round(x),prior,el.textContent]);
             }
             texts.push([el.textContent,b]);labels++;
           }
           frames++;
         }
       }
       stage.remove();
       return {frames,labels,issues};
     },ids.slice(off,off+25));
     frames+=batch.frames;labels+=batch.labels;issues.push(...batch.issues);
   }
   const clips=issues.filter(r=>r[4]==='clip'),review=[...new Set(issues.map(r=>r[0]))];
   fs.writeFileSync(path.join(out,'bounds.json'),JSON.stringify({engine,frames,labels,issues,fail},null,1));
   console.log({engine,frames,labels,clips:clips.length,review});
   assert.deepEqual(fail,[]);assert.equal(clips.length,0);
 }finally{if(ctx)await ctx.close();await host.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
