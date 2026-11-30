'use strict';
/* The +/− key: pure sign flip, and both pages load the script. */
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
require('../game/signkey.js');
const flip = globalThis.VGSignKey.flip;
let n = 0; const t = (f) => { f(); n++; };
t(() => assert.strictEqual(flip(''), '-'));
t(() => assert.strictEqual(flip('5'), '-5'));
t(() => assert.strictEqual(flip('-5'), '5'));
t(() => assert.strictEqual(flip('−7/6'), '7/6'));
t(() => assert.strictEqual(flip('  1.5'), '-1.5'));
t(() => assert.strictEqual(flip(flip('3/4')), '3/4'));
t(() => assert.strictEqual(flip(null), '-'));
for (const page of ['index.html', 'realm.html']) t(() => assert.match(fs.readFileSync(path.join(__dirname, '..', 'game', page), 'utf8'), /<script src="signkey\.js"><\/script>/));
console.log('sign key: ' + n + ' checks passed');
