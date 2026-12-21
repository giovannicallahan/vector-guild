#!/usr/bin/env node
/* Package the transparent crystal for Android and installed web apps.
   Run node tools/make-icons.js with cwebp and rsvg-convert installed.
   No artwork generation or network access is needed at build time. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const source=path.join(__dirname,'artwork/mathcosmos-crystal.png');
const resources=path.join(root,'app/src/main/res');
const web=path.join(root,'game/icons');
const night=fs.readFileSync(path.join(resources,'values/colors.xml'),'utf8')
  .match(/name="crystal_night">(#[0-9a-f]{6})</i)[1];
const svg=(image,size,inset,background='')=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${size}" height="${size}" viewBox="0 0 100 100">
${background?`<rect width="100" height="100" fill="${background}"/>`:''}
<image x="${inset}" y="${inset}" width="${100-2*inset}" height="${100-2*inset}" xlink:href="data:image/png;base64,${image}"/>
</svg>\n`;
const master=fs.readFileSync(source).toString('base64');
function exportPng(size,inset,background){
  return execFileSync('rsvg-convert',['--format=png'],{input:svg(master,size,inset,background)});
}
for(const size of [180,192,512]){
  fs.writeFileSync(path.join(web,`icon-${size}.png`),exportPng(size,0,night));
}
// The maskable web icon has its own 80%-diameter safe area.
fs.writeFileSync(path.join(web,'icon-maskable-512.png'),exportPng(512,6,night));
// Self-contained for the file:// build and the browser's favicon loader.
fs.writeFileSync(path.join(web,'logo.svg'),svg(exportPng(128,0).toString('base64'),128,0));
const dir=path.join(resources,'drawable-nodpi');
fs.mkdirSync(dir,{recursive:true});
execFileSync('cwebp',['-quiet','-lossless','-resize','576','576',source,'-o',path.join(dir,'mathcosmos_crystal.webp')]);

// Android tints the alpha mask for themed icons. Use negative space to
// keep the twelve pointed star and the outer facets legible at 48 dp.
function point(degrees,radius){
  const a=degrees*Math.PI/180;
  return [54+radius*Math.sin(a),54-radius*Math.cos(a)].map(n=>+n.toFixed(2)).join(',');
}
const polygon=points=>'M'+points.join(' L')+' Z';
const star=Array.from({length:24},(_,k)=>point(k*15,k%2?18.5:9.5));
const facets=Array.from({length:12},(_,i)=>{
  const a=30*i;
  return polygon([point(a-12,31.7),point(a+12,31.7),point(a+12,21.5),
    point(a,14.2),point(a-12,21.5)]);
});
const mono=`<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
${[polygon(star),...facets].map(d=>`    <path android:fillColor="#FFFFFFFF" android:pathData="${d}"/>`).join('\n')}
</vector>\n`;
fs.writeFileSync(path.join(resources,'drawable/vector_guild_monochrome.xml'),mono);
