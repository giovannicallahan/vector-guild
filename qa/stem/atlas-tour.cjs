/* UI integration path. The structural solver picks already reviewed keys.
   No player data or bypass flags. Independent derivations live in the oracle tests. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright'),preview=require('../preview-site.js');
const engine=process.env.BROWSER||'chromium',out=fs.mkdtempSync(path.resolve('../evidence','tour-'+engine+'-'));
let context,p,server,errs=[],stats={engine,timings:[],overflows:[],errors:errs};
const hash=async str=>{await p.evaluate(v=>location.hash=v,str);await p.waitForFunction(id=>document.querySelector('.lesson-title')&&StatisticsPlanet.db.state().current===id,str.split('/')[1])};
const shot=async name=>{await p.evaluate(async()=>{await document.fonts.ready;scrollTo(0,0)});await p.waitForTimeout(120);await p.screenshot({fullPage:true,path:path.join(out,name+'.png')})};
const button=async type=>p.locator('[data-s='+type+']').first().click();
function simulate({id,trial,begin,challenge}){
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const click=s=>{const b=$(s);if(!b||b.disabled)throw Error(id+' missing '+s+' · '+document.body.innerText.slice(-210));b.click()};
 const r=()=>StatProgress.page(StatisticsPlanet.db.state(),id).run;
 const caseData=StatProgress.config(id,r().i);
 const count=()=>Object.values(StatisticsPlanet.db.state().pages).filter(x=>x.earned).length;
 const before=count(),t=performance.now();
 const overflow=()=>document.documentElement.scrollWidth>innerWidth+2;
 const issues=[];
 function inspect(where){
   if(overflow())issues.push([where,document.documentElement.scrollWidth,innerWidth,all('article *').filter(x=>x.getBoundingClientRect().right>innerWidth+12&&!x.closest('.reading,.mco')).slice(-2).map(x=>x.className?.baseVal||x.className||x.tagName)]);
 }
 if(begin){
   inspect('intro');
   if(!trial&&!StatProgress.isCap(id)&&!challenge&&!$('video'))throw Error(id+' film missing');
   click('[data-s=predict][data-value=unsure]');
   if(id==='frequency'){
     caseData.labels.forEach((name,i)=>{
       for(const c of caseData.records)if(c===name)click('[data-s=count][data-index="'+i+'"][aria-label^=Increase]');
     });
     click('[data-s=build]');if(!r().i){click('[data-s=pin]');click('[data-s=recover][data-index="5"]')}
   }else{
     const labels=()=>all('.param [aria-pressed=true]').map(b=>b.textContent);
     const pinned=labels();
     click('[data-s=pin]');click('[data-s=set][aria-pressed=false]');
     const recorded=sel=>all(sel+' .settings strong').map(b=>b.textContent).join('|');
     if(!pinned.length||recorded('.pinned')!==pinned.join('|')||
       all('.bench > .settings strong').map(b=>b.textContent).join('|')!==labels().join('|'))throw Error(id+' mislabeled settings');
   }
   if(!$('table'))throw Error('invalid data '+id);
   if(/NaN|\[object Object\]/.test($('.reading')?.innerText||''))throw Error('bad output '+id);
   inspect('workshop');
 }else{
   const task=StatConstruction.get(id,r());
   if(task){
     for(const [k,v] of task.key.entries()){
       if(task.kind==='table'){
         const n=$('[data-cell="'+k+'"]');n.value=String(Math.abs(v));n.dispatchEvent(new Event('input',{bubbles:true}));
         if(v<0)click('[data-s=sign][data-field="'+k+'"]');
       }else if(task.kind==='classify')click('[data-s=craft][data-index="'+k+'"][data-value="'+v+'"]');
       else click('[data-s=craft][data-index="'+v+'"]');
     }
     if(StatConstruction.score(id,r())!=='correct')throw Error('construction '+id);
   }
   if(caseData.numeric){
     const n=$('[data-numeric]');n.value=String(Math.abs(caseData.numeric.answer));n.dispatchEvent(new Event('input',{bubbles:true}));
     if(caseData.numeric.answer<0)click('[data-s=sign]:not([data-field])');
   }
   const choose=(k,v)=>click('[data-s=answer][data-key='+k+'][data-value="'+v+'"]');
   if(challenge&&trial===1){click('[data-s=hint]')}
   if(challenge&&trial===2){choose('claim',1);choose('evidence',0);click('[data-s=check]');if(!r().wrong)throw Error('expected failure');}
   choose('claim',0);choose('evidence',0);click('[data-s=check]');inspect('result');
   const shouldPass=trial>=(challenge?3:1);
   if(caseData.numeric&&$('.result')&&!$('.verified-figure'))throw Error(id+' missing worked value');
   if($('.verified-figure')&&/NaN|undefined|Infinity/.test($('.verified-figure').textContent))throw Error(id+' invalid value');
   if(count()-before!==Number(shouldPass&&id!=='capital15'))throw Error('reward '+id);
   if(!shouldPass)click('[data-s=next]');
   else if(id==='capital15'?r().phase!=='portfolio':r().phase!=='done')throw Error(id+' '+r().phase);
 }
 return {ms:Math.round(performance.now()-t),issues};
}
async function run(){
 console.log(out);server=await preview();
 context=await pw[engine].launchPersistentContext(path.join(out,'profile'),{viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',headless:true,serviceWorkers:'block',...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}: {})});
 p=context.pages()[0]||await context.newPage();p.setDefaultTimeout(10000);
 p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.url())});
 const t=Date.now();await p.goto(server.url+'learn.html#statistics');await p.waitForSelector('#locations a');
 stats.openMs=Date.now()-t;await p.waitForTimeout(750);
 const ids=await p.evaluate(()=>StatisticsAtlas.countries.map(c=>[...c.cities.map(x=>x.id),'capital'+c.id]));
 const diagnostic=!!process.env.DIAGNOSTIC;
 for(let i=0;i<ids.length;i++){
   if(i===Number(process.env.COUNTRIES||15))break;
   for(const id of ids[i]){
     const challenge=diagnostic||id==='frequency'||id==='deviations';
     await hash((diagnostic?'test/':'city/')+id);
     for(let trial=0;trial<(challenge?4:2);trial++){
       for(const begin of [true,false]){
         const {ms,issues}=await p.evaluate(simulate,{id,trial,begin,challenge});
         stats.timings.push(ms);
         if(issues.length)stats.overflows.push({id,trial,issues});
         if(begin&&!trial&&['deviations','capital03','scatter','capital05','coverage','capital09','pca','convergence','visualization','interpretation'].includes(id)){
           await shot(id+'-phone');
           if(id==='capital03'||id==='pca'||id==='visualization'){
             await p.setViewportSize({width:1360,height:900});await shot(id+'-desktop');await p.setViewportSize({width:390,height:844});
           }
         }
       }
     }
   }
   const save=await p.evaluate(()=>({rank:StatProgress.ranks(StatisticsPlanet.db.state()).title,stars:StatisticsPlanet.stars(),current:StatisticsPlanet.current()}));
   console.log(i+1,save.rank,save.stars,'overflow',stats.overflows.length);
   await p.reload();await p.waitForSelector('.lesson-title');
   assert.deepEqual(await p.evaluate(()=>({rank:StatProgress.ranks(StatisticsPlanet.db.state()).title,stars:StatisticsPlanet.stars(),current:StatisticsPlanet.current()})),save);
 }
 if(!process.env.COUNTRIES)await require('./defense.cjs')(p,shot,out);
 const v=stats.timings.slice().sort((a,b)=>a-b);
 console.log('UI batch ms',v[Math.floor(v.length*.5)],v[Math.floor(v.length*.95)],'worst',v.at(-1),'errors',errs.slice(0,4));console.log(JSON.stringify(stats.overflows.slice(0,4)));
 assert.equal(stats.overflows.length,0);assert.deepEqual(errs,[]);
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{fs.writeFileSync(path.join(out,'tour.json'),JSON.stringify(stats));await context?.close();server?.close()});
