'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs');
const listeners={},frames=new Map(),styles=new Map();
let clock=0, moved=0, placed=0;
const box=(top,bottom)=>({top,bottom});
const layout=(top,bottom)=>({getBoundingClientRect:()=>box(top,bottom)});
const on=(key,fn)=>{listeners[key]=fn;};
const dialog={...layout(0,660),classList:{toggle(k,v){this[k]=v;}},querySelector:()=>layout(0,56),
  scrollBy:({top})=>{moved+=top;}};
const grid={...layout(350,440),querySelectorAll:()=>fields};
const fields=[0,1,2].map(i=>({
  ...layout(391,440),matches:()=>true,isConnected:true,disabled:i===1,labels:[layout(350,382)],
  closest:selector=>selector==='dialog'?dialog:selector==='.answer-grid'?grid:null,
  setAttribute(key,value){this[key]=value;},
  focus(opts){assert.ok(opts.preventScroll);doc.activeElement=this;},blur(){doc.activeElement=null;}
}));
const doc={activeElement:fields[0],addEventListener:on,querySelector:()=>null,
  documentElement:{style:{setProperty:(k,v)=>styles.set(k,v),removeProperty:k=>styles.delete(k),
    getPropertyValue:k=>styles.get(k)}}};
const window={document:doc,innerWidth:360,innerHeight:660,addEventListener:on,
  MutationObserver:class {constructor(fn){listeners.change=fn;} observe(){}},
  VGSignKey:{place(){placed++;}},getComputedStyle:()=>({position:'sticky'}),
  visualViewport:{addEventListener:on,height:320,offsetTop:0,scale:1},
  requestAnimationFrame(fn){frames.set(++clock,fn);return clock;},cancelAnimationFrame:k=>frames.delete(k)};
vm.runInNewContext(fs.readFileSync(require.resolve('../game/reading.js'),'utf8'),
  {window,setTimeout:()=>1,clearTimeout(){}});
const {correction,start}=window.VGReading;
const fit=(...args)=>correction(60,320,...args);
assert.equal(fit(box(70,125)),0);
assert.equal(fit(box(30,85)),-30);
assert.equal(fit(box(292,345)),25);
assert.equal(fit(box(305,350),box(273,303),box(270,390),box(213,266),box(410,463)),143);
assert.equal(fit(box(140,193),box(95,135),box(50,570),box(-130,45),box(580,630)),0);
assert.equal(fit(box(86,143),box(52,80),box(50,192),box(13,46)), -47);
assert.equal(fit(box(255,307),box(222,251),box(220,307),box(90,195),box(255,307),box(380,430)),110,
  'show the answer and solution together when a long prompt must scroll');
assert.equal(correction(110,100,box(0,55)),0);
listeners.focusin({target:fields[0]});
assert.equal(fields[0].enterkeyhint,'next');
listeners.resize();
assert.equal(styles.get('--mc-visible-height'),'320px');
assert.equal(frames.size,1);
frames.get(clock)();
frames.clear();
assert.equal(moved,132);
assert.equal(placed,1);
assert.equal(dialog.classList['mc-short-entry'],true);
window.innerHeight=320;
listeners.resize();
assert.equal(styles.size,0,'native resize must not apply a second inset');
listeners.touchmove();
assert.equal(frames.size,0,'respect a manual scroll');
const enter=()=>listeners.keydown({key:'Enter',target:doc.activeElement,preventDefault(){}});
enter();
assert.equal(doc.activeElement,fields[2]);
listeners.focusin({target:fields[2]});
assert.equal(fields[2].enterkeyhint,'done');
enter();
assert.equal(doc.activeElement,null);
let atTop=false;
start({setAttribute(){},focus(opts){assert.ok(opts.preventScroll);},
  scrollIntoView(opts){atTop=opts.block==='start' && opts.behavior==='instant';}});
assert.ok(atTop);
// A navigation may restore the old viewport just after dispatching popstate.
// Keep device insets and the keyboard mode when restoring pinch controls.
const original='width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content';
const meta={content:original};
doc.querySelector=s=>s==='meta[name="viewport"]'?meta:null;
let attached=false;
doc.body={appendChild(){attached=true;}};
doc.createElement=()=>({style:{},get offsetWidth(){
  assert.ok(attached);
  if(meta.content.includes('maximum-scale=1'))window.visualViewport.scale=1;
  return 1;
},remove(){attached=false;}});
const paint=()=>{
  const work=[...frames.values()];frames.clear();
  work.forEach(fn=>fn());
};
const pinch=()=>{window.visualViewport.scale=2.5;};
const normal=()=>{
  paint();paint();
  assert.equal(window.visualViewport.scale,1);
  assert.equal(meta.content,original);
  assert.equal(attached,false);
};
paint(); // Finish the pending answer-field positioning above.
window.VGReading.resetZoom();
assert.equal(frames.size,0,'no work at natural size');
pinch();
listeners.change([{target:{tagName:'DETAILS'}}]);
listeners.resize();
assert.equal(window.visualViewport.scale,2.5,'reading and resizing preserve pinch');
listeners.change([{target:{tagName:'DIALOG'}}]);
window.VGReading.resetZoom();
normal();
listeners.popstate();pinch();paint();normal();
pinch();listeners.pageshow({persisted:true});paint();normal();
pinch();window.VGReading.resetZoom();listeners.pagehide();
assert.equal(meta.content,original,'never cache a page with a zoom restriction');
pinch();window.VGReading.resetZoom();normal();
console.log('PASS zoom reset on navigation, dialog changes and history restoration');
console.log('PASS keyboard resizing, active answer, manual scrolling, next field and question start');
