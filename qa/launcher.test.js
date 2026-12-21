/* Exercise the resource graph used by the APK, including older Android versions.
   The normal and round entry points must stay in sync with the splash. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../app/src/main');
const xml=file=>fs.readFileSync(path.join(root,file+'.xml'),'utf8');
const manifest=xml('AndroidManifest');
const name='vector_guild_',foreground='@drawable/'+name+'foreground';
const attr=(s,key)=>s.match(new RegExp('android:'+key+'="([^"]+)"'))?.[1];
for(const [key,icon] of [['icon','ic_launcher'],['roundIcon','ic_launcher_round']]){
  assert.equal(attr(manifest,key),'@mipmap/'+icon);
  const legacy=xml('res/mipmap-anydpi/'+icon);
  assert.equal(attr(legacy,'src'),'@drawable/mathcosmos_crystal');
  for(const version of [26,33]){
    const adaptive=xml('res/mipmap-anydpi-v'+version+'/'+icon);
    for(const part of ['background','foreground','monochrome']){
      if(part==='monochrome'&&version<33)continue;
      const layer=adaptive.match(new RegExp('<'+part+'[^>]*>'))?.[0];
      assert.ok(layer,part+' layer is missing');
      assert.equal(attr(layer,'drawable'),'@drawable/'+name+part);
    }
  }
}
assert.equal(attr(xml('res/drawable/'+name+'foreground'),'src'),'@drawable/mathcosmos_crystal');
const layer=xml('res/drawable-v26/'+name+'foreground');
assert.equal(attr(layer,'src'),'@drawable/mathcosmos_crystal');
assert.equal(attr(layer,'inset'),'16%','recheck adaptive mask coverage if the artwork is resized');
const webp=fs.readFileSync(path.join(root,'res/drawable-nodpi/mathcosmos_crystal.webp'));
assert.equal(webp.toString('ascii',8,16),'WEBPVP8L');
assert.equal(webp[20],0x2f);
const header=webp.readUInt32LE(21);
assert.deepEqual([(header&16383)+1,((header>>>14)&16383)+1,header>>>28&1],[576,576,1]);
const mono=xml('res/drawable/'+name+'monochrome');
const paths=[...mono.matchAll(/android:pathData="([^"]+)"/g)];
assert.equal(paths.length,13,'center star and twelve facets');
for(const [,outline] of paths){
  for(const [,x,y] of outline.matchAll(/([\d.]+),([\d.]+)/g)){
    assert.ok(Math.hypot(x-54,y-54)<=33,'themed artwork extends beyond the central circle');
  }
}
assert.ok(xml('res/drawable/'+name+'splash').includes(foreground));
assert.ok(xml('res/values-v31/styles').includes('android:windowSplashScreenAnimatedIcon">'+foreground));
console.log('Launcher passed legacy, round, adaptive, themed, transparent artwork and splash checks.');
