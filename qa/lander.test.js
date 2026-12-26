/* Exhaust every possible flight. Add --browser to check the mounted controls,
   the six award calls, the reduced-motion path and mid-animation teardown. */
'use strict';
const assert=require('node:assert/strict');
const {stages,powers,start,advance,navigatorFor,advice,peak,chart}=require('../game/arcade/lander');
const plans=[[2,4,2],[0,0,2,6],[2,4,6,6],[0,0,6,4,6],[0,4,4,6,6,2],[0,2,6,6,4,6,6]];
const counts=[12,76,6,22,4,5];
const close=(n,wanted)=>assert(Math.abs(n-wanted)<1e-6,n+' versus '+wanted);
assert.equal(stages.length,6);
assert.deepEqual(powers,[0,2,4,6]);

// Independent integration of the mean velocity. Bisect the descending
// section only, including the case where the ship would rise again.
function oracle(g,s,p){
  const change=g-p;
  const altitude=t=>s.height-(s.velocity+(s.velocity+change*t))*t/2;
  let lo=0,hi=change<0?Math.max(0,Math.min(1,-s.velocity/change)):1;
  if(altitude(hi)>0)return {height:altitude(1),velocity:s.velocity+change,t:1,contact:false};
  for(let j=0;j<55;j++){
    const mid=(hi+lo)/2;
    if(altitude(mid)>0)lo=mid;
    else hi=mid;
  }
  return {height:0,velocity:s.velocity+hi*change,t:hi,contact:true};
}
let transitions=0,terminals=0;
for(const [i,stage] of stages.entries()){
  const route=navigatorFor(stage);
  function check(s,depth){
    assert(depth<40);
    let wins=0;
    const good=new Set();
    for(const power of powers){
      const n=advance(stage,s,power);
      if(s.fuel<power/2){assert.equal(n,null);continue}
      transitions++;
      const exact=oracle(stage.gravity,s,power);
      close(n.height,exact.height);close(n.velocity,exact.velocity);
      close(n.duration,exact.t);close(n.time,s.time+exact.t);
      close(n.fuel,s.fuel-power/2);
      assert.equal(n.landed,exact.contact);
      assert.equal(n.safe,exact.contact&&exact.velocity<=stage.limit+1e-6);
      assert(n.height>=0&&n.fuel>=0);
      const high=peak(s,n);
      assert(high>=s.height&&high>=n.height);
      let successes;
      if(n.landed){
        terminals++;
        assert.equal(advance(stage,n,0),null);
        successes=Number(n.safe);
      }else successes=check(n,depth+1);
      wins+=successes;
      if(successes)good.add(power);
    }
    const hint=route(s);
    if(wins)assert(good.has(hint.power));
    else assert.equal(hint,null);
    return wins;
  }
  const initial=start(stage);
  assert.equal(check(initial,0),counts[i],stage.name);
  assert.equal(advance(stage,initial,3),null);
  // The proof routes are fixed input sequences, independent of the planner.
  let s=initial;
  for(const power of plans[i])s=advance(stage,s,power);
  assert(s.safe,stage.name);
  const hist=[initial];
  while(!hist.at(-1).landed){
    const from=hist.at(-1);
    hist.push(advance(stage,from,route(from).power));
  }
  assert(hist.at(-1).safe);
  const graph=chart(hist,null,stage.height,8);
  assert.equal(graph.route.match(/Q/g).length,hist.length-1);
  assert.equal(graph.forecast,'');
  assert(graph.route.endsWith(' 100'));
  const bad=[initial];
  while(!bad.at(-1).landed)bad.push(advance(stage,bad.at(-1),0));
  assert(!bad.at(-1).safe);
  const help=advice(route,bad),at=bad.length-1-help.rewind;
  assert(at>=0&&help.rewind>0);
  assert.equal(help.power,route(bad[at]).power);
  assert(bad.slice(at+1).every(s=>!route(s)));
}
// Contact before a rebound, contact at zero speed, reversal, and no thrust.
const stage=stages[0];
const approach=(height,velocity,p)=>advance(stage,{...start(stage),height,velocity},p);
const beforeTurn=approach(.375,2,6);
close(beforeTurn.duration,.25);close(beforeTurn.velocity,1);
assert(beforeTurn.safe);
assert.equal(approach(.5,2,6).velocity,0);
assert.equal(approach(.75,2,6).landed,false);
assert.equal(approach(1,-2,2).height,3);
assert.equal(approach(1,4,2).duration,.25);
assert.equal(approach(.75,-1,0).landed,false);
const graph=chart([start(stage)],approach(8,4,4),8,4);
assert.equal(graph.forecast,'M0 0Q15 25 30 37.5');
console.log('Soft Landing PASS · '+transitions+' transitions, '+terminals+' complete flights, safe routes per site '+counts.join('/'));

async function browserTest(){
  const path=require('node:path'),base=path.resolve(__dirname,'../game');
  const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
    args:['--disable-background-networking','--mute-audio']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.route('**/*',route=>{
      const u=new URL(route.request().url());
      if(u.origin!=='http://soft-landing.test')return route.abort();
      if(u.pathname==='/'){
        return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="en"><meta charset="utf-8">
          <link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="arcade/arcade.css">
          <link rel="stylesheet" href="arcade/lander.css"><title>Soft Landing</title>
          <body><dialog class="mca"><header class="mca-bar"><h2>Soft Landing</h2><button class="mca-nav">×</button></header>
          <div class="mca-play"></div></dialog><script src="arcade/lander.js"></script></body></html>`});
      }
      const file=path.resolve(base,'.'+u.pathname);
      return file.startsWith(base+path.sep)?route.fulfill({path:file}):route.abort();
    });
    await page.goto('http://soft-landing.test/');
    page.setDefaultTimeout(3200);
    await page.evaluate(()=>{
      window.clears=[];
      window.exits=0;
      window.still=true;
      window.calls=[];
      document.querySelector('dialog').showModal();
      const host=document.querySelector('.mca-play');
      window.mountTest=()=>window.play=window.MCLander.mount(host,{
        save:{putMeta(){throw Error('unexpected write')}},
        completed:()=>clears,settings:()=>({reduced:still}),
        award:n=>clears.push(n),cue:name=>calls.push(name),exit:()=>exits++
      });
      mountTest();
    });
    await page.evaluate(()=>document.fonts.ready);
    for(const [width,height] of [[320,568],[376,667],[390,844],[768,1024],[1280,900]]){
      await page.setViewportSize({width,height});
      const okay=await page.evaluate(()=>{
        const el=q=>document.querySelector(q);
        const dialog=el('dialog');
        const target=el('.sfl-goal').getBoundingClientRect();
        const craft=el('.sfl-craft').getBoundingClientRect();
        const controls=[...document.querySelectorAll('.sfl button,.sfl select')].filter(e=>e.offsetParent);
        return dialog.scrollWidth<=dialog.clientWidth+1&&dialog.scrollHeight<=dialog.clientHeight+1&&
          (craft.left>target.right||craft.top>=target.bottom-1)&&
          controls.every(b=>b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1);
      });
      assert(okay,width+'×'+height);
    }
    const answer=act=>page.locator('[data-do="'+act+'"]');
    const press=act=>answer(act).click();
    const power=p=>page.locator('[data-power="'+p+'"]').click();
    const text=q=>page.locator(q).textContent();
    await press('help');
    assert(await page.locator('.sfl-help').isVisible());
    assert(await page.evaluate(()=>play.back()));
    await press('hint');
    assert.match(await text('.sfl-tip'),/Try|Choose/);
    assert(await page.evaluate(()=>play.back()));
    assert.equal(await page.evaluate(()=>play.back()),false);
    await power(0);
    await press('fly');
    await press('fly');
    assert.equal(await text('.sfl-result h3'),'Hard landing');
    assert.deepEqual(await page.evaluate(()=>clears),[]);
    await press('hint');
    assert.match(await text('.sfl-tip'),/Rewind/);
    await press('rewind');
    assert.equal(await text('.sfl-alt'),'3 m');
    await press('reset');
    assert.equal(await text('.sfl-fuel'),'6 / 6');
    for(const [i,plan] of plans.entries()){
      assert.equal(await page.locator('select').inputValue(),String(i));
      for(const p of plan){
        await power(p);
        assert.equal(await page.locator('[data-power="'+p+'"]').getAttribute('aria-pressed'),'true');
        await answer('fly').focus();await page.keyboard.press('Enter');
        assert.equal(await page.locator('[data-flying]').count(),0);
      }
      assert.equal(await text('.sfl-result h3'),'Soft landing!');
      assert.equal(await page.locator('.sfl-dots circle').count(),plan.length+1);
      assert.equal(await text('.sfl-alt'),'0 m');
      assert.equal(await page.evaluate(()=>clears.at(-1)),i+1);
      await press('fly');
    }
    assert.deepEqual(await page.evaluate(()=>clears),[1,2,3,4,5,6]);
    assert.equal(await page.evaluate(()=>exits),1);
    assert.equal(await page.evaluate(()=>calls.filter(c=>c==='dock').length),6);
    await page.evaluate(()=>{play.destroy();play.destroy();still=false;mountTest()});
    await power(4);await press('fly');
    await page.waitForFunction(()=>Number(document.querySelector('.sfl-jet').style.opacity)>0);
    await page.evaluate(()=>{still=true;window.dispatchEvent(new Event('mc-display'))});
    assert.equal(await text('.sfl-alt'),'5 m');
    await page.locator('select').selectOption('1');
    await page.locator('select').selectOption('0');
    assert.equal(await text('.sfl-alt'),'5 m');
    await page.evaluate(()=>{still=false});
    await press('fly');
    await page.evaluate(()=>{play.destroy()});
    assert.equal(await page.locator('.sfl').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Soft Landing browser PASS · five sizes, motion settings, keyboard, hints, rewind, awards and teardown');
  }finally{await browser.close()}
}
if(process.argv.includes('--browser'))browserTest().catch(e=>{console.error(e);process.exitCode=1});
