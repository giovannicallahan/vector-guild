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
const systems = ['math','chance','science','proof','quantum'];
const groups = [undefined,...systems];
const expectedCount = key => key === undefined ? 8 : 6;
assert.ok(Array.isArray(recordings));
assert.equal(recordings.length,38);
assert.equal(new Set(recordings.map(t=>t.file)).size,recordings.length);
assert.equal(new Set(recordings.map(t=>t.name)).size,recordings.length);
assert.deepEqual(fs.readdirSync(musicPath,{recursive:true}).filter(file=>/\.mp3$/i.test(file)).sort(),
  Array.from(recordings,t=>t.file).sort(),'Every packaged MP3 must have a matching playlist entry');
for (const key of groups)
  assert.equal(recordings.filter(t=>t.universe===key).length,expectedCount(key));
const mapFiles = ['light-between-galaxies.mp3','midnight-telemetry.mp3','celesta-drift.mp3',
  'velvet-transit.mp3','fantastical-radiance.mp3','whimsical-cascading-dance.mp3','spiral-dawn.mp3','stellar-meadow.mp3'];
assert.deepEqual(Array.from(recordings.filter(t=>t.universe===undefined),t=>t.file),mapFiles);
for (const item of recordings) assert.ok(fs.statSync(path.join(musicPath,item.file)).size > 0);
const POSITION = 'mathcosmos-radio-bar', KEY = 'mathcosmos-radio';
const originals = recordings.slice(0,3);

const PLAY = {closest: sel => sel.includes('.vgh-cta') ? PLAY : null}, ELSEWHERE = {closest: () => null};
let clock = Date.now();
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
    setInterval(fn, ms) { assert.ok(ms > 0 && ms <= 50,'fade steps stay short: '+ms); timers.add(fn); return fn; }, clearInterval(fn) { timers.delete(fn); },
    localStorage:{getItem:k => storage.get(k),setItem:(k,v) => storage.set(k,v)},
    VGFeel:{sound:true,get() { return {sound:this.sound}; },
      set(value) { Object.assign(this,value); window.VGRadio.sync(); }}
  };
  vm.runInNewContext(source, {window,URL,Date:{now:() => clock}});
  // Run the fade timers in real tick steps on the virtual clock.
  const advance = ms => {
    for (const end = clock + ms; clock < end;) { clock += Math.min(40, end - clock); for (const fn of [...timers]) fn(); }
  };
  return {advance, api:window.VGRadio, voice:window.MCMiraVoice, voiceEvents, motion, displayEvents, document, emit, timers, instances, started, feel:window.VGFeel,clips,timeouts,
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
p.clips[0].onplaying();p.advance(1100);
const initial = p.clips[0].volume;
p.api.duck(true);p.advance(500);
assert.ok(p.clips[0].volume<initial/3);
p.api.duck(false);p.advance(500);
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
  const reordered = player(new Map([[POSITION,JSON.stringify({track:i+10, seconds:13.4})]]),
    true,new Map(),[...recordings].reverse());
  assert.equal(reordered.api.get().title,song.name,'numeric 4.8.0 position follows its original filename');
  const shuffled = player(store,true,new Map(),[...originals].reverse());
  assert.equal(shuffled.api.get().track,2-i);
  shuffled.emit('click');shuffled.api.set({enabled:true});
  shuffled.clips[0].onloadedmetadata();
  assert.equal(shuffled.clips[0].currentTime,13.4);
}
for(const old of [{track:9,bar:8,step:1},{track:10,file:'deleted.mp3',seconds:34},{track:13,seconds:23},{track:-10},{track:99999}]){
  const migrated=player(new Map([[POSITION,JSON.stringify(old)]]));
  migrated.emit('click');migrated.clips[0].onloadedmetadata();
  assert.equal(migrated.api.get().track,0);
  assert.equal(migrated.clips[0].currentTime,0);
}

// In 4.8.1 each group had three tracks. From 4.8.2 through 5.0.0 each had
// four. Adding two map tracks shifts every universe's old numeric positions.
const v500 = [
  'light-between-galaxies','midnight-telemetry','celesta-drift','velvet-transit',
  'glass-orrery','archimedes-at-dawn','euclid-in-rain','fibonacci-snow',
  'lucky-constellations','starlight-roll','monte-carlo-at-midnight','probability-cafe',
  'red-giant-observatory','asterism','lagrange-lanterns','stellar-nursery',
  'circuit-garden','proof-by-moonlight','golden-thread','recursive-lantern',
  'ghosts-of-the-wave','silver-superposition','entangled-tides','through-both-slits'
].map(name=>name+'.mp3');
const v481 = v500.filter((_,i)=>i%4!==3);
for (const [i,file] of [...v481.entries(),...v500.entries()]) {
  const index=recordings.findIndex(t=>t.file===file);
  assert.notEqual(index,-1);
  const group=recordings[index].universe;
  const elsewhere=group==='quantum' ? 'math' : 'quantum';
  for (const track of i<3 ? [i,i+10] : [i]) {
    for (const follow of [true,false]) {
      const store = new Map([[KEY,JSON.stringify({follow})],[POSITION,JSON.stringify({track,file,seconds:18.125})]]);
      const actual = player(store);
      // Automatic playback continues in the same group. A manual choice
      // continues even when we arrive in a different universe.
      actual.api.arrive(follow ? group : elsewhere);
      actual.emit('click');
      const media = actual.clips.at(-1);
      media.onloadedmetadata();
      assert.equal(media.src,'music/'+file);
      assert.equal(media.currentTime,18.125);
      assert.deepEqual(JSON.parse(store.get(POSITION)),{track:index,file,seconds:18.125});
    }
  }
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
for (const file of [...mapFiles.slice(3),mapFiles[0]]) {
  nextPage.clips.at(-1).onended();
  assert.equal(nextPage.clips.at(-1).src,'music/'+file);
}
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

// Each destination loops only its own recordings.
const tripStore=new Map();
const trip=()=>player(tripStore);
const a=trip(), panel=a.mount(false), picker=panel.querySelector('.mcr-choose');
assert.equal(a.api.get().count,recordings.length);
assert.deepEqual(picker.options.map(g=>g.label),['Universe map','Mathematics','Likelihood','Science','Logic','Quantum']);
for (const [i,key] of groups.entries()) {
  const tracks=recordings.filter(s=>s.universe===key);
  assert.equal(picker.options[i].options.length,expectedCount(key));
  a.api.arrive(key);
  a.emit('click');
  for (const song of tracks) {
    const clip=a.clips.at(-1);
    assert.equal(clip.src,'music/'+song.file);
    clip.onplaying();
    a.api.arrive(key);
    assert.equal(clip,a.clips.at(-1),'same universe continues playback');
    clip.onended();
  }
  assert.equal(a.clips.at(-1).src,'music/'+tracks[0].file);
}

// A manual selection still follows the recording through navigation and
// page changes until the player opts back into automatic travel.
a.api.arrive(null);
assert.equal(a.api.get().track,0);
const manualIndex=recordings.findLastIndex(s=>s.universe==='chance');
picker.value=String(manualIndex);picker.onchange();
const manual=a.clips.at(-1);
manual.currentTime=21.25;
manual.onplaying();
a.api.arrive('science');
assert.equal(a.clips.at(-1),manual);
assert.ok(!panel.querySelector('[data-mcr-follow]').checked);
a.emit('pagehide');
const b=trip();
b.api.arrive('proof');b.emit('click');
assert.equal(b.api.get().track,manualIndex);
b.clips[0].onloadedmetadata();
assert.equal(b.clips[0].currentTime,21.25);
b.mount(true).querySelector('[data-mcr-follow]').onchange({target:{checked:true}});
assert.equal(b.api.get().track,recordings.findIndex(s=>s.universe==='proof'));
b.api.set({enabled:false});b.api.arrive('chance');
assert.ok(!b.api.get().playing&&b.api.get().track===recordings.findIndex(s=>s.universe==='chance'));
assert.equal(b.clips.length,2);

// The twelve new classical recordings play as one set, including across pages.
{
  const saved = new Map(), c = player(saved), panel = c.mount(true);
  const set = Array.from(recordings.filter(t => t.classical), t => t.file);
  assert.equal(set.length, 12);
  for (const u of groups) assert.equal(recordings.filter(t => t.classical && t.universe===u).length,2);
  c.emit('click');
  panel.querySelector('[data-mcr-classical]').onchange({target:{checked:true}});
  assert.equal(c.api.get().follow,false);
  for (const file of [...set,set[0]]) {
    c.api.arrive('science');
    assert.equal(c.clips.at(-1).src,'music/'+file);
    c.clips.at(-1).onended();
  }
  c.emit('pagehide');
  const resumed = player(saved), controls = resumed.mount(true);
  resumed.api.arrive('chance');
  assert.ok(resumed.api.get().classical);
  assert.equal(recordings[resumed.api.get().track].file,set[1]);
  controls.querySelector('[data-mcr-follow]').onchange({target:{checked:true}});
  assert.equal(resumed.api.get().classical,false);
  assert.equal(recordings[resumed.api.get().track].universe,'chance');
  c.api.set({classical:true});
  const choice=panel.querySelector('.mcr-choose');
  choice.value='0'; choice.onchange();
  assert.equal(c.api.get().classical,false);
  assert.equal(c.api.get().track,0);
}

// A drag, pinch or camera control cannot act like a tap on a galaxy. In
// particular, a camera reset must not resume a suspended player's audio.
const mathButton={
  dataset:{musicStart:'math'},
  closest:sel=>sel.includes('[data-music-start]')?mathButton:null
};
const reset={closest:sel=>sel==='.mcs-view-controls'?reset:null};
const firstFlight=player();
function moveMap() {
  for (const type of ['pointerdown','pointermove','pointerup','touchstart','touchend'])
    firstFlight.emit(type,{target:mathButton});
  firstFlight.emit('click',{target:mathButton,defaultPrevented:true});
  firstFlight.emit('keydown',{key:'Enter',target:reset});
  firstFlight.emit('click',{target:reset});
}
moveMap();
assert.equal(firstFlight.clips.length,0);
assert.equal(firstFlight.api.get().track,0);
firstFlight.emit('click',{target:mathButton});
assert.equal(firstFlight.clips.length,1);
assert.equal(firstFlight.clips[0].src,'music/glass-orrery.mp3');
firstFlight.api.arrive('math');
assert.equal(firstFlight.clips.length,1);
firstFlight.api.pause();firstFlight.api.resume();
moveMap();
assert.equal(firstFlight.clips.length,1);
assert.equal(firstFlight.api.get().playing,false);
firstFlight.emit('click',{target:mathButton});
assert.equal(firstFlight.clips.length,2);
firstFlight.api.arrive(null);
assert.equal(firstFlight.api.get().track,0);

// Count visits only after playback starts. Short visits to home should
// advance just like visits to a galaxy, even after a page handoff.
for (const key of groups) {
  const store=new Map(), tracks=recordings.filter(song=>song.universe===key);
  const other=key?'home':'math';
  for (const song of [...tracks, tracks[0]]) {
    const hops=player(store);
    hops.api.arrive(key);
    hops.emit('click');
    const clip=hops.clips.at(-1);
    assert.equal(clip.src,'music/'+song.file);
    clip.onplaying();
    hops.api.arrive(key);
    assert.equal(clip,hops.clips.at(-1));
    hops.api.arrive(other);
    hops.emit('pagehide');
  }
}
const damaged=player();
damaged.api.arrive('quantum');
damaged.emit('click');
for (const song of recordings.filter(s=>s.universe==='quantum')) {
  assert.equal(damaged.clips.at(-1).src,'music/'+song.file);
  damaged.clips.at(-1).onerror();
}
assert.equal(damaged.clips.at(-1).src,'music/'+originals[0].file);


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
// Fades. FULL is the open level at the default 28% volume.
{
  const FULL=.28*.68*.42, near=(x,y,why)=>assert.ok(Math.abs(x-y)<.002,why+': '+x+' is not '+y);
  const begin=()=>{
    const f=player();f.emit('click');
    const clip=f.clips[0];
    assert.equal(clip.volume,0,'starts silent');
    f.advance(400);
    assert.equal(clip.volume,0,'loading time does not use up the fade');
    clip.onplaying();
    return {f,clip};
  };
  const playing=()=>{ const s=begin();s.f.advance(1040);s.clip.currentTime=20;return s; };
  {
    const {f,clip}=begin();
    f.advance(480);near(clip.volume,FULL*.48,'fade in');
    f.api.set({volume:56});near(clip.volume,FULL*2*.48,'slider applies during a fade');
    f.advance(560);near(clip.volume,FULL*2,'full level');
    assert.equal(f.timers.size,0,'no timer once the level is steady');
    f.api.set({volume:28});near(clip.volume,FULL,'slider applies at once');
    f.api.duck(true);near(clip.volume,FULL,'duck does not jump');
    f.advance(200);near(clip.volume,FULL*(.68+.135)/2/.68,'half ducked');
    f.advance(240);near(clip.volume,FULL*.135/.68,'ducked');
    assert.equal(f.timers.size,0);
    f.api.duck(false);f.advance(200);near(clip.volume,FULL*(.68+.135)/2/.68,'half restored');
    f.advance(200);near(clip.volume,FULL,'restored');
  }
  // Next, a picked track and travel all crossfade.
  const switches=[
    f=>f.mount(false).querySelector('.mcr-next').onclick(),
    f=>{ const pick=f.mount(false).querySelector('.mcr-choose');pick.value='7';pick.onchange(); },
    f=>f.api.arrive('math')
  ];
  for (const change of switches) {
    const {f,clip}=playing();
    change(f);
    assert.equal(f.clips.length,2);
    const fresh=f.clips[1];fresh.onplaying();
    assert.ok(!clip.paused&&clip.volume>0,'old recording is not cut');
    f.advance(480);
    near(clip.volume,FULL*.52,'old fades out');near(fresh.volume,FULL*.48,'new fades in');
    clip.onended();assert.equal(f.clips.length,2,'an old ending does not skip a track');
    f.advance(560);
    assert.ok(clip.paused&&!clip.src&&!fresh.paused);near(fresh.volume,FULL,'new level');
    assert.equal(f.timers.size,0);
  }
  // Five rapid skips used to leave all six songs playing for part of a second.
  for (const stop of [{enabled:false},{volume:0}]) {
    const {f}=playing(), next=f.mount(false).querySelector('.mcr-next');
    const streams=()=>f.clips.filter(c=>!c.paused);
    for (let i=1;i<=5;i++) {
      next.onclick();
      assert.equal(streams().length,2,'only current and outgoing clips may play');
      const current=f.clips.at(-1);
      assert.equal(current.src,'music/'+mapFiles[i]);
      current.onplaying();f.advance(120);current.currentTime=.12;
      assert.ok(f.clips.slice(0,-2).every(c=>c.paused&&!c.src&&!c.onended),'older media released');
    }
    const selected=f.clips.at(-1);
    f.api.set(stop);f.advance(80);
    assert.deepEqual(streams(),[selected],'only the selected song fades on pause or mute');
    f.api.set({enabled:true,volume:28});
    assert.deepEqual(streams(),[selected],'the selected song resumes in place');
    f.api.arrive('math');f.clips.at(-1).onplaying();f.advance(120);
    next.onclick();f.clips.at(-1).onplaying();f.advance(120);
    assert.equal(streams().length,2,'a skip during travel replaces the previous fade');
    f.api.pause();f.advance(1100);
    assert.ok(f.clips.every(c=>c.paused&&!c.src)&&!f.timers.size,'backgrounding stops all streams');
    f.api.resume();f.emit('click');
    assert.equal(streams().length,1);
    assert.equal(streams()[0].src,'music/'+recordings[f.api.get().track].file);
  }
  // After Android returns to open settings, capture runs before the button's
  // click. A single tap (including its SVG) or keyboard activation must play.
  for (const action of ['button','svg','Enter',' ']) {
    const {f}=playing(), view=f.mount(false);
    view.querySelector('.mcr-toggle').onclick();
    view.querySelector('.mcr-next').onclick();
    const selected=f.clips.at(-1);
    selected.onplaying();f.advance(120);selected.currentTime=3;
    const src=selected.src;
    f.api.pause();f.api.resume();
    assert.equal(view.querySelector('.mcr-status').textContent,'Ready');
    const play=view.querySelector('.mcr-play');
    play.closest=sel=>sel==='.mcr-play' ? play : null;
    const target=action==='svg' ? {closest:play.closest} : play;
    if (action==='Enter'||action===' ') f.emit('keydown',{key:action,target});
    f.emit('click',{target});
    assert.equal(f.api.get().playing,false,'capture leaves playback to the button');
    play.onclick();
    assert.equal(view.querySelector('.mcr-status').textContent,'Playing');
    const resumed=f.clips.at(-1);
    resumed.onloadedmetadata();
    assert.ok(!resumed.paused&&resumed.src===src&&resumed.currentTime===3);
    f.emit('click',{target});play.onclick();
    assert.equal(view.querySelector('.mcr-status').textContent,'Paused');
  }
  // Pause and mute fade out. Play during the fade resumes the same clip.
  for (const change of [{enabled:false},{volume:0}]) {
    const {f,clip}=playing();
    f.api.set(change);
    assert.ok(!f.api.get().playing&&!clip.paused);
    f.advance(480);near(clip.volume,FULL*.52,'stop fades');
    f.api.set({enabled:true,volume:28});
    assert.ok(f.api.get().playing&&f.clips.length===1);near(clip.volume,FULL*.52,'resumes without a jump');
    f.advance(40);near(clip.volume,FULL*.56,'rises from where the fade stopped');
    f.advance(1040);near(clip.volume,FULL,'resumed');
    f.api.set(change);f.advance(1040);
    assert.ok(clip.paused&&!clip.src&&!f.timers.size);
    f.api.set({enabled:true,volume:28});
    f.clips[1].onloadedmetadata();assert.equal(f.clips[1].currentTime,20);
  }
  // The tail follows the song position; unknown lengths never fade early.
  {
    const {f,clip}=playing();
    clip.currentTime=80;clip.ontimeupdate();assert.equal(f.timers.size,0);
    clip.currentTime=88.2;clip.ontimeupdate();assert.equal(f.timers.size,1);
    f.advance(40);near(clip.volume,FULL,'before the tail');
    clip.currentTime=89.25;f.advance(40);near(clip.volume,FULL/2,'tail');
    clip.currentTime=90;f.advance(40);assert.equal(clip.volume,0);
    clip.onended();
    assert.ok(clip.paused&&f.clips.length===2);
    for (const duration of [NaN,Infinity,undefined]) {
      const other=playing();
      other.clip.duration=duration;other.clip.ontimeupdate();
      other.f.api.duck(true);other.f.api.duck(false);other.f.advance(40);
      near(other.clip.volume,FULL,'unknown duration');assert.equal(other.f.timers.size,0);
    }
  }
  // An outgoing recording only ever gets quieter, whatever the controls do.
  for (const moves of [
    [{volume:5},{volume:0}],[{volume:5},{volume:100}],[{volume:0},{volume:100}],
    ['duck','open'],['duck',{volume:0}],['duck',{volume:0},'open']
  ]) for (const wait of [0,40,200]) {
    const {f,clip}=playing();
    f.api.next();f.clips[1].onplaying();f.advance(80);
    let last=clip.volume;
    const falls=()=>{ assert.ok(clip.volume<=last+1e-9,JSON.stringify(moves)+' raised it from '+last+' to '+clip.volume);last=clip.volume; };
    for (const move of moves) {
      if (typeof move==='string') f.api.duck(move==='duck'); else f.api.set(move);
      falls();
      for (let t=0;t<wait;t+=40) { f.advance(40);falls(); }
    }
    while (!clip.paused) { f.advance(40);falls(); }
  }
  // Resuming in the tail applies the tail once.
  {
    const {f,clip}=playing();
    clip.currentTime=89.25;clip.ontimeupdate();f.advance(40);near(clip.volume,FULL/2,'in the tail');
    f.api.set({enabled:false});f.advance(80);
    f.api.set({enabled:true});near(clip.volume,FULL/2*.92,'tail resume');
    f.advance(40);near(clip.volume,FULL/2*.96,'tail applied once');
  }
  // Resuming at a lower setting never overshoots it, even before a tick.
  {
    const {f,clip}=playing();
    f.api.set({volume:100});f.api.set({volume:0});f.advance(40);
    f.api.set({volume:10});
    assert.equal(f.clips.length,1);near(clip.volume,FULL*10/28,'resumes at the new setting');
    f.advance(40);near(clip.volume,FULL*10/28,'stays there');
  }
  // Leaving the page cuts every recording at once, in any kind of fade.
  const leave=[f=>f.emit('pagehide'),f=>f.emit('freeze'),f=>f.api.pause(),
    f=>{f.document.hidden=true;f.emit('visibilitychange');}];
  const during=[()=>{},f=>{f.api.next();f.clips[1].onplaying();},f=>f.api.set({enabled:false}),f=>f.api.duck(true)];
  for (const go of leave) for (const act of during) {
    const {f}=begin();f.advance(480);act(f);f.advance(200);
    assert.equal(f.timers.size,1);
    const clips=f.clips.length;
    go(f);
    assert.ok(f.clips.every(c=>c.paused&&!c.src),'silent immediately');
    assert.ok(!f.timers.size&&!f.timeouts.size&&!f.api.get().playing);
    f.advance(2000);
    assert.ok(f.clips.length===clips&&f.clips.every(c=>c.paused),'nothing restarts');
  }
  // iOS pins the volume at 1, so a switch cuts instead of overlapping.
  {
    const {f,clip}=playing();
    Object.defineProperty(clip,'volume',{get:()=>1,set() {}});
    f.api.next();
    assert.ok(clip.paused&&!clip.src&&f.clips.length===2);
  }
}
console.log('Radio passed with',recordings.length,'packaged tracks, universe travel, voice, settings, migration, media fallback, fades and 8 cues.');
