/* The universe map is the landing page. A planet belongs to one system, even
   when the legacy campaign groups several subjects under a single heading. */
(function(w){
'use strict';
const H=w.VGHacks, routes=w.MCVoyages;
if(!H||!w.MCSystemMap||!w.MCWelcome||!routes||!w.MCVoyage)return;
const worlds=H.worlds;
const parts=new Map(w.VG_REALMS.flatMap(r=>r.parts.map(p=>[p.id,{...p,brief:r.learn}])));
const accents=w.MCSectors?.colours||['#8cdeff','#deb8ff','#ffbd89','#82f5e6','#ffb6e9'];
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
const btn=(text,fn,cls='mc-action')=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n};
const link=(text,href,cls='mc-action')=>{const a=el('a',cls,text);a.href=href;return a};
const art=(i,j)=>w.MCSectors?.appearance(i,j)||{theme:(i+j*2)%5,variant:Math.floor(j/5)};
const pages=w.MCSectors?.pages||['Core'];
const pageHash=n=>n?'sector/'+pages[n].toLowerCase():'';
const pageIndex=hash=>Math.max(0,pages.findIndex((_,n)=>pageHash(n)===hash));
function mount(main,hero,{save}){
 const log=el('div','mc-logbook'),drawer=el('dialog','mc-book'),marked=el('section','mc-marked');
 const atlas=el('section','mc-atlas'),header=el('div','mc-system-head'),display=el('div','mc-display');
 const title=el('h1'),kicker=el('div','mc-label'),name=el('div','mc-current');
 title.id='mc-title';title.tabIndex=-1;
 main.setAttribute('aria-labelledby',title.id);
 const overview=btn('‹ Universes',()=>move('',true),'mc-up');
 name.append(kicker,title);header.append(name,overview);atlas.append(header,display);
 const dock=el('nav','mc-dock');
 dock.setAttribute('aria-label','Flight controls');
 const logButton=btn('Flight log',()=>{drawer.showModal();log.scrollTop=0},'mc-log-button');
 logButton.setAttribute('aria-haspopup','dialog');
 // Keep the current galaxy or planet mounted behind Flight school. A normal
 // link remains available for bookmarks and opening the game in a new tab.
 const school=el('dialog','mc-school');
 school.id='mc-flight-school';
 school.setAttribute('aria-label','Flight school');
 const bar=el('header','mc-book-head'),pad=el('section','mc-flight-pad');
 const exit=btn('×',closeFlight,'mc-close');
 exit.setAttribute('aria-label','Close flight school');
 bar.append(el('span','vg-eyebrow','Flight school'),exit);
 school.append(bar,pad);
 main.append(school);
 let flight=null;
 function stopFlight(){
   flight?.destroy();flight=null;pad.replaceChildren();
 }
 function closeFlight(){
   stopFlight();
   school.close();
 }
 school.onclose=()=>{if(!school.open)stopFlight()};
 school.oncancel=e=>{if(flight?.back())e.preventDefault()};
 function flightLink(cls){
   const a=link('Orbital Courier','realm.html?realm=found&flight=1',cls);
   if(!w.VGCourier||!school.showModal)return a;
   a.setAttribute('aria-haspopup','dialog');
   a.dataset.musicStart='';
   a.onclick=e=>{
     if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
     e.preventDefault();
     if(school.open)return;
     stopFlight();
     if(!bar.querySelector('.mc-radio')){
       const gear=w.VGRadio?.mount(bar);
       if(gear)bar.insertBefore(gear,exit);
     }
     school.showModal();
     flight=w.VGCourier.mount(pad,{store:save});
   };
   return a;
 }
 const courier=flightLink('mc-courier');
 courier.setAttribute('aria-label','Orbital Courier');
 courier.textContent='Courier';
 const guide=btn('Atlas',()=>w.MCAtlasGuide?.open({progress,move,save}),'mc-atlas-button');
 const cinema=btn('Observatory',()=>w.MCObservatory?.open(),'mc-cinema-button');
 cinema.setAttribute('aria-label','Observatory · Films and 3D labs');
 const play=btn('Arcade',()=>w.MCArcade?.open(save),'mc-play-button');
 play.hidden=!w.MCArcade;
 for(const control of [guide,cinema,play])control.setAttribute('aria-haspopup','dialog');
 guide.hidden=!w.MCAtlasGuide;cinema.hidden=!w.MCObservatory;
 for(const [target,path] of [
   [logButton,'M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v18m4-12h4m-4 4h3'],
   [guide,'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16'],
   [play,'M2 16l2-8a4 4 0 0 1 4-3h8a4 4 0 0 1 4 3l2 8c.9 4-3.6 5-5.7 1L15 15H9l-1.3 2C5.6 21 1.1 20 2 16Zm4-6h4m-2-2v4m6-1h.5m2-2h.5'],
   [cinema,'M3 9l13-6 3 6-13 6ZM4 11l-2 1 1 2 2-1m5 1-3 7m5-8 5 8m-6-7 1 7m6-17 2-1 2 5-2 1'],
   [courier,'M8 15C10 8 15 3 21 3c0 6-5 11-12 13ZM7 11H3l5-5h5m0 11v4l5-5v-5M6 16l-3 3m5-1-3 3M17 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z']
 ]){
   const icon=el('span');
   icon.setAttribute('aria-hidden','true');
   icon.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
   target.prepend(icon);
 }
 dock.append(logButton,guide,play,cinema,courier);
 const tabs=el('nav','mc-sectors');
 tabs.setAttribute('aria-label','Universe maps');
 const pageButtons=pages.map((text,n)=>{
   const button=btn(text,()=>{
     if(n===sector||chartIsFlying())return;
     move(pageHash(n),true);
     button.focus({preventScroll:true});
   },'mc-sector');
   button.setAttribute('aria-description',worlds.slice(n*5,n*5+5).map(row=>row[1]).join(', '));
   tabs.append(button);
   return button;
 });
 const chartIsFlying=()=>!!display.querySelector('[data-flying]');
 atlas.append(tabs);
 const shortcuts=el('div','mc-extra');
 for(const [text,id] of [['Power trick','F01'],['Percentages','F06'],['Square roots','F10']])shortcuts.append(link(text,H.href('found',id)));
 log.append(hero.parentNode,shortcuts,marked);
 const bookHead=el('header','mc-book-head'),bookTitle=el('h2','','Flight log');
 const close=btn('×',()=>drawer.close(),'mc-close');
 close.setAttribute('aria-label','Close flight log');
 bookTitle.id='mc-log-title';drawer.setAttribute('aria-labelledby',bookTitle.id);
 bookHead.append(bookTitle,close);drawer.append(bookHead,log);
 drawer.onclick=e=>{if(e.target===drawer)drawer.close()};
 atlas.append(dock);main.append(atlas,drawer);
 const views=pages.map(()=>({}));
 let sector=0;
 let chart,scene,info,system=-1,planet='',cache='',alive=true;
 const dialog=el('dialog','mc-welcome');
 main.append(dialog);
 // Keep campaign deep links immediate. Returning travellers see the new
 // flyby once, without repeating their original introduction to Mira.
 let film,seen=!!save.introSeen?.(),pending=!seen;
 try{
   seen=seen&&localStorage.getItem('mc-mira-intro')==='1';
   pending=!seen||localStorage.getItem('mc-bridge-intro')!=='1';
 }catch(e){}
 pending=pending&&!location.hash;
 if(location.hash==='#copy-save'&&w.MCCopySave){
   history.replaceState(null,'',location.pathname+location.search);
   document.getElementById('mc-transfer').showModal();
 }
 function obscured(){return pending||document.hidden||!!document.querySelector('dialog[open]')}
 const visibility=()=>chart?.pause(obscured());
 const covers=new MutationObserver(visibility);
 covers.observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
 document.addEventListener('visibilitychange',visibility);
 function welcome(){
   pending=false;
   if(!alive||system!==-1||location.hash||!dialog.isConnected){visibility();return}
   film=w.MCWelcome.create(dialog,{finish:()=>dialog.close(),bridgeOnly:seen});
   dialog.onclose=()=>{
     film?.destroy();film=null;
     if(!alive)return;
     visibility();title.focus({preventScroll:true});
   };
   dialog.showModal();visibility();
   save.setIntroSeen?.();
   try{localStorage.setItem('mc-mira-intro','1');localStorage.setItem('mc-bridge-intro','1')}catch(e){}
   film.show();
 }
 function progress(id){
   const route=routes[id];
   if(route){
     const p=w.MCVoyage.read(id,save);
     return {done:p.solved.length,total:p.total};
   }
   const solved=save.realm(id)?.solved,total=parts.get(id)?.missions||0;
   const done=Array.isArray(solved)?new Set(solved).size:0;
   return {done:Math.min(done,total),total};
 }
 const fraction=ids=>{
   let n=0,d=0;
   for(const id of ids){const p=progress(id);n+=p.done;d+=p.total}
   return d?n/d:0;
 };
 function destination(){
   const [,type,id]=/^#(planet|system)\/([a-z0-9]+)$/.exec(location.hash)||[];
   const i=worlds.findIndex(row=>type==='planet'?row[3].includes(id):row[0]===id);
   return [i,i>=0&&type==='planet'?id:''];
 }
 function move(hash,replace=false){
   const up=replace&&(!hash||hash.startsWith('system/')||hash.startsWith('sector/'));
   if(up&&history.state?.mcFrom===hash){history.back();return}
   const state=replace?(up?null:history.state):{mcFrom:location.hash.slice(1)};
   const method=replace?'replaceState':'pushState';
   try{history[method](state,'',hash?'#'+hash:location.pathname+location.search)}
   catch(e){location.hash=hash}
   render(true);
 }
 function land(i,id){
   const ids=worlds[i][3],j=ids.indexOf(id),{done,total}=progress(id);
   const route=routes[id],base=(route?'voyage':'realm')+'.html?realm='+id;
   const {theme,variant}=art(i,j);
   if(!scene){
     info=el('div','mc-info');
     display.append(info);
     scene=w.MCFlightDeck?.mount(display,worlds,theme,variant,i,H.name(id));
   }else scene.fly(theme,variant,H.name(id));
   const meter=el('progress');meter.max=total;meter.value=done;
   meter.setAttribute('aria-label',H.name(id)+' progress');
   const count=el('div','mc-meter',done+' / '+total+' missions');count.append(meter);
   const tools=el('div','mc-extra');
   tools.append(link('Mission map',base));
   if(H.list(id).length)tools.append(link('Mira’s Toolkit',H.href(id,'all')));
   if(id==='found')tools.append(flightLink());
   const lab=w.MCDiscovery?.get(id);
   const experiment=lab?btn('Discovery lab · '+lab.title,()=>w.MCDiscovery.open(id),'mc-action mc-experiment'):null;
   const screening=w.MCObservatory?.link(id);
   const around=el('nav','mc-neighbours');
   around.setAttribute('aria-label','Fly between planets in '+worlds[i][1]);
   for(const delta of [-1,1]){
     const prev=delta<0,other=ids[(j+ids.length+delta)%ids.length];
     const b=btn((prev?'‹  ':'')+H.name(other)+(prev?'':'  ›'),()=>move('planet/'+other,true));
     b.setAttribute('aria-label','Fly to '+H.name(other));around.append(b);
   }
   const start=done===total?'Practise':done?'Continue':'Start mission';
   info.replaceChildren(el('p','mc-story',route?.brief||parts.get(id)?.brief),count,
     link(start+'  →',base+'&resume=1','mc-land'),...(experiment?[experiment]:[]),...(screening?[screening]:[]),tools,around);
   info.querySelector('.mc-land').dataset.musicStart='';
 }
 function render(focus=false){
   const [i,id]=destination(),home=i===-1;
   const ids=home?[]:worlds[i][3];
   const nextSector=home?pageIndex(location.hash.slice(1)):Math.floor(i/5);
   const offset=nextSector*5;
   const data=home?worlds.slice(offset,offset+5).map(([id,title,,ids],idx)=>({
     id,title,tint:accents[offset+idx],progress:fraction(ids)
   })):ids.map((key,j)=>{
     const {theme,variant}=art(i,j);
     return {id:key,title:H.name(key),art:worlds[theme][0],variant,progress:fraction([key])};
   });
   const fingerprint=JSON.stringify([i,id,data]);
   if(cache===fingerprint)return;
   if(system!==i||planet!==id||sector!==nextSector)w.VGReading?.resetZoom?.();
   cache=fingerprint;
   w.VGRadio?.arrive?.(home?null:worlds[i][0]);
   chart?.destroy();chart=null;
   if(!id||system!==i||!scene){
     scene?.destroy();scene=null;display.replaceChildren();
   }
   system=i;planet=id;sector=nextSector;
   atlas.dataset.sector=sector;
   tabs.hidden=!home||pages.length<2;
   pageButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===sector)));
   atlas.style.setProperty('--orbit',accents[home?offset:i]);
   atlas.dataset.level=home?'home':id?'planet':'system';
   dock.hidden=!home;
   if(!home&&drawer.open)drawer.close();
   if(!home)overview.textContent=id?'‹ '+worlds[i][1]:'‹ Universes';
   overview.hidden=home;overview.onclick=()=>move(id?'system/'+worlds[i][0]:pageHash(sector),true);
   kicker.hidden=home;
   kicker.textContent=home?'':
     id?worlds[i][1]+'  /  Orbit '+(ids.indexOf(id)+1):ids.length+' planets';
   title.textContent=home?'Choose a universe':id?H.name(id):worlds[i][1];
   if(id)land(i,id);
   else chart=w.MCSystemMap.mount(display,{atlasView:views[sector],sector,nodes:data,index:i,paused:obscured(),select:key=>move((home?'system/':'planet/')+key)});
   if(focus){
     const scroll=main.closest('.vgh-scroll');if(scroll)scroll.scrollTop=0;
     title.focus({preventScroll:true});
   }
 }
 function refresh(){
   render();
   marked.replaceChildren();
   const {pins,due}=H.marked(save);
   for(const [name,items] of [['Ready to recall',due],['Pinned for practice',pins]]){
     if(!items.length)continue;
     marked.append(el('h3','',name));
     for(const item of items)marked.append(link(H.name(item.realm)+' · '+item.title,item.url));
   }
 }
 function back(){
   if(w.MCArcade?.back()||w.MCObservatory?.back()||w.MCAtlasGuide?.back()||w.MCDiscovery?.close())return true;
   if(school.open){if(!flight?.back())closeFlight();return true}
   if(dialog.open){dialog.close();return true}
   if(drawer.open){drawer.close();return true}
   if(chart?.back())return true;
   if(planet){move('system/'+worlds[system][0],true);return true}
   if(system>=0){move(pageHash(sector),true);return true}
   return false;
 }
 function routeGuide(){
   const m=/^#(?:trails|trail\/([a-z]+)|sky\/([a-z]+))$/.exec(location.hash);
   if(!m)return;
   try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
   w.MCAtlasGuide?.open({progress,move,save,trail:m[1]||!m[2],star:m[2]});
 }
 const change=()=>{w.MCArcade?.close();w.MCAtlasGuide?.close();w.MCObservatory?.close();render(true);routeGuide()};
 const escape=e=>{
   if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]')&&back())e.preventDefault();
 };
 w.addEventListener('hashchange',change);document.addEventListener('keydown',escape);
 if(pending)requestAnimationFrame(welcome);
 else if(/^#(trail|sky)/.test(location.hash))requestAnimationFrame(routeGuide);
 return {log,refresh,back,
   backupDue(due){
     logButton.classList.toggle('mc-backup-due',due);
     logButton.setAttribute('aria-label',due?'Flight log, backup due':'Flight log');
   },
   isOpen:()=>!!w.MCArcade?.isOpen()||!!w.MCObservatory?.isOpen()||!!w.MCAtlasGuide?.isOpen()||school.open||dialog.open||system>=0||drawer.open||!!display.querySelector('[data-flying],[data-adjusted]'),
   destroy(){
     alive=false;w.MCArcade?.close();w.MCAtlasGuide?.close();w.MCObservatory?.close();covers.disconnect();film?.destroy();film=null;stopFlight();
     chart?.destroy();scene?.destroy();w.removeEventListener('hashchange',change);
     document.removeEventListener('visibilitychange',visibility);
     document.removeEventListener('keydown',escape);
   }
 };
}
w.VGWorlds={mount};
})(window);
