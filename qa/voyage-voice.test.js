/* Check the short-campaign scripts, shipped AAC clips and animation paths.
   Run with node qa/voyage-voice.test.js. No voice models required. */
'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {unpack} = require('../game/mira-motion.js');
const scripts = require('../tools/voice/voyage-lines.json');
const root = path.join(__dirname, '../game');
const context = {window:{}};
for (const file of ['voyages/applied.js','voyages/science.js','voice/voyage-frames.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'), context, {filename:file});
}
const {MCVoyages:planets, MCVoyageLines:lines, MCMiraFrames:frames} = context.window;
const keys = Object.entries(planets).flatMap(([realm,planet]) =>
  planet.lessons.map((lesson,i) => realm + '/q' + String(i + 1).padStart(2,'0'))).sort();
assert.equal(keys.length,66);
assert.deepEqual(Object.keys(scripts).sort(), keys);
assert.deepEqual(Object.keys(lines).sort(), keys);
assert.deepEqual(Object.keys(frames.tracks).sort(), keys);
assert.equal(new Set(Object.values(lines)).size, keys.length, 'Repeated transcript');
assert.equal(new Set(Object.values(frames.tracks).map(row=>row[1])).size, keys.length, 'Repeated motion');

const digests = new Set();
for (const key of keys) {
  assert.equal(lines[key], scripts[key], key + ' transcript');
  const clip = fs.readFileSync(path.join(root, 'voice/voyages', key + '.m4a'));
  digests.add(crypto.createHash('sha256').update(clip).digest('hex'));
  const at = clip.indexOf('mvhd');
  assert.ok(at >= 4, key + ' AAC movie header');
  const wide = clip[at + 4] === 1;
  const hz = clip.readUInt32BE(at + (wide ? 24 : 16));
  const ticks = wide ? Number(clip.readBigUInt64BE(at + 28)) : clip.readUInt32BE(at + 20);
  const track = unpack(frames, key);
  assert.ok(track, key + ' timing format');
  assert.ok(Math.abs(track.duration - ticks / hz) < .45, key + ' mismatched audio and animation');
  assert.ok(new Set(track.path).size > 20, key + ' should move');
  for (let i = 1; i < track.path.length; ++i)
    assert.ok(Math.abs(track.path[i] - track.path[i - 1]) <= 2, key + ' sudden jump');
}
assert.equal(digests.size, keys.length, 'Repeated audio');
console.log('PASS 66 distinct Mira recordings, transcripts and 24 fps timings on 11 planets.');
