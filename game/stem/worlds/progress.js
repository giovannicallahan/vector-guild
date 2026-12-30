/* Country and capital prerequisites are derived from replayed evidence.
   Each planet owns a separate journal. Listing a course never writes it.
   A planet whose files are not loaded has frozen entries with a title and a
   goal. They can be listed and searched. Work on one is an error. */
(function(w){
 'use strict';
 const ranks=['Explorer','Apprentice','Practitioner','Analyst','Specialist','Researcher','Master','Scholar'];
 const key=id=>'mira-course-v1:'+id;
 function build(catalog=w.CourseCatalog,bank=w.PlanetLessons??={},records=w.FieldRecords,index=w.PlanetIndex){
   const worlds=new Map(),sites=new Map();
   const ready=locations=>locations.every(x=>Object.hasOwn(bank,x.id));
   for(const p of catalog){
     const locations=[],countries=p.countries,project=p.id+'-PROJECT';
     const add=(id,topic,c,kind,required)=>{
       const m=Object.hasOwn(bank,id)?bank[id]:null;
       if(sites.has(id)||m&&(m.id!==id||m.city!==id))throw Error('Check curriculum identifier '+id);
       const site={id,topic,c,kind,p,required,m};
       locations.push(site);sites.set(id,site);
     };
     for(const c of countries){
       for(const city of c.cities)add(city.id,city.topic,c,'city',c.requires.map(x=>x+'-CAP'));
       add(c.id+'-CAP',c.capital,c,'capital',c.cities.map(t=>t.id));
     }
     add(project,p.capstone,null,'project',countries.map(c=>c.id+'-CAP'));
     const row=index?.planets[p.id],loaded=!row||ready(locations);
     if(!loaded)locations.forEach((x,i)=>{
       const [title,goal]=row[1][i];
       x.m=Object.freeze({id:x.id,city:x.id,subject:p.name,title,goal,controls:Object.freeze([]),listed:true});
     });
     worlds.set(p.id,{p,project,locations,loaded,lessons:locations.filter(x=>x.m).map(x=>x.m)});
   }
   // Put the real lessons in place after the planet's files have run.
   function fill(id){
     const world=worlds.get(id);
     if(!ready(world.locations))throw Error('Lessons are missing for '+id);
     for(const x of world.locations)x.m=bank[x.id];
     worlds.set(id,{...world,loaded:true,lessons:world.locations.map(x=>x.m)});
   }
   function open(id,storage){
     const world=worlds.get(id);
     if(!world)return null;
     const {p,locations,lessons,project,loaded}=world;
     const unloaded=()=>{throw Error(id+' is not loaded')};
     // Without its lessons a journal can be neither read nor written.
     const backing=storage&&(loaded?{getItem:()=>storage.getItem(key(id)),setItem:(_,value)=>storage.setItem(key(id),value)}:
       {getItem:()=>{storage.getItem(key(id));return null},setItem:unloaded});
     const proofs=pages=>locations.every(site=>{
       if(!site.m||!pages[records.tag(site.m)])return true;
       return site.required.every(k=>{
         const m=sites.get(k)?.m;
         const s=m&&pages[records.tag(m)];
         return s?.mastered||s?.alternate?.mastered;
       });
     });
     const journal=records.open(backing,lessons,proofs);
     const page=k=>{const m=sites.get(k)?.m;return m?journal.page(m):null};
     const earned=s=>s?.mastered||s?.alternate?.mastered;
     const needs=k=>sites.get(k)?.required.filter(r=>!earned(page(r)))||[];
     const unlocked=k=>sites.get(k)?.p===p&&!!sites.get(k).m&&!needs(k).length;
     // The header updates on every control movement. Never reconstruct a
     // default page for every untouched lesson on a slider tick.
     let total;
     const defended=s=>records.defended(s)||records.defended(s?.alternate);
     const stars=()=>total??=(journal.last()?lessons.filter(m=>m.id===project?defended(journal.page(m)):earned(journal.page(m))).length:0);
     const capitals=()=>p.countries.filter(c=>earned(page(c.id+'-CAP'))).length;
     // Master takes all six chapter tests, each passed again on a later day.
     const settled=()=>p.countries.filter(c=>{const s=page(c.id+'-CAP');return records.settled(s)||records.settled(s?.alternate)}).length;
     const rank=()=>defended(page(project))?ranks[7]:ranks[Math.min(capitals(),settled()===6?6:5)];
     const next=()=>locations.find(s=>unlocked(s.id)&&!earned(page(s.id)))||
       (unlocked(project)&&!defended(page(project))?sites.get(project):null);
     const resume=()=>{
       const last=journal.last();
       if(last&&journal.page(last).phase!=='done')return sites.get(last.id);
       return next();
     };
     const db=!loaded?{...journal,act:unloaded,restore:unloaded,canRead:unloaded,export:unloaded}:{...journal,act(m,event){
       if(!m||!unlocked(m.id)||!journal.act(m,event))return false;
       if(event.type==='check')total=undefined;
       return true;
     },restore(text){
       if(!journal.restore(text))return false;
       total=undefined;
       return true;
     }};
     return {...world,db,page,needs,unlocked,stars,capitals,settled,rank,next,resume};
   }
   return {worlds,sites,open,fill};
 }
 // The syllabus describes the whole roster. Only the shipped catalog and
 // the separately versioned Statistics planet can grant access.
 const released=id=>!!id&&(id===w.STEMSyllabus?.firstPlanet||!!w.CourseCatalog?.some(p=>p.id===id));
 w.CourseProgress=Object.freeze({build,key,ranks,released});
})(typeof window==='undefined'?globalThis:window);
