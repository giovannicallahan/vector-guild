/* Browser acceptance for the first research route. All attempts use UI events.
 * Values below come from the supplied log, not the model under test. */
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),preview=require('../preview-site.js');
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const engine=process.env.BROWSER||'chromium', out=fs.mkdtempSync(path.resolve(process.env.STEM_EVIDENCE||'../evidence','atlas-'+engine+'-'));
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
let s,p,ctx;const errors=[];
const l=x=>p.locator(x), wait=x=>l(x).first().waitFor();
const btn=async(n,v)=>l('[data-s="'+n+'"]'+(v===undefined?'':'[data-value="'+v+'"]')).first().click();
const answer=async re=>p.getByRole('button',{name:re}).first().click();
const go=async hash=>{await p.evaluate(hash=>location.hash=hash,hash);await p.waitForTimeout(76)};
const shot=async name=>{await p.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,0)});await p.waitForTimeout(130);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');await p.screenshot({path:path.join(out,name+'.png'),fullPage:true})};
const film=async()=>{await wait('video');await l('.mco-play').click();await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.08);await l('.mco-play').click()};
async function tally(counts){
 for(const [i,n] of counts.entries())for(let j=0;j<n;j++)await l('[data-s=count][data-index="'+i+'"][aria-label^=Increase]').click();
 await btn('build');
}
async function run(){
 console.log(out);s=await preview();
 ctx=await pw[engine].launchPersistentContext(path.join(out,'profile'),{headless:true,...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),viewport:{width:1360,height:920},serviceWorkers:'block',hasTouch:true});
 p=ctx.pages()[0]||await ctx.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));
 await p.goto(s.url+'learn.html#statistics');await wait('#locations a');await p.waitForTimeout(1300);await shot('01-globe');
 await go('city/frequency');assert.equal(await l('[data-s=predict]').count(),0);await wait('a[href="#city/capital01"]');
 await go('country/01');await wait('a[href="#city/cases"]');
 assert.equal(await l('main .eyebrow').first().textContent(),'Chapter 1');assert.equal(await p.getByRole('heading',{name:'Chapter test',exact:true}).count(),1);
 await shot('02-foundations');
 for(const [i,id] of order.entries()){
   if(i===0)await l('a[href="#city/cases"]').first().click();
   else await l('a.primary[href="#city/'+id+'"]').click();
   await wait('[data-s=predict]');
   if(i<7)assert.deepEqual(await l('.buildings a').allTextContents(),['Watch','Experiment','Apply']);
   else assert.match(await l('.lesson-title .eyebrow').textContent(),/Chapter test/);
   if(!i){await film();await shot('03-film')}
   for(let k=0;k<2;k++){
     await btn('predict','unsure');await wait('[data-s=set]');
     await btn('set',1);await wait('[data-s=answer]');
     if(!i&&!k){await btn('pin');await p.reload();await wait('.pinned');await shot('04-first-lab')}
     if(i===7&&k===0){await btn('set',2);await shot('05-capital')}
     if(i===2||i===7){
       const key=i===2?(k?[0,2]:[0,1,2]):(k?[2,1,0]:[1,3,0,4,2]);
       for(const [n,v] of key.entries()){
         const choice=i===2?!k:!!k;
         await l('[data-s=craft][data-index="'+(choice?n:v)+'"]'+(choice?'[data-value="'+v+'"]':'')).click();
       }
     }
     await answer(expected[i][2*k]);await answer(expected[i][2*k+1]);await btn('check');
     if(k===0)await btn('next');
   }
   await wait('.result');console.log(id,await l('.score i').innerText());
   assert.equal(await l('.score i').innerText(),'★ '+(i+1));
 }
 await shot('06-unlock');await l('a.primary[href="#city/frequency"]').click();await film();await shot('07-frequency-film');
 assert.equal(await l('table').count(),0);await btn('predict','agree');await wait('.tally');
 assert.deepEqual(await l('.request-cards span').allTextContents(),Array.from('ABACBABACA',(x,i)=>'R'+(i+1)+x));
 await tally([5,3,2]);await shot('08-chart');
 assert.deepEqual(await l('tbody td:last-child').allTextContents(),['50%','30%','20%']);
 await btn('pin');await shot('09-draft');await p.reload();await wait('[data-s=recover]');await answer(/R6 · A/);
 await p.setViewportSize({width:390,height:844});await shot('10-phone-chart');
 await answer(/A leads after/);await answer(/Restoring A adds/);await btn('check');await btn('next');await btn('predict','unsure');
 await tally([3,3,2]);await shot('11-tie');await answer(/J and K tie/);await answer(/same greatest/);await btn('check');
 await wait('.result');assert.equal(await l('.score i').innerText(),'★ 9');
 await l('nav a[href="#map"]').click();await wait('.mcs-atlas .mcs-planet');await p.reload();await wait('.mcs-atlas .mcs-planet');await l('.mast a[href="#menu"]').click();await wait('.next');await l('.next').click();await wait('.result');await shot('12-resumed');
 await go('notebook');await wait('[data-s=export-stat]');await shot('13-saved');
 await go('statistics');await wait('#stat-globe');await p.waitForTimeout(570);await shot('14-phone-map');
 assert.deepEqual(errors,[]);console.log('PASS 01 and capital unlocked 02. Restored 5/3/2 then independent 3/3/2. 9 stars after reload.');
}
run().catch(async e=>{console.error(e.stack.slice(0,780),errors.slice(0,3),p?.url());process.exitCode=1;await p?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{})})
.finally(async()=>{await ctx?.close();await s?.close()});
