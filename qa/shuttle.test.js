/* node qa/shuttle.test.js — Q02, proportional stock and isolated artwork. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const shuttle = require('../game/realms/found/shuttle.js');
const read = file => fs.readFileSync(path.join(__dirname, '../game', file), 'utf8');
const win = {};
for (const file of ['gen-core.js', 'realms/found/gen-a.js', 'realms/found/shuttle.js']) {
  vm.runInNewContext(read(file), { window: win });
}
const gen = win.MISSION_GEN.q02;
const svg = shuttle.scene(gen.canonical);
assert.match(svg, /aria-hidden="true"[^>]*viewBox="0 0 600 220"/);
assert.doesNotMatch(svg, /<(?:text|script|foreignObject|animate|button)\b|NaN|Infinity/);
const ids = text => new Set(Array.from(text.matchAll(/ id="([^"]+)"/g), m => m[1]));
const first = ids(svg), second = ids(shuttle.scene(gen.canonical));
for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(first.has(ref) && !second.has(ref));
for (const params of [gen.canonical, { a: 210, b: 115, c: 275 }, ...Array.from({ length: 100 },
  (_, i) => gen.draw(win.Gen.rng(i, 'q02', 1)))]) {
  const picture = win.VGShuttle.scene(params);
  const [full, remaining] = gen.build(params).answer;
  const [, morning, survey] = picture.match(/--vg-shuttle-morning:([\d.]+)px;--vg-shuttle-survey:([\d.]+)px/);
  // The dark shutter hides exactly the missing portion of the 70-unit shelf.
  assert.ok(Math.abs(70 - morning - 70 * params.a / full) < .001);
  assert.ok(Math.abs(70 - survey - 70 * remaining / full) < .001);
}
assert.equal(shuttle.scene({ a: 1, b: 2, c: 4 }), '');
assert.equal(shuttle.scene({ a: 'invalid', b: 2, c: 1 }), '');
const css = read('realms/found/shuttle.css');
assert.match(css, /data-step="1"\] \.vg-shuttle-level\{transform:translateY\(-70px\)/);
assert.match(css, /prefers-reduced-motion:reduce/);
console.log('ok   Shuttle day, generated stock levels, isolated SVG and reduced motion');
