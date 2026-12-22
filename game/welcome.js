/* The arrival sequence lives only while its modal is open. The first frame
   is an orbital view of the Einstein–Rosen bridge, even without WebGL. */
(function (w) {
  'use strict';
  const hello='Welcome to Mira’s Cosmos, traveller.';
  const line='I’m Mira, your navigator. Pick a universe and let’s fly.';
  const message=hello+' '+line;
  // Keep the original performance. Start in the pause after the old title,
  // just before “I’m Mira”, on first playback and every replay.
  const clipStart=2.8;
  const duration=5800,prelude=3200;

  function create(dialog,{finish,bridgeOnly=false}) {
    const reduce=w.matchMedia('(prefers-reduced-motion: reduce)');
    const display=()=>w.VGRadio?.display?.()||{};
    const reduced=()=>reduce.matches||!!display().reduced;
    const effects=()=>w.VGFeel?.get?.().sound!==false;
    dialog.classList.add('mc-cinema');
    dialog.removeAttribute('aria-labelledby');
    dialog.setAttribute('aria-label','Welcome to Mira’s Cosmos');
    dialog.innerHTML=`
      <div class="mcw-sky" aria-hidden="true"></div>
      <div class="mcw-orbit" aria-hidden="true">
        <div class="mcw-stills"><div class="mcw-rim"></div><img src="orbit/surveyor.webp" alt=""></div>
      </div>
      <div class="mcw-title" aria-hidden="true">
        <div>Vector Guild</div><strong>Mira’s Cosmos</strong>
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
          <div class="mc-label"><i aria-hidden="true"></i> Incoming transmission</div>
          <div class="mcw-copy" aria-live="polite"><h2 id="mc-greeting">${hello}</h2><p>${line}</p></div>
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
    let speaking=false,video=null,source='',serial=0,timer=0,utterance=null;
    const valid=()=>alive && open && dialog.open;
    const voiceAvailable=()=>!!(w.AndroidSpeech?.speak || (w.speechSynthesis && w.SpeechSynthesisUtterance));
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
      if (speaking) {
        if (utterance) {
          utterance.onend=utterance.onerror=null;
          w.speechSynthesis?.cancel();utterance=null;
        } else w.AndroidSpeech?.stop?.();
        w.VGRadio?.duck(false);
      }
      speaking=false;
      sound.classList.remove('mcw-playing');
      soundLabel.textContent=done?'Hear again':'Hear Mira';
    }
    function speak(id) {
      if (id!==serial || !valid()) return;
      const end=()=>{if (serial===id) quiet(true)};
      try {
        if (w.AndroidSpeech?.speak) {
          w.AndroidSpeech.speak(message);
        } else if (voiceAvailable()) {
          const synth=w.speechSynthesis;
          const say=utterance=new w.SpeechSynthesisUtterance(message);
          const voices=synth.getVoices().filter(v=>/^en\b/i.test(v.lang));
          const favorite=voices.find(v=>/samantha|jenny|serena|female|zoe|libby|ava|karen|moira/i.test(v.name));
          const voice=favorite||voices.find(v=>v.default)||voices[0];
          if (voice) say.voice=voice;
          say.lang=voice?.lang||'en-US';say.rate=.97;
          say.onend=say.onerror=end;
          synth.speak(say);
        } else { end();sound.hidden=true;return; }
        timer=setTimeout(end,11500);
      } catch (error) { end(); }
    }
    function play(silent=false) {
      if (!valid()) return;
      if (speaking) {quiet();return}
      if (video) quiet();
      transmit(false);
      speaking=!silent;
      const id=++serial;
      if (!silent) {
        w.VGRadio?.duck(true);
        sound.classList.add('mcw-playing');
        soundLabel.textContent='Mute';
      }
      if (!source) {if(!silent)speak(id);return}
      const clip=video=document.createElement('video');
      clip.playsInline=true;clip.defaultMuted=silent;clip.muted=silent;
      clip.poster='mira.jpg';
      clip.setAttribute('aria-label','A message from Mira');
      clip.disablePictureInPicture=true;
      clip.onended=()=>{if (id===serial) quiet(!silent)};
      clip.onplaying=()=>{
        if (video!==clip) return;
        clearTimeout(timer);
        clip.style.opacity='1';
      };
      const fallback=()=>{
        if (video!==clip || serial!==id || !valid()) return;
        clearTimeout(timer);
        clip.onerror=clip.onended=clip.onplaying=null;
        clip.pause();clip.removeAttribute('src');clip.load();clip.remove();video=null;
        if (!silent) speak(id);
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
      const voiced=audible&&!document.hidden;
      silenceDrive();
      sound.classList.remove('mcw-playing','mcw-silent');
      soundLabel.textContent='Hear Mira';
      sound.hidden=!source&&!voiceAvailable();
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
      if (!document.hidden && now-last>31) {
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
      source=typeof w.MCMiraClip==='string'?w.MCMiraClip:'';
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
    document.addEventListener('visibilitychange',hide);
    reduce.addEventListener?.('change',preference);
    w.addEventListener('mc-display',preference);
    return {show,stop,destroy(){
      alive=false;stop();
      document.removeEventListener('visibilitychange',hide);
      reduce.removeEventListener?.('change',preference);
      w.removeEventListener('mc-display',preference);
      dialog.replaceChildren();
    }};
  }
  w.MCWelcome={create};
})(window);
