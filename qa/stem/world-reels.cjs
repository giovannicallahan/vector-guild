#!/usr/bin/env node
/* Private, memory-only screening room. Never shipped in game/ or the APK.
   The player and the models are the production implementations. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),serve=require('../preview-site.js');
const game=path.resolve(__dirname,'../../game');
function gallery(){
 const markup=fs.readFileSync(path.join(game,'learn.html'),'utf8');
 const models=markup.match(/<script src="stem\/worlds\/[\w-]+\.js"><\/script>/g).filter(s=>!/\/(course|atlas)\.js/.test(s));
 // A project can be screened while its planet is still under construction.
 // Include only the roster metadata for materials already recorded locally.
 const extra=require('../../docs/stem/catalog/curriculum.json').universes.flatMap(u=>u.planets)
   .filter(p=>fs.existsSync(path.join(game,'films/worlds/'+p.id+'-PROJECT.m4a')));
 return `<!doctype html><html lang="en"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Mira’s Cosmos · Project preview</title><link rel="icon" href="icons/logo.svg">
 ${['fonts','stem/cosmos','stem/cosmos-depth','stem/rosenbridge','stem/field/studio','stem/worlds/course','stem/curriculum'].map(f=>'<link rel="stylesheet" href="'+f+'.css">').join('')}
 <style>
 .pc-tile>img{height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:.7rem;margin-bottom:.85rem}
 .pc-tile{display:block;padding:.9rem}.pc-tile div{padding-inline:.25rem}
 .pc-tile strong{font-size:1.35rem}.pc-title .brand{font-size:1.06rem}
 .mast .wrap{display:flex;align-items:center;justify-content:space-between;gap:.45rem}
 .pc-tile b{background:#061226c7;padding:.1rem .5rem;border-radius:100%;color:white;right:1.52rem;top:1.55rem;font-size:1.2rem}
 .pc .pc-tiles{margin-top:1.2rem}
 #voice{padding:.45rem .8rem;min-height:44px}
 @media(max-width:470px){.pc-tile>img{float:none;width:100%;margin-right:0}.pc-tile div{display:block}.pc-tile b{display:block}}
 </style></head><body><header class="mast"><div class="wrap">
 <a class="brand" href="#reels"><img alt="" width="32" src="icons/logo.svg">Mira’s Cosmos</a>
 <button id="voice" aria-pressed="true">Voice on</button><button hidden id="mc-sound"></button>
 </div></header><main id="content" class="wrap" tabindex="-1"></main>
 <script src="stem/syllabus.js"></script><script src="stem/lab.js"></script><script src="stem/cosmos-depth.js"></script>
 <script src="stem/field/records.js"></script><script src="stem/field/visuals.js"></script><script src="stem/field/player.js"></script>
 <script src="stem/field/feedback.js"></script><script src="stem/field/studio.js"></script>${models.join('')}
 <script>
 (function(){
 const E=FieldVisuals.esc,root=document.querySelector('main'),voice=document.getElementById('voice');
 let sound=true,dispose;
 window.MCMiraVoice={get:()=>sound};
 window.MCField={volume:()=>1,stop(){}};
 voice.onclick=()=>{sound=!sound;voice.setAttribute('aria-pressed',String(sound));voice.textContent=sound?'Voice on':'Voice off';dispatchEvent(new Event('mc-mira-voice'))};
 const published=new Set(CourseCatalog.map(p=>p.id));
 const extras=${JSON.stringify(extra).replaceAll('<','\\u003c')};
 for(const p of extras)if(!published.has(p.id)&&PlanetLessons[p.id+'-PROJECT']?.clip)CourseCatalog.push(p);
 const progress=CourseProgress.build();
 function show(){
   dispose?.();dispose=null;
   const id=location.hash.slice(1),s=progress.sites.get(id);
   document.body.dataset.location=s?'study':'worlds';
   CosmosDepth.setRoute(s?'study':'worlds',id);
   if(s?.m){
     const c=progress.open(s.p.id,null),m=s.m;
     const crumbs='<div class="crumbs pc-crumbs"><a href="#reels">‹ All projects</a><span>Preview · No saves</span><button id="fresh">Start over</button></div>';
     const db=FieldRecords.open(null,[m]);
     dispose=FieldStudio.mount(root,id,db,()=>{},{...c,mission:m,site:s,crumbs,preview:true,next:()=>null,label:s.p.name+' / Research preview'});
     root.querySelector('#fresh').onclick=show;

   }else{
     root.innerHTML='<section class="pc"><div class="eyebrow">Final project &nbsp; / &nbsp; Local preview</div><h1>Try a final project</h1>'+
      '<p class="pc-intro">Play a 16-second film, test a prediction and defend your result. Leaving a project resets this preview. Your game progress stays untouched.</p>'+
      '<div class="pc-tiles">'+CourseCatalog.map(p=>{
        const m=PlanetLessons[p.id+'-PROJECT'];
        return '<a class="pc-tile" href="#'+m.id+'"><img src="films/worlds/'+m.clip+'.jpg" alt=""><b aria-hidden="true">▷</b><div><small>'+E(p.name)+(published.has(p.id)?'':' · In development')+'</small><strong>'+E(m.title)+'</strong><p>'+E(m.goal)+'</p></div></a>';
      }).join('')+'</div></section>';
   }
   root.focus({preventScroll:true});scrollTo(0,0);
 }

 window.addEventListener('hashchange',show);show();
 })();
 </script></body></html>`;
}
const preview=(req,res)=>{
 if(req.url!=='/'&&req.url!=='/reels.html')return false;
 const html=gallery();
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(html);return true;
};
module.exports=port=>serve(port,preview);
if(require.main===module)module.exports(Number(process.argv[2])||0).then(s=>console.log(s.url+'reels.html'));
