/* Node covers projection, world seeds and the WebGL 1 fallback.
   Add --browser to compile and sample every terrain shader in WebGL 1 and 2.
   PLAYWRIGHT_PATH and CHROME_PATH may point to local installations. */
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const game=path.resolve(__dirname,'../game'), library=path.join(game,'shell/vendor/three.min.js');
const T=require(library), w={};
vm.runInNewContext(fs.readFileSync(path.join(game,'planet.js'),'utf8'),{window:w});
function surface(index,variant){
  const world=w.MCPlanet.build(T,index,variant);
  const body=world.object.children[0].children[0];
  assert.equal(body.geometry.parameters.radius,1);
  assert.equal(body.material.uniforms.atlas.value,body.material.map);
  return {world,body,material:body.material};
}
function release(world){
  world.object.traverse(node=>{
    if(!node.isMesh)return;
    node.material.map?.dispose();
    node.geometry.dispose();
    node.material.dispose();
  });
}
const seeds=new Set();
for(let id=0;id<15;id++){
  const a=surface(id,0), b=surface(id,3), c=surface(id,3);
  const getSeed=m=>m.material.uniforms.terrainSeed.value.toArray();
  assert.deepEqual(getSeed(a),[0,0,0,0]);
  const seed=getSeed(b);
  assert.deepEqual(seed,getSeed(c));
  assert(seed.slice(0,2).every(v=>v>.07&&v<.93));
  assert(seed.slice(2).every(v=>Math.abs(v)<=1));
  assert(!seeds.has(String(seed)));
  seeds.add(String(seed));
  assert.notEqual(a.material.map,b.material.map);
  assert.equal(a.material.map.image.data,b.material.map.image.data);
  assert.equal(a.material.fragmentShader,b.material.fragmentShader);
  assert.match(a.material.fragmentShader,/texture2D\(atlas,u\+terrainSeed\.xy\)/);
  assert.equal(a.material.map.minFilter,T.LinearMipmapLinearFilter);
  assert.equal(a.material.map.wrapS,T.RepeatWrapping);
  b.world.tick(35);
  assert.deepEqual(seed,getSeed(b));
  assert.notEqual(b.body.rotation.y,c.body.rotation.y);
  [a,b,c].forEach(t=>release(t.world));
}
const {world,body,material}=surface(0,2);
const ortho=new T.OrthographicCamera(-4,4,4,-4,.1,50);
const perspective=new T.PerspectiveCamera(90,1,.1,50);
perspective.position.z=4;
let viewport=600,checked=0;
function fake(version,supported){
  return {capabilities:{isWebGL2:version===2},
    extensions:{has(name){checked++;assert.equal(name,'OES_standard_derivatives');return supported}},
    getCurrentViewport:rect=>rect.set(0,0,viewport,viewport)};
}
function draw(renderer,camera=ortho){
  world.object.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  body.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,body.matrixWorld);
  material.onBeforeRender(renderer,null,camera,body.geometry,body);
  return material.uniforms.closeDetail.value;
}
const gl1=fake(1,true),gl2=fake(2,false),noExtension=fake(1,false);
assert.equal(draw(noExtension),0);
assert.equal(material.defines.MC_PLANET_DERIVATIVES,undefined);
assert.equal(material.extensions.derivatives,false);
assert.equal(draw(gl1),0);
assert.equal(material.extensions.derivatives,true);
assert.equal(material.defines.MC_PLANET_DERIVATIVES,1);
const version=material.version;
viewport=1320;
assert(Math.abs(draw(gl1)-.5)<1e-6);
assert.equal(material.version,version);
assert(Math.abs(draw(gl1,perspective)-.5)<1e-6);
world.object.scale.setScalar(2);
assert.equal(draw(gl2),1);
assert.equal(material.defines.MC_PLANET_DERIVATIVES,1);
assert.equal(material.extensions.derivatives,false);
assert.equal(checked,2);
release(world);
console.log('Planet detail PASS · 15 repeatable families, projection scale and optional derivatives');

async function browserTest(){
  const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
    args:['--enable-unsafe-swiftshader','--disable-background-networking','--mute-audio']});
  try {
    const page=await browser.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.addScriptTag({path:library});
    await page.addScriptTag({path:path.join(game,'planet.js')});
    for(const mode of ['webgl','webgl2','fallback']){
      const result=await page.evaluate(mode=>{
        const T=window.THREE;
        const canvas=document.createElement('canvas');
        const gl=canvas.getContext(mode==='webgl2'?'webgl2':'webgl',{alpha:true,preserveDrawingBuffer:true});
        if(!gl)throw new Error(mode+' unavailable');
        const renderer=new T.WebGLRenderer({canvas,context:gl});
        renderer.debug.onShaderError=(gl,program,v,f)=>{
          throw new Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f)].join('\n'));
        };
        if(mode==='fallback'){
          const has=renderer.extensions.has.bind(renderer.extensions);
          renderer.extensions.has=name=>name!=='OES_standard_derivatives'&&has(name);
        }
        const size=192,scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,30);
        camera.position.z=8;
        renderer.setSize(size,size);
        renderer.setClearColor(0,0);
        function sample(id,variant,zoom){
          const world=window.MCPlanet.build(T,id,variant);
          scene.add(world.object);
          world.tick(16);
          const axis=world.object.children[0],body=axis.children[0];
          // Fix colour, longitude and time so variation must come from terrain.
          body.material.uniforms.hue.value.identity();
          body.rotation.y=.3;
          camera.zoom=zoom;
          camera.updateProjectionMatrix();
          renderer.render(scene,camera);
          const enabled=!!body.material.defines.MC_PLANET_DERIVATIVES;
          if(enabled!==(mode!=='fallback'))throw new Error(mode+' derivatives');
          for(const node of axis.children)node.visible=node===body;
          renderer.render(scene,camera);
          const image=new Uint8Array(size*size*4);
          gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,image);
          if(gl.getError()!==gl.NO_ERROR)throw new Error('WebGL error, family '+id);
          scene.remove(world.object);
          world.object.traverse(node=>{
            if(!node.isMesh)return;
            node.material.map?.dispose();
            node.material.dispose();
            node.geometry.dispose();
          });
          return image;
        }
        const diffs=[];
        for(let id=0;id<15;id++){
          const a=sample(id,0,.78), b=sample(id,3,.78), near=sample(id,3,2.8);
          let pixels=0,bright=0,delta=0;
          for(let j=0;j<a.length;j+=4){
            bright+=near[j]+near[j+1]+near[j+2];
            if(!a[j+3])continue;
            pixels++;
            for(let c=0;c<3;c++)delta+=Math.abs(a[j+c]-b[j+c]);
          }
          if(pixels<size*size*.42||bright<size*size*30)throw new Error('Blank planet '+id);
          const difference=delta/(pixels*3);
          if(difference<1)throw new Error('Indistinct variant '+id+' ('+difference+')');
          diffs.push(difference);
        }
        renderer.dispose();
        renderer.forceContextLoss();
        return Math.min(...diffs);
      },mode);
      assert.deepEqual(errors,[]);
      console.log(mode+' PASS · 15 terrain shaders, 45 views, minimum variant delta '+result.toFixed(2)+'/255');
    }
  }finally{await browser.close()}
}
if(process.argv.includes('--browser'))browserTest().catch(e=>{console.error(e);process.exitCode=1});
