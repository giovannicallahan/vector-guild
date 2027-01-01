/* Local field recordings, and the panel that also holds the soundtrack.
   Film events follow the visible video clock. A seek does not replay past cues. */
(function(w,d){
 'use strict';
 const prefs='mc-observatory-mix-v1';
 const gains={open:.07,motor:.055,lock:.115,switch:.23,card:.14,slide:.16};
 const src=Object.fromEntries(w.MCFieldCredits.map(x=>[x.id,x.path]));
 const mix={voice:1,ambient:.85,effects:.85};
 try{const old=JSON.parse(localStorage.getItem(prefs));for(const k in mix)
   if(Number.isFinite(old?.[k])&&old[k]>=0&&old[k]<=1)mix[k]=old[k]}catch{}
 const effectsEnabled=()=>w.VGFeel?.get?.().sound!==false;
 const levels=id=>effectsEnabled()?gains[id]*mix[id==='open'||id==='motor'?'ambient':'effects']:0;
 const tracks=new Map();
 let active=null,prev=-1,frame=0,spoken=null;
 function end(id){
   const item=tracks.get(id);
   if(!item)return;
   tracks.delete(id);cancelAnimationFrame(item.fade);
   item.audio.pause();
 }
 function fade(item,to){
   cancelAnimationFrame(item.fade);
   const from=item.audio.volume,start=performance.now();
   function step(t){
     const p=Math.min(1,Math.max(0,(t-start)/62));
     item.audio.volume=from+(to-from)*p;
     if(p<1)item.fade=requestAnimationFrame(step);
     else if(!to)end('motor');else item.fade=0;
   }
   item.fade=requestAnimationFrame(step);
 }
 function effect(id){
   if(!levels(id)||d.hidden||!src[id])return;
   end(id);
   const a=new Audio(src[id]),item={audio:a,fade:0};
   tracks.set(id,item);
   const done=()=>{if(tracks.get(id)===item)end(id)};
   a.onended=a.onerror=done;
   a.loop=id==='motor';a.volume=a.loop?0:levels(id);
   if(a.loop)fade(item,levels(id));
   a.play().catch(done);
 }
 function stop(){
   cancelAnimationFrame(frame);frame=0;active=null;prev=-1;
   for(const id of tracks.keys())end(id);
 }
 function video(v){return v instanceof HTMLVideoElement&&/(^|\/)films\/statistics\/frequency\.mp4(?:\?|$)/.test(v.currentSrc||v.src)}
 function clock(){
   const v=active;
   if(!v||!v.isConnected||v.paused||v.muted||v.seeking||v.ended||d.hidden){stop();return}
   const t=v.currentTime;
   if(t<3.95&&!tracks.has('motor')&&prev<0){effect('motor');if(t<.15)effect('open')}
   if(prev>=0&&prev<3.95&&t>=3.95){
     const drive=tracks.get('motor');if(drive)fade(drive,0);
     if(t<4.16)effect('lock');
   }
   if(prev>=0&&prev<4.6&&t>=4.6&&t<4.78)effect('slide');
   if(t>=4.85){frame=0;return}
   prev=t;frame=requestAnimationFrame(clock);
 }
 function moving(v){
   if(active===v||!video(v)||v.seeking||v.paused||v.muted||d.hidden)return;
   stop();
   active=v;clock();
 }
 d.addEventListener('seeked',e=>moving(e.target),true);
 d.addEventListener('playing',e=>{
   if(e.target instanceof HTMLVideoElement){e.target.volume=mix.voice;moving(e.target)}
 },true);
 for(const kind of ['pause','waiting','seeking','ended','emptied','error'])
   d.addEventListener(kind,e=>{if(active===e.target)stop()},true);
 d.addEventListener('volumechange',e=>{
   const v=e.target;
   if(!video(v))return;
   if(v.muted&&active===v)stop();
   else if(!v.muted&&!v.paused&&active!==v&&v.currentTime<3.95)moving(v);
 },true);
 const quote={hint:'Check each card against its telescope label. Count every request once.',
   success:'You found the missing request. Now the bars agree with all ten records.'};
 function feedback(id,auto){
   const target=d.querySelector('[data-cue="'+id+'"]');
   if(!target||!quote[id])return;
   const path='films/statistics/frequency-'+id+'.m4a';
   const button=target.querySelector('button'),status=target.querySelector('small');
   const retry=()=>{button.textContent='Retry Mira';status.textContent='Recording unavailable. Read the text above.'};
   if(!w.MCMiraFeedback?.[path]){retry();return}
   if(!w.MCMiraVoice.get()||!mix.voice){if(!auto)status.textContent='Mira is muted. Use the sound settings to listen.';return}
   if(spoken?.target===target){spoken.cancel();return}
   if(d.hidden)return;
   const files=w.VGRadio?.mediaFiles?.();
   if(files?.then){files.then(()=>{if(target.isConnected)feedback(id,auto)});return}
   if(files&&!files.has(path)){retry();return}
   const a=new Audio(path);
   const cancel=()=>{
     if(spoken?.audio!==a)return;
     clearTimeout(timer);spoken=null;a.pause();w.VGRadio?.duck(false);
     w.MCNarration.release(cancel);button.textContent='Hear Mira';
   };
   const fail=err=>{
     if(spoken?.audio!==a)return;
     cancel();
     if(err?.name!=='NotAllowedError'&&err?.name!=='SecurityError')retry();
   };
   w.MCNarration.claim(cancel);w.VGRadio?.duck(true);
   if(active)stop();
   const timer=setTimeout(fail,4500);
   spoken={audio:a,target,cancel};
   button.textContent='Stop Mira';status.textContent='';
   a.volume=mix.voice;a.onplaying=()=>clearTimeout(timer);a.onended=cancel;a.onerror=fail;
   a.play().catch(fail);
 }
 function cue(id){
   return '<div class="spoken" data-cue="'+id+'"><p>'+quote[id]+'</p><button type="button" data-hear="'+id+'">Hear Mira</button> <small role="status"></small></div>';
 }
 function leave(){spoken?.cancel();stop()}
 w.addEventListener('pagehide',leave);w.addEventListener('hashchange',leave);
 d.addEventListener('visibilitychange',()=>{if(d.hidden)leave()});
 w.addEventListener('mc-mira-voice',()=>{if(!w.MCMiraVoice.get())spoken?.cancel()});
 d.addEventListener('click',e=>{
   const el=e.target.closest('[data-hear],[data-s]');
   if(!el||!d.body.hasAttribute('data-observatory'))return;
   if(el.dataset.hear){feedback(el.dataset.hear,false);return}
   spoken?.cancel();
   const id=el.dataset.s;
   if(['count','recover'].includes(id))effect('card');
   else if(id==='predict'||id==='pin')effect('slide');
   else if(id==='build'||id==='reset')effect('switch');
 },true);
 const panel=d.createElement('dialog');panel.className='mc-mix';panel.setAttribute('aria-labelledby','mc-mix-title');
 panel.innerHTML='<div class="split"><h2 id="mc-mix-title">Sound</h2><form method="dialog"><button>Done</button></form></div><div class="mc-mix-music"></div>'+
   '<label><input type="checkbox" name="enabled"> Hear Mira</label>'+
   [['voice','Voice'],['effects','Equipment and cards'],['ambient','Dome and tracking drive']].map(([id,label])=>
     '<label>'+label+'<input type="range" min="0" max="100" step="1" name="'+id+'" value="'+Math.round(mix[id]*100)+'"></label>').join('')+
   '<p>Music starts with your first tap and drops while Mira speaks.</p><button type="button" id="replay-bridge">Replay introduction</button><details><summary>Recording credits</summary></details>';
 const credits=panel.querySelector('details');
 for(const rec of w.MCFieldCredits){
   const p=d.createElement('p'),link=d.createElement('a'),lic=d.createElement('a');
   link.textContent=rec.title;link.href=rec.url;lic.href=rec.licenseUrl;lic.textContent=rec.license;
   p.append(link,' by '+rec.author+' · ',lic,' · '+rec.date,d.createElement('br'),rec.use+'. '+rec.edits+' '+rec.path);
   credits.append(p);
 }
 d.body.append(panel);
 // The soundtrack has its own switches and saves them itself.
 const music=panel.querySelector('.mc-mix-music');
 w.VGRadio?.mount(music,{settings:true});
 music.insertAdjacentHTML('beforeend',w.VGFeel?.settingsHTML?.()||'');w.VGFeel?.bindSettings?.(music);
 const enabled=panel.querySelector('[name=enabled]');
 enabled.onchange=()=>w.MCMiraVoice.set(enabled.checked);
 // The equipment sliders retain their gains when sound effects are off.
 // Stop any loop already running and refresh the Afterlight room too.
 function effectsChanged(){
   const off=!effectsEnabled();
   for(const key of ['effects','ambient'])panel.querySelector('[name='+key+']').disabled=off;
   if(off)for(const id of tracks.keys())end(id);
   w.dispatchEvent(new Event('mc-field-mix'));
 }
 music.querySelector('[data-feel-sound]')?.addEventListener('change',effectsChanged);
 effectsChanged();
 panel.querySelector('#replay-bridge').onclick=()=>{panel.close();w.MCArrival.play()};
 d.querySelector('#mc-sound').onclick=()=>{enabled.checked=w.MCMiraVoice.get();panel.showModal()};
 panel.oninput=e=>{
   const k=e.target.name;if(!Object.hasOwn(mix,k))return;
   mix[k]=Number(e.target.value)/100;
   if(spoken){
     if(mix.voice)spoken.audio.volume=mix.voice;
     else spoken.cancel();
   }
   w.dispatchEvent(new Event('mc-field-mix'));
   d.querySelectorAll('video').forEach(v=>v.volume=mix.voice);
   for(const [id,item] of tracks)if(!item.fade)item.audio.volume=levels(id);
   try{localStorage.setItem(prefs,JSON.stringify(mix))}catch{}
 };
 w.MCField={stop,feedback,cue,volume:()=>mix.voice,effects:()=>effectsEnabled()?mix.effects:0};
})(window,document);
