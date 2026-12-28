/* Independent observations and transitions. Run with node qa/stem/dilution.test.js */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const model = require.resolve('../../game/genesis/experiments/dilution.js');
const D = require(model);
const clone = value => JSON.parse(JSON.stringify(value));
let groups = 0;

function test(label, fn) {
  fn();
  groups++;
  console.log('ok  ' + label);
}

const first = { volume: 100, dye: 12, concentration: 12 };
const double = { volume: 200, dye: 12, concentration: 6 };
const half = { volume: 100, dye: 6, concentration: 6 };
const predict = value => ({ type: 'predict', value });
const [add, pin, remove, compare, reset] = ['add', 'pin', 'remove', 'compare', 'reset'].map(type => ({ type }));
const predictions = ['yes', 'no', 'unsure'];
const done = p => [predict(p), add, pin, remove, compare].reduce(D.act, D.create());
const explain = { caseId: 'explain', observation: 'spread' };
const transfer = { caseId: 'transfer-0', more: 'B', reason: 'ratio' };

test('The same amounts and concentrations follow every unscored prediction', () => {
  for (const p of predictions) {
    const original = D.create();
    const predicted = D.act(original, predict(p));
    const dilute = D.act(predicted, add);
    const pinned = D.act(dilute, pin);
    const drained = D.act(pinned, remove);
    const compared = D.act(drained, compare);
    assert.deepEqual([original, predicted, dilute, pinned, drained, compared].map(D.observe),
      [first, first, double, double, half, half]);
    assert.equal(dilute.pin, null);
    assert.deepEqual(pinned.pin, double);
    assert.deepEqual(compared, { stage: 'removed', pin: double, prediction: p, compared: true });
    assert.deepEqual(D.act(compared, reset), predicted);
    assert.equal(D.grade(compared, explain).ok, true);
    assert.equal(D.grade(compared, transfer).ok, true);
  }
});

test('No skip, double addition, repeated drain, stale comparison or changed prediction', () => {
  // An oracle over six checkpoints. Values are the only enabled transitions.
  const actions = [predict('yes'), add, pin, remove, compare, reset];
  const oracle = [{0: 1}, {1: 2}, {2: 3, 5: 1}, {3: 4, 5: 1}, {4: 5, 5: 1}, {5: 1}];
  const checkpoints = [
    { stage: 'start', prediction: null, pin: null, compared: false },
    { stage: 'start', prediction: 'yes', pin: null, compared: false },
    { stage: 'diluted', prediction: 'yes', pin: null, compared: false },
    { stage: 'diluted', prediction: 'yes', pin: double, compared: false },
    { stage: 'removed', prediction: 'yes', pin: double, compared: false },
    { stage: 'removed', prediction: 'yes', pin: double, compared: true }
  ];
  for (const [i, state] of checkpoints.entries()) {
    if (state.pin) Object.freeze(state.pin);
    Object.freeze(state);
    for (const [j, action] of actions.entries()) {
      const next = D.act(state, Object.freeze(action));
      const target = oracle[i][j];
      if (target === undefined) assert.equal(next, state);
      else assert.deepEqual(next, checkpoints[target]);
    }
    for (const action of [null, [], {}, 'predict', 'add', { type: 'ADD' }, { type: '__proto__' },
      predict(0), predict(true), predict(null), predict({}), predict(['no']), predict('Yes')]) {
      assert.equal(D.act(state, action), state);
    }
    if (i > 0) assert.equal(D.act(state, predict('no')), state);
    if (i < 5) {
      assert.equal(D.grade(state, explain).code, 'pending');
      assert.equal(D.grade(state, transfer).ok, false);
    }
  }
});

test('All 16 possible saved checkpoints survive two JSON restores with no shared measurement refs', () => {
  const states = [D.create()];
  for (const p of predictions) {
    let s = D.create();
    for (const action of [predict(p), add, pin, remove, compare]) {
      s = D.act(s, action);
      states.push(s);
    }
  }
  assert.equal(new Set(states.map(s => JSON.stringify(s))).size, 16);
  for (const s of states) {
    const saved = D.restore(clone(s));
    const reloaded = D.restore(clone(saved));
    assert.deepEqual(saved, s);
    assert.deepEqual(reloaded, s);
    assert.notEqual(saved, reloaded);
    if (s.pin) {
      reloaded.pin.dye = 999;
      assert.deepEqual(saved.pin, double);
      assert.deepEqual(s.pin, double);
    }
    D.observe(saved).dye = 999;
    assert.deepEqual(D.observe(saved), D.observe(s));
  }
});

test('Incomplete, corrupt or cross-lesson records never forge a comparison', () => {
  const complete = done('yes');
  for (const value of [null, true, 2, [], {}, 'saved', { v: 2, realms: {} }, { ...complete, stage: 'explored' },
    { ...complete, pin: { ...double, dye: '12' } }, { ...complete, pin: { ...double, volume: 0 } },
    { ...complete, pin: { ...double, concentration: 12 } }, { ...complete, pin: null },
    { ...complete, compared: 1 }, { ...complete, prediction: null }, { ...complete, stage: 'diluted' },
    { ...complete, prediction: ['yes'] }, { ...complete, stage: 'start' }]) {
    const s = D.restore(value);
    assert.equal(s.compared, false);
    assert.equal(D.grade(value, transfer).ok, false);
    assert.deepEqual(D.restore(s), s);
  }
  assert.deepEqual(D.restore({ ...complete, injected: true, pin: { ...double, extra: 7 } }), complete);
});

test('Invalid volumes and dye quantities cannot produce a divide-by-zero display', () => {
  for (const v of [0, -0, -1, NaN, Infinity, -Infinity, null, undefined, true, [], '100']) {
    assert.equal(D.measure(v, 12), null);
  }
  for (const n of [-1, NaN, Infinity, -Infinity, null, undefined, true, [], '12']) {
    assert.equal(D.measure(100, n), null);
  }
  assert.equal(D.measure(Number.MIN_VALUE, 1), null);
  assert.deepEqual(D.measure(125, 0), { volume: 125, dye: 0, concentration: 0 });
  assert.deepEqual(D.measure(250, 11.25), { volume: 250, dye: 11.25, concentration: 4.5 });
});

test('Misconceptions receive specific feedback and cannot earn a success', () => {
  const s = done('unsure');
  const before = clone(s);
  const lost = D.grade(s, { caseId: 'explain', observation: 'lost' });
  assert.equal(lost.ok, false);
  assert.equal(lost.code, 'lost');
  assert.match(lost.feedback, /closed drain.*12/);
  assert.equal(D.grade(s, { caseId: 'explain', observation: 'same-volume' }).code, 'volume');
  for (const answer of [null, false, true, 'spread', {}, { observation: 'spread' }, { caseId: 'explain' },
    { ...explain, observation: ['spread'] }, { ...transfer, more: undefined }, { ...transfer, reason: null },
    { ...transfer, more: ['B'] }, { ...transfer, reason: ['ratio'] }]) {
    assert.equal(D.grade(s, answer).ok, false);
  }
  assert.deepEqual(s, before);
});

test('All 60 transfer pairs have matching ratios, distinct totals and one valid answer each', () => {
  assert.deepEqual(D.transfer(0), { caseId: 'transfer-0', A: half, B: { volume: 300, dye: 18, concentration: 6 } });
  assert.equal(D.transferCount, 60);
  const pairs = new Set();
  const keys = new Set();
  const s = done('no');
  for (let i = 0; i < D.transferCount; i++) {
    const { caseId, A, B } = D.transfer(i);
    assert.equal(caseId, 'transfer-' + i);
    assert.equal(A.volume * B.dye, B.volume * A.dye);
    assert.notEqual(A.dye, B.dye);
    assert.equal(A.concentration, B.concentration);
    for (const sample of [A, B]) {
      assert.ok(Number.isInteger(sample.dye) && sample.dye > 0 && sample.dye <= 18);
      assert.equal(sample.concentration * sample.volume, sample.dye * 100);
    }
    const key = [A, B].sort((a, b) => a.volume - b.volume).map(m => m.volume + '/' + m.dye).join('|');
    assert.ok(!pairs.has(key), 'Duplicate or mirror case ' + key);
    pairs.add(key);
    const winner = A.dye > B.dye ? 'A' : 'B';
    keys.add(winner);
    for (const more of ['A', 'B', 'same']) {
      for (const reason of ['ratio', 'color', 'total']) {
        const report = D.grade(s, { caseId, more, reason });
        assert.equal(report.caseId, caseId);
        assert.equal(report.ok, winner === more && reason === 'ratio');
        assert.ok(report.feedback.length);
      }
    }
    A.dye = -1;
    assert.ok(D.transfer(i).A.dye > 0);
  }
  assert.equal(keys.size, 2);
  assert.notEqual(D.transfer(0).A.volume, D.transfer(1).A.volume);
});

test('Invalid transfer IDs cannot alias a solved case', () => {
  for (const i of [-1, D.transferCount, 0.1, '0', Infinity, null, NaN]) assert.equal(D.transfer(i), null);
  for (const caseId of ['transfer--1', 'transfer-00', 'transfer-60', 'transfer-0x0', 'transfer-0.0',
    'transfer-0 ', 'transfer-0\n', 'transfer-0e0', 'transfer-', 0, ['transfer-0']]) {
    assert.equal(D.grade(done('yes'), { ...transfer, caseId }).code, 'unknown');
  }
});

test('Browser global works offline without a renderer, storage, audio, timer or DOM', () => {
  const scope = {};
  vm.runInNewContext(fs.readFileSync(model, 'utf8'), scope);
  const api = scope.GenesisDilution;
  const s = [predict('yes'), add, pin, remove, compare].reduce(api.act, api.create());
  assert.deepEqual(clone(s), done('yes'));
  assert.deepEqual(clone(api.observe(s)), half);
  assert.deepEqual(clone(api.grade(s, transfer)), D.grade(done('yes'), transfer));
});

console.log('PASS: ' + groups + ' dilution checks.');
