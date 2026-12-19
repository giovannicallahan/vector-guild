/* node qa/rivet.test.js — Foundations shipment, free play and the normal answer adapter. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Rivet = require('../game/rivet.js');
const win = {};
for (const script of ['realms/found/missions-a.js', 'gen-core.js', 'realms/found/gen-a.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'game', script), 'utf8'), { window: win });
}
const base = win.QUESTS[0];
const choices = html => Array.from(html.matchAll(/<button type="button" value="(\d+)"/g), m => Number(m[1]));

// The demo is 2,266. An actual mission must use its own roll, including empty places.
// The panel opens on the warm-up box (1, 10 and 100 in a shuffled order); the real buttons are the digit, ten times
// it and its value, also shuffled, so the right one is not always in the same place (Codex 6).
const seen = new Set(), rightAt = new Set(), warmAt = new Set();
for (let seed = 0; seed < 100; ++seed) {
  const q = win.Gen.instance(base, seed);
  const { a, b, c, d } = q.params;
  const html = Rivet.html(q), order = Rivet.choices(q);
  seen.add(b);
  assert.deepEqual([...order.real].sort((x, y) => x - y), [b, b * 10, b * 100]);
  assert.deepEqual([...order.warm].sort((x, y) => x - y), [1, 10, 100]);
  assert.deepEqual(choices(html), order.warm, 'the panel opens on the warm-up buttons');
  assert.deepEqual(Rivet.choices(q), order, 'the order is fixed by the roll');
  rightAt.add(order.real.indexOf(b * 100)); warmAt.add(order.warm.indexOf(100));
  assert.equal((html.match(/class="mc-fill"/g) || []).length, b);
  assert.equal((html.match(/class="mc-warm-fill"/g) || []).length, 1, 'one warm-up box');
  assert.match(html, /<b>–<\/b><b>–<\/b><b>–<\/b><b>–<\/b>/, 'no pre-filled total');
  assert.deepEqual(Array.from(Rivet.shipment(q).matchAll(/<b>(\d+) /g), m => +m[1]), [a, b, c, d]);
}
assert.equal(seen.size, 9);
assert.equal(rightAt.size, 3, 'the right shipment turns up in every position');
assert.equal(warmAt.size, 3);
assert.match(Rivet.shipment(base), /0 bags/);
for (const other of [{ id: 'q02', answer: [2266, 200] }, { id: 'q01b' }, { id: 'q01', answer: [2, 3, 2] },
  { id: 'q01', answer: [4928, 100] }, { id: 'q01', answer: [NaN, 100] }, null]) {
  assert.equal(Rivet.html(other), '');
  assert.equal(Rivet.shipment(other), '');
}

// Keep the small DOM stand-in local to the trial. Submissions go through onSend
// and the caller's number reader, as they do in the mission dialog.
function fixture(q) {
  const html = q ? Rivet.html(q) : Rivet.demoHTML();
  const node = () => ({
    value: '', attrs: {}, listeners: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(k, f) { this.listeners[k] = f; },
    focus() { this.focused = true; },
    scrollIntoView() { this.scrolled = true; }
  });
  const buttons = choices(html).map(value => Object.assign(node(), { value: String(value) }));
  const dots = Array.from(html.matchAll(/class="mc-fill"/g), node);
  const digits = Array.from({ length: 4 }, node);
  const controls = { '.mc-counter b': digits, '.mc-fill': dots, '.mc-actions button': buttons };
  const children = {};
  const el = {
    classList: { toggle(k, v) { el[k] = v; } },
    querySelectorAll: k => controls[k],
    querySelector: k => children[k] || (children[k] = node())
  };
  const root = { querySelector: k => k === '.build-payoff' ? el.querySelector(k) : el };
  const inputs = [node(), node()], submitted = [];
  const read = () => inputs.map(input => input.value ? Number(input.value) : NaN);
  const trial = q ? Rivet.mount(root, q, {
    inputs, read, onSend() { submitted.push(read()); trial.show(read()); }
  }) : Rivet.mountDemo(root);
  return {
    buttons, inputs, trial, el, submitted,
    tally() { return digits.map(b => b.textContent).join(''); },
    message() { return el.querySelector('.mc-guide span').textContent; },
    counts() { return dots.map(dot => {
      const [, rows, rest] = dot.attrs.d.match(/^M0 0H100V(\d+)H0ZM0 \d+h(\d+)/);
      return Number(rows) + Number(rest) / 10;
    }); },
    type(i, v) { inputs[i].value = String(v); inputs[i].listeners.input(); }
  };
}

const lab = fixture();
assert.equal(lab.tally(), '2266');
assert.deepEqual(lab.buttons.map(b => b.value), ['2', '20', '200']);
lab.buttons[0].onclick();
assert.deepEqual(lab.counts(), [1, 1]);
assert.match(lab.message(), /one rivet/);
lab.buttons[1].onclick();
assert.deepEqual(lab.counts(), [10, 10]);
assert.match(lab.message(), /one row/);
lab.buttons[2].onclick();
assert.deepEqual(lab.counts(), [100, 100]);
assert.equal(lab.el['mc-online'], true);
lab.buttons[0].onclick();
assert.equal(lab.el['mc-online'], false);
assert.equal(lab.submitted.length, 0);

const task = fixture(base);
const [warm1, warm10, warm100] = [1, 10, 100].map(v => task.buttons.find(b => b.value === String(v)));
assert.ok(task.inputs.every(input => input.attrs['data-no-sign'] === 'true'), 'no floating sign key over either rivet input');
assert.equal(task.tally(), '––––');
// The crane is playable before any total: a warm-up box of 100.
assert.ok(task.buttons.every(b => !b.disabled), 'the warm-up buttons work at once');
assert.equal(task.el.querySelector('.mc-warmbox').hidden, false);
warm1.onclick();
assert.equal(task.el.querySelector('.mc-warm-fill').attrs.d, 'M0 0H100V0H0ZM0 0h10v10H0Z', 'one dot');
assert.match(task.message(), /one dot/);
warm10.onclick(); assert.match(task.message(), /one row/);
warm100.onclick(); assert.match(task.message(), /fill the box/);
assert.equal(task.el.querySelector('.mc-status span').textContent, 'Box full');
assert.equal(task.submitted.length, 0, 'the warm-up never submits an answer');
assert.equal(task.inputs[1].value, '', 'nor fills an answer box');
// A typed total is shown as typed and never judged before a check (no live "check the tens place").
task.type(0, 3517);
assert.equal(task.tally(), '3517');
assert.doesNotMatch(task.message(), /place|correct|wrong|right/i);
assert.ok(!task.el['mc-retry'] && !task.el['mc-ready'], 'no right or wrong styling before a check');
assert.equal(task.el.querySelector('.mc-realbox').hidden, false, 'the real shipment replaces the warm-up box');
assert.equal(task.el.querySelector('.mc-warmbox').hidden, true);
assert.deepEqual(task.buttons.map(b => Number(b.value)), Rivet.choices(base).real);
task.type(0, 3507);
assert.doesNotMatch(task.message(), /correct/i, 'a right total is not announced before a check either');
assert.ok(!task.el['mc-ready']);
// Sending is a check: only now does the panel say what is wrong.
task.type(0, 3517);
const send = v => task.buttons.find(b => b.value === String(v)).onclick();
send(500);
assert.deepEqual(task.submitted, [[3517, 500]]);
assert.match(task.message(), /tens place/);
assert.equal(task.el['mc-retry'], true);
assert.deepEqual(task.counts(), [0, 0, 0, 0, 0], 'a wrong total lights nothing');
task.type(0, 3507);
assert.doesNotMatch(task.message(), /tens place/, 'editing clears the verdict');
send(5);
assert.deepEqual(task.submitted[1], [3507, 5]);
assert.deepEqual(task.counts(), [1, 1, 1, 1, 1]);
task.type(1, 32);
assert.deepEqual(task.counts(), [0, 0, 0, 0, 0], 'editing clears the previous trial');
task.trial.show([3507, 32]);
assert.equal(task.counts().reduce((a, b) => a + b), 32);
task.trial.show([3507, 500.1]);
assert.equal(task.el['mc-online'], false);
task.trial.show([3507, 500.009]);
assert.equal(task.el['mc-online'], true, 'same tolerance as the numeric answer');
task.type(0, '');
assert.equal(task.el['mc-online'], false);
assert.equal(task.el.querySelector('.mc-warmbox').hidden, false, 'clearing the total returns to the warm-up box');
assert.match(task.message(), /fill the box/, 'which remembers what was sent to it');
task.type(0, 3507);
send(500);
assert.deepEqual(task.submitted[2], [3507, 500]);
task.trial.finish();
assert.ok(task.buttons.every(b => b.disabled));
assert.ok(task.inputs.every(input => input.readOnly));
task.buttons[0].onclick();
assert.equal(task.submitted.length, 3, 'no more submissions after award');
const rewards = task.el.querySelector('.mc-rewards');
assert.equal(rewards.hidden, false);
rewards.onclick();
assert.ok(task.el.querySelector('.build-payoff').focused && task.el.querySelector('.build-payoff').scrolled);

const zero = fixture({ id: 'q01', answer: [2006, 0] });
zero.type(0, 2006);
assert.equal(new Set(zero.buttons.map(b => b.value)).size, 3, 'zero still has three distinct options');
zero.buttons.find(b => b.value === '0').onclick();
assert.deepEqual(zero.submitted, [[2006, 0]]);
assert.equal(zero.el['mc-online'], true);
console.log('ok   Supply depot simulation, 100 generated shipments, Visual Lab and answer controls');
