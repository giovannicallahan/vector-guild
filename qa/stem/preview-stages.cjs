/* Local demonstration host. This file is not part of the player or SW.
   Builds synthetic histories by performing only legal actions. Storage is
   in memory for each document. Refresh starts a fresh example. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const server=require('../preview-site'),tour=require('./statistics-progress.test');
const {P}=require('./statistics-load.cjs');
const scenarios={
 telescope:['frequency','Repair the chart'],
 sensors:['capital03','Compare sensors'],
 bayes:['bayes','Investigate a false alarm'],
 pca:['pca','Project a cloud of measurements'],
 study:['capital15','Start the guided research study']
};
const histories={};
function page(req,res){
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname!=='/tour.html')return false;
 const key=url.searchParams.get('stage'),stage=Object.hasOwn(scenarios,key)&&scenarios[key];
 if(!stage){res.writeHead(404);res.end('Unknown demonstration');return true}
 const [id]=stage;
 const prior=histories[key]||(histories[key]=tour(key==='study'?{quiet:true}:{before:id}).events);
 const offset=Date.now()-120000,doc={v:1,revision:1,events:prior.map(e=>({...e,time:e.time+offset}))};
 const init=`<script>
 (function(){
  const log=new Map([[${JSON.stringify(P.KEY)},${JSON.stringify(JSON.stringify(doc))}]]);
  Object.defineProperty(window,'localStorage',{value:{getItem:k=>log.get(k)??null,setItem:(k,v)=>log.set(k,String(v)),removeItem:k=>log.delete(k)}});
  history.replaceState(null,'','#city/${id}');
 })();
 </script>`;
 const links=Object.entries(scenarios).map(([k,[slug,t]])=>'<a href="tour.html?stage='+k+'">'+t+'</a>').join(' · ');
 const note='<aside class="stage-note"><strong>Local demo</strong> · Sample progress. Reload to reset. <details><summary>Try a different experiment</summary>'+links+'</details></aside>';
 const html=fs.readFileSync(path.resolve(__dirname,'../../game/learn.html'),'utf8')
   .replace('<head>','<head>'+init+'<style>.stage-note{background:#14374a;text-align:center;padding:9px;font-size:.9rem;color:#fff3c4}.stage-note a{display:inline-block;text-decoration:underline;padding:.45rem}.stage-note summary{cursor:pointer}[data-s=export-stat],[data-s=import-stat],#export,#restore,#legacy-backup{display:none!important}</style>')
   .replace('<header class="mast">',note+'<header class="mast">').replace('<script src="install.js"></script>','');
 res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8','Cache-Control':'no-store'});
 res.end(html);return true;
}
module.exports=port=>server(port,page);
if(require.main===module)module.exports(45355).then(s=>console.log(Object.keys(scenarios).map(k=>s.url+'tour.html?stage='+k).join('\n')));
