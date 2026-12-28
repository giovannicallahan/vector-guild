/* Local Chrome or WebKit only. Each run writes to a fresh sibling evidence
   directory and uses an isolated browser profile with synthetic events.
   PLAYWRIGHT_PATH=/path/to/playwright STEM_ENGINE=webkit node qa/stem/chart-visual.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const preview=require('../preview-site.js'),tour=require('./statistics-progress.test.js');
const {P}=require('./statistics-load.cjs');
const engine=process.env.STEM_ENGINE||'chromium',pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/chart-visual-'+engine+'-'));
const sizes=[320,390,1360],report={engine,checks:[],shots:[],issues:[]};
const settings={scatter:[1],shape:[2],histogram:[1],coverage:[1],sensitivity:[1],paired:[],deviations:[0],
  mcmc:[1],bayes:[1],quartiles:[2],visualization:[1,2],interpretation:[]};
function samples(){
  const histories={},events=tour({quiet:true}).events;
  events.forEach(({id,type},i)=>{
    if(type!=='predict'||!settings[id]||histories[id])return;
    histories[id]=[...events.slice(0,i+1),...settings[id].map((value,index)=>({id,type:'set',value,index,time:40000+index}))];
  });
  const project=[...events];
  const edit=value=>project.push({id:'capital15',type:'project',time:50000+project.length,value});
  const fill=obj=>Object.entries(obj).forEach(([key,value])=>edit({type:'edit',key,value}));
  fill({target:'both',unit:'person',exclude:'declared',sign:'unsure'});edit({type:'advance'});
  for(const index of [1,2,3])edit({type:'view',index});
  fill({timeMethod:'within',binaryMethod:'logit',contrast:'31.26',threshold:'below',rival:'order',fresh:'spans',check:'different'});
  edit({type:'advance'});
  fill({source:'simulation',seed:'7301',question:'What is the within-station change?',plan:'Compute mean paired change in milliseconds.',rule:'Check all station keys.',method:'paired'});
  edit({type:'advance'});
  assert.equal(P.replay({events:project,v:1,revision:1}).project.status,'report');
  histories.capital15=project;
  return histories;
}
// Use actual geometry, since text set in a small viewBox may still report
// a large computed font size. Test the full result, including enlarged text.
function check(enlarged){
  const all=(root,selector)=>[...root.querySelectorAll(selector)];
  const rect=e=>e.getBoundingClientRect();
  const issues=[],counts={labels:0,plots:0,bars:0,trees:0,minText:null,scroll:0};
  const issue=(x,t)=>issues.push([x.closest('[data-example]')?.dataset.example||location.hash,t]);
  const overflow=x=>x.scrollWidth>x.clientWidth+2;
  for(const figure of all(document,'.plot,.stat-bars,.tree')){
    if(!figure.getClientRects().length)continue;
    if(overflow(figure))issue(figure,'figure outside container');
    if(figure.classList.contains('tree')){counts.trees++;continue}
    if(figure.classList.contains('stat-bars')){
      counts.bars++;
      const cells=all(figure,'[role=img]');
      if(!figure.style.getPropertyValue('--zero'))issue(figure,'zero axis absent');
      const tracks=cells.map(c=>rect(c.querySelector('i')));
      for(const [i,c] of cells.entries()){
        const x=tracks[i],b=rect(c.querySelector('b')),v=Number(c.querySelector('strong').textContent);
        const z=x.left+x.width*parseFloat(figure.style.getPropertyValue('--zero'))/100;
        if(Math.abs(x.left-tracks[0].left)>1||Math.abs(x.width-tracks[0].width)>1)issue(c,'unaligned scales');
        if(Math.abs((v<0?b.right:b.left)-z)>1||b.left<x.left-1||b.right>x.right+1)issue(c,'bar baseline');
        if(c.classList.contains('loss')!==(v<0))issue(c,'wrong sign');
        if(overflow(c)||overflow(c.querySelector('strong')))issue(c,'number overflow');
      }
      continue;
    }
    counts.plots++;
    const scroll=figure.querySelector('.plot-scroll'),svg=figure.querySelector('svg');
    if(!svg?.getAttribute('aria-label')||svg.querySelectorAll('[tabindex="0"]').length!==1)issue(figure,'focus group');
    if(overflow(scroll)){
      counts.scroll++;
      if(!enlarged||scroll.tabIndex!==0||getComputedStyle(scroll).overflowX!=='auto')issue(figure,'horizontal scroll');
    }
    const host=rect(scroll),labels=all(figure,'svg text').filter(x=>x.getClientRects().length);
    counts.labels+=labels.length;
    for(const [i,e] of labels.entries()){
      const r=rect(e),size=parseFloat(getComputedStyle(e).fontSize)*e.getScreenCTM().a;
      counts.minText=Math.min(counts.minText??Infinity,size);
      if(size<(enlarged?25:13))issue(e,'tiny labels');
      if(r.left<host.left-1||r.right>host.left+scroll.scrollWidth+1||r.top<host.top-1||r.bottom>host.bottom+1)issue(e,'clipped '+e.textContent);
      for(const other of labels.slice(i+1)){
        const b=rect(other);
        if(Math.min(b.right,r.right)>Math.max(b.left,r.left)&&Math.min(b.bottom,r.bottom)>Math.max(b.top,r.top))
          issue(e,'label collision '+e.textContent+' / '+other.textContent);
      }
    }
    for(const m of all(svg,'.mark')){
      if(!m.getAttribute('aria-label')||/undefined|NaN/.test(m.getAttribute('aria-label')))issue(m,'missing name');
      if(rect(m).width<=0||rect(m).height<=0)issue(m,'empty pointer target');
    }
  }
  if(overflow(document.documentElement))issues.push(['page','page overflow']);
  return {...counts,issues};
}
async function run(){
 const server=await preview(),origin=new URL(server.url).origin;
 let context;
 try{
   console.log('Evidence',out);
   context=await pw[engine].launchPersistentContext(path.join(out,'profile'),{headless:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block',viewport:{width:320,height:820},
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--disable-background-networking','--mute-audio']}:{}),
   });
   await context.route('**/*',r=>{
     const url=new URL(r.request().url());
     if(['data:','blob:'].includes(url.protocol))return r.continue();
     if(url.origin!==origin){report.issues.push(['external request',url.origin]);return r.abort()}
     if(url.pathname==='/fixture')return r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Synthetic save</title>'});
     return r.continue();
   });
   const p=context.pages()[0]||await context.newPage();
   p.setDefaultTimeout(10000);p.on('pageerror',e=>report.issues.push(['error',e.message]));
   async function inspect(name,width,enlarged=false){
     await p.setViewportSize({width,height:900});
     const data=await p.evaluate(check,enlarged);
     report.issues.push(...data.issues.map(x=>[name,width,...x]));
     const {issues,...stats}=data;
     report.checks.push({name,width,enlarged,...stats,errors:issues.length});
   }
   for(const [id,events] of Object.entries(samples())){
     await p.goto(server.url+'fixture');
     await p.evaluate(([key,x])=>localStorage.setItem(key,JSON.stringify({v:1,revision:1,events:x})),[P.KEY,events]);
     await p.goto(server.url+'learn.html#city/'+id);
     const target=p.locator(id==='capital15'?'.portfolio .plot:has(svg.tall)':'.bench>.reading').first();
     await target.waitFor();await p.evaluate(()=>document.fonts.ready);
     for(const width of sizes){
       await inspect(id,width);
       const name=id+'-'+width+'.png';
       await target.screenshot({path:path.join(out,name),animations:'disabled'});
       report.shots.push(name);
     }
     if(id==='capital15')assert.equal(await target.locator('svg .tick').count(),18);
     const marks=target.locator('.mark');
     if(await marks.count()){
       await marks.first().focus();
       for(const key of ['End','Home','ArrowRight','ArrowLeft']){
         await p.keyboard.press(key);
         assert.equal(await target.locator('output').first().textContent(),await target.locator('.mark:focus').getAttribute('aria-label'),id+' '+key);
       }
       if(id==='shape'){
         await p.setViewportSize({width:320,height:800});
         const empty=target.locator('.bin').nth(3);await empty.tap();
         assert.match(await target.locator('output').textContent(),/exclusive.* 0$/);
         await target.locator('.bin').last().tap();
         assert.match(await target.locator('output').textContent(),/inclusive/);
       }
     }
   }
   // Render every setting inside a lab-width test surface. This is separate
   // from the actual route captures and touches no saved events.
   await p.evaluate(()=>{
     const surface=document.querySelector('.workspace .bench'),all=[];
     for(const [id,lab] of Object.entries(StatLabs.labs)){
       const settings=lab.fields.reduce((rows,f)=>rows.flatMap(r=>f.options.map((_,i)=>r.concat(i))),[[]]);
       for(const choice of settings){
         const plot=lab.observe(choice,0).plot;
         if(plot)all.push('<div class="reading" role="region" data-example="'+id+'-'+choice.join('-')+'">'+StatPlots.render(plot)+'</div>');
       }
     }
     surface.innerHTML=all.join('');
   });
   for(const width of sizes)await inspect('all',width);
   await p.addStyleTag({content:'html:root{font-size:200% !important}'});
   await inspect('all',320,true);
   console.table(report.checks.filter(c=>c.name==='all'));
   console.log(report.shots.length,'screenshots',report.issues.length,'problems',report.issues.slice(0,5));
   assert.equal(report.issues.length,0);
 }finally{
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2),{flag:'wx'});
   await context?.close();await server.close();
 }
}
run().catch(e=>{console.error(e.stack.slice(0,1000));process.exitCode=1});
