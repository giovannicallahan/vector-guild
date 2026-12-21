/* The arrival sequence lives only while its modal is open. The first frame
   uses the same ship and planet stills as the map, even without WebGL. */
(function (w) {
  'use strict';
  const hello='Welcome to MathCosmos, traveller.';
  const line='I’m Mira, your navigator. Pick a universe and let’s fly.';
  const message=hello+' '+line;
  const duration=4300;

  // A perspective flyby. Positions are aimed in screen coordinates so the
  // spacecraft stays clear of the title on both orientations of a phone.
  function flight(host,still) {
    const T=w.THREE;
    if (!T?.WebGLRenderer || !w.MCPlanet || !w.MCSurveyor || !w.MCFlightDeck) return null;
    const canvas=document.createElement('canvas');
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,300);
    const tangent=Math.tan(camera.fov*Math.PI/360);
    let renderer,ship,planet,disposed=false;
    function release() {
      if (disposed) return;
      disposed=true;
      still.hidden=false;
      canvas.removeEventListener('webglcontextlost',release);
      canvas.remove();
      const resources=new Set();
      scene.traverse(part=>{
        if (part.geometry) resources.add(part.geometry);
        if (part.isInstancedMesh) resources.add(part);
        for (const material of [].concat(part.material||[])) {
          if (material.map) resources.add(material.map);
          for (const u of Object.values(material.uniforms||{})) if (u?.value?.isTexture) resources.add(u.value);
          resources.add(material);
        }
      });
      resources.forEach(r=>r.dispose?.());
      renderer?.dispose();
      renderer?.forceContextLoss?.();
    }
    try {
      renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
      w.MCFlightDeck.lights(T,scene);
      planet=w.MCPlanet.build(T,0);
      scene.add(planet.object);
      ship=w.MCSurveyor.build(T);
      scene.add(ship.object);
      canvas.addEventListener('webglcontextlost',release);
      host.append(canvas);
    } catch (error) { release();return null; }

    function place(model,x,y,depth) {
      const height=2*depth*tangent;
      model.object.position.set((x-.5)*height*camera.aspect,(.5-y)*height,-depth);
    }
    function frame(elapsed) {
      if (disposed) return;
      const width=host.clientWidth,height=host.clientHeight;
      if (!width || !height) return;
      const aspect=width/height;
      const ratio=Math.min(1.75,w.devicePixelRatio||1,1180/Math.max(width,height));
      const pw=Math.round(width*ratio),ph=Math.round(height*ratio);
      if (canvas.width!==pw || canvas.height!==ph) {
        renderer.setSize(pw,ph,false);
        camera.aspect=aspect;camera.updateProjectionMatrix();
      }
      const t=elapsed/1000,p=Math.min(1,elapsed/duration),ease=p*p*(3-2*p);
      const portrait=aspect<1,bank=Math.sin(Math.PI*p),burn=Math.sin(Math.PI*p*p);
      // Real depth changes create the expanding horizon and receding vessel.
      planet.object.scale.setScalar(20);
      const edge=portrait ? .22 : .26;
      place(planet,.73+.07*ease,.585+.17*ease,10/(tangent*edge)*(1-.49*ease));
      planet.tick(t*1.7);
      const radius=Math.min(.325,aspect*(portrait?.355:.215));
      place(ship,(portrait?.32:.268)+.275*ease,.665-.18*ease-.043*bank,
        .5/(tangent*radius)*(1+.99*p*p));
      ship.object.rotation.set(.48+.31*bank,.42+.73*ease,.21+.39*bank-.09*ease,'ZXY');
      ship.tick(t,.43+.53*burn);
      renderer.render(scene,camera);
      still.hidden=true;
    }
    return {frame,release};
  }

  function create(dialog,{finish}) {
    const reduce=w.matchMedia('(prefers-reduced-motion: reduce)');
    dialog.classList.add('mc-cinema');
    dialog.removeAttribute('aria-labelledby');
    dialog.setAttribute('aria-label','Welcome to MathCosmos');
    dialog.innerHTML=`
      <div class="mcw-sky" aria-hidden="true"></div>
      <div class="mcw-orbit" aria-hidden="true">
        <div class="mcw-stills"><img src="orbit/math.webp" alt=""><img src="orbit/surveyor.webp" alt=""></div>
      </div>
      <div class="mcw-title" aria-hidden="true">
        <div>Vector Guild</div><strong>MathCosmos</strong>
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
      <div class="mcw-arrival" aria-hidden="true"><span>Earth orbit</span><div></div></div>
      <section class="mcw-contact" hidden>
        <div class="mcw-feed"><img src="mira.jpg" alt="Mira, your navigator"></div>
        <div class="mcw-script">
          <div class="mc-label"><i aria-hidden="true"></i> Incoming transmission</div>
          <div class="mcw-copy" aria-live="polite"><h2 id="mc-greeting">${hello}</h2><p>${line}</p></div>
          <button type="button" class="mc-land" data-quiet>Explore the universes <span aria-hidden="true">→</span></button>
        </div>
      </section>`;
    const find=s=>dialog.querySelector(s);
    const sky=find('.mcw-sky'),host=find('.mcw-orbit'),still=find('.mcw-stills');
    const contact=find('.mcw-contact'),feed=find('.mcw-feed'),sound=find('.mcw-audio');
    const progress=find('.mcw-arrival div');
    let alive=true,open=false,raf=0,scene=null,start=0,last=0,cut=0;
    let speaking=false,video=null,source='',serial=0,timer=0,utterance=null;
    const valid=()=>alive && open && dialog.open;
    const voiceAvailable=()=>!!(w.AndroidSpeech?.speak || (w.speechSynthesis && w.SpeechSynthesisUtterance));
    function finishNow() {
      if (!valid()) return;
      stop();
      finish();
    }
    find('.mcw-skip').onclick=find('.mc-land').onclick=finishNow;

    function quiet(done=false) {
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
      sound.querySelector('span').textContent=done?'Hear again':'Hear Mira';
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
        sound.querySelector('span').textContent='Mute';
      }
      if (!source) {speak(id);return}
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
      try {clip.src=source;clip.play()?.catch(fallback)} catch (error) {fallback()}
    }
    sound.onclick=()=>play();

    function release() {
      cancelAnimationFrame(raf);raf=0;
      scene?.release();scene=null;
    }
    function transmit(autoplay=true) {
      if (!valid() || !contact.hidden) return;
      clearTimeout(cut);
      cancelAnimationFrame(raf);
      contact.hidden=false;
      dialog.classList.add('mcw-linked');
      dialog.setAttribute('aria-describedby','mc-greeting');
      cut=setTimeout(release,reduce.matches?0:400);
      // The silent preview never starts a voice. Hear Mira opens a fresh
      // element synchronously on the tap so the entire greeting is audible.
      if (autoplay && source && !reduce.matches && !document.hidden) play(true);
    }
    function animate(now) {
      if (!valid() || !contact.hidden) return;
      const elapsed=now-start;
      if (elapsed>=duration) {transmit();return}
      if (!document.hidden && now-last>31) {
        last=now;
        progress.style.transform='scaleX('+(elapsed/duration)+')';
        try {scene?.frame(elapsed)} catch (error) {release()}
      }
      raf=requestAnimationFrame(animate);
    }
    function show() {
      if (!alive || open) return;
      open=true;
      source=typeof w.MCMiraClip==='string'?w.MCMiraClip:'';
      sound.hidden=!source&&!voiceAvailable();
      dialog.classList.remove('mcw-linked');
      dialog.removeAttribute('aria-describedby');
      contact.hidden=true;
      progress.style.transform='scaleX(0)';
      if (reduce.matches) {transmit();return}
      start=performance.now();last=0;
      cut=setTimeout(transmit,duration);
      // Allow the offline stills, skip button and title to paint before
      // compiling the planetary shader on older Android phones.
      raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(now=>{
        if (!valid() || !contact.hidden) return;
        try {
          if (!sky.firstChild && w.MCDeepSpace) sky.append(w.MCDeepSpace.build(0,940,530));
        } catch (error) { /* CSS starlight stays visible. */ }
        try {scene=flight(host,still)} catch (error) { /* Use the stills. */ }
        animate(now);
      })});
    }
    function stop() {
      open=false;
      clearTimeout(cut);
      quiet();release();
    }
    function hide(){if (document.hidden && (video || speaking)) quiet()}
    function preference(){
      if (reduce.matches) {
        if (video && !speaking) quiet();
        transmit();
      }
    }
    document.addEventListener('visibilitychange',hide);
    reduce.addEventListener?.('change',preference);
    return {show,stop,destroy(){
      alive=false;stop();
      document.removeEventListener('visibilitychange',hide);
      reduce.removeEventListener?.('change',preference);
      dialog.replaceChildren();
    }};
  }
  w.MCWelcome={create};
})(window);
