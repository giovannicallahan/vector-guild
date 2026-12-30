/* Load the lesson files of one planet at a time. PlanetIndex names the files
   and holds each title and goal, which is all that Atlas and search show.
   A saved journal always waits for its planet's real lessons. */
(function(w){
 'use strict';
 const known=id=>Object.hasOwn(w.PlanetIndex.planets,id);
 const files=new Map();
 function insert(src,again=true){
   return new Promise((resolve,reject)=>{
     const s=w.document.createElement('script');
     s.async=false;s.src=src;
     s.onload=()=>resolve();
     s.onerror=()=>{s.remove();if(again)insert(src,false).then(resolve,reject);else reject(Error('Could not load '+src))};
     w.document.body.append(s);
   });
 }
 // One request and one execution per file, however many planets ask for it.
 function file(name){
   if(!files.has(name)){
     const pending=insert('stem/worlds/'+name+'.js');
     files.set(name,pending);
     pending.catch(()=>files.delete(name));
   }
   return files.get(name);
 }
 // Files run one after another in page order, since some use an earlier one.
 // The next few are requested ahead, as the loader in learn.html does.
 async function load(ids=Object.keys(w.PlanetIndex.planets)){
   const want=new Set(ids.flatMap(id=>w.PlanetIndex.planets[id][0]));
   const names=w.PlanetIndex.files.filter((_,i)=>want.has(i)),hints=[];
   try{
     for(let i=0,ahead=1;i<names.length;i++){
       const next=file(names[i]);
       for(;ahead<names.length&&ahead<i+8;ahead++)if(!files.has(names[ahead])){
         const hint=w.document.createElement('link');
         hint.rel='preload';hint.as='script';hint.href='stem/worlds/'+names[ahead]+'.js';
         hints.push(hint);w.document.head.append(hint);
       }
       await next;
     }
   }finally{for(const hint of hints)hint.remove()}
 }
 // Unreadable storage has no journal to wait for. The journal reports that.
 function saved(id,storage){
   const key=w.CourseProgress.key(id);
   try{return storage?.getItem(key)!=null}catch{return false}
 }
 const visited=hash=>/^#(?:world|district|study|dossier)\/(U\d\d-P\d\d)/.exec(hash)?.[1];
 const needed=(hash,storage)=>Object.keys(w.PlanetIndex.planets).filter(id=>id===visited(hash)||saved(id,storage));
 // The first screen shows star totals, so every planet with a journal comes first.
 let first;
 function start(){
   let storage;try{storage=w.localStorage}catch{}
   return first??=load(needed(w.location.hash,storage));
 }
 // Course pages keep one object per planet. Loading swaps in the real lessons
 // and opens the journal, once. An open journal is never replaced here.
 function attach(index,courses,storage){
   const closed=ids=>ids.filter(id=>index.worlds.has(id)&&!index.worlds.get(id).loaded);
   return {
     waiting:hash=>closed(needed(hash,storage)),
     unread:id=>closed([id]).length>0&&saved(id,storage),
     async bring(ids){
       await load(ids.filter(known));
       for(const id of closed(ids)){index.fill(id);Object.assign(courses.find(c=>c.p.id===id),index.open(id,storage))}
     }
   };
 }
 w.PlanetFiles=Object.freeze({load,start,attach});
})(typeof window==='undefined'?globalThis:window);
