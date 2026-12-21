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

  function miraVoice() {
    try {
      const vs = root.speechSynthesis.getVoices().filter(v=>/^en([-_]|$)/i.test(v.lang));
      if (!vs.length) return null;
      const woman = /samantha|ava|allison|susan|zoe|joelle|nicky|noelle|karen|moira|serena|tessa|fiona|victoria|kate|stephanie|martha|aria|jenny|michelle|sonia|libby|natasha|emma|zira|hazel|female|woman/i;
      const man = /\b(alex|daniel|fred|tom|aaron|arthur|oliver|rishi|gordon|evan|nathan|reed|rocko|eddy|grandpa|ralph|albert|junior|guy|ryan|david|mark|george|james|male)\b/i;
      const score = v => (woman.test(v.name)?100:0) +
        (man.test(v.name)&&!/female/i.test(v.name)?-100:0) +
        (/natural|neural|premium|enhanced|siri/i.test(v.name)?40:0) +
        (/google us english/i.test(v.name)?60:0) +
        (/en[-_]us/i.test(v.lang)?10:0) +
        (v.localService?5:0) -
        (/compact|novelty|eloquence/i.test(v.name)?50:0);
      const best = vs.slice().sort((a,b) => score(b)-score(a))[0];
      return score(best) >= 60 ? best : null;
    } catch (_) { return null; }
  }

  // Playback belongs to one lesson. Keep the small replay button mounted
  // after stopping, and discard late callbacks when the player moves on.
  const introduced = new Set();
  function bind({button, status, voice, realm, id, title, transcript, src, autoplay, onListen}) {
    const doc = button.ownerDocument;
    const native = typeof root.AndroidSpeech?.speak === 'function';
    const browser = root.speechSynthesis && typeof root.SpeechSynthesisUtterance === 'function';
    const recorded = src && typeof root.Audio === 'function';
    const enabled = () => root.MCMiraVoice?.get() !== false;
    const key = realm + '/' + id;
    let active = null, destroyed = false, played = false;
    if (!recorded && !native && !browser) {
      button.hidden = true;
      if (voice) voice.hidden = true;
      status.textContent = 'Voice unavailable on this device. Read Mira’s method below.';
      return null;
    }
    function stop() { active?.(); }
    function resting() {
      button.innerHTML = played ? '<span aria-hidden="true">↻</span> Replay Mira' :
        '<span aria-hidden="true">▶</span> Hear Mira';
    }
    function preference() {
      if (!enabled()) {
        stop();
        status.textContent = '';
        button.classList.toggle('mb-needs-tap', false);
      }
      if (!voice) return;
      voice.textContent = enabled() ? 'Voice on' : 'Voice off';
      voice.setAttribute('aria-pressed', String(enabled()));
      voice.title = 'Play Mira automatically on new lessons';
    }
    function speak() {
      if (destroyed || active || doc?.hidden || button.isConnected === false) return;
      let audio, view, utterance, token, onDevice = false;
      const current = () => active === finish && !destroyed;
      function release() {
        if (!audio) return;
        const a = audio;
        audio = null;
        a.onended = a.onerror = a.onplaying = a.onpause = null;
        try { view?.destroy(); } catch (_) {}
        a.pause();
      }
      function finish() {
        active = null;
        release();
        status.textContent = '';
        if (utterance) {
          utterance.onend = utterance.onerror = null;
          root.speechSynthesis.cancel();
        }
        if (onDevice) {
          root.MCMiraSpeechDone = null;
          try { root.AndroidSpeech?.stop?.(); } catch (_) {}
        }
        root.VGRadio?.duck(false);
        resting();
      }
      function ended() { if (current()) finish(); }
      function unavailable() {
        if (!current()) return;
        finish();
        status.textContent = 'Narration unavailable on this device. Read Mira’s briefing instead.';
      }
      function started() {
        if (!current()) return;
        root.VGRadio?.duck(true);
        if (!played) onListen?.();
        played = true;
      }
      function device() {
        if (!current()) return;
        if (native) try {
          token = root.AndroidSpeech.speak(transcript);
          onDevice = true;
          root.MCMiraSpeechDone = (request, failed) => {
            if (request !== token || !current()) return;
            root.MCMiraSpeechDone = null;
            onDevice = false;
            if (failed) unavailable(); else ended();
          };
          status.textContent = 'Using the device voice.';
          started();
          return;
        } catch (_) {}
        if (browser) try {
          const u = utterance = new root.SpeechSynthesisUtterance(transcript);
          const v = miraVoice();
          u.rate = .93;
          u.pitch = 1.06;
          if (v) { u.voice = v; u.lang = v.lang; }
          u.onend = ended;
          u.onerror = unavailable;
          root.speechSynthesis.speak(u);
          status.textContent = 'Using the device voice.';
          started();
          return;
        } catch (_) {}
        unavailable();
      }
      function failed(error) {
        if (!current() || !audio) return;
        // Pressing Pause while play() is pending can reject its promise.
        if (error?.name === 'AbortError' && audio.paused) return;
        if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') {
          // A browser may require a tap on this page, especially after an
          // inter-page launch. Do not substitute a different voice for Mira.
          finish();
          button.classList.toggle('mb-needs-tap', true);
          status.textContent = played ? 'Tap Replay Mira to listen again.' : 'Tap Hear Mira to start the lesson.';
          return;
        }
        release();
        device();
      }
      button.classList.toggle('mb-needs-tap', false);
      active = finish;
      button.innerHTML = '<span aria-hidden="true">■</span> Stop narration';
      status.textContent = 'Mira is explaining your mission.';
      if (!recorded) { device(); return; }
      try { audio = new root.Audio(src); } catch (_) { device(); return; }
      audio.onended = ended;
      audio.onerror = failed;
      audio.onplaying = started;
      audio.onpause = () => { if (current()) root.VGRadio?.duck(false); };
      try {
        view = root.MCMiraBriefing.mount({audio, button, voice, realm, id, title, transcript,
          onStop:ended, onError:failed});
      } catch (_) { /* Narration can continue without a visual layer. */ }
      try { audio.play()?.catch(failed); } catch (e) { failed(e); }
    }
    function hide() { if (doc?.hidden) stop(); }
    function destroy() {
      if (destroyed) return;
      stop();
      destroyed = true;
      root.removeEventListener?.('mc-mira-voice', preference);
      root.removeEventListener?.('pagehide', stop);
      doc?.removeEventListener?.('visibilitychange', hide);
      button.onclick = null;
      if (voice) voice.onclick = null;
    }
    resting();
    button.onclick = () => active ? stop() : speak();
    if (voice) {
      voice.hidden = !root.MCMiraVoice;
      voice.onclick = () => {
        const enable = !enabled();
        root.MCMiraVoice?.set(enable);
        preference();
        if (enable) speak();
      };
    }
    root.addEventListener?.('mc-mira-voice', preference);
    root.addEventListener?.('pagehide', stop);
    doc?.addEventListener?.('visibilitychange', hide);
    preference();
    if (autoplay && enabled() && !introduced.has(key) && !doc?.hidden) {
      introduced.add(key);
      speak();
    }
    return {stop, destroy};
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
