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
  constructor(){created++}
  setClearColor(){}
  setSize(width,height){Object.assign(canvas,{width,height})}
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
system.setActive(true);next(100);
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
console.log('Surveyor, lights, five worlds, six offline renders and the shared 3D selector passed.');
