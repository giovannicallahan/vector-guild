/* The arrival sequence lives only while its modal is open. The first frame
   is an orbital view of the Einstein–Rosen bridge, even without WebGL. */
(function (w) {
  'use strict';
  const hello='Welcome to Mira’s Cosmos, traveller.';
  const line='I’m Mira, your navigator. Pick a universe and let’s fly.';
  // Keep the original performance. Start in the pause after the old title,
  // just before “I’m Mira”, on first playback and every replay.
  const clipStart=2.8;
  const duration=5800,prelude=3200;

  function create(dialog,{finish,bridgeOnly=false,story=''}) {
    const reduce=w.matchMedia('(prefers-reduced-motion: reduce)');
    const display=()=>w.VGRadio?.display?.()||{};
    const reduced=()=>reduce.matches||!!display().reduced;
    const effects=()=>w.VGFeel?.get?.().sound!==false;
    const ready=w.MCFlightDeck?.cadence?.();
    dialog.classList.add('mc-welcome','mc-cinema');
    dialog.removeAttribute('aria-labelledby');
    dialog.setAttribute('aria-label','Welcome to Mira’s Cosmos');
    dialog.innerHTML=`
      <div class="mcw-sky" aria-hidden="true"></div>
      <div class="mcw-orbit" aria-hidden="true">
        <div class="mcw-stills"><div class="mcw-rim"></div><img src="orbit/surveyor.webp" alt=""></div>
      </div>
      <div class="mcw-title" aria-hidden="true">
        <strong>Mira’s Cosmos</strong>
      </div>
      <div class="mcw-tools">
        <button type="button" class="mcw-audio" data-quiet>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="mcw-waves" d="M16 9q3 3 0 6m3-9q6 6 0 12"/><path class="mcw-off" d="m16 10 5 5m0-5-5 5"/>
          </svg><span>Hear Mira</span>
        </button>
        <button class="mcw-skip" type="button" data-quiet>Skip
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="m5 6 9 6-9 6ZM18 6v12"/></svg>
        </button>
      </div>
      <div class="mcw-arrival" aria-hidden="true"><span>Einstein–Rosen bridge</span><div></div></div>
      ${bridgeOnly?'':`<section class="mcw-contact" hidden>
        <div class="mcw-feed"><img src="mira.jpg" alt="Mira, your navigator"></div>
        <div class="mcw-script">
          <div class="mc-label"><i aria-hidden="true"></i> <span class="mcw-status" role="status">Incoming transmission</span></div>
          <div class="mcw-copy" aria-live="polite"><h2 id="mc-greeting">${hello}</h2><p>${line}</p>${story?`<p class="mcw-story">${story}</p>`:''}</div>
          <button type="button" class="mc-land" data-quiet>Explore the universes <span aria-hidden="true">→</span></button>
        </div>
      </section>`}`;
    const find=s=>dialog.querySelector(s);
    if(!bridgeOnly)w.MCCopySave?.offer(find('.mcw-script'),'mcw-recover');
    const sky=find('.mcw-sky'),host=find('.mcw-orbit'),still=find('.mcw-stills');
    const contact=find('.mcw-contact')||{hidden:true},feed=find('.mcw-feed'),sound=find('.mcw-audio');
    const progress=find('.mcw-arrival div');
    const soundLabel=sound.querySelector('span');
    let takeoff=null,effect=null,audible=false;
    let alive=true,open=false,raf=0,scene=null,start=0,last=0,cut=0;
    let speaking=false,video=null,source='',serial=0,timer=0;
    const valid=()=>alive && open && dialog.open;
    const voiceEnabled=()=>w.MCMiraVoice?.get()!==false&&w.MCField?.volume?.()!==0;
    const status=find('.mcw-status');
    function finishNow() {
      if (!valid()) return;
      stop();
      finish();
    }
    find('.mcw-skip').onclick=finishNow;
    if(!bridgeOnly)find('.mc-land').onclick=finishNow;

    function silenceDrive() {
      effect?.stop();effect=null;
      audible=false;
    }
    function quiet(done=false) {
      silenceDrive();
      ++serial;
      clearTimeout(timer);
      if (video) {
        video.onerror=video.onended=video.onplaying=null;
        video.pause();video.removeAttribute('src');video.load();video.remove();video=null;
      }
      if(speaking)w.VGRadio?.duck(false);
      w.MCNarration?.release(quiet);
      speaking=false;
      sound.classList.remove('mcw-playing');
      soundLabel.textContent=done?'Hear again':'Hear Mira';
    }
    function play(silent=false) {
      if (!valid()) return;
      if (speaking) {quiet();return}
      if (!silent&&!voiceEnabled()) {
        status.textContent='Mira is muted. Check Sound after the introduction.';
        return;
      }
      if (video) quiet();
      transmit(false);
      speaking=!silent;
      const id=++serial;
      status.textContent='Incoming transmission';
      if (!silent) {
        w.MCNarration?.claim(quiet);
        w.VGRadio?.duck(true);
        sound.classList.add('mcw-playing');
        soundLabel.textContent='Mute';
      }
      const clip=video=document.createElement('video');
      clip.playsInline=true;clip.defaultMuted=silent;clip.muted=silent;
      clip.volume=w.MCField?.volume?.()??1;
      clip.poster='mira.jpg';
      clip.setAttribute('aria-label','A message from Mira');
      clip.disablePictureInPicture=true;
      clip.onended=()=>{if (id===serial) quiet(!silent)};
      clip.onplaying=()=>{
        if (video!==clip) return;
        clearTimeout(timer);
        clip.style.opacity='1';
      };
      const fallback=error=>{
        if (video!==clip || serial!==id || !valid()) return;
        quiet();
        if(error?.name==='NotAllowedError'||error?.name==='SecurityError'){
          status.textContent='Tap Hear Mira to listen';
        }else{
          status.textContent='Recording unavailable · Read below';
          soundLabel.textContent='Retry Mira';
        }
      };
      clip.style.opacity='0';
      clip.onerror=fallback;
      feed.append(clip);
      timer=setTimeout(fallback,3500);
      try {
        clip.src=source;
        clip.currentTime=clipStart;
        clip.play()?.catch(fallback);
      } catch (error) {fallback()}
    }
    function toggleFlight() {
      if (!valid() || !contact.hidden) return;
      if (sound.classList.contains('mcw-silent')) {launch(performance.now());return;}
      if (audible) silenceDrive();
      else {
        audible=true;
        // Audio device setup can take a noticeable fraction of a second on
        // phones. Begin the approach after the first cue has been scheduled.
        const progress=takeoff===null?0:(performance.now()-takeoff)/duration;
        if (effects())effect=w.MCBridge?.sound?.(progress,duration/1000);
        if (takeoff===null) launch(performance.now());
      }
      sound.classList.toggle('mcw-playing',audible);
      soundLabel.textContent=audible?'Mute':'Sound on';
    }
    sound.onclick=()=>contact.hidden?toggleFlight():play();
    function launch(now) {
      if (takeoff!==null || !valid() || !contact.hidden) return;
      takeoff=now;
      dialog.classList.add('mcw-inflight');
      soundLabel.textContent=audible?'Mute':'Sound on';
      clearTimeout(cut);
      cut=setTimeout(transmit,duration);
    }

    function release() {
      cancelAnimationFrame(raf);raf=0;
      scene?.release();scene=null;
    }
    function transmit(autoplay=true) {
      if (!valid() || !contact.hidden) return;
      clearTimeout(cut);
      cancelAnimationFrame(raf);
      if (bridgeOnly) {finishNow();return;}
      const voiced=audible&&voiceEnabled()&&!document.hidden;
      silenceDrive();
      sound.classList.remove('mcw-playing','mcw-silent');
      soundLabel.textContent='Hear Mira';
      sound.hidden=false;
      contact.hidden=false;
      dialog.classList.add('mcw-linked');
      dialog.setAttribute('aria-describedby','mc-greeting');
      cut=setTimeout(release,reduced()?0:400);
      // Without the launch gesture, offer a silent preview. On devices
      // blocking delayed playback, the existing Hear Mira button can retry.
      if (autoplay && !reduced() && !document.hidden && (voiced || source)) play(!voiced);
    }
    function animate(now) {
      if (!valid() || !contact.hidden) return;
      if (takeoff===null && now-start>=prelude) launch(now);
      const elapsed=takeoff===null?0:Math.max(0,now-takeoff);
      if (elapsed>=duration) {transmit();return}
      // Throttle the live bridge only. Contact and its recorded greeting
      // remain on their original clocks, including when frames are skipped.
      const rate=scene&&display().detail!=='low'?60:30;
      if (!document.hidden && (ready?ready(now,rate,30,!last):now-last>31)) {
        const delta=last?now-last:0;
        last=now;
        progress.style.transform='scaleX('+(elapsed/duration)+')';
        try {scene?.frame((now-start)/1000,elapsed/duration,delta)} catch (error) {release()}
      }
      raf=requestAnimationFrame(animate);
    }
    function show() {
      if (!alive || open) return;
      open=true;
      source=w.MCMiraClip||'orbit/mira-welcome.mp4';
      takeoff=null;
      const canPlay=effects()&&!!(w.AudioContext||w.webkitAudioContext);
      sound.classList.toggle('mcw-silent',!canPlay);
      sound.hidden=false;
      soundLabel.textContent=canPlay?'Launch with sound':'Launch';
      dialog.classList.remove('mcw-linked','mcw-inflight');
      dialog.removeAttribute('aria-describedby');
      contact.hidden=true;
      progress.style.transform='scaleX(0)';
      if (reduced()) {transmit();return}
      start=performance.now();last=0;
      cut=setTimeout(()=>launch(performance.now()),prelude);
      // Let Skip and the fallback paint before compiling the bridge shader.
      raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(()=>{
        if (!valid() || !contact.hidden) return;
        try {
          if (!sky.firstChild && w.MCDeepSpace) sky.append(w.MCDeepSpace.build(0,940,530));
        } catch (error) { /* CSS starlight stays visible. */ }
        try {scene=w.MCBridge?.stage(host,still,sky.firstChild,display())} catch (error) { /* Use the stills. */ }
        // Give the launch control a full prelude even on slow initialisation.
        if (takeoff===null) {
          clearTimeout(cut);
          start=performance.now();
          cut=setTimeout(()=>launch(performance.now()),prelude);
        }
        animate(performance.now());
      })});
    }
    function stop() {
      open=false;
      clearTimeout(cut);
      quiet();release();
    }
    function hide(){
      if (!document.hidden) return;
      if (video || speaking) quiet();
      if (audible) {
        silenceDrive();
        sound.classList.remove('mcw-playing');
        soundLabel.textContent='Sound on';
      }
    }
    function preference(){
      if (reduced()) {
        if (video && !speaking) quiet();
        transmit();
      }
    }
    function mute(){if(!voiceEnabled()&&speaking)quiet()}
    // Android's text size setting also enlarges viewport units. Keep the
    // one-line title inside the screen without shrinking anything else.
    const word=find('.mcw-title strong');
    function fit(){
      if(!alive||!word.isConnected)return;
      word.style.zoom='';
      const wide=word.scrollWidth,room=word.clientWidth*.94;
      const range=document.createRange();range.selectNodeContents(word);
      const text=Math.max(range.getBoundingClientRect().width,wide>word.clientWidth?wide:0);
      if(room&&text>room)word.style.zoom=String(room/text);
      // The launch button can grow over the line below it. The line returns in flight.
      const line=find('.mcw-arrival'),a=line.getBoundingClientRect(),b=find('.mcw-audio').getBoundingClientRect();
      line.classList.toggle('mcw-tight',a.top<b.bottom&&b.top<a.bottom&&a.left<b.right&&b.left<a.right);
    }
    requestAnimationFrame(fit);document.fonts?.ready.then(fit);
    w.addEventListener('resize',fit);
    w.addEventListener('mc-mira-voice',mute);
    w.addEventListener('mc-field-mix',mute);
    w.addEventListener('pagehide',stop);
    document.addEventListener('visibilitychange',hide);
    reduce.addEventListener?.('change',preference);
    w.addEventListener('mc-display',preference);
    return {show,stop,destroy(){
      alive=false;stop();
      w.removeEventListener('resize',fit);
      w.removeEventListener('mc-mira-voice',mute);
      w.removeEventListener('mc-field-mix',mute);
      w.removeEventListener('pagehide',stop);
      document.removeEventListener('visibilitychange',hide);
      reduce.removeEventListener?.('change',preference);
      w.removeEventListener('mc-display',preference);
      dialog.replaceChildren();
    }};
  }
  w.MCWelcome={create};
})(window);
