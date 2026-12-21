/* Run the intro against a controllable clock, including browsers where rAF
   is throttled or WebGL is missing. No DOM or audio device is required. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'../game',name+'.js'),'utf8');
const bridge=source('bridge'),welcome=source('welcome');
const sandbox={window:{}};
vm.runInNewContext(bridge,sandbox);
const {position}=sandbox.window.MCBridge;
for(const aspect of [320/568,390/844,1,844/390,2560/1080]){
  const first=position(aspect,0,0);
  let previous=first;
  for(let i=1;i<=100;i++){
    const sample=position(aspect,i*.058,i/100);
    assert.ok(Object.values(sample).every(Number.isFinite));
    assert.ok(sample.radius>=previous.radius && sample.size<=previous.size);
    previous=sample;
  }
  assert.equal(previous.sx,previous.cx);
  assert.equal(previous.sy,previous.cy);
  assert.ok(previous.radius>Math.hypot(aspect,1)/2);
}

function run({bridgeOnly=false,reduced=false,sound=true}={}){
  let now=0,finish=0,video=null,id=0;
  const timers=new Map(),listeners={},effects=[],duck=[],nodes={};
  const eventTarget={
    addEventListener:(key,fn)=>{listeners[key]=fn},
    removeEventListener:key=>{delete listeners[key]}
  };
  function element(){
    const names=new Set();
    return {style:{},hidden:true,removeAttribute(){},setAttribute(){},querySelector:()=>label,
      classList:{add:(...keys)=>keys.forEach(x=>names.add(x)),remove:(...keys)=>keys.forEach(x=>names.delete(x)),
        contains:x=>names.has(x),toggle:(x,on)=>on?names.add(x):names.delete(x)}};
  }
  const label={};
  const query=selector=>{
    if(bridgeOnly&&['.mcw-contact','.mcw-feed','.mc-land'].includes(selector))return null;
    return nodes[selector]??=element();
  };
  const dialog={...element(),open:true,replaceChildren(){},querySelector:query};
  if(!bridgeOnly)query('.mcw-feed').append=node=>{video=node};
  const document={...eventTarget,hidden:false,createElement(tag){
    assert.equal(tag,'video');
    return {...element(),play(){this.onplaying()},load(){},pause(){},remove(){video=null}};
  }};
  const window={...eventTarget,matchMedia:()=>({...eventTarget,matches:false}),
    VGFeel:{get:()=>({sound})},VGRadio:{display:()=>({reduced}),duck:x=>duck.push(x)},
    AudioContext:function(){},MCMiraClip:'orbit/mira-welcome.mp4',
    MCBridge:{sound(progress){const token={progress,stop(){this.stopped=true}};effects.push(token);return token}}};
  const context={document,window,performance:{now:()=>now},requestAnimationFrame:()=>0,cancelAnimationFrame(){},
    setTimeout(fn,delay){timers.set(++id,{at:now+delay,fn});return id},clearTimeout:key=>timers.delete(key)};
  vm.runInNewContext(welcome,context);
  const api=window.MCWelcome.create(dialog,{bridgeOnly,finish(){finish++}});
  api.show();
  function advance(ms){
    const until=now+ms;
    for(;;){
      const [key,entry]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0]||[];
      if(!entry||entry.at>until)break;
      timers.delete(key);now=entry.at;entry.fn();
    }
    now=until;
  }
  return {advance,effects,duck,dialog,label,query,get video(){return video},get finish(){return finish},
    tap:()=>query('.mcw-audio').onclick(),skip:()=>query('.mcw-skip').onclick(),
    hide(){document.hidden=true;listeners.visibilitychange()},
    destroy(){api.destroy();assert.equal(timers.size,0);assert.deepEqual(listeners,{})}};
}
{
  const first=run();
  assert.equal(first.effects.length,0);
  first.tap();
  assert.equal(first.effects[0].progress,0);
  first.advance(6000);
  assert.ok(first.effects[0].stopped);
  assert.equal(first.video.muted,false);
  first.hide();
  assert.equal(first.video,null);
  assert.deepEqual(first.duck,[true,false]);
  first.skip();first.skip();assert.equal(first.finish,1);
  first.destroy();
}
{
  const quiet=run();
  quiet.advance(9200);
  assert.equal(quiet.effects.length,0);
  assert.equal(quiet.video.muted,true);
  quiet.tap();
  assert.equal(quiet.video.muted,false);
  quiet.destroy();
}
{
  const upgrade=run({bridgeOnly:true});
  assert.doesNotMatch(upgrade.dialog.innerHTML,/class="mcw-contact"/);
  upgrade.tap();upgrade.advance(900);upgrade.tap();
  assert.ok(upgrade.effects[0].stopped);
  upgrade.advance(800);upgrade.tap();
  assert.ok(upgrade.effects[1].progress>0);
  upgrade.advance(5000);
  assert.equal(upgrade.finish,1);
  assert.equal(upgrade.video,null);
  assert.ok(upgrade.effects[1].stopped);
  upgrade.destroy();
}
{
  const muted=run({sound:false});
  assert.equal(muted.label.textContent,'Launch');
  muted.tap();muted.advance(6100);
  assert.equal(muted.effects.length,0);
  assert.equal(muted.video.muted,true);
  muted.destroy();
}
for(const bridgeOnly of [false,true]){
  const still=run({reduced:true,bridgeOnly});
  assert.equal(still.finish,bridgeOnly?1:0);
  assert.equal(still.video,null);
  assert.equal(still.effects.length,0);
  if(!bridgeOnly)assert.equal(still.query('.mcw-contact').hidden,false);
  still.destroy();
}
console.log('Bridge trajectory, first flight, returning traveller, audio gestures, reduced motion and teardown passed.');
