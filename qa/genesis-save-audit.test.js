/* A5 audit: legacy 5.1 saves and expedition save conflicts. Synthetic data only.
   Usage: node qa/genesis-save-audit.test.js [--strict]   (--strict fails when a known defect still reproduces) */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), host = path.join(root, 'game/genesis/host');
const Checkpoint = require(host + '/checkpoint.js'), Session = require(host + '/session.js'), core = require(root + '/game/genesis/core/index.js');
const audit = require('./fixtures/genesis-51-audit/make.js');
const { record, V1, V2 } = audit, [A, B] = Checkpoint.SLOTS, strict = process.argv.includes('--strict');
const WORLD = { planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01' }, plain = o => JSON.parse(JSON.stringify(o));
let passed = 0, failed = 0;
const test = (name, fn) => { try { const seen = fn(); passed++; console.log('ok   ' + name + (seen ? '\n     observed: ' + seen : '')); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message.split('\n').join('\n     ')); } };

function disk(map = new Map(), limit = Infinity) {
  const s = { map, limit, writes: [], before: null,
    getItem: k => map.has(k) ? map.get(k) : null, removeItem: k => { s.writes.push(k); map.delete(k); },
    setItem(k, v) {
      v = String(v); if (s.before) { const f = s.before; s.before = null; f(k, v); }
      let used = 0; for (const [a, b] of map) if (a !== k) used += a.length + b.length;
      if (used + k.length + v.length > s.limit) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      s.writes.push(k); map.set(k, v);
    } };
  return s;
}
function target() { const on = {}; return { addEventListener: (n, f) => (on[n] = on[n] || []).push(f), removeEventListener: (n, f) => { on[n] = (on[n] || []).filter(x => x !== f); }, fire: (n, e) => (on[n] || []).slice().forEach(f => f(e)) }; }
const store = (storage, more) => Checkpoint.create({ storage, world: WORLD, ...more });
const begin = (storage, more) => Session.create({ core, storage, ...more });
const run = (s, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) s.tick(1 / 60); };
const saveStore = fs.readFileSync(path.join(root, 'game/save-store.js'), 'utf8');
/* The real 5.1 store on a copy of the storage. */
function asGame(map) {
  const d = disk(new Map(map)), window = { localStorage: d, VG_SEED: 77 }; vm.runInNewContext(saveStore, { window, Math, JSON });
  const g = window.VGSave; return { store: g, disk: d, read: plain({ all: g.load(), xp: g.totalXp(), meta: g.meta(), solved: g.totalSolved(), after: [...d.map].filter(([k]) => !k.startsWith(Checkpoint.KEY)) }) };
}
const legacy = map => JSON.stringify([...map].filter(([k]) => !k.startsWith(Checkpoint.KEY)).sort());
const toMap = storage => new Map(Object.entries(storage));

/* ---- every fixture: boot, play, reopen ---- */
const profiles = [];
for (const dir of ['genesis-51', 'genesis-51-audit']) for (const f of fs.readdirSync(path.join(__dirname, 'fixtures', dir)).filter(f => f.endsWith('.json')).sort()) {
  const p = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', dir, f), 'utf8')); profiles.push({ name: dir + '/' + f.slice(0, -5), ...p });
}
profiles.push({ name: 'long-strings', synthetic: true, ...audit.longStrings() });
for (const p of profiles) test('boot keeps v1 and v2 byte-identical and read the same: ' + p.name, () => {
  assert.equal(p.synthetic, true);
  const map = toMap(p.storage), before = legacy(map), read = asGame(map).read, d = disk(map);
  const c = store(d); c.load(); assert.equal(d.writes.length, 0, 'loading writes nothing'); c.destroy();
  let s = begin(d); assert.equal(s.start().ok, true); s.save('pagehide'); assert.equal(d.writes.length, 0, 'only looking writes nothing');
  s.pin('Audit'); s.act('pause'); s.destroy(); s = begin(d); assert.equal(s.start().resumed, true); s.destroy();
  assert.equal(legacy(d.map), before); assert.ok(d.writes.length && d.writes.every(k => k.startsWith(Checkpoint.KEY + ':')), 'only genesis keys written');
  assert.deepEqual(asGame(d.map).read, read);
});

/* ---- conflict and failure cases: [name, expected, severity if it fails, fn -> observed; throws when wrong] ---- */
const CASES = [
  ['two sessions alternating checkpoints', 'second writer stopped and told; nothing overwritten until it chooses', 'high', () => {
    const d = disk(), w = target(), one = begin(d, { tab: 'one' }); one.start(); one.go('surface');
    const two = begin(d, { tab: 'two', window: w }); two.start(); two.pin('two-1'); const theirs = d.map.get(A) + d.map.get(B);
    one.pin('one-1'); assert.equal(one.store.conflicted(), true); assert.equal(one.scenes.paused(), true); assert.equal(one.resume(), false); assert.equal(d.map.get(A) + d.map.get(B), theirs, 'the stopped tab wrote nothing');
    assert.equal(one.takeOver().ok, true); assert.equal(one.resume(), true); w.fire('storage', { key: B }); assert.equal(two.scenes.paused(), true);
    const mine = d.map.get(A) + d.map.get(B); two.pin('two-2'); two.save('pagehide'); assert.equal(d.map.get(A) + d.map.get(B), mine);
    return 'stale tab paused and refused both times; takeOver is explicit';
  }],
  ['storage event arrives while this tab is writing', 'the other tab is noticed, at the latest on the next save', 'high', () => {
    const d = disk(), w = target(), one = store(d, { tab: 'one', window: w }); one.load(); one.save(record(1)); const two = store(d, { tab: 'two' }); two.load();
    d.before = () => { two.save(record(20)); two.save(record(21)); w.fire('storage', { key: B }); };
    const r = one.save(record(2)), next = one.save(record(3)); assert.equal(next.code, 'conflict'); assert.ok(store(d).load().record.t >= 20);
    return 'first save ' + (r.ok ? 'ok' : r.code) + ', next conflict; other tab’s newest kept';
  }],
  ['quota error on slot A, then on slot B', 'quota reported each time; the newest good checkpoint survives', 'high', () => {
    for (const first of [1, 2]) {
      const d = disk(), s = store(d); s.load(); for (let t = 1; t <= first; t++) s.save(record(t));
      for (let k = 0; k < 2; k++) { d.limit = 10; const before = [...d.map].join(); assert.equal(s.save(record(90)).code, 'quota'); assert.equal([...d.map].join(), before); assert.equal(store(d).load().record.t, first); d.limit = Infinity; assert.equal(s.save(record(first)).ok, true); }
    }
    return 'quota both slots, previous kept, recovers when room returns';
  }],
  ['another planet seed or generator version', 'refused and locked; bytes unchanged, main save unchanged', 'high', () => {
    for (const change of [{ seed: 1 }, { generatorVersion: 'pelara-r02' }, { planetId: 'other' }]) {
      const map = new Map([[V2, '{"v":2,"seed":1,"realms":{}}'], [A, Checkpoint._seal(record(5), 1, 'x')], [B, Checkpoint._seal(record(6, change), 2, 'x')]]), d = disk(map), before = [...map].join(), s = begin(d);
      assert.equal(s.start().code, 'world-mismatch'); s.save('pagehide'); assert.equal(s.tick(0.1), null); assert.equal([...d.map].join(), before);
    }
    return 'world-mismatch, nothing written';
  }],
  ['corrupted slot with a valid older slot', 'older slot opens (recovered), damaged bytes kept before reuse', 'medium', () => {
    const d = disk(toMap(audit.PROFILES['slot-damaged-older-valid'].storage)), bad = d.map.get(B), s = store(d), r = s.load();
    assert.equal(r.record.t, 50); assert.equal(r.recovered, true); assert.equal(s.save(record(51)).ok, true); assert.ok([...d.map].some(([k, v]) => k.includes(':kept-unreadable-') && v === bad));
    return 'recovered t=50; copy kept';
  }],
  ['clock goes backwards', 'order follows the sequence number, not time', 'medium', () => {
    const d = disk(), s = store(d), now = Date.now; s.load(); s.save(record(100));
    try { Date.now = () => 0; assert.equal(s.save(record(5)).ok, true); assert.equal(store(d).load().record.t, 5); } finally { Date.now = now; }
    const map = toMap(audit.PROFILES['finds-legacy-clock-back'].storage); assert.ok(asGame(map).read.meta.played.includes(20900));
    return 'later write wins with smaller t; 5.1 keeps the future played day';
  }],
  ['import into a profile with a newer expedition', 'file replaces it (UI confirms); previous stays in the other slot until next save', 'low', () => {
    const e = disk(), src = store(e); src.load(); src.save(record(1)); const file = plain(src.export());
    const d = disk(), s = store(d); s.load(); s.save(record(100)); s.save(record(101)); assert.equal(s.import(file).ok, true); assert.equal(store(d).load().record.t, 1);
    assert.ok([...d.map.values()].some(v => v.includes('\\"t\\":101'))); s.save(record(2)); assert.ok(![...d.map.values()].some(v => v.includes('\\"t\\":101')));
    return 'replaced; newer one gone after one more save, no aside copy';
  }],
  ['import over a newer-format expedition', 'refused', 'high', () => {
    const d = disk(new Map([[A, Checkpoint._seal(record(5, { v: 2 }), 9, 'x')]])), before = d.map.get(A), s = store(d);
    assert.equal(s.import(Checkpoint.wrap(record(1))).code, 'newer-version'); assert.equal(d.map.get(A), before); return 'newer-version, unchanged';
  }],
  ['5.1 backups imported into a profile with an expedition', 'expedition slots unchanged (v2 and v1 backup, resetAll)', 'high', () => {
    const map = toMap(audit.PROFILES['52-expedition-alongside'].storage), slots = map.get(A), g = asGame(map);
    assert.equal(g.store.importAny({ v: 2, seed: 3, intro: true, realms: {} }).ok, true); assert.equal(g.store.importAny({ solved: ['q01'], tools: [] }).ok, true); g.store.resetAll();
    assert.equal(g.disk.map.get(A), slots); assert.ok(!g.disk.writes.some(k => k.startsWith(Checkpoint.KEY)));
    const c = store(disk(g.disk.map)); assert.equal(c.import({ v: 2, seed: 3, realms: {} }).code, 'not-an-expedition'); assert.equal(g.disk.map.get(A), slots);
    return 'slots untouched';
  }],
  ['5.1 rewrites a save that a 5.2 extended', 'expedition key kept; unknown meta field kept; top-level extra dropped (documented)', 'low', () => {
    const g = asGame(toMap(audit.PROFILES['52-expedition-alongside'].storage)); g.store.putRealm('la', { solved: [], tools: [] });
    const out = JSON.parse(g.disk.map.get(V2)); assert.deepEqual(out.meta.expeditionLater, { keep: true }); assert.equal(out.genesis, undefined); assert.ok(g.disk.map.has(A)); return 'as expected';
  }],
  ['backup with the expedition attached, restored by 5.1', 'all old progress, section ignored', 'high', () => {
    const map = toMap(audit.PROFILES['all-fields'].storage), old = asGame(map).store, backup = plain(old.exportAll()), both = Checkpoint.attachToBackup(backup, Checkpoint.wrap(record(1)));
    const a = asGame(new Map()).store, b = asGame(new Map()).store; assert.equal(a.importAny(backup).ok, true); assert.equal(b.importAny(both).ok, true); assert.deepEqual(plain(b.exportAll()), plain(a.exportAll())); return 'identical';
  }],
  ['200 pins', 'fits under the slot cap', 'medium', () => {
    const d = disk(), s = begin(d); s.start(); for (let i = 0; i < 200; i++) assert.ok(s.pin()); assert.equal(s.save('x').ok !== false, true); assert.equal(s.store.load().record.markers.length, 200); return 'largest slot ' + Math.max(d.map.get(A).length, d.map.get(B).length) + ' of ' + Checkpoint.MAX_CHARS;
  }]
];
console.log('\n# conflict cases');
for (const [name, expected, severity, fn] of CASES) test(name + ' | expected: ' + expected, () => { try { return fn(); } catch (e) { e.message = '[severity ' + severity + '] ' + e.message; throw e; } });

/* ---- which documented fields the fixtures exercise (non-empty, well-typed) ---- */
const full = x => Array.isArray(x) ? x.length > 0 : x && typeof x === 'object' ? Object.keys(x).length > 0 : x !== undefined && x !== null;
const parsed = storage => { try { const o = JSON.parse(storage[V2]); return o && o.realms && typeof o.realms === 'object' ? o : null; } catch (e) { return null; } };
const slices = o => Object.values(o.realms).filter(s => s && typeof s === 'object');
const top = k => o => k in o, sl = k => o => slices(o).some(s => full(s[k]) && (k !== 'skips' && k !== 'assisted' || typeof s[k] === 'object')), m = fn => o => !!o.meta && !!fn(o.meta);
const FIELDS = { v: top('v'), 'seed > 0': o => o.seed > 0, 'seed 0': o => o.seed === 0, 'seeds override (non-zero)': o => Object.values(o.seeds || {}).some(x => x > 0), intro: top('intro'), realms: o => full(o.realms), meta: top('meta') };
for (const k of 'solved xp points tools clean revealed landmarks contracts reviews errors rolls assisted skips'.split(' ')) FIELDS['slice.' + k] = sl(k);
for (const k of 'dust earned owned equipped ach pulls sinceRare sinceLegend paid drills looks resume tryFirst sectorScenes'.split(' ')) FIELDS['meta.' + k] = m(x => full(x[k]));
for (const k of 'day streak best paid seen rests'.split(' ')) FIELDS['meta.daily.' + k] = m(x => x.daily && full(x.daily[k]));
Object.assign(FIELDS, { 'meta.played': m(x => Array.isArray(x.played) && full(x.played)), 'meta.run': m(x => x.run && x.run.runs > 0), 'meta.finds.got/last': m(x => x.finds && Array.isArray(x.finds.got)),
  'meta.finds.n': m(x => x.finds && Number.isInteger(x.finds.n)), 'finds without n': m(x => x.finds && Array.isArray(x.finds.got) && !('n' in x.finds)), 'unknown pack slice': o => Object.keys(o.realms).some(k => /^zeta/.test(k)), 'damaged optional record': m(x => x.daily && typeof x.daily !== 'object' || Array.isArray(x.daily) || x.played === 'yes') });
console.log('\n# coverage (7 = genesis-51 fixtures, +audit = with genesis-51-audit)');
const has = (list, fn) => list.some(p => { const o = parsed(p.storage); return o && fn(o); });
for (const [name, fn] of Object.entries(FIELDS)) {
  const old = has(profiles.filter(p => p.name.startsWith('genesis-51/')), fn), all = has(profiles, fn);
  console.log((old ? '7:yes   ' : '7:NO    ') + (all ? '+audit:yes  ' : '+audit:NO   ') + name);
  if (!all) test('coverage ' + name, () => { throw new Error('no fixture exercises it'); });
}

/* ---- known defects and gaps: each check returns true while the problem still reproduces ---- */
const DEFECTS = [
  ['K1 medium: the game’s full backup and restore leave the expedition out', () => {
    // Exercise the browser store, which now owns this operation.
    const make = d => {
      const window = {localStorage:d, VG_SEED:77, GenesisHost:{Checkpoint}};
      vm.runInNewContext(saveStore,{window,Math,JSON}); return window.VGSave;
    };
    const source=disk(),dest=disk(),log=store(source);log.load();log.save(record(3));
    const copy=make(source).exportBackup().data;
    return !copy.genesis || !make(dest).importAny(plain(copy)).ok ||
      !Checkpoint.SLOTS.some(k=>dest.getItem(k) && dest.getItem(k)===source.getItem(k)) ||
      !/Save\.exportBackup\(\)/.test(fs.readFileSync(path.join(root,'game/shell/shell.js'),'utf8'));
  }],
  ['K2 low: two tabs writing in the same instant get the same seq; the loser is not told, by event or on its next save', () => {
    const d = disk(), w = target(), one = store(d, { tab: 'one' }); one.load(); one.save(record(1)); const two = store(d, { tab: 'two', window: w }); two.load();
    let theirs; d.before = () => { theirs = two.save(record(20)); }; const mine = one.save(record(2)); w.fire('storage', { key: B });
    return mine.ok && theirs.ok && !two.conflicted() && two.save(record(21)).ok === true;
  }],
  ['K3 low: a tab that missed the storage event overwrites an expedition restarted elsewhere once its seq matches', () => {
    const d = disk(), one = store(d, { tab: 'one' }); one.load(); one.save(record(1)); one.save(record(2));
    const two = store(d, { tab: 'two' }); two.load(); two.setAside(); two.save(record(10)); two.save(record(11));
    return one.save(record(3)).ok === true;
  }],
  ['K4 low: with only damaged slots the message says a copy is kept, but none is made and Export is not offered', () => {
    const d = disk(new Map([[A, '{cut']])), r = begin(d).start();
    return r.code === 'damaged' && /copy is kept/.test(r.reason) && !r.record && ![...d.map.keys()].some(k => k.includes(':kept-'));
  }]
];
console.log('\n# KNOWN-DEFECT');
let open = 0;
for (const [text, check] of DEFECTS) { let still; try { still = check(); } catch (e) { still = true; text && console.log('     check threw: ' + e.message); } if (still) open++; console.log((still ? 'KNOWN-DEFECT ' : 'fixed        ') + text); }
console.log('\n' + (failed ? 'FAIL: ' : 'PASS: ') + passed + ' passed, ' + failed + ' failed, ' + open + ' known defects' + (strict ? ' (strict)' : ''));
if (failed || (strict && open)) process.exitCode = 1;
