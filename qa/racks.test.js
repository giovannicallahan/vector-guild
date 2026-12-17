/* node qa/racks.test.js */
'use strict';
const assert = require('node:assert/strict');
const { scene } = require('../game/realms/found/racks.js');

const ids = new Set();
for (const { k, m, r } of [{ k: 7, m: 18, r: 4 }, { k: 3, m: 12, r: 2 },
  { k: 9, m: 29, r: 6 }, { k: 4, m: 21, r: 5 }]) {
  const svg = scene({ k, m, r });
  assert.match(svg, /viewBox="0 0 600 220"/);
  assert.doesNotMatch(svg, /NaN|Infinity|undefined|<text|<button/);
  const used = part => svg.split('-' + part + '" x="').length - 1;
  assert.equal(used('jug'), m);
  assert.equal(used('mini'), m);
  assert.equal(used('shelf'), k);
  assert.equal(used('unit'), r + 1); // One by itself and then the group.
  for (const [, id] of svg.matchAll(/ id="([^"]+)"/g)) {
    assert.ok(!ids.has(id), id);
    ids.add(id);
  }
  for (const [, id] of svg.matchAll(/#(mc-racks-[\w-]+)/g)) assert.ok(svg.includes('id="' + id + '"'));
}
assert.equal(scene({ k: 7, m: 0, r: 4 }), '');
console.log('Water depot scenes OK');
