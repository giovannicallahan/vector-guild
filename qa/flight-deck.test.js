/* Exercise the actual mesh builders in Node. Rendering itself needs a WebGL
   browser. Thumbnails are required in the APK and the offline web copy. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.resolve(__dirname,'../game'),w={};
const T=require('../game/shell/vendor/three.min');
const run=name=>vm.runInNewContext(fs.readFileSync(path.join(base,name+'.js'),'utf8'),{window:w});
for(const file of ['hacks','planet','surveyor','flight-deck'])run(file);
function offline(name){
 const pic=fs.readFileSync(path.join(base,'orbit',name+'.webp'));
 assert.equal(pic.subarray(8,12).toString(),'WEBP');
 assert.ok(pic.length>8192);
}
function frame(body,t){
 body.tick(t,.7);body.object.updateMatrixWorld(true);
 let triangles=0;
 body.object.traverse(o=>{
   assert.ok(o.matrixWorld.elements.every(Number.isFinite));
   if(!o.isMesh)return;
   const attr=o.geometry.getAttribute('position');
   assert.ok(attr.array.every(Number.isFinite));
   triangles+=(o.geometry.index?.count||attr.count)/3;
 });
 assert.ok(triangles>100);
 const bounds=new T.Box3().setFromObject(body.object);
 assert.ok(!bounds.isEmpty()&&bounds.max.x-bounds.min.x>=1.7);
}
const ship=w.MCSurveyor.build(T);offline('surveyor');
frame(ship,0);frame(ship,3.4);
for(const [index,[name]] of w.VGHacks.worlds.entries()){
 const planet=w.MCPlanet.build(T,index);
 frame(planet,0);frame(planet,16);offline(name);
}
const scene=new T.Scene();w.MCFlightDeck.lights(T,scene);assert.ok(scene.children.every(c=>c.isLight));
// The real models and camera feed one test renderer. Verify that the
// selector never allocates offscreen planets or leaves a blank image on loss.
let next,lose,scroll=0,created=0,disposed=0,last;
const canvas={
  getContext(){return {}},
  getBoundingClientRect(){return {top:-scroll,width:390,height:1450}},
  addEventListener(event,f){if(event==='webglcontextlost')lose=f},
  removeEventListener(){lose=null},
  remove(){this.removed=true}
};
class TestRenderer {
  constructor(options){created++;this.canvas=options.canvas}
  setClearColor(){}
  setSize(width,height){Object.assign(this.canvas,{width,height})}
  render(scene,camera){last={scene,camera}}
  dispose(){disposed++}
  forceContextLoss(){}
}
w.THREE={...T,WebGLRenderer:TestRenderer};
w.innerHeight=700;w.devicePixelRatio=3;
w.requestAnimationFrame=f=>{next=f;return 1};
w.cancelAnimationFrame=()=>{next=null};
const targets=[0,1].map(variant=>({index:0,variant,button:{classList:{
  toggle(_,value){this.live=value},remove(){this.live=false}
}}}));
const system=w.MCFlightDeck.system(canvas,targets);
system.resize(390,{h:1450,spots:[{x:200,y:165,d:130},{x:98,y:1100,d:100}]});
assert.equal(created,0);
// The renderer and the first planet get a frame each.
system.setActive(true);next(30);
assert.equal(created,1);assert.equal(last,undefined);
next(100);
assert.equal(created,1);
assert.ok(canvas.width*canvas.height<=1402000);
assert.equal(last.scene.children.length,1);
assert.equal(last.camera.top,1450);
assert.equal(last.scene.children[0].position.y,1285);
system.setActive(false);assert.equal(next,null);
scroll=730;system.setActive(true);next(250);
assert.equal(created,1);
assert.equal(last.scene.children.length,2);
assert.deepEqual(targets.map(t=>t.button.classList.live),[false,true]);
const [baseHue,variantHue]=last.scene.children.map(o=>o.children[0].children[0].material.uniforms.hue.value);
assert.ok(baseHue.equals(new T.Matrix3())&&!baseHue.equals(variantHue));
lose();system.destroy();
assert.equal(disposed,1);assert.equal(next,null);
assert.deepEqual(targets.map(t=>t.button.classList.live),[false,false]);
assert.ok(canvas.removed);

// A tall map on a recent phone spends its pixel budget on the visible
// portion. The CSS strip and the orthographic camera must never drift apart.
let detail='auto';
w.VGRadio={display:()=>({detail})};
w.THREE.WebGLRenderer=class extends TestRenderer {
  constructor(opts){super(opts);this.capabilities={maxTextureSize:8192}}
};
const chart={getBoundingClientRect:()=>({top:-scroll,width:390,height:3000})};
const strip={style:{},parentElement:chart,getContext:()=>({}),
  addEventListener(){},removeEventListener(){},remove(){this.removed=true}};
const rolling=w.MCFlightDeck.system(strip,targets);
rolling.resize(390,{h:3000,spots:[{x:200,y:165,d:130},{x:98,y:1100,d:100}]});
rolling.setActive(true);next(30);next(100);
assert.ok(strip.width>900&&strip.width*strip.height<=3102000);
assert.ok(parseFloat(strip.style.top)>0&&parseFloat(strip.style.height)<3000);
assert.equal(parseFloat(strip.style.top)+last.camera.top-last.scene.children[0].position.y,1100);
assert.equal(last.camera.top-last.camera.bottom,parseFloat(strip.style.height));
detail='high';next(180);
assert.equal(strip.width,390*3);
assert.equal(strip.height,parseFloat(strip.style.height)*3);
scroll=0;next(260);
assert.equal(strip.style.top,'0px');
scroll=2300;next(340);
assert.equal(parseFloat(strip.style.top)+parseFloat(strip.style.height),3000);
for(let i=1;i<=5;i++)next(340+200*i);
assert.ok(strip.width<390*3&&!strip.removed,'step down before switching off');
for(let i=6;i<=15;i++)next(340+200*i);
assert.ok(strip.removed);
assert.deepEqual(targets.map(t=>t.button.classList.live),[false,false]);
console.log('Surveyor, lights, five worlds, six offline renders and the shared 3D selector passed.');
