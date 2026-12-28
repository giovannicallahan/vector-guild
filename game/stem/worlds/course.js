/* Browser routes for the progressive courses. Keep all credit in the journal. */
(function(w){
 'use strict';
 const E=w.FieldVisuals.esc,globe=w.CourseGlobe,studio=w.FieldStudio;
 const number=n=>String(n).padStart(2,'0');
 const href=(url,label)=>`<a href="${url}">${E(label)}</a>`;
 const crumbs=(...links)=>'<div class="crumbs pc-crumbs">'+links.join('')+'</div>';
 const atlasLink=href('#worlds','Planet courses');
 const route=p=>'#world/'+p.id;
 const studies=s=>'#study/'+s.id;
 const district=c=>'#district/'+c.id;
 const notes=p=>'#dossier/'+p.id;
 const region=(s,p)=>s.c?.name||p.name+' research institute';
 const places=(s,p)=>[p.name,region(s,p),s.topic].join(' / ');
 const uOf=p=>w.STEMSyllabus.universes.find(u=>u.id===p.id.slice(0,3));
 const where=p=>href(route(p),p.name);
 const banner=p=>`<div class="eyebrow">${E(uOf(p).name)} &nbsp; / &nbsp; Planet ${p.id.slice(-2)}</div>`;
 const seal=p=>`<img class="pc-portrait" decoding="async" alt="" src="stem/worlds/portraits/${p.id}.webp">`;
 const gate=(course,site)=>{
   if(!site.m)return 'In production';
   if(!course.unlocked(site.id))return 'Locked';
   const page=course.page(site.id);
   if(site.kind==='project'&&page.mastered&&!page.recalls)return 'Defense due';
   if(page.phase==='advanced')return 'Resume challenge';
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
       ${seal(p)}<div><small>${E(c.rank())} · ${c.capitals()} / 6 capitals</small>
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
     return `<section class="pc">${crumbs(href('#map','Universes'),atlasLink)}${banner(p)}
       <h1>${E(p.name)}</h1><p class="pc-intro">${E(p.goal)}</p>
       <div class="pc-lock" data-locked="${p.id}" aria-disabled="true">${badge}<p>This planet is locked until its course is released.</p></div>
       <div class="pc-links">${href('#worlds','Browse playable planets')}${href('#notebook','View saved progress')}</div></section>`;
   }
   const searchPending=(q,id)=>!q&&!id?'':Array.from(future.values()).filter(p=>
     (!id||studio.subjectId(uOf(p))===id)&&q.split(/\s+/).every(t=>[p.name,p.id,uOf(p).name].join(' ').toLowerCase().includes(t))
   ).map(p=>locked(p,true)).join('');
   const tiles=u=>'<div class="pc-tiles">'+u.planets.map(p=>pending(p.id)?locked(p):get(p.id)?tile(get(p.id)):'').join('')+'</div>';
   function shortcut(u){
     if(!u?.planets.length)return '';
     return `<div class="pc-title"><h2>Planet courses</h2>${href('#worlds','All courses ›')}</div>`+tiles(u);
   }
   function lastCourse(){
     const latest=courses.filter(c=>c.db.last()&&!c.db.locked()).sort((a,b)=>b.db.lastAt()-a.db.lastAt());
     for(const c of latest){
       const site=c.resume();
       if(site&&c.unlocked(site.id))return `<a class="pc-resume" href="${studies(site)}">${seal(c.p)}<div>
         <small>Continue · ${E(c.p.name)} · ${E(c.rank())}</small><strong>${E(site.m.title)}</strong></div><b aria-hidden="true">→</b></a>`;
     }
     return '';
   }
   const offered=id=>courses.filter(c=>studio.subjectId(uOf(c.p))===id).length;
   const trail=()=>lastCourse()+`<nav class="pc-trail" aria-label="Planet courses">${atlasLink}${courses.slice(0,3).map(c=>where(c.p)).join('')}${href('#country/05','Probability') + href('#city/likelihood','Likelihood')}</nav>`;
   function listing(root){
     const active=courses.filter(c=>c.db.last()&&c.resume());
     const terms=new Map(Array.from(future,([id,p])=>[id,[id,p.name,p.goal,uOf(p).name].join(' ').toLowerCase()]));
     const stats=w.StatisticsPlanet,whereNow=stats?.current(),started=!!whereNow&&!stats.db.state().pages.capital15?.earned;
     const statTerms=['mathematics statistics probability likelihood data summit u01-p01',
       ...(w.StatisticsAtlas?.cities||[]).map(q=>[q.topic,q.id,q.name,q.catalogId,q.building].join(' '))].join(' ').toLowerCase();
     const research=stats?`<section class="pc-research" aria-label="Statistics">
       <div><div class="eyebrow">15 countries   /   ${stats.stars()} discoveries</div>
         <h3>${href('#statistics','Statistics')}</h3>
         <p>Explore chance, test explanations and defend your evidence at Data Summit.</p></div>
       <div class="pc-links">${whereNow?href('#city/'+whereNow,'Continue · '+stats.title(whereNow)):href('#city/cases','First observation')}
         ${href('#country/05','Probability')+href('#city/likelihood','Likelihood')}</div>
       </section>`:'';
     const searchText=new Map(courses.map(c=>[c.p.id,[c.p.id,c.p.name,c.p.goal,uOf(c.p).name,...c.locations.flatMap(({m,topic})=>[topic,m?.title,m?.goal])].join(' ').toLowerCase()]));
     root.innerHTML=`<section class="pc">${crumbs(href('#map','Universes'),href('#curriculum','Curriculum'))}
      <div class="eyebrow">Mira’s Cosmos &nbsp; / &nbsp; Observatory network</div><h1>Planet courses</h1>
      <p class="pc-intro">Choose a planet. Make a prediction, run an experiment and explain a new case to earn a discovery.</p>
      ${lastCourse()}
      <div class="pc-find">
       <input id="pc-query" type="search" autocomplete="off" aria-label="Find a planet or topic" placeholder="Find a planet or topic">
       <select id="pc-universe" aria-label="Filter by universe"><option value="">All universes</option>${groups.map(u=>`<option value="${u.id}">${E(u.name)}</option>`).join('')}</select>
       <button aria-pressed="false" id="pc-active">In progress · ${active.length+Number(started)}</button>
       <span role="status" id="pc-count"></span>
      </div>
      <p id="pc-none" hidden>No matching planets. <button>Show all courses</button></p>
      ${groups.map(u=>`<section class="pc-group" data-universe="${u.id}">
        <div class="pc-title"><h2>${E(u.name)}</h2>${href('#subject/'+studio.subjectId(u),'Explore universe ›')}</div>
        <p class="pc-story">${E(u.story)}</p>${u.id==='U01'?research:''}${tiles(u)}</section>`).join('')}
      <div class="pc-title"><h2>Field studies</h2>${href('#field','All field studies ›')}</div>
      <p>Try a standalone investigation in a new subject. Discoveries from earlier visits stay in your notebook.</p></section>`;
     const input=root.querySelector('#pc-query'),toggle=root.querySelector('#pc-active');
     const universe=root.querySelector('#pc-universe'),notebook=root.querySelector('.pc-research');
     const none=root.querySelector('#pc-none'),cards=root.querySelectorAll('.pc-tile'),soon=root.querySelectorAll('.pc-soon');
     const update=()=>{
       const only=toggle.getAttribute('aria-pressed')==='true';
       const tokens=input.value.toLowerCase().trim().split(/\s+/);
       let total=0;
       const match=key=>!universe.value||universe.value===key;
       if(notebook){
         notebook.hidden=!match('U01')||(only&&!started)||!tokens.every(s=>statTerms.includes(s));
         if(!notebook.hidden)total++;
       }
       for(const card of cards){
         const id=card.dataset.planet;
         card.hidden=!match(id.slice(0,3))||(only&&!active.includes(get(id)))||!tokens.every(s=>searchText.get(id).includes(s));
         if(!card.hidden)total++;
       }
       let later=0;
       for(const card of soon){
         const id=card.dataset.locked;
         card.hidden=only||!match(id.slice(0,3))||!tokens.every(s=>terms.get(id).includes(s));
         if(!card.hidden)later++;
       }
       for(const section of root.querySelectorAll('.pc-group'))section.hidden=!section.querySelector('.pc-tile:not([hidden]),.pc-research:not([hidden]),.pc-soon:not([hidden])');
       root.querySelector('#pc-count').textContent=total+' playable'+(later?' · '+later+' coming soon':'');
       none.hidden=total+later!==0;
     };
     input.oninput=universe.onchange=update;update();
     toggle.onclick=()=>{toggle.setAttribute('aria-pressed',String(toggle.getAttribute('aria-pressed')!=='true'));update()};
     none.querySelector('button').onclick=()=>{input.value='';universe.value='';toggle.setAttribute('aria-pressed','false');update();input.focus()};
   }
   function progress(c){
     const n=c.capitals(),goal=n<6?'Earn all three city discoveries and pass the capital in '+c.p.countries[n].name+' to become '+w.CourseProgress.ranks[n+1]+'.':
       c.page(c.project)?.recalls?'You completed the in-game project defense. Revisit any workshop to practice.':'Complete the research project and its unaided defense to become a Scholar.';
     return `<div class="pc-rank"><div><strong>${E(c.rank())}</strong><span>${c.stars()} / ${c.locations.length} discoveries</span></div>
       <progress value="${c.stars()}" max="${c.locations.length}" aria-label="Planet discoveries"></progress>
       <p>${E(goal)}</p></div>`;
   }
   function cRow(c,k,i){
     const count=c.locations.filter(x=>x.c===k&&c.page(x.id)?.mastered).length;
     const blocked=c.needs(k.cities[0].id).length>0;
     return `<a class="pc-row" data-state="${count===4?'done':blocked?'blocked':'active'}" href="${district(k)}">
       <span class="pc-num">${number(i+1)}</span><span><strong>${E(k.name)}</strong><small>${E(k.level)}</small></span>
       <b>${count===4?'★ 4 / 4':blocked?'Preview':count+' / 4'} &nbsp; ›</b></a>`;
   }
   function world(root,c){
     const {p}=c,look=globe.look(p.id),next=c.resume(),project=sites.get(c.project);
     const bridges=w.CourseBridges.tasks(p,sites);
     const action=!next?'Revisit project':next.kind==='project'&&c.page(next.id).mastered?'Defend project':c.page(next.id).prediction?'Continue':'Start';
     root.innerHTML=`<section class="pc" style="--accent:${look.color}">${crumbs(href('#map','Universes'),href('#subject/'+studio.subjectId(uOf(p)),uOf(p).name),atlasLink,href(notes(p),'Field notes'))}
      <div class="pc-layout"><section class="pc-overview">
       ${banner(p)}<h1>${E(p.name)}</h1><p class="pc-intro">${E(p.goal)}</p>
       <div class="pc-globe">${seal(p)}<canvas aria-hidden="true"></canvas>
         <button data-turn="-1" aria-label="Rotate left">‹</button><button data-turn="1" aria-label="Rotate right">›</button>
       </div>
       ${next||c.page(project.id)?.mastered?`<a class="primary" href="${studies(next||project)}">${action} · ${E((next||project).m.title)} →</a>`:''}
       ${progress(c)}${w.CourseBridges.markup(bridges)}
      </section><section class="pc-stops"><div class="pc-title"><h2>Countries</h2><span>${c.capitals()} / 6 capitals</span></div>
       ${p.countries.map((k,i)=>cRow(c,k,i)).join('')}
       <a class="pc-final" href="${studies(project)}"><small>Research institute &nbsp; / &nbsp; ${gate(c,project)}</small>
        <strong>${E(project.m?.title||'Final project')} ↗</strong><p>${E(p.capstone)}</p></a>
      </section></div></section>`;
     w.CourseBridges.bind(root,bridges);
     return globe.mount(root,p.id);
   }
   function country(root,c,k){
     const {p}=c,rows=c.locations.filter(x=>x.c===k),missing=c.needs(rows[0].id),previous=sites.get(missing[0]);
     root.innerHTML=`<section class="pc" style="--accent:${globe.look(p.id).color}">${crumbs(atlasLink,where(p),href(notes(p),'Field notes'))}
      <div class="eyebrow">${E(p.name)} &nbsp; / &nbsp; Country ${k.id.slice(-2)} &nbsp; / &nbsp; ${E(k.level)}</div>
      <h1>${E(k.name)}</h1><p class="pc-intro">${E(k.criterion)}</p>
      ${previous?`<p class="pc-lock">Preview · Earn the capital in ${href(district(previous.c),previous.c.name)} to open these cities.</p>`:''}
      <div class="pc-cities">${rows.map((s,i)=>`<a href="${studies(s)}" class="pc-stop">
       <small>${i===3?'Capital':'City '+number(i+1)} &nbsp; / &nbsp; ${gate(c,s)}</small>
       <strong>${E(s.m?.title||s.topic)} &nbsp; ›</strong>
       ${s.m?`<p>${E(s.topic)}</p>`:''}
       ${s.m?`<div class="pc-still" aria-hidden="true">${still(s.m)}</div>`:''}</a>`).join('')}</div>
       <p class="pc-intro">Visit the three cities in any order. Earn each discovery to unlock the capital.</p></section>`;
   }
   function still(m){
     const values=w.FieldRecords.initial(m).values;
     return m.draw({time:7.8,motion:false,mode:'intro',values,data:m.experiment(values)});
   }
   function study(root,c,s,notify){
     const {p}=c;
     const links=crumbs(atlasLink,where(p),s.c?href(district(s.c),s.c.name):'',href(notes(p),'Field notes'));
     if(!c.unlocked(s.id)||c.db.locked()){
       const missing=c.needs(s.id).map(k=>sites.get(k));
       const instruction=c.db.locked()?'Your existing notebook is protected. Visit Field notes to export a copy.':!s.m?'This workshop is still in production.':
         s.kind==='city'?'Earn the previous capital to begin.':s.kind==='project'?'Earn all six capitals and defend the final investigation.':'Earn the three city discoveries to enter the capital.';
       root.innerHTML=`<section class="pc">${links}${banner(p)}<h1>${E(s.m?.title||s.topic)}</h1>
        <p class="pc-intro">${E(s.kind==='project'?p.capstone:s.m?.goal||s.topic)}</p>
        <p class="pc-lock">${E(instruction)}</p><div class="pc-links">${missing.map(x=>href(district(x.c),x.kind==='city'?x.topic:x.c.name)).join('')}</div>
        ${!c.db.locked()&&c.resume()?`<a class="primary" href="${studies(c.resume())}">Continue · ${E(c.resume().m.title)} →</a>`:''}</section>`;
       return;
     }
     const label=[p.name,s.c?.name,s.kind==='city'?s.topic:s.kind==='capital'?'Capital':'Research institute'].filter(Boolean).join(' / ');
     return studio.mount(root,s.id,c.db,notify,{...c,label,site:s,mission:s.m,crumbs:links});
   }
   function mount(root,where,id,notify){
     const c=get(id?.slice(0,7));
     if(where==='worlds')return listing(root);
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
   const row=(s,c)=>`<a class="course" href="${studies(s)}"><span><strong>${E(s.m.title)}</strong><small>${E(places(s,c.p))}</small></span><b>${gate(c,s)}</b></a>`;
   const catalog=courses.flatMap(c=>c.locations.filter(s=>s.m).map(s=>({s,c,subject:studio.subjectId(uOf(c.p)),text:[s.id,s.m.title,s.m.goal,places(s,c.p),uOf(c.p).name,s.kind].join(' ').toLowerCase()})));
   const search=(q,id)=>{
     const words=q.split(/\s+/);
     return catalog.filter(x=>(!id||x.subject===id)&&words.every(t=>x.text.includes(t)));
   };
   const rows=results=>results.map(({s,c})=>row(s,c)).join('');
   const review=()=>rows(catalog.filter(({s,c})=>c.page(s.id).prediction));
   const backups=()=>courses.map(c=>`<a class="course" href="${notes(c.p)}"><span><strong>${E(c.p.name)} · Field notes</strong><small>${E(c.rank())} · Progress and backup</small></span><b>${c.stars()} ★</b></a>`).join('');
   return {get,stars,issue,trail,shortcut,mount,search,rows,review,backups,offered,pending,locked,unavailable,searchPending};
 }
 w.PlanetCourses={create};
})(window);
