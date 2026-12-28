/* Mira's AAC clock drives 3D, diagrams and captions. The live experiment
   remains usable if either an establishing shot or a spoken track fails. */
(function(w,d){
 'use strict';
 const V=w.FieldVisuals,E=V.esc;
 const fmt=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
 const clip=id=>id==='M19'?['pond',0,'field']:id==='M16'?['orchard',8,'field']:w.PlanetLessons?.[id]?.clip?[w.PlanetLessons[id].clip,0,'worlds']:null;
 const pct=t=>Math.min(100,Math.max(0,t*6.25));
 const stills=m=>(m.lines||w.FieldVoice[m.id]).map((v,i)=>`<li><button type="button" data-seek="${i*4}"><b>${fmt(i*4)}</b> ${E(v)}</button></li>`).join('');
 function html(m){
   return `<section class="fl-movie" aria-label="Observatory">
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
     <details class="fl-script"><summary>Transcript and stills</summary><ol>${stills(m)}</ol></details>
    </section>`;
 }
 function mount(host,m){
   const $=selector=>host.querySelector(selector),movie=$('.fl-movie'),stage=$('.fl-stage');
   const scene=V.mount(stage,m),lines=m.lines||w.FieldVoice[m.id];
   const track=d.createElement('audio'),shot=$('.fl-shot'),ref=clip(m.id),reduced=w.matchMedia('(prefers-reduced-motion: reduce)');
   const range=$('.fl-controls input'),play=$('.fl-play'),stamp=$('.fl-stamp'),warning=$('.fl-warning');
   let time=0,playing=false,frame=0,mode='intro',caption=-1,sourceOK=true,fail=false,origin=0,dead=false,session=0,timer,last;
   const defaults=Object.fromEntries(m.controls.map(c=>[c.id,c.initial]));
   const initial=m.experiment(defaults);
   const cleanup=[];
   const listen=(el,name,fn)=>{el.addEventListener(name,fn);cleanup.push(()=>el.removeEventListener(name,fn))};
   const message=txt=>{warning.textContent=txt;warning.hidden=!txt};
   const silent=()=>!w.MCMiraVoice.get()||!w.MCField.volume();
   function sync(){
     track.volume=w.MCField.volume();track.muted=silent();
     if(!fail)message(silent()?'Mira is muted. Use Sound to hear the narration.':'');
   }
   function controls(){
     play.textContent=playing?'Ⅱ Pause':time>=15.99?'↻ Replay':time>0?'▶ Resume':'▶ Play';
     play.setAttribute('aria-label',playing?'Pause film':time>=15.99?'Replay film':time>0?'Resume film':'Play film');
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
     if(dead||Math.min(w.innerWidth,w.innerHeight)>520||Math.max(w.innerWidth,w.innerHeight)<520)return;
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
     session++;playing=false;cancelAnimationFrame(frame);clearTimeout(timer);track.pause();shot?.pause();controls();
   }
   function seek(t){
     pause();time=Math.max(0,Math.min(16,t));mode='intro';render(true);controls();
   }
   function tick(){
     if(!playing||dead)return;
     time=Math.min(16,fail?(performance.now()-origin)/1000:track.currentTime);
     render();
     if(time>=16){pause();return}
     frame=requestAnimationFrame(tick);
   }
   function fallback(){
     if(dead||!playing||fail)return;
     fail=true;clearTimeout(timer);track.pause();origin=performance.now()-time*1000;
     message('Voice unavailable. The film continues with captions. Pause and resume to retry.');
   }
   async function start(){
     if(playing){pause();return}
     if(time>=15.99)time=0;
     w.MCNarration?.stop();w.MCField.stop();
     const id=++session;
     if(fail){track.load();fail=false}
     mode='intro';caption=-1;sync();playing=true;controls();
     try{track.currentTime=time}catch{}
     render(true);frame=requestAnimationFrame(tick);
     timer=setTimeout(fallback,3500);
     try{await track.play();if(id===session)clearTimeout(timer)}
     catch(e){if(id===session)fallback()}
   }
   play.onclick=start;
   $('.fl-prev').onclick=()=>seek(Math.max(0,Math.ceil(time/4)-1)*4);
   $('.fl-next').onclick=()=>seek((V.cue(time)+1)*4);
   for(const el of movie.querySelectorAll('[data-seek]'))el.onclick=()=>seek(+el.dataset.seek);
   range.oninput=()=>seek(+range.value);
   listen(track,'ended',()=>{if(playing){time=16;render(true);pause()}});
   listen(track,'error',fallback);
   listen(track,'waiting',()=>{if(playing&&!fail){clearTimeout(timer);timer=setTimeout(fallback,3500)}});
   listen(track,'playing',()=>clearTimeout(timer));
   listen(w,'mc-mira-voice',sync);listen(w,'mc-field-mix',sync);
   listen(w,'pagehide',pause);listen(d,'visibilitychange',()=>{if(d.hidden)pause()});
   listen(d.querySelector('#mc-sound'),'click',pause);
   listen(reduced,'change',()=>{if(mode==='intro')render(true);else if(last)observe(...last)});
   if(shot){
     // Android WebView otherwise paints its default play bitmap until
     // the first play. Keep the same first frame as the silent local clip.
     shot.poster='films/'+ref[2]+'/'+ref[0]+'.jpg';
     shot.muted=true;
     listen(shot,'loadeddata',filmPlate);
     listen(shot,'error',()=>{sourceOK=false;shot.style.opacity=0});
     shot.src='films/'+ref[2]+'/'+ref[0]+'.mp4';
   }
   track.preload='metadata';track.src=(m.lines?'films/worlds/':'films/field/')+m.id+'.m4a';sync();render(true);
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
