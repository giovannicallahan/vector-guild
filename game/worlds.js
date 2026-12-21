/* World routes and shortcuts. Each campaign still owns its original saves. */
(function(w){
'use strict';
const H=w.VGHacks;
if(!H)return;
const accents=['#74d8fc','#ffcc9f','#ff936d','#88f4cd','#c7adff'];
const el=(tag,cls,txt)=>{const n=document.createElement(tag);n.className=cls;if(txt)n.textContent=txt;return n};
function mount(main,hero,{save}){
 const old=hero.querySelector('.vgh-brief'),path=hero.parentNode;
 const windowSeat=el('section','mc-window'),nav=el('nav','mc-nav'),caption=el('div','mc-caption');
 windowSeat.id='worlds';nav.setAttribute('aria-label','Fly to a world');
 const indicator=el('span','mc-indicator'),label=el('span','','Choose a world');
 caption.append(label,indicator);windowSeat.append(caption,nav);
 const ports=el('section','mc-ports'),marked=el('section','mc-marked'),courses=el('div','mc-courses');
 const route=el('div','mc-route'),back=el('button','mc-return','Resume mission');
 route.setAttribute('aria-live','polite');
 const worlds=H.worlds,buttons=[];
 let resume=0,current=0,visiting=false;
 const link=(parent,name,href,cls='mc-stop')=>{const a=el('a',cls,name);a.href=href;parent.append(a);return a};
 const saved=()=>{try{return save.meta?.()?.resume?.realm||'found'}catch(e){return 'found'}};
 const match=id=>Math.max(0,worlds.findIndex(row=>row[3].includes(id)));
 resume=current=match(saved());
 try{const id=sessionStorage.getItem('mc-orbit');if(id&&worlds.some(x=>x[0]===id))current=worlds.findIndex(x=>x[0]===id)}catch(e){}
 visiting=current!==resume;
 for(const [i,[id,name]] of worlds.entries()){
   const btn=el('button','mc-dest'),icon=el('img','mc-icon');
   icon.src='orbit/'+id+'.webp';icon.alt='';
   btn.type='button';btn.dataset.world=id;
   btn.setAttribute('aria-label','Fly to '+name);icon.setAttribute('aria-hidden','true');
   btn.append(icon,el('span','',i===0?'Math':name));btn.style.setProperty('--planet',accents[i]);
   nav.append(btn);buttons.push(btn);btn.onclick=()=>go(i,true);
 }
 let scene;
 try{scene=w.MCFlightDeck.mount(windowSeat,worlds,current)}catch(e){/* Navigation works with the text buttons alone. */}
 if(!scene)scene={fly(){},destroy(){}};
 function go(i,browse){
   current=i;visiting=browse;scene.fly(i);
   try{sessionStorage.setItem('mc-orbit',worlds[i][0])}catch(e){}
   display();
 }
 function display(){
   const [,title,desc,ids]=worlds[current],col=accents[current];
   buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===current)));
   path.style.setProperty('--orbit',col);path.dataset.orbit=worlds[current][0];
   indicator.textContent=title+' · 0'+(current+1);
   const featured=[['found','F01'],['prob','P02'],['mech','M11'],['logic','L07'],['quantum','QM01']][current];
   const active=H.list(featured[0]).find(e=>e.id===featured[1]);
   old.hidden=visiting;route.hidden=!visiting;route.replaceChildren();
   if(visiting){
     route.append(el('h1','',title),el('p','',desc));
     if(active)link(route,'Play · '+active.title+' →',H.href(...featured),'mc-play');
     route.append(back);
   }
   courses.replaceChildren();
   const heading=el('div','mc-heading');
   heading.append(el('h2','',title),el('span','',ids.length===1?'3 labs':ids.length+' destinations'));courses.append(heading);
   const grid=el('div','mc-grid');courses.append(grid);
   for(const id of ids){
     const lab=id==='chem'||id==='quantum';
     const row=el('div','mc-port');
     if(id==='quantum'){
       for(const entry of H.list(id))link(grid,entry.title+' →',H.href(id,entry.id));
       continue;
     }
     const first=link(row,id==='stats'?'Statistics':H.name(id),lab?H.href(id,'all'):'realm.html?realm='+id);
     first.append(el('span','mc-arrow','→'));
     if(H.list(id).length)link(row,lab?'3 labs':'Toolkit',lab?H.href(id,H.list(id)[0].id):H.href(id,'all'),'mc-lab');
     grid.append(row);
   }
   if(!visiting&&ids.length>4){
     const fold=el('details','mc-more');
     fold.append(el('summary','','Explore all '+ids.length+' destinations'),grid);
     courses.append(fold);
   }
 }
 back.type='button';back.onclick=()=>go(resume,false);
 const school=el('div','mc-school');
 const fly=link(school,'Orbital Courier','realm.html?realm=found&flight=1','mc-fly');
 fly.append(el('span','','Pilot 4 deliveries →'));
 const fast=el('div','mc-fast');
 for(const [text,id] of [['Power trick','F01'],['Percentages','F06'],['Square roots','F10']])link(fast,text,H.href('found',id),'mc-quick');
 school.append(fast);
 function refresh(){
   resume=match(saved());
   if(!visiting&&resume!==current)go(resume,false);else display();
   marked.replaceChildren();
   const {pins,due}=H.marked(save);
   for(const [name,list] of [['Ready to recall',due],['Pinned for practice',pins]]){
     if(!list.length)continue;
     const group=el('details','mc-more');
     group.open=list.length<=3;
     group.append(el('summary','',name+' · '+list.length));
     for(const {realm,title,url} of list){
       const a=link(group,title,url);a.append(el('small','',H.name(realm)+' →'));
     }
     marked.append(group);
   }
   marked.hidden=!marked.children.length;
 }
 hero.classList.add('has-sky');path.classList.add('mc-orbit');
 hero.prepend(windowSeat);hero.append(route);
 ports.append(courses,school);path.insertBefore(ports,hero.nextSibling);
 main.insertBefore(marked,path.nextSibling);
 return {refresh,destroy:()=>scene.destroy()};
}
w.VGWorlds={mount};
})(window);
