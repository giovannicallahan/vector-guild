/* Renderer-independent checks for the local sky, star buffers and flight camera.
   Run with Node alone, including on systems without cwebp or a WebGL device. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {bodies,sectors,chart,starData,ease}=require('../game/galaxies.js');
const names=bodies.map(([name])=>'galaxy-'+name);
assert.equal(names.length,6,'five destinations and the tidal companion');
assert.equal(new Set(names).size,names.length);

// The file:// build loads every map from the script, with no fetch fallback.
// Verify the complete RIFF, VP8 keyframe, dimensions and distinct payloads.
const window={};
vm.runInNewContext(fs.readFileSync(require.resolve('../game/stellar-maps.js'),'utf8'),{window});
const maps=window.MCDiscs;
assert.deepEqual(Object.keys(maps).sort(),['interstellar',...names].sort());
for(let i=1;i<sectors.length;i++){
  const before=new Set(Object.keys(maps));
  vm.runInNewContext(fs.readFileSync(require.resolve('../game/orbit/discs-'+i+'.js'),'utf8'),{window});
  assert.deepEqual(Object.keys(maps).filter(k=>!before.has(k)).sort(),sectors[i].map(([k])=>'galaxy-'+k).sort());
}
assert.equal(new Set(Object.values(maps)).size,19,'duplicate texture');
for(const [key,url] of Object.entries(maps)){
  const prefix='data:image/webp;base64,';
  assert.ok(url.startsWith(prefix),key);
  const data=Buffer.from(url.slice(prefix.length),'base64');
  assert.ok(data.length>8192&&data.toString('base64')===url.slice(prefix.length),key);
  assert.equal(data.toString('ascii',0,4),'RIFF',key);
  assert.equal(data.readUInt32LE(4)+8,data.length,key);
  assert.equal(data.toString('ascii',8,16),'WEBPVP8 ',key);
  const size=data.readUInt32LE(16);
  assert.equal(20+size+(size%2),data.length,key);
  assert.equal(data[20]&1,0,key);
  assert.equal(data.toString('hex',23,26),'9d012a',key);
  const width=data.readUInt16LE(26)&0x3fff,height=data.readUInt16LE(28)&0x3fff;
  assert.equal(width,height,key);
  assert.ok(width>=(key==='interstellar'?1280:key===names[0]?1024:768),key);
}

// Changing detail truncates the same star field. The first vertices must
// remain stable and the six clouds must not reuse a single random sequence.
const sequences=new Set(),count=1200;
for(const [i,[name,tilt,roll,distance,tint]] of bodies.entries()){
  assert.ok([tilt,roll,distance].every(Number.isFinite)&&distance>0,name);
  assert.ok(tint.length===3&&tint.every(c=>c>=0&&c<=1),name);
  const stars=starData(i,count);
  assert.ok(stars instanceof Float32Array&&stars.length===8*count&&stars.every(Number.isFinite),name);
  assert.deepEqual(stars.slice(0,8*100),starData(i,100),name);
  sequences.add(stars.slice(0,3).join(','));
  let front=0,back=0,core=0,ring=0;
  for(let j=0;j<stars.length;j+=8){
    const [x,y,z,r,g,b,diameter,phase]=stars.subarray(j,j+8);
    const radius=Math.hypot(x,y);
    assert.ok(radius<=1.04&&Math.abs(z)<.5,name);
    assert.ok(Math.min(r,g,b)>0&&Math.max(r,g,b)<=1.04,name);
    assert.ok(diameter>0&&diameter<3&&phase>=0&&phase<=2*Math.PI,name);
    if(z>.05)front++;
    if(z<-.05)back++;
    if(radius<.2)core++;
    if(radius>.47&&radius<.73)ring++;
  }
  assert.ok(Math.min(front,back)>count*.05&&core>count*.1,'volumetric core in '+name);
  assert.equal(ring>count*.45,name==='cartwheel','distinct radial profile in '+name);
}
assert.equal(sequences.size,bodies.length);

const screens=[[320,568],[390,844],[412,915],[568,320],[844,390],[768,1024],[900,900],[1440,900]];
for(const [w,h] of screens){
  const stars=new Set(),lines=[],edges=new Map();
  chart(w,h,(p,q)=>lines.push([p,q]),([x,y])=>{
    assert.ok(x>0&&x<w&&y>0&&y<h,'star outside '+w+'×'+h);
    stars.add(String([x,y]));
  });
  for(const [p,q] of lines){
    const span=Math.hypot(q[0]-p[0],q[1]-p[1])/Math.min(w,h);
    assert.ok(span>.005&&span<.15,'collapsed or disconnected constellation segment');
    for(const [a,b] of [[String(p),String(q)],[String(q),String(p)]]){
      assert.ok(stars.has(a),'line endpoint without an anchor star');
      if(!edges.has(a))edges.set(a,new Set());
      edges.get(a).add(b);
    }
  }
  assert.equal(edges.size,stars.size,'isolated star');
  // Repeated anchor coordinates join branches of one constellation.
  const visit=key=>{if(stars.delete(key))edges.get(key).forEach(visit)};
  let groups=0;
  for(const key of stars){visit(key);groups++}
  assert.equal(groups,5,'separate constellations at '+w+'×'+h);
}

assert.equal(ease(0),0);assert.equal(ease(1),1);
for(let i=1;i<=100;i++)assert.ok(ease(i/100)>ease((i-1)/100),'flight reverses direction');
console.log('Nineteen embedded WebPs, six seeded star fields, five constellations across eight screens and flight easing passed.');
