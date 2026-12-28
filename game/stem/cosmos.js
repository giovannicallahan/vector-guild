/* No migration is needed to inspect 5.2 progress. Never initialize or rewrite
   a legacy save just to draw the map. STEM lessons own a separate notebook. */
(function startCosmos(w,attempted){
 'use strict';
 // Never start a session with an unavailable or substitute journal. Retry
 // each missing local adapter once before mounting or registering listeners.
 const dropped=[...document.querySelectorAll('body>script[data-startup-miss]')];
 const missing=dropped.map(tag=>tag.getAttribute('src'));
 if(typeof w.MiraNotebook?.open!=='function'||typeof w.MiraNotebook?.openFields!=='function')missing.push('stem/notebook.js');
 if(!w.StatisticsPlanet?.db)missing.push('stem/statistics/ui.js');
 if(missing.length){
   const main=document.querySelector('main');
   if(!attempted){
     main.textContent='Reopening the notebook…';
     const files=new Set(missing);
     let pending=files.size;
     for(const src of files){
       const again=document.createElement('script');
       again.async=false;again.src=src;
       again.onload=again.onerror=event=>{
         again.onload=again.onerror=null;
         if(event.type==='load')for(const tag of dropped){
           if(tag.getAttribute('src')===src)delete tag.dataset.startupMiss;
         }
         if(--pending===0)startCosmos(w,true);
       };
       document.head.appendChild(again);
     }
   }else{
     const message=document.createElement('p'),retry=document.createElement('button');
     message.setAttribute('role','alert');
     message.textContent='Some lesson files could not load. Your saved progress is unchanged.';
     retry.type='button';retry.className='primary';retry.textContent='Try again';
     retry.onclick=()=>w.location.reload();
     main.replaceChildren(message,retry);
   }
   return;
 }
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
 function score(){
   const stars=defs.filter(isEarned).length+S.stars()+field.stars(notes)+courses.stars();
   const xp=legacyXP(),target=document.querySelector('.score'),stamp=stars+'-'+xp;
   if(target.dataset.total===stamp)return;
   target.dataset.total=stamp;
   target.setAttribute('aria-label','View achievements and progress · '+stars+' discovery stars'+(xp?' · '+xp+' classic XP':''));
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
 const firstLesson='U01-P02-C01-T01';
 let wanted='';
 const arrow='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
 // A finished planet or a protected, unreadable notebook is still a returning
 // learner, even though neither has a lesson to resume.
 const started=()=>!!(S.current()||S.stars()||S.db.locked()||book.current()||book.locked?.()||notes.last()||notes.locked()||courses.begun()||legacyXP()||R.resume(legacy));
 function continuing(){
   const current=defs.find(d=>d.id===book.current()),now=S.current(),old=R.resume(legacy);
   const list=[];
   if(now)list.push({href:'#city/'+now,title:S.title(now),note:'Statistics',art:'orbit/surveyor.webp'});
   else if(current&&!isEarned(current))list.push({href:path(current),title:current.title,note:getTitle(current),art:'mira.jpg'});
   else if(old)list.push({href:old.href,title:old.title,note:old.name,art:'mira.jpg'});
   const recent=courses.recent();
   if(recent)list.push(recent);
   const short=notes.last();
   if(short&&field.active().includes(short)&&notes.page(short).phase!=='done')list.push({href:'#field/'+short.id,title:field.title(short),note:'Short lesson',art:'mira.jpg'});
   if(!list.length)list.push({...courses.lesson(firstLesson),fresh:true});
   return list.slice(0,2);
 }
 function planetLink(p){
   const {portrait}=w.CourseGlobe.look(p.id),course=courses.get(p.id),stats=p.id===w.STEMSyllabus.firstPlanet;
   const total=stats?w.StatisticsAtlas.cities.length+w.StatisticsAtlas.countries.length:course?.locations.length;
   const stars=stats?S.stars():course?.stars();
   return `<a class="cu-planet" data-planet="${p.id}" href="${stats?'#statistics':'#world/'+p.id}"><img alt="" loading="lazy" decoding="async" width="84" height="84" src="${stats?'orbit/'+portrait+'.webp':'stem/worlds/portraits/'+p.id+'.webp'}"><span>${esc(p.name)}</span>${stars?`<small>★ ${stars} of ${total}</small>`:''}</a>`;
 }
 function menu(){
   const groups=w.STEMSyllabus.universes,playable=groups.filter(u=>u.planets.some(p=>!courses.pending(p.id)));
   const later=groups.filter(u=>!playable.includes(u)),fresh=!started();
   const open=playable.flatMap(u=>u.planets).filter(p=>!courses.pending(p.id));
   const first=courses.lesson(firstLesson);
   const intro=fresh?`<section class="cu-hero"><div><h1>Learn by running the experiment</h1>
       <p>Pick a planet, make a guess, then test it. Your first lesson is one short experiment about what zero really means.</p>
       <a class="primary next" href="${first.href}">Start with <strong>${esc(first.title)}</strong></a>
       <ol class="cu-steps"><li>Watch</li><li>Experiment</li><li>Apply</li></ol></div>
       <img src="${first.art}" alt="" width="512" height="512"></section>`:
     '<h1>Curriculum</h1>'+continuing().map((x,i)=>`<a class="cu-continue${i?'':' next'}" href="${esc(x.href)}"><img src="${x.art}" alt="" width="72" height="72"><span><small>${x.fresh?'Try this next':i?'Also in progress':'Continue'} · ${esc(x.note)}</small><strong>${esc(x.title)}</strong></span>${arrow}</a>`).join('');
   update(`<div class="cu">${intro}
     <div class="cu-bar">${fresh?'<h2>Choose a planet</h2>':'<h2>All planets</h2>'}<form class="cu-find" role="search"><input type="search" name="q" autocomplete="off" maxlength="100" aria-label="Find a planet or lesson" placeholder="Find a planet or lesson"><button>Search lessons</button></form></div>
     <p id="cu-count" role="status"></p>
     ${playable.map((u,i)=>`<section class="cu-universe" data-universe="${u.id}"><div><h3><a class="world" href="#subject/${field.subjectId(u)}">${esc(u.name)}</a></h3><small>${u.planets.length} planets</small></div><div class="cu-planets">${u.planets.map(planetLink).join('')}</div></section>`).join('')}
     <section class="cu-later"><h2>Still being charted</h2><p>${later.reduce((n,u)=>n+u.planets.length,0)} more planets are on the way in these universes.</p>
       <p class="cu-names">${later.map(u=>`<a class="world" href="#subject/${field.subjectId(u)}">${esc(u.name)}</a>`).join('')}</p></section>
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
     status.textContent=!words[0]?'':shown?shown+' planet'+(shown===1?'':'s')+' match':'No planet matches. Search every lesson instead.';
   };
   // Back returns to the planet that was opened, not to the top of the page.
   rememberResults('menu',root.querySelector('.cu'),input);
   form.onsubmit=e=>{e.preventDefault();wanted=input.value.trim();location.hash='list'};
   root.querySelector('#cinema').onclick=()=>w.MCObservatory.open();
   root.querySelector('#mc-intro').onclick=w.MCArrival.play;
 }
 function curriculum(){
   const catalog=w.STEMSyllabus,places=new Map(catalog.universes.flatMap(u=>u.planets.map(p=>[p.id,p])));
   const stop=id=>{
     const p=places.get(id),name=esc(p.name);
     return '<li>'+(courses.pending(id)?name+' <small>Coming soon</small>':`<a href="${id===catalog.firstPlanet?'#statistics':'#world/'+id}">${name}</a>`)+'</li>';
   };
   update(back('#menu','Curriculum')+'<h1>Learning paths</h1><p>Each path links planets from different universes toward one project. They are optional, and you can join at any planet.</p><div class="syllabus">'+
     catalog.pathways.map(t=>`<section><h2>${esc(t.name)}</h2><p>${esc(t.project)}</p><ol>${t.steps.map(stop).join('')}</ol></section>`).join('')+'</div>');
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
   return w.STEMNavigation.system(root.querySelector('.mc-chart'),u,courses,S);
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
   update(back('#menu','Curriculum')+'<h1>Find a lesson</h1>'+`<div class="search">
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
   const pending=defs.filter(d=>pages[d.id]), rows=R.review(legacy),cross=field.rows(notes,m=>notes.page(m).prediction)+courses.review();
   update(tabs('review')+'<h1>Review</h1>'+(pending.length||rows.length||cross||S.review()?
     '<p>Return to your experiments or revisit past missions. Practice never costs a star.</p><div class="catalog">'+S.review()+cross+newRows(pending)+oldRows(rows)+'</div>':
     '<p>Complete a mission or make a prediction to start a review.</p>'+newRows([defs[0]])));
 }
 function history(){
   const totals=Object.values(legacy.realms).reduce((n,r)=>n+solved(r),0),meta=legacy.meta||{};
   const archived=Object.entries(legacy.realms).filter(([id])=>R.retired(id));
   const ach=Array.isArray(meta.ach)?meta.ach.filter(v=>typeof v==='string'):[];
   update(tabs('history')+'<h1>Your progress</h1>'+`<p>Discoveries earn stars. The classic campaign keeps its own XP, stars and collection on this device.</p>
     <section class="paper"><h2>Discovery stars</h2>
     <p>${defs.filter(isEarned).length+S.stars()+field.stars(notes)+courses.stars()} new discovery stars</p>
     <p>Planets · ${courses.stars()} &nbsp; / &nbsp; Statistics · ${S.stars()} &nbsp; / &nbsp; Short lessons · ${field.stars(notes)} &nbsp; / &nbsp; Other lessons · ${defs.filter(isEarned).length}</p>
     <a class="option" href="#notebook">Open notebook</a></section>
     <section class="paper"><h2>Classic campaign</h2><p>${legacyXP().toLocaleString('en-US')} XP · ${totals} mission${totals===1?'':'s'} solved</p>
     <p>${count(meta.dust??meta.stardust)} Stardust · ${ach.length} achievements · ${Object.keys(meta.owned||{}).length} figures</p>
     ${ach.length?'<details><summary>Earned achievements</summary><p>'+ach.map(esc).join(' · ')+'</p></details>':''}
     </section>
     <section class="paper"><h2>Archived progress</h2><p>Voyager and the first-person expedition are retired. Their saved records are preserved.</p>
     ${archived.map(([id,r])=>'<p>'+esc(id==='kitchen'?'Kitchen Math':id)+' · '+solved(r)+' solved · '+count(r?.xp)+' XP</p>').join('')}</section><section class="paper" id="legacy-backup"></section>`);
   w.STEMBackup?.mount(root.querySelector('#legacy-backup'),route);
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
   update(tabs('notebook')+'<h1>Notebook</h1>'+S.notebook()+courses.backups()+row('#field-notes','Short lesson notes','Predictions, observations, discoveries and backup',field.stars(notes)+' ★')+(view||'<p>Your first prediction will start a notebook page.</p>'+newRows([defs[0]]))+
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
   mount?.();mount=null;w.MCObservatory.close();manual='';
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
     const tab=['notebook','review','history','field-notes','dossier'].includes(where)?'notebook':
       ['menu','list','curriculum','statistics-films','field','field-planet','field-country','world','district','study','statistics','country','city','diagnostic','test','bridges'].includes(where)?'menu':'map';
     const current=a.hash==='#'+tab;
     if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
   }
   const d=defs.find(d=>d.id===id), p=R.planets().find(p=>p.realm===id);
   const missing=['city','test'].includes(where)&&!w.StatProgress.country(id)||
     ['country','diagnostic'].includes(where)&&!w.StatisticsAtlas.country(id);
   const blocked=courses.pending(where==='field'&&Object.hasOwn(w.FieldLessons,id)?w.FieldLessons[id].city:id);
   if(blocked)update(courses.unavailable(blocked));
   else if(missing)update(back('#statistics','Statistics')+heading('Location unavailable')+'<p>Find a chapter or lesson on the Statistics map.</p>');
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
   else if(where==='statistics-films')mount=w.StatisticsCinema.mount(root,id);
   else if(where==='planet'&&p)planet(p);
   else if(where==='list')list();
   else if(where==='review')review();
   else if(where==='notebook')notebook();
   else if(where==='history')history();
   else if(where==='lesson'&&d){root.textContent='Opening experiment…';mount=L.mount(root,d,book,notify)}
   else {document.body.dataset.location='map';mount=w.STEMNavigation.map(root,started()?null:courses.lesson(firstLesson))}
   document.title=(where==='lesson'&&d?d.title:root.querySelector('h1')?.textContent||'Explore')+' · Mira’s Cosmos';
   notify();root.focus({preventScroll:true});w.scrollTo(0,0);
 }
 document.querySelector('.skip').onclick=e=>{e.preventDefault();root.focus()};
 w.addEventListener('hashchange',route);w.addEventListener('pagehide',()=>{mount?.();mount=null;w.MCObservatory.close()});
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
