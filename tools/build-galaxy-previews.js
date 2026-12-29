#!/usr/bin/env node
/* Shrink the galaxy maps to the small stand-ins that Explore shows while the 3D scene is built.
   Run after tools/render-galaxies.js. Needs PLAYWRIGHT_PATH and Chrome. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const game=path.resolve(__dirname,'../game'),window={};
for(const f of ['stellar-maps.js','orbit/discs-1.js','orbit/discs-2.js'])vm.runInNewContext(fs.readFileSync(path.join(game,f),'utf8'),{window});
(async()=>{
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),p=await b.newPage(),out={};
 for(const [name,url] of Object.entries(window.MCDiscs).filter(([k])=>k.startsWith('galaxy-')))out[name]=await p.evaluate(async url=>{
  const i=new Image();i.src=url;await i.decode();
  const c=document.createElement('canvas');c.width=c.height=288;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,288,288);
  return c.toDataURL('image/webp',.72);
 },url);
 await b.close();
 fs.writeFileSync(path.join(game,'orbit/previews.js'),'/* Built by tools/build-galaxy-previews.js. Do not edit. */\nwindow.MCGalaxyPreviews='+JSON.stringify(out)+';\n');
 console.log(Object.keys(out).length+' previews');
})();
