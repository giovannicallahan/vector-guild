/* node qa/mira-motion.test.js
   Cross-check every published timing against its recording and exercise
   the audio-driven renderer without any browser or network dependency. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {mount, unpack, pose} = require('../game/mira-motion.js');
const read = name => fs.readFileSync(path.join(__dirname, '../game/voice', name));
const context = {window:{}};
for (const name of ['index.js','mira-frames.js']) vm.runInNewContext(read(name).toString(), context);
const {MCMiraFrames:data, VG_VOICE:voices} = context.window;
const keys = Object.entries(voices).flatMap(([pack,lessons]) => Object.keys(lessons).map(id => pack + '/' + id));
assert.ok(keys.length >= 788);
assert.deepEqual(Object.keys(data.tracks).sort(), keys.sort());
assert.equal(new Set(Object.values(data.tracks).map(r => r[1])).size, keys.length, 'lesson-specific movement');

// Compare the QuickTime movie duration with the decoded mono sample count.
// Lossy audio encoders may pad either end with a small number of samples.
function duration(file) {
  const b = read(file), at = b.indexOf('mvhd');
  assert.ok(at >= 4, file);
  const long = b[at + 4] === 1;
  const scale = b.readUInt32BE(at + (long ? 24 : 16));
  return (long ? Number(b.readBigUInt64BE(at + 28)) : b.readUInt32BE(at + 20)) / scale;
}
let frames = 0;
for (const key of keys) {
  const track = unpack(data, key);
  assert.ok(track, key);
  assert.ok(Math.abs(track.duration - duration(key + '.m4a')) < .45, key + ' audio duration');
  assert.equal(track.path.length, Math.ceil(data.tracks[key][0] / 1000));
  assert.ok(new Set(track.path).size > 20, key + ' should move');
  for (let i = 0; i < track.path.length; i++) {
    const p = pose(track.path, i);
    assert.ok(p >= 0 && p <= data.count - 1, key);
    if (i) assert.ok(Math.abs(track.path[i] - track.path[i - 1]) <= 2, key);
    if (i >= 2 && track.path[i] === track.path[i - 1]) assert.notEqual(track.path[i], track.path[i - 2], key);
  }
  frames += track.path.length;
}
for (let i = 0; i * data.side**2 < data.count; i++) {
  const page = read('mira-frames-' + i + '.webp');
  const vp8 = page.indexOf('VP8 ');
  assert.ok(vp8 >= 12);
  const rows = Math.min(data.side, Math.ceil((data.count - i * data.side**2) / data.side));
  assert.equal(page.readUInt16LE(vp8 + 14) & 0x3fff, data.tile * data.side);
  assert.equal(page.readUInt16LE(vp8 + 16) & 0x3fff, data.tile * rows);
}
for (const bad of [null, [0,'AA'], [3000,'ZZX'], [3000,'AAA'], [3000,'AAZ'], [5000,'AAA']]) {
  assert.equal(unpack({...data, tracks:{bad}}, 'bad'), null);
}
assert.equal(unpack(data, 'unrecorded'), null);

async function playback() {
  const raf = new Map(), doc = new EventTarget();
  const played = [];
  let canvas, n = 0, badImage = false;
  const host = {ownerDocument:doc, appendChild(node) { canvas = node; }};
  const ctx = {drawImage(image, x, y) {
    played.push(image.sheet * 25 + y / data.tile * data.side + x / data.tile);
  }};
  doc.createElement = tag => {
    assert.equal(tag,'canvas');
    return {setAttribute(){}, style:{}, getContext:() => ctx, remove() { canvas = null; }};
  };
  globalThis.MCMiraFrames = data;
  globalThis.requestAnimationFrame = cb => { raf.set(++n, cb); return n; };
  globalThis.cancelAnimationFrame = key => raf.delete(key);
  globalThis.Image = class {
    set src(value) {
      this.sheet = +value.match(/-(\d+)\.webp/)[1];
      this.naturalWidth = 1280;
      this.naturalHeight = this.sheet === 7 ? 1024 : 1280;
      queueMicrotask(() => badImage ? this.onerror() : this.onload());
    }
  };
  const tick = async () => {
    const batch = Array.from(raf.values());
    raf.clear();
    for (const fn of batch) fn();
    await Promise.resolve();
  };
  const opts = {realm:'found', id:'q01', reducedMotion:false};
  const track = unpack(data, 'found/q01');
  const audio = Object.assign(new EventTarget(), {paused:false, currentTime:0, duration:track.duration});
  const view = mount(host, opts);
  view.play(audio); // Can start while the first sheet is loading.
  assert.equal(await view.ready, true);
  await tick();
  assert.equal(canvas.hidden, false);
  assert.equal(played[0], Math.floor(pose(track.path, 0)));
  audio.paused = true;
  audio.dispatchEvent(new Event('pause'));
  await tick();
  assert.equal(raf.size, 0);
  played.length = 0;
  audio.currentTime = 11;
  audio.dispatchEvent(new Event('seeked'));
  await tick();
  await tick();
  assert.equal(played[0], Math.floor(pose(track.path, 11 * data.fps)));
  assert.equal(raf.size, 0);
  audio.paused = false;
  audio.dispatchEvent(new Event('play'));
  doc.hidden = true;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(raf.size, 0);
  doc.hidden = false;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(raf.size, 1);
  audio.dispatchEvent(new Event('ended'));
  assert.ok(canvas.hidden);
  assert.equal(raf.size, 0);
  view.play(audio);
  audio.duration += 2;
  await tick();
  assert.ok(canvas.hidden, 'an outdated timeline should leave the portrait visible');
  assert.equal(raf.size, 0);
  view.destroy();
  view.destroy();
  assert.equal(canvas, null);
  audio.dispatchEvent(new Event('play'));
  assert.equal(raf.size, 0);
  const still = mount(host, {...opts, reducedMotion:true});
  still.play(audio);
  assert.equal(await still.ready, false);
  assert.equal(canvas, null);
  still.destroy();
  badImage = true;
  const missing = mount(host, opts);
  assert.equal(await missing.ready, false);
  assert.ok(canvas.hidden);
  missing.destroy();
  const cancelled = mount(host, opts);
  cancelled.destroy();
  assert.equal(await cancelled.ready, false);
  assert.equal(raf.size, 0);
}
playback().then(() => console.log('Mira motion passed for', keys.length, 'lessons and', frames, 'timed frames.'));
