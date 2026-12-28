/* node qa/mira-briefing.test.js
   Exercise the real lesson launcher with fake media. No voice or browser required. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const game = path.resolve(__dirname, '../game');
const inventory = require('./voyage-packs');
const read = file => fs.readFileSync(path.join(game, file), 'utf8');
const {stamp} = require('../tools/voice-lines');
const data = {};
for (const file of ['voice/index.js', 'hacks.js', 'mira-briefing.js']) {
  vm.runInNewContext(read(file), {window:data});
}
const html = read('realm.html');
assert.match(html, /mira-briefing\.css/);
assert.match(html, /mira-motion\.js[\s\S]+mira-briefing\.js[\s\S]+['"]app\.js/);
function harness(realm) {
  const file = path.resolve(__dirname, 'harness.js'), argv = process.argv, log = console.log;
  delete require.cache[file];
  process.argv = [argv[0], file, '--realm', realm];
  console.log = () => {};
  try { return require(file); } finally { process.argv = argv; console.log = log; }
}
function launch(h, extra = {}, auto = false) {
  const media = [], cards = [], ducked = [];
  const state = { v:2, seed:324, intro:true, realms:{found:{solved:['q01'],tools:[]}} };
  const run = h.boot(new Map([['vector-guild-save-v2',JSON.stringify(state)]]), {
    Audio:class {
      constructor(url) { this.src = url; media.push(this); }
      pause() { this.paused = true; this.onpause?.(); }
      play() { this.paused = false; this.onplaying?.(); return {catch:fn => {this.reject = fn;}}; }
    },
    MCMiraVoice:{get:()=>auto,set:v=>{auto=v;}},
    VG_VOICE:data.VG_VOICE,
    VGRadio:{ back(){}, cue(){}, mount(){}, duck(active) {ducked.push(active);} },
    ...extra
  });
  vm.runInNewContext(read('mira-briefing.js'), {window:run.window});
  run.window.MCMiraBriefing.mount = card => {
    cards.push(card);
    return {destroy() {card.destroyed = true;}};
  };
  const button = run.el('#narrate');
  return {run, media, cards, ducked, button, click:() => button.onclick()};
}

// One mission at a time, using the same paths, data and transcript as the web app.
let count = 0;
const found = harness('found');
for (const [realm, ids] of Object.entries(data.VG_VOICE)) {
  const h = realm === 'found' ? found : harness(realm);
  const manifest = JSON.parse(read('voice/' + realm + '/manifest.json'));
  const {run,media,cards,button,click,ducked} = launch(h);
  assert.ok(data.VGHacks.worlds.some(w => w[3].includes(realm)), realm);
  const lessons = h.quests.filter(q => !q.parent);
  assert.equal(lessons.length, Object.keys(ids).length);
  for (const {id,title} of lessons) {
    const before = media.length;
    run.qa.mission(id);
    assert.equal(media.length,before,'Stored voice-off is respected');
    click();
    const audio = media.at(-1), card = cards.at(-1);
    assert.equal(audio.src, 'voice/' + realm + '/' + id + '.m4a');
    assert.equal(card.audio,audio);
    assert.equal(card.title,title);
    assert.equal(card.realm,realm);
    assert.equal(card.id,id);
    assert.equal(stamp(card.transcript),manifest[id],realm + '/' + id + ' transcript matches recording');
    assert.equal(ducked.at(-1),true);
    assert.match(button.innerHTML,/Stop narration/);
    audio.onended();
    assert.ok(card.destroyed && audio.paused);
    assert.equal(ducked.at(-1),false);
    assert.match(button.innerHTML,/Replay Mira/);
    count++;
  }
}
assert.equal(count,788);

// Only the standalone site streams classic audio from the original Pages
// address. The app, the portfolio player and offline previews use local paths.
for(const [host,pathname,cdn] of [
  ['mirascosmos.space','/realm.html',true],
  ['www.mirascosmos.space','/realm.html',true],
  ['giovannicallahan.github.io','/miras-cosmos/realm.html',true],
  ['giovannicallahan.github.io','/vector-guild/realm.html',false],
  ['appassets.androidplatform.net','/assets/game/realm.html',false],
  ['localhost','/realm.html',false]
]){
  const {run,media,click}=launch(found);
  run.window.location={hostname:host,pathname,protocol:'https:'};
  run.qa.mission('q01');click();
  assert.equal(media.at(-1).src,(cdn?'https://giovannicallahan.github.io/vector-guild/':'')+'voice/found/q01.m4a?mira=2');
}

{
  const native = { spoken:[], speak(s) { this.spoken.push(s); }, stop() { this.stopped = true; } };
  const {run,click,cards,media,ducked,button} = launch(found, {AndroidSpeech:native});
  run.qa.mission('q01');
  click();
  const first = media[0], late = first.onerror;
  click(); // Stop, then replay before the first play() promise rejects.
  click();
  first.reject(); late();
  assert.ok(cards[0].destroyed && !cards[1].destroyed && !media[1].paused);
  run.qa.mission('q02');
  media[1].reject();
  assert.equal(native.spoken.length,0);
  click();
  media[2].onerror();
  media[2].reject();
  assert.deepEqual(native.spoken,[]);
  assert.ok(cards[2].destroyed&&!ducked.at(-1));
  assert.match(button.innerHTML,/Retry Mira/);
  assert.match(run.el('.narration-status').textContent,/Recording unavailable/);
  click();
  assert.equal(media[3].src,media[2].src,'Retry the same recording');
  assert.equal(native.stopped,undefined);
  run.qa.mission('q01d'); // A blind challenge must never announce a method.
  click();
  assert.equal(media.length,4);
  assert.ok(button.hidden);
  assert.equal(native.spoken.length,0);
  const text=run.el('.narration-status').textContent;
  if(text) {
    assert.match(text,/This one is yours to plan/);
    assert.doesNotMatch(text,/place value/i);
  }
}
{
  let said;
  const {run,click,cards,media,button,ducked} = launch(found,{
    SpeechSynthesisUtterance:class { constructor(t) { this.text = t; } },
    speechSynthesis:{speak(u) {said = u;}, cancel(){}}
  });
  run.qa.mission('q02');
  click();
  media[0].reject();
  assert.equal(said,undefined);
  assert.match(button.innerHTML,/Retry Mira/);
  assert.equal(ducked.at(-1),false);
  click();
  run.fire('pagehide');
  assert.ok(cards.at(-1).destroyed && media.at(-1).paused);
  click();
  run.closeDialog();
  assert.ok(cards.at(-1).destroyed && media.at(-1).paused);
}
// The page introduces a new unlocked concept once. A solved lesson,
// its follow-up questions and a locked preview stay under player control.
{
  const {run, media, button, cards} = launch(found, {}, true);
  const voice = run.el('.mb-voice');
  run.qa.mission('q01');
  run.qa.mission('q01d');
  run.qa.mission('q40');
  assert.equal(media.length, 0);
  run.qa.mission('q02');
  assert.equal(media.length, 1);
  assert.equal(media[0].src, 'voice/found/q02.m4a');
  run.window.MCMiraVoice.set(false);
  run.fire('mc-mira-voice');
  assert.equal(voice.textContent, 'Voice off');
  assert.ok(media[0].paused && cards[0].destroyed);
  voice.onclick();
  assert.equal(run.window.MCMiraVoice.get(), true);
  assert.equal(media.length, 2);
  run.qa.mission('q02');
  assert.ok(media[1].paused);
  assert.equal(media.length, 2, 'Re-entering the same concept does not replay it automatically');
  button.onclick();
  assert.equal(media.length, 3);
  run.closeDialog();
  assert.ok(media[2].paused);
  assert.equal(button.onclick, null);
}
{
  // Blocked browser autoplay must not spend the user's language fallback.
  const attempts = [], spoken = [];
  const {run, click, cards} = launch(found, {
    AndroidSpeech:{speak:text => spoken.push(text)},
    Audio:class {
      constructor(url) { this.src = url; attempts.push(this); }
      pause() { this.paused = true; }
      play() {
        if (attempts.length === 1) return { catch:fail => fail({name:'NotAllowedError'}) };
        this.onplaying();
      }
    }
  }, true);
  run.window.location.protocol = 'https:';
  run.qa.mission('q02');
  assert.equal(attempts.length, 1);
  assert.equal(spoken.length, 0);
  assert.equal(cards[0].destroyed, true);
  assert.match(run.el('.narration-status').textContent, /Tap Hear Mira/);
  click();
  assert.equal(attempts[1].src, 'voice/found/q02.m4a?mira=2');
  assert.equal(spoken.length, 0);
  assert.ok(!cards[1].destroyed);
  run.closeDialog();
}
{
  // The separate voyage index and paths must never select campaign clips.
  const w = {};
  for (const path of ['voice/voyage-frames.js',...inventory.scripts,'mira-briefing.js']) {
    vm.runInNewContext(read(path), {window:w});
  }
  let playing, heard = 0, count = 0;
  w.Audio = class {
    constructor(url) {this.src = url;}
    play() {this.onplaying();}
    pause() {this.paused = true;}
  };
  w.MCMiraBriefing.mount = state => {
    playing = state;
    return {destroy() {state.destroyed = true;}};
  };
  for (const [realm, journey] of Object.entries(w.MCVoyages)) {
    journey.lessons.forEach((lesson, n) => {
      const id = 'q' + String(n + 1).padStart(2,'0');
      const controls = { '#narrate':{classList:{toggle(){}}}, '.mb-voice':{setAttribute(){}}, '.narration-status':{} };
      const host = {classList:{add(){}},querySelector:selector=>controls[selector]};
      const options = {realm, id, title:lesson.title, autoplay:true, onListen:()=>{heard++;}};
      const card = w.MCMiraBriefing.lesson(host, options);
      assert.ok(card,realm + '/' + id);
      assert.equal(playing.audio.src, 'voice/voyages/' + realm + '/' + id + '.m4a');
      assert.equal(playing.transcript, w.MCVoyageLines[realm + '/' + id]);
      assert.ok(w.MCMiraFrames.tracks[realm + '/' + id]);
      assert.ok(fs.existsSync(path.join(game, playing.audio.src)));
      card.destroy();
      assert.ok(playing.destroyed && playing.audio.paused);
      const apply = w.MCMiraBriefing.lesson(host, {...options, autoplay:false});
      assert.equal(heard,++count);
      apply.destroy();
    });
  }
  assert.equal(count,inventory.lessons);
}


// Run the inline player itself without an AudioContext, network or real DOM.
{
  const motion = [], pref = new EventTarget();
  data.matchMedia = () => pref;
  data.MCMiraMotion = {mount(host,key) {
    const pose = {key,play(a){this.audio = a;},destroy(){this.freed = true;}};
    motion.push(pose);
    return pose;
  }};
  const doc = {createElement:() => node()};
  function node(parent) {
    const classes = new Set();
    const el = Object.assign(new EventTarget(),{
      ownerDocument:doc, style:{}, dataset:{}, children:[], isConnected:true,
      classList:{add:k=>classes.add(k), remove:(...ks)=>ks.forEach(k=>classes.delete(k)),
        toggle:(k,on)=>on ? classes.add(k) : classes.delete(k)},
      setAttribute(k,v){this[k] = v;},
      appendChild(n){this.children.push(n); n.parentElement = this;},
      insertBefore(n,b){this.children.splice(this.children.indexOf(b),0,n); n.parentElement = this;},
      remove(){const a = this.parentElement.children; a.splice(a.indexOf(this),1);},
      focus(){doc.activeElement = this;},
      click(){this.dispatchEvent(new Event('click'));}
    });
    parent?.appendChild(el);
    return el;
  }
  const card = node(), body = node(card), actions = node(body), button = node(actions);
  card.closest = () => null;
  button.closest = () => card;
  const audio = Object.assign(new EventTarget(),{
    currentTime:3, duration:61, paused:false,
    play(){this.paused = false;this.dispatchEvent(new Event('play'));},
    pause(){this.paused = true;this.dispatchEvent(new Event('pause'));}
  });
  let stopped = false;
  const view = data.MCMiraBriefing.mount({audio,button,realm:'mech',id:'q01',title:'SI units',
    transcript:'Test transcript',onStop:()=>{stopped=true;},onError:()=>assert.fail()});
  assert.equal(card.dataset.mbWorld,'science');
  assert.equal(motion[0].audio,audio);
  const info = body.children[0].children.find(el => el.className === 'mb-info');
  const title = info.children.find(el => el.className === 'mb-name');
  assert.deepEqual(title.children.map(el => el.textContent), ['SI units']);
  const [pause,skip,replay,readText] = actions.children;
  pause.click();
  assert.equal(pause.textContent,'Resume');
  skip.click();
  assert.equal(audio.currentTime,13);
  assert.equal(audio.paused,true);
  readText.click();
  assert.equal(readText['aria-expanded'],'true');
  assert.equal(body.children.at(-1).textContent,'Test transcript');
  replay.click();
  assert.equal(audio.currentTime,0);
  assert.equal(audio.paused,false);
  pref.matches = true;
  pref.dispatchEvent(new Event('change'));
  assert.equal(motion[0].freed,true);
  assert.equal(motion.length,1);
  audio.currentTime = 55;
  skip.click();
  assert.equal(stopped,true);
  skip.focus();
  view.destroy();
  view.destroy();
  assert.equal(doc.activeElement,button);
  assert.equal(actions.children.length,1);
  assert.equal(body.children.length,1);
  pref.matches = false;
  pref.dispatchEvent(new Event('change'));
  assert.equal(motion.length,1,'All listeners released');
}
console.log('PASS ' + count + ' campaign and '+inventory.lessons+' voyage briefings, autoplay and voice controls, no device substitution, challenge privacy, interruption and player controls');
