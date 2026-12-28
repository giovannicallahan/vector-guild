/* Compare only the search renderer on a common set of served lessons.
   STEM_COMPARE_SHELL=/absolute/path/to/earlier/game/stem/cosmos.js */
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),serve=require('../preview-site.js');
const engine=process.env.STEM_ENGINE||'chromium';
const browser=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
async function run(){
 const before=fs.readFileSync(process.env.STEM_COMPARE_SHELL,'utf8');
 const host=await serve(0);
 let b;
 try{
   b=await browser.launch({headless:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{})});
   const results=[],errors=[];
   for(const old of [true,false,false,true]){
     const p=await b.newPage({viewport:{width:360,height:740},hasTouch:true,serviceWorkers:'block'});
     p.on('pageerror',e=>errors.push(e.message));
     await p.route('**/stem/cosmos.js',r=>old?r.fulfill({body:before,contentType:'application/javascript'}):r.continue());
     await p.goto(host.url+'learn.html#list');await p.locator('#matches a').first().waitFor();
     const result=await p.evaluate(()=>{
       const more=document.querySelector('button.more'),box=document.querySelector('#matches'),initial=box.firstElementChild;
       const times=[];
       while(!more.hidden){
         const n=box.childElementCount,t=performance.now();
         more.click();
         // Include synchronous style and layout for a phone-width list.
         void box.offsetHeight;
         times.push(performance.now()-t);
         if(box.childElementCount<=n||times.length>500)throw Error('Page did not advance');
       }
       return {times,kept:box.firstElementChild===initial,links:[...box.children].map(a=>[a.getAttribute('href'),a.textContent])};
     });
     if(!old)assert.ok(result.kept);
     if(results.length)assert.deepEqual(result.links,results[0].links);
     const t=result.times.sort((a,b)=>a-b);
     console.log(engine,old?'prior':'new',JSON.stringify({pages:t.length,links:result.links.length,total:t.reduce((a,b)=>a+b,0),median:t[t.length>>1],p95:t[Math.ceil(.95*t.length)-1]}));
     results.push(result);await p.close();
   }
   assert.deepEqual(errors,[]);
 }finally{if(b)await b.close();await host.close()}
}
run().catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1});
