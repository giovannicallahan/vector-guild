/* Browser routes for the progressive courses. Keep all credit in the journal. */
(function(w){
 'use strict';
 const E=w.FieldVisuals.esc,globe=w.CourseGlobe,studio=w.FieldStudio,defended=w.FieldRecords.defended;
 const number=n=>String(n).padStart(2,'0');
 const href=(url,label)=>`<a href="${url}">${E(label)}</a>`;
 const crumbs=(...links)=>'<div class="crumbs pc-crumbs">'+links.join('')+'</div>';
 const atlasLink=href('#menu','Planet list');
 const route=p=>'#world/'+p.id;
 const studies=s=>'#study/'+s.id;
 const district=c=>'#district/'+c.id;
 const notes=p=>'#dossier/'+p.id;
 const region=(s,p)=>s.c?.name||p.name+' final project';
 const places=(s,p)=>[p.name,region(s,p),s.topic].join(' / ');
 const uOf=p=>w.STEMSyllabus.universes.find(u=>u.id===p.id.slice(0,3));
 const where=p=>href(route(p),p.name);
 const banner=p=>`<div class="eyebrow">${E(uOf(p).name)} &nbsp; / &nbsp; Planet ${p.id.slice(-2)}</div>`;
 const seal=p=>`<img class="pc-portrait${globe.look(p.id).surface===4?' pc-jets':''}" decoding="async" alt="" src="stem/worlds/portraits/${p.id}.webp">`;
 const gate=(course,site)=>{
   if(!site.m)return 'In production';
   if(!course.unlocked(site.id))return 'Locked';
   const page=course.page(site.id);
   if(site.kind==='project'&&defended(page.alternate)&&!defended(page))return '★ Defended in alternate study';
   if(site.kind==='project'&&(page.mastered||page.alternate?.mastered)&&!defended(page))return 'Defense due';
   if(page.phase==='advanced')return 'Resume challenge';
   if(!page.mastered&&page.alternate?.mastered)return '★ Earned in earlier study';
   if(page.mastered)return page.due<=Date.now()?'★ Review due':'★ Earned';
   return page.prediction?'Continue':'Start';
 };
 function create(storage){
   const index=w.CourseProgress.build(),{sites}=index;
   const courses=Array.from(index.worlds.keys(),k=>index.open(k,storage));
   const get=k=>courses.find(x=>x.p.id===k);
   const stars=()=>courses.reduce((n,c)=>n+c.stars(),0);
   const issue=()=>courses.map(c=>c.db.issue()).find(Boolean);
   function tile(c){
     const {p}=c,{color}=globe.look(p.id);
     return `<a class="pc-tile" data-planet="${p.id}" style="--accent:${color}" href="${route(p)}">
       ${seal(p)}<div><small>${E(c.rank())} · ${c.capitals()} of 6 chapters</small>
         <strong>${E(p.name)}</strong><p>${E(p.goal)}</p>${c.db.last()?`<small class="pc-status">★ ${c.stars()} / ${c.locations.length} &nbsp; · &nbsp; ${c.resume()?'Continue':'Revisit'}</small>`:''}</div><b aria-hidden="true">↗</b></a>`;
   }
   const groups=w.STEMSyllabus.universes;
   const future=new Map(groups.flatMap(u=>u.planets).filter(p=>!w.CourseProgress.released(p.id)).map(p=>[p.id,p]));
   const pending=id=>future.get(id?.slice(0,7));
   const badge='<span class="pc-badge"><svg aria-hidden="true" width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M4 8V5a4 4 0 0 1 8 0v3"/><rect x="1.5" y="8" width="13" height="9" rx="2"/><path d="M8 11v3"/></svg>Coming soon</span>';
   function locked(p,compact=false){
     const {portrait,color}=globe.look(p.id);
     return `<article class="pc-soon${compact?' pc-compact':''}" data-locked="${p.id}" aria-disabled="true" style="--accent:${color}">
       ${compact?'':`<div class="pc-eclipse" aria-hidden="true" style="background-image:url('orbit/sky-${portrait==='surveyor'?'applied':portrait}.webp')"><i></i></div>`}
       <div>${badge}<strong>${E(p.name)}</strong><p>${E(p.goal)}</p></div></article>`;
   }
   function unavailable(p){
     return `<section class="pc">${crumbs(atlasLink)}${banner(p)}
       <h1>${E(p.name)}</h1><p class="pc-intro">${E(p.goal)}</p>
       <div class="pc-lock" data-locked="${p.id}" aria-disabled="true">${badge}<p>This planet is locked until its course is released.</p></div>
       <div class="pc-links">${href('#menu','Open the planet list')}${href('#notebook','View saved progress')}</div></section>`;
   }
   const searchPending=(q,id)=>!q&&!id?'':Array.from(future.values()).filter(p=>
     (!id||studio.subjectId(uOf(p))===id)&&q.split(/\s+/).every(t=>[p.name,p.id,uOf(p).name].join(' ').toLowerCase().includes(t))
   ).map(p=>locked(p,true)).join('');
   const tiles=u=>'<div class="pc-tiles">'+u.planets.map(p=>pending(p.id)?locked(p):get(p.id)?tile(get(p.id)):'').join('')+'</div>';
   function shortcut(u){
     if(!u?.planets.length)return '';
     return `<div class="pc-title"><h2>Planets</h2>${href('#menu','Planet list ›')}</div>`+tiles(u);
   }
   const portrait=id=>'stem/worlds/portraits/'+id+'.webp';
   const lesson=id=>{const s=sites.get(id);return {href:studies(s),title:studio.title(s.m),note:s.p.name,art:portrait(s.p.id)}};
   function recent(){
     const latest=courses.filter(c=>c.db.last()&&!c.db.locked()).sort((a,b)=>b.db.lastAt()-a.db.lastAt());
     for(const c of latest){
       const site=c.resume();
       if(site&&c.unlocked(site.id))return lesson(site.id);
     }
     return null;
   }
   const terms=id=>{const c=get(id);return [id,c.p.name,c.p.goal,uOf(c.p).name,...c.locations.flatMap(({m,topic})=>[topic,m?.title,m?.goal])].join(' ').toLowerCase()};
   function progress(c){
     const n=c.capitals(),goal=n<6?'Finish the three lessons and the chapter test in '+c.p.countries[n].name+(n<5?' to become '+w.CourseProgress.ranks[n+1]+'.':'. To become a Master, pass each chapter test again on a later day.'):
       (defended(c.page(c.project))||defended(c.page(c.project)?.alternate))?'You defended your final project. Revisit any experiment to practice.':
       (c.settled()<6?'To become a Master, pass each chapter test again on a later day. '+c.settled()+' of 6 done. ':'')+'Complete the final project and defend it without help to become a Scholar.';
     return `<div class="pc-rank"><div><strong>${E(c.rank())}</strong><span>${c.stars()} / ${c.locations.length} discoveries</span></div>
       <progress value="${c.stars()}" max="${c.locations.length}" aria-label="Planet discoveries"></progress>
       <p>${E(goal)}</p></div>`;
   }
   function cRow(c,k,i){
     const count=c.locations.filter(x=>x.c===k&&(c.page(x.id)?.mastered||c.page(x.id)?.alternate?.mastered)).length;
     const blocked=c.needs(k.cities[0].id).length>0;
     return `<a class="pc-row" data-state="${count===4?'done':blocked?'blocked':'active'}" href="${district(k)}">
       <span class="pc-num">${number(i+1)}</span><span><strong>${E(k.name)}</strong><small>${E(k.level)}</small></span>
       <b>${count===4?'★ 4 / 4':blocked?'Preview':count+' / 4'} &nbsp; ›</b></a>`;
   }
   function world(root,c){
     const {p}=c,look=globe.look(p.id),next=c.resume(),project=sites.get(c.project);
     const bridges=w.CourseBridges.tasks(p,sites);
     const action=!next?'Revisit project':next.kind==='project'&&c.page(next.id).mastered?'Defend project':c.page(next.id).prediction?'Continue':'Start';
     root.innerHTML=`<section class="pc" style="--accent:${look.color}">${crumbs(atlasLink,href('#subject/'+studio.subjectId(uOf(p)),uOf(p).name),href(notes(p),'Notes'))}
      <div class="pc-layout"><section class="pc-overview">
       ${banner(p)}<h1>${E(p.name)}</h1><p class="pc-intro">${E(p.goal)}</p>
       <div class="pc-globe">${seal(p)}<canvas aria-hidden="true"></canvas>
         <button data-turn="-1" aria-label="Rotate left">‹</button><button data-turn="1" aria-label="Rotate right">›</button>
       </div>
       ${next||c.page(project.id)?.mastered||c.page(project.id)?.alternate?.mastered?`<a class="primary" href="${studies(next||project)}">${action} · ${E(studio.title((next||project).m))} →</a>`:''}
       ${progress(c)}${w.CourseBridges.markup(bridges)}
      </section><section class="pc-stops"><div class="pc-title"><h2>Chapters</h2><span>${c.capitals()} of 6 complete</span></div>
       ${p.countries.map((k,i)=>cRow(c,k,i)).join('')}
       <a class="pc-final" href="${studies(project)}"><small>Final project &nbsp; / &nbsp; ${gate(c,project)}</small>
        <strong>${E(project.m?studio.title(project.m):'Final project')} ↗</strong><p>${E(p.capstone)}</p></a>
      </section></div></section>`;
     w.CourseBridges.bind(root,bridges);
     return globe.mount(root,p.id);
   }
   function country(root,c,k){
     const {p}=c,rows=c.locations.filter(x=>x.c===k),missing=c.needs(rows[0].id),previous=sites.get(missing[0]);
     root.innerHTML=`<section class="pc" style="--accent:${globe.look(p.id).color}">${crumbs(atlasLink,where(p),href(notes(p),'Notes'))}
      <div class="eyebrow">${E(p.name)} &nbsp; / &nbsp; Chapter ${+k.id.slice(-2)} &nbsp; / &nbsp; ${E(k.level)}</div>
      <h1>${E(k.name)}</h1><p class="pc-intro">${E(k.criterion)}</p>
      ${previous?`<p class="pc-lock">Preview · Pass the chapter test in ${href(district(previous.c),previous.c.name)} to open these lessons.</p>`:''}
      <div class="pc-cities">${rows.map((s,i)=>`<a href="${studies(s)}" class="pc-stop">
       <small>${i===3?'Chapter test':'Lesson '+(i+1)} &nbsp; / &nbsp; ${gate(c,s)}</small>
       <strong>${E(s.m?studio.title(s.m):s.topic)} &nbsp; ›</strong>
       ${s.m?`<p>${E(w.EditionLesson?.goal?.(s.id)||s.topic)}</p>`:''}
       ${s.m?`<div class="pc-still" aria-hidden="true">${still(s.m)}</div>`:''}</a>`).join('')}</div>
       <p class="pc-intro">Take the three lessons in any order. Earn all three stars to open the chapter test.</p></section>`;
   }
   function still(m){
     const art=w.EditionLesson?.still?.(m.id);
     if(art)return art;
     if(m.id===w.Greenhouse?.opening||w.SprigStations?.id(m))return '<img class="py-still" src="stem/genesis/dome.webp" loading="lazy" alt="">';
     const values=w.FieldRecords.initial(m).values;
     return m.draw({time:7.8,motion:false,mode:'intro',values,data:m.experiment(values)});
   }
   function study(root,c,s,notify){
     const {p}=c;
     const links=crumbs(atlasLink,where(p),s.c?href(district(s.c),s.c.name):'',href(notes(p),'Notes'));
     if(!c.unlocked(s.id)||c.db.locked()){
       const missing=c.needs(s.id).map(k=>sites.get(k));
       const instruction=c.db.locked()?'Your existing notebook is protected. Visit Notes to export a copy.':!s.m?'This lesson is still in production.':
         s.kind==='city'?'Pass the previous chapter test to begin.':s.kind==='project'?'Pass all six chapter tests to open the final project.':'Earn the stars in this chapter’s three lessons to open its test.';
       root.innerHTML=`<section class="pc">${links}${banner(p)}<h1>${E(s.m?studio.title(s.m):s.topic)}</h1>
        <p class="pc-intro">${E(w.EditionLesson?.goal?.(s.id)||(s.kind==='project'?p.capstone:s.m?.goal||s.topic))}</p>
        <p class="pc-lock">${E(instruction)}</p><div class="pc-links">${missing.map(x=>href(district(x.c),x.kind==='city'?x.topic:x.c.name)).join('')}</div>
        ${!c.db.locked()&&c.resume()?`<a class="primary" href="${studies(c.resume())}">Continue · ${E(studio.title(c.resume().m))} →</a>`:''}</section>`;
       return;
     }
     const label=[p.name,s.c?.name,s.kind==='city'?s.topic:s.kind==='capital'?'Chapter test':'Final project'].filter(Boolean).join(' / ');
     const expedition=w.Expeditions?.get(s.id),station=w.SprigStations?.id(s);
     if(expedition||station||s.id===w.Greenhouse?.opening){
       let dispose,earlier=false;
       const render=()=>{
         dispose?.();
         const page=c.page(s.id),newer=(!page.prediction&&!earlier)||page.genesis||page.station||page.lab;
         const choice=!page.prediction&&expedition&&expedition===w.VectorMission;
         const toggle=page.alternate||!newer||choice?'<button type="button" class="py-edition" '+(choice&&newer?'data-earlier':'')+'>'+
           (newer?(choice?'Use the earlier arrow lab':'Resume earlier trace'):expedition?'Open the new workshop':station?'Open Sprig’s greenhouse':'Open The Last Two Beds')+'</button>':'';
         const crumbs=links+toggle;
         dispose=newer?(expedition?w.Expeditions:station?w.StationLesson:w.PythonLesson).mount(root,c,s.m,notify,crumbs):
           studio.mount(root,s.id,c.db,notify,{...c,label:p.name+' / Earlier edition',site:s,mission:s.m,crumbs});
         const switcher=root.querySelector('.py-edition');
         if(switcher)switcher.onclick=()=>{
           if(!c.page(s.id).prediction)earlier=!earlier;
           else if(!c.db.act(s.m,{type:'edition'})){notify(c.db.issue());return}
           render();root.querySelector('h1')?.scrollIntoView({block:'nearest'});
         };
       };
       render();return ()=>dispose?.();
     }
     return studio.mount(root,s.id,c.db,notify,{...c,label,site:s,mission:s.m,crumbs:links});
   }
   function mount(root,where,id,notify){
     const c=get(id?.slice(0,7));
     if(pending(id)){root.innerHTML=unavailable(pending(id));return}
     if(c){
       if(where==='world'&&id===c.p.id)return world(root,c);
       if(where==='dossier'&&id===c.p.id)return studio.backup(root,c.db,notify,c);
       if(where==='district'){
         const k=c.p.countries.find(x=>x.id===id);
         if(k)return country(root,c,k);
       }
       if(where==='study'&&sites.has(id))return study(root,c,sites.get(id),notify);
     }
     root.innerHTML=crumbs(atlasLink)+'<h1>Location unavailable</h1>';
   }
   const row=(s,c)=>`<a class="course" href="${studies(s)}"><span><strong>${E(studio.title(s.m))}</strong><small>${E(places(s,c.p))}</small></span><b>${gate(c,s)}</b></a>`;
   const catalog=courses.flatMap(c=>c.locations.filter(s=>s.m).map(s=>({s,c,subject:studio.subjectId(uOf(c.p)),text:[s.id,studio.title(s.m),s.m.title,w.EditionLesson?.goal?.(s.id)||s.m.goal,places(s,c.p),uOf(c.p).name,s.kind].join(' ').toLowerCase()})));
   const search=(q,id)=>{
     const words=q.split(/\s+/);
     return catalog.filter(x=>(!id||x.subject===id)&&words.every(t=>x.text.includes(t)));
   };
   const rows=results=>results.map(({s,c})=>row(s,c)).join('');
   const review=()=>rows(catalog.filter(({s,c})=>c.page(s.id).prediction));
   const backup=c=>`<a class="course" href="${notes(c.p)}"><span><strong>${E(c.p.name)}</strong><small>${E(c.rank())} · Notes and backup</small></span><b>${c.stars()} ★</b></a>`;
   // Every planet keeps its own backup page. Show the ones in use first.
   const backups=()=>{
     const used=courses.filter(c=>c.db.last()||c.db.locked()),rest=courses.filter(c=>!used.includes(c));
     return (used.length?'<h2>Your planets</h2><div class="catalog">'+used.map(backup).join('')+'</div>':'')+
       '<details class="paper"><summary>Restore notes for another planet</summary><div class="catalog">'+rest.map(backup).join('')+'</div></details>';
   };
   const begun=()=>courses.some(c=>c.db.last()||c.db.locked());
   return {get,stars,issue,begun,recent,lesson,terms,shortcut,mount,search,rows,review,backups,pending,locked,unavailable,searchPending,
     ...w.PlanetFiles.attach(index,courses,storage)};
 }
 w.PlanetCourses={create};
})(window);
