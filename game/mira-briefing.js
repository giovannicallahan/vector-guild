/* Inline, on-demand lesson briefing. app.js owns sound and interruption.
   No network APIs or audio processing required for file:// and the WebView. */
(function (root) {
  'use strict';

  function clock(time) {
    const s = Math.floor(time);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function mount({ audio, button, realm, id, title, transcript, onStop, onError }) {
    const card = button.closest('.mission-mentor');
    const heading = card.previousElementSibling;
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
    stage.setAttribute('aria-hidden', 'true');
    const planet = make('img', 'mb-world', stage);
    planet.alt = '';
    planet.src = 'orbit/' + world[0] + '.webp';
    const ring = make('div', 'mb-ring', stage);
    const portrait = make('div', 'mb-portrait', ring);
    const photo = make('img', 'mb-photo', portrait);
    photo.alt = '';
    photo.src = 'mira.jpg';
    const info = make('div', 'mb-info', stage);
    make('div', 'mb-channel', info, 'Mira · ' + world[1]);
    const name = make('div', 'mb-name', info);
    make('span', 'mb-greeting', name, 'Welcome, traveller');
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
      try { audio.play()?.catch(onError); } catch (e) { onError(); }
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
      // Tie the introduction to playback, even after a slow start or a seek.
      stage.classList.toggle('mb-intro', now < 2 && !reduced?.matches);
    }
    function attachPortrait() {
      try { motion?.destroy(); } catch (e) {}
      motion = null;
      progress();
      if (reduced?.matches) return;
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
    attachPortrait();

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      active.forEach(off => off());
      try { motion?.destroy(); } catch (e) {}

      const controls = [pause, skip, read];
      const restoreFocus = controls.includes(doc.activeElement);
      // Preserve the answer's position when the learner has scrolled past us.
      const dialog = card.closest('dialog');
      const stageBelow = card.nextElementSibling;
      const before = stageBelow?.getBoundingClientRect().top;
      const offscreen = dialog && before <= dialog.getBoundingClientRect().top + 60;
      for (const el of [stage, text, ...controls]) el.remove();
      card.classList.remove('mb-playing', 'mb-paused');
      heading?.classList.remove('mb-heading');
      delete card.dataset.mbWorld;
      button.innerHTML = stopHTML;
      if (restoreFocus && button.isConnected) button.focus({preventScroll:true});
      if (offscreen) dialog.scrollTop += stageBelow.getBoundingClientRect().top - before;
    }
    return { destroy };
  }
  root.MCMiraBriefing = { mount };
})(window);
