/* Sidecar compatibility and mastery tests. Real model, disposable memory only.
   Run from source with node qa/stem/notebook.test.js */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = require.resolve('../../game/stem/notebook.js');
const Notebook = require(source);
const D = require('../../game/genesis/experiments/dilution.js');
const Checkpoint = require('../../game/genesis/host/checkpoint.js');
const id = 'chemistry.solutions.dilution';
const models = { [id]: D };
const key = 'mira-stem-v1';
const legacy = 'vector-guild-save-v2';
const fixture = name => require('../fixtures/genesis-51/' + name + '.json').storage;
let passed = 0;
let failed = 0;
function test(title, fn) {
  try {
    fn();
    console.log('ok  ' + title);
    passed++;
  } catch (err) {
    failed++;
    console.error('FAIL ' + title + '\n' + err.stack);
  }
}
function storage(seed = {}) {
  const records = { ...seed };
  const read = [], written = [];
  return {
    records, read, written,
    getItem(k) {
      read.push(k);
      return Object.prototype.hasOwnProperty.call(records, k) ? records[k] : null;
    },
    setItem(k, v) {
      written.push(k);
      records[k] = String(v);
    }
  };
}
const read = book => book.page(id, D);
const apply = (book, action) => book.apply(id, D, action);
const run = (book, actions) => {
  for (const a of actions) assert.ok(apply(book, a), 'Rejected ' + JSON.stringify(a));
  return read(book);
};
const a = type => ({ type });
const choice = (key, value) => ({ type: 'choose', key, value });
const check = a('check');
const predict = value => ({ type: 'predict', value });
const lab = ['add', 'pin', 'remove', 'compare'].map(a);
const explain = [choice('observation', 'spread'), check];
const transfer = (more, reason) => [choice('more', more), choice('reason', reason), check];
const answered = [predict('yes'), ...lab, ...explain];
const proof = [...answered, ...transfer('B', 'ratio')];
const pin = { volume: 200, dye: 12, concentration: 6 };
function oldWorld() {
  const pose = { n: [0, 1, 0], h: [1, 0, 0] };
  const record = {
    v: 1, planetId: 'pelara', seed: 17, generatorVersion: 'demo', ...pose, safeSpawn: pose, mode: 'walk',
    ship: null, station: null, markers: [], mission: { beat: 'wake' }, scene: 'bridge', t: 90
  };
  assert.equal(Checkpoint.problem(record), null);
  return {
    [Checkpoint.SLOTS[0]]: Checkpoint._seal(record, 7, 'fixture'),
    [Checkpoint.SLOTS[1]]: Checkpoint._seal({ ...record, t: 91 }, 8, 'fixture'),
    [Checkpoint.KEY + ':kept-older']: 'arbitrary damaged bytes'
  };
}
const retired = {
  [legacy]: JSON.stringify({
    v: 2, seed: 17, realms: { kitchen: { solved: ['v1'], clean: ['v1'], tools: [], xp: 10 } },
    meta: { resume: { realm: 'kitchen', mission: 'v2' }, ach: ['first-solve'], dust: 45, paid: { kitchen: { solved: ['v1'] } } }
  })
};

test('Fresh reading has no side effects, Continue target, star or assessment', () => {
  assert.equal(Notebook.KEY, key);
  const store = storage();
  const book = Notebook.open(store);
  assert.equal(book.current(), null);
  assert.deepEqual(book.ids(), []);
  assert.equal(read(book).step, 'watch');
  assert.equal(read(book).discovery, false);
  assert.deepEqual(read(book).evidence, []);
  assert.deepEqual(store.written, []);
  assert.deepEqual(store.records, {});
  assert.equal(apply(book, a('add')), false);
  assert.equal(apply(book, predict('invalid')), false);
  assert.equal(book.apply('kitchen', D, predict('yes')), false);
  assert.equal(book.apply('Voyager', D, predict('yes')), false);
  assert.equal(book.current(), null);
});

test('No original map, achievement, retired Kitchen, expedition or combined data is read or changed', () => {
  for (const seed of [
    {}, fixture('fresh'), fixture('mid-progress'), fixture('v1-only'), fixture('unknown-pack'),
    fixture('damaged-optional'), fixture('unreadable'), retired, oldWorld(),
    { ...fixture('mid-progress'), ...oldWorld() }, { ...retired, ...oldWorld() }
  ]) {
    const store = storage(seed);
    let book = Notebook.open(store);
    assert.equal(book.current(), null);
    assert.equal(read(book).discovery, false);
    run(book, proof.slice(0, 3));
    book = Notebook.open(store);
    assert.equal(book.current(), id);
    assert.equal(read(book).experiment.stage, 'diluted');
    assert.deepEqual(read(book).experiment.pin, pin);
    const saved = book.export();
    run(book, proof.slice(3));
    assert.equal(read(book).discovery, true);
    assert.ok(book.restore(saved, models));
    assert.ok(book.restore(saved, models));
    assert.equal(read(Notebook.open(store)).discovery, false);
    assert.deepEqual(Object.fromEntries(Object.entries(store.records).filter(([k]) => k !== key)), seed);
    assert.ok(store.read.every(k => k === key) && store.written.every(k => k === key));
  }
});

test('Every interaction resumes twice at the precise next step', () => {
  const phases = ['lab', 'lab', 'lab', 'lab', 'explain', 'explain', 'transfer', 'transfer', 'transfer', 'discover'];
  const store = storage();
  for (const [i, event] of proof.entries()) {
    const book = Notebook.open(store);
    const page = run(book, [event]);
    assert.equal(page.step, phases[i]);
    assert.equal(page.discovery, i === 9);
    assert.deepEqual(page.solved, i < 6 ? [] : (i === 9 ? ['explain', 'transfer-0'] : ['explain']));
    assert.equal(page.evidence.length, i < 6 ? 0 : i === 9 ? 2 : 1);
    const saved = book.export();
    const otherStore = storage();
    let other = Notebook.open(otherStore);
    assert.ok(other.restore(saved, models));
    assert.equal(other.current(), id);
    assert.deepEqual(read(other), page);
    const writes = otherStore.written.length;
    const once = other.export();
    other = Notebook.open(otherStore);
    assert.ok(other.restore(saved, models));
    assert.equal(other.export(), once);
    assert.equal(otherStore.written.length, writes);
    assert.deepEqual(read(Notebook.open(otherStore)), page);
    assert.equal(store.written.length, i + 1);
  }
});

test('Predictions never score or affect later independent assessment', () => {
  for (const p of ['yes', 'no', 'unsure']) {
    const book = Notebook.open(storage());
    const page = run(book, [predict(p)]);
    assert.equal(page.experiment.prediction, p);
    assert.deepEqual(page.attempts, {});
    assert.deepEqual(page.solved, []);
    assert.equal(apply(book, predict('no')), false);
    const result = run(book, proof.slice(1));
    assert.equal(result.discovery, true);
    assert.deepEqual(result.evidence.map(x => [x.answer.caseId, x.assisted, x.correct]),
      [['explain', false, true], ['transfer-0', false, true]]);
  }
});

test('Reset drops the pin, choices and comparison but preserves trial history and guidance', () => {
  const store = storage();
  let book = Notebook.open(store);
  run(book, [predict('yes'), ...lab, choice('observation', 'lost'), check]);
  assert.equal(read(book).feedback.code, 'lost');
  assert.equal(apply(book, check), false);
  const after = run(book, [a('reset')]);
  assert.equal(after.step, 'lab');
  assert.deepEqual(after.choices, {});
  assert.equal(after.experiment.prediction, 'yes');
  assert.equal(after.experiment.pin, null);
  assert.equal(after.experiment.compared, false);
  assert.equal(after.feedback, null);
  assert.equal(apply(book, a('remove')), false);
  book = Notebook.open(store);
  const retry = run(book, [...lab, ...explain]);
  assert.deepEqual(retry.solved, ['explain']);
  assert.equal(retry.attempts.explain, 2);
  assert.equal(retry.evidence[1].assisted, true);
  assert.equal(retry.discovery, false);
  assert.equal(run(book, transfer('B', 'ratio')).discovery, true);
});

test('Partial or impossible transfer answers never count as attempts or successes', () => {
  const book = Notebook.open(storage());
  run(book, answered);
  assert.equal(apply(book, check), false);
  assert.equal(apply(book, choice('observation', 'spread')), false);
  run(book, [choice('more', 'B')]);
  assert.equal(apply(book, check), false);
  apply(book, choice('reason', 'nonsense'));
  assert.equal(apply(book, check), false);
  const page = read(book);
  assert.deepEqual(page.attempts, { explain: 1 });
  assert.deepEqual(page.solved, ['explain']);
  assert.equal(page.discovery, false);
  assert.equal(page.evidence.length, 1);
});

test('Each wrong total or reason requires a distinct fresh success after correction', () => {
  for (const more of ['A', 'B', 'same']) {
    for (const reason of ['total', 'ratio', 'color']) {
      if (more === 'B' && reason === 'ratio') continue;
      const store = storage();
      const book = Notebook.open(store);
      const miss = run(book, [...answered, ...transfer(more, reason)]);
      assert.equal(miss.discovery, false);
      assert.deepEqual(miss.solved, ['explain']);
      assert.equal(miss.evidence[1].correct, false);
      assert.equal(apply(book, check), false);
      assert.equal(miss.attempts['transfer-0'], 1);
      if (more !== 'B') run(book, [choice('more', 'B')]);
      if (reason !== 'ratio') run(book, [choice('reason', 'ratio')]);
      const correction = run(book, [check]);
      assert.equal(correction.evidence[2].assisted, true);
      assert.equal(correction.discovery, false);
      assert.equal(correction.awaitingFresh, true);
      assert.equal(apply(book, check), false);
      const reopened = Notebook.open(store);
      const fresh = run(reopened, [a('fresh')]);
      assert.deepEqual(fresh.choices, {});
      assert.equal(fresh.transfer, 1);
      assert.equal(fresh.awaitingFresh, false);
      // A holds 15 units in 150 mL. B holds 5 in 50 mL.
      const success = run(reopened, transfer('A', 'ratio'));
      assert.deepEqual(success.solved, ['explain', 'transfer-0', 'transfer-1']);
      assert.equal(success.evidence[3].assisted, false);
      assert.equal(success.discovery, true);
    }
  }
});

test('A hint survives reset and reload, and a solved assisted pair cannot become fresh again', () => {
  const store = storage();
  const book = Notebook.open(store);
  run(book, [...answered, a('hint')]);
  assert.equal(apply(book, a('hint')), false);
  const replayed = Notebook.open(store);
  run(replayed, [a('reset'), ...lab, ...explain, ...transfer('B', 'ratio')]);
  assert.equal(read(replayed).awaitingFresh, true);
  const reworked = run(replayed, [a('reset'), ...lab, ...explain]);
  assert.equal(reworked.awaitingFresh, true);
  assert.equal(reworked.discovery, false);
  assert.equal(apply(replayed, choice('more', 'B')), false);
  assert.equal(run(replayed, [a('fresh'), ...transfer('A', 'ratio')]).discovery, true);
});

test('Discovery remains a single credit after replays, repeated checks and restoration', () => {
  const store = storage();
  const book = Notebook.open(store);
  let prior = false, awards = 0;
  for (const event of [...proof, a('reset'), ...proof.slice(1), a('reset'), ...proof.slice(1)]) {
    const state = run(book, [event]);
    if (!prior && state.discovery) awards++;
    prior = state.discovery;
  }
  assert.equal(awards, 1);
  assert.equal(apply(book, check), false);
  assert.deepEqual(read(book).solved, ['explain', 'transfer-0']);
  assert.deepEqual(book.ids(), [id]);
  assert.equal(read(Notebook.open(store)).discovery, true);
});

test('Rollback restores only sidecar content and can return to the completed checkpoint', () => {
  const store = storage({ ...oldWorld(), ...retired });
  const book = Notebook.open(store);
  const empty = book.export();
  run(book, proof.slice(0, 4));
  const partial = book.export();
  run(book, proof.slice(4));
  const full = book.export();
  assert.ok(book.restore(partial, models));
  assert.equal(read(book).experiment.stage, 'removed');
  assert.equal(read(book).experiment.compared, false);
  assert.equal(read(book).discovery, false);
  assert.ok(book.restore(empty, models));
  assert.deepEqual(book.ids(), []);
  assert.equal(book.current(), null);
  assert.ok(book.restore(full, models));
  assert.equal(read(Notebook.open(store)).discovery, true);
  assert.equal(store.records[legacy], retired[legacy]);
});

test('Malformed, cross-app and out-of-order imports cannot overwrite existing work', () => {
  const store = storage();
  const book = Notebook.open(store);
  run(book, [predict('unsure'), a('add')]);
  const before = book.export();
  const candidate = (events, current = id) => JSON.stringify({v: 1, revision: 12, concepts: {[id]: {events}}, current});
  for (const data of [
    undefined, null, 'null', '{', JSON.stringify({ v: 7, revision: 0, current: null, concepts: {} }),
    fixture('mid-progress')[legacy], oldWorld()[Checkpoint.SLOTS[0]], candidate([a('remove')]),
    candidate([a('compare')]), candidate([predict('no'), predict('yes')]),
    candidate([{ type: 'predict', value: 'yes', discovery: true }]), candidate([], 'kitchen'),
    candidate(Array(4097).fill(a('reset'))), candidate([], 'chemistry.solutions.removed')
  ]) {
    assert.equal(book.restore(data, models), false);
    assert.equal(book.export(), before);
    assert.equal(store.records[key], before);
  }
  assert.equal(book.restore(before, {}), false);
  assert.equal(book.export(), before);
  const injected = JSON.parse(before);
  Object.assign(injected.concepts[id], { solved: ['explain', 'transfer-0'], discovery: true });
  book.restore(JSON.stringify(injected), models);
  assert.equal(read(book).discovery, false);
  assert.deepEqual(read(book).solved, []);
});

test('Corrupt or newer data remains exportable and untouched until a compatible restore', () => {
  for (const saved of ['{', 'null', '[]', '{"v":3}', '{"v":1,"concepts":{}}']) {
    const store = storage({ [key]: saved });
    const book = Notebook.open(store);
    assert.equal(book.locked(), true);
    assert.equal(book.export(), saved);
    assert.equal(apply(book, predict('no')), false);
    assert.equal(book.restore('{', models), false);
    assert.equal(store.records[key], saved);
    const valid = Notebook.open(storage());
    run(valid, proof.slice(0, 2));
    assert.equal(book.restore(valid.export(), models), true);
    assert.equal(book.locked(), false);
    assert.equal(read(book).experiment.stage, 'diluted');
  }
});

test('Invalid event order already on disk is protected, never silently scored', () => {
  const saved = JSON.stringify({ v: 1, revision: 2, current: id, concepts: { [id]: { events: [a('remove')] } } });
  const store = storage({ [key]: saved });
  const book = Notebook.open(store);
  const guarded = read(book);
  assert.equal(guarded.step, 'watch');
  assert.equal(guarded.discovery, false);
  assert.equal(book.locked(), true);
  assert.equal(apply(book, predict('yes')), false);
  assert.ok(book.issue());
  assert.equal(store.records[key], saved);
  assert.equal(book.export(), saved);
  const rescue = Notebook.open(storage());
  run(rescue, proof.slice(0, 3));
  assert.equal(book.restore(rescue.export(), models), true);
  assert.equal(book.locked(), false);
  assert.deepEqual(read(book).experiment.pin, pin);
});

test('Stale tab cannot apply actions or overwrite a newer notebook by rollback', () => {
  const store = storage();
  const a = Notebook.open(store), b = Notebook.open(store);
  const undo = a.export();
  run(b, [predict('unsure')]);
  run(b, lab);
  const before = b.export();
  assert.equal(apply(a, predict('no')), false);
  assert.ok(a.issue());
  assert.equal(store.records[key], before);
  const stale = Notebook.open(store);
  run(b, explain);
  assert.equal(stale.restore(undo, models), false);
  assert.equal(store.records[key], b.export());
  assert.equal(read(Notebook.open(store)).step, 'transfer');
});

test('No-op restore checks actual storage even when this tab still has the requested bytes', () => {
  const store = storage();
  const a = Notebook.open(store), b = Notebook.open(store);
  const snapshot = b.export();
  run(a, [predict('no')]);
  assert.equal(b.restore(snapshot, models), false, 'stale tab reported successful restore');
  assert.ok(b.issue());
  assert.equal(store.records[key], a.export());
});

test('Unavailable or full storage leaves evidence in memory for later export', () => {
  for (const failure of ['read', 'write']) {
    const store = storage(retired);
    if (failure === 'read') store.getItem = () => { throw Error('read unavailable'); };
    else store.setItem = () => { throw Error('write unavailable'); };
    const book = Notebook.open(store);
    assert.equal(run(book, proof).discovery, true);
    assert.ok(book.issue());
    assert.deepEqual(store.records, retired);
    const other = Notebook.open(storage());
    assert.equal(other.restore(book.export(), models), true);
    assert.equal(read(other).discovery, true);
  }
});

test('A browser without Object.hasOwn can save and reopen from the global API', () => {
  const context = {};
  vm.runInNewContext('Object.hasOwn=undefined;\n' + fs.readFileSync(source, 'utf8'), context);
  const store = storage();
  const b = context.MiraNotebook.open(store);
  run(b, [predict('unsure')]);
  assert.equal(read(context.MiraNotebook.open(store)).experiment.prediction, 'unsure');
});

console.log(passed + ' notebook groups passed, ' + failed + ' failed.');
if (failed) process.exitCode = 1;
