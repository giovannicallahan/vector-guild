/* node qa/radio.test.js — virtual Web Audio clock and controls, no speaker or device needed. */
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.resolve(__dirname, '../game/radio.js'), 'utf8');
const {lengths, songs} = require('../game/radio.js');
assert.equal(songs.length,0,'only the loaded recordings are music');
const musicPath = path.resolve(__dirname, '../game/music'), manifest = {};
vm.runInNewContext(fs.readFileSync(path.join(musicPath,'tracks.js'),'utf8'),{window:manifest});
const recordings = manifest.MCMusic;
assert.ok(Array.isArray(recordings));
assert.equal(recordings.length,18);
assert.equal(new Set(recordings.map(t=>t.file)).size,18);
assert.equal(new Set(recordings.map(t=>t.name)).size,18);
for (const key of [undefined,'math','chance','science','proof','quantum'])
  assert.equal(recordings.filter(t=>t.universe===key).length,3);
assert.deepEqual(Array.from(recordings.slice(0,3),s=>s.file),
  ['light-between-galaxies.mp3','midnight-telemetry.mp3','celesta-drift.mp3']);
for (const item of recordings) assert.ok(fs.statSync(path.join(musicPath,item.file)).size > 0);
const POSITION = 'mathcosmos-radio-bar', KEY = 'mathcosmos-radio';
const originals = recordings.slice(0,3);

const PLAY = {closest: sel => sel.includes('.vgh-cta') ? PLAY : null}, ELSEWHERE = {closest: () => null};
function player(storage = new Map(), supported = true, session = new Map(), files = recordings, hasPlayer = true) {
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
    constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 44100; this.gains = []; instances.push(this); }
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
  const displayEvents = [], voiceEvents = [];
  const motion = {matches:false,addEventListener(type, fn) { if (type === 'change') this.change = fn; }};
  const window = {
    matchMedia: () => motion,
    CustomEvent: class { constructor(type, {detail}) { this.type=type; this.detail=detail; } },
    dispatchEvent(event) {
      if (event.type === 'mc-display') displayEvents.push({...event.detail});
      if (event.type === 'mc-mira-voice') voiceEvents.push(event.detail);
    },
    MCMusic:files, Audio:hasPlayer ? Recording : null,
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
  return {api:window.VGRadio, voice:window.MCMiraVoice, voiceEvents, motion, displayEvents, document, emit, timers, instances, started, feel:window.VGFeel,clips,timeouts,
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

// The same voice preference controls the gear and inline settings. Neither
// narration nor effects can start, stop or alter the volume of the music.
{
  const store = new Map(), a = player(store);
  const gear = a.mount(false), inline = a.mount(true);
  const checkbox = view => view.querySelector('[data-mcr-voice]');
  assert.ok(a.voice.get() && checkbox(gear).checked && checkbox(inline).checked);
  checkbox(gear).onchange({target:{checked:false}});
  assert.ok(!a.voice.get() && !checkbox(inline).checked);
  assert.equal(player(store).voice.get(),false);
  assert.deepEqual(a.voiceEvents,[false]);
  a.voice.set(false);a.voice.set('true');
  assert.deepEqual(a.voiceEvents,[false]);
  assert.ok(a.feel.sound && a.api.get().enabled && !a.api.get().playing);
  store.set('mathcosmos-mira-voice','true');
  a.emit('storage',{key:'mathcosmos-mira-voice'});
  assert.ok(a.voice.get() && checkbox(gear).checked);
  assert.deepEqual(a.voiceEvents,[false,true]);
}

const storage = new Map(), p = player(storage);
const small = p.mount(false), wide = p.mount(true);
assert.equal(p.api.get().count,recordings.length,'all manifest recordings survive validation');
assert.equal(p.api.get().volume,28);
p.api.cue('launch');
p.emit('click',{isTrusted:false});
p.emit('keydown',{key:'Tab'});
p.emit('click',{target:ELSEWHERE});
p.emit('keydown',{key:'Enter'});
assert.equal(p.clips.length,0);
assert.equal(p.instances.length,0);
p.emit('click');
assert.equal(p.clips[0].src,'music/'+originals[0].file);
assert.ok(p.api.get().playing);
assert.equal(p.timers.size,0);
assert.equal(p.started.length,0,'no synthesizer backing the playlist');
assert.equal(p.instances.length,0,'Web Audio is only needed for effects');
const initial = p.clips[0].volume;
p.api.duck(true);
assert.ok(p.clips[0].volume<initial/3);
p.api.duck(false);
assert.equal(p.clips[0].volume,initial);
small.querySelector('.mcr-toggle').onclick();
assert.equal(small.querySelector('.mcr-panel').hidden,false);
assert.equal(p.api.back(),true);
assert.equal(p.api.back(),false);
wide.querySelector('input').oninput({target:{value:'65'}});
assert.equal(small.querySelector('.mcr-volume').textContent,'65%');
assert.ok(p.clips[0].volume>initial);
for (const key of Object.keys(lengths)) {
  const begin = p.started.length;
  p.api.cue(key,lengths[key]);
  const layers = p.started.slice(begin);
  assert.ok(layers.length>=2,key+' has distinct sound layers');
  assert.ok(layers.every(v=>v.end>v.at&&v.end<lengths[key]+.06));
}
assert.equal(p.instances.length,1);
const context = p.instances[0], fx = context.gains[0];
assert.equal(fx.value,.62);
const before = p.started.length;
p.feel.sound=false;
p.api.sync();
p.api.cue('dock');
assert.equal(p.started.length,before);
assert.equal(fx.value,0);
assert.ok(p.api.get().playing&&p.clips[0].volume>0);
p.api.pause();
p.emit('click');
assert.ok(!p.api.get().playing&&p.clips[0].paused);
assert.equal(context.state,'suspended');
p.api.resume();
assert.equal(p.api.get().playing,false);
p.emit('keydown',{key:'Enter'});
assert.equal(p.api.get().playing,true);
p.document.hidden=true;p.emit('visibilitychange');
assert.equal(p.api.get().playing,false);
p.document.hidden=false;p.emit('visibilitychange');
assert.equal(p.api.get().playing,false);
p.emit('click');
assert.ok(p.api.get().playing);
context.state='interrupted';context.onstatechange();
assert.equal(p.api.get().playing,false);
p.emit('click');p.emit('pagehide');p.emit('pageshow');
assert.equal(p.api.get().playing,false);
p.emit('click');small.querySelector('.mcr-play').onclick();
assert.equal(wide.querySelector('.mcr-play')['aria-checked'],'false');
assert.match(source,/class="mcr-play" role="switch"/);
assert.match(source,/STARTERS = '\[data-music-start\],\.vgh-cta,\[data-quest\]'/);
p.feel.sound=true;p.api.cue('launch');
assert.ok(fx.value>0&&!p.api.get().playing);
const fresh = player(storage);
fresh.emit('click');
assert.equal(fresh.api.get().enabled,false);
assert.equal(fresh.api.get().volume,65);
assert.equal(fresh.clips.length,0);
const quiet = player(new Map([['mathcosmos-feel','{"sound":false}']]));
quiet.emit('click');
assert.equal(quiet.clips.length,0);
quiet.api.set({enabled:true,volume:120});
assert.ok(quiet.api.get().playing&&quiet.api.get().volume===100);
quiet.api.set({volume:0});
assert.ok(!quiet.api.get().playing&&quiet.clips[0].paused);

// A recording is identified by filename, including after reordering. Old
// indices 10–12 without a filename are the original three recordings.
for (const [i,song] of originals.entries()) {
  const store = new Map([[KEY,'{"enabled":false,"volume":59}'],
    [POSITION,JSON.stringify({track:i+10,bar:0,step:0,seconds:13.4})]]);
  const migrated = player(store);
  assert.equal(migrated.api.get().track,i);
  assert.equal(migrated.api.get().title,song.name);
  assert.deepEqual(JSON.parse(store.get(POSITION)),{track:i,file:song.file,seconds:13.4});
  migrated.emit('click');
  assert.equal(migrated.clips.length,0);
  assert.equal(migrated.api.get().volume,59);
  const shuffled = player(store,true,new Map(),[...originals].reverse());
  assert.equal(shuffled.api.get().track,2-i);
  shuffled.emit('click');shuffled.api.set({enabled:true});
  shuffled.clips[0].onloadedmetadata();
  assert.equal(shuffled.clips[0].currentTime,13.4);
}
for(const old of [{track:9,bar:8,step:1},{track:10,file:'deleted.mp3',seconds:34},{track:-10},{track:99999}]){
  const migrated=player(new Map([[POSITION,JSON.stringify(old)]]));
  migrated.emit('click');migrated.clips[0].onloadedmetadata();
  assert.equal(migrated.api.get().track,0);
  assert.equal(migrated.clips[0].currentTime,0);
}

// The gear and inline controls follow the same file across a page change.
const saved = new Map(),session = new Map(),first = player(saved,true,session);
const pop = first.mount(false),settings = first.mount(true);
first.emit('click');
pop.querySelector('.mcr-next').onclick();
assert.equal(settings.querySelector('.mcr-title').textContent,originals[1].name);
assert.equal(settings.querySelector('.mcr-index').textContent,'2 of '+recordings.length);
settings.querySelector('.mcr-next').onclick();
assert.equal(pop.querySelector('.mcr-title').textContent,originals[2].name);
const audio = first.clips.at(-1);
audio.currentTime=23.5;audio.onplaying();
assert.equal(first.timeouts.size,0);
first.emit('pagehide');
assert.ok(audio.paused&&!audio.src);
const nextPage = player(saved,true,session);
nextPage.document.referrer='https://example.test/index.html';
nextPage.emit('pageshow');
const continued = nextPage.clips[0];
continued.onloadedmetadata();
assert.equal(continued.currentTime,23.5);
continued.onended();
assert.equal(nextPage.api.get().track,0);
continued.reject();
assert.equal(nextPage.api.get().track,0,'stale rejection ignored');
nextPage.emit('click');nextPage.emit('pagehide');
const restricted=player(saved,true,session);
restricted.document.referrer='https://example.test/realm.html';
restricted.emit('pageshow');
restricted.clips[0].reject({name:'NotAllowedError'});
assert.ok(!restricted.api.get().playing);
assert.equal(restricted.clips.length,1);
restricted.emit('click');
assert.ok(restricted.api.get().playing);

// All tracks appear in labelled groups. Automatic travel loops a trio.
// The picker overrides travel across reloads until Follow universe is enabled.
const systems=['math','chance','science','proof','quantum'];
const themes=[...originals,...systems.flatMap(universe=>[1,2,3].map(n=>({
  universe,name:universe+' '+n,file:universe+'-'+n+'.mp3',style:'Ambient'
})))];
const tripStore=new Map();
const trip=()=>player(tripStore,true,new Map(),themes);
const a=trip(), panel=a.mount(false), picker=panel.querySelector('.mcr-choose');
assert.equal(a.api.get().count,18);
assert.deepEqual(picker.options.map(g=>g.label),['Universe map','Mathematics','Likelihood','Science','Logic','Quantum']);
for (const [i,key] of systems.entries()){
  a.api.arrive(key);a.emit('click');
  const start=3*(i+1);
  assert.equal(a.api.get().track,start);
  for(let j=0;j<3;j++){
    const clip=a.clips.at(-1);
    assert.equal(clip.src,'music/'+key+'-'+(j+1)+'.mp3');
    a.api.arrive(key);
    assert.equal(clip,a.clips.at(-1),'same universe continues playback');
    clip.onended();
  }
  assert.equal(a.api.get().track,start);
}
a.api.arrive(null);
assert.equal(a.api.get().track,0);
picker.value='7';picker.onchange();
const manual=a.clips.at(-1);
a.api.arrive('science');
assert.equal(a.clips.at(-1),manual);
assert.ok(!panel.querySelector('[data-mcr-follow]').checked);
a.emit('pagehide');
const b=trip();
b.api.arrive('proof');b.emit('click');
assert.equal(b.api.get().track,7);
b.mount(true).querySelector('[data-mcr-follow]').onchange({target:{checked:true}});
assert.equal(b.api.get().track,12);
b.api.set({enabled:false});b.api.arrive('chance');
assert.ok(!b.api.get().playing&&b.api.get().track===6);
assert.equal(b.clips.length,2);

// Short visits should not always replay the opening bars of the first song.
const firstFlight=player();
firstFlight.emit('click',{target:{closest:()=>({dataset:{musicStart:'math'}})}});
assert.equal(firstFlight.clips.length,1);
assert.equal(firstFlight.clips[0].src,'music/glass-orrery.mp3');
firstFlight.api.arrive('math');
assert.equal(firstFlight.clips.length,1);
firstFlight.api.arrive(null);
assert.equal(firstFlight.api.get().track,0);
const hops=player();
hops.emit('click');
for (const index of [3,4,5,3]) {
  hops.api.arrive('math');
  assert.equal(hops.api.get().track,index);
  hops.clips.at(-1).onplaying();
  hops.api.arrive('math');
  assert.equal(hops.api.get().track,index);
  hops.api.arrive(null);
}

const files=[
  null,{name:'Remote',file:'https://example.org/sound.mp3'},{name:'Outside',file:'../track.mp3'},
  {name:'Nested',file:'music/track.mp3'},{name:'Missing'},{name:' ',file:'space.mp3'},
  {name:'Quiet Orbit',file:'quiet-orbit.mp3'},{name:'Duplicate',file:'quiet-orbit.mp3'},
  {name:'Piano Study',file:'piano_02.mp3'}
];
const withFiles=list=>player(new Map(),true,new Map(),list);
const custom=withFiles(files);
assert.equal(custom.api.get().count,2);
assert.deepEqual(custom.mount(false).querySelector('.mcr-choose').options.map(o=>o.textContent),['Quiet Orbit','Piano Study']);

// Media playback does not require Web Audio, and missing music leaves
// launch effects and the rest of the settings usable.
const effectsOff=player(new Map(),false);
effectsOff.emit('click');effectsOff.api.cue('launch');
assert.ok(effectsOff.api.get().playing&&!effectsOff.started.length);
for (const none of [withFiles([]),withFiles(files.slice(0,5)),player(new Map(),true,new Map(),originals,false)]) {
  const panel=none.mount(false);
  none.emit('click');none.api.next();none.api.arrive('math');
  assert.equal(panel.querySelector('.mcr-status').textContent,'Unavailable');
  assert.match(panel.innerHTML,/class="mcr-play"[^>]*disabled/);
  assert.ok(!none.api.get().playing&&!none.clips.length);
  none.api.cue('launch');assert.ok(none.started.length>0);
}
for (const failure of ['onerror','reject','timeout']) {
  const test=withFiles(files), view=test.mount(false);
  test.emit('click');
  for (let i=0;i<2;i++){
    const clip=test.clips[i];
    if(failure==='timeout')[...test.timeouts][0]();
    else clip[failure]();
    assert.ok(clip.paused);
  }
  assert.equal(view.querySelector('.mcr-status').textContent,'Unavailable');
  test.emit('click');test.api.sync();
  assert.equal(test.clips.length,2,'bounded error handling');
  assert.ok(!test.api.get().playing&&!test.started.length&&!test.timers.size&&!test.timeouts.size);
  view.querySelector('.mcr-play').onclick();
  assert.ok(test.api.get().playing&&test.clips.length===3);
}
console.log('Radio passed with',recordings.length,'packaged tracks, universe travel, voice, settings, migration, media fallback and 8 cues.');
