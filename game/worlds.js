/* The universe map is the landing page. A planet belongs to one system, even
   when the legacy campaign groups several subjects under a single heading. */
(function(w){
'use strict';
const H=w.VGHacks, routes=w.MCVoyages;
if(!H||!w.MCSystemMap||!w.MCWelcome||!routes||!w.MCVoyage)return;
const worlds=H.worlds;
const parts=new Map(w.VG_REALMS.flatMap(r=>r.parts.map(p=>[p.id,{...p,brief:r.learn}])));
const accents=['#8cdeff','#ffcf92','#ffad89','#82f5c6','#c7adff'];
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
const btn=(text,fn,cls='mc-action')=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n};
const link=(text,href,cls='mc-action')=>{const a=el('a',cls,text);a.href=href;return a};
const art=(i,j)=>(i+j*2)%worlds.length;
function mount(main,hero,{save}){
 const log=el('div','mc-logbook'),drawer=el('details','mc-book'),marked=el('section','mc-marked');
 const atlas=el('section','mc-atlas'),header=el('div','mc-system-head'),display=el('div','mc-display');
 const title=el('h1'),kicker=el('div','mc-label'),name=el('div','mc-current');
 title.id='mc-title';title.tabIndex=-1;
 main.setAttribute('aria-labelledby',title.id);
 const overview=btn('‹ Universes',()=>move('',true),'mc-up');
 name.append(kicker,title);header.append(name,overview);atlas.append(header,display);
 const extras=el('div','mc-extra');
 extras.append(link('Orbital Courier →','realm.html?realm=found&flight=1','mc-game'),btn('Meet Mira',welcome));
 const shortcuts=el('div','mc-extra');
 for(const [text,id] of [['Power trick','F01'],['Percentages','F06'],['Square roots','F10']])shortcuts.append(link(text,H.href('found',id)));
 log.append(hero.parentNode,shortcuts,marked);
 drawer.append(el('summary','','Flight log · Practice, search & saved lessons'),log);
 main.append(atlas,extras,drawer);
 let chart,scene,info,system=-1,planet='',cache='',alive=true;
 const dialog=el('dialog','mc-welcome');
 main.append(dialog);
 const film=w.MCWelcome.create(dialog,{finish:()=>dialog.close()});
 dialog.onclose=()=>{film.stop();chart?.pause(false);title.focus({preventScroll:true})};
 function welcome(){
   if(dialog.open||!dialog.isConnected)return;
   dialog.showModal();chart?.pause(true);film.show();
   save.setIntroSeen?.();
   try{localStorage.setItem('mc-mira-intro','1')}catch(e){}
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
   const up=replace&&(!hash||hash.startsWith('system/'));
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
   const theme=art(i,j);
   if(!scene){
     info=el('div','mc-info');
     display.append(info);
     scene=w.MCFlightDeck?.mount(display,worlds,theme);
   }else scene.fly(theme);
   const meter=el('progress');meter.max=total;meter.value=done;
   meter.setAttribute('aria-label',H.name(id)+' progress');
   const count=el('div','mc-meter',done+' / '+total+' missions');count.append(meter);
   const tools=el('div','mc-extra');
   tools.append(link('Mission map',base));
   if(H.list(id).length)tools.append(link('Mira’s Toolkit',H.href(id,'all')));
   if(id==='found')tools.append(link('Orbital Courier',base+'&flight=1'));
   const around=el('nav','mc-neighbours');
   around.setAttribute('aria-label','Fly between planets in '+worlds[i][1]);
   for(const delta of [-1,1]){
     const prev=delta<0,other=ids[(j+ids.length+delta)%ids.length];
     const b=btn((prev?'‹  ':'')+H.name(other)+(prev?'':'  ›'),()=>move('planet/'+other,true));
     b.setAttribute('aria-label','Fly to '+H.name(other));around.append(b);
   }
   const start=done===total?'Practise':done?'Continue':'Start mission';
   info.replaceChildren(el('p','mc-story',route?.brief||parts.get(id)?.brief),count,
     link(start+'  →',base+'&resume=1','mc-land'),tools,around);
   info.querySelector('.mc-land').dataset.musicStart='';
 }
 function render(focus=false){
   const [i,id]=destination(),home=i===-1;
   const ids=home?[]:worlds[i][3];
   const data=home?worlds.map(([id,title,,ids])=>({id,title,art:id,progress:fraction(ids)})):
     ids.map((key,j)=>({id:key,title:H.name(key),art:worlds[art(i,j)][0],progress:fraction([key])}));
   const fingerprint=JSON.stringify([i,id,data]);
   if(cache===fingerprint)return;
   cache=fingerprint;
   chart?.destroy();chart=null;
   if(!id||system!==i||!scene){
     scene?.destroy();scene=null;display.replaceChildren();
   }
   system=i;planet=id;
   atlas.style.setProperty('--orbit',accents[home?0:i]);
   atlas.dataset.level=home?'home':id?'planet':'system';
   extras.hidden=drawer.hidden=!home;drawer.open=false;
   if(!home)overview.textContent=id?'‹ '+worlds[i][1]:'‹ Universes';
   overview.hidden=home;overview.onclick=()=>move(id?'system/'+worlds[i][0]:'',true);
   kicker.textContent=home?'5 universes  ·  '+worlds.flatMap(row=>row[3]).length+' planets':
     id?worlds[i][1]+'  /  Orbit '+(ids.indexOf(id)+1):ids.length+' planets  ·  Choose a realm';
   title.textContent=home?'Choose a universe':id?H.name(id):worlds[i][1];
   if(id)land(i,id);
   else chart=w.MCSystemMap.mount(display,{nodes:data,index:i,select:key=>move((home?'system/':'planet/')+key)});
   if(dialog.open)chart?.pause(true);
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
   if(dialog.open){dialog.close();return true}
   if(chart?.back())return true;
   if(planet){move('system/'+worlds[system][0],true);return true}
   if(system>=0){move('',true);return true}
   if(drawer.open){drawer.open=false;return true}
   return false;
 }
 const change=()=>render(true);
 const escape=e=>{
   if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]')&&back())e.preventDefault();
 };
 w.addEventListener('hashchange',change);document.addEventListener('keydown',escape);
 requestAnimationFrame(()=>{
   if(!alive||system!==-1||location.hash)return;
   let seen=save.introSeen?.();
   try{seen=seen&&localStorage.getItem('mc-mira-intro')==='1'}catch(e){}
   if(!seen)welcome();
 });
 return {log,refresh,back,welcome,
   isOpen:()=>dialog.open||system>=0||drawer.open||!!display.querySelector('[data-flying]'),
   destroy(){alive=false;film.destroy();chart?.destroy();scene?.destroy();w.removeEventListener('hashchange',change);document.removeEventListener('keydown',escape)}
 };
}
w.VGWorlds={mount};
})(window);
