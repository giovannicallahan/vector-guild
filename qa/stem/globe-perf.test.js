/* Geometry reference captured by evaluating 76e8353's original terrain, relief
   and mapColors with its bundled Three.js under Node. No checkout required. */
'use strict';
const assert=require('node:assert/strict'), crypto=require('node:crypto');
const fs=require('node:fs'), path=require('node:path'), test=require('node:test');
const atlas=require('../../game/stem/statistics/atlas.js');
const source=fs.readFileSync(path.join(__dirname,'../../game/genesis/experiments/statistics-globe.js'),'utf8');
function fixture() {
  const w={performance,setTimeout,clearTimeout};
  // Inspect the unexported math in an in-memory copy. No production test API.
  Function('window',source.replace('w.StatisticsGlobe={mount};',
    'w.probe={view,framing,places,location,mobileSide,viewport,offer,take,make:pause=>buildTerrain(places,W,H,pause),colors:mapColors,set:data=>{terrain=data}};'))(w);
  return w.probe;
}
const digests={
  paint:'d302792e92da69119aaa76636cb2af7c0c0b7593021e0b0faba1ac57fcfb4ddb',
  country:'82359c821e680f82762f1bb64bc1949b558da7915cabb84e2e08d9fe182aacec',
  details:'22c54322cc539b5687af34eda3a837c53dcdd55854adb9b8c74216e195867a44',
  position:'639f310713cce1ba9ed8efaafebae2656d8e41e56037afcbe48dd7d385fb4787',
  uv:'11be3af52039d8586eef7397b5caee1c5c4c61c961e61d0aeb9b045c0ec3732a',
  index:'eec45fcad48778ba165c76f4113467c46f1d5cf7636b59c44b16cc9c77fad1f3',
  normal:'39913298fba816c718d3460bb653abad1be4537335604f63fb9f2471a8281a26'
};
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
test('worker and yielded geometry preserve the 1024 × 512 atlas, mesh, grain and progress tint',async()=>{
  const f=fixture();
  for (const pause of [undefined,async()=>true]) {
    const data=await f.make(pause);
    assert.deepEqual(Object.keys(data).sort(),Object.keys(digests).sort());
    for (const [name,expected] of Object.entries(digests)) assert.equal(digest(data[name]),expected,name);
    assert.equal(Object.values(data).reduce((n,v)=>n+v.byteLength,0),4334624);
    for (const p of f.places) {
      const tx=Math.floor((p.lon/360+.5)*1024),ty=Math.floor((.25-p.lat/360)*1024);
      assert.equal(data.country[tx+ty*1024],Number(p.id));
    }
    f.set(data);
    const plain=f.colors([]), lit=f.colors([{id:'01',completed:true},{id:'10',completed:true}]);
    assert.equal(plain.buffer,data.paint.buffer);
    assert.notEqual(lit.buffer,data.paint.buffer);
    assert.equal(digest(lit),'7c2e83ae6a792c3b688270ac0cee49690a7ef8b58123178cb1a3dc59e2b9c5ac');
    assert.equal(digest(f.colors([])),digests.paint);
  }
});
test('fallback can cancel before completing geometry',async()=>{
  const f=fixture();
  let pauses=0;
  assert.equal(await f.make(async()=>{pauses++;return false}),null);
  assert.equal(pauses,1);
});
test('portrait, landscape and zoom preserve the full visible disc and exact integer sampling',()=>{
  const f=fixture();
  for(const width of [259,280,311,333,364,390,481,599,640,682,722,773,888,1200,1557]){
    const height=Math.round(Math.min(456,Math.max(280,.63*width)));
    const ratio=Math.min(2,1280/width);
    const x=Math.round(width*ratio),y=Math.round(height*ratio);
    for(const zoom of [1,1.05,1.1,1.75,2.1,3.35,5]){
      const radius=Math.min(width,height)*.427*zoom*ratio;
      const {bw,bh,left,top}=f.viewport(x,y,radius,f.mobileSide,f.mobileSide);
      if(zoom===1){assert.equal(bw,736);assert.equal(bh,736)}
      for(const [size,surface,pad] of [[x,bw,left],[y,bh,top]]){
        assert.ok(Number.isInteger(pad));
        const extent=Math.min(size/2,radius*1.031);
        assert.ok(size/2+pad-extent>=0);
        assert.ok(size/2+pad+extent<=surface);
      }
    }
  }
});
test('only a synchronous handoff with matching progress can reuse one live GL surface',async()=>{
  const f=fixture();
  let lost=false,disposed=0,removed=0;
  const canvas={remove(){removed++}},engine={context:{isContextLost:()=>lost},dispose(){disposed++}};
  f.offer(canvas,engine,3);
  assert.equal(f.take(4),undefined);
  const next=f.take(3);
  assert.equal(next.engine,engine);assert.equal(next.canvas,canvas);
  assert.equal(f.take(3),undefined);await Promise.resolve();assert.equal(disposed,0);
  f.offer(canvas,engine,3);
  await Promise.resolve();assert.equal(f.take(3),undefined);assert.equal(disposed,1);
  f.offer(canvas,engine,3);lost=true;
  assert.equal(f.take(3),undefined);await Promise.resolve();assert.equal(disposed,2);
  assert.equal(removed,3);
});
test('all countries project to their camera center and city markers stay on the visible sphere',()=>{
  const f=fixture();
  assert.equal(f.places.length,15);
  let cities=0;
  for (const p of f.places) {
    const camera=f.framing(null,p);
    assert.deepEqual(camera,{lon:p.lon,lat:p.lat,zoom:1});
    assert.deepEqual(f.framing(camera,p),camera);
    const {project}=f.view(360,280,camera);
    const [x,y,z]=project(p.axis);
    assert.ok(Math.hypot(x-180,y-140,z-1)<1e-10);
    const count=atlas.country(p.id).cities.length;
    for(let i=0;i<count;i++) {
      cities++;
      const point=f.location(p,i,count);
      assert.ok(Math.abs(Math.hypot(...point)-1)<1e-12);
      const [u,v,depth]=project(point);
      assert.ok(depth>.95&&Math.hypot(u-x,v-y)>25);
    }
  }
  assert.equal(cities,105);
});
