/* Read-only handoff checks in a throwaway, offline browser. No user records. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const dir=path.resolve('../Handoff-20261227/Teaching');
const out=fs.mkdtempSync(path.resolve('../evidence/teaching-reference-'+engine+'-'));
const report={engine,tests:[],errors:[]};
(async()=>{
 console.log(out);
 const ctx=await driver.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(),'field-reference-')),{headless:true,offline:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true}:{})});
 try{
 await ctx.route('**/*',r=>r.abort());
 for(const [file,suite,widths] of [['Lesson-Studio','studio-tests',[320,392,780,1320]],['Observatory','verify_ui',[320,392,960,1350]],['Gear-Lab','suite',[320,392,960,1330]],['Gear-Lab','real-check',[392]]]){
  for(const width of widths){
    const p=await ctx.newPage();await p.setViewportSize({width,height:844});
    p.on('pageerror',e=>report.errors.push([file,width,e.message]));
    const src=fs.readFileSync(path.join(dir,'Mira-'+file+'.html'),'utf8'),test=fs.readFileSync(path.join(dir,'production',suite+'.js'),'utf8');
    await p.setContent(src,{waitUntil:'domcontentloaded'});
    if(width===392||width>=1300){
       if(file==='Gear-Lab'&&suite==='suite')await p.evaluate(()=>{document.querySelector('#task button').click()});
       if(file==='Lesson-Studio')await p.evaluate(()=>{choose(1);pause();drawPond(3)});
       if(file==='Observatory')await p.evaluate(()=>seek(11));
       await p.screenshot({path:path.join(out,file+'-'+suite+'-'+width+'.png')});
       await p.goto('about:blank');
    }
    const end=src.toLowerCase().lastIndexOf('</body>');
    assert(end!==-1);
    await p.goto('about:blank#fresh');
    const clean=await ctx.newPage();await clean.setViewportSize({width,height:844});
    clean.on('pageerror',e=>report.errors.push([suite,width,e.message]));
    const url='https://study.invalid/'+file;
    await clean.route(url,r=>r.fulfill({contentType:'text/html',body:src.slice(0,end)+'<script>'+test+'</script>'+src.slice(end)}));
    await clean.goto(url,{waitUntil:'domcontentloaded'});
    await clean.waitForFunction(()=>/PASS|FAIL/.test(document.title),null,{timeout:9400}).catch(()=>{});
    const title=await clean.title();
    report.tests.push([file,width,title]);console.log(file,title);await clean.close();await p.close();
  }
 }
 }finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));await ctx.close()}
 assert(report.tests.every(x=>x[2].startsWith('PASS')));assert.deepEqual(report.errors,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
