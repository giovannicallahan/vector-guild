/* Game settings, offline instrumentals, bundled music and flight sounds.
   This player owns its audio graph and preferences, independent of save data. */
(function (W) {
  'use strict';
  const D = W.document;
  const KEY = 'mathcosmos-radio', POSITION = KEY + '-bar', CONTINUE = KEY + '-navigation';
  const Audio = W.AudioContext || W.webkitAudioContext;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const pitch = midi => 440 * Math.pow(2, (midi - 69) / 12);

  // Bass root, electric piano voicing, upper melody. D major with a B minor bridge.
  const chords = {
    D:  [38, [54,61,64,69], [76,73,69,66]],
    G:  [43, [54,59,62,69], [71,69,66,62]],
    Fs: [42, [57,61,64,68], [73,69,68,64]],
    Bm: [35, [57,62,66,73], [78,76,73,71]],
    Em: [40, [55,59,62,66], [71,67,66,64]],
    A:  [33, [55,59,61,66], [76,73,71,69]],
    D6: [38, [54,59,64,69], [74,71,69,66]],
    // New harmony for the second set, including the raised leading tones
    // in B7 and E7 that pull the piano back to the minor home chords.
    C:  [36, [55,59,64,67], [76,74,72,67]],
    Am: [33, [52,55,60,64], [76,72,71,69]],
    B7: [35, [54,57,63,66], [78,75,71,69]],
    E7: [40, [56,59,62,68], [76,74,71,68]],
    F:  [41, [53,57,60,64], [77,76,72,69]],
    Dm: [38, [53,57,60,65], [77,74,72,69]],
    G7: [43, [55,59,62,65], [77,74,71,67]]
  };
  const sequence = [
    'D','Fs','G','G','Em','A','D6','A',
    'D','Fs','G','Bm','Em','Fs','G','A',
    'Bm','Fs','Em','G','Bm','A','G','A',
    'D','G','Fs','Bm','Em','A','D6','D6'
  ];
  // Each chart has its own changes, groove and lead. Digits pick notes of
  // the current chord's melody, dots leave space for the accompaniment.
  const songs = [
    {name:'Night Shift', bpm:76, steps:8, swing:.56, shift:0, sequence},
    {name:'Sunlit Bay', bpm:88, steps:8, swing:.5, shift:3, // F major, bossa
      sequence:'G A Fs Bm Em A D6 D G A Bm Fs G G A A D6 Em Fs G Em A D D6'.split(' '),
      line:['.32.1..2','0..12...','..23.1.2','.0..1.2.']},
    {name:'Red Moon', bpm:68, steps:8, swing:.59, shift:-2, // A minor, half time
      sequence:'Bm Bm G Em Bm Bm Fs Fs G G D A Em Em Fs Fs Bm G Em Fs G Fs Bm Bm'.split(' '),
      line:['3...2..1','...0....','..2...3.','1....2..']},
    {name:'Low Tide', bpm:80, steps:6, swing:.5, shift:1, // E-flat, three beats
      sequence:'D G Em A D Bm G A Fs G Fs Bm Em G A A D6 G Bm A D6 Em Fs G Em Bm Em A D6 G D D6'.split(' '),
      line:['2...10','1..2..','3.2...','..1.2.']},
    {name:'Star Atlas', bpm:92, steps:8, swing:.535, shift:-2, // C major, off-beat chords
      sequence:'D6 Em G Fs D6 Em G A Fs Bm Fs G Em Fs G A G Fs Em Bm G D Em A D6 Bm G A G A D D6'.split(' '),
      line:['..01.2.3','2..1.0..','..3.21..','..2..1.0']},
    {name:'Rain Glass', bpm:72, steps:8, swing:.58, shift:-2, style:'tape',
      sequence:'Em C Am B7 Em G C B7 Am D G C Am Fs B7 B7 C G Am Em C B7 Em Em'.split(' '),
      line:['..21...0','1..2.3..','...1..2.','..2.....','.321..0.','1....23.','2....3..','........']},
    {name:'Nocturne', bpm:66, steps:6, swing:.5, shift:0, style:'piano',
      sequence:'Em B7 C G Am Em B7 B7 Em B7 C G Am B7 Em Em G D Em C Am G C B7 Em C Am Em C B7 Em Em'.split(' '),
      line:['2...10','1..2..','2...3.','2.....','3.2.1.','0...12','3..2.1','2.....']},
    {name:'Honeydew', bpm:84, steps:8, swing:.54, shift:2, style:'guitar',
      sequence:'C Am Dm G7 C E7 Am F Dm G7 Em Am F Em Dm G7 F G Em Am Dm G7 C C'.split(' '),
      line:['.1.23...','..21..0.','.1....2.','3..2.1..','..0.12..','...21..3','..2..1..','0.......']},
    {name:'Odd Hours', bpm:96, steps:10, swing:.5, shift:-3, style:'five',
      sequence:'Am Em F G Am Em Dm E7 F G Em Am F C Dm E7 Am G F Em Dm E7 Am Am'.split(' '),
      line:['0...12..3.','..1...2.1.','..2..3..1.','3...2.1...']},
    {name:'Petal Dance', bpm:108, steps:6, swing:.5, shift:3, style:'chamber',
      sequence:'C G7 C Em F C Dm G7 C Em Am E7 Am Dm G7 C F G Em Am Dm G7 C G7 C G7 Em Am F G7 C C'.split(' '),
      line:['2..1.0','1..2..','..32.1','0.....','3.2.1.','0..1..','2...31','2.....']}
  ];
  // Preserve the five legacy indices and the ten built-in positions. Only
  // accept bare names in music/ so a manifest cannot request another origin.
  const firstExtra = songs.length, seenFiles = new Set();
  if (Array.isArray(W.MCMusic)) for (const entry of W.MCMusic) {
    const name = typeof entry?.name === 'string' && entry.name.trim();
    const file = entry?.file;
    if (!name || typeof file !== 'string' || !/^[a-z0-9][a-z0-9_-]*\.mp3$/i.test(file) ||
        seenFiles.has(file)) continue;
    seenFiles.add(file);
    const genre = typeof entry.style === 'string' ? entry.style.trim() : '';
    songs.push({name, file, genre});
  }
  // Eight swung eighth notes per bar. Alternate the lead and the electric
  // piano, leave space in the bridge and change the pickups on each repeat.
  const phrases = [
    [0,-1,-1,1,-1,2,-1,-1], [-1,-1,2,-1,1,-1,-1,0],
    [-1,3,2,-1,-1,1,2,-1], [1,-1,-1,-1,-1,-1,3,-1]
  ];
  function score(bar, step, track = 0) {
    const song = songs[track], i = bar % song.sequence.length, pass = Math.floor(bar / song.sequence.length);
    const [bass, voicing, lead] = chords[song.sequence[i]];
    const bridge = i >= 16 && i < 20, rest = i === song.sequence.length - 1, even = i % 2 === 0;
    const notes = [];
    function add(part, midi, offset, duration, level) {
      notes.push({part, midi:midi ? midi + song.shift : 0, offset, duration, level});
    }
    if (song.style) {
      const breath = i % 8 === 7 || rest;
      const phrase = song.line[(i + Math.floor(i/8)) % song.line.length];
      const note = phrase[step];
      const melody = (part, duration, level, lag) => {
        if (!rest && note !== '.') add(part, lead[+note], lag, duration, level);
      };
      const chord = (part, length, gain, lag) =>
        voicing.forEach((n,k) => add(part, n, lag + .012*k, length, gain));
      switch (song.style) {
        case 'tape':
          // Late backbeat and short, slightly detuned electric-piano chops.
          if (!step || (!breath && step === 5)) chord('keys', step ? .76 : 2.12, step ? .051 : .075, .037);
          if (!step || (step === 6 && !breath)) add('bass', bass + (step ? 12 : 0), .013, step ? .5 : 2.08, .19);
          melody('felt', 1.36, .101, .041);
          if (breath) break;
          if (!step || step === 3 || (!even && step === 7)) add('kick', 0, 0, .36, .24);
          if (step === 4) add('rim', 0, .052, .22, .147);
          if (step === 2 || step === 6) add('brush', 0, .023, .34, .116);
          if (step % 2) add('hat', 0, .012, .09, .037);
          break;
        case 'piano': {
          // Left-hand broken chords under a cantabile right hand in 3/4.
          const fingers = even ? [bass,0,1,3,2,1] : [bass,1,2,3,1,0];
          const strength = bridge ? 1.12 : breath ? .72 : .94;
          if (!step || (!rest && (!breath || step < 4))) {
            add('felt', step ? voicing[fingers[step]] : bass, step === 3 ? .021 : 0,
              step ? 1.73 : 3.15, (step ? .076 : .174)*strength);
          }
          if (rest) add('felt', bass+24, .028, 2.8, .092);
          melody('felt', step ? 1.83 : 2.68, (step ? .122 : .156)*strength, even ? .025 : .043);
          break;
        }
        case 'guitar':
          if (!step || step === 4) add('bass', bass+(step ? 7 : 0), .011, 1.21, .185);
          if (step === 1 || step === 4 || (!breath && step === 7)) chord('pluck', .68, .073, .018);
          melody('flute', 1.05, .106, .023);
          if (breath) break;
          if (!step || step === 5) add('kick', 0, .012, .33, .215);
          if (step === 2 || step === 6) add('rim', 0, .019, .18, .12);
          if (!step || step === 3 || step === 7) add('brush', 0, .01, .26, .12);
          break;
        case 'five':
          // Five beats grouped as three plus two.
          if (!step || step === 6) {
            add('bass', bass+(step ? 7 : 0), 0, 1.29, .174);
            chord('pad', step ? 1.37 : 1.9, .069, .01);
            if (!breath) add('kick', 0, 0, .28, .196);
          }
          if (!breath && (step === 4 || step === 8)) add('wood', 0, .018, .16, .09);
          if (!breath && step % 2) add('hat', 0, 0, .071, .049);
          melody('mallet', 1.34, .123, .012);
          break;
        case 'chamber':
          // Two groups of three eighths. The low strings answer the flute.
          if (!step || (step === 3 && !rest)) add('bow', bass+(step ? 7 : 0), .004, 1.02, .137);
          if (!rest || !step) add('pluck', voicing[[0,1,3,2,1,2][step]], .012, .72, .095);
          if (!breath && (step === 2 || step === 5)) add('wood', 0, .005, .10, .044);
          melody('flute', .97, .128, .015);
          break;
      }
      return notes;
    }
    if (track) {
      const phrase = song.line[(i + Math.floor(i / 8)) % song.line.length];
      const note = phrase[step], breakBar = rest || i % 8 === 7;
      const strum = (part, length, gain) => voicing.forEach((n, k) => add(part, n, .012 * k, length, gain));
      if (note !== '.' && !rest) {
        const solo = ['','bell','mallet','flute','pluck'][track];
        add(solo, lead[+note], .028, track === 3 ? 1.45 : .94, .107);
      }
      if (!step) add('bass', bass, 0, track === 2 ? 2.5 : 1.4, .208);
      if (track === 1) {
        if (!step || step === 3 || step === 6) strum('pluck', .79, step ? .067 : .092);
        if (step === 4) add('bass', bass + 7, .005, 1, .166);
        if (breakBar) return notes;
        if (!step || step === 5) add('kick', 0, 0, .27, .18);
        if (step === 2 || step === 6) add('wood', 0, .01, .14, .103);
        if (step % 2) add('brush', 0, .018, .19, .098);
      } else if (track === 2) {
        if (!step) strum('pad', 3.42, .112);
        if (step === 6 && even) add('bass', bass + 12, .022, .52, .13);
        if (breakBar) return notes;
        if (!step || (step === 5 && even)) add('kick', 0, 0, .45, .29);
        if (step === 4) add('rim', 0, .039, .25, .17);
        if (step === 2 || step === 7) add('hat', 0, 0, .09, .083);
      } else if (track === 3) {
        const finger = [0,2,1,3,2,1][step];
        if (!rest || !step) add('mallet', voicing[finger], .008, 1.18, .112);
        if (!step) add('kick', 0, 0, .33, .19);
        if (step === 2 || step === 4) add('brush', 0, .015, .31, .133);
      } else {
        if (!step || step === 3) strum('keys', step ? .76 : 1.38, step ? .057 : .084);
        if (step === 3 || step === 6) add('bass', bass + (step === 3 ? 12 : 7), .014, .55, .125);
        if (breakBar) return notes;
        if (!step || step === 4 || (step === 7 && even)) add('kick', 0, 0, .3, .23);
        if (step === 3 || step === 6) add('wood', 0, .015, .14, .104);
        if (step !== 3) add('hat', 0, .012, .067, step % 2 ? .085 : .036);
      }
      return notes;
    }
    if (step === 0 || (!bridge && !rest && step === (even ? 5 : 3))) {
      voicing.forEach((n, k) => {
        if (!step || k > 0) add('keys', n, k * .016, step ? 1.03 : 2.25, step ? .063 : .102);
      });
    }
    if (!step) add('bass', bass, .006, bridge ? 2.2 : 1.4, .22);
    if (step === 4 && !rest && !bridge) add('bass', bass + (even ? 7 : 12), .01, .85, .14);
    if (step === 7 && !rest && !even) {
      const next = chords[sequence[(i + 1) % sequence.length]][0];
      add('bass', next + (pass % 2 ? 2 : -1), .005, .21, .1);
    }
    const note = phrases[(i + pass) % phrases.length][step];
    if (note >= 0 && (!rest || step === 0) && (i % 4 !== 2 || bridge)) {
      add('bell', lead[note] - (bridge ? 12 : 0), .035, 1.05, .086);
    }
    if (!rest && !bridge) {
      if (step === 0 || step === (even ? 3 : 4)) add('kick', 0, 0, .32, step ? .19 : .27);
      if (step === 2 || step === 6) add('rim', 0, .028, .145, .19);
      if (step % 2 || i % 4 === 3) add('hat', 0, .009, step === 7 ? .105 : .052, step % 2 ? .07 : .033);
      if (step === 7 && i % 8 === 7) add('rim', 0, .17, .09, .083);
    }
    return notes;
  }

  // A player who already turned off sound should get a quiet first launch.
  // Once chosen, music and effects have independent switches.
  function preferences() {
    let saved, quiet = false;
    try { saved = JSON.parse(W.localStorage.getItem(KEY)); } catch (e) {}
    try { quiet = JSON.parse(W.localStorage.getItem('mathcosmos-feel'))?.sound === false; } catch (e) {}
    return {
      enabled: typeof saved?.enabled === 'boolean' ? saved.enabled : !quiet,
      volume: Number.isFinite(saved?.volume) ? clamp(Math.round(saved.volume), 0, 100) : 28
    };
  }
  let prefs = preferences();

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

  let track = 0, bar = 0, step = 0, due = 0, clock = 0;
  let clip = null, fileAt = 0, timeout = 0;
  function remember() {
    try {
      const position = {track,bar,step};
      if (songs[track].file) {
        position.file = songs[track].file;
        position.seconds = clip?.currentTime || fileAt;
      }
      W.localStorage.setItem(POSITION, JSON.stringify(position));
    } catch (e) {}
  }
  function restore() {
    try {
      const p = JSON.parse(W.localStorage.getItem(POSITION) || 'null');
      // An existing choice always wins. Only a fresh playlist opens on a new recording.
      if (!p && songs[firstExtra]) { track = firstExtra; return; }
      if (typeof p?.file === 'string') {
        const id = songs.findIndex(s => s.file === p.file);
        if (id >= 0) {
          track = id;
          bar = step = 0;
          fileAt = Number.isFinite(p.seconds) && p.seconds > 0 ? p.seconds : 0;
        }
        return;
      }
      if (p && Number.isInteger(p.track) && songs[p.track] &&
          Number.isInteger(p.bar) && p.bar >= 0 && p.bar < songs[p.track].sequence.length &&
          Number.isInteger(p.step) && p.step >= 0 && p.step < songs[p.track].steps) {
        ({track, bar, step} = p);
      }
    } catch (e) {}
  }
  restore();
  let ctx, noise, music, channel, fx, playing = false, ducked = false;
  let away = false, pageOut = false, unlocked = false, navigating = false;
  // Only a destination or the soundtrack controls can start the music.
  // A gear tap only opens settings. The current track follows navigation.
  const STARTERS = '[data-music-start],.vgh-cta,[data-quest]';
  let armed = false;
  const starts = target => { try { return !!(target && typeof target.closest === 'function' && target.closest(STARTERS)); } catch (e) { return false; } };
  const active = new Map();
  const hidden = () => away || pageOut || D?.hidden;
  const effectsOn = () => W.VGFeel?.get?.().sound !== false;
  const level = () => prefs.volume / 100 * (ducked ? .135 : .68);
  const fade = (bus, value, time) => bus.gain.setTargetAtTime(value, ctx.currentTime, time);
  function cut(bus, after) {
    for (const [source, owner] of active) if (owner === bus) {
      try { source.stop(ctx.currentTime + after); } catch (e) {}
      active.delete(source);
    }
  }
  function prepare(continuing = false) {
    if (!Audio || !unlocked || hidden()) return false;
    if (!ctx || ctx.state === 'closed') {
      ctx = new Audio();
      const master = ctx.createDynamicsCompressor();
      master.connect(ctx.destination);
      music = ctx.createGain();
      music.gain.value = 0;
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 4400;
      music.connect(low);
      low.connect(master);
      fx = ctx.createGain();
      fx.gain.value = .62;
      fx.connect(master);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
      ctx.onstatechange = () => {
        if (ctx.state !== 'running' && unlocked) silence();
      };
    }
    if (ctx.state !== 'running') {
      if (continuing) return false;
      ctx.resume()?.catch(() => silence());
    }
    return true;
  }

  // All sources, including moving filters, run on the audio clock. A short
  // attack and release avoid clicks even when a note is only a few ms long.
  function voice(bus, at, wave, hz, length, amp, end, attack = .01, pan = 0) {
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
      stereo.connect(bus);
    } else env.connect(bus);
    active.set(src, bus);
    src.onended = () => active.delete(src);
    if (air) src.start(at, Math.random());
    else src.start(at);
    src.stop(at + length + .015);
  }
  function instrument({part, midi, offset, duration, level}, when) {
    const t = when + offset, f = pitch(midi);
    const sound = (wave, hz, len, gain, to, attack, pan) => voice(channel, t, wave, hz, len, gain, to, attack, pan);
    switch (part) {
      case 'felt':
        sound('sine', f, duration, level, f*.9994, .012, midi < 60 ? -.24 : .18);
        sound('triangle', f*2.001, duration*.54, level*.26, f*2, .007);
        sound('sine', f*3.008, .26, level*.092, 0, .005);
        break;
      case 'bow':
        sound('triangle', f*.994, duration, level, f, .083, -.2);
        sound('sine', f*2.002, duration*.84, level*.42, f*2, .101, .16);
        break;
      case 'keys':
        sound('triangle', f, duration, level, f * .999, .027, midi >= 64 ? .23 : -.23);
        sound('sine', f * 2.003, .37, level * .28);
        break;
      case 'bell':
        sound('sine', f, duration, level, f * 1.002, .024, .14);
        sound('sine', f * 3.003, .23, level * .16);
        voice(channel, t + 45 / songs[track].bpm, 'sine', f * .998, .71, level * .22, 0, .05, -.36);
        break;
      case 'pluck':
        sound('triangle', f * 1.003, duration, level, f, .006, -.19);
        sound('sine', f * 2, .16, level * .46, 0, .004);
        break;
      case 'mallet':
        sound('sine', f, duration, level, 0, .009, .18);
        sound('sine', f * 4.01, .19, level * .21, 0, .004);
        break;
      case 'flute':
        sound('sine', f * .984, duration, level, f, .16, -.17);
        sound('air', f * 3, .42, level * .18, f * 2, .09);
        break;
      case 'pad':
        sound('sine', f * .997, duration, level, f, .42, -.28);
        sound('triangle', f * 1.003, duration, level * .56, f, .58, .31);
        break;
      case 'brush': sound('air', 1860, duration, level, 3810, .069, -.28); break;
      case 'wood': sound('sine', 570, duration, level, 427, .002, .21); break;
      case 'bass':
        sound('sine', f * 1.009, duration, level, f, .038);
        sound('triangle', f * 2, duration, level * .35, 0, .021);
        break;
      case 'kick': sound('sine', 135, duration, level, 42, .005); break;
      case 'rim':
        sound('sine', 257, duration, level * .56, 167, .003);
        sound('air', 1740, duration, level, 895, .005, .18);
        break;
      case 'hat': sound('air', 6470, duration, level, 5400, .002, -.27); break;
    }
  }
  // Fade only the outgoing part. Overlap the new attack with its tail, so
  // skipping never cuts a flight effect or changes the narration mix.
  function swapChannel() {
    if (channel) {
      fade(channel, 0, .053);
      cut(channel, .3);
    }
    channel = ctx.createGain();
    channel.gain.value = 0;
    channel.connect(music);
    fade(channel, 1, .073);
  }
  // One optional file at a time. Stream through a local audio element so
  // a phone never needs a full song decoded into an AudioBuffer. Invalidate
  // callbacks first. A rejected play promise can arrive after a manual skip.
  function releaseFile() {
    W.clearTimeout?.(timeout);
    const audio = clip;
    clip = null;
    if (audio) {
      fileAt = audio.currentTime || fileAt;
      audio.onloadedmetadata = audio.onplaying = audio.onended = audio.onerror = null;
      try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) {}
    }
  }
  function startFile() {
    W.clearInterval(clock);
    let audio;
    const fail = () => { if (playing && clip === audio) selectTrack(0); };
    try {
      audio = clip = new W.Audio();
      audio.volume = level() * .42;
      audio.onended = () => { if (clip === audio) next(); };
      audio.onerror = fail;
      audio.onloadedmetadata = () => {
        if (clip === audio && fileAt > 0 && fileAt < audio.duration) audio.currentTime = fileAt;
      };
      audio.onplaying = () => { if (clip === audio) W.clearTimeout?.(timeout); };
      timeout = W.setTimeout?.(fail, 8000);
      audio.src = 'music/' + songs[track].file;
      audio.play()?.catch(fail);
    } catch (e) {
      if (!audio || audio === clip) selectTrack(0);
    }
  }
  function startTrack(delay) {
    W.clearInterval(clock);
    swapChannel();
    if (songs[track].file) { startFile(); return; }
    due = ctx.currentTime + delay;
    clock = W.setInterval(schedule, 82);
    schedule();
  }
  function selectTrack(id) {
    if (!Number.isInteger(id) || !songs[id]) return;
    releaseFile();
    track = id;
    fileAt = bar = step = 0;
    remember();
    if (playing) startTrack(.045);
    paint();
  }
  function next() { selectTrack((track + 1) % songs.length); }
  function schedule() {
    if (!playing || clip) return;
    // Skip missed time after a stalled frame so delayed notes never pile up.
    if (due < ctx.currentTime) due = ctx.currentTime + .016;
    while (due < ctx.currentTime + .22) {
      const song = songs[track];
      score(bar, step, track).forEach(note => instrument(note, due));
      due += (60 / song.bpm) * (step % 2 ? 1 - song.swing : song.swing);
      if (++step === song.steps) {
        step = 0;
        if (++bar === song.sequence.length) {
          bar = 0;
          track = (track + 1) % songs.length;
          swapChannel();
          paint();
          remember();
          if (songs[track].file) { startFile(); return; }
        }
        /* The bar within a track is stored when the music stops (pause, page hidden or left), not on every bar:
           fewer storage writes on a phone (4.4). */
      }
    }
  }
  function stopMusic(immediate = false) {
    if (!playing) return;
    remember();
    playing = false;
    W.clearInterval(clock);
    releaseFile();
    fade(music, 0, .065);
    cut(channel, immediate ? 0 : .34);
  }
  function sync() {
    try {
      if (!effectsOn() && fx) { fade(fx, 0, .012); cut(fx, .07); }
      if (prefs.enabled && prefs.volume && unlocked && armed && !hidden()) {
        if (prepare()) {
          fade(music, level(), playing ? .06 : .14);
          if (clip) clip.volume = level() * .42;
          if (!playing) {
            playing = true;
            startTrack(.025);
          }
        }
      } else stopMusic();
    } catch (e) { stopMusic(); }
    paint();
  }
  function set(changes) {
    if (typeof changes.enabled === 'boolean') prefs.enabled = changes.enabled;
    if (Number.isFinite(changes.volume)) prefs.volume = clamp(Math.round(changes.volume), 0, 100);
    try { W.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
    sync();
  }
  function silence() {
    unlocked = false;
    stopMusic(true);
    if (ctx) {
      // Zero gains before suspension. An interrupted phone may resume its
      // context on its own, but the player still waits for a fresh gesture.
      for (const bus of [music, fx]) if (bus) {
        bus.gain.cancelScheduledValues(ctx.currentTime);
        bus.gain.setValueAtTime(0, ctx.currentTime);
        cut(bus, 0);
      }
      if (ctx.state === 'running') ctx.suspend()?.catch(() => {});
    }
    paint();
  }
  function gesture(event) {
    if (event.isTrusted === false || hidden()) return;
    const start = event.type === 'click' && !armed && starts(event.target);
    if (start) armed = true;
    if (!start && unlocked && (!ctx || ctx.state === 'running')) return;
    if (event.type === 'keydown' && (event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
        ['Escape','Shift','Tab','CapsLock'].includes(event.key))) return;
    unlocked = true;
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
      if (!prepare()) return;
      fade(fx, .62, .012);
      const now = ctx.currentTime, scale = Number.isFinite(seconds) ? clamp(seconds / lengths[name], .4, 3) : 1;
      const play = (offset, wave, start, end, duration, gain, attack = .006, pan = 0) =>
        voice(fx, now + offset * scale, wave, start, duration * scale, gain, end, attack * scale, pan);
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
          [62,69,73,76].forEach((n, i) => play(i * .088, 'sine', pitch(n), 0, .47, .15));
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
    const status = !Audio ? 'Audio unavailable' : !prefs.enabled ? 'Paused' :
      !prefs.volume ? 'Muted' : playing ? 'Playing' : 'Ready';
    view.querySelector('.mcr-title').textContent = songs[track].name;
    view.querySelector('.mcr-choose').value = String(track);
    view.querySelector('.mcr-index').textContent = (track + 1) + ' of ' + songs.length;
    view.querySelector('.mcr-style').textContent = songs[track].genre || '';
    play.setAttribute('aria-checked', String(playing));
    play.title = playing ? 'Pause music' : 'Play music';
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
          <div class="mcr-section">Soundtrack<span class="mcr-status" role="status"></span></div>
          <div class="mcr-song">
            <span class="mcr-record" aria-hidden="true"></span>
            <span class="mcr-info">
              <span aria-live="polite" aria-atomic="true">
                <b class="mcr-title"></b><span class="mcr-meta"><span class="mcr-style"></span><span class="mcr-index"></span></span>
              </span>
              <select class="mcr-choose" aria-label="Choose track" data-quiet ${Audio ? '' : 'disabled'}></select>
            </span>
            <button type="button" class="mcr-play" role="switch" data-quiet aria-label="Music" ${Audio ? '' : 'disabled'}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M7 4 20 12 7 20Z"/><path d="M6 4h4v16H6ZM14 4h4v16h-4Z"/>
              </svg>
            </button>
            <button type="button" class="mcr-next" data-quiet aria-label="Next track" title="Next track" ${Audio ? '' : 'disabled'}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M5 4 16 12 5 20ZM17 4h3v16h-3Z"/></svg>
            </button>
          </div>
          <label class="mcr-level">Volume<input type="range" aria-label="Music volume" min="0" max="100" step="1" ${Audio ? '' : 'disabled'}>
            <span class="mcr-volume" aria-hidden="true"></span>
          </label>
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
    if (version) view.querySelector('.mcr-version').textContent = 'MathCosmos ' + version;
    const box = view.querySelector('.mcr-panel'), toggle = full ? null : view.querySelector('.mcr-toggle');
    const picker = view.querySelector('.mcr-choose');
    songs.forEach((song, i) => {
      const option = D.createElement('option');
      option.textContent = song.name + (song.genre ? ' · ' + song.genre : '');
      option.value = String(i);
      picker.appendChild(option);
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
    function choose(id) {
      selectTrack(id);
      if (prefs.enabled && !playing) { armed = true; sync(); }
    }
    picker.onchange = () => choose(Number(picker.value));
    view.querySelector('.mcr-next').onclick = () => choose((track + 1) % songs.length);
    view.querySelector('.mcr-play').onclick = () => {
      armed = true;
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
    mount, cue, set, sync, next, display, back: () => close(true),
    get: () => ({...prefs, playing, track, bar, step, title:songs[track].name, count:songs.length}),
    pause() { away = true; silence(); },
    resume() { away = false; },
    duck(active) {
      ducked = !!active;
      if (clip) clip.volume = level() * .42;
      if (playing) fade(music, level(), ducked ? .044 : .26);
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = {score, pitch, lengths, songs};
  if (!D?.addEventListener || !W.addEventListener) return;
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
    if (event.persisted) { prefs = preferences(); restore(); sky = readDisplay(); notifyDisplay(); }
    // Continue only if this document is already audio-enabled. A blocked
    // browser still needs a gesture before we call AudioContext.resume().
    try {
      const until = Number(W.sessionStorage.getItem(CONTINUE)) + 8000;
      W.sessionStorage.removeItem(CONTINUE);
      if (!playing && !event.persisted && Date.now() < until && prefs.enabled && prefs.volume && !hidden() &&
          D.referrer && new URL(D.referrer).origin === W.location.origin) {
        unlocked = true; armed = true;
        if (prepare(true)) sync();
        else unlocked = false;
      }
    } catch (e) { if (!playing) unlocked = false; }
    paint();
  });
  W.addEventListener('storage', event => {
    if (event.key === KEY) { prefs = preferences(); sync(); }
    if (event.key === DISPLAY) { sky = readDisplay(); notifyDisplay(); }
  });
})(typeof window === 'undefined' ? {} : window);
