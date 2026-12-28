'use strict';
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'../../game');
for(const m of fs.readFileSync(path.join(base,'learn.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 const src=m[1];
 if(src==='stem/statistics/atlas.js')global.StatisticsAtlas=require(path.join(base,src));
 else if(src==='genesis/experiments/statistics-tools.js')global.StatisticsTools=require(path.join(base,src));
 else if(src==='genesis/experiments/statistics-study.js')global.StatStudy=require(path.join(base,src));
 else if(src.startsWith('stem/statistics/')&&!/(plots|ui|project-view|cinema)\.js/.test(src))require(path.join(base,src));
}
module.exports={A:StatisticsAtlas,P:StatProgress,C:StatLessons.catalog,L:StatLabs.labs,T:StatisticsTools,S:StatStudy};
