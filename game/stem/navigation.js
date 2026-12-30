/* Keep the original flight controller and artwork. Only the syllabus and the
   released course journals decide what a galaxy contains and where it leads. */
(function(w,d){
 'use strict';
 const groups=w.STEMSyllabus.universes;
 const key=u=>u.legacy||u.id;
 const views=groups.map(()=>({}));
 let sector=0,chart=null;
 // This is a single-page WebView. Keep the initial deep link in memory so
 // repeated visits never rewrite journal or browser history on each route.
 let initial=location.hash;
 let visited=false;
 w.addEventListener('hashchange',()=>{visited=true});
 function clear(){
   chart?.destroy();chart=null;
 }
 function obscured(){return d.hidden||!!d.querySelector('dialog[open]')}
 function visibility(){chart?.pause(obscured())}
 function scene(host,options){
   clear();
   chart=w.MCSystemMap.mount(host,{...options,paused:obscured()});
 }
 function watch(){
   const dialogs=new MutationObserver(visibility);
   dialogs.observe(d.body,{subtree:true,attributeFilter:['open'],childList:true});
   d.addEventListener('visibilitychange',visibility);
   return ()=>{
     dialogs.disconnect();d.removeEventListener('visibilitychange',visibility);clear();
   };
 }
 // Record an animated departure on the user's click. Browser Back can
 // then cancel even the first flight without leaving this page. The entry
 // already names the destination, so Forward works after cancellation.
 function depart(id){
   const oldURL=location.href;
   try{w.history.pushState(null,'','#subject/'+id)}catch{return}
   const newURL=location.href;
   return landed=>{
     if(location.href!==newURL)return;
     if(!landed){w.history.back();return}
     // pushState leaves rendering to us. Deliver the route only on arrival.
     w.dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL}));
   };
 }
 function map(main,first=null,strip=''){
   main.innerHTML='<section class="mc-sky-map" aria-label="Learning universes">'+
     '<header class="mc-picker"><h1>Choose a universe</h1>'+
     '<div class="mc-sectors" role="group" aria-label="Galaxy sectors">'+
     w.MCSectors.pages.map((name,i)=>'<button type="button" data-sector="'+i+'">'+name+'</button>').join('')+
     '</div></header><div class="mc-chart"></div>'+
     // The strip and the prompt share one foot, so neither can cover the other.
     (strip?'<div class="mv-foot">'+strip:'')+
     (first?'<a class="mc-first" href="'+first.href+'"><img src="'+first.art+'" alt="" width="52" height="52"><span><small>New here?</small><strong>Start with one short lesson</strong></span><b>Start</b></a>':'')+(strip?'</div>':'')+'</section>';
   const host=main.querySelector('.mc-chart'),tabs=main.querySelectorAll('[data-sector]');
   // Android's largest text sizes outgrow the strip kept for this prompt.
   // Drop its picture and small line first, then fit the words.
   const prompt=main.querySelector('.mc-first');
   function fit(){
     if(!prompt?.isConnected)return;
     const words=prompt.querySelector('strong');
     prompt.classList.remove('mc-tight');words.style.zoom='';
     const spills=()=>prompt.scrollHeight>prompt.clientHeight+1||prompt.querySelector('span').offsetHeight>prompt.clientHeight-8;
     if(spills())prompt.classList.add('mc-tight');
     for(let size=.9;spills()&&size>.45;size-=.1)words.style.zoom=String(size);
   }
   if(prompt){fit();d.fonts?.ready.then(fit)}
   function show(n){
     sector=n;
     // Large text can push the sector buttons over the gesture hint.
     requestAnimationFrame(()=>{
       const hint=host.querySelector('.mcs-hint'),bar=tabs[0].parentElement;
       if(hint?.isConnected&&hint.getBoundingClientRect().top<bar.getBoundingClientRect().bottom)hint.style.visibility='hidden';
     });
     tabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===n)));
     const offset=n*5;
     const nodes=groups.slice(offset,offset+5).map((u,i)=>({
       id:key(u),title:u.name,tint:w.MCSectors.colours[offset+i]
     }));
     scene(host,{atlasView:views[n],sector:n,nodes,index:-1,depart,select:id=>{location.hash='subject/'+id}});
   }
   tabs.forEach((b,i)=>{b.onclick=()=>{if(i!==sector)show(i)}});
   show(sector);
   return watch();
 }
 function system(host,u,courses,stats,open=()=>false){
   const index=groups.indexOf(u);
   sector=Math.floor(index/5);
   const art=['math','chance','science','proof','quantum',...w.MCSectors.galaxies.map(g=>g[0])];
   const first=w.STEMSyllabus.firstPlanet;
   const atlas=w.StatisticsAtlas;
   const nodes=u.planets.map((p,j)=>{
     const course=courses.get(p.id);
     // The list and surface view use the course seed, as does its approach.
     // The Statistics observatory keeps its original Earth and survey satellite.
     const look=p.id!==first&&w.CourseGlobe?.look(p.id);
     const {theme,variant}=look?{theme:look.surface,variant:look.variant}:w.MCSectors.appearance(index,j);
     const locked=!!courses.pending(p.id)||(!course&&p.id!==first);
     const progress=locked?0:p.id===first?stats.stars()/(atlas.cities.length+atlas.countries.length):
       course.stars()/course.locations.length;
     return {id:p.id,title:p.name,locked,open:open(p.id),progress,art:art[theme],variant,portrait:look?'stem/worlds/portraits/'+p.id+'.webp':null};
   });
   scene(host,{nodes,index,select(id){
     if(!nodes.some(n=>n.id===id&&!n.locked)||courses.pending(id))return;
     if(id===first)location.hash='statistics';
     else if(courses.get(id))location.hash='world/'+id;
   }});
   return watch();
 }
 // The Android host exits if the page does not consume Back. Use real history
 // for in-page journeys and a parent link for a newly opened deep link.
 function back(){
   if(d.querySelector('.mc-welcome[open]')){w.MCArrival.close();return true}
   if(w.MCObservatory?.back())return true;
   const dialog=d.querySelector('dialog[open]');
   if(dialog){
     if(dialog.dispatchEvent(new Event('cancel',{cancelable:true}))&&dialog.open)dialog.close();
     return true;
   }
   if(chart?.back())return true;
   const [where,id]=location.hash.slice(1).split('/');
   if(!where||where==='map'){
     if(sector){d.querySelector('button[data-sector="0"]')?.click();return true}
     return false;
   }
   if(visited&&location.hash!==initial&&w.history.length>1){w.history.back();return true}
   const parent=groups.find(u=>u.planets.some(p=>p.id===id));
   const link=d.querySelector('main .crumbs a[href^="#"]:last-of-type');
   const target=where==='statistics'?'#subject/mathematics':
     where==='world'&&parent?'#subject/'+key(parent):
     where==='subject'||where==='menu'?'#map':link?.hash;
   initial=target&&target!==location.hash?target:'#map';
   location.replace(initial);
   return true;
 }
 w.VectorGuildBack=back;
 w.STEMNavigation={map,system};
})(window,document);
