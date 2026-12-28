/* Shared animated lesson player for campaign missions and short voyages.
   No network APIs or audio processing required for file:// and the WebView. */
(function (root) {
  'use strict';

  function clock(time) {
    const s = Math.floor(time);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function mount({ audio, button, voice, realm, id, title, transcript, onStop, onError }) {
    const card = button.closest('.mission-mentor');
    const heading = card.previousElementSibling?.id === 'mission-title' ? card.previousElementSibling : null;
    const actions = button.parentElement, body = actions.parentElement;
    const world = root.VGHacks?.worlds?.find(w => w[3].includes(realm)) || ['math', 'Mathematics'];
    const reduced = root.matchMedia?.('(prefers-reduced-motion: reduce)');
    const doc = card.ownerDocument;
    const active = [];
    function listen(target, type, fn) {
      if (!target?.addEventListener) return;
      target.addEventListener(type, fn);
      active.push(() => target.removeEventListener(type, fn));
    }
    function make(tag, cls, parent, text) {
      const el = doc.createElement(tag);
      el.className = cls;
      if (text) el.textContent = text;
      if (parent) parent.appendChild(el);
      return el;
    }
    function control(name, label, click) {
      const el = make('button', 'mb-' + name, null, label);
      el.type = 'button';
      listen(el, 'click', click);
      actions.insertBefore(el, button);
      return el;
    }

    const stage = make('div', 'mb-stage');
    const reduceMotion = () => reduced?.matches || root.VGRadio?.display?.().reduced;
    const planet = make('img', 'mb-world', stage);
    planet.alt = '';
    planet.src = 'orbit/' + world[0] + '.webp';
    const ring = make('div', 'mb-ring', stage);
    const portrait = make('div', 'mb-portrait', ring);
    const photo = make('img', 'mb-photo', portrait);
    photo.alt = '';
    photo.src = 'mira.jpg';
    const info = make('div', 'mb-info', stage);
    const top = make('div', 'mb-top', info);
    const channel = make('div', 'mb-channel', top, 'Mira');
    make('span', 'mb-place', channel, ' · ' + world[1]);
    const restoreVoice = voice && doc.activeElement === voice;
    if (voice) top.appendChild(voice);
    const name = make('div', 'mb-name', info);
    name.setAttribute('aria-hidden', 'true');
    make('span', 'mb-lesson', name, title);
    const time = make('div', 'mb-time', info);
    const track = make('div', 'mb-track', time);
    const fill = make('div', 'mb-fill', track);
    const timer = make('span', 'mb-clock', time);
    const text = make('p', 'mb-transcript', body, transcript);
    text.id = 'mira-transcript';
    text.hidden = true;
    body.insertBefore(stage, actions);

    let destroyed = false, motion = null;
    function toggle() {
      if (!audio.paused) { audio.pause(); return; }
      resume();
    }
    function resume() {
      try { audio.play()?.catch(onError); } catch (e) { onError(e); }
    }
    function replay() {
      try { audio.currentTime = 0; } catch (_) { return; }
      if (audio.paused) resume();
      progress();
    }
    function jump() {
      if (!(audio.duration > 0)) return;
      const target = audio.currentTime + 10;
      if (target >= audio.duration) { onStop(); return; }
      try { audio.currentTime = target; } catch (e) { skip.disabled = true; }
    }
    function showText() {
      text.hidden = !text.hidden;
      read.setAttribute('aria-expanded', String(!text.hidden));
    }
    const pause = control('pause', 'Pause', toggle);
    const skip = control('skip', '+10 s', jump);
    skip.setAttribute('aria-label', 'Skip forward 10 seconds');
    const again = control('again', 'Replay', replay);
    again.setAttribute('aria-label', 'Replay Mira from the start');
    const read = control('read', 'Text', showText);
    read.setAttribute('aria-label', 'Text of this briefing');
    read.setAttribute('aria-expanded', 'false');
    read.setAttribute('aria-controls', text.id);
    const stopHTML = button.innerHTML;
    button.innerHTML = '<span aria-hidden="true">■</span> Stop<span class="vg-sr-only"> narration</span>';

    function playback() {
      card.classList.toggle('mb-paused', audio.paused);
      pause.textContent = audio.paused ? 'Resume' : 'Pause';
    }
    function progress() {
      const now = audio.currentTime || 0, end = audio.duration;
      const known = Number.isFinite(end) && end > 0;
      skip.disabled = !known;
      timer.textContent = clock(now) + (known ? ' / ' + clock(end) : '');
      fill.style.transform = 'scaleX(' + (known ? Math.min(1, now / end) : 0) + ')';
    }
    function attachPortrait() {
      try { motion?.destroy(); } catch (e) {}
      motion = null;
      progress();
      const still = !!reduceMotion();
      card.classList.toggle('mb-reduced', still);
      if (still) return;
      try {
        motion = root.MCMiraMotion?.mount(portrait, {realm, id, reducedMotion:false});
        motion?.ready?.catch(() => {});
        motion?.play(audio);
      } catch (e) { /* The original Mira portrait remains underneath. */ }
    }
    card.dataset.mbWorld = world[0];
    card.classList.add('mb-playing');
    // The visible title moves into the player. Keep the dialog's accessible name.
    heading?.classList.add('mb-heading');
    for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked']) listen(audio, event, progress);
    for (const event of ['play', 'pause']) listen(audio, event, playback);
    listen(reduced, 'change', attachPortrait);
    listen(root, 'mc-display', attachPortrait);
    attachPortrait();
    if (restoreVoice) voice.focus({preventScroll:true});

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      active.forEach(off => off());
      try { motion?.destroy(); } catch (e) {}

      const controls = [pause, skip, again, read];
      const voiceFocused = voice && doc.activeElement === voice;
      const restoreFocus = controls.includes(doc.activeElement);
      // Preserve the answer's position when the learner has scrolled past us.
      const dialog = card.closest('dialog');
      const stageBelow = card.nextElementSibling;
      const before = stageBelow?.getBoundingClientRect().top;
      const offscreen = dialog && before <= dialog.getBoundingClientRect().top + 60;
      if (voice) actions.appendChild(voice);
      for (const el of [stage, text, ...controls]) el.remove();
      card.classList.remove('mb-playing', 'mb-paused', 'mb-reduced');
      heading?.classList.remove('mb-heading');
      delete card.dataset.mbWorld;
      button.innerHTML = stopHTML;
      if (restoreFocus && button.isConnected) button.focus({preventScroll:true});
      if (voiceFocused) voice.focus({preventScroll:true});
      if (offscreen) dialog.scrollTop += stageBelow.getBoundingClientRect().top - before;
    }
    return { destroy };
  }

  // The device reader is an explicit accessibility action, separate from
  // Mira's player. Only local voices are eligible, never a remote service.
  function transcriptPanel(doc,status,transcript,read){
    if(!doc?.createElement||!status?.parentElement?.insertBefore)return {};
    const make=(tag,text)=>{
      const node=doc.createElement(tag);
      node.textContent=text;
      return node;
    };
    const panel=make('details',''),text=make('p',transcript);
    panel.className='mb-reader';
    panel.appendChild(make('summary','Read transcript'));
    panel.appendChild(text);
    let reader;
    if(typeof root.AndroidSpeech?.speak==='function'||(root.speechSynthesis&&root.SpeechSynthesisUtterance)){
      reader=make('button','Read with device voice');
      reader.type='button';
      reader.onclick=read;
      panel.appendChild(reader);
    }
    status.parentElement.insertBefore(panel,status);
    return {panel,reader};
  }

  // Playback belongs to one lesson. Keep the retry and transcript available
  // after an interrupted or failed load. Ignore callbacks from earlier tries.
  const introduced = new Set();
  function bind({button, status, voice, realm, id, title, transcript, src, autoplay, onListen, textOnly=false}) {
    const doc=button.ownerDocument;
    const enabled=()=>root.MCMiraVoice?.get()!==false;
    const channel=()=>root.MCNarration;
    const key=realm+'/'+id;
    let active=null,destroyed=false,played=false,readerStop=null,missing=false;
    const {panel,reader}=transcriptPanel(doc,status,transcript,readDevice);
    function stop(){active?.();readerStop?.()}
    function resting(){
      button.hidden=textOnly;
      button.innerHTML=missing?'<span aria-hidden="true">↻</span> Retry Mira':
        played?'<span aria-hidden="true">↻</span> Replay Mira':'<span aria-hidden="true">▶</span> Hear Mira';
    }
    function preference(){
      if(!enabled()){
        stop();
        if(!missing)status.textContent='';
        button.classList.toggle('mb-needs-tap',false);
      }
      if(!voice)return;
      voice.hidden=textOnly||!root.MCMiraVoice;
      voice.textContent=enabled()?'Voice on':'Voice off';
      voice.setAttribute('aria-pressed',String(enabled()));
      voice.title='Play Mira automatically on new lessons';
    }
    function readDevice(){
      if(destroyed||doc?.hidden||!reader||!reader.isConnected)return;
      if(readerStop){readerStop();return}
      stop();
      let utterance,token;
      function done(failed=false){
        if(readerStop!==cancel)return;
        readerStop=null;
        channel()?.release(cancel);
        if(root.MCMiraSpeechDone===ended)root.MCMiraSpeechDone=null;
        root.VGRadio?.duck(false);
        reader.textContent='Read with device voice';
        status.textContent=failed?'Local device reader unavailable. The transcript is still available.':'';
      }
      function ended(request,failed){if(request===token)done(failed)}
      function cancel(){
        done();
        if(utterance){
          utterance.onend=utterance.onerror=null;
          root.speechSynthesis.cancel();
        }else if(token!=null)root.AndroidSpeech?.stop?.();
      }
      readerStop=cancel;channel()?.claim(cancel);
      reader.textContent='Stop device reader';
      status.textContent='Reading with the device voice.';
      try{
        if(typeof root.AndroidSpeech?.speak==='function'){
          token=root.AndroidSpeech.speak(transcript);
          root.MCMiraSpeechDone=ended;
        }else{
          const available=root.speechSynthesis.getVoices().filter(v=>v.localService&&/^en([-_]|$)/i.test(v.lang));
          const local=available.find(v=>v.default)||available[0];
          if(!local){done(true);return}
          utterance=new root.SpeechSynthesisUtterance(transcript);
          utterance.voice=local;utterance.lang=local.lang;
          utterance.onend=()=>done();
          utterance.onerror=()=>done(true);
          root.speechSynthesis.speak(utterance);
        }
        if(readerStop===cancel){root.VGRadio?.duck(true);onListen?.()}
      }catch{done(true)}
    }
    function unavailable(){
      missing=true;resting();
      if(panel){panel.hidden=false;panel.open=true}
      status.textContent='Recording unavailable. Read the transcript or retry Mira.'+(panel?'':' '+transcript);
    }
    function play(){
      if(destroyed||textOnly||active||doc?.hidden||button.isConnected===false)return;
      readerStop?.();
      if(!src||typeof root.Audio!=='function'){unavailable();return}
      let audio,view,timer;
      const current=()=>active===finish&&!destroyed;
      function finish(){
        if(!current())return;
        active=null;
        root.clearTimeout?.(timer);
        channel()?.release(finish);
        if(audio){
          audio.onended=audio.onerror=audio.onplaying=audio.onpause=audio.onwaiting=null;
          try{view?.destroy()}catch{}
          audio.pause();
          audio.removeAttribute?.('src');audio.load?.();
        }
        root.VGRadio?.duck(false);
        if(panel)panel.hidden=false;
        status.textContent='';resting();
      }
      function started(){
        if(!current())return;
        root.clearTimeout?.(timer);
        root.VGRadio?.duck(true);
        if(!played)onListen?.();
        played=true;
      }
      function failed(error){
        if(!current())return;
        if(error?.name==='AbortError'&&audio?.paused)return;
        finish();
        if(error?.name==='NotAllowedError'||error?.name==='SecurityError'){
          button.classList.toggle('mb-needs-tap',true);
          status.textContent=played?'Tap Replay Mira to listen again.':'Tap Hear Mira to start the lesson.';
        }else unavailable();
      }
      function waiting(){
        root.clearTimeout?.(timer);
        timer=root.setTimeout?.(failed,12000);
      }
      missing=false;
      button.classList.toggle('mb-needs-tap',false);
      active=finish;channel()?.claim(finish);
      button.innerHTML='<span aria-hidden="true">■</span> Stop narration';
      status.textContent='Mira is explaining your mission.';
      // Classic briefings stream on demand. The original Pages site serves
      // the identical recordings. Android and local builds use their own files.
      const loc=root.location;
      const standalone=['mirascosmos.space','www.mirascosmos.space'].includes(loc?.hostname)||
        (loc?.hostname==='giovannicallahan.github.io'&&loc.pathname.startsWith('/miras-cosmos/'));
      const recording=standalone&&src.startsWith('voice/')?
        'https://giovannicallahan.github.io/vector-guild/'+src:src;
      try{audio=new root.Audio(recording)}catch{failed();return}
      audio.onended=finish;
      audio.onerror=failed;
      audio.onplaying=started;
      audio.onwaiting=waiting;
      audio.onpause=()=>{if(current()){root.clearTimeout?.(timer);root.VGRadio?.duck(false)}};
      try{
        view=root.MCMiraBriefing.mount({audio,button,voice,realm,id,title,transcript,onStop:finish,onError:failed});
        if(panel)panel.hidden=true;
      }catch{} // A still portrait and the transcript are sufficient.
      waiting();
      try{audio.play()?.catch(failed)}catch(e){failed(e)}
    }
    function hide(){if(doc?.hidden)stop()}
    function destroy(){
      if(destroyed)return;
      stop();destroyed=true;
      root.removeEventListener?.('mc-mira-voice',preference);
      root.removeEventListener?.('pagehide',stop);
      doc?.removeEventListener?.('visibilitychange',hide);
      button.onclick=null;
      if(reader)reader.onclick=null;
      panel?.remove();
      if(voice)voice.onclick=null;
    }
    resting();
    button.onclick=()=>active?stop():play();
    if(voice)voice.onclick=()=>{
      const enable=!enabled();
      root.MCMiraVoice?.set(enable);preference();if(enable)play();
    };
    root.addEventListener?.('mc-mira-voice',preference);
    root.addEventListener?.('pagehide',stop);
    doc?.addEventListener?.('visibilitychange',hide);
    preference();
    if(textOnly){
      if(!panel)status.textContent=transcript;
    }else if(!src||typeof root.Audio!=='function')unavailable();
    else if(autoplay&&enabled()&&!introduced.has(key)&&!doc?.hidden){
      introduced.add(key);play();
    }
    return {stop,destroy};
  }

  // Voyage lessons share one recorded concept over Learn, Apply and Challenge.
  function lesson(host, {realm, id, title, autoplay, onListen}) {
    const transcript = root.MCVoyageLines?.[realm + '/' + id];
    if (!host || !transcript) return null;
    host.classList.add('mission-mentor', 'mb-voyage');
    host.innerHTML = '<img class="mira-portrait" src="mira.jpg" alt="">' +
      '<div class="mira-text"><div class="mira-actions">' +
      '<button type="button" id="narrate">Hear Mira</button>' +
      '<button type="button" class="mb-voice" hidden>Voice on</button>' +
      '</div><p class="narration-status" aria-live="polite"></p></div>';
    return bind({realm, id, title, transcript, autoplay, onListen,
      src:'voice/voyages/' + realm + '/' + id + '.m4a',
      button:host.querySelector('#narrate'), status:host.querySelector('.narration-status'),
      voice:host.querySelector('.mb-voice')});
  }
  root.MCMiraBriefing = {mount, bind, lesson};
})(window);
