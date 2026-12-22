/* Run with node qa/site-transfer.test.js. Each page has its own JS context.
   Only tabs at the same simulated origin share the same storage Map. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '../game', name), 'utf8');
const source = read('save-store.js');
const V1 = 'vector-guild-save-v1', V2 = 'vector-guild-save-v2';
const plain = value => JSON.parse(JSON.stringify(value));
const shell = {v: 2, seed: 1, intro: true, realms: {}};
const legacy = {seed: 171, solved: ['q01'], tools: ['vector'], xp: 100, reviews: {q01: 3}};
function page(storage = new Map(), overrides = {}) {
  const writes = [];
  const localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem(key, value) { writes.push(key); storage.set(key, String(value)); },
    ...overrides
  };
  const window = {localStorage, VG_SEED: 1};
  vm.runInNewContext(source, {window});
  return {store: window.VGSave, window, storage, writes};
}
function campaign() {
  const window = {};
  for (const name of ['realms/registry.js', 'voyages/science.js', 'voyages/applied.js']) {
    vm.runInNewContext(read(name), {window});
  }
  const realms = {};
  for (const {parts} of window.VG_REALMS) for (const {id} of parts) {
    realms[id] = {solved: ['q01'], clean: ['q01'], xp: 10, tools: [], assisted: ['q02'],
      rolls: {q02: 2}, reviews: {q01: {n: 3, last: 9876}}, errors: {q02: {n: 1, last: 9890}},
      tuned: ['q01'], landmarks: [0], contracts: ['c1']};
  }
  for (const id of Object.keys(window.MCVoyages)) {
    realms[id] = {solved: ['v1'], clean: ['v1'], xp: 10, tools: [], assisted: ['v2'],
      retries: {v2: 1}, practice: {v1: 12}};
  }
  assert.equal(Object.keys(realms).length, 30);
  return {v: 2, seed: 735101, seeds: {found: 333, la: 115}, intro: true, realms,
    meta: {resume: {realm: 'geometry', mission: 'v2'}, dust: 2015, earned: 3015,
      daily: {streak: 12, best: 30, day: 20221, paid: [2, 7], seen: {'found:q01': 20220},
        at: {day: 20222, n: 1, right: 1}},
      played: [20220, 20221], run: {runs: 8, paid: 20221}, finds: {got: ['solar'], n: 30, last: 20},
      owned: {mira: 1}, equipped: 'mira', looks: {found: ['dawn']}, ach: ['found-done'],
      paid: {found: {solved: ['q01'], clean: ['q01'], chapters: []}},
      backup: {last: 1711111111111, solvesSince: 0, at: 28}, futureField: {keep: true}}};
}
let passed = 0;
function test(name, run) { run(); passed++; console.log('ok   ' + name); }
function refused(result) {
  assert.ok(result.error);
  assert.ok(!result.ok && !result.data);
}

test('a missing source stays missing, even when local preferences exist', () => {
  const p = page(new Map([['mathcosmos-feel', '{}']]));
  assert.deepEqual(plain(p.store.transferSnapshot()), {});
  assert.equal(p.store.emptyForTransfer(), true);
  assert.deepEqual(p.writes, []);
});

test('v2 wins over v1 and all 30 planets survive the copy, reload and further play', () => {
  const data = campaign(), raw = JSON.stringify(data);
  const old = page(new Map([[V2, raw], [V1, JSON.stringify(legacy)]]));
  const fresh = page();
  fresh.store.load();
  fresh.store.setIntroSeen();
  assert.equal(fresh.store.emptyForTransfer(), true);
  const snapshot = old.store.transferSnapshot();
  assert.deepEqual(plain(snapshot.data), data);
  assert.equal(fresh.store.copyToEmpty(snapshot.data).ok, true);
  assert.equal(fresh.storage.get(V2), raw);
  assert.equal(fresh.store.emptyForTransfer(), false);
  assert.equal(fresh.store.totalSolved(), 30);
  assert.equal(fresh.store.totalXp(), 300);
  assert.equal(fresh.store.seed('found'), 333);
  assert.equal(fresh.store.seed('geometry'), 735101);
  assert.deepEqual(plain(fresh.store.exportAll()), plain(old.store.exportAll()));
  const next = page(fresh.storage).store;
  const geometry = next.realm('geometry');
  geometry.solved.push('v2');
  geometry.xp += 10;
  delete geometry.retries;
  delete geometry.assisted;
  assert.equal(next.putRealm('geometry', geometry), true);
  const meta = next.meta();
  meta.dust += 10;
  meta.resume.mission = 'v3';
  assert.equal(next.putMeta(meta), true);
  const persisted = page(fresh.storage).store;
  assert.equal(persisted.totalSolved(), 31);
  assert.equal(persisted.totalXp(), 310);
  assert.deepEqual(plain(persisted.meta()), plain(meta));
  assert.deepEqual(plain(persisted.exportAll().realms), {...data.realms, geometry: plain(geometry)});
  assert.equal(old.storage.get(V2), raw);
  assert.deepEqual(old.writes, []);
});

test('a v1-only source is converted in memory and copied into a brand new origin', () => {
  const old = page(new Map([[V1, JSON.stringify(legacy)]])), target = page();
  const {data} = old.store.transferSnapshot();
  assert.equal(target.store.copyToEmpty(data).ok, true);
  assert.deepEqual(target.writes, [V2]);
  assert.equal(target.store.seed('la'), 171);
  assert.deepEqual(plain(target.store.realm('la')), {solved: ['q01'], tools: ['vector'],
    xp: 100, reviews: {q01: {n: 3, last: 0}}});
  assert.deepEqual([...old.storage], [[V1, JSON.stringify(legacy)]]);
  assert.deepEqual(old.writes, []);
});

test('corrupt source data cannot fall back to a stale legacy copy or be rewritten', () => {
  for (const entry of [[V2, '{'], [V2, '{"v":2,"realms":{"la":{"solved":[]}}}'],
    [V1, 'null'], [V1, '{"solved":[1],"tools":[]}']]) {
    const old = page(new Map([[V1, JSON.stringify(legacy)], entry]));
    refused(old.store.transferSnapshot());
    assert.equal(old.storage.get(entry[0]), entry[1]);
    assert.deepEqual(old.writes, []);
  }
});

test('incomplete incoming data is refused before any write', () => {
  const target = page();
  for (const value of [null, legacy, {v: 2}, {...shell, realms: {found: {solved: [42], tools: []}}}]) {
    refused(target.store.copyToEmpty(value));
  }
  assert.deepEqual(target.writes, []);
});

test('a destination changed in another tab, even without solves, blocks the copy', () => {
  const incoming = campaign();
  for (const [key, raw] of [[V1, JSON.stringify(legacy)], [V2 + '-unreadable', 'bad'],
    [V2, '{'], [V2, JSON.stringify(incoming)], [V2, JSON.stringify({...shell, meta: {dust: 7}})],
    [V2, JSON.stringify({...shell, seeds: {la: 2}})],
    [V2, JSON.stringify({...shell, realms: {found: {solved: [], tools: [], assisted: ['q01']}}})]]) {
    const target = page();
    assert.equal(target.store.emptyForTransfer(), true);
    target.storage.set(key, raw);
    assert.equal(target.store.emptyForTransfer(), false);
    refused(target.store.copyToEmpty(incoming));
    assert.deepEqual([...target.storage], [[key, raw]]);
    assert.deepEqual(target.writes, []);
  }
});

test('blocked storage fails closed on both sides', () => {
  function denied() { throw new Error('SecurityError'); }
  const blocked = page();
  Object.defineProperty(blocked.window, 'localStorage', {get: denied});
  for (const p of [blocked, page(new Map(), {getItem: denied})]) {
    refused(p.store.transferSnapshot());
    assert.equal(p.store.emptyForTransfer(), false);
    refused(p.store.copyToEmpty(campaign()));
    assert.deepEqual(p.writes, []);
  }
});

test('quota rejection and silent failed writes cannot report success or replace the cached save', () => {
  const raw = JSON.stringify(shell);
  for (const setItem of [() => { throw new Error('QuotaExceededError'); }, () => {}]) {
    const p = page(new Map([[V2, raw]]), {setItem});
    p.store.load();
    refused(p.store.copyToEmpty(campaign()));
    assert.equal(p.storage.get(V2), raw);
    assert.deepEqual(plain(p.store.exportAll()), shell);
  }
});
console.log(passed + ' site transfer tests passed');
