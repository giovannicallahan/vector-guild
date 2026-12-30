/* Load the original ship, renderer and score only for the opening sequence.
   A route, a resume and the end of a transit must all release the camera. */
(function(w,d){
 'use strict';
 const files=['deep-space.js','surveyor.js','bridge.js','welcome.js'];
 const loaded=new Map();
 let session;
 function script(src){
   if(!loaded.has(src))loaded.set(src,new Promise((resolve,reject)=>{
     const node=d.createElement('script');
     node.async=false;node.src=src;
     node.onload=resolve;node.onerror=()=>{loaded.delete(src);reject(new Error(src))};
     d.head.append(node);
   }));
   return loaded.get(src);
 }
 function close(){
   const current=session;
   if(!current)return;
   session=null;
   clearTimeout(current.timer);
   current.ctrl?.destroy();
   current.el.close();current.el.remove();
   if(current.focus?.isConnected)current.focus.focus({preventScroll:true});
   else d.querySelector('#content').focus({preventScroll:true});
 }
 async function play(){
   if(session)return;
   w.MCNarration.stop();w.MCField?.stop();w.CosmosDepth?.settle();
   const el=d.createElement('dialog');
   el.className='mc-welcome mc-cinema';
   el.setAttribute('aria-label','Einstein–Rosen bridge');
   el.innerHTML='<button type="button" class="loading-skip">Skip intro</button>';
   el.firstChild.onclick=close;
   el.oncancel=e=>{e.preventDefault();close()};
   const current=session={el,focus:d.activeElement};
   d.body.append(el);el.showModal();
   current.timer=setTimeout(close,8000);
   try{
     await Promise.all(files.map(script));
     if(current!==session)return;
     clearTimeout(current.timer);
     current.ctrl=w.MCWelcome.create(el,{finish:close,
       // Mira does not say this, so it is a note beside her words, not a caption.
       story:'Mira is reopening a network of observatories. Your first star on a planet reopens its station.'});
     current.ctrl.show();
     el.querySelector('.mcw-audio')?.focus({preventScroll:true});
   }catch{if(current===session)close()}
 }
 function enter(){
   const url=new URL(location.href);
   const force=url.searchParams.get('intro')==='1',normal=url.searchParams.get('arrive')==='1';
   if(!force&&!normal)return;
   url.searchParams.delete('intro');url.searchParams.delete('arrive');
   history.replaceState(history.state,'',url);
   if(location.hash&&location.hash!=='#map')return;
   if(!force){
     try{
       if(['mira-statistics-v1','mira-stem-v1','mira-fields-v1','vector-guild-save-v2'].some(k=>w.localStorage.getItem(k))||Object.keys(w.localStorage).some(k=>k.startsWith('mira-course-v1:')))return;
       if(w.sessionStorage.getItem('mc-opening'))return;
       w.sessionStorage.setItem('mc-opening','shown');
     }catch{/* Private mode can still play the local film. */}
   }
   return play();
 }
 w.addEventListener('pagehide',close);
 w.addEventListener('hashchange',close);
 w.MCArrival={enter,play,close};
})(window,document);
