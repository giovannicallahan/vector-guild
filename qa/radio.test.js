/* node qa/radio.test.js — virtual Web Audio clock and controls, no speaker or device needed. */
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.resolve(__dirname, '../game/radio.js'), 'utf8');
const {score, pitch, lengths, songs} = require('../game/radio.js');
assert.equal(pitch(69), 440);
const tracks = new Set(), bars = new Set();
for (let bar = 0; bar < 128; bar++) {
  const events = Array.from({length:8}, (_, step) => score(bar, step));
  bars.add(JSON.stringify(events));
  for (const {part, midi, duration, level, offset} of events.flat()) {
    tracks.add(part);
    assert.ok(pitch(midi) > 0 && duration > .01 && offset >= 0 && level > 0 && level <= .4);
  }
}
assert.ok(bars.size > 30, 'music varies across repetitions');
assert.deepEqual([...tracks].sort(), ['bass','bell','hat','keys','kick','rim']);
assert.equal(songs.length, 10);
assert.equal(new Set(songs.map(s => s.name)).size, songs.length);
assert.equal(new Set(songs.map(s => s.bpm)).size, songs.length);
const grooves = new Set(), tunes = new Set();
for (const [id, song] of songs.entries()) {
  const beats = Array.from({length:song.sequence.length * song.steps}, (_, i) =>
    score(Math.floor(i/song.steps), i%song.steps, id));
  assert.ok(beats.flat().every(n => n.part && Number.isFinite(n.midi) &&
    n.duration > 0 && n.level > 0 && n.level <= .4 && n.offset >= 0 && n.offset < .25));
  if (song.style === 'piano') {
    assert.ok(beats.flat().every(n => n.part === 'felt'), 'solo nocturne has no rhythm machine');
    assert.equal(song.steps,6);
    assert.ok(new Set(beats.flat().map(n => n.midi)).size > 15);
  }
  grooves.add(JSON.stringify(beats.slice(0, 16).map(rows => rows.filter(n => !n.midi).map(n => n.part))));
  tunes.add(JSON.stringify(beats.slice(0, 16).map(rows => rows.filter(n => n.midi).map(n => n.midi))));
}
assert.equal(grooves.size, songs.length);
assert.equal(tunes.size, songs.length);

const PLAY = {closest: sel => sel.includes('.vgh-cta') ? PLAY : null}, ELSEWHERE = {closest: () => null};
function player(storage = new Map(), supported = true, session = new Map(), blocked = false, files = []) {
  const events = {}, timers = new Set(), instances = [], started = [], views = [];
  /* Simulate a deliberate music starter unless a test supplies another target. */
  const emit = (type, event = {}) => events[type]?.({type, isTrusted:true, ...(type === 'click' ? {target:PLAY} : {}), ...event});
  const on = (type, fn) => { events[type] = fn; };
  const param = () => ({
    value: 1, cancelScheduledValues() {},
    setValueAtTime(v, time) { assert.ok(Number.isFinite(time + v)); this.value = v; },
    linearRampToValueAtTime(v, time) { this.setValueAtTime(v, time); },
    exponentialRampToValueAtTime(v, time) { assert.ok(v > 0); this.setValueAtTime(v, time); },
    setTargetAtTime(v, time, tau) { assert.ok(tau > 0); this.setValueAtTime(v, time); }
  });
  const node = () => ({
    connect() {}, gain:param(), frequency:param(), pan:param(), Q:param(),
    start(time) { this.at = time; started.push(this); },
    stop(time) { this.end = time; }
  });
  class Context {
    constructor() { this.state = blocked ? 'suspended' : 'running'; this.currentTime = 0; this.sampleRate = 44100; this.gains = []; instances.push(this); }
    createGain() { const n = node(); this.gains.push(n.gain); return n; }
    createDynamicsCompressor() { return node(); }
    createBiquadFilter() { return node(); }
    createBuffer(_, length) { return {getChannelData: () => new Float32Array(length)}; }
    createBufferSource() { return node(); }
    createStereoPanner() { return node(); }
    createOscillator() { return node(); }
    suspend() { this.state = 'suspended'; }
    resume() { this.state = 'running'; }
  }
  const el = () => {
    const parts = new Map();
    return {
      isConnected:true, offsetHeight:120, offsetWidth:260, style:{}, classList:{toggle() {}},
      getBoundingClientRect() { return {top:8, right:320, bottom:52}; },
      querySelector(k) { if (!parts.has(k)) parts.set(k, el()); return parts.get(k); },
      options:[], appendChild(option) { this.options.push(option); },
      setAttribute(k, v) { this[k] = v; }, focus() {}, contains() { return true; }
    };
  };
  const document = {addEventListener:on, createElement:el, querySelectorAll:() => views};
  const clips = [], timeouts = new Set();
  class Recording {
    constructor() { this.currentTime = 0; this.duration = 90; clips.push(this); }
    play() { this.paused = false; return {catch:fn => {this.reject = fn;}}; }
    pause() { this.paused = true; }
    removeAttribute(key) { delete this[key]; }
    load() {}
  }
  const displayEvents = [];
  const motion = {matches:false,addEventListener(type, fn) { if (type === 'change') this.change = fn; }};
  const window = {
    matchMedia: () => motion,
    CustomEvent: class { constructor(type, {detail}) { this.type=type; this.detail=detail; } },
    dispatchEvent(event) { if (event.type === 'mc-display') displayEvents.push({...event.detail}); },
    MCMusic:files, Audio:Recording,
    setTimeout(fn) { timeouts.add(fn); return fn; }, clearTimeout(fn) { timeouts.delete(fn); },
    document, innerWidth:320, innerHeight:600, AudioContext:supported ? Context : null, addEventListener:on,
    sessionStorage:{getItem:k => session.get(k),setItem:(k,v) => session.set(k,v),removeItem:k => session.delete(k)},
    location:{origin:'https://example.test'},
    setInterval(fn) { timers.add(fn); return fn; }, clearInterval(fn) { timers.delete(fn); },
    localStorage:{getItem:k => storage.get(k),setItem:(k,v) => storage.set(k,v)},
    VGFeel:{sound:true,get() { return {sound:this.sound}; },
      set(value) { Object.assign(this,value); window.VGRadio.sync(); }}
  };
  vm.runInNewContext(source, {window,URL});
  return {api:window.VGRadio, motion, displayEvents, document, emit, timers, instances, started, feel:window.VGFeel,clips,timeouts,
    mount:settings => window.VGRadio.mount({appendChild(v) { views.push(v); }}, {settings})};
}

// Inspecting settings must never start the soundtrack. The first deliberate
// play tap works even before entering a destination or a lesson.
{
  const store = new Map([['mathcosmos-display','{"constellations":0,"detail":"constructor","reduced":"false"}']]);
  const gear = player(store);
  const view = gear.mount(false), find = selector => view.querySelector(selector);
  const toggle = find('.mcr-toggle');
  assert.match(view.innerHTML,/aria-label="Settings"/);
  assert.deepEqual({...gear.api.display()}, {reduced:false, constellations:true, detail:'auto'});
  gear.emit('click',{target:{closest:sel=>sel.includes('.mcr-toggle') ? toggle : null}});
  toggle.onclick();
  assert.equal(gear.instances.length, 0);
  assert.equal(toggle['aria-expanded'],'true');
  assert.equal(find('.mcr-play')['aria-checked'],'false');
  find('.mcr-play').onclick();
  assert.equal(gear.api.get().playing,true);
  find('[data-mcr-sound]').onchange({target:{checked:false}});
  assert.equal(gear.feel.sound,false);
  assert.equal(gear.api.get().playing,true);
  find('.mcr-detail').onchange({target:{value:'low'}});
  find('[data-mcr-constellations]').onchange({target:{checked:false}});
  const latest = () => gear.displayEvents.at(-1);
  assert.deepEqual(latest(), {reduced:false, constellations:false, detail:'low'});
  gear.motion.matches=true; gear.motion.change();
  assert.ok(find('[data-mcr-reduced]').disabled && latest().reduced);
  gear.motion.matches=false; gear.motion.change();
  assert.ok(!find('[data-mcr-reduced]').disabled && !latest().reduced);
  find('[data-mcr-reduced]').onchange({target:{checked:true}});
  assert.deepEqual({...player(store).api.display()}, {reduced:true,constellations:false,detail:'low'});
  store.set('mathcosmos-display','{"detail":"high"}');
  gear.emit('storage',{key:'mathcosmos-display'});
  assert.deepEqual(latest(),{reduced:false,constellations:true,detail:'high'});
  assert.equal(find('.mcr-detail').value,'high');
  assert.ok(gear.api.back());
  assert.equal(toggle['aria-expanded'],'false');
  assert.equal(gear.api.back(),false);
}

const storage = new Map(), p = player(storage);
const small = p.mount(false), wide = p.mount(true);
assert.equal(p.api.get().volume, 28);
p.api.cue('launch');
p.emit('click', {isTrusted:false});
p.emit('keydown', {key:'Tab'});
assert.equal(p.instances.length, 0);
/* A tap or a key anywhere else does not start the music (4.4); Play does. */
p.emit('click', {target:ELSEWHERE});
p.emit('keydown', {key:'Enter'});
assert.equal(p.api.get().playing, false, 'no music from a tap elsewhere');
assert.equal(p.instances.length, 0);
p.emit('click');
const context = p.instances[0], [music, fx] = context.gains;
assert.ok(p.api.get().playing && p.started.length > 10);
assert.equal(p.timers.size, 1);
const initial = music.value;
p.api.duck(true);
assert.ok(music.value < initial / 3);
p.api.duck(false);
assert.equal(music.value, initial);
small.querySelector('.mcr-toggle').onclick();
assert.equal(small.querySelector('.mcr-panel').hidden, false);
assert.equal(p.api.back(), true);
assert.equal(p.api.back(), false);
wide.querySelector('input').oninput({target:{value:'65'}});
assert.equal(small.querySelector('.mcr-volume').textContent, '65%');
assert.equal(fx.value, .62);
for (const key of Object.keys(lengths)) {
  const begin = p.started.length;
  p.api.cue(key, lengths[key]);
  const layers = p.started.slice(begin);
  assert.ok(layers.length >= 2, key + ' has distinct sound layers');
  assert.ok(layers.every(v => v.end > v.at && v.end < lengths[key] + .06));
}
const before = p.started.length;
p.feel.sound = false;
p.api.sync();
p.api.cue('dock');
assert.equal(p.started.length, before);
assert.equal(fx.value, 0);
assert.ok(music.value > 0);
context.currentTime = 300;
p.timers.forEach(fn => fn());
assert.ok(p.started.length - before < 24, 'late scheduler skips the backlog');
p.api.pause();
p.emit('click');
assert.equal(p.timers.size, 0);
assert.equal(context.state, 'suspended');
p.api.resume();
assert.equal(p.api.get().playing, false);
p.emit('keydown', {key:'Enter'});
assert.equal(p.timers.size, 1);
p.document.hidden = true;
p.emit('visibilitychange');
assert.equal(p.timers.size, 0);
p.document.hidden = false;
p.emit('visibilitychange');
assert.equal(p.timers.size, 0);
p.emit('click');
assert.equal(p.timers.size, 1);
context.state = 'interrupted';
context.onstatechange();
assert.equal(p.timers.size, 0);
p.emit('click');
assert.equal(p.instances.length, 1);
p.emit('pagehide');
p.emit('pageshow');
assert.equal(p.timers.size, 0);
p.emit('click');
small.querySelector('.mcr-play').onclick();
assert.equal(p.timers.size, 0);
assert.equal(wide.querySelector('.mcr-play')['aria-checked'], 'false');
assert.match(source, /class="mcr-play" role="switch"/, 'the radio panel\'s music button is an on/off switch');
assert.match(source, /STARTERS = '\[data-music-start\],\.vgh-cta,\[data-quest\]'/);
p.feel.sound = true;
p.api.cue('launch');
assert.ok(fx.value > 0 && !p.api.get().playing);
const fresh = player(storage);
fresh.emit('click');
assert.equal(fresh.api.get().enabled, false);
assert.equal(fresh.api.get().volume, 65);
assert.equal(fresh.instances.length, 0);
const quiet = player(new Map([['mathcosmos-feel','{"sound":false}']]));
quiet.emit('click');
assert.equal(quiet.instances.length, 0);
quiet.api.set({enabled:true, volume:120});
assert.ok(quiet.api.get().playing && quiet.api.get().volume === 100);
quiet.api.set({volume:0});
assert.equal(quiet.timers.size, 0);
const unsupported = player(new Map(), false);
unsupported.emit('click');
unsupported.api.cue('launch');
assert.equal(unsupported.timers.size, 0);
const saved = new Map(), session = new Map(), first = player(saved, true, session);
const pop = first.mount(false), settings = first.mount(true);
first.emit('click');
pop.querySelector('.mcr-next').onclick();
assert.equal(settings.querySelector('.mcr-title').textContent, 'Sunlit Bay');
assert.equal(settings.querySelector('.mcr-index').textContent, '2 of 10');
settings.querySelector('.mcr-next').onclick();
assert.equal(pop.querySelector('.mcr-title').textContent, 'Red Moon');
assert.equal(first.timers.size, 1);
function advance(p, seconds) {
  const ctx = p.instances[0], end = ctx.currentTime + seconds;
  while (ctx.currentTime < end) {
    ctx.currentTime += .082;
    p.timers.forEach(fn => fn());
  }
}
/* The position is stored when the music stops or the track changes, not on every bar (4.4: fewer writes). */
let positionWrites = 0;
{ const set = saved.set.bind(saved); saved.set = (k, v) => { if (k === 'mathcosmos-radio-bar') positionWrites++; return set(k, v); }; }
advance(first, 13);
assert.ok(positionWrites <= 1, 'bars played without a storage write each: ' + positionWrites);
const point = api => [api.get().track, api.get().bar, api.get().step];
assert.ok(first.api.get().bar > 0);
first.emit('pagehide');
const nextPage = player(saved, true, session);
assert.deepEqual(point(nextPage.api), point(first.api));
nextPage.document.referrer = 'https://example.test/index.html';
nextPage.emit('pageshow');
assert.ok(nextPage.api.get().playing);
nextPage.emit('click');
nextPage.emit('pagehide');
const restricted = player(saved, true, session, true);
restricted.document.referrer = 'https://example.test/realm.html';
restricted.emit('pageshow');
assert.equal(restricted.api.get().playing, false);
restricted.emit('click');
assert.equal(restricted.timers.size, 1);
restricted.api.set({enabled:false});
const paused = point(restricted.api);
restricted.emit('pagehide');
const reopened = player(saved);
reopened.emit('click');
assert.deepEqual(point(reopened.api), paused);
assert.equal(reopened.api.get().playing, false);
const loop = player();
loop.emit('click');
for (let i = 0; i < songs.length; i++) {
  assert.equal(loop.api.get().track, i);
  const song = songs[i];
  advance(loop, song.sequence.length * song.steps * 30 / song.bpm);
  assert.equal(loop.timers.size, 1);
  assert.equal(loop.api.get().track, (i+1)%songs.length);
}
assert.equal(loop.instances.length, 1);
// Always check the actual manifest as well as the simulated failure cases.
const musicPath = path.resolve(__dirname, '../game/music'), manifest = {};
vm.runInNewContext(fs.readFileSync(path.join(musicPath,'tracks.js'),'utf8'),{window:manifest});
assert.ok(Array.isArray(manifest.MCMusic));
const library = player(new Map(), true, new Map(), false, manifest.MCMusic);
assert.equal(library.api.get().count, songs.length + manifest.MCMusic.length, 'valid, distinct local files');
for (const item of manifest.MCMusic) assert.ok(fs.statSync(path.join(musicPath,item.file)).size > 0);

const files = [
  null, {name:'Remote',file:'https://example.org/sound.mp3'}, {name:'Outside',file:'../track.mp3'},
  {name:'Nested',file:'music/track.mp3'}, {name:'Missing'}, {name:' ',file:'space.mp3'},
  {name:'Quiet Orbit',file:'quiet-orbit.mp3'}, {name:'Duplicate',file:'quiet-orbit.mp3'},
  {name:'Piano Study',file:'piano_02.mp3'}
];
const withFiles = (data=new Map(), list=files) => player(data,true,new Map(),false,list);
const firstExtra = withFiles();
assert.equal(firstExtra.api.get().title, 'Quiet Orbit', 'a new listener starts on the first bundled recording');
firstExtra.emit('click');
assert.equal(firstExtra.clips[0].src, 'music/quiet-orbit.mp3');
const positions = new Map([['mathcosmos-radio-bar', '{"track":2,"bar":0,"step":0}']]), custom = withFiles(positions);
assert.equal(custom.api.get().title, 'Red Moon', 'saved preferences survive a playlist update');
const panel = custom.mount(false), menu = panel.querySelector('.mcr-choose');
assert.equal(custom.api.get().count,12);
assert.deepEqual(menu.options.map(o=>o.textContent),[...songs.map(s=>s.name),'Quiet Orbit','Piano Study']);
assert.equal(custom.clips.length,0,'no MP3 touched at launch');
custom.emit('click');
menu.value='6';
menu.onchange();
assert.equal(custom.api.get().title,'Nocturne');
assert.equal(custom.timers.size,1);
menu.value='10';
menu.onchange();
assert.equal(custom.timers.size,0,'synth clock stops during a file');
const firstFile=custom.clips[0];
assert.equal(firstFile.src,'music/quiet-orbit.mp3');
assert.equal(firstFile.paused,false);
firstFile.onplaying();
assert.equal(custom.timeouts.size,0);
const originalVolume=firstFile.volume;
custom.api.duck(true);
assert.ok(firstFile.volume<originalVolume/3);
custom.api.duck(false);
custom.api.set({volume:65});
assert.ok(firstFile.volume>originalVolume);
firstFile.currentTime=23.5;
custom.emit('pagehide');
assert.equal(firstFile.paused,true);
assert.equal(firstFile.src,undefined);
const resumed=withFiles(positions);
assert.equal(resumed.api.get().title,'Quiet Orbit');
resumed.emit('click');
const continued=resumed.clips[0];
continued.onloadedmetadata();
assert.equal(continued.currentTime,23.5);
continued.onended();
assert.equal(resumed.api.get().title,'Piano Study');
continued.reject();
assert.equal(resumed.api.get().title,'Piano Study','a stale callback cannot skip a later song');
resumed.clips[1].onended();
assert.equal(resumed.api.get().track,0);
assert.equal(resumed.timers.size,1);

// Exercise the automatic transition on the last synth bar, both media error
// paths and the startup timeout. A stale event must not create a second clock.
for (const failure of ['onerror','reject','timeout']) {
  const last=songs.at(-1);
  const test=withFiles(new Map([['mathcosmos-radio-bar',JSON.stringify({
    track:songs.length-1, bar:last.sequence.length-1, step:last.steps-1
  })]]));
  test.emit('click');
  assert.equal(test.api.get().title,'Quiet Orbit');
  assert.equal(test.timers.size,0);
  const clip=test.clips[0];
  if (failure==='timeout') [...test.timeouts][0]();
  else clip[failure]();
  assert.ok(clip.paused);
  assert.equal(test.api.get().track,0);
  assert.ok(test.api.get().playing);
  assert.equal(test.timeouts.size,0);
  assert.equal(test.timers.size,1);
  assert.ok(test.started.length>10);
}
console.log('Settings OK · independent switches, display preferences, ten originals, track picker, MP3 handoff and 8 cues');
