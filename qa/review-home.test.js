/* node qa/review-home.test.js — the home page reads raw slices across realm boundaries. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { collect } = require('../game/shell/review.js');
const day = 86400000, now = 1800000000000;
let focused;
function element(tag) {
  const events = {};
  return {
    tag, children: [], classList: new Set(), text: '',
    appendChild(child) { this.children.push(child); child.parent = this; },
    append(...children) { for (const child of children) this.appendChild(child); },
    remove() { this.parent.children = this.parent.children.filter(c => c !== this); },
    focus() { focused = this; },
    getAttribute(key) { return this[key]; },
    closest(selector) { return selector === 'a.' + this.className ? this : this.parent?.closest(selector); },
    addEventListener(name, handler) { events[name] = handler; },
    removeEventListener(name, handler) { if (events[name] === handler) delete events[name]; },
    click(target = this, ctrlKey = false) {
      let prevented = false;
      events.click?.({ target, ctrlKey, preventDefault() { prevented = true; } });
      return prevented;
    },
    get textContent() { return this.text + this.children.map(n => n.textContent).join(''); },
    set textContent(text) { this.text = text; this.children = []; },
    set innerHTML(_) { assert.fail('Use plain text for catalogue labels'); }
  };
}
const ctx = { window: {}, document: { createElement: element }, Date: { now: () => now } };
for (const src of ['realms/registry.js', 'shell/catalog.js', 'shell/review.js']) {
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../game', src), 'utf8'), ctx);
}
const { VGReviewHome, VG_CATALOG: catalog, VG_REALMS: realms } = ctx.window;
const errors = (n, ago = 1) => ({ n, last: now - ago * day });
let slices = {};
const opts = { catalog, realms, save: { realm(id) {
  if (id === 'prob') throw Error('Unreadable realm');
  return slices[id];
} } };
const queue = () => collect(opts, now);
assert.deepEqual(queue(), []);
for (const [n, days] of [[0, 1], [1, 1], [2, 3], [3, 7], [4, 16], [5, 35], [6, 90], [999, 90]]) {
  slices.found = { solved: ['q01'], reviews: { q01: errors(n, days) } };
  assert.equal(queue()[0].due, now);
  assert.deepEqual(collect(opts, now - 1), []);
}
for (const invalid of [4, null, { n: -1, last: 1 }, { n: 1, last: '1' }, { n: 1, last: 0 }, { n: 1, last: Infinity }]) {
  slices.found = { solved: ['q01'], reviews: { q01: invalid } };
  assert.deepEqual(queue(), []);
}
// Unknown, practice, injected and unreachable IDs cannot create links, even if marked solved.
slices.found = { solved: ['q02'], reviews: { q02: errors(1, 8) },
  errors: { q02: errors(9), q03: errors(5), q99: errors(7), q01a: errors(1), 'q01&mission=q03': errors(1) } };
assert.deepEqual(queue(), []);
const host = element('div'), routed = [];
const panel = VGReviewHome.mount(host, { ...opts, onEnter: href => routed.push(href) });
const [details] = host.children, [summary, list, more] = details.children;
assert.ok(host.hidden);
assert.equal(details.tag, 'details');
assert.ok(!details.open);
slices = {
  found: { solved: ['q01', 'q02', 'q03', 'q04', 'q05'],
    reviews: { q01: errors(1, 5), q02: errors(2), q03: errors(0, 0), q04: errors(2, 2) },
    errors: { q01: errors(1, 8), q02: errors(2, 1), q03: errors(1), q04: errors(10, 3), q06: errors(5) } },
  la: { solved: ['q01'], reviews: { q01: errors(1, 9) }, errors: { q01: errors(2, 1) } }
};
const before = JSON.stringify(slices);
panel.refresh();
assert.equal(host.hidden, false);
assert.match(summary.textContent, /^5\s*topics to revisit/);
assert.equal(panel.count(), 5, 'the Practice card reads the count for its line (4.4)');
assert.equal(more.textContent, 'Show 1 more');
details.open = true;
const links = () => list.children.map(row => row.children[0]);
assert.deepEqual(links().map(a => a.href), [
  'realm.html?realm=la&review=q01', 'realm.html?realm=found&review=q01',
  'realm.html?realm=found&mission=q06', 'realm.html?realm=found&review=q02'
]);
assert.match(links()[0].textContent, /Vector addition.*Due now.*Review/);
assert.doesNotMatch(links()[0].textContent, /Q01/, 'no mission ids in what the player reads');
assert.match(links()[2].textContent, /Foundations.*Open note.*Try again/);
assert.equal(list.click(links()[2].children[0]), true);
assert.equal(list.click(links()[0], true), false);
assert.deepEqual(routed, [links()[2].href]);
more.click();
assert.equal(focused.href, 'realm.html?realm=found&review=q03');
assert.ok(more.hidden);
panel.refresh();
assert.ok(details.open);
assert.equal(links().length, 5);
assert.equal(JSON.stringify(slices), before);
slices = {};
panel.refresh();
assert.ok(host.hidden && !details.open && !links().length);
assert.equal(panel.count(), 0);
panel.destroy();
panel.refresh();
assert.equal(host.children.length, 0);
console.log('Home review queue OK');
