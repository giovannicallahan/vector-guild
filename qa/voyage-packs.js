/* Shared inventory for the shorter campaigns. Use every shipped route in
   browser-script order. Keep the counts explicit to catch an omitted pack. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../game');
const html=fs.readFileSync(path.join(dir,'voyage.html'),'utf8');
const scripts=Array.from(html.matchAll(/<script src="(voyages\/[a-z]+\.js)"/g),m=>m[1]);
const planets=131,lessons=planets*6,allLessons=788+lessons;
module.exports={scripts,planets,lessons,allLessons};
