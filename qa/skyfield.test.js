'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {dimensions,source}=require('../game/skyfield');
const dir=path.resolve(__dirname,'../game'),w={};
vm.runInNewContext(fs.readFileSync(path.join(dir,'hacks.js'),'utf8'),{window:w});
const skyFiles=new Set(require('../tools/build-sw').listFiles());
assert.ok(skyFiles.has('skyfield.js'));
for(const [i,[id]] of w.VGHacks.worlds.entries()){
  const file=source(i);
  assert.equal(file,'orbit/sky-'+id+'.webp');
  assert.ok(skyFiles.has(file),'must be playable offline');
  const bytes=fs.readFileSync(path.join(dir,file));
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ');
  assert.ok((bytes.readUInt16LE(26)&16383)>=900&&(bytes.readUInt16LE(28)&16383)>=1600);
}
// The old selector rasterized the entire 12-planet chart at 346px wide.
const phone=dimensions(390,844,1273,3,'auto',false);
assert.equal(phone.pw,phone.w*3);
assert.equal(phone.ph,phone.sh*3);
assert.ok(phone.far>0&&phone.far<phone.near&&phone.near<phone.travel);
assert.ok(phone.sh>=phone.h+phone.near+2*phone.edge);
for(const [w,h,dpr] of [[320,640,2],[412,839,2.625],[844,390,3],[2048,1536,4],[3840,2160,2]]){
  for(const [detail,budget] of [['low',1050000],['auto',4200000],['high',6000000]]){
    for(const still of [true,false]){
      const a=dimensions(w,h,h*4,dpr,detail,still);
      const b=dimensions(w,h,h*12,dpr,detail,still);
      assert.equal(a.pw,b.pw);
      assert.equal(a.ph,b.ph);
      assert.ok(a.pw*a.ph<=budget&&a.pw<=4096&&a.ph<=4096);
      assert.equal(a.move,!still&&detail!=='low');
      if(!a.move)assert.equal(a.near+a.far+a.edge,0);
      assert.ok(Math.abs(a.pw/a.w-a.ph/a.sh)<.004);
    }
  }
}
console.log('Five offline skies, camera size, parallax, motion preferences and pixel budgets passed.');
