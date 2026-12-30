/* A short rehearsal inside an existing lesson. The activity receives only
   its own element. Progress, reminders and assessment stay with the lesson. */
(function(w,d){
 'use strict';
 function offer(anchor,kind,pause){
   const dock=kind==='docking';
   const api=dock?w.GenesisDocking:w.GenesisObservations;
   if(!anchor||!api||!w.HTMLDialogElement?.prototype.showModal)return;
   const open=d.createElement('button');
   open.type='button';open.className='gp-open';open.dataset.practice=kind;
   open.setAttribute('aria-haspopup','dialog');
   const icon=dock?'<path d="M3 19h18M5 15l4-6 5 4 5-9m-6 2 6-2 2 6"/>':
     '<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="11" ry="3" transform="rotate(-32 12 12)"/>';
   open.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg><span><small>Practice</small>'+
     (dock?'Dock the service pod':'Explore Mira’s telescope log')+'</span><b aria-hidden="true">→</b>';
   anchor.after(open);
   let panel,release;
   function close(){
     if(!panel)return;
     release?.();release=null;
     panel.close();panel.remove();panel=null;
     if(open.isConnected)open.focus({preventScroll:true});
   }
   open.onclick=()=>{
     if(panel)return;
     pause();
     panel=d.createElement('dialog');
     panel.className='gp-dialog';panel.setAttribute('aria-labelledby','gp-title');
     panel.innerHTML='<div class="gp-bar"><h2 id="gp-title">'+(dock?'Linear Algebra':'Statistics')+
       ' <span>· Practice</span></h2><button type="button" class="gp-close" aria-label="Close practice">Close</button></div>'+
       '<div class="gp-stage"></div><p class="gp-tip">Practice here, then return to the lesson to earn your star.</p>';
     panel.querySelector('.gp-close').onclick=close;
     panel.oncancel=e=>{e.preventDefault();close()};
     d.body.append(panel);
     panel.showModal();
     release=api.mount(panel.querySelector('.gp-stage'));
   };
   w.addEventListener('pagehide',close);
   return ()=>{w.removeEventListener('pagehide',close);close();open.remove()};
 }
 w.GenesisPractice=Object.freeze({offer});
})(window,document);
