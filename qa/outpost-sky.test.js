/* Run: node qa/outpost-sky.test.js
   Open the initially collapsed win card on a simulated phone. Its scene should
   stay independent of the campaign and should go away with the card. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const load = name => fs.readFileSync(path.resolve(__dirname,'../game',name+'.js'),'utf8');
const flat = '<svg class="outpost-scene"></svg><ul class="outpost-status"><li>Bay</li></ul>';

function run({reduce, noContext, mode, realm='found', solved=1}) {
  const frames = new Map(), listeners = new Map(), layers = {};
  let id=0, paints=0;
  const window = {
    localStorage:{getItem:()=>mode},
    matchMedia:()=>({matches:reduce}),
    requestAnimationFrame(fn){frames.set(++id,fn);return id;},
    cancelAnimationFrame(id){frames.delete(id);}
  };
  const flush = () => {
    for (let i=0;i<80 && frames.size;i++) {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach(fn=>fn(i*50));
    }
    assert.equal(frames.size,0,'the scene stops repainting after the rise');
  };
  const script = vm.createContext({window});
  vm.runInContext(load('scene3d'),script);
  vm.runInContext(load('outpost3d'),script);
  const O = window.Outpost3D;
  const quests = Array.from({length:6},(_,i)=>({id:'q'+i,sector:'Bay'}));
  const L = O.layout({sectors:[{name:'Bay'}],quests,solved:quests.slice(0,solved).map(q=>q.id),realmId:realm});
  const html = O.winPicture(L,flat);
  if (mode==='flat') { assert.equal(html,flat); return; }
  assert.match(html, /data-op3-win hidden/);
  assert.ok(html.endsWith('<ul class="outpost-status"><li>Bay</li></ul>'));

  const ctx = new Proxy({
    measureText:s=>({width:String(s).length*7}),
    clearRect(){ paints++; }
  },{get:(t,k)=>k in t?t[k]:()=>{}});
  const events = {
    addEventListener:(k,fn)=>listeners.set(k,fn),
    removeEventListener:k=>listeners.delete(k)
  };
  const canvas = {
    ...events,clientWidth:0,isConnected:true,
    style:{setProperty:(key,value)=>{layers[key]=value;}},
    closest:()=>events,hasAttribute:()=>true,setAttribute(){},
    getContext:()=>noContext?null:ctx
  };
  const caption = {}, fallback = {hidden:false};
  const host = {hidden:true,querySelector:k=>k==='canvas'?canvas:caption};
  const container = {querySelector:k=>k==='[data-op3-win]'?host:fallback};
  const off = O.mountWin(container,L,'Bay');
  assert.equal(typeof off,'function');
  if (noContext) {
    assert.ok(host.hidden && !fallback.hidden);
    off();
    return;
  }
  assert.ok(!host.hidden && fallback.hidden);
  assert.match(caption.textContent,/Plot 1 · Bay/);
  flush();
  assert.equal(paints,0,'no paint or animation before the card opens');
  for (const key of ['--op3-land','--op3-orbit']) {
    const svg = decodeURIComponent(layers[key]);
    assert.match(svg,/^url\("data:image\/svg\+xml,<svg/);
    assert.doesNotMatch(svg,/undefined|NaN|Infinity|<script|href=/);
  }
  canvas.clientWidth = 318;
  listeners.get('toggle')();
  flush();
  if (reduce) assert.equal(paints,1,'a single final frame under reduced motion');
  else assert.ok(paints>=10,'the new stage rises on opening the card');
  assert.equal(canvas.style.touchAction,'pan-y');
  const prev=paints;
  listeners.get('keydown')({key:'ArrowLeft',preventDefault(){}});
  flush();
  assert.ok(paints>prev,'the player can turn the win model');
  off(); off();
  assert.equal(listeners.size,0);
  assert.equal(frames.size,0);
  assert.ok(host.hidden && !fallback.hidden);
  return layers['--op3-land'];
}
run({mode:'flat'});
run({noContext:true});
const a=run({reduce:false});
assert.equal(a,run({reduce:true}),'the sky is stable');
assert.notEqual(a,run({reduce:true,realm:'la'}),'realms have their own skies');
assert.notEqual(a,run({reduce:true,solved:6}),'a new sector lights up the horizon');
console.log('PASS  win outpost, sky, growth, phone controls, reduced motion, cleanup and fallback');
