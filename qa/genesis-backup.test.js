/* The map backup with the expedition in it (CX-07 finding 1, K1; game/save-store.js exportBackup and importAny).
   Synthetic data, in-memory localStorage, no browser.   Run: node qa/genesis-backup.test.js */
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(root, 'game', f), 'utf8');
const Session = require(root + '/game/genesis/host/session.js'), core = require(root + '/game/genesis/core/index.js'), expedition = require(root + '/game/genesis/expedition/index.js');
const Node = require(root + '/game/genesis/host/checkpoint.js'), audit = require('./fixtures/genesis-51-audit/make.js'), { record } = audit;
const source = read('save-store.js'), checkpoint = read('genesis/host/checkpoint.js'), shell = read('shell/shell.js');
const V1 = 'vector-guild-save-v1', V2 = 'vector-guild-save-v2', NOTE = 'genesis-home-note-v1', [A, B] = Node.SLOTS;
const plain = o => JSON.parse(JSON.stringify(o)), seal = (r, seq) => Node._seal(r, seq, 'tab');
let count = 0;
const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };

/* deny(key, value) refuses a write; tear(key) stores half of it and fails; after(key) runs once a write is stored. */
function disk(entries) {
  const map = new Map(Object.entries(entries || {})), d = { map, writes: [], deny: null, tear: null, after: null, limit: Infinity,
    getItem: k => map.has(k) ? map.get(k) : null, removeItem: k => { d.writes.push('-' + k); map.delete(k); },
    setItem(k, v) {
      v = String(v); const full = () => { throw Object.assign(new Error('full'), { name: 'QuotaExceededError' }); };
      if (d.deny && d.deny(k, v)) full();
      let used = k.length + v.length; for (const [a, b] of map) if (a !== k) used += a.length + b.length;
      if (used > d.limit) full();
      if (d.tear && d.tear(k)) { d.tear = null; map.set(k, v.slice(0, v.length >> 1)); full(); }
      d.writes.push(k); map.set(k, v); if (d.after) d.after(k);
    } };
  return d;
}
/* The map page: checkpoint.js, then save-store.js, as index.html loads them. */
function page(d, { checker = true } = {}) {
  const ctx = vm.createContext({ localStorage: d, VG_SEED: 77 }); ctx.window = ctx;
  if (checker) vm.runInContext(checkpoint, ctx);
  vm.runInContext(source, ctx); return ctx.VGSave;
}
const bytes = d => JSON.stringify([...d.map].filter(([k]) => k.startsWith('genesis-')).sort());
const all = d => JSON.stringify([...d.map].sort());
const MAP = { v: 2, seed: 53, intro: true, realms: { la: { solved: ['q01'], tools: ['ruler'], xp: 17 }, astro: { solved: ['q02'], tools: [], xp: 11 } }, seeds: { la: 61 },
  meta: { v: 1, dust: 8, earned: 8, owned: { test: 1 }, equipped: 'test', paid: { la: { solved: ['q01'], clean: [], chapters: [] } }, daily: { day: 9876, streak: 2, best: 2, paid: [], seen: { 'la:q01': 9876 } }, resume: { realm: 'la', mission: 'q03' } } };
const note = JSON.stringify({ title: 'Rescue', text: 'Free 300 W for the radio.' });
const TRIP = { [A]: seal(record(5), 4), [B]: seal(record(9), 5), [NOTE]: note };
const HERE = { [A]: seal(record(30), 12), [B]: seal(record(31), 13), [NOTE]: JSON.stringify({ title: 'Old', text: 'Here before' }) };
const file = (more, from) => { const out = plain(page(disk({ [V2]: JSON.stringify(MAP), ...(from || TRIP) })).exportBackup()); assert.equal(out.skipped, null); return Object.assign(out.data, more); };
const sub = (f, change) => { const g = plain(f); change(g.genesis); return g; };
const partial = (r, code, words) => { assert.equal(r.ok, true); assert.equal(r.partial, true); assert.deepEqual(plain(r.restored), ['map']); assert.equal(r.skipped.length, 1); assert.equal(r.skipped[0].part, 'expedition');
  assert.equal(r.skipped[0].code, code); assert.match(r.message, /^Map progress restored\. Expedition progress was not restored: /); assert.match(r.message, words); };

test('no expedition: the file is byte for byte what 5.1 writes, and the answer to restoring it is the 5.1 answer', () => {
  const d = disk({ [V2]: JSON.stringify(MAP), [NOTE]: note }), s = page(d), out = s.exportBackup();
  assert.equal(JSON.stringify(out.data, null, 2), JSON.stringify(s.exportAll(), null, 2)); assert.equal(out.skipped, null);
  assert.deepEqual(plain(page(disk()).importAny(plain(out.data))), { ok: true, error: null, kind: 2 });
});
test('round trip on a blank device: both restored, expedition text for text, seeds, collection and records kept', () => {
  const f = file(); assert.deepEqual(plain(f.genesis.keys), TRIP); assert.equal(f.genesis.v, 1);
  const d = disk(), s = page(d), r = s.importAny(JSON.parse(JSON.stringify(f, null, 2)));
  assert.deepEqual(plain(r), { ok: true, error: null, kind: 2, partial: false, restored: ['map', 'expedition'], skipped: [], message: 'Map and expedition progress restored.' });
  assert.equal(bytes(d), bytes(disk(TRIP))); assert.equal(s.seed(), 53); assert.equal(s.seed('la'), 61); assert.equal(s.totalXp(), 28);
  const m = plain(s.meta()); for (const k of ['dust', 'owned', 'equipped', 'paid', 'daily', 'resume']) assert.deepEqual(m[k], MAP.meta[k], k);
  assert.equal(JSON.parse(d.map.get(V2)).genesis, undefined, 'the 5.1 key keeps its format');
  assert.deepEqual(plain(s.exportBackup().data), plain(f), 'and it can be backed up again');
});
test('a real played session travels: same mission step, and "Open a file" on the expedition page reads the same file', () => {
  const begin = storage => Session.create({ core, storage, expedition, missionSeed: 847291, onEvent() {} });
  const d = disk({ [V2]: JSON.stringify(MAP) }), a = begin(d); a.start(); assert.equal(a.missionAct({ op: 'breaker.on' }).ok, true); assert.equal(a.save('pause').ok, true); const step = a.objective().step; a.destroy();
  assert.equal(step, 'rescue-power'); const f = plain(page(d).exportBackup().data), e = disk(); assert.equal(page(e).importAny(f).partial, false);
  const b = begin(e); assert.equal(b.start().resumed, true); assert.equal(b.objective().step, step); b.destroy();
  const c = begin(disk()); c.start(); assert.equal(c.import(Node.sectionOf(f)).ok, true); c.destroy();
  /* A section that is only the expedition's own export (no keys) is accepted too. */
  const g = disk(HERE), only = plain(f); delete only.genesis.keys; assert.equal(page(g).importAny(only).partial, false); assert.equal(g.map.has(B), false); const h = begin(g); h.start(); assert.equal(h.objective().step, step); h.destroy();
});
test('an existing expedition is replaced whole, even when it was saved more often than the one in the file', () => {
  const one = file({}, { [A]: seal(record(5), 1) }), d = disk(HERE); assert.equal(page(d).importAny(one).partial, false); assert.equal(bytes(d), bytes(disk({ [A]: seal(record(5), 1) })));
});
test('old files (2.x and 1.x) leave an existing expedition byte for byte alone', () => {
  for (const old of [MAP, { solved: ['q01'], tools: ['grid'], seed: 373 }]) { const d = disk(HERE), before = bytes(d); assert.equal(page(d).importAny(plain(old)).ok, true); assert.equal(bytes(d), before); assert.ok(!d.writes.some(k => /genesis/.test(k))); }
});
test('5.1 and 1.x fixtures: same stored bytes with and without the new script, and the 1.x entry is kept', () => {
  let n = 0;
  for (const dir of ['genesis-51', 'genesis-51-audit']) for (const f of fs.readdirSync(path.join(__dirname, 'fixtures', dir)).filter(f => f.endsWith('.json'))) {
    const storage = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', dir, f), 'utf8')).storage; if (!storage) continue; n++;
    const a = disk(storage), b = disk(storage); page(a).load(); page(b, { checker: false }).load(); page(a).exportBackup(); assert.equal(all(a), all(b), f);
    assert.equal(a.getItem(V1), storage[V1] === undefined ? null : storage[V1], f);
  }
  assert.ok(n >= 8, n + ' fixtures');
});
test('an unusable section: map restored, plain words, nothing of the expedition written', () => {
  const f = file(), wrong = [
    ['damaged', /incomplete or damaged/, sub(f, g => { g.keys[B] = g.keys[B].slice(0, 60); })], ['damaged', /damaged/, sub(f, g => { g.sum = '0'; })],
    ['damaged', /damaged/, sub(f, g => { g.keys[V2] = '{}'; })], ['damaged', /damaged/, sub(f, g => { g.keys[NOTE] = 'x'; })], ['damaged', /damaged/, sub(f, g => { g.keys = {}; })],
    ['damaged', /damaged/, sub(f, g => { g.keys[A] = 7; })], ['damaged', /damaged/, sub(f, g => { g.keys[A] = 'x'.repeat(Node.MAX_CHARS + 1); })],
    ['damaged', /damaged/, sub(f, g => { delete g.keys[B]; })], ['damaged', /damaged/, { ...f, genesis: null }], ['damaged', /damaged/, { ...f, genesis: [] }], ['damaged', /damaged/, { ...f, genesis: 'text' }],
    ['world-mismatch', /different version of the planet/, { ...f, genesis: Node.wrap(record(1, { seed: 1 })) }],
    ['newer-version', /this file\u2019s expedition data is from a newer version\./, sub(f, g => { g.v = 99; })],
    ['newer-version', /newer version/, sub(f, g => { g.keys[B] = seal(record(9, { v: 2 }), 5); })]
  ];
  for (const [code, words, bad] of wrong) for (const start of [{}, HERE]) {
    const d = disk(start), before = bytes(d), s = page(d); partial(s.importAny(plain(bad)), code, words);
    assert.equal(bytes(d), before); assert.ok(!d.writes.some(k => /genesis/.test(k))); assert.equal(s.seed('la'), 61);
  }
});
test('an expedition saved by a newer build is exported as it is, and refused here as newer', () => {
  const raw = seal(record(9, { v: 2 }), 5), f = file({}, { [A]: raw }); assert.equal(f.genesis.v, 2); assert.equal(f.genesis.keys[A], raw); partial(page(disk()).importAny(f), 'newer-version', /newer/);
});
test('a device whose own expedition is newer, or of another planet, keeps it', () => {
  for (const [code, r] of [['stored-newer', record(1, { v: 2 })], ['stored-other-world', record(1, { seed: 2 })]]) { const d = disk({ [A]: seal(r, 3) }), before = bytes(d); partial(page(d).importAny(file()), code, /left alone/); assert.equal(bytes(d), before); }
});
test('a malformed map changes neither store', () => {
  const d = disk({ [V2]: JSON.stringify({ ...MAP, seed: 9 }), ...HERE }), before = all(d);
  for (const bad of [{ ...file(), realms: { la: { tools: [] } } }, { ...file(), realms: [] }, { ...file(), v: 3 }, { genesis: file().genesis }]) { assert.equal(page(d).importAny(bad).ok, false); assert.equal(all(d), before); }
});
test('the map cannot be stored: neither changes', () => {
  const d = disk({ [V2]: JSON.stringify({ ...MAP, seed: 9 }), ...HERE }), before = all(d); d.deny = k => k === V2;
  assert.equal(page(d).importAny(file()).ok, false); assert.equal(all(d), before);
});
test('storage full or torn at any expedition write: the previous bytes come back and it is reported', () => {
  for (const start of [HERE, { [B]: HERE[B] }, {}]) for (const key of [A, B, NOTE]) for (const how of ['deny', 'tear']) {
    const d = disk(start), before = bytes(d); let once = true; d[how] = k => k === key && once && !(once = false);
    partial(page(d).importAny(file()), 'not-stored', /could not store it/); assert.equal(bytes(d), before, how + ' ' + key);
  }
  /* A real limit: the incoming expedition is larger than the room there is. */
  const big = file({}, { [A]: seal(record(5), 4), [B]: seal(record(9, { extra: 'x'.repeat(20000) }), 5) }), d = disk(HERE), before = bytes(d);
  d.limit = [...d.map].reduce((n, [k, v]) => n + k.length + v.length, 0) + 5000; partial(page(d).importAny(big), 'not-stored', /could not store/); assert.equal(bytes(d), before);
});
test('storage that stops for good during the undo is reported as such, not as unchanged', () => {
  const d = disk(HERE); d.after = k => { if (k === A) d.deny = () => true; }; partial(page(d).importAny(file()), 'not-undone', /part way/);
});
test('an expedition tab that saves during the restore keeps its save, and the restore says so', () => {
  const theirs = seal(record(40), 14), d = disk(HERE); let once = true; d.after = k => { if (k === B && once) { once = false; d.map.set(A, theirs); } };
  partial(page(d).importAny(file()), 'changed-elsewhere', /another tab/); assert.equal(d.map.get(A), theirs); assert.equal(d.map.get(B), HERE[B]);
});
test('an expedition tab left open during the restore cannot write over it afterwards, with or without the storage event', () => {
  const d = disk(HERE), tab = Node.create({ storage: d, world: Session.WORLD }); assert.equal(tab.load().ok, true); assert.equal(page(d).importAny(file()).partial, false);
  const after = bytes(d); assert.equal(tab.save(record(50)).code, 'conflict'); assert.equal(bytes(d), after);
});
test('damaged slots: a good one still travels; nothing readable is said on export; damaged text here is copied before a restore', () => {
  const f = file({}, { [A]: '{cut', [B]: seal(record(9), 5) }); assert.deepEqual(Object.keys(f.genesis.keys), [B]);
  const out = page(disk({ [A]: '{cut' })).exportBackup(); assert.equal(out.data.genesis, undefined); assert.match(out.skipped.reason, /could not be read/);
  const d = disk({ [A]: '{cut' }); assert.equal(page(d).importAny(f).partial, false); assert.ok([...d.map].some(([k, v]) => k.startsWith(Node.KEY + ':kept-unreadable-') && v === '{cut'));
});
test('a page without the checker (a realm page) restores the map and says the expedition was not', () => {
  const d = disk(HERE), before = bytes(d); partial(page(d, { checker: false }).importAny(file()), 'no-checker', /Reload the map/); assert.equal(bytes(d), before);
  assert.match(page(d, { checker: false }).exportBackup().skipped.reason, /did not load/);
});
test('wiring: the world is the expedition\u2019s own, the map loads the checker, the dialog shows the message', () => {
  for (const k of ['planetId', 'seed', 'generatorVersion']) assert.ok(source.includes(k + ': ' + (k === 'seed' ? Session.WORLD[k] : "'" + Session.WORLD[k] + "'")), k);
  const html = read('index.html'); assert.ok(html.indexOf('"genesis/host/checkpoint.js"') > 0 && html.indexOf('"genesis/host/checkpoint.js"') < html.indexOf('"save-store.js"'));
  assert.match(shell, /Save\.exportBackup\(\)/); assert.match(shell, /backupMsg\(res\.message\|\|'Save restored\.',!!res\.partial\)/); assert.match(shell, /out\.skipped\.reason/);
});
console.log('PASS: ' + count + ' genesis backup tests.');
