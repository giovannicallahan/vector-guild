'use strict';
/* The +/− key: pure sign flip, and both pages load the script. */
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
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
t(() => {
  const listeners = {}, button = { style: {}, setAttribute() {}, addEventListener() {} };
  const doc = {
    addEventListener(type, fn) { listeners[type] = fn; },
    createElement: () => button,
    body: { appendChild(el) { el.parentNode = this; } }
  };
  const input = (unsigned) => ({
    tagName: 'INPUT', isConnected: true,
    getAttribute: name => ({ inputmode: 'decimal', 'data-no-sign': unsigned ? 'true' : null })[name],
    getBoundingClientRect: () => ({ top: 120, right: 360, width: 180, height: 44 })
  });
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'game', 'signkey.js'), 'utf8'),
    { window: { document: doc, addEventListener() {} }, clearTimeout });
  const focus = target => listeners.focusin({ target });
  focus(input(false));
  assert.equal(button.style.display, 'block', 'ordinary numeric answers still allow a minus sign');
  focus(input(true));
  focus(input(true));
  assert.equal(button.style.display, 'none', 'switching between count fields keeps the key hidden');
  focus(input(false));
  assert.equal(button.style.display, 'block', 'the next signed answer restores the key');
});
for (const page of ['index.html', 'realm.html']) t(() => assert.match(fs.readFileSync(path.join(__dirname, '..', 'game', page), 'utf8'), /<script src="signkey\.js"><\/script>/));
console.log('sign key: ' + n + ' checks passed');
