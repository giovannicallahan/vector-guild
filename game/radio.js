/* Recorded soundtracks stream from the local manifest. Only flight effects
   use Web Audio. Audio and visual preferences are separate from game saves. */
(function (W) {
  'use strict';
  const D = W.document;
  const KEY = 'mathcosmos-radio', POSITION = KEY + '-bar', CONTINUE = KEY + '-navigation';
  const EffectsContext = W.AudioContext || W.webkitAudioContext;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  // Bare filenames keep playback within the offline music directory.
  const songs = [], seenFiles = new Set();
  const systems = {math:'Mathematics', chance:'Likelihood', science:'Science', proof:'Logic', quantum:'Quantum'};
  const universeFor = id => {
    const groups=W.MCSectors?.music;
    const key=groups&&Object.prototype.hasOwnProperty.call(groups,id)?groups[id]:id;
    return typeof key === 'string' && Object.prototype.hasOwnProperty.call(systems, key) ? key : null;
  };
  if (Array.isArray(W.MCMusic)) for (const entry of W.MCMusic) {
    const name = typeof entry?.name === 'string' && entry.name.trim();
    const file = entry?.file;
    if (!name || typeof file !== 'string' || !/^[a-z0-9][a-z0-9_-]*\.mp3$/i.test(file) ||
        seenFiles.has(file)) continue;
    seenFiles.add(file);
    const genre = typeof entry.style === 'string' ? entry.style.trim() : '';
    songs.push({name, file, genre, universe:universeFor(entry.universe), classical:entry.classical === true});
  }
  const available = !!songs.length && typeof W.Audio === 'function';
  const themed = songs.some(song => song.universe);
  const chamber = songs.map((s,i) => s.classical ? i : -1).filter(i => i >= 0);
  const groupName = key => systems[key] || 'Universe map';
  const lastKey = key => KEY + '-last-' + (key || 'home');

  // A player who already turned off sound should get a quiet first launch.
  // Once chosen, music and effects have independent switches.
  function preferences() {
    let saved, quiet = false;
    try { saved = JSON.parse(W.localStorage.getItem(KEY)); } catch (e) {}
    try { quiet = JSON.parse(W.localStorage.getItem('mathcosmos-feel'))?.sound === false; } catch (e) {}
    return {
      classical: chamber.length > 0 && saved?.classical === true,
      follow: saved?.follow !== false && !(chamber.length && saved?.classical === true),
      enabled: typeof saved?.enabled === 'boolean' ? saved.enabled : !quiet,
      volume: Number.isFinite(saved?.volume) ? clamp(Math.round(saved.volume), 0, 100) : 28
    };
  }
  let prefs = preferences();

  // Lesson narration is independent of music and mission sound effects.
  const VOICE = 'mathcosmos-mira-voice';
  function readVoice() {
    try { return W.localStorage.getItem(VOICE) !== 'false'; } catch (e) { return true; }
  }
  let narration = readVoice();
  function updateVoice(enabled) {
    if (narration === enabled) return;
    narration = enabled;
    paint();
    if (W.CustomEvent) W.dispatchEvent(new W.CustomEvent('mc-mira-voice', {detail:enabled}));
  }
  W.MCMiraVoice = {
    get: () => narration,
    set(enabled) {
      if (typeof enabled !== 'boolean') return;
      try { W.localStorage.setItem(VOICE, String(enabled)); } catch (e) {}
      updateVoice(enabled);
    }
  };

  // Visual preferences live outside progress exports, like music and haptics.
  // A device accessibility setting always takes priority over game animation.
  const DISPLAY = 'mathcosmos-display';
  const motion = W.matchMedia?.('(prefers-reduced-motion: reduce)');
  const detailNames = {auto:'Auto', low:'Light', high:'Full'};
  function readDisplay() {
    let saved;
    try { saved = JSON.parse(W.localStorage.getItem(DISPLAY)); } catch (e) {}
    return {
      reduced: saved?.reduced === true,
      constellations: saved?.constellations !== false,
      detail: typeof saved?.detail === 'string' && Object.prototype.hasOwnProperty.call(detailNames, saved.detail) ? saved.detail : 'auto'
    };
  }
  let sky = readDisplay();
  function display() { return {...sky, reduced: sky.reduced || !!motion?.matches}; }
  function notifyDisplay() {
    paint();
    if (W.CustomEvent) W.dispatchEvent(new W.CustomEvent('mc-display', {detail: display()}));
  }
  function changeDisplay(key, value) {
    if (key === 'detail' && !Object.prototype.hasOwnProperty.call(detailNames, value)) return;
    sky[key] = value;
    try { W.localStorage.setItem(DISPLAY, JSON.stringify(sky)); } catch (e) {}
    notifyDisplay();
  }

  // Keep the old storage key so an upgrade preserves the selected recording.
  // A filename wins over its index if the manifest has been reordered.
  let track = songs.length ? 0 : -1, universe = null;
  let clip = null, fileAt = 0, timeout = 0, playing = false, ducked = false;
  let problem = '';
  const failed = new Set();
  // Only a disconnected website needs a download check. Android and file
  // builds already have their media. Ask the controller which release owns
  // the page, since a waiting update can have different files on this origin.
  const webController = () => W.location?.protocol !== 'file:' &&
    W.location?.hostname !== 'appassets.androidplatform.net' && W.navigator?.serviceWorker?.controller;
  let inventory, owner, consecutiveMisses = 0;
  async function downloaded(worker) {
    const files = new Set();
    try {
      const {port1,port2} = new W.MessageChannel();
      const state = await new Promise(resolve => {
        const timer = W.setTimeout(() => { port1.close(); resolve(null); }, 3000);
        port1.onmessage = e => { W.clearTimeout(timer); port1.close(); resolve(e.data); };
        worker.postMessage({type:'offline-status'}, [port2]);
      });
      if (!state?.core?.ready || !state.packs.some(p => p.have)) return files;
      const name = 'mathcosmos-' + state.version;
      if (!await W.caches.has(name)) return files;
      const cache = await W.caches.open(name), base = new URL('./', worker.scriptURL).href;
      // Read names once, without opening or decoding the recordings. An
      // interrupted pack can have individual playable tracks.
      for (const req of await cache.keys()) {
        if (req.url.startsWith(base) && /\.(m4a|mp3|mp4|jpg)$/.test(req.url)) files.add(req.url.slice(base.length));
      }
    } catch (e) { /* If the copy cannot be read, keep captions usable. */ }
    return files;
  }
  // Null means unrestricted. Only the initial read can be asynchronous,
  // keeping subsequent playback in the user's activation gesture.
  function mediaFiles() {
    const worker = W.navigator?.onLine === false && webController();
    if (!worker) return null;
    if (owner !== worker) {
      owner = worker;
      const request = inventory = downloaded(worker);
      request.then(files => { if (request === inventory) inventory = files; });
    }
    return inventory;
  }
  function remember() {
    if (!songs[track]) return;
    const position = {track, file:songs[track].file, seconds:clip?.currentTime || fileAt};
    try { W.localStorage.setItem(POSITION, JSON.stringify(position)); } catch (e) {}
  }
  function restore() {
    if (!songs.length) return;
    let pos;
    try { pos = JSON.parse(W.localStorage.getItem(POSITION)); } catch (e) {}
    if (!pos) return;
    // Only slots 10–12 were recordings in 4.8.0. Even an index-only save
    // needs the original filename before looking up its new position.
    const old = ['light-between-galaxies.mp3','midnight-telemetry.mp3','celesta-drift.mp3'];
    const file = typeof pos.file === 'string' ? pos.file :
      Number.isInteger(pos.track) ? old[pos.track - 10] : null;
    const id = songs.findIndex(song => song.file === file);
    track = songs[id] ? id : 0;
    fileAt = songs[id] && Number.isFinite(pos.seconds) && pos.seconds > 0 ? pos.seconds : 0;
    if (pos.track !== track || pos.file !== songs[track].file) remember();
  }
  restore();
  if (prefs.classical && !songs[track]?.classical) { track = chamber[0]; fileAt = 0; remember(); }
  universe = songs[track]?.universe || null;
  let ctx, noise, fx;
  let away = false, pageOut = false, unlocked = false, navigating = false;
  // Only a destination or the soundtrack controls can start the music.
  // A gear tap only opens settings. The current track follows navigation.
  const STARTERS = '[data-music-start],.vgh-cta,[data-quest]';
  let armed = false;
  const starts = target => { try { return !!(target && typeof target.closest === 'function' && target.closest(STARTERS)); } catch (e) { return false; } };
  const active = new Set();
  const hidden = () => away || pageOut || D?.hidden;
  const effectsOn = () => W.VGFeel?.get?.().sound !== false;
  // Fades in milliseconds, except the tail, which follows the song in seconds.
  const FADE = 1000, DUCK = 400, TAIL = 1.5, TICK = 40, OPEN = .68, LOW = .135;
  let outgoing = null;
  let duckGain = OPEN, swell = 0, audible = false, fader = 0, stamp = 0;
  const duckGoal = () => ducked ? LOW : OPEN;
  const level = () => prefs.volume / 100 * duckGain * .42;
  const fadeFX = value => fx.gain.setTargetAtTime(value, ctx.currentTime, .012);
  function cutFX(after) {
    for (const source of active) {
      try { source.stop(ctx.currentTime + after); } catch (e) {}
    }
    active.clear();
  }
  // Flight sounds last under 5 s. An open silent stream keeps a phone awake.
  let resting = false, restTimer = 0;
  function restFX() {
    W.clearTimeout(restTimer);
    restTimer = W.setTimeout(() => {
      if (ctx?.state !== 'running') return;
      resting = true;
      ctx.suspend()?.catch(() => {resting = false;});
    }, 6000);
  }
  function prepareFX() {
    if (!EffectsContext || !unlocked || hidden()) return false;
    if (!ctx || ctx.state === 'closed') {
      ctx = new EffectsContext();
      const master = ctx.createDynamicsCompressor();
      master.connect(ctx.destination);
      fx = ctx.createGain();
      fx.gain.value = .62;
      fx.connect(master);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
      ctx.onstatechange = () => {
        if (ctx.state === 'running') resting = false;
        else if (unlocked && !resting) silence();
      };
    }
    if (ctx.state !== 'running') ctx.resume()?.catch(() => {});
    return true;
  }

  // A short attack and release keeps even brief flight effects click free.
  function voice(at, wave, hz, length, amp, end, attack = .01, pan = 0) {
    const air = wave === 'air';
    const src = air ? ctx.createBufferSource() : ctx.createOscillator();
    const filter = air ? ctx.createBiquadFilter() : src;
    if (air) {
      src.buffer = noise;
      src.loop = true;
      filter.type = 'bandpass';
      filter.Q.value = .72;
      src.connect(filter);
    } else src.type = wave;
    const env = ctx.createGain();
    filter.frequency.setValueAtTime(hz, at);
    if (end) filter.frequency.exponentialRampToValueAtTime(end, at + length);
    env.gain.setValueAtTime(.0001, at);
    env.gain.linearRampToValueAtTime(amp, at + Math.min(attack, length * .64));
    env.gain.exponentialRampToValueAtTime(.0001, at + length);
    filter.connect(env);
    if (pan && ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner();
      stereo.pan.value = pan;
      env.connect(stereo);
      stereo.connect(fx);
    } else env.connect(fx);
    active.add(src);
    src.onended = () => active.delete(src);
    if (air) src.start(at, Math.random());
    else src.start(at);
    src.stop(at + length + .015);
  }
  // Unknown durations (NaN, Infinity) play at full level until they end.
  function remaining(audio) {
    const left = audio.duration - audio.currentTime;
    return Number.isFinite(left) ? left : Infinity;
  }
  const target = audio => level() * clamp(remaining(audio) / TAIL, 0, 1);
  function mix() {
    if (clip) clip.volume = target(clip) * swell;
    // An old recording follows the level down but never back up. Muting lets
    // it finish its fade from where it was.
    if (outgoing) {
      if (level()) outgoing.from = Math.min(outgoing.from, level());
      outgoing.audio.volume = outgoing.from * outgoing.fade;
    }
  }
  // One timer drives every fade and stops as soon as nothing is moving.
  function tick() {
    const now = Date.now(), dt = clamp(now - stamp, 0, 250);
    stamp = now;
    if (audible) swell = Math.min(1, swell + dt / FADE);
    const step = (OPEN - LOW) * dt / DUCK;
    duckGain = ducked ? Math.max(LOW, duckGain - step) : Math.min(OPEN, duckGain + step);
    if (outgoing) {
      outgoing.fade = Math.max(0, outgoing.fade - dt / FADE);
      if (!outgoing.fade) dropOutgoing();
    }
    mix();
    if (!outgoing && duckGain === duckGoal() &&
        (!audible || swell === 1 && remaining(clip) > TAIL + .5)) stopFades();
  }
  function stopFades() {
    W.clearInterval?.(fader);
    fader = 0;
  }
  function runFades() {
    if (fader) return;
    if (!W.setInterval) { swell = 1; duckGain = duckGoal(); mix(); return; }
    stamp = Date.now();
    fader = W.setInterval(tick, TICK);
  }
  // Stream through local audio elements so a phone never needs a full song
  // decoded into an AudioBuffer. Only `clip` is current. Its callbacks ignore
  // a rejected play promise or an ending that arrives after a manual skip.
  function drop(audio) {
    audio.onloadedmetadata = audio.onplaying = audio.ontimeupdate = audio.onended = audio.onerror = null;
    try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) {}
  }
  function dropOutgoing() {
    if (outgoing) drop(outgoing.audio);
    outgoing = null;
  }
  function detach() {
    W.clearTimeout?.(timeout);
    const audio = clip;
    clip = null;
    audible = false;
    if (audio) fileAt = audio.currentTime || fileAt;
    return audio;
  }
  // Fade the current recording out while the next one, if any, fades in.
  // iOS pins volume at 1, so cut there instead of playing two at full level.
  function fadeOut() {
    const heard = audible, audio = detach();
    if (!audio) return;
    if (!heard || audio.volume === 1 || !W.setInterval) { drop(audio); return; }
    // Retire the previous fade before starting another stream on a rapid skip.
    dropOutgoing();
    outgoing = {audio, track, at:fileAt, from:audio.volume, fade:1};
    runFades();
  }
  // Silence everything now, including recordings that were fading out.
  function releaseFile() {
    stopFades();
    duckGain = duckGoal();
    const audio = detach();
    if (audio) drop(audio);
    dropOutgoing();
  }
  // Play pressed again during the fade picks the same recording back up.
  function reclaim() {
    if (!outgoing || outgoing.track !== track || !fileAt || outgoing.at !== fileAt ||
        outgoing.audio.ended || outgoing.audio.paused || outgoing.audio.error) return false;
    clip = outgoing.audio;
    outgoing = null;
    audible = true;
    swell = target(clip) ? clamp(clip.volume / target(clip), 0, 1) : 0;
    mix();
    runFades();
    return true;
  }
  // Exhaust the current group before borrowing from the rest of the
  // library. Stop when every file has failed.
  function nextIndex(files) {
    const missing = id => failed.has(id) || (files && !files.has('music/' + songs[id].file));
    let fallback = -1;
    for (let offset = 1; offset <= songs.length; offset++) {
      const id = (track + offset) % songs.length;
      if (missing(id) || (prefs.classical && !songs[id].classical)) continue;
      if (!prefs.follow || songs[id].universe === universe) return id;
      if (fallback === -1) fallback = id;
    }
    // A missing destination playlist returns to the map in its original
    // order, independent of where the latest additions were appended.
    if (prefs.follow && universe) {
      const home = songs.findIndex((s, i) => !s.universe && !missing(i));
      if (home >= 0) return home;
    }
    return fallback;
  }
  function stopMusic() {
    if (!playing) return;
    remember();
    playing = false;
    fadeOut();
  }
  function startFile() {
    const files = mediaFiles();
    if (files?.then) {
      files.then(() => { if (playing && !clip) startFile(); });
      return;
    }
    if (files && !files.has('music/' + songs[track].file)) {
      const id = nextIndex(files);
      if (id >= 0) { selectTrack(id); return; }
      problem = 'Offline';
      stopMusic();
      paint();
      return;
    }
    let audio;
    function fail(error) {
      if (!playing || clip !== audio) return;
      audible = false;
      if (error?.name === 'NotAllowedError') {
        // Browsers can require another gesture during a page handoff.
        problem = 'Tap play';
        armed = false;
      } else {
        failed.add(track);
        // A pack may have been deleted in another tab. Recheck before
        // trying a second recording. Also bound failures if the browser
        // still reports a connection but the server cannot be reached.
        if (files && inventory === files) owner = inventory = null;
        consecutiveMisses++;
        const id = consecutiveMisses >= 2 && webController() ? -1 : nextIndex(files);
        if (id >= 0) { selectTrack(id); return; }
        problem = 'Unavailable';
      }
      stopMusic();
      paint();
    }
    try {
      audio = clip = new W.Audio();
      audio.volume = swell = 0;
      audio.onended = () => { if (clip === audio) { audible = false; next(); } };
      audio.ontimeupdate = () => {
        if (clip === audio && audible && remaining(audio) <= TAIL + .5) runFades();
      };
      audio.onerror = fail;
      audio.onloadedmetadata = () => {
        if (clip === audio && fileAt > 0 && fileAt < audio.duration) audio.currentTime = fileAt;
      };
      audio.onplaying = () => {
        if (clip !== audio) return;
        W.clearTimeout?.(timeout);
        consecutiveMisses = 0;
        audible = true;
        runFades();
        // Count only songs that really started. A muted visit or a failed
        // autoplay attempt must not advance a universe's rotation.
        const song = songs[track];
        if (prefs.follow && song.universe === universe) {
          try { W.localStorage.setItem(lastKey(universe), song.file); } catch (e) {}
        }
      };
      timeout = W.setTimeout?.(fail, 8000);
      audio.src = 'music/' + songs[track].file;
      audio.play()?.catch(fail);
    } catch (e) {
      if (audio) fail(e);
      else { problem = 'Unavailable'; stopMusic(); paint(); }
    }
  }
  function selectTrack(id) {
    if (!Number.isInteger(id) || !songs[id]) return;
    fadeOut();
    track = id;
    fileAt = 0;
    remember();
    if (playing) startFile();
    paint();
  }
  function next() { selectTrack(nextIndex()); }
  function followUniverse(arriving = false) {
    if (prefs.classical) {
      if (!songs[track]?.classical) selectTrack(chamber.find(i => !failed.has(i)));
      return;
    }
    if (!prefs.follow || !songs.length || songs[track].universe === universe) return;
    const group = songs.map((_, i) => i).filter(i => songs[i].universe === universe && !failed.has(i));
    if (!group.length) return;
    let previous;
    if (arriving) {
      try { previous = W.localStorage.getItem(lastKey(universe)); } catch (e) {}
    }
    const index = group.findIndex(i => songs[i].file === previous);
    selectTrack(group[(index + 1) % group.length]);
  }
  function arrive(key) {
    universe = universeFor(key);
    followUniverse(true);
  }
  function sync() {
    if (!effectsOn() && fx) { fadeFX(0); cutFX(.07); }
    if (available && !problem && prefs.enabled && prefs.volume && unlocked && armed && !hidden()) {
      if (clip) mix();
      else if (!playing) { playing = true; if (!reclaim()) startFile(); }
    } else stopMusic();
    paint();
  }
  function set(changes) {
    if (typeof changes.follow === 'boolean') {
      prefs.follow = changes.follow;
      if (prefs.follow) prefs.classical = false;
    }
    if (typeof changes.classical === 'boolean' && chamber.length) {
      prefs.classical = changes.classical;
      if (prefs.classical) prefs.follow = false;
    }
    if ('follow' in changes || 'classical' in changes) followUniverse();
    if (typeof changes.enabled === 'boolean') prefs.enabled = changes.enabled;
    if (Number.isFinite(changes.volume)) prefs.volume = clamp(Math.round(changes.volume), 0, 100);
    try { W.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
    sync();
  }
  function silence() {
    unlocked = false;
    stopMusic();
    releaseFile();
    if (ctx) {
      // Zero gains before suspension. An interrupted phone may resume its
      // context on its own, but the player still waits for a fresh gesture.
      fx.gain.cancelScheduledValues(ctx.currentTime);
      fx.gain.setValueAtTime(0, ctx.currentTime);
      cutFX(0);
      if (ctx.state === 'running') ctx.suspend()?.catch(() => {});
    }
    paint();
  }
  function gesture(event) {
    // The map cancels clicks synthesized at the end of drags and pinches.
    // Its camera buttons must also stay silent after a background pause.
    if (event.defaultPrevented || event.isTrusted === false || hidden() ||
        event.target?.closest?.('.mcs-view-controls')) return;
    const start = event.type === 'click' && !armed && starts(event.target);
    if (start) {
      // Use the first trusted tap to start the destination's music directly.
      // Already playing music continues to the end of the flyby.
      const destination = event.target?.closest?.('[data-music-start]')?.dataset?.musicStart;
      if (universeFor(destination)) arrive(destination);
      armed = true;
      if (problem === 'Tap play') problem = '';
    }
    if (!start && unlocked && (!ctx || resting || ctx.state === 'running')) return;
    if (event.type === 'keydown' && (event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
        ['Escape','Shift','Tab','CapsLock'].includes(event.key))) return;
    unlocked = true;
    // After backgrounding, Play must see the paused state. Let the button's
    // click sync once, including clicks generated by Enter or Space.
    if (event.target?.closest?.('.mcr-play') &&
        (event.type === 'click' || event.key === 'Enter' || event.key === ' ')) return;
    // Remember the initial choice too. Later changes to effects must never
    // implicitly switch music on or off on the next page.
    try { W.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
    sync();
  }

  // Layer a pitched motor, filtered air and metal transients. An optional
  // duration (seconds) fits each contour to the host animation.
  const lengths = {launch: 1.6, landing: .9, crane: 1.15, rover: 1.3, warp: .8, dock: .5, unlock: .75, countdown: .16};
  function cue(name, seconds) {
    if (!Object.prototype.hasOwnProperty.call(lengths, name) || !effectsOn() || !unlocked || hidden()) return;
    try {
      if (!prepareFX()) return;
      fadeFX(.62);
      restFX();
      const now = ctx.currentTime, scale = Number.isFinite(seconds) ? clamp(seconds / lengths[name], .4, 3) : 1;
      const play = (offset, wave, start, end, duration, gain, attack = .006, pan = 0) =>
        voice(now + offset * scale, wave, start, duration * scale, gain, end, attack * scale, pan);
      const clunk = (at, vol) => {
        play(at, 'triangle', 157, 54, .24, vol);
        play(at, 'air', 2340, 480, .16, vol);
        play(at + .035, 'sine', 736, 708, .17, vol * .23);
      };
      switch (name) {
        case 'launch':
          play(0, 'air', 510, 115, .45, .52);
          play(.04, 'triangle', 43, 138, 1.45, .29, .47);
          play(.05, 'air', 148, 1340, 1.55, .75, .86);
          play(.11, 'air', 820, 3400, 1.25, .28, .71, -.27);
          play(.29, 'sine', 150, 660, 1.28, .095, .53, .31);
          break;
        case 'landing':
          play(0, 'air', 1000, 177, .76, .47, .19);
          play(0, 'triangle', 178, 42, .7, .23, .05);
          clunk(.52, .34);
          play(.64, 'sine', 587, 622, .26, .09);
          break;
        case 'crane':
          play(0, 'sine', 290, 810, .88, .1, .4);
          play(.03, 'triangle', 86, 162, .93, .16, .46);
          play(.11, 'air', 950, 1450, .73, .12, .32);
          clunk(.86, .27);
          break;
        case 'rover':
          play(0, 'triangle', 71, 190, .8, .14, .22);
          play(.4, 'triangle', 108, 76, .9, .15, .25);
          for (let i = 0; i < 9; i++) play(i * .126, 'air', 585, 215, .23, .15, .02, (i - 4) * .1);
          break;
        case 'warp':
          play(0, 'air', 4000, 260, .8, .33, .34);
          play(0, 'sine', 190, 1250, .64, .14, .26, -.35);
          play(.12, 'sine', 285, 1875, .66, .11, .24, .35);
          break;
        case 'dock':
          clunk(0, .27);
          clunk(.135, .17);
          play(.21, 'sine', 587, 587, .28, .11);
          break;
        case 'unlock':
          [293.66,440,554.37,659.26].forEach((hz, i) => play(i * .088, 'sine', hz, 0, .47, .15));
          break;
        case 'countdown':
          play(0, 'sine', 880, 880, .16, .14);
          play(0, 'triangle', 440, 440, .1, .1);
          break;
      }
    } catch (e) { /* Sound never blocks the game. */ }
  }

  // A second, native modal can open above a lesson without replacing that
  // lesson or dismissing the player's answer when they press Back.
  let open = null, serial = 0;
  function close(focus) {
    if (!open) return false;
    const {box, toggle} = open;
    open = null;
    if (box.open) box.close();
    box.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    if (focus && toggle.isConnected) toggle.focus({preventScroll:true});
    return true;
  }
  function update(view) {
    const visual = display();
    view.classList.toggle('is-playing', playing);
    view.classList.toggle('mcr-still', visual.reduced);
    const play = view.querySelector('.mcr-play');
    const slider = view.querySelector('input');
    const song = songs[track];
    const status = !available ? 'Unavailable' : problem || (!prefs.enabled ? 'Paused' :
      !prefs.volume ? 'Muted' : playing ? 'Playing' : 'Ready');
    view.querySelector('.mcr-title').textContent = song?.name || 'No recordings';
    view.querySelector('.mcr-choose').value = String(track);
    view.querySelector('.mcr-index').textContent = song ? (track + 1) + ' of ' + songs.length : '';
    view.querySelector('.mcr-style').textContent = problem === 'Offline' ? 'Reconnect or download Music for offline play.' : song ?
      [themed && groupName(song.universe), song.genre].filter(Boolean).join(' · ') : '';
    const follow = view.querySelector('[data-mcr-follow]');
    if (follow) follow.checked = prefs.follow;
    if (chamber.length) view.querySelector('[data-mcr-classical]').checked = prefs.classical;
    view.querySelector('[data-mcr-voice]').checked = narration;
    play.setAttribute('aria-checked', String(playing));
    play.title = playing ? 'Pause music' : problem ? 'Retry music' : 'Play music';
    slider.value = prefs.volume;
    slider.setAttribute('aria-valuetext', prefs.volume + ' percent');
    view.querySelector('.mcr-volume').textContent = prefs.volume + '%';
    view.querySelector('.mcr-status').textContent = status;
    const feel = W.VGFeel?.get?.();
    const sound = view.querySelector('[data-mcr-sound]'), buzz = view.querySelector('[data-mcr-buzz]');
    if (sound) sound.checked = feel?.sound !== false;
    if (buzz) buzz.checked = feel?.buzz !== false;
    const reduce = view.querySelector('[data-mcr-reduced]');
    reduce.checked = visual.reduced;
    reduce.disabled = !!motion?.matches;
    view.querySelector('.mcr-system').hidden = !motion?.matches;
    view.querySelector('[data-mcr-constellations]').checked = visual.constellations;
    view.querySelector('.mcr-detail').value = visual.detail;
  }
  function paint() {
    D?.querySelectorAll?.('.mc-radio').forEach(update);
  }
  function optionRow(key, label, note = '') {
    return `<label class="mcr-row"><span>${label}${note}</span>
      <input type="checkbox" role="switch" data-mcr-${key}><span class="mcr-switch" aria-hidden="true"></span>
    </label>`;
  }
  function mount(parent, options = {}) {
    if (!parent || !D?.createElement) return null;
    const view = D.createElement('div'), full = options.settings;
    view.className = 'mc-radio' + (full ? ' mcr-wide' : '');
    const id = 'mc-radio-panel-' + (++serial);
    // A direct mission link can mount before feel.js finishes loading.
    // The inline version already has the realm's sound and vibration controls.
    const sound = !full;
    const haptics = sound && (W.AndroidFeel || (W.navigator?.maxTouchPoints > 0 && W.navigator?.vibrate));
    const version = D.querySelector?.('meta[name="application-version"]')?.content;
    view.innerHTML = (full ? `<div class="mcr-panel" role="group" aria-label="Music and space" id="${id}">` :
      `<button type="button" class="mcr-toggle" data-quiet title="Settings" aria-label="Settings" aria-haspopup="dialog" aria-expanded="false" aria-controls="${id}">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
          <path d="M9.8 2h4.4l.55 2.65 2.2 1.27 2.57-.87 2.2 3.8-2.03 1.8v2.7l2.03 1.8-2.2 3.8-2.57-.87-2.2 1.27L14.2 22H9.8l-.55-2.65-2.2-1.27-2.57.87-2.2-3.8 2.03-1.8v-2.7l-2.03-1.8 2.2-3.8 2.57.87 2.2-1.27Z"/>
          <circle cx="12" cy="12" r="3.4"/>
        </svg>
      </button>
      <dialog class="mcr-panel" aria-label="Settings" id="${id}" hidden>
        <div class="mcr-head"><b>Settings</b>
          <button type="button" class="mcr-close" data-quiet aria-label="Close settings" autofocus>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M6 18 18 6"/></svg>
          </button>
        </div>`) + `
        <div class="mcr-content">
          <div class="mcr-section">Soundtrack<span class="mcr-index"></span><span class="mcr-status" role="status"></span></div>
          <div class="mcr-song">
            <span class="mcr-record" aria-hidden="true"></span>
            <span class="mcr-info">
              <span aria-live="polite" aria-atomic="true">
                <b class="mcr-title"></b><span class="mcr-style"></span>
              </span>
              <select class="mcr-choose" aria-label="Choose track" data-quiet ${available ? '' : 'disabled'}></select>
            </span>
            <button type="button" class="mcr-play" role="switch" data-quiet aria-label="Music" ${available ? '' : 'disabled'}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M7 4 20 12 7 20Z"/><path d="M6 4h4v16H6ZM14 4h4v16h-4Z"/>
              </svg>
            </button>
            <button type="button" class="mcr-next" data-quiet aria-label="Next track" title="Next track" ${available ? '' : 'disabled'}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M5 4 16 12 5 20ZM17 4h3v16h-3Z"/></svg>
            </button>
          </div>
          <label class="mcr-level">Volume<input type="range" aria-label="Music volume" min="0" max="100" step="1" ${available ? '' : 'disabled'}>
            <span class="mcr-volume" aria-hidden="true"></span>
          </label>
          ${themed ? optionRow('follow', 'Follow universe') : ''}
          ${chamber.length ? optionRow('classical', 'Classical set · ' + chamber.length) : ''}
          ${optionRow('voice', 'Mira voice')}
          ${sound ? optionRow('sound', 'Sound effects') : ''}
          ${haptics ? optionRow('buzz', 'Vibration') : ''}
          <div class="mcr-section mcr-space">Space map</div>
          ${optionRow('constellations', 'Constellations')}
          ${optionRow('reduced', 'Reduce motion', '<small class="mcr-system" hidden>Enabled on your device</small>')}
          <label class="mcr-row">Star detail<select class="mcr-detail" aria-label="Star detail">
            ${Object.entries(detailNames).map(([key, title]) => `<option value="${key}">${title}</option>`).join('')}
          </select></label>
          <div class="mcr-version"></div>
        </div>
      ${full ? '</div>' : '</dialog>'}`;
    if (version) view.querySelector('.mcr-version').textContent = 'Mira’s Cosmos ' + version;
    const box = view.querySelector('.mcr-panel'), toggle = full ? null : view.querySelector('.mcr-toggle');
    const picker = view.querySelector('.mcr-choose');
    const groups = new Map();
    songs.forEach((song, i) => {
      if (themed && !groups.has(song.universe)) {
        const group = D.createElement('optgroup');
        group.label = groupName(song.universe);
        picker.appendChild(group);
        groups.set(song.universe, group);
      }
      const option = D.createElement('option');
      option.textContent = song.name + (song.genre ? ' · ' + song.genre : '');
      option.value = String(i);
      (groups.get(song.universe) || picker).appendChild(option);
    });
    if (toggle) {
      toggle.onclick = () => {
        const closing = open?.box === box;
        close();
        if (closing) return;
        update(view);
        open = {view, box, toggle};
        toggle.setAttribute('aria-expanded', 'true');
        box.hidden = false;
        box.scrollTop = 0;
        box.showModal?.();
      };
      view.querySelector('.mcr-close').onclick = () => close(true);
      // Require both ends of the gesture on the dimmed backdrop, so a drag
      // across the volume control cannot accidentally dismiss the dialog.
      let outside = false;
      box.onpointerdown = e => { outside = e.target === box; };
      box.onpointercancel = () => { outside = false; };
      box.onclick = e => {
        if (outside && e.target === box && open?.box === box) close(true);
        outside = false;
      };
      box.oncancel = e => { e.preventDefault(); close(true); };
      box.onclose = () => { if (open?.box === box && !box.open) close(true); };
    }
    // The gear opens silently. Choosing a track respects a deliberate pause.
    function retry() {
      failed.clear();
      consecutiveMisses = 0;
      problem = '';
      armed = true;
    }
    picker.onchange = () => {
      retry();
      selectTrack(Number(picker.value));
      set({follow:false,classical:false});
    };
    view.querySelector('.mcr-next').onclick = () => {
      retry();
      next();
      sync();
    };
    if (chamber.length) view.querySelector('[data-mcr-classical]').onchange = e => {
      retry();
      set({classical:e.target.checked});
    };
    if (themed) view.querySelector('[data-mcr-follow]').onchange = e => set({follow:e.target.checked});
    view.querySelector('[data-mcr-voice]').onchange = e => W.MCMiraVoice.set(e.target.checked);
    view.querySelector('.mcr-play').onclick = () => {
      retry();
      set({enabled:!playing, volume:prefs.volume || 28});
    };
    view.querySelector('input').oninput = e => set({volume:Number(e.target.value)});
    if (sound) view.querySelector('[data-mcr-sound]').onchange = e => {
      W.VGFeel?.set?.({sound:e.target.checked});
      if (e.target.checked) W.VGFeel?.play?.('right');
    };
    if (haptics) view.querySelector('[data-mcr-buzz]').onchange = e => {
      W.VGFeel?.set?.({buzz:e.target.checked});
      if (e.target.checked) W.VGFeel?.buzz?.('right');
    };
    for (const key of ['reduced', 'constellations']) {
      view.querySelector('[data-mcr-' + key + ']').onchange = e => changeDisplay(key, e.target.checked);
    }
    view.querySelector('.mcr-detail').onchange = e => changeDisplay('detail', e.target.value);
    parent.appendChild(view);
    update(view);
    return view;
  }

  W.VGRadio = {
    mount, cue, set, sync, next, display, arrive, mediaFiles, back: () => close(true),
    get: () => ({...prefs, playing, track, title:songs[track]?.name || '', count:songs.length}),
    // The Android app calls this when it is left. Narration listens for the event.
    pause() { away = true; silence(); if (W.CustomEvent) W.dispatchEvent(new W.CustomEvent('mc-away', {detail:null})); },
    resume() { away = false; },
    duck(active) {
      ducked = !!active;
      if (audible || outgoing) runFades();
      else duckGain = duckGoal();
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = {lengths, songs};
  if (!D?.addEventListener || !W.addEventListener) return;
  mediaFiles();
  W.addEventListener('offline', mediaFiles);
  W.addEventListener('online', () => {
    owner = inventory = null;
    if (problem === 'Offline' || (playing && !clip)) {
      stopMusic();
      problem = 'Tap play';
      paint();
    }
  });
  D.addEventListener('keydown', e => {
    if (e.key === 'Escape' && close(true)) { e.preventDefault(); e.stopPropagation(); return; }
    gesture(e);
  }, true);
  D.addEventListener('click', e => {
    if (open && !open.view.contains(e.target)) close();
    gesture(e);
    if (e.isTrusted && playing) navigating = Date.now();
  }, true);
  D.addEventListener('focusin', e => { if (open && !open.view.contains(e.target)) close(); });
  D.addEventListener('visibilitychange', () => { if (D.hidden) silence(); });
  D.addEventListener('freeze', silence);
  if (motion?.addEventListener) motion.addEventListener('change', notifyDisplay);
  else motion?.addListener?.(notifyDisplay);
  W.addEventListener('pagehide', () => {
    pageOut = true;
    // A short, one-use handoff between Home and a realm in this tab.
    if (navigating && Date.now() - navigating < 4000 && prefs.enabled && prefs.volume && !away) {
      try { W.sessionStorage.setItem(CONTINUE, String(Date.now())); } catch (e) {}
    }
    silence();
  });
  W.addEventListener('pageshow', event => {
    pageOut = false;
    navigating = false;
    if (event.persisted) { prefs = preferences(); restore(); updateVoice(readVoice()); sky = readDisplay(); notifyDisplay(); }
    // A rejected media handoff waits for another explicit play gesture.
    try {
      const until = Number(W.sessionStorage.getItem(CONTINUE)) + 8000;
      W.sessionStorage.removeItem(CONTINUE);
      if (!playing && !event.persisted && Date.now() < until && prefs.enabled && prefs.volume && !hidden() &&
          D.referrer && new URL(D.referrer).origin === W.location.origin) {
        unlocked = true; armed = true;
        sync();
      }
    } catch (e) { if (!playing) unlocked = false; }
    paint();
  });
  W.addEventListener('storage', event => {
    if (event.key === KEY) { prefs = preferences(); followUniverse(); sync(); }
    if (event.key === VOICE) updateVoice(readVoice());
    if (event.key === DISPLAY) { sky = readDisplay(); notifyDisplay(); }
  });
})(typeof window === 'undefined' ? {} : window);
