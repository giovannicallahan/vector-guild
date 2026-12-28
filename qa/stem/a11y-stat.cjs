/* Accessibility smoke test for Statistics assessments.
   Synthetic accepted action histories on a fresh ephemeral loopback origin.
   No real player state, review files, account, outside endpoint or visible window.
   Run BROWSER=chromium node qa/stem/a11y-stat.cjs or BROWSER=webkit.
   Set PLAYWRIGHT_PATH to a local Playwright install if needed. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {A,P}=require('./statistics-load.cjs');
const snapshots={},projects=[];
function fixtures(){
  let state=P.blank();
  const events=[];
  function send(e){
    const next=P.reduce(state,e);
    assert.notEqual(next,state,JSON.stringify(e));
    events.push(e);
    state=next;
  }
  function keep(name,id){
    const save={v:1,revision:events.length,events:events.slice()};
    assert.equal(P.replay(save).current,state.current);
    snapshots[name]={id,save};
  }
  for(const c of A.countries)for(const id of [...c.cities.map(x=>x.id),'capital'+c.id]){
    if(['cases','frequency','bayes','capital08','capital09','interpretation'].includes(id))keep(id,id);
    const act=(type,payload={})=>send({type,id,...payload});
    act('visit');
    for(let i=0;i<2;i++){
      const q=P.config(id,i);
      if(globalThis.StatPractical?.[id]?.[i]&&id!=='frequency'){
        // Present a fresh attempt without altering the saved history used elsewhere.
        const task=StatPractical[id][i], name='practical-'+id+'-'+i;
        const tape=events.length, saved=state;
        act('predict',{value:'unsure',edition:2});
        act('set',{index:0,value:Number(!P.page(state,id).run.lab.values[0])});
        keep(name,id);projects.push({name,task});
        state=saved;events.length=tape;
      }
      act('predict',{value:'unsure'});
      if(id==='frequency'){
        for(const [index,label] of q.labels.entries()){
          const count=[...q.records].filter(x=>x===label).length;
          for(let j=1;j<=count;j++)act('count',{index,value:j});
        }
        act('build');
        if(!i){act('pin');act('recover',{index:5})}
      }else{
        const b=P.page(state,id).run.lab;
        const index=0,value=Number(!b.values[index]);
        act('set',{index,value});
      }
      if(!i&&['cases','bayes','capital08','capital09','interpretation'].includes(id))keep(id+'-workshop',id);
      if(q.numeric)act('answer',{key:'number',value:String(q.numeric.answer)});
      for(const key of ['claim','evidence'])act('answer',{key,value:0});
      act('check');
      if(!i)act('next');
    }
  }
  assert.equal(P.page(state,'capital15').run.phase,'portfolio');
  const save=(name)=>keep(name,'capital15');
  const project=value=>send({type:'project',value});
  const fill=values=>Object.entries(values).forEach(([key,value])=>project({type:'edit',key,value}));
  save('protocol');
  fill({target:'both',unit:'person',exclude:'declared',sign:'unsure'});
  project({type:'advance'});save('rehearsal');
  for(const index of [1,2,3])project({type:'view',index});
  fill({timeMethod:'within',binaryMethod:'logit',contrast:'31.26',threshold:'below',rival:'order',fresh:'spans',check:'different'});
  project({type:'advance'});save('proposal');
  fill({source:'simulation',seed:'7301',question:'What is the within-station change?',plan:'Compute mean paired change in milliseconds.',rule:'Check all station keys.',method:'paired'});
  project({type:'advance'});save('report');
  fill({audit:'18 complete pairs.',estimate:'-11.167',scope:'bounded',figure:'second',analysis:'Shorter times in these pairs.',limits:'Order effects are possible.',recipe:'Average revised minus original using seed 7301.'});
  project({type:'advance'});save('defense');
  fill({response:'Compare both orders separately.'});
  project({type:'advance'});save('pending');
}
fixtures();
if(process.argv.includes('--fixtures')){console.log('ok',Object.keys(snapshots).length,'valid histories');process.exit()}

const pw=require(process.env.PLAYWRIGHT_PATH||'playwright'),preview=require('../preview-site.js');
const engine=process.env.BROWSER||'chromium';
const out=fs.mkdtempSync(path.resolve(process.env.STEM_EVIDENCE||'../evidence','a11y-stat-'+engine+'-'));
const report={engine,practicalAttempts:projects.length,states:[],issues:[],errors:[],buttons:0,tabs:0},issues=report.issues;
let ctx,p,server;
const loc=s=>p.locator(s);
function issue(name,kind,data){issues.push({name,kind,data})}
const tick=()=>p.evaluate(()=>new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(()=>f(true)))));
const dump=(name,data)=>fs.writeFileSync(path.join(out,name),data,{flag:'wx'});
async function open(name,scale){
  await p?.close();
  p=await ctx.newPage();
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>report.errors.push(e.message));
  const {id,save}=snapshots[name];
  await p.addInitScript(({save,key})=>{
    try{if(location.hostname==='127.0.0.1')localStorage.setItem(key,JSON.stringify(save))}catch{}
  },{save,key:P.KEY});
  await p.goto(server.url+'learn.html#city/'+id,{waitUntil:'domcontentloaded'});
  await loc('.lesson-title h1').waitFor();
  if(scale===2)await p.addStyleTag({content:'html:root{font-size:200% !important}'});
  await p.evaluate(()=>document.fonts.ready);await tick();
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale);
}

async function inspect(name,more=false){
  await tick();
  const info=await p.evaluate(()=>{
    const list=sel=>Array.from(document.querySelectorAll(sel)).filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height);
    const label=e=>[e.tagName.toLowerCase(),e.getAttribute('class')||'',e.getAttribute('data-s')||e.getAttribute('data-p')||'',(e.textContent||'').trim().slice(0,37)].join(' ');
    const textList=list('button, input, textarea, select, summary, a, legend, p, h1, h2, h3, .crumbs, .lesson-title, .count, .guide, .bench, .rank, .mentor');
    const offscreen=[],cutoff=[],unreadable=[];
    for(const e of textList){
      const box=e.getBoundingClientRect();
      if(!e.closest('.reading, pre')&&(box.x< -2 || box.right>innerWidth+2))offscreen.push([label(e),Math.round(box.left),Math.round(box.right)]);
      if(e.matches('button,a,legend,h1,h2,h3,summary,p,.guide,.count,.bench')&&e.clientWidth&&e.scrollWidth>e.clientWidth+3){
        cutoff.push([label(e),e.clientWidth,e.scrollWidth,getComputedStyle(e).overflowX]);
      }
    }
    for(const e of list('.reading,pre')){
      if(e.scrollWidth<=e.clientWidth+2)continue;
      if(e.tabIndex<0||!e.getAttribute('aria-label'))unreadable.push([label(e),e.tabIndex,e.scrollWidth-e.clientWidth]);
    }
    const noLegend=list('fieldset').filter(e=>!e.querySelector('legend')?.textContent.trim());
    const unnamed=list('input,textarea,select').filter(e=>!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby'));
    const unlabeled=list('svg[role=img],[tabindex="0"][role=img]').filter(e=>!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby'));
    const extents=list('.guide, .guide *').filter(e=>e.getBoundingClientRect().right>document.querySelector('.guide')?.getBoundingClientRect().right+2).map(e=>[label(e),Math.round(e.getBoundingClientRect().right)]).slice(0,8);
    return {extents,scrollWidth:document.documentElement.scrollWidth,root:getComputedStyle(document.documentElement).fontSize,
      title:getComputedStyle(document.querySelector('.lesson-title h1')).fontSize,buttons:list('button').length,offscreen,cutoff,unreadable,
      noLegend:noLegend.map(label),unnamed:unnamed.map(label),unlabeled:unlabeled.map(label),active:label(document.activeElement)};
  });
  report.states.push({name,...info});
  report.buttons+=info.buttons;
  if(info.scrollWidth>321)issue(name,'page width',info.scrollWidth);
  for(const k of ['offscreen','cutoff','unreadable','noLegend','unnamed','unlabeled'])if(info[k].length)issue(name,k,info[k]);
  for(const role of ['button','link','textbox','combobox','group']){
    const anonymous=p.getByRole(role,{name:/^$/});
    const items=await anonymous.evaluateAll(nodes=>nodes.filter(n=>!(n.matches('details')&&n.querySelector(':scope > summary')?.textContent?.trim())).map(n=>n.outerHTML.slice(0,104)));
    if(items.length)issue(name,'unnamed '+role,items);
  }
  const tree=await loc('article.statistics').ariaSnapshot();
  if(name.startsWith('bayes-workshop')){
    assert.match(tree,/textbox "Faults among warnings to one decimal place \(%\) · use at least 1 decimal place if rounding"/);
    assert.match(tree,/Within 0\.05 %/);
  }
  if(name.endsWith('-incorrect')){
    assert.match(tree,/status:/);
    assert.match(tree,/Test that conclusion/);
    assert.match(await loc('.guide [role=status]').innerText(),/Test that conclusion/);
    assert.match(tree,/button "One distinct crew" \[pressed\]/);
  }
  if(name.startsWith('pending'))assert.match(tree,/button "Load returned rubric"/);
  dump(name+'.aria',tree);
  if(more||info.scrollWidth>321||info.cutoff.length)await p.screenshot({path:path.join(out,name+'.png'),fullPage:true,animations:'disabled'});
}
async function seek(sel,limit=64){
  const target=loc(sel).first();
  await target.waitFor();
  for(let j=0;j<limit;j++){
    if(await target.evaluate(e=>e===document.activeElement))return true;
    await p.keyboard.press(engine==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab');report.tabs++;
  }
  return false;
}
async function activate(sel,name,opt={}){
  if(!await seek(sel)){
    issue(name,'Tab cannot reach',sel);
    // Continue the remaining Enter/Space checks from a controlled focus point.
    await loc(sel).first().focus();
  }
  const before=await loc(sel).first().evaluate(e=>{
    const rect=e.getBoundingClientRect(),css=getComputedStyle(e);
    return {top:rect.top,bottom:rect.bottom,focus:css.outlineStyle!=='none'||css.boxShadow!=='none',visible:rect.bottom>0&&rect.top<innerHeight};
  });
  if(!before.visible||!before.focus)issue(name,'focus indicator or position',[sel,before]);
  await p.keyboard.press(opt.space?'Space':'Enter');await tick();await p.waitForTimeout(47);
  if(opt.next){
    const matched=await p.evaluate(s=>document.activeElement?.matches(s),opt.next);
    if(!matched)issue(name,'focus after action',[sel,opt.next,await p.evaluate(()=>document.activeElement?.outerHTML.slice(0,128))]);
  }
}
async function exercise(scale){
  const n='keyboard-'+scale;
  await open('cases',scale);
  await inspect(n+'-film',true);
  await activate('[data-s=stills]',n,{next:'[data-s=forward]'});
  await inspect(n+'-still');
  await activate('[data-s=forward]',n,{next:'[data-s=forward]',space:true});
  await activate('[data-s=predict][data-value=unsure]',n,{next:'h1'});
  await activate('[data-s=set][aria-pressed=false]',n,{next:'[data-s=set][aria-pressed=true]',space:true});
  await inspect(n+'-claims',true);
  const answer=(k,v)=>'[data-s=answer][data-key='+k+'][data-value="'+v+'"]';
  const pick=async (k,v)=>activate(answer(k,v),n,{next:answer(k,v)+'[aria-pressed=true]'});
  await pick('claim',1);
  await pick('evidence',0);
  await activate('[data-s=check]',n,{next:'.guide [role=status]'});
  await inspect(n+'-incorrect',true);
  await pick('claim',0);
  await activate('[data-s=check]',n,{next:'h1'});
  await inspect(n+'-result');
  await activate('[data-s=next]',n,{next:'h1'});
  await inspect(n+'-transfer');
  await open('bayes-workshop',scale);
  const target=loc('[data-numeric]');
  await target.waitFor();
  if(!await seek('[data-numeric]')){issue(n,'unreachable numeric input',null);await target.focus()}
  await p.keyboard.type('8.3');
  assert.equal(await target.inputValue(),'8.3');
  await activate('[data-s=sign]',n,{next:'[data-numeric]'});
  assert.equal(await target.inputValue(),'-8.3');
  await activate('[data-s=sign]',n,{next:'[data-numeric]'});
  await pick('claim',0);await pick('evidence',0);
  assert.equal(await loc('[data-s=check]').isEnabled(),true);
  await activate('[data-s=check]',n,{next:'h1'});
  await loc('[data-s=next]').waitFor();
}
async function controls(name,t){
  if(t.kind==='table'){
    for(const [i,v] of t.key.entries()){
      const cell='[data-cell="'+i+'"]';
      if(!await seek(cell))issue(name,'table field unreachable',cell);
      await p.keyboard.type(String(v));
      assert.equal(await loc(cell).inputValue(),String(v));
      if(!i){
        await activate('[data-s=sign][data-field="0"]',name,{next:cell});
        assert.equal(await loc(cell).inputValue(),String(-v));
        await activate('[data-s=sign][data-field="0"]',name,{next:cell});
        assert.equal(await loc(cell).inputValue(),String(v));
      }
    }
  }else{
    for(const [i,v] of t.key.entries()){
      const sel='[data-s=craft][data-index="'+(t.kind==='classify'?i:v)+'"]'+(t.kind==='classify'?'[data-value="'+v+'"]':'');
      await activate(sel,name,{next:sel+'[aria-pressed=true]',space:true});
    }
    if(t.kind==='order')assert.deepEqual(await loc('.practical ol li').allTextContents(),t.key.map(k=>t.items[k]));
  }
  await inspect(name+'-completed');
}
async function correctiveFeedback(name,t){
  const craft=i=>loc('[data-s=craft][data-index="'+i+'"]');
  const revise=async correct=>{
    if(t.kind==='table'){
      await loc('[data-cell="0"]').fill(String(t.key[0]+(correct?0:1)));
    }else if(t.kind==='multi'){
      await craft(t.key[0]).click();
    }else if(t.kind==='order'){
      // Both paths remove the last pair and reinsert it. Wrong order swaps them.
      const pair=t.key.slice(-2);
      for(const index of [...pair,...(correct?pair:[...pair].reverse())])await craft(index).click();
    }else{
      const k=correct?t.key[0]:(t.key[0]+1)%t.options.length;
      await loc('[data-s=craft][data-index="0"][data-value="'+k+'"]').click();
    }
  };
  await revise(false);
  for(const key of ['claim','evidence'])await loc('[data-s=answer][data-key='+key+'][data-value="0"]').click();
  const check=loc('[data-s=check]');
  assert.ok(await check.isEnabled());
  await activate('[data-s=check]',name,{next:'.guide [role=status]'});
  const message=loc('.guide [role=status]');
  assert.ok((await message.textContent()).includes(t.feedback),name+' incorrect corrective feedback');
  assert.ok(await check.isDisabled());
  await inspect(name+'-retry',true);
  await revise(true);
  assert.equal(await message.count(),0,'correction clears old feedback');
  assert.ok(await check.isEnabled());
  await activate('[data-s=check]',name,{next:'h1'});
  await loc('[data-s=next]').waitFor();
}
async function main(){
  console.log(out);
  server=await preview();
  ctx=await pw[engine].launchPersistentContext(path.join(out,'profile'),{
    headless:true,viewport:{width:320,height:700},reducedMotion:'reduce',serviceWorkers:'block',
    ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
  });
  await ctx.route('**/*',r=>r.request().url().startsWith(server.url)?r.continue():r.abort());
  for(const scale of [1,2]){
    if(!process.argv.includes('--feedback-only'))for(const name of ['frequency','bayes-workshop','capital08-workshop','capital09-workshop','interpretation-workshop','protocol','rehearsal','proposal','report','defense','pending']){
      await open(name,scale);
      if(name==='frequency'){
        await loc('[data-s=predict]').first().click();
        await loc('[data-s=count]').first().waitFor();
      }
      if(name==='rehearsal'||name==='report')await p.evaluate(()=>document.querySelectorAll('.bench details').forEach(d=>d.open=true));
      await inspect(name+'-'+scale,['frequency','bayes-workshop','protocol','pending'].includes(name));
    }
    if(!process.argv.includes('--feedback-only'))await exercise(scale);
    const used=new Set();
    for(const {name,task} of projects){
      if((process.argv.includes('--sample')||process.argv.includes('--feedback-only'))&&used.has(task.kind))continue;
      if(!process.argv.includes('--all')&&name.endsWith('-1')&&used.has(task.kind))continue;
      await open(name,scale);
      await loc('.practical').waitFor();
      await inspect(name+'-'+scale,!used.has(task.kind));
      if(!used.has(task.kind)){
        await controls(name+'-'+scale,task);
        await correctiveFeedback(name+'-'+scale,task);
        used.add(task.kind);
      }else if(process.argv.includes('--all')){
        // Layout check on every completed form, in addition to one keyboard path
        // per interaction type and scale. No answer is submitted in this branch.
        await p.evaluate(t=>{
          const root='.practical ';
          for(const [i,value] of t.key.entries()){
            if(t.kind==='table'){
              const input=document.querySelector(root+'[data-cell="'+i+'"]');
              input.value=String(value);
              input.dispatchEvent(new Event('input',{bubbles:true}));
              continue;
            }
            const item=t.kind==='classify'?i:value;
            const extra=t.kind==='classify'?'[data-value="'+value+'"]':'';
            document.querySelector(root+'[data-s=craft][data-index="'+item+'"]'+extra).click();
          }
        },task);
        if(task.kind!=='table')assert.equal(await loc('.practical [aria-pressed=true]').count(),task.key.length);
        if(task.kind==='order')assert.deepEqual(await loc('.practical ol li').allTextContents(),task.key.map(k=>task.items[k]));
        await inspect(name+'-'+scale+'-completed');
      }
    }
    assert.equal(used.size,4);
    console.log('complete',scale,'states',report.states.length,'issues',issues.length);
  }
  assert.deepEqual(report.errors,[]);
  console.log({states:report.states.length,tabs:report.tabs,buttons:report.buttons,issues:report.issues.length});
  if(!process.argv.includes('--observe'))assert.equal(issues.length,0,'See report.json for details');
}
main().catch(async e=>{
  console.error(e.stack.slice(0,820),report.errors);process.exitCode=1;
  await p?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
}).finally(async()=>{
  dump('report.json',JSON.stringify(report,null,2));
  await ctx?.close();await server?.close();
});
