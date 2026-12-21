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
t(() => {
  /* 4.4: 44 px tall, and inserted right after the focused box, not at the end of the dialog. */
  const src = fs.readFileSync(path.join(__dirname, '..', 'game', 'signkey.js'), 'utf8');
  assert.match(src, /min-width:44px;height:44px;/);
  const listeners = {}, button = { style: {}, setAttribute() {}, addEventListener() {} };
  const doc = { addEventListener(type, fn) { listeners[type] = fn; }, createElement: () => button, body: { appendChild() { throw Error('not at the end of the page'); } } };
  const placed = [];
  const box = { tagName: 'INPUT', isConnected: true, parentNode: {}, getAttribute: name => (name === 'inputmode' ? 'decimal' : null),
    getBoundingClientRect: () => ({ top: 120, right: 360, width: 180, height: 44, bottom: 164 }),
    insertAdjacentElement(where, el) { placed.push(where); el.previousSibling = this; } };
  vm.runInNewContext(src, { window: { document: doc, addEventListener() {} }, clearTimeout });
  listeners.focusin({ target: box });
  assert.deepEqual(placed, ['afterend'], 'the key goes right after its box');
  listeners.focusin({ target: box }); assert.equal(placed.length, 1, 'and is not moved again while it is already there');
  assert.equal(button.style.display, 'block');
  const inline = {...box,
    getAttribute: name => name==='data-sign-inline' ? 'true' : box.getAttribute(name),
    getBoundingClientRect(){throw Error('inline keys must not track screen coordinates');}
  };
  listeners.focusin({target:inline});
  assert.equal(button.style.position, 'static', 'key shares the field’s grid cell during reflow');
  listeners.focusin({target:box});
  assert.equal(button.style.position, 'fixed', 'other fields keep their floating key');
});
for (const page of ['index.html', 'realm.html', 'voyage.html']) t(() => assert.match(fs.readFileSync(path.join(__dirname, '..', 'game', page), 'utf8'), /<script src="signkey\.js"><\/script>/));
console.log('sign key: ' + n + ' checks passed');
