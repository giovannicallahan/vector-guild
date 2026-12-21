/* Projection and real controller listeners, independent of Three.js or a browser. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {atlas}=require('../game/system-map.js');
const {initial,frame,project,move}=require('../game/atlas-view.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<.011,a+' differs from '+b);
const heights=[24,24,24,24,24];
function metrics(w,h){
  return {w,h,heights,left:0,top:0,insets:{left:0,right:0,top:h<500?53:114,bottom:h<500?65:86}};
}
for(const [w,h] of [[320,568],[390,844],[412,915],[844,390],[1024,768],[1600,900]]){
  const box=metrics(w,h),spots=atlas(w,h,box.insets,heights).spots;
  const base=initial(spots),from={x:w*.37,y:h*.44},to={x:w*.33,y:h*.47};
  const next=frame(base,from,to,1.78,w,h);
  const restore=frame(next,to,from,1/1.78,w,h);
  for(const p of spots){
    const q=project(next,p,w,h),r=project(restore,p,w,h);
    near(q.x,to.x+1.78*(p.x-from.x));near(q.y,to.y+1.78*(p.y-from.y));
    near(r.x,p.x);near(r.y,p.y);
  }
  const far=frame(base,from,{x:1e6,y:-1e6},100,w,h);
  assert.equal(far.zoom,3);assert.ok(far.dx<1.25*w&&far.dy>-1.25*h);
  assert.equal(frame(far,from,to,.0001,w,h).zoom,1);
  const moved=move(next,0,{x:17,y:8},box);
  const a=project(next,spots[0],w,h),b=project(moved,moved.spots[0],w,h);
  near(b.x-a.x,17);near(b.y-a.y,8);
  assert.deepEqual(moved.spots.slice(1),spots.slice(1));
  const dx=spots[2].x-spots[1].x,dy=spots[2].y-spots[1].y;
  assert.equal(move(base,1,{x:dx,y:dy},box),null,'two cores cannot be stacked');
}
function element(){
  const listeners={},attrs=new Set();
  return {dataset:{},setAttribute:k=>attrs.add(k),removeAttribute:k=>attrs.delete(k),
    toggleAttribute(k,on){if(on)attrs.add(k);else attrs.delete(k)},
    getBoundingClientRect:()=>({left:0,top:0,right:390,bottom:844}),
    focus(){this.focused=true},contains:()=>true,closest:()=>null,appendChild(){},remove(){},querySelector:()=>({}),
    querySelectorAll:()=>[element(),element(),element()],
    addEventListener(k,f){listeners[k]=f},removeEventListener(k){delete listeners[k]},
    emit(k,e){listeners[k]?.({...e,type:k})},listeners};
}
const window=element(),map=element(),box=metrics(390,844);
const spots=atlas(box.w,box.h,box.insets,heights).spots;
map.ownerDocument={createElement:element};
vm.runInNewContext(fs.readFileSync(require.resolve('../game/atlas-view.js'),'utf8'),{window});
const buttons=spots.map(()=>element()),math=buttons[0],memory={};
math.closest=s=>s==='.mcs-planet'?math:null;
math.getBoundingClientRect=()=>({left:80,right:310,top:325,bottom:542});
let view;
const mount=()=>{
  const camera=window.MCAtlasView.mount(map,buttons,()=>true,v=>{view=v},memory);
  camera.resize(spots,box);return camera;
};
const point=(type,id,x,y,target=math)=>map.emit('pointer'+type,{
  pointerId:id,clientX:x,clientY:y,target,button:0});
function blocked(detail=1){
  let stopped=false;
  window.emit('click',{target:math,detail,preventDefault(){},stopImmediatePropagation(){stopped=true}});
  return stopped;
}
let camera=mount();
point('down',1,195,425);point('up',1,197,423);
assert.equal(blocked(),false,'normal tap');
point('down',1,195,425);point('move',1,223,401);point('up',1,223,401);
near(view.spots[0].x,spots[0].x+28);near(view.spots[0].y,spots[0].y-24);
assert.ok(blocked());assert.ok(!blocked(0),'keyboard activation stays available');
assert.ok(camera.reset());assert.ok(math.focused);assert.ok(!camera.reset());
point('down',1,155,400);point('down',2,235,400);
point('move',1,115,400);point('move',2,275,400);
assert.equal(view.zoom,2);
point('up',2,275,400);
const dx=view.dx;
point('move',1,130,400);point('up',1,130,400);
near(view.dx,dx+15);assert.equal(view.spots,spots,'last finger pans without detaching a galaxy');
assert.ok(blocked());
camera.resize(spots,box);
assert.equal(view.zoom,2,'layout refresh on the same screen');
near(view.dx,dx+15);
camera.destroy();assert.deepEqual(Object.keys(window.listeners),[]);
camera=mount();assert.equal(view.zoom,1,'return from a planet');
assert.equal(view.dx,0);assert.equal(view.dy,0);
point('down',1,195,425);point('move',1,223,401);point('up',1,223,401);
const movedGalaxy=view.spots[0];
window.emit('keydown',{key:'+',target:map,preventDefault(){}});
assert.ok(view.zoom>1);
window.emit('pageshow',{persisted:true});
assert.equal(view.zoom,1,'restored document');
assert.equal(view.spots[0],movedGalaxy,'preserve intentional galaxy positioning');
window.emit('keydown',{key:'+',target:map,preventDefault(){}});
camera.destroy();camera=mount();
assert.equal(view.zoom,1);
assert.equal(view.spots[0],movedGalaxy);
camera.reset();
point('down',1,75,411);point('move',1,105,411);point('cancel',1,105,411);
assert.equal(view.dx,30,'touch slop outside button pans');
assert.ok(blocked());
point('down',3,195,430);point('up',3,195,430);assert.ok(!blocked());
camera.destroy();assert.deepEqual(Object.keys(map.listeners),[]);
console.log('Atlas passed projection, clamping, drag, pinch, cancellation, focus, return and cleanup checks.');
