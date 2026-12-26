'use strict';
const {fields}=require('../tools/render-skies'),{highResolution,source}=require('../game/skyfield');
const {particleBudget}=require('../game/galaxies');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto'),worker=new Set(require('../tools/build-sw').listFiles()),ids=Object.keys(fields);
assert.equal(ids.length,18);
const hash=new Set();
for(const key of ids)for(const deep of [true,false]){
  const file=source(key,deep);
  assert.ok(worker.has(file),file+' offline');
  const data=fs.readFileSync(path.join(__dirname,'../game',file));
  assert.equal(data.toString('ascii',8,16),'WEBPVP8 ');
  assert.equal(data.readUInt32LE(4)+8,data.length);
  assert.deepEqual([data.readUInt16LE(26)&16383,data.readUInt16LE(28)&16383],deep?[7680,4320]:[1620,2880],file);
  hash.add(crypto.createHash('sha256').update(data).digest('hex'));
}
assert.equal(hash.size,2*ids.length);
assert.ok(highResolution(3840,2160,1,'auto',8,false));
assert.ok(highResolution(1100,1600,2,'high',8,false));
assert.ok(!highResolution(390,844,3,'auto',8,false));
for(const [level,memory,data] of [['high',4,false],['low',8,false],['high',8,true]])
  assert.ok(!highResolution(3840,2160,2,level,memory,data));
for(const [w,h] of [[320,568],[390,844],[844,390],[1536,2048],[3840,2160],[7680,4320]]){
  for(const size of [2048,4096,8192]){
    let last=0;
    for(const [detail,cap] of [['low',980000],['auto',3290000],['high',6100000]]){
      const {dpr,density}=particleBudget(w,h,3,detail,size);
      assert.ok(dpr*dpr*w*h<=cap+1&&dpr*Math.max(w,h)<=size+.01);
      assert.ok(density>last&&density<=1);
      last=density;
    }
  }
}
console.log('PASS 18 native 8K skies, 18 mobile exposures, distinct assets, detail and memory limits.');
