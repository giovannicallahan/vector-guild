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
console.log('Surveyor, lights, five world meshes, animations and six offline renders passed.');
