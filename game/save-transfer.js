/* Move saves between two separate, top-level browser origins. The original
   page must be able to see first-party storage even on browsers that partition
   embedded pages. No save in a URL, network request, server log or iframe. */
(function(w) {
  'use strict';
  const legacy='https://giovannicallahan.github.io',game='https://mirascosmos.space';
  const oldHome=legacy+'/vector-guild/',here=w.location.origin,store=w.VGSave;
  if(w.top!==w || !store?.transferSnapshot || (here!==legacy && here!==game))return;
  const byId=id=>document.getElementById(id);
  const prefs=['mathcosmos-feel','mathcosmos-display','mathcosmos-mira-voice','mathcosmos-outpost-view',
    'mathcosmos-radio','mathcosmos-radio-bar','mc-mira-intro','mc-bridge-intro',
    ...['home','math','chance','science','proof','quantum'].map(k=>'mathcosmos-radio-last-'+k)];
  const readPreferences=()=>{
    const values={};
    try { for(const key of prefs)values[key]=localStorage.getItem(key); } catch(_) {}
    return values;
  };
  function describe(data) {
    const realms=Object.values(data.realms);
    const solved=realms.reduce((n,r)=>n+r.solved.length,0);
    const xp=realms.reduce((n,r)=>n+(Number.isFinite(r.xp)?r.xp:0),0);
    return solved+' mission'+(solved===1?'':'s')+' · '+xp+' XP · '+(Number(data.meta?.dust)||0)+' stardust';
  }
  function sendPage(){
    const action=byId('send-save'),status=byId('copy-status'),summary=byId('summary'),back=byId('keep-save');
    const parent=w.opener;
    const fallback='Open Mira’s Cosmos and choose “Copy my MathCosmos save”, or use Flight log → Back up or restore save in the old game.';
    if(here!==legacy || !parent){status.textContent=fallback;return}
    const snapshot=store.transferSnapshot(),data=snapshot.data;
    const populated=data&&(Object.keys(data.realms).length||data.meta||data.seeds);
    let sent=false;
    const timer=setTimeout(()=>{status.textContent=fallback},8000);
    w.addEventListener('message',e=>{
      if(e.origin!==game || e.source!==parent)return;
      if(e.data==='mc5:request'&&!sent) {
        clearTimeout(timer);
        if(!populated){
          status.textContent=snapshot.error||'No saved progress here. Try the browser and device you played on, or restore a backup from your old game or Android app.';
          parent.postMessage('mc5:unavailable',game);
          return;
        }
        summary.textContent=describe(data);
        status.textContent='Copy this save to Mira’s Cosmos on this device? Your original stays here. The two copies will progress separately.';
        action.hidden=false;
        action.onclick=()=>{
          // Re-read on confirmation in case another tab advanced in the meantime.
          const fresh=store.transferSnapshot();
          if(JSON.stringify(fresh.data)!==JSON.stringify(data)){
            status.textContent='This save changed. Reload this tab to check the latest progress before copying.';
            action.hidden=true;return;
          }
          if(parent.closed){status.textContent=fallback;action.hidden=true;return}
          sent=true;action.hidden=true;
          status.textContent='Waiting for Mira’s Cosmos to verify your copy…';
          parent.postMessage({type:'mc5:save',data,preferences:readPreferences()},game);
          setTimeout(()=>{if(sent)status.textContent='Check the other tab for confirmation. Your original is still here.'},8000);
        };
      }else if(sent && (e.data==='mc5:verified'||e.data==='mc5:refused')){
        sent=false;
        const ok=e.data==='mc5:verified';
        status.textContent=ok?'Copy verified. Return to Mira’s Cosmos to continue.':'The copy could not be verified. Check the other tab. Your save here is unchanged.';
        if(ok){
          back.textContent='Return to Mira’s Cosmos';
          back.onclick=ev=>{if(!parent.closed){ev.preventDefault();w.close()}};
          back.href=game+'/';
          w.close();
        }
      }
    });
    parent.postMessage('mc5:ready',game);
  }
  if(byId('send-save')){sendPage();return}
  const backup=byId('vg-backup');
  if(!backup)return;
  if(here===legacy){
    const link=document.createElement('a');
    link.href=game+'/#copy-save';link.className='vg-secondary';
    link.textContent='Copy progress to Mira’s Cosmos';
    backup.querySelector('.vg-actions').append(link);
    return;
  }

  const modal=byId('mc-transfer'),status=byId('mc-transfer-status'),retry=byId('mc-transfer-retry');
  const done=byId('mc-transfer-done'),help=byId('mc-transfer-help');
  let popup=null,waiting=false,verified=false,watch=0;
  const stop=()=>{clearInterval(watch);popup=null;waiting=false};
  function fail(message){
    stop();status.textContent=message;
    retry.hidden=!store.emptyForTransfer();help.hidden=false;
  }
  function begin(){
    if(!modal.open)modal.showModal();
    if(verified)return;
    stop();retry.hidden=true;help.hidden=true;
    if(!store.emptyForTransfer())return fail('This browser already has a save here or storage is unavailable. Neither save will be replaced.');
    status.textContent='Confirm the copy in the MathCosmos tab. Your original stays on the old site.';
    try{popup=w.open(oldHome+'copy-save.html','_blank')}catch(_){}
    if(!popup)return fail('The browser blocked the new tab. Allow pop-ups for this site or restore a file.');
    const start=Date.now();
    watch=setInterval(()=>{
      if(!popup||popup.closed||(!waiting&&Date.now()-start>20000))fail('No copy confirmed. Try again in the same browser you played in.');
    },500);
  }
  w.addEventListener('message',e=>{
    if(!popup||!modal.open||e.source!==popup||e.origin!==legacy)return;
    if(e.data==='mc5:ready'){
      waiting=true;popup.postMessage('mc5:request',legacy);return;
    }
    if(!waiting)return;
    if(e.data==='mc5:unavailable')return fail('No readable save found in that tab. Check the original device or use a backup.');
    if(e.data?.type!=='mc5:save')return;
    const {data,preferences}=e.data;
    const result=store.copyToEmpty(data);
    popup.postMessage(result.ok?'mc5:verified':'mc5:refused',legacy);
    if(!result.ok)return fail(result.error);
    stop();verified=true;
    try {
      for(const key of prefs)if(typeof preferences?.[key]==='string'&&localStorage.getItem(key)===null)
        localStorage.setItem(key,preferences[key]);
    }catch(_){} // Preferences are optional. Keep the verified game data.
    byId('mc-transfer-title').textContent='Progress copied';
    status.textContent=describe(data)+'. Your original stays on the old site. Play here to keep building this copy.';
    done.textContent='Continue in Mira’s Cosmos';
    done.focus();
  });
  modal.addEventListener('close',()=>{
    stop();
    if(verified)w.location.replace('./index.html');
  });
  done.onclick=()=>modal.close();retry.onclick=begin;
  function offer(container,style){
    const button=document.createElement('button');
    button.type='button';button.className=style;button.textContent='Copy my MathCosmos save';
    button.onclick=begin;container.append(button);
  }
  offer(backup.querySelector('.vg-actions'),'vg-secondary');
  w.MCCopySave={offer,begin};
})(window);
