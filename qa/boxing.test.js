/* node qa/boxing.test.js — Q04, groups of ten, packing and undo. */
'use strict';
const assert = require('node:assert/strict');
const { scene, draw } = require('../game/realms/found/boxing.js');

const node = () => ({ setAttribute(k, v) { this[k] = v; } });
const ids = new Set();
for (const { d, q, r } of [{ d: 6, q: 22, r: 5 }, { d: 3, q: 11, r: 1 }, { d: 9, q: 30, r: 8 }]) {
  const svg = scene({ d, q, r });
  assert.match(svg, /aria-hidden="true"[^>]*viewBox="0 0 600 220"/);
  assert.doesNotMatch(svg, /NaN|Infinity|undefined|<text|<button/);
  const boxes = Array.from(svg.matchAll(/class="vg-boxing-box" visibility="hidden"/g), node);
  assert.equal(boxes.length, q);
  assert.equal(svg.match(/stroke-dasharray="4 3"/g).length, 30, 'three rows of ten empty slots');
  const packetCount = group => (group.match(/-packet"/g) || []).length;
  assert.equal(packetCount(svg.match(/class="vg-boxing-batch">(.*?)<\/g>/)[1]), d);
  assert.equal(packetCount(svg.match(/class="vg-boxing-loose"[^>]*>([\s\S]*?)<\/g>/)[1]), r);
  for (const [, id] of svg.matchAll(/ id="([^"]+)"/g)) {
    assert.ok(!ids.has(id), id);
    ids.add(id);
  }
  for (const [, id] of svg.matchAll(/#(vg-boxing-[\w-]+)/g)) assert.ok(svg.includes('id="' + id + '"'));
  const batch = node(), loose = node(), belt = node();
  const rack = {
    querySelectorAll: s => s === '.vg-boxing-box' && boxes,
    querySelector: s => ({ '.vg-boxing-batch': batch, '.vg-boxing-loose': loose, '.vg-boxing-belt': belt })[s]
  };
  const root = { querySelector: s => s === '.vg-boxing-scene' && rack };
  const states = Array.from({ length: q + 1 }, (_, n) => n);
  for (const n of states.concat(states.slice().reverse())) {
    draw(root, n);
    assert.ok(boxes.every((b, i) => b.visibility === (i < n ? 'visible' : 'hidden')));
    assert.equal(batch.visibility, n === q ? 'hidden' : 'visible');
    assert.equal(loose.visibility, 'hidden', 'the leftover packets stay hidden until the leftover is checked (onramp-6)');
    draw(root, n, true);
    assert.equal(loose.visibility, n === q ? 'visible' : 'hidden');
  }
}
assert.equal(scene({ d: 3, q: 11, r: 3 }), '');
assert.equal(scene({ d: 9, q: 31, r: 4 }), '');
console.log('ok   Packing machine, all rack positions, undo and loose packs');
