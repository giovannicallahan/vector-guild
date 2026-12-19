/* node qa/depot.test.js — shared controls for Foundations Q02–Q04 and free play. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const win = {
  get VGSave() { throw Error('A depot simulation must not touch the campaign save'); },
  get localStorage() { throw Error('Unexpected storage access'); }
};
for (const file of ['gen-core', 'rivet', ...['missions-a', 'gen-a', 'shuttle', 'racks', 'boxing', 'depot'].map(s => 'realms/found/' + s)]) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../game', file + '.js'), 'utf8'), { window: win });
}
const { VGDepot: depot, VGRivet: rivet, Gen } = win;
const byId = new Map(win.QUESTS.map(q => [q.id, q]));
const mission = (id, seed = 0) => Gen.instance(byId.get(id), seed);
const stations = ['q02', 'q03', 'q04'];

// Check the numbers used in the interface independently of the generator's answers.
for (const id of stations) {
  for (let seed = 0; seed <= 100; ++seed) {
    const q = mission(id, seed);
    const before = JSON.stringify(q);
    const { a, b, c, k, m, r, d, q: boxes } = q.params;
    const model = depot.model(q), html = depot.html(q);
    assert.ok(html.includes('class="mc-sim"') && html.includes('role="status"') && html.includes(model.question));
    assert.doesNotMatch(html, /NaN|Infinity|undefined/);
    assert.ok(model.equations.every(line => !html.includes(line)), 'solutions hidden on entry');
    if (id === 'q02') {
      assert.deepEqual(Array.from(model.actions, action => action[1]), [a + ' packs', '+' + b, '−' + c]);
      assert.deepEqual(Array.from(q.answer), [a + b, a + b - c]);
    } else if (id === 'q03') {
      assert.deepEqual(Array.from(model.actions, action => action[1]), [m + ' jugs', k + ' shelves', r + ' racks']);
      assert.deepEqual(Array.from(q.answer), [m * k, m * k * r]);
    } else {
      assert.equal(model.total, boxes * d + r);
      assert.equal(model.capacity, d);
      assert.equal(model.count, boxes);
      assert.deepEqual(Array.from(q.answer), [Math.floor(model.total / d), model.total % d]);
    }
    assert.equal(JSON.stringify(q), before);
    assert.equal(depot.html({ ...q, answer: [q.answer[0], q.answer[1] + 1] }), '', 'stale data keeps the ordinary prompt');
  }
}
for (const q of [null, mission('q01'), mission('q05'), { ...mission('q03'), parent: 'q03' }, { ...mission('q04'), params: null }]) {
  assert.equal(depot.html(q), '');
}

// Only the host and controls touched by depot.js. Buttons and box counts come
// from the actual rendered markup. Use the real SVG update function for Q04.
const node = (dataset = {}) => ({
  dataset, disabled: false, classList: new Set(),
  setAttribute(k, v) { this[k] = v; },
  focus() { this.focused = true; },
  click() { if (!this.disabled) this.onclick(); }
});
function fixture(q) {
  const html = depot.html(q), el = node(), caption = node();
  const phases = Array.from(html.matchAll(/data-phase="(\d+)"/g), m => node({ phase: m[1] }));
  const packs = Array.from(html.matchAll(/data-pack="(\d+)"/g), m => node({ pack: m[1] }));
  const undo = html.includes('data-undo') ? node() : null;
  const controls = undo ? [...packs, undo] : phases;
  const boxes = Array.from(html.matchAll(/class="vg-boxing-box"/g), () => node());
  const svg = {
    querySelectorAll: key => key === '.vg-boxing-box' && boxes,
    querySelector: () => node()
  };
  el.querySelector = key => ({ '.mc-sim-caption': caption, '[data-undo]': undo, '.vg-boxing-scene': svg })[key];
  el.querySelectorAll = key => ({ '[data-phase]': phases, '[data-pack]': packs, button: controls })[key];
  const trial = depot.mount({ querySelector: key => key === '.mc-sim' && el }, q);
  return {
    trial, caption, phases, packs, undo, el,
    packed: () => boxes.filter(b => b.visibility === 'visible').length,
    finish() {
      trial.finish();
      assert.ok(el.classList.has('mc-sim-done') && controls.every(b => b.disabled));
    }
  };
}
for (const id of ['q02', 'q03']) {
  const q = mission(id), m = depot.model(q), f = fixture(q);
  function checkStep(i) {
    assert.equal(f.el.dataset.step, String(i));
    assert.equal(f.caption.textContent, m.steps[i]);
    assert.deepEqual(f.phases.map(b => b['aria-pressed']), [0, 1, 2].map(n => String(n === i)));
  }
  checkStep(0);
  for (const i of [1, 2, 0, 2]) { f.phases[i].click(); checkStep(i); }
  f.trial.check([false, true]); checkStep(1);
  f.trial.check([true, false]); checkStep(2);
  f.trial.check([true, true]);
  assert.ok(m.equations.every(line => f.caption.textContent.includes(line)));
  f.finish();
}

{
  const q = mission('q04'), f = fixture(q), m = depot.model(q);
  const [ten, five, one] = f.packs;
  assert.ok(f.undo.disabled && f.packed() === 0);
  const left = n => m.total - n * m.capacity, says = (n, text) => new RegExp(`(^|[^\\d])${left(n)}([^\\d]|$)`).test(text);
  assert.ok(!says(0, f.caption.textContent.replace(String(m.total), '')), 'the opening line does not print a leftover');
  ten.click(); five.click(); one.click();
  assert.equal(f.packed(), 16);
  assert.match(f.caption.textContent, /16 boxes × \d+ = \d+ packed\. Keep packing\./);
  assert.ok(!says(16, f.caption.textContent), 'the station never prints what is left (onramp-6)');
  assert.ok(ten.disabled && !five.disabled && !one.disabled);
  ten.onclick(); // Guard against a stale click even if the disabled state was bypassed.
  assert.equal(f.packed(), 16);
  f.undo.click(); f.undo.click();
  assert.equal(f.packed(), 10);
  f.trial.check([false, true]); assert.equal(f.packed(), 10);
  f.trial.check([true, false]); assert.equal(f.packed(), m.count);
  assert.ok(f.packs.every(b => b.disabled));
  assert.match(f.caption.textContent, /Take that away from the \d+ that arrived/, 'a wrong leftover gets the method, not the number');
  assert.ok(!says(m.count, f.caption.textContent));
  f.undo.click(); assert.equal(f.packed(), 10, 'a suggested fill is reversible');
  ten.click(); one.click(); one.click();
  assert.equal(f.packed(), m.count);
  assert.match(f.caption.textContent, /The line has stopped\. How many of the \d+ rations are left over\? Type it below\./);
  assert.ok(!says(m.count, f.caption.textContent));
  f.trial.check([true, true]);
  assert.ok(m.equations.every(line => f.caption.textContent.includes(line)));
  f.finish();
}

// Free play starts on the requested station. New numbers uses its own roll
// without changing the authored missions or calling a campaign API.
const authored = JSON.stringify(win.QUESTS);
const lab = depot.labHTML('shuttle', rivet);
const nav = Array.from(lab.matchAll(/data-station="(\w+)"/g), m => node({ station: m[1] }));
assert.deepEqual(nav.map(b => b.dataset.station), ['rivets', 'shuttle', 'racks', 'boxing']);
assert.equal(depot.hasStation('other'), false);
const reroll = node(), body = { querySelector: key => key === '[data-reroll]' ? reroll : null };
const host = { querySelector: () => ({ querySelector: () => body, querySelectorAll: () => nav }) };
depot.mountLab(host, 'shuttle', rivet, byId, Gen);
assert.ok(body.innerHTML.includes(depot.titles.q02));
for (const [i, id] of stations.entries()) {
  nav[i + 1].click();
  assert.ok(body.innerHTML.includes(depot.titles[id]) && body.innerHTML.includes('Show the calculation'));
  assert.deepEqual(nav.filter(b => b['aria-pressed'] === 'true'), [nav[i + 1]]);
  reroll.click();
  const fresh = depot.model(Gen.instance(byId.get(id), 0, i + 1));
  assert.ok(reroll.focused && fresh.equations.every(line => body.innerHTML.includes(line)));
}
nav[0].click();
assert.ok(body.innerHTML.includes('mc-demo'));
assert.equal(JSON.stringify(win.QUESTS), authored);
console.log('ok   Supply Depot stations, 300 generated missions, controls, feedback and free play');
