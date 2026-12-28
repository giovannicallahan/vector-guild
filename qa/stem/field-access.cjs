/* Tab, Shift+Tab, arrows, character entry, Enter and Space on a real DOM.
   No scripted focus, scrolling, answer lookups, form submissions or clicks.
   Storage faults affect synthetic origins only. File selection uses Playwright.
   STEM_ENGINE=chromium|webkit PLAYWRIGHT_PATH=… node qa/stem/field-access.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-field-access-'));
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/field-access-'+engine+'-'));
const report={engine,profile,width:320,height:568,checks:[],focus:[],findings:[],errors:[],dialogs:[],exports:[],screens:[]};
const storageKey='mira-fields-v1',bad='{"version":1,"streams":';
const tag='U04-P01-C04-T03/M19/1';
const one=JSON.stringify({version:1,streams:{[tag]:[{type:'predict',idea:2,reason:1,confidence:1,at:1600000000000}]},last:tag});
const storageFixtures={blocked:'blocked',broken:'broken',quota:'quota'};
const check=(caseName,name,ok,info)=>{report.checks.push([caseName,name,!!ok]);if(ok)return;
 report.findings.push([caseName,name,info]);console.warn('Finding',caseName,name,info)};
let ctx;
async function review(name,hash,task){
 const host=await serve(),p=await ctx.newPage(),mode=storageFixtures[name];
 const target=host.url+'learn.html#'+hash;
 const yes=(label,ok,info)=>check(name,label,ok,info);
 const q=css=>p.locator(css),wait=css=>q(css).first().waitFor();
 const press=k=>p.keyboard.press(k),next=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 const active=css=>p.evaluate(css=>document.activeElement.matches(css),css);
 const raw=()=>p.evaluate(k=>{try{return localStorage.getItem(k)}catch{return 'denied'}},storageKey);
 const shot=async label=>{const file=name+'-'+label+'.png';await p.screenshot({path:path.join(out,file)});report.screens.push(file)};
 const tree=async label=>{
   const value=await q('main').ariaSnapshot();
   fs.writeFileSync(path.join(out,name+'-'+label+'.txt'),value);return value;
 };
 const focusStep=async label=>{
   await next();
   const d=await p.evaluate(()=>{
     const a=document.activeElement,b=a.getBoundingClientRect();
     const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
     const id=a.id||a.dataset.act||a.dataset.knob||a.name||a.className||a.tagName;
     const rendered=!!a.getClientRects().length&&!a.disabled&&!a.closest('[hidden],[inert]');
     return {tag:a.tagName,id,top:Math.round(b.top),bottom:Math.round(b.bottom),left:Math.round(b.left),right:Math.round(b.right),
       hit:a.contains(hit),blocked:hit?.id||hit?.className||hit?.tagName||null,rendered,
       overflow:document.documentElement.scrollWidth-innerWidth};
   });
   report.focus.push({case:name,label,...d});
   return d;
 };
 const tab=async(css,back=false)=>{
   await q(css).first().waitFor({state:'attached'});
   const path=[];
   for(let i=0;i<54;i++){
     if(await active(css))return;
     // This macOS WebKit installation uses Option+Tab for all controls.
     await press((back?'Shift+':'')+(engine==='webkit'?'Alt+':'')+'Tab');
     path.push(await p.evaluate(()=>{const a=document.activeElement;return a.id||a.name||a.dataset.act||a.tagName}));
   }
   throw Error('Keyboard could not reach '+css+' via '+(back?'reverse':'forward')+' tab order. '+path.slice(-28));
 };
 const key=async(css,k='Enter',back=false)=>{
   await tab(css,back);await press(k);return focusStep(k+' '+css);
 };
 const visible=async(label,rule=true)=>{
   const d=await focusStep(label);
   yes(label,rule&&d.tag!=='BODY'&&d.rendered&&d.hit&&d.top>=-1&&d.bottom<=report.height+1&&d.overflow<=1,d);
   if(!d.hit||d.tag==='BODY'||d.top< -1||d.bottom>report.height+1)await shot(label);
 };
 const radio=async(name,value)=>{
   const css='input[type=radio][name='+name+']';
   await tab(css);
   await press('Space');
   const target=css+'[value="'+value+'"]';
   for(let i=0;i<4&&!await active(target);i++)await press('ArrowRight');
   assert.ok(await q(target).isChecked(),target);
 };
 const select=async(id,value,reverse=false)=>{
   const css='[data-knob='+id+']';await tab(css,reverse);
   let was=+(await q(css).inputValue());
   for(let i=0;i<10&&was!==value;i++){
     await press(was>value?'ArrowUp':'ArrowDown');
     const now=+(await q(css).inputValue());
     if(now===was){
       await press('Escape');
       // Native pickers may intercept arrows on macOS. Reset the previous
       // type-ahead prefix before typing the complete option name.
       const text=await q(css+' option[value="'+value+'"]').innerText();
       if(i>0)await p.waitForTimeout(1200);
       await p.keyboard.type(text,{delay:25});await next();
       if(i>=2)break;
     }
     was=+(await q(css).inputValue());
   }
   assert.equal(+(await q(css).inputValue()),value,css);
 };
 const predict=async(idea=2,reason=1)=>{
   await radio('idea',idea);await radio('reason',reason);
   await key('[data-form=predict] button.primary');
 };
 const answer=async answers=>{
   for(const [i,v] of answers.entries()){
     if(typeof v==='string'){
       await tab('input[name=q'+i+']');
       await press(process.platform==='darwin'?'Meta+a':'Control+a');await p.keyboard.type(v);
       assert.equal(await q('input[name=q'+i+']').inputValue(),v);
     }else await radio('q'+i,v);
   }
   await key('[data-form=check] [type=submit]');
 };
 const pull=async label=>{
   await tab('#field-backup');
   const download=p.waitForEvent('download');await press('Enter');
   const d=await download;
   const file=path.join(out,name+'-'+label+'.json');
   await d.saveAs(file);
   const text=fs.readFileSync(file,'utf8');
   report.exports.push({case:name,label,bytes:text.length,filename:d.suggestedFilename()});
   return text;
 };
 let accept=true;
 // Keep interception enabled between consecutive imports, including after
 // a cancelled confirmation. Re-subscribing only as Enter is sent can race
 // the browser's asynchronous file-chooser interception switch.
 let opened=0;
 if(mode)p.on('filechooser',()=>opened++);
 const importFile=async(text,consent=true)=>{
   accept=consent;const before=report.dialogs.length;
   await tab('#field-open');
   const previous=opened;
   const [file]=await Promise.all([p.waitForEvent('filechooser'),press('Enter')]);
   assert.equal(opened,previous+1);
   assert.equal(await file.element().getAttribute('id'),'field-file');
   await Promise.all([
     consent?null:p.waitForEvent('dialog'),
     file.setFiles({name:'Synthetic-field.json',mimeType:'application/json',buffer:Buffer.from(text)})
   ]);
   // Successful and failed reads focus the feedback. Cancelling the
   // confirmation leaves the original import button in place.
   if(consent)await p.waitForFunction(()=>document.activeElement?.id==='field-msg');
   else await p.waitForFunction(()=>document.activeElement?.id==='field-open');
   await next();
   return {messages:report.dialogs.slice(before),notice:await q('#field-msg').innerText(),issue:await q('#issue').innerText(),
     cleared:await q('#field-file').inputValue()==='',disk:await raw()};
 };
 try{
   p.setDefaultTimeout(4200);
   p.on('pageerror',e=>report.errors.push([name,e.message]));
   p.on('dialog',async d=>{report.dialogs.push([name,d.message(),accept]);await (accept?d.accept():d.dismiss())});
   await p.addInitScript(({origin,key,bad,mode})=>{
     if(location.origin!==origin)return;
     const native=HTMLMediaElement.prototype.play;
     HTMLMediaElement.prototype.play=function(){this.volume=0;return native.call(this)};
     if(mode==='blocked')Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Synthetic storage denial','SecurityError')}});
     else{
       localStorage.setItem('mathcosmos-mira-voice','false');
       if(mode==='broken'&&localStorage.getItem(key)===null)localStorage.setItem(key,bad);
       if(mode==='quota'){
         window.denyWrite=true;const write=Storage.prototype.setItem;
         Storage.prototype.setItem=function(k,v){
           if(k===key&&window.denyWrite)throw new DOMException('Simulated quota','QuotaExceededError');
           return write.call(this,k,v);
         };
       }
     }
   },{origin:new URL(host.url).origin,key:storageKey,bad,mode});
   await p.route('**/*',r=>{
     const url=r.request().url();
     if(url.startsWith(host.url)||/^(data|blob):/.test(url))return r.continue();
     report.errors.push([name,'unexpected external request',new URL(url).origin]);return r.abort();
   });
   if(name==='untimed'){
     // This planet has not been released. Learners must see the lock. The
     // keyboard route is then checked with the planet opened in this test only.
     await p.goto(target,{waitUntil:'domcontentloaded'});await wait('[data-locked="U13-P02"]');
     yes('unreleased lesson stays locked',await q('[data-form=predict]').count()===0);
     await p.route('**/stem/worlds/progress.js',async r=>{
       const res=await r.fetch(),body=await res.text(),open=body.replace('const released=id=>','const released=id=>id==="U13-P02"||');
       assert.notEqual(open,body);await r.fulfill({response:res,body:open});
     });
     await p.goto('about:blank');
   }
   await p.goto(target,{waitUntil:'domcontentloaded'});await wait('main h1');await next();
   await task({p,q,wait,press,next,active,tab,key,visible,focusStep,yes,raw,shot,tree,radio,select,predict,answer,pull,importFile});
   console.log(name,'complete');
 }catch(e){
   console.error(name,e.message);
   report.errors.push([name,e.stack]);
   await shot('failure').catch(()=>{});await tree('failure').catch(()=>{});
 }finally{await p.close();await host.close()}
}
async function pond({p,q,wait,press,next,active,tab,key,visible,yes,raw,shot,tree,select,predict,answer}){
 const initial=await tree('prediction');
 yes('initial accessibility tree withholds dawn reading',!initial.includes('4 mg/L'));
 await key('.fl-controls input','End');
 yes('keyboard seek end enables replay',await q('.fl-play').getAttribute('aria-label')==='Replay film');
 await key('.fl-play','Enter',true);
 await p.waitForFunction(()=>+document.querySelector('.fl-controls input').value>.15);
 await press('Space');await next();
 yes('replay starts at beginning and pauses',+await q('.fl-controls input').inputValue()<3&&await q('.fl-play').getAttribute('aria-label')==='Resume film');
 await key('.fl-script summary');await key('[data-seek="8"]');
 yes('still selection exposed',await q('[data-seek="8"]').getAttribute('aria-current')==='step'&&await raw()===null);
 await predict();await wait('[data-act=pin]');
 await visible('arrival-focus');
 await key('#fl-time','End');
 yes('dawn has clock name and unit',await q('#fl-time').getAttribute('aria-valuetext')==='06:00'&&/4 mg\/L/.test(await q('.fl-stage').getAttribute('aria-label')));
 await key('[data-act=pin]');await visible('pin-focus');
 await key('.fl-pin summary','Enter',true);
 await key('.fl-data:first-of-type summary','Enter',true);
 const charts=await tree('comparison');
 const tableNames=await q('.fl-data table').evaluateAll(els=>els.map(e=>e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.caption?.textContent||''));
 yes('both tables expose current and pinned observations',await p.getByRole('table').count()===2&&charts.includes('4 mg/L')&&charts.includes('06:00'));
 yes('table navigation distinguishes observations',tableNames.length===2&&tableNames.every(Boolean)&&tableNames[0]!==tableNames[1],tableNames);
 await key('[data-act=film]');await visible('revisit-focus');
 yes('mounted player has one keyboard Play button',await p.getByRole('button',{name:'Play film'}).count()===1);
 await key('.fl-play','Space',true);await key('.fl-play','Space');
 await key('[data-act=film]');await visible('model-return-focus');
 await key('[data-act=clear]');await visible('clear-pin-focus');
 await select('start',1,true);await select('loss',1);await select('start',0,true);
 yes('three trials ready',await q('[data-act=guide]').isEnabled());
 await key('[data-act=guide]');await wait('[data-form=check]');
 await tree('guide');
 await visible('apply-focus');
 await answer(['-', '2',1]);
 yes('malformed number returns to first error',await active('input[name=q0]')&&/number/i.test(await q('.fl-error').innerText()));
 await answer(['4','2',1]);await wait('[data-act=next]');await key('[data-act=next]');
 await wait('[data-act=hint]');
 const first=await q('.fl-case').innerText();
 await key('[data-act=hint]');
 await visible('hint-focus');
 const clues=await tree('hint');
 yes('hinted case immediately identified as supported',/Supported practice/i.test(await q('.fl-form .fl-kicker').innerText()),await q('.fl-form .fl-kicker').innerText());
 const help=await q('input[name=q0],input[name=q1]').evaluateAll(els=>els.map(e=>[e.getAttribute('aria-label'),
   ...(e.getAttribute('aria-describedby')||'').split(' ').map(id=>document.getElementById(id)?.textContent)]));
 yes('all three hints appear in reading order',await q('fieldset .fl-clue').count()===3&&clues.includes(await q('fieldset .fl-clue').first().innerText()));
 yes('numeric fields reference clues and units for forms navigation',help.length===2&&help.every(([n,u,c],i)=>n&&u===['intervals','mg/L'][i]&&c?.includes('Clue')),help);
 await shot('hint');await answer(['4','5',1]);await wait('[data-act=next]');
 yes('hinted correction grants no discovery',/★\s*0/.test(await q('.score').innerText())&&/support/i.test(await q('.fl-panel').innerText()));
 await key('[data-act=next]');await wait('[data-act=hint]');
 yes('new unassisted transfer',await q('.fl-case').innerText()!==first&&await q('.fl-clue').count()===0);
 await answer(['5','0.25',2]);await wait('[data-act=practice]');
 await visible('discovery-focus');await shot('discovery');await tree('discovery');
 yes('discovery earned only after independent response',/★\s*1/.test(await q('.score').innerText()));
 await key('[data-act=practice]');await wait('[data-form=check]');
 await answer(['6',2,2]);await wait('[data-act=practice]');
 yes('review keeps one star',/★\s*1/.test(await q('.score').innerText()));
}
async function range({q,p,wait,tab,key,visible,select,predict,answer,yes,tree,shot}){
 await predict(2,0);await wait('[data-knob=minA]');await visible('chart-arrival-focus');
 await key('.fl-data summary','Enter',true);
 const before=await tree('two-series');
 yes('two traces readable without the graphic',['A 8 mg/L','A 4 mg/L','B 7 mg/L','B 5 mg/L'].every(s=>before.includes(s)));
 await select('minA',7);await select('maxA',1);
 yes('reversed bracket gets specific status',/reversed/i.test(await q('.fl-response').innerText()));
 await select('minA',1,true);await select('maxA',7);await select('minB',2);await select('maxB',6);
 const final=await tree('marked');
 yes('both ranges and means accessible',final.includes('Your span · A')&&final.includes('Your span · B')&&final.includes('Five-reading means'));
 await key('[data-act=guide]');await answer([0,'2',1]);await key('[data-act=next]');await wait('[data-form=check]');
 await answer(['4','2',0,1]);await wait('[data-act=practice]');
 yes('rover transfer reaches discovery',/★\s*1/.test(await q('.score').innerText()));
 await shot('discovery');
}
async function code({q,p,wait,tab,key,press,visible,active,select,predict,answer,yes,tree,shot}){
 await predict(0,1);await wait('[data-sample="2"]');
 await key('#fl-step','End');
 await visible('loop-focus-after-chart',await active('#fl-step'));
 yes('loop counter reports six dim readings',/Count = 6/.test(await q('.fl-counter').innerText()));
 await select('rule',1);
 for(const sample of [2,5,7])await key('[data-sample="'+sample+'"]','Space');
 const chosen=await q('[data-sample][aria-pressed="true"]').evaluateAll(a=>a.map(b=>+b.dataset.sample));
 yes('three starts keyboard-marked and explained',String(chosen)==='2,5,7'&&/All starts matched/.test(await q('.fl-counter').innerText()),chosen);
 await key('.fl-python summary');const cells=await tree('loop');
 yes('code and counter are present in reading order',cells.includes('if dim and not was_dim')&&cells.includes('Count = 3'));
 await key('[data-act=guide]');await wait('[data-form=check]');
 await answer(['6',2]);await wait('[data-act=hint]');await key('[data-act=hint]');
 const clues=await q('fieldset').evaluateAll(list=>list.map(f=>[...f.querySelectorAll('.fl-clue')].map(n=>n.innerText)));
 yes('a clue after a mistake is not duplicated',clues.every(a=>a.length<=1),clues);
 yes('clue focus identifies an actual clue',await active('fieldset .fl-clue'),await p.evaluate(()=>document.activeElement.textContent?.slice(0,90)));
 await visible('mistake-clue-focus');await shot('mistake');await tree('mistake');
 await answer(['3',2]);await key('[data-act=next]');await answer(['3','2',1]);
 await wait('[data-act=practice]');
 yes('fresh loop application grants credit',/★\s*1/.test(await q('.score').innerText()));
}
async function untimed({q,wait,key,visible,select,predict,answer,yes,tree,shot}){
 await predict(0,1);await wait('[data-knob=mode]');
 await select('mode',1);await key('.fl-data summary','Enter',true);
 const records=await tree('records');
 yes('untimed records expose all four medians and accuracy',['520 ms','540 ms','620 ms','860 ms','95%'].every(x=>records.includes(x)));
 await select('size',1);await select('search',1,true);await select('size',0);await select('size',1);
 yes('all visits count in untimed mode',await q('[data-act=guide]').isEnabled());
 await key('[data-act=guide]');await answer(['240',2]);await key('[data-act=next]');
 await answer([1,'10',2]);await wait('[data-act=practice]');
 await visible('untimed-discovery-focus');await shot('untimed-discovery');
 yes('untimed evidence can earn full discovery',/★\s*1/.test(await q('.score').innerText()));
}
async function blocked({p,q,wait,press,tab,key,predict,visible,yes,shot,tree,pull,importFile}){
 yes('browser-denied storage has explicit warning',/memory|storage/i.test(await q('#issue').innerText()));
 await predict();await wait('[data-act=pin]');await key('#fl-time','End');
 await key('[data-act=pin]');await tab('.fl-model summary');
 await press('Control+End');await visible('blocked-bottom-button');await shot('fixed-warning');
 await key('main a[href="#field-notes"]','Enter',true);await wait('#field-backup');
 await tree('memory');await shot('memory');
 const backup=await pull('memory');
 yes('blocked storage can export live attempts',JSON.parse(backup).streams[tag]?.some(e=>e.type==='pin'));
 const read=await importFile(backup);
 yes('memory-only restore cannot claim persistence',read.disk==='denied'&&/memory/i.test(read.issue+' '+read.notice),read);
 await visible('memory-restore-focus');
}
async function broken({p,q,yes,wait,key,shot,raw,pull,importFile,visible,tree}){
 yes('malformed record protected',await raw()===bad&&/protected|export/i.test(await q('#issue').innerText()));
 await shot('prior');await tree('prior');
 const original=await pull('original');yes('malformed bytes exported verbatim',original===bad);
 // Test only the web end of the Android bridge contract, leaving native
 // device and file-provider behaviour to separate integration tests.
 await p.evaluate(()=>{window.AndroidSave={exportFile(name,payload){window.lastFieldFile=[name,atob(payload)]}}});
 await key('#field-backup');
 const bridge=await p.evaluate(()=>window.lastFieldFile);
 yes('Android bridge receives the protected original',bridge?.[0]==='Mira-field-notes.json'&&bridge[1]===bad,bridge);
 await p.evaluate(()=>{window.AndroidSave=undefined});
 const invalid=await importFile('broken backup');
 yes('invalid import rejected without false validation',invalid.disk===bad&&!invalid.messages.length&&invalid.cleared,invalid);
 const cancel=await importFile(one,false);
 yes('cancel preserves malformed original',cancel.messages.length===1&&cancel.disk===bad&&cancel.cleared,cancel);
 const replace=await importFile(one,true);
 yes('same file retry requires consent and persists',replace.messages.length===1&&replace.cleared&&replace.disk===one,replace);
 await visible('successful-repair-focus');await shot('repair');await tree('repair');
 const again=await pull('valid');yes('repaired export reads back intact',again===one);
 await p.reload();await wait('#field-open');
 yes('repaired history survives reload',await raw()===one&&await q('section a[href="#field/M19"]').count()===1);
}
async function quota({p,q,raw,yes,shot,wait,tree,importFile,visible,pull}){
 const memory=await importFile(one);
 yes('quota fallback retains evidence with warning',!memory.disk&&/memory/i.test(memory.notice+' '+memory.issue),memory);
 await visible('quota-recovery-focus');await shot('volatile');
 yes('can export from memory after quota failure',await pull('volatile')===one);
 await p.evaluate(()=>{window.denyWrite=false});
 const retry=await importFile(one);
 yes('retry persists same file after quota recovery',retry.disk===one&&retry.cleared&&!/memory/i.test(retry.notice+' '+retry.issue),retry);
 await visible('quota-retry-focus');
 const invalid=await importFile('{"version":1,"streams":{},"last":"bogus"}');
 yes('malformed replacement cannot destroy good data',invalid.disk===one&&!invalid.messages.length&&invalid.cleared&&!!invalid.notice,invalid);
 await shot('bad-import');
 await p.reload();await wait('#field-open');
 yes('quota recovery survives reload',await raw()===one);
}
(async()=>{
 console.log(out);
 ctx=await driver.launchPersistentContext(profile,{
   headless:true,viewport:{width:320,height:568},serviceWorkers:'block',acceptDownloads:true,reducedMotion:'reduce',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
 });
 try{
   const cases=[['pond','field/M19',pond],['range','field/M21',range],['code','field/M06',code],['untimed','field/M13',untimed],
     ['blocked','field/M19',blocked],['broken','field-notes',broken],['quota','field-notes',quota]];
   for(const args of cases)if(!process.env.STEM_CASE||args[0]===process.env.STEM_CASE)await review(...args);
 }finally{
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
   await ctx.close();
 }
 console.log('Checks',report.checks.length,'findings',report.findings.length,'errors',report.errors.length);
 assert.equal(report.errors.length,0);assert.equal(report.findings.length,0);
})().catch(e=>{console.error(e.stack);process.exitCode=1});
