/* Mira's AAC clock drives 3D, diagrams and captions. The live experiment
   remains usable if either an establishing shot or a spoken track fails. */
(function(w,d){
 'use strict';
 const V=w.FieldVisuals,E=V.esc;
 const fmt=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
 const clip=id=>id==='M19'?['pond',0,'field']:id==='M16'?['orchard',8,'field']:w.PlanetLessons?.[id]?.clip?[w.PlanetLessons[id].clip,0,'worlds']:null;
 const pct=t=>Math.min(100,Math.max(0,t*6.25));
 const stills=m=>(m.lines||w.FieldVoice[m.id]).map((v,i)=>`<li><button type="button" data-seek="${i*4}"><b>${fmt(i*4)}</b> ${E(v)}</button></li>`).join('');
 // A still is a copy of the current diagram, never an input to grading.
 // Scope SVG references to this copy so the original keeps its own gradients.
 function inspectHTML(m){
   if(!m.lines||typeof m.draw!=='function'||!w.HTMLDialogElement?.prototype.showModal)return '';
   return `<button type="button" class="fl-expand" aria-haspopup="dialog"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
       <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M13 13l5 5M8 5v6M5 8h6"/></g>
     </svg>Enlarge diagram</button>
     <dialog class="fl-viewer" aria-label="Enlarged diagram">
       <div class="fl-sizing">
         <button type="button" class="fl-shrink" aria-label="Zoom out">−</button>
         <output aria-label="Magnification"></output>
         <button type="button" class="fl-grow" aria-label="Zoom in">+</button>
         <button type="button" class="fl-fit">Fit</button>
         <button type="button" class="fl-exit" autofocus>Close</button>
       </div>
       <div class="fl-window" tabindex="0" role="region" aria-label="Scrollable diagram"><div role="img"></div></div>
       <p></p>
     </dialog>`;
 }
 function html(m){
   return `<section class="fl-movie" aria-label="Film and model">
     <div class="fl-stage" role="img" aria-label="${E(m.title)}">
       ${clip(m.id)?'<video class="fl-shot" muted playsinline preload="metadata" aria-hidden="true"></video>':''}
       <div class="fl-over" aria-hidden="true"></div>
     </div>
     <div class="fl-caption"><strong>Mira</strong><span></span></div>
     <div class="fl-controls">
       <button type="button" class="fl-play" aria-label="Play film">▶ Play</button>
       <button type="button" class="fl-prev" aria-label="Previous still">‹</button>
       <input type="range" aria-label="Film time in seconds" min="0" max="16" value="0" step=".05">
       <span class="fl-stamp">0:00 / 0:16</span>
       <button type="button" class="fl-next" aria-label="Next still">›</button>
     </div>
     <p class="fl-warning" role="status" hidden></p>
     ${inspectHTML(m)}
     <details class="fl-script"><summary>Transcript and stills</summary><ol>${stills(m)}</ol></details>
    </section>`;
 }
 function mount(host,m){
   const $=selector=>host.querySelector(selector),movie=$('.fl-movie'),stage=$('.fl-stage');
   const scene=V.mount(stage,m),lines=m.lines||w.FieldVoice[m.id];
   // Silence is an explicit editorial choice, never inferred from the planet.
   const captionsOnly=m.captionsOnly===true;
   const track=d.createElement('audio'),shot=$('.fl-shot'),ref=clip(m.id),reduced=w.matchMedia('(prefers-reduced-motion: reduce)');
   const range=$('.fl-controls input'),play=$('.fl-play'),stamp=$('.fl-stamp'),warning=$('.fl-warning');
   let time=0,playing=false,frame=0,mode='intro',caption=-1,sourceOK=false,fail=false,origin=0,dead=false,session=0,timer,last;
   const voice=(m.lines?'films/worlds/':'films/field/')+m.id+'.m4a';
   let offlineVoice=false;
   const textClock=()=>captionsOnly||offlineVoice||fail;
   const defaults=Object.fromEntries(m.controls.map(c=>[c.id,c.initial]));
   const initial=m.experiment(defaults);
   const cleanup=[];
   const listen=(el,name,fn)=>{el.addEventListener(name,fn);cleanup.push(()=>el.removeEventListener(name,fn))};
   const message=txt=>{warning.textContent=txt;warning.hidden=!txt};
   const silent=()=>!w.MCMiraVoice.get()||!w.MCField.volume();
   function sync(){
     track.volume=w.MCField.volume();track.muted=silent();
     duck();
     if(offlineVoice)message(w.navigator.onLine===false?
       'Voice unavailable offline. The film continues with captions.':
       'Back online. Resume or replay the film to hear Mira.');
     else if(!fail&&!captionsOnly)message(silent()?'Mira is muted. Use Sound to hear the narration.':'');
   }
   let ducked=false;
   function duck(){
     const on=playing&&!dead&&!textClock()&&!silent();
     if(on!==ducked){ducked=on;w.VGRadio?.duck(on)}
   }
   function controls(){
     duck();
     play.textContent=playing?'Ⅱ Pause':time>=15.99?'↻ Replay':time>0?'▶ Resume':'▶ Play';
     const action=playing?'Pause':time>=15.99?'Replay':time>0?'Resume':'Play';
     play.setAttribute('aria-label',action+(captionsOnly?' film with captions only':' film'));
   }
   function filmPlate(){
     if(!shot||!sourceOK)return;
     const local=time-ref[1],show=mode==='intro'&&local>=0&&local<4&&!reduced.matches;
     shot.style.opacity=show&&shot.readyState>=2?String(Math.min(1,local===0&&ref[1]===0?1:local*4,(4-local)*2)):0;
     if(!show){if(!shot.paused)shot.pause();return}
     if(shot.readyState>0&&!shot.seeking&&Math.abs(shot.currentTime-local)>(playing?.18:.045))shot.currentTime=local;
     if(playing&&shot.paused&&!shot.ended)shot.play().catch(()=>{});
     else if(!playing&&!shot.paused)shot.pause();
     // Only the timed establishing shot can fully cover the GPU scene.
     // During either fade, a stall or a manual seek keep the model current.
     return playing&&shot.style.opacity==='1'&&!shot.paused&&!shot.seeking&&shot.readyState>=3;
   }
   // Track visibility without polling layout on the narration clock. A
   // hidden study keeps speaking. Its next visible frame uses absolute time.
   const orientation=w.matchMedia('(orientation: landscape)');
   let offscreen=false,pendingFrame=false,viewing=false,lastView=-Infinity,adjust=0;
   const observer=w.IntersectionObserver?new w.IntersectionObserver(items=>{
     if(dead)return;
     const entry=items.at(-1),wasHidden=offscreen;
     offscreen=!entry.isIntersecting;
     const looking=entry.intersectionRatio>=.55;
     if(viewing&&!looking)lastView=performance.now();
     viewing=looking;
     if(wasHidden&&!offscreen&&mode==='intro'&&pendingFrame)render(true);
   },{threshold:[0,.55,1]}):null;
   observer?.observe(stage);
   listen(orientation,'change',()=>{
     if(dead||viewer?.open||Math.min(w.innerWidth,w.innerHeight)>520||Math.max(w.innerWidth,w.innerHeight)<520)return;
     const focused=d.activeElement;
     const reading=host.contains(focused)&&focused.closest('.fl-form,.fl-stage-name,.fl-facts,.fl-script');
     const watching=viewing||performance.now()-lastView<300;
     if(!reading&&!watching)return;
     cancelAnimationFrame(adjust);
     adjust=requestAnimationFrame(()=>{
       if(dead)return;
       const anchor=reading?focused:stage;
       if(host.contains(anchor))anchor.scrollIntoView({block:'center',behavior:'instant'});
     });
   });
   cleanup.push(()=>{observer?.disconnect();cancelAnimationFrame(adjust)});
   function render(force=false){
     if(dead||mode!=='intro')return;
     const i=V.cue(time);
     if(caption!==i||force){
       caption=i;$('.fl-caption span').textContent=lines[i];
       stage.setAttribute('aria-label',lines[i]);
       for(const el of movie.querySelectorAll('[data-seek]'))el.setAttribute('aria-current',+el.dataset.seek===4*i?'step':'false');
     }
     const covered=filmPlate();
     pendingFrame=offscreen&&!force;
     if(!pendingFrame)scene.set(time,'intro',defaults,initial,force,covered);
     range.value=time;range.style.setProperty('--progress',pct(time)+'%');stamp.textContent=fmt(time)+' / 0:16';
   }
   function pause(){
     const settle=playing&&!dead&&mode==='intro'&&time<16;
     session++;playing=false;cancelAnimationFrame(frame);clearTimeout(timer);track.pause();shot?.pause();controls();
     w.MCNarration?.release(pause);
     // A paused frame is an observation. Use its exact media reading.
     if(settle)render(true);
   }
   function seek(t){
     pause();time=Math.max(0,Math.min(16,t));mode='intro';render(true);controls();
   }
   function tick(){
     if(!playing||dead)return;
     time=Math.min(16,textClock()?(performance.now()-origin)/1000:track.currentTime);
     render();
     if(time>=16){pause();return}
     frame=requestAnimationFrame(tick);
   }
   function fallback(){
     if(dead||!playing||textClock())return;
     fail=true;duck();clearTimeout(timer);track.pause();origin=performance.now()-time*1000;
     message('Voice unavailable. The film continues with captions. Pause and resume to retry.');
   }
   // Leave unavailable sources unset. The diagram and its caption clock
   // are independent of both the spoken track and the filmed opening.
   function sources(){
     const files=w.VGRadio?.mediaFiles?.();
     if(files?.then)return files.then(()=>{if(!dead)return sources()});
     offlineVoice=!captionsOnly&&!!files&&!files.has(voice);
     if(!captionsOnly&&!offlineVoice&&!track.src){track.preload='metadata';track.src=voice}
     if(shot){
       const path='films/'+ref[2]+'/'+ref[0];
       sourceOK=!files||files.has(path+'.mp4');
       if(!sourceOK)shot.style.opacity=0;
       if(sourceOK&&(!shot.src||shot.error)){
         // Avoid Android WebView's default play bitmap before first play.
         if(!files||files.has(path+'.jpg'))shot.poster=path+'.jpg';
         shot.src=path+'.mp4';
       }
     }
     sync();
   }
   async function start(){
     if(playing){pause();return}
     if(time>=15.99)time=0;
     w.MCNarration?.claim(pause);w.MCField.stop();
     const id=++session;
     const pending=sources();
     if(pending){await pending;if(id!==session||dead)return}
     if(fail){if(!offlineVoice)track.load();fail=false}
     mode='intro';caption=-1;sync();playing=true;controls();
     if(textClock()){origin=performance.now()-time*1000;render(true);frame=requestAnimationFrame(tick);return}
     try{track.currentTime=time}catch{}
     render(true);frame=requestAnimationFrame(tick);
     timer=setTimeout(fallback,3500);
     try{await track.play();if(id===session)clearTimeout(timer)}
     catch(e){if(id===session)fallback()}
   }
   const viewer=$('.fl-viewer');
   if(viewer){
     const open=$('.fl-expand'),pane=$('.fl-window'),still=pane.firstElementChild;
     const smaller=$('.fl-shrink'),bigger=$('.fl-grow');
     let factor=1,base;
     function scale(next,center=false){
       const rect=pane.getBoundingClientRect();
       if(!rect.width||!rect.height)return;
       const x=center ? 0.5 : (pane.scrollLeft+pane.clientWidth/2)/pane.scrollWidth;
       const y=center ? 0.5 : (pane.scrollTop+pane.clientHeight/2)/pane.scrollHeight;
       base=Math.min(rect.width,rect.height*16/9);
       factor=Math.min(6,Math.max(1,next));
       const width=Math.round(base*factor),height=Math.round(width*9/16);
       still.style.width=width+'px';still.style.height=height+'px';
       still.style.margin=Math.max(0,(pane.clientHeight-height)/2)+'px auto';
       pane.scrollLeft=width*x-pane.clientWidth/2;pane.scrollTop=height*y-pane.clientHeight/2;
       viewer.querySelector('output').textContent=Math.round(factor*100)+'%';
       smaller.disabled=factor<=1;bigger.disabled=factor>=6;
     }
     function clear(){
       if(viewer.open)return;
       still.replaceChildren();
       if(!dead&&open.isConnected)open.focus({preventScroll:true});
     }
     open.onclick=()=>{
       if(dead||viewer.open)return;
       pause();
       if(mode==='intro')render(true);
       const svg=stage.querySelector('.fl-over svg');
       if(!svg)return;
       still.innerHTML=svg.outerHTML.replace(/\bid="([^"]+)"/g,'id="inspect-$1"')
          .replace(/url\(#/g,'url(#inspect-').replace(/href="#/g,'href="#inspect-');
       still.setAttribute('aria-label',stage.getAttribute('aria-label'));
       viewer.querySelector('p').textContent=mode==='intro'?lines[V.cue(time)]:m.title+' · Your experiment';
       viewer.showModal();
       scale(1,true);
       // The whole diagram may have a sidebar. Open on the actual subject
       // and its scale, then let subsequent zoom or pan follow the reader.
       const primary=still.querySelector('[data-inspect="primary"]');
       let startZoom=Math.ceil(720/base*2)/2;
       if(primary){
         const bounds=primary.getBoundingClientRect();
         if(bounds.width&&bounds.height)startZoom=Math.min(startZoom,
           Math.floor(10*(pane.clientWidth-16)/bounds.width)/10,
           Math.floor(10*(pane.clientHeight-16)/bounds.height)/10);
       }
       scale(startZoom,true);
       if(primary){
         const part=primary.getBoundingClientRect(),full=pane.getBoundingClientRect();
         pane.scrollLeft+=(part.left+part.right-full.left-full.right)/2;
         pane.scrollTop+=(part.top+part.bottom-full.top-full.bottom)/2;
       }
     };
     smaller.onclick=()=>scale(factor-.5);bigger.onclick=()=>scale(factor+.5);
     $('.fl-fit').onclick=()=>scale(1,true);
     $('.fl-exit').onclick=()=>viewer.close();
     listen(viewer,'close',clear);
     listen(w,'resize',()=>{if(viewer.open)scale(factor)});
     cleanup.push(()=>{if(viewer.open)viewer.close();still.replaceChildren()});
   }
   play.onclick=start;
   $('.fl-prev').onclick=()=>seek(Math.max(0,Math.ceil(time/4)-1)*4);
   $('.fl-next').onclick=()=>seek((V.cue(time)+1)*4);
   for(const el of movie.querySelectorAll('[data-seek]'))el.onclick=()=>seek(+el.dataset.seek);
   range.oninput=()=>seek(+range.value);
   listen(track,'ended',()=>{if(playing){time=16;render(true);pause()}});
   // A phone call or another app can pause only the narration.
   listen(track,'pause',()=>{if(playing&&!textClock()&&track.paused&&!track.ended)pause()});
   listen(track,'error',fallback);
   listen(track,'waiting',()=>{if(playing&&!textClock()){clearTimeout(timer);timer=setTimeout(fallback,3500)}});
   listen(track,'playing',()=>clearTimeout(timer));
   listen(w,'mc-mira-voice',sync);listen(w,'mc-field-mix',sync);
   listen(w,'online',sync);
   listen(w,'pagehide',pause);listen(w,'mc-away',pause);listen(d,'visibilitychange',()=>{if(d.hidden)pause()});
   listen(d.querySelector('#mc-sound'),'click',pause);
   listen(reduced,'change',()=>{if(mode==='intro')render(true);else if(last)observe(...last)});
   if(shot){
     shot.muted=true;
     listen(shot,'loadeddata',filmPlate);
     listen(shot,'error',()=>{sourceOK=false;shot.style.opacity=0});
   }
   if(captionsOnly){
     const label=$('.fl-caption strong');
     label.className='fl-caption-mark';label.textContent='Captions only';
     controls();
   }
   sources();render(true);
   function lift(values,data){
     const start=performance.now(),until=values.load===0?3:values.gear===1?2.45:3.7;
     const run=session;
     let shown=0;
     function step(now){
       if(run!==session||dead||mode!=='experiment')return;
       const elapsed=Math.min(until,(now-start)/1000);
       if(Math.floor(elapsed*24)>shown||elapsed===until){
         shown=Math.floor(elapsed*24);scene.set(elapsed,mode,values,data,true);
       }
       if(elapsed<until)frame=requestAnimationFrame(step);
     }
     scene.set(0,mode,values,data,true);
     frame=requestAnimationFrame(step);
   }
   function observe(values,data,replay=false){
     const changed=mode==='intro'||!last||last[0].gear!==values.gear||last[0].load!==values.load;
     last=[values,data];mode='experiment';pause();if(shot)shot.style.opacity=0;
     movie.classList.add('is-lab');
     stage.setAttribute('aria-label',m.title+'. '+data.rows.map(r=>r.join(' ')).join('. '));
     if(m.id==='M10'&&(changed||replay)&&!reduced.matches&&!data.model.stall&&!d.hidden)lift(values,data);
     else scene.set(16,mode,values,data,true);
   }
   return {pause,observe,replay(){if(last)observe(...last,true)},film(){movie.classList.remove('is-lab');seek(0)},
     dispose(){dead=true;pause();cleanup.forEach(fn=>fn());scene.dispose();
       for(const media of [track,shot])if(media){media.removeAttribute('src');media.load()}
     }};
 }
 w.FieldPlayer={html,mount};
})(window,document);
