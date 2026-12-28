/* Country and capital prerequisites are derived from replayed evidence.
   Each planet owns a separate journal. Listing a course never writes it. */
(function(w){
 'use strict';
 const ranks=['Explorer','Apprentice','Practitioner','Analyst','Specialist','Researcher','Master','Scholar'];
 const key=id=>'mira-course-v1:'+id;
 function build(catalog=w.CourseCatalog,bank=w.PlanetLessons,records=w.FieldRecords){
   const worlds=new Map(),sites=new Map();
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
     worlds.set(p.id,{p,project,locations,lessons:locations.filter(x=>x.m).map(x=>x.m)});
   }
   function open(id,storage){
     const world=worlds.get(id);
     if(!world)return null;
     const {p,locations,lessons,project}=world;
     const backing=storage&&{getItem:()=>storage.getItem(key(id)),setItem:(_,value)=>storage.setItem(key(id),value)};
     const proofs=pages=>locations.every(site=>{
       if(!site.m||!pages[records.tag(site.m)])return true;
       return site.required.every(k=>{
         const m=sites.get(k)?.m;
         return m&&pages[records.tag(m)]?.mastered;
       });
     });
     const journal=records.open(backing,lessons,proofs);
     const page=k=>{const m=sites.get(k)?.m;return m?journal.page(m):null};
     const needs=k=>sites.get(k)?.required.filter(r=>!page(r)?.mastered)||[];
     const unlocked=k=>sites.get(k)?.p===p&&!!sites.get(k).m&&!needs(k).length;
     // The header updates on every control movement. Never reconstruct a
     // default page for every untouched lesson on a slider tick.
     let total;
     const stars=()=>total??=(journal.last()?lessons.filter(m=>m.id===project?journal.page(m).recalls:journal.page(m).mastered).length:0);
     const capitals=()=>p.countries.filter(c=>page(c.id+'-CAP')?.mastered).length;
     const rank=()=>ranks[capitals()+Number(!!page(project)?.recalls)];
     const next=()=>locations.find(s=>unlocked(s.id)&&!page(s.id).mastered)||
       (unlocked(project)&&!page(project).recalls?sites.get(project):null);
     const resume=()=>{
       const last=journal.last();
       if(last&&journal.page(last).phase!=='done')return sites.get(last.id);
       return next();
     };
     const db={...journal,act(m,event){
       if(!m||!unlocked(m.id)||!journal.act(m,event))return false;
       if(event.type==='check')total=undefined;
       return true;
     },restore(text){
       if(!journal.restore(text))return false;
       total=undefined;
       return true;
     }};
     return {...world,db,page,needs,unlocked,stars,capitals,rank,next,resume};
   }
   return {worlds,sites,open};
 }
 // The syllabus describes the whole roster. Only the shipped catalog and
 // the separately versioned Statistics planet can grant access.
 const released=id=>!!id&&(id===w.STEMSyllabus?.firstPlanet||!!w.CourseCatalog?.some(p=>p.id===id));
 w.CourseProgress=Object.freeze({build,key,ranks,released});
})(typeof window==='undefined'?globalThis:window);
