/* No migration is needed to inspect 5.2 progress. Never initialize or rewrite
   a legacy save just to draw the map. STEM lessons own a separate notebook. */
(function(w){
 'use strict';
 const S=w.StatisticsPlanet,R=w.STEMRoutes, L=w.MiraLab, esc=L.esc, defs=w.MiraLessons;
 const roster=w.STEMSyllabus.universes.map(u=>R.subjects.find(s=>s.id===u.legacy)||{id:u.id,name:u.name});
 const subject=id=>roster.find(s=>s.id===id);
 const root=document.querySelector('main'),issue=document.querySelector('#issue');
 let storage;try{storage=w.localStorage}catch{}
 const book=w.MiraNotebook.open(storage),field=w.FieldStudio,notes=w.MiraNotebook.openFields(storage,w.FieldLessons);
 const courses=w.PlanetCourses.create(storage);
 let mount=null,version=0,pages={},manual='',visibleHash='';
 const getLegacy=()=>{
   try{const s=JSON.parse(storage.getItem('vector-guild-save-v2'));if(s?.v===2&&s.realms&&typeof s.realms==='object')return s}catch{}
   return {v:2,realms:{}};
 };
 let legacy=getLegacy();
 const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const solved=r=>Array.isArray(r?.solved)?new Set(r.solved.filter(x=>typeof x==='string')).size:0;
 const legacyXP=()=>Object.values(legacy.realms).reduce((n,r)=>n+count(r?.xp),0);
 const path=d=>'#lesson/'+d.id;
 const row=(href,title,note,badge='›')=>`<a class="course" href="${esc(href)}"><span><strong>${esc(title)}</strong><small>${esc(note)}</small></span><b>${esc(badge)}</b></a>`;
 const heading=(title,strap='Mira’s Cosmos')=>'<div class="eyebrow">'+esc(strap)+'</div><h1>'+esc(title)+'</h1>';
 const back=(href,name)=>'<div class="crumbs"><a href="'+href+'">‹ '+esc(name)+'</a></div>';
 const getTitle=d=>subject(d.subject).name+' / '+d.planet+' · Rank '+d.rank;
 const isEarned=d=>!!pages[d.id]?.discovery;
 // A mounted lesson keeps its original write guard, including during a
 // pour, an edit or a restore. Only the displayed counts follow other tabs.
 // Reopen the affected slot through its normal validator, never a saved
 // score flag. Coalesce runs of keystrokes before replaying evidence.
 const slots=new Map(w.CourseCatalog.map(p=>[w.CourseProgress.key(p.id),{
   planet:p.id,live:courses.get(p.id),open:()=>w.CourseProgress.build([p]).open(p.id,storage),count:c=>c.stars()
 }]));
 slots.set(w.StatProgress.KEY,{name:'statistics',live:S.db,open:()=>w.StatProgress.connect(storage),
   count:db=>Object.values(db.state().pages).filter(p=>p.earned).length});
 slots.set(w.FieldRecords.key,{name:'fields',live:notes,open:()=>w.MiraNotebook.openFields(storage,w.FieldLessons),count:field.stars});
 slots.set(w.MiraNotebook.KEY,{name:'other',live:book,open:()=>w.MiraNotebook.open(storage),async count(db){
   let n=0;
   for(const d of defs.filter(d=>db.ids().includes(d.id)))if(db.page(d.id,await L.model(d)).discovery)n++;
   return n;
 }});
 const changed=new Map();
 // A planet's station reopens with its first star. Atlas, its planets and the
 // Planet list all ask here, so only this needs to know how stars are stored.
 const observatories=new Map([...slots.values()].filter(s=>s.planet||s.name==='statistics').map(s=>[s.planet||w.STEMSyllabus.firstPlanet,s]));
 const starsOn=id=>{const slot=observatories.get(id);return slot?changed.get(slot)?.count??slot.count(slot.live):0};
 const stations=()=>{
   const all=w.STEMSyllabus.universes.flatMap(u=>u.planets).filter(p=>w.CourseProgress.released(p.id));
   return {open:all.filter(p=>starsOn(p.id)).length,of:all.length};
 };
 const stationLine=()=>{const {open,of}=stations();return 'Stations reopened '+open+' of '+of};
 const starBadge=(id,n)=>'★ '+n+' of '+planetSize(id)+'<i class="mv-sr">, station reopened</i>';
 function inMemoryOrConflict(adapter){
   const db=adapter.db||adapter;
   return db.issue()&&!db.locked();
 }
 function observe(slot){
   const prior=changed.get(slot),item={count:prior?.count};
   if(!prior&&inMemoryOrConflict(slot.live))return;
   clearTimeout(prior?.timer);
   changed.set(slot,item);
   item.timer=setTimeout(async()=>{
     if(slot.planet&&courses.unread(slot.planet))try{await w.PlanetFiles.load([slot.planet])}catch{return}
     const next=slot.open();
     if(inMemoryOrConflict(next))return;
     let n;
     try{n=await slot.count(next)}catch{return}
     if(changed.get(slot)!==item)return;
     item.count=n;score();showTotals();
   },100);
 }
 w.addEventListener('storage',event=>{
   if(!storage||event.storageArea!==storage)return;
   if(event.key===null)for(const slot of slots.values())observe(slot);
   else if(slots.has(event.key))observe(slots.get(event.key));
 });
 function reopen(){
   for(const [slot,item] of changed){
     // Never discard an in-memory journal or dismiss a pending conflict.
     if(inMemoryOrConflict(slot.live))continue;
     const next=slot.open();
     if(inMemoryOrConflict(next))continue;
     clearTimeout(item.timer);
     changed.delete(slot);
     // Installed views retain references to these adapters.
     Object.assign(slot.live,next);
   }
 }
 function discoveryTotals(){
   const t={planets:courses.stars(),statistics:S.stars(),fields:field.stars(notes),other:defs.filter(isEarned).length};
   for(const [slot,item] of changed)if(item.count!=null){
     if(slot.planet)t.planets+=item.count-slot.live.stars();
     else t[slot.name]=item.count;
   }
   t.stars=t.planets+t.statistics+t.fields+t.other;
   return t;
 }
 const breakdown=t=>'Planets · '+t.planets+'   /   Statistics · '+t.statistics+'   /   Short lessons · '+t.fields+'   /   Other lessons · '+t.other;
 const starLabel=n=>'discovery star'+(n===1?'':'s');
 function showTotals(){
   if(!['map','notebook','history','menu','world','statistics','country','diagnostic'].includes(document.body.dataset.location))return;
   const t=discoveryTotals();
   const set=(selector,text)=>{
     const el=root.querySelector(selector);
     if(el&&el.textContent!==text)el.textContent=text;
   };
   set('[data-stations]',stationLine());
   set('.mv-totals a[href="#history"]','★ '+t.stars+' '+starLabel(t.stars));
   // Only the empty Journal has an introductory paragraph immediately
   // after this heading. Leave selected records and telescope readings alone.
   if(t.stars&&root.querySelector('.mv-highlight .mv-kicker + h2 + p')){
     set('.mv-highlight .mv-kicker','Suggested investigation');
     set('.mv-highlight h2','Take another reading');
     set('.mv-highlight p','Your stars include discoveries saved in another tab. Open Stars and backup to see where you earned them.');
   }
   set('[data-discoveries]',t.stars+' new '+starLabel(t.stars));
   set('[data-discoveries] + p',breakdown(t));
   set('.course[href="#field-notes"] b',t.fields+' ★');
   const rank=root.querySelector('.rank span');
   if(rank)set('.rank span',rank.textContent.replace(/^★ \d+/,'★ '+t.statistics));
   for(const [slot,{count:n}] of changed){
     if(n==null)continue;
     const id=slot.planet||(slot.name==='statistics'&&w.STEMSyllabus.firstPlanet);
     if(!id)continue;
     set('.course[href="#dossier/'+id+'"] b',n+' ★');
     const planet=root.querySelector('.cu-planet[data-planet="'+id+'"]');
     if(planet){
       const badge=planet.querySelector('small')||document.createElement('small');
       if(n){
         badge.innerHTML=starBadge(id,n);
         if(!badge.isConnected)planet.append(badge);
       }else badge.remove();
       planet.toggleAttribute('data-open',!!n);
     }
     if(visibleHash==='#world/'+id){
       const progress=root.querySelector('.pc-rank progress');
       if(progress){progress.value=n;set('.pc-rank span',n+' / '+progress.max+' discoveries')}
     }
   }
 }
 function score(){
   const {stars}=discoveryTotals();
   const xp=legacyXP(),target=document.querySelector('.score'),stamp=stars+'-'+xp;
   if(target.dataset.total===stamp)return;
   target.dataset.total=stamp;
   target.setAttribute('aria-label','View achievements and progress · '+stars+' '+starLabel(stars)+(xp?' · '+xp+' classic XP':''));
   target.innerHTML='<i>★ '+stars+'</i><span'+(xp?'':' hidden')+' title="Classic campaign XP">'+xp.toLocaleString('en-US')+' XP</span>';
 }
 function notify(msg=''){
   issue.textContent=msg||manual||S.db.issue()||book.issue()||notes.issue()||courses.issue()||'';
   if(issue.textContent)issue.setAttribute('data-visible','');else issue.removeAttribute('data-visible');
   const id=book.current(),d=defs.find(x=>x.id===id);
   if(d&&w[d.modelName])pages[id]=book.page(id,w[d.modelName]);
   score();
 }
 function update(fn){if(!fn)return;root.innerHTML=fn;w.CosmosDepth.replaceWorlds(root)}
 function newRows(items){return items.map(d=>row(path(d),d.title,getTitle(d),isEarned(d)?'★':'›')).join('')}
 const oldRows=items=>items.map(p=>row(p.href,p.title,subject(p.subject)?.name+' / '+p.name,p.solved?'✓':'›')).join('');
 // One short lesson is the front door for a first visit. Reading this never
 // writes a journal, and any earlier record switches the page to Continue.
 const firstLesson='U06-P01-C01-T01';
 let wanted='';
 const arrow='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
 // A finished planet or a protected, unreadable notebook is still a returning
 // learner, even though neither has a lesson to resume.
 const started=()=>!!(S.current()||S.stars()||S.db.locked()||book.current()||book.locked?.()||notes.last()||notes.locked()||courses.begun()||legacyXP()||R.resume(legacy));
 function continuing(){
   const current=defs.find(d=>d.id===book.current()),now=S.resumeId(),old=R.resume(legacy);
   const list=[];
   if(now)list.push({href:'#city/'+now,title:S.title(now),note:'Statistics',art:'orbit/math.webp'});
   else if(current&&!isEarned(current))list.push({href:path(current),title:current.title,note:getTitle(current),art:'mira.jpg'});
   else if(old)list.push({href:old.href,title:old.title,note:old.name,art:'mira.jpg'});
   const recent=courses.recent();
   if(recent)list.push(recent);
   const short=notes.last();
   if(short&&field.active().includes(short)&&notes.page(short).phase!=='done')list.push({href:'#field/'+short.id,title:field.title(short),note:'Short lesson',art:'mira.jpg'});
   if(!list.length)list.push({...courses.lesson(firstLesson),fresh:true});
   return list.slice(0,2);
 }
 // Every notebook this page answers for. A protected one is not empty either.
 const recorded=()=>!!(book.ids().length||book.locked()||Object.keys(S.db.state().pages).length||S.db.locked()||
   courses.begun()||notes.last()||notes.locked()||projectNotes()||w.EchoNotebook?.open(storage).snapshot().trials.length);
 const projectNotes=()=>{const {db}=w.PathProjects.open(storage);return !!db.last()||db.locked()};
 const integrated=new URLSearchParams(location.search).get('miraUI')!=='0';
 const ui=integrated?w.MiraViews?.install({root,storage,book,notes,courses,S,field,defs,started,continuing,firstLesson,records:()=>pages,recorded,stationLine}):null;
 const planetSize=id=>id===w.STEMSyllabus.firstPlanet?w.StatisticsAtlas.cities.length+w.StatisticsAtlas.countries.length:courses.get(id)?.locations.length;
 function planetLink(p){
   const stats=p.id===w.STEMSyllabus.firstPlanet;
   const stars=starsOn(p.id);
   return `<a class="cu-planet" data-planet="${p.id}"${stars?' data-open':''} href="${stats?'#statistics':'#world/'+p.id}"><img alt="" loading="lazy" decoding="async" width="84" height="84" src="${stats?'orbit/math.webp':'stem/worlds/portraits/'+p.id+'.webp'}"><span>${esc(p.name)}</span>${stars?`<small>${starBadge(p.id,stars)}</small>`:''}</a>`;
 }
 function menu(){
   const groups=w.STEMSyllabus.universes,playable=groups.filter(u=>u.planets.some(p=>!courses.pending(p.id)));
   const later=groups.filter(u=>!playable.includes(u)),fresh=!started();
   const open=playable.flatMap(u=>u.planets).filter(p=>!courses.pending(p.id));
   const first=courses.lesson(firstLesson);
   const intro=fresh?`<section class="cu-hero"><div><h1>Learn by running the experiment</h1>
       <p>Pick a planet, make a guess, then test it. Your first lesson is in a greenhouse, where you share one tank of water equally between the beds.</p>
       <a class="primary next" href="${first.href}">Start with <strong>${esc(first.title)}</strong></a>
       <ol class="cu-steps"><li>Watch</li><li>Experiment</li><li>Apply</li></ol></div>
       <img src="${first.art}" alt="" width="512" height="512"></section>`:
     '<h1>Planet list</h1>'+continuing().map((x,i)=>`<a class="cu-continue${i?'':' next'}" href="${esc(x.href)}"><img src="${x.art}" alt="" width="72" height="72"><span><small>${x.fresh?'Try this next':i?'Also in progress':'Continue'} · ${esc(x.note)}</small><strong>${esc(x.title)}</strong></span>${arrow}</a>`).join('');
   update(`<div class="cu">${intro}
     <div class="cu-bar">${fresh?'<h2>Choose a planet</h2>':'<h2>All planets</h2>'}<form class="cu-find" role="search"><input type="search" name="q" autocomplete="off" maxlength="100" aria-label="Find a planet or lesson" placeholder="Find a planet or lesson"><button>Search lessons</button></form></div>
     <p id="cu-count" role="status"></p>
     ${playable.map((u,i)=>`<section class="cu-universe" data-universe="${u.id}"><div><h3><a class="world" href="#subject/${field.subjectId(u)}">${esc(u.name)}</a></h3><small>${u.planets.length} planets</small></div><div class="cu-planets">${u.planets.filter(p=>!courses.pending(p.id)).map(planetLink).join('')}</div></section>`).join('')}
     ${later.length?`<section class="cu-later"><h2>Still being charted</h2><p>${later.reduce((n,u)=>n+u.planets.length,0)} more planets are on the way in these universes.</p>
       <p class="cu-names">${later.map(u=>`<a class="world" href="#subject/${field.subjectId(u)}">${esc(u.name)}</a>`).join('')}</p></section>`:''}
     <section class="cu-more"><h2>More ways to learn</h2><ul>
       <li><a href="#field">Short lessons</a><span>Single investigations from across the subjects.</span></li>
       <li><a href="#curriculum">Learning paths</a><span>Routes that link planets toward one project.</span></li>
       <li><a href="#statistics-films">Statistics films</a><span>A short film for each Statistics lesson.</span></li>
       <li><button type="button" id="cinema">Classic films</button><span>Mira’s original film collection.</span></li>
       <li><button type="button" id="mc-intro">Replay the introduction</button><span>Return to the bridge with Mira.</span></li></ul></section></div>`);
   const form=root.querySelector('.cu-find'),input=form.querySelector('input'),status=root.querySelector('#cu-count');
   const text=new Map(open.map(p=>[p.id,p.id===w.STEMSyllabus.firstPlanet?
     ['mathematics',p.name,p.goal,...w.StatisticsAtlas.cities.map(x=>x.topic+' '+x.name)].join(' ').toLowerCase():courses.terms(p.id)]));
   input.oninput=()=>{
     const words=input.value.toLowerCase().trim().split(/\s+/);
     let shown=0;
     for(const a of root.querySelectorAll('.cu-planet')){a.hidden=!words.every(t=>text.get(a.dataset.planet).includes(t));if(!a.hidden)shown++}
     for(const s of root.querySelectorAll('.cu-universe'))s.hidden=!s.querySelector('.cu-planet:not([hidden])');
     status.textContent=!words[0]?'':shown?shown+(shown===1?' planet matches':' planets match'):'No planet matches. Search every lesson instead.';
   };
   // Back returns to the planet that was opened, not to the top of the page.
   rememberResults('menu',root.querySelector('.cu'),input);
   form.onsubmit=e=>{e.preventDefault();wanted=input.value.trim();location.hash='list'};
   root.querySelector('#cinema').onclick=()=>w.MCObservatory.open();
   root.querySelector('#mc-intro').onclick=w.MCArrival.play;
 }
 function curriculum(){
   const projects=w.PathProjects.open(storage);
   const catalog=w.STEMSyllabus,places=new Map(catalog.universes.flatMap(u=>u.planets.map(p=>[p.id,p])));
   const stop=id=>{
     const p=places.get(id),name=esc(p.name);
     return '<li>'+(courses.pending(id)?name+' <small>Coming soon</small>':`<a href="${id===catalog.firstPlanet?'#statistics':'#world/'+id}">${name}</a>`)+'</li>';
   };
   update(back('#menu','Planet list')+'<h1>Learning paths</h1><p>Each path links planets from different universes toward one project. They are optional, and you can join at any planet. A fresh report and a successful defense earn a project seal. Your course stars stay separate.</p><a class="px-summary" href="#project-notes">✦ '+projects.total()+' of '+projects.lessons.length+' defended · Project notes →</a><div class="syllabus">'+
     catalog.pathways.map(t=>`<section><h2>${esc(t.name)}</h2><p>${esc(t.project)}</p><ol>${t.steps.map(stop).join('')}</ol>${projects.link(t)}</section>`).join('')+'</div>');
 }
 function universe(s){
   const u=w.STEMSyllabus.universes.find(v=>field.subjectId(v)===s.id);
   const journeys=defs.filter(d=>d.subject===s.id);
   const old=R.planets(s.id);
   const topics=old.map(p=>{
     const progress=solved(legacy.realms[p.realm]);
     return row('#planet/'+p.realm,p.realm==='stats'?'Statistics · 5.2 practice':p.name,p.lessons.length+' topics'+(progress?' · '+progress+' missions solved':''));}).join('');
   const groups=[...new Set(journeys.map(d=>d.planet))];
   update(`<section class="mc-star-system">
     <header class="mc-system-title"><div><div class="eyebrow">${u.planets.length} planets</div><h1>${esc(u.name)}</h1></div>
       <a href="#map">‹ All universes</a></header>
     <div class="mc-chart"></div></section>
     <section class="wrap mc-directory" aria-label="Course directory"><p>${esc(u.story)}</p>
     ${groups.map(planet=>'<h2>'+esc(planet)+'</h2><div class="catalog featured">'+newRows(journeys.filter(d=>d.planet===planet))+'</div>').join('')}
     ${s.id==='mathematics'?'<div class="catalog featured">'+row('#statistics','Statistics','15 chapters')+'</div>':''}
     ${courses.shortcut(u)}
     ${field.routes(u,notes)}
     ${topics?'<h2>Classic lessons</h2><div class="catalog">'+topics+'</div>':''}</section>`);
   return w.STEMNavigation.system(root.querySelector('.mc-chart'),u,courses,S,id=>starsOn(id)>0);
 }
 function planet(p){
   update(back('#subject/'+p.subject,subject(p.subject).name)+heading(p.name,'Planet')+'<div class="catalog">'+
     p.lessons.map((l,i)=>row(l.href,l.title,'Mission '+(i+1),legacy.realms[p.realm]?.solved?.includes?.(l.mission)?'✓':'›')).join('')+'</div>');
 }
 // Keep search state on the originating history entry. Never put it in the
 // URL or a notebook, and leave a new Search visit at its default filters.
 function rememberResults(where,pane,input,filters,restore){
   pane.addEventListener('click',e=>{
     const a=e.target.closest('a[href]');
     if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
     const miraSearch={where,query:input.value,href:a.getAttribute('href'),...filters?.()};
     try{w.history.replaceState({...w.history.state,miraSearch},'')}catch{}
   });
   const saved=w.history.state?.miraSearch;
   if(saved?.where!==where||typeof saved.query!=='string')return;
   input.value=saved.query;
   if(restore)restore(saved);else input.dispatchEvent(new Event('input'));
   requestAnimationFrame(()=>{
     if(!pane.isConnected)return;
     const result=[...pane.querySelectorAll('a')].find(a=>a.getAttribute('href')===saved.href);
     (result||input).focus();
   });
 }
 function list(){
   update(back('#menu','Planet list')+'<h1>Find a lesson</h1>'+`<div class="search">
     <input aria-label="Search lessons and planets" type="search" placeholder="Try solutions, gravity or chemistry" maxlength="100" autocomplete="off">
     <select aria-label="Subject"><option value="">All subjects</option>${roster.map(s=>'<option value="'+s.id+'">'+esc(s.name)+'</option>').join('')}</select></div>
     <p role="status" id="count"></p><div id="pending-matches" class="catalog"></div><div class="catalog" id="matches"></div><button class="more">More results</button>`);
   let limit=32;const input=root.querySelector('input'),sel=root.querySelector('select'),more=root.querySelector('.more');
   function search(){
     const q=input.value.trim().toLowerCase(),id=sel.value;
     const added=defs.filter(d=>(!id||d.subject===id)&&q.split(/\s+/).every(t=>(d.title+' '+getTitle(d)+' '+d.id+' '+d.takeaway).toLowerCase().includes(t)));
     const stat=(!id||id==='mathematics')?w.StatisticsAtlas.cities.filter(x=>w.StatLessons.catalog[x.id]&&q.split(/\s+/).every(t=>('mathematics statistics '+x.id+' '+x.catalogId+' '+x.topic+' '+x.name+' '+x.building).toLowerCase().includes(t))):[];
     const fieldMatches=field.active().filter(m=>(!id||field.subjectId(field.universe(m))===id)&&q.split(/\s+/).every(t=>[m.subject,field.locations(m),m.id,m.city,m.title,field.title(m),m.goal].join(' ').toLowerCase().includes(t)));
     const hits=courses.search(q,id),old=R.search(q,id||undefined),n=old.length+added.length+stat.length+fieldMatches.length+hits.length;
     const upcoming=root.querySelector('#pending-matches');
     upcoming.innerHTML=courses.searchPending(q,id);
     upcoming.hidden=!upcoming.childElementCount;
     root.querySelector('#count').textContent=n?n.toLocaleString('en-US')+' lesson'+(n===1?'':'s'):upcoming.hidden?'No active lessons match. Try another topic.':'These planet courses are coming soon.';
     const pane=root.querySelector('#matches');
     pane.innerHTML=newRows(added)+field.rows(notes,m=>fieldMatches.includes(m));
     // The three collections share one page budget. Keep earlier results,
     // their DOM identity and the search calculation until the filters change.
     const end=stat.length+hits.length+old.length;
     function addPage(start){
       const windowFrom=(rows,offset)=>rows.slice(Math.max(0,start-offset),Math.max(0,limit-offset));
       const cities=windowFrom(stat,0).map(x=>row('#city/'+x.id,x.topic,'Statistics / '+x.name,S.tag(S.db.state(),x.id))).join('');
       pane.insertAdjacentHTML('beforeend',cities+courses.rows(windowFrom(hits,stat.length))+oldRows(windowFrom(old,stat.length+hits.length)));
       more.hidden=end<=limit;
     }
     more.onclick=()=>{if(limit<end){const from=limit;limit+=32;addPage(from)}};
     addPage(0);
   }
   if(wanted)input.value=wanted;wanted='';input.oninput=sel.onchange=()=>{limit=32;search()};search();
   rememberResults('list',root.querySelector('#matches'),input,()=>({limit,subject:sel.value}),saved=>{
     sel.value=subject(saved.subject)?.id||'';
     if(Number.isSafeInteger(saved.limit)&&saved.limit>=32)limit=saved.limit;
     search();
   });
 }
 const tabs=here=>'<nav class="cu-tabs" aria-label="Progress">'+[['notebook','Notebook'],['review','Review'],['history','Stars and backup']].map(([id,name])=>
   '<a href="#'+id+'"'+(id===here?' aria-current="page"':'')+'>'+name+'</a>').join('')+'</nav>';
 function review(){
   const pending=defs.filter(d=>pages[d.id]), rows=R.review(legacy);
   const cross=ui?ui.reviewList():S.review()+field.rows(notes,m=>notes.page(m).prediction)+courses.review();
   update(tabs('review')+'<h1>Review</h1>'+(pending.length||rows.length||cross?
     '<p>Earliest reviews come first. Practice never costs a star.</p><div class="catalog">'+cross+newRows(pending)+oldRows(rows)+'</div>':
     '<p>Complete a mission or make a prediction to start a review.</p>'+newRows([defs[0]])));
 }
 function history(){
   const t=discoveryTotals();
   const totals=Object.values(legacy.realms).reduce((n,r)=>n+solved(r),0),meta=legacy.meta||{};
   const archived=Object.entries(legacy.realms).filter(([id])=>R.retired(id));
   const ach=Array.isArray(meta.ach)?meta.ach.filter(v=>typeof v==='string'):[];
   update(tabs('history')+'<h1>Your progress</h1>'+`<p>Discoveries earn stars. The classic campaign keeps its own XP, stars and collection on this device.</p>
     <section class="paper"><h2>Discovery stars</h2>
     <p data-discoveries>${t.stars} new ${starLabel(t.stars)}</p>
     <p>${breakdown(t)}</p>
     <a class="option" href="#notebook">Open notebook</a></section>
     <section class="paper" id="discovery-backup"></section>
     <section class="paper"><h2>Classic campaign</h2><p>${legacyXP().toLocaleString('en-US')} XP · ${totals} mission${totals===1?'':'s'} solved</p>
     <p>${count(meta.dust??meta.stardust)} Stardust · ${ach.length} achievements · ${Object.keys(meta.owned||{}).length} figures</p>
     ${ach.length?'<details><summary>Earned achievements</summary><p>'+ach.map(esc).join(' · ')+'</p></details>':''}
     </section>
     <section class="paper"><h2>Archived progress</h2><p>Voyager and the first-person expedition are retired. Their saved records are preserved.</p>
     ${archived.map(([id,r])=>'<p>'+esc(id==='kitchen'?'Kitchen Math':id)+' · '+solved(r)+' solved · '+count(r?.xp)+' XP</p>').join('')}</section><section class="paper" id="legacy-backup"></section>`);
   w.STEMBackup?.mount(root.querySelector('#legacy-backup'),route);
   w.DiscoveryBackup.mount(root.querySelector('#discovery-backup'),storage);
 }
 function download(){
   const text=book.export(),name='miras-cosmos-notebook.json';
   if(w.AndroidSave?.exportFile){const bytes=new TextEncoder().encode(text);let b='';for(const n of bytes)b+=String.fromCharCode(n);w.AndroidSave.exportFile(name,btoa(b));return}
   const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 function notebook(){
   const view=defs.filter(d=>pages[d.id]).map(d=>{
     const s=pages[d.id],e=s.experiment;
     const note=s.step==='watch'?'No prediction recorded':d.predictions.find(x=>x[0]===e.prediction)?.[1]||e.prediction;
     const p=s.step==='watch'?null:d.plan(s,w[d.modelName],{esc,table:(heads,rows)=>'<ul>'+rows.map(row=>'<li>'+row.map(esc).join(' · ')+'</li>').join('')+'</ul>'});
     const grading=s.evidence.map(item=>'<li>'+esc(item.answer.caseId)+' · '+(item.correct?'Correct':'Retry')+' · '+(item.assisted?'With help':'Independent attempt')+'</li>').join('');
     return `<section class="paper"><div class="eyebrow">${esc(getTitle(d))}</div><h2>${s.discovery?'★ ':''}${esc(d.title)}</h2>
       <p>Prediction · ${esc(note)} &nbsp; / &nbsp; ${esc(L.steps[s.step])}</p>
       ${s.discovery?'<p>'+esc(d.takeaway)+'</p>':''}
       <details><summary>Observations and help used</summary>${p?.table||''}
       ${d.id==='chemistry.solutions.dilution'&&s.solved.includes('explain')?'<p>12 units in 100 mL → 12 in 200 mL → 6 in 100 mL. The final two concentrations match.</p>':''}
       <p>${s.assistance.length?'Hints or retries on '+s.assistance.map(esc).join(', '):'No hints or retries'}</p><ul>${grading}</ul></details>
       <a class="option" href="${path(d)}">${s.discovery?'Review discovery':'Continue learning'}</a></section>`;
   }).join('');
   update(tabs('notebook')+'<h1>Notebook</h1>'+S.notebook()+courses.backups()+row('#project-notes','Project notes','Learning path reports, defenses and backups')+row('#field-notes','Short lesson notes','Predictions, observations, discoveries and backup',field.stars(notes)+' ★')+(view||(recorded()?'':'<p>Your first prediction will start a notebook page.</p>'+newRows([defs[0]])))+
     '<section class="paper"><h2>Keep a copy</h2><p>This file holds the experiment notebook only. Your original game save stays separate.</p><div class="tools"><button id="export">Export notebook</button><button id="restore">Restore notebook</button><input hidden type="file" accept=".json,application/json" id="upload"></div><p id="importResult" role="status"></p></section>');
   root.querySelector('#export').onclick=download;
   const statFile=root.querySelector('#stat-file');
   function report(input,message){
     const feedback=root.querySelector('#importResult');
     input.parentElement.after(feedback);
     feedback.textContent=message;
     notify();
     feedback.scrollIntoView({block:'center'});
   }
   root.querySelector('[data-s=export-stat]').onclick=()=>{
     const data=S.db.export(),name='statistics-atlas.json';
     if(w.AndroidSave?.exportFile){let bytes='';for(const x of new TextEncoder().encode(data))bytes+=String.fromCharCode(x);w.AndroidSave.exportFile(name,btoa(bytes));return}
     const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   };
   root.querySelector('[data-s=import-stat]').onclick=()=>statFile.click();
   let reading=0;
   statFile.onchange=async()=>{
     const attempt=++reading,here=location.hash,key=version;
     const f=statFile.files[0];if(!f)return;
     statFile.value=''; // The same file must be selectable again after Cancel or an error.
     const feedback=root.querySelector('#importResult');
     const active=()=>attempt===reading&&key===version&&statFile.isConnected&&location.hash===here;
     const invalid='Incompatible Statistics notebook. Existing records are unchanged.';
     feedback.textContent='';
     try{
       if(f.size>3500000)throw Error();
       if(!confirm('Restore the Statistics notebook? This replaces only the Statistics records. Newer work may be lost. Previously seen answers will need a fresh case for independent credit.'))return;
       const data=await f.text();
       if(!active())return;
       if(!S.db.restore(data)){report(statFile,S.db.issue()||invalid);return}
     }catch{if(active())report(statFile,invalid);return}
     const message=S.db.issue()||'Statistics restored.';
     await route();
     const restored=root.querySelector('#stat-file');
     if(restored&&key+1===version)report(restored,message);
   };
   const upload=root.querySelector('#upload');root.querySelector('#restore').onclick=()=>upload.click();
   upload.onchange=async()=>{
     const file=upload.files[0];if(!file)return;
     const feedback=root.querySelector('#importResult');
     upload.parentElement.after(feedback);
     try{
       if(file.size>2000000)throw Error();
       const raw=await file.text(),map={};
       for(const d of defs)map[d.id]=await L.model(d);
       if(!upload.isConnected||!confirm('Replace this experiment notebook with the selected copy? Earlier campaign scores stay unchanged.'))return;
       if(!book.restore(raw,map)){report(upload,book.issue()||'Cannot restore this notebook. Your current copy is unchanged.');return}
       const message=book.issue()||'Notebook restored.';
       await route();
       const next=root.querySelector('#upload');
       if(next)report(next,message);
     }catch{feedback.textContent='Cannot restore this notebook. Your current copy is unchanged.'}
     finally{upload.value=''}
   };
 }
 function close(){
   w.MiraEngine?.leave();ui?.leave();mount?.();mount=null;w.MCObservatory.close();manual='';
 }
 // Fetch the lessons this page needs. The page being left stays usable for the
 // moment that usually takes. False means that another page has been asked for,
 // or that a file did not arrive and the learner can try again.
 async function ready(ids,key){
   const instead=markup=>{close();visibleHash=location.hash;document.body.dataset.location='opening';root.innerHTML=markup};
   const slow=setTimeout(()=>{if(key===version)instead('<p role="status">Opening the lessons…</p>')},400);
   try{await courses.bring(ids);return key===version}
   catch{
     if(key!==version)return false;
     instead('<h1>Not loaded yet</h1><p role="alert">Some lesson files could not load. Your saved progress is unchanged.</p><button type="button" class="primary">Try again</button>');
     const retry=root.querySelector('button');
     retry.onclick=()=>route();retry.focus();
     return false;
   }finally{clearTimeout(slow)}
 }
 async function route(event){
   if(location.hash==='#content'&&visibleHash&&root.firstElementChild){
     const previous=event?.oldURL?new URL(event.oldURL).hash:'';
     if(previous&&previous.split('/').slice(0,2).join('/')===visibleHash.split('/').slice(0,2).join('/'))visibleHash=previous;
     // An in-page skip must not dispose the mounted experiment or its film.
     try{w.history.replaceState(w.history.state,'',visibleHash)}catch{}
     root.focus();return;
   }
   w.MCNarration?.stop();
   const key=++version;
   // The old course directory is now part of the Curriculum page.
   if(location.hash==='#worlds')try{w.history.replaceState(w.history.state,'','#menu')}catch{}
   const missing=courses.waiting(location.hash);
   if(missing.length&&!await ready(missing,key))return;
   close();
   reopen();
   // A bookmarked skip link needs a real first screen. Normal skip clicks
   // below keep the active lesson mounted. Also guard direct learn.html URLs.
   const target=R.guard(location)==='learn.html#history'?'learn.html#history':location.hash==='#content'?'#map':null;
   if(target)try{w.history.replaceState(w.history.state,'',target)}catch{}
   const [where='map',id]=((target||location.hash).split('#')[1]||'map').split('/');
   visibleHash=location.hash||'#map';
   if(where==='map'||where==='subject')w.CosmosDepth.destroy();
   else w.CosmosDepth.setRoute(where==='menu'?'map':where,id);
   // A subject brings its own playlist, as its galaxy does on the older map.
   if(where==='map')w.VGRadio?.arrive(null);
   else if(where==='subject')w.VGRadio?.arrive(({mathematics:'math',physics:'science',chemistry:'science',biology:'science',botany:'science',astronomy:'science','earth-science':'science',programming:'proof',ai:'proof',engineering:'math','data-science':'chance'})[id]||'quantum');
   document.body.dataset.location=where;
   document.body.toggleAttribute('data-observatory',where==='city'&&id==='frequency'&&w.StatProgress.open(S.db.state(),id));
   legacy=getLegacy();
   const next={};
   for(const d of defs.filter(d=>book.ids().includes(d.id))){
     try{next[d.id]=book.page(d.id,await L.model(d))}catch{manual='One saved lesson is unavailable. Its evidence is still here.'}
   }
   if(key!==version)return;
   pages=next;
   for(const a of document.querySelectorAll('.mast nav a')){
     const tab=['notebook','review','history','field-notes','project-notes','dossier'].includes(where)?'notebook':
       ['menu','list','curriculum','project','statistics-films','field','field-planet','field-country','world','district','study','statistics','country','city','diagnostic','test','bridges'].includes(where)?'menu':'map';
     const current=a.hash==='#'+tab;
     if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
   }
   const d=defs.find(d=>d.id===id), p=R.planets().find(p=>p.realm===id);
   const absent=['city','test'].includes(where)&&!w.StatProgress.country(id)||
     ['country','diagnostic'].includes(where)&&!w.StatisticsAtlas.country(id);
   const blocked=courses.pending(where==='field'&&Object.hasOwn(w.FieldLessons,id)?w.FieldLessons[id].city:id);
   if(blocked)update(courses.unavailable(blocked));
   else if(absent)update(back('#statistics','Statistics')+heading('Location unavailable')+'<p>Find a chapter or lesson on the Statistics map.</p>');
   else if(['statistics','country','city','diagnostic','test','bridges'].includes(where)){
     mount=S.mount(root,where,id,notify);
     if(where==='statistics')rememberResults(where,root.querySelector('#locations'),root.querySelector('.directory input'));
   }
   else if(where==='subject'&&subject(id))mount=universe(subject(id));
   else if(where==='menu')menu();
   else if(['world','district','study','dossier'].includes(where))mount=courses.mount(root,where,id,notify);
   else if(where==='field-planet'||where==='field-country')update(field.atlas(where,id,notes)||back('#field','Short lessons')+heading('Location unavailable'));
   else if(where==='field')mount=field.mount(root,id,notes,notify);
   else if(where==='field-notes')field.backup(root,notes,notify);
   else if(where==='curriculum')curriculum();
   else if(where==='project')mount=w.PathProjects.open(storage).mount(root,id,notify);
   else if(where==='project-notes'){
     const paths=w.PathProjects.open(storage);field.backup(root,paths.db,notify,paths);
   }
   else if(where==='statistics-films')mount=w.StatisticsCinema.mount(root,id);
   else if(where==='planet'&&p)planet(p);
   else if(where==='list')list();
   else if(where==='review')review();
   else if(where==='notebook')notebook();
   else if(where==='echo'&&w.MiraEcho)mount=w.MiraEcho.mount(root,storage);
   else if(where==='history')history();
   else if(where==='lesson'&&d){root.textContent='Opening experiment…';mount=L.mount(root,d,book,notify)}
   else {document.body.dataset.location='map';mount=w.STEMNavigation.map(root,ui?.resume()||(started()?null:courses.lesson(firstLesson)),ui?.strip())}
   document.title=(where==='lesson'&&d?d.title:root.querySelector('h1')?.textContent||'Explore')+' · Mira’s Cosmos';
   notify();root.focus({preventScroll:true});w.scrollTo(0,0);
   ui?.enter(document.body.dataset.location,id);
   if(changed.size)showTotals();
   if(ui)w.MiraEngine?.enter(root,document.body.dataset.location);
 }
 document.querySelector('.skip').onclick=e=>{e.preventDefault();root.focus()};
 w.addEventListener('hashchange',route);w.addEventListener('pagehide',()=>{w.MiraEngine?.leave();ui?.leave();mount?.();mount=null;w.MCObservatory.close()});
 w.addEventListener('pageshow',e=>{if(e.persisted){location.reload()}});
 route().then(w.MCArrival.enter);
 // The first ★ → ↗ ◎ on a page sends the browser through the system fonts, which
 // holds up a whole tab change. Look them up once while the map is idle.
 w.requestIdleCallback?.(()=>{
   const line=document.createElement('p');
   line.setAttribute('aria-hidden','true');line.textContent='★ → ↗ ◎ ▶';
   line.style.cssText='position:fixed;left:0;top:0;visibility:hidden;font:700 16px var(--heading)';
   document.body.append(line);line.getBoundingClientRect();line.remove();
 },{timeout:4000});
})(window);
