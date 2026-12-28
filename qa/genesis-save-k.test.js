/* M6: save and recovery defects K1-K4 on the current files, today's session cases, and the proposed replacements
   (host/backup.js, host/tabs.js, small text patches applied in memory only). Synthetic data, Node, no browser.
   Usage: node qa/genesis-save-k.test.js [--strict]   (--strict fails when a known defect still reproduces) */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), host = path.join(root, 'game/genesis/host');
const Checkpoint = require(host + '/checkpoint.js'), Session = require(host + '/session.js'), Backup = require(host + '/backup.js'), Tabs = require(host + '/tabs.js');
const core = require(root + '/game/genesis/core/index.js'), expedition = require(root + '/game/genesis/expedition/index.js'), Machine = expedition.Machine;
const audit = require('./fixtures/genesis-51-audit/make.js'), { record, V2 } = audit;
const [A, B] = Checkpoint.SLOTS, strict = process.argv.includes('--strict');
const WORLD = { planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01' }, plain = o => JSON.parse(JSON.stringify(o));
let passed = 0, failed = 0;
const test = (name, fn) => { try { const seen = fn(); passed++; console.log('ok   ' + name + (seen ? '\n     observed: ' + seen : '')); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + String(e.stack || e.message).split('\n').slice(0, 6).join('\n     ')); } };

/* ---- the 5.1 save: present in every disk, and checked on every write and at the end ---- */
const OLD = audit.PROFILES['all-fields'].storage;
const OLD_ALL = Object.assign({ 'vector-guild-save-v1': '{"solved":["q01"],"tools":[],"seed":7}' }, OLD);
const isOld = k => !k.startsWith(Checkpoint.KEY);
const oldBytes = map => JSON.stringify([...map].filter(([k]) => isOld(k)).sort());
const OLD_BYTES = oldBytes(new Map(Object.entries(OLD_ALL)));
assert.ok(OLD_ALL[V2], 'the fixture has a 5.1 save');
let guarded = [];
function disk(entries, { guard = true } = {}) {
  const map = new Map(Object.entries(Object.assign({}, guard ? OLD_ALL : {}, entries)));
  const s = { map, limit: Infinity, puts: [], before: null, tear: null, deny: null,
    get length() { return map.size; }, key: i => [...map.keys()][i] ?? null,
    getItem: k => map.has(k) ? map.get(k) : null,
    removeItem(k) { if (guard) assert.ok(!isOld(k), '5.1 key removed: ' + k); map.delete(k); },
    setItem(k, v) {
      v = String(v); if (guard) assert.ok(!isOld(k), '5.1 key written: ' + k);
      if (s.before) { const f = s.before; s.before = null; f(k, v); }
      if (s.tear) { s.tear = null; map.set(k, v.slice(0, v.length >> 1)); throw new Error('power lost'); }
      if (s.deny && s.deny(k)) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      let used = 0; for (const [a, b] of map) if (a !== k) used += a.length + b.length;
      if (used + k.length + v.length > s.limit) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      s.puts.push(k); map.set(k, v);
    } };
  if (guard) guarded.push(s);
  return s;
}
const slots = d => JSON.stringify([d.map.get(A), d.map.get(B)]);
function target() { const on = {}; return { addEventListener: (n, f) => (on[n] = on[n] || []).push(f), removeEventListener: (n, f) => { on[n] = (on[n] || []).filter(x => x !== f); }, fire: (n, e) => (on[n] || []).slice().forEach(f => f(e)) }; }
const cp = (storage, more, C = Checkpoint) => C.create({ storage, world: WORLD, ...more });
function begin(storage, more) { const events = [], s = Session.create({ core, storage, expedition, missionSeed: 847291, onEvent: (n, x) => events.push([n, x]), ...more }); s.events = events; return s; }
const named = (s, name) => s.events.filter(([n]) => n === name).map(([, x]) => x);
const storedRecord = d => cp(d).load().record;
const mustAct = (s, a) => { const r = s.missionAct(a); assert.equal(r.ok, true, a.op + ': ' + r.reason); return r; };

/* The real 5.1 store on the same storage object. */
const saveStore = fs.readFileSync(path.join(root, 'game/save-store.js'), 'utf8');
function store51(d) { const window = { localStorage: d, VG_SEED: 77 }; vm.runInNewContext(saveStore, { window, Math, JSON }); return window.VGSave; }

/* A source file with exact replacements, loaded in memory. Nothing on disk changes. */
function patched(file, pairs) {
  let src = fs.readFileSync(path.join(host, file), 'utf8');
  /* Since the lead applied these patches to the file itself, an anchor may be gone: then the source must already carry the fix. */
  const applied = /mark = text; conflict = false;/.test(src) && /has not been changed\./.test(src);
  for (const [from, to] of pairs) { if (applied && src.split(from).length === 1) continue; assert.equal(src.split(from).length, 2, 'patch anchor not found once: ' + from); src = src.replace(from, () => to); }
  const module = { exports: {} }; new Function('module', 'require', src)(module, require); return module.exports;
}
/* The K2/K3 and K4 patches, as written in docs/genesis/audits/M6-save-k.md. */
const PATCH_STAMP = [
  ["known = 0, conflict = false, off = null;", "known = 0, mark = '', conflict = false, off = null;"],
  ["known = s.seq; conflict = false;\n    var lock", "known = s.seq; mark = s.top ? s.top.raw : ''; conflict = false;\n    var lock"],
  ["if (!force && (conflict || s.seq !== known)) {", "if (!force && (conflict || (s.top ? s.top.raw : '') !== mark)) {"],
  ["known = seq; conflict = false;\n    return", "known = seq; mark = text; conflict = false;\n    return"],
  ["if (!s || s.seq === known) return;", "if (!s || (s.top ? s.top.raw : '') === mark) return;"],
  ["known = 0; conflict = false; return { ok: true };", "known = 0; mark = ''; conflict = false; return { ok: true };"]];
const K4_TEXT = 'The saved expedition could not be read. The unreadable data is still on this device and has not been changed.';
const PATCH_K4 = [["'The saved expedition could not be read. A copy is kept on this device.'", "'" + K4_TEXT + "'"]];

/* The K2 and K3 schedules of the A5 audit, for a given Checkpoint module. */
function k2(C) {
  const d = disk(), w = target(), one = cp(d, { tab: 'one' }, C); one.load(); one.save(record(1)); const two = cp(d, { tab: 'two', window: w }, C); two.load();
  let theirs; d.before = () => { theirs = two.save(record(20)); }; const mine = one.save(record(2)); w.fire('storage', { key: B });
  const told = two.conflicted(), next = two.save(record(21));
  return { mine: mine.ok, theirs: theirs.ok, told, next: next.ok };
}
function k3(C) {
  const d = disk(), one = cp(d, { tab: 'one' }, C); one.load(); one.save(record(1)); one.save(record(2));
  const two = cp(d, { tab: 'two' }, C); two.load(); two.setAside(); two.save(record(10)); two.save(record(11));
  return one.save(record(3));
}

/* A map-screen backup and restore as they would be with backup.js (the lines in the audit note). */
function mapExport(d) { const got = Backup.gather(d); return { file: JSON.stringify(Checkpoint.attachToBackup(plain(store51(d).exportAll()), got.section)), got }; }
function mapImport(d, file, opts) {
  const obj = JSON.parse(file), dry = Backup.restore(d, obj, { ...opts, dryRun: true });
  if (!dry.ok) return { ok: false, expedition: dry };
  return { ok: true, old: null, expedition: Backup.restore(d, obj, opts) };
}
const check = r => { try { core.restore(core.createWorld(Session.WORLD), r.core); } catch (e) { if (r.core) return 'core'; } if (r.mission && Object.keys(r.mission).length) { const m = Machine.restore(r.mission); if (!m.ok) return m.reason; } return null; };

/* A played expedition with a mission in it. */
function played(d, more) { const s = begin(d, more); assert.equal(s.start().ok, true); mustAct(s, { op: 'breaker.on' }); mustAct(s, { op: 'stripe.choose', stripe: 'teal' }); s.pin('Home'); s.save('pause'); return s; }

console.log('# today: a mission-bearing checkpoint');
test('two tabs: a stale tab is stopped, the stored mission is not forked, and takeover replaces it whole', () => {
  const d = disk(), w1 = target(), w2 = target(), one = played(d, { window: w1, tab: 'one' }), two = begin(d, { window: w2, tab: 'two' });
  assert.equal(two.start().resumed, true); assert.equal(two.mission().flags.stripe, 'teal');
  mustAct(one, { op: 'power.apply', on: ['radio', 'droneBay'] }); const theirs = slots(d);
  /* No storage event delivered to tab two: it acts on its stale mission. */
  const r = two.missionAct({ op: 'stripe.choose', stripe: 'rose' });
  assert.equal(r.ok, true, 'the action still reports ok'); assert.equal(slots(d), theirs, 'nothing written'); assert.equal(two.scenes.paused(), true); assert.equal(named(two, 'conflict').length, 1);
  assert.equal(two.mission().flags.stripe, 'rose'); assert.equal(storedRecord(d).mission.flags.stripe, 'teal', 'memory is ahead of disk');
  two.save('pagehide'); assert.equal(slots(d), theirs, 'closing the stale tab writes nothing');
  assert.equal(two.takeOver().ok, true); const after = storedRecord(d).mission;
  assert.deepEqual(after, plain(two.mission())); assert.deepEqual(after.power.on, [], 'no merge: tab one’s power choice is gone from the newest record');
  assert.ok([d.map.get(A), d.map.get(B)].some(x => Checkpoint._open(x).record.mission.flags.rescuePower), 'tab one’s record is still in the other slot until the next save');
  w1.fire('storage', { key: A }); assert.equal(one.scenes.paused(), true); assert.equal(named(one, 'conflict').length, 1, 'tab one is told, not rolled back silently');
  one.save('pagehide'); assert.deepEqual(storedRecord(d).mission, after);
  return 'conflict, one whole record wins by player choice, other tab told';
});
test('storage write fails in the middle of missionAct: action ok in memory, disk keeps the last checkpoint, UI is told, retry works', () => {
  const d = disk(), s = played(d), before = slots(d);
  d.deny = () => true; const r = mustAct(s, { op: 'power.apply', on: ['radio', 'droneBay'] });
  assert.equal(r.ok, true); assert.equal(r.saved, undefined, 'the result itself does not say'); assert.equal(slots(d), before);
  assert.equal(named(s, 'save-failed').length, 1); assert.equal(s.mission().flags.rescuePower, true); assert.equal(storedRecord(d).mission.flags.rescuePower, false);
  mustAct(s, { op: 'stripe.choose', stripe: 'amber' }); assert.equal(named(s, 'save-failed').length, 1, 'one event per failure kind; launch.js keeps "Not saved" up');
  assert.match(fs.readFileSync(path.join(host, 'launch.js'), 'utf8'), /save-failed'\)[^\n]*textContent = 'Not saved'/);
  s.pause('player'); s.back(); assert.equal(named(s, 'leave').length, 0); assert.equal(named(s, 'leave-blocked').length, 1, 'leaving is blocked');
  const out = plain(s.export()); assert.equal(Checkpoint.unwrap(out).record.mission.flags.stripe, 'amber', 'export holds the unsaved steps');
  d.deny = null; s.resume(); assert.equal(s.save('auto').ok, true); assert.equal(storedRecord(d).mission.flags.stripe, 'amber');
  return 'UI learns it (save-failed, "Not saved", leave blocked); a reload before room returns rolls back to the last checkpoint';
});
test('power lost while a slot is being written: the other slot opens, the torn bytes are kept before reuse', () => {
  const d = disk(), s = played(d), good = storedRecord(d);
  d.tear = true; s.missionAct({ op: 'stripe.choose', stripe: 'amber' }); s.destroy();
  const next = begin(d), got = next.start(); assert.equal(got.resumed, true); assert.equal(got.recovered, true); assert.deepEqual(plain(next.mission()), good.mission);
  const torn = [d.map.get(A), d.map.get(B)].find(x => { try { JSON.parse(x); return false; } catch (e) { return true; } }); assert.ok(torn);
  mustAct(next, { op: 'stripe.choose', stripe: 'rose' }); assert.ok([...d.map].some(([k, v]) => k.includes(':kept-unreadable-') && v === torn));
  return 'rotating store: one slot per save, loses only the step being written';
});
test('power lost between the two removals of setAside (newer-format record in slot a)', () => {
  const d = disk({ [A]: Checkpoint._seal(record(9, { v: 2 }), 2, 'x'), [B]: Checkpoint._seal(record(5), 1, 'x') });
  let n = 0; const remove = d.removeItem; d.removeItem = k => { if (++n === 2) throw new Error('power lost'); remove(k); };
  assert.equal(cp(d).setAside().ok, false); assert.equal(cp(d).load().record.t, 5); assert.equal([...d.map.keys()].filter(k => k.includes(':kept-aside-')).length, 2);
  return 'the older slot then opens; both raw copies were kept first';
});
test('export, then import on a second device, with a mission; 5.1 save untouched on both', () => {
  const d = disk(), s = played(d), file = JSON.stringify(s.export()), e = disk(), t = begin(e); t.start();
  assert.equal(t.import(JSON.parse(file)).ok, true); const u = begin(e); assert.equal(u.start().resumed, true);
  assert.deepEqual(plain(u.mission()), plain(s.mission())); assert.deepEqual(u.markers().map(m => m.label), ['Home']);
});
function fillNotebook(s, text) { let n = 0, r; while ((r = s.missionAct({ op: 'note.add', entry: { source: text, instrument: text, calibration: text, quantity: text, unit: text, appearance: text, treatment: text, value: 1, uncertainty: 0.1 } })).ok) n++; return { n, code: r.code }; }
test('quota exceeded with the notebook at capacity: the last checkpoint stands and export/import keeps the notebook', () => {
  const d = disk(), s = played(d), filled = fillNotebook(s, 'reading note');
  assert.equal(filled.n, 120); assert.equal(filled.code, 'notebook-full'); s.save('auto');
  const before = slots(d); d.deny = () => true; mustAct(s, { op: 'stripe.choose', stripe: 'amber' });
  assert.equal(slots(d), before); assert.equal(named(s, 'save-failed').pop().code, 'quota'); assert.equal(storedRecord(d).mission.notebook.entries.length, 120);
  const e = disk(), t = begin(e); t.start(); assert.equal(t.import(plain(s.export())).ok, true); assert.equal(storedRecord(e).mission.flags.stripe, 'amber');
  return 'slot size ' + Math.max(d.map.get(A).length, d.map.get(B).length) + ' of ' + Checkpoint.MAX_CHARS;
});
let tooLarge = false;
test('notebook at capacity with long (160 character) fields: size against the slot cap', () => {
  const d = disk(), s = played(d), filled = fillNotebook(s, 'x'.repeat(160)), size = JSON.stringify(s.record()).length, r = s.save('auto');
  tooLarge = !r.ok && r.code === 'too-large';
  if (!tooLarge) {
    assert.equal(r.ok,true);
    const restored=disk(), t=begin(restored); t.start();
    assert.equal(t.import(plain(s.export())).ok,true);
    assert.deepEqual(storedRecord(restored).mission.notebook.entries,storedRecord(d).mission.notebook.entries);
    return 'restored all long entries: ' + size;
  }
  const e = disk(), t = begin(e); t.start(); const file = s.export(); assert.ok(file); assert.equal(t.import(plain(file)).code, 'too-large');
  return filled.n + ' entries, record ' + size + ' characters: every later save is refused and the export cannot be imported. No host control sends note.add today.';
});

console.log('\n# K1: backup.js');
test('gather + restore: expedition and 5.1 progress travel to a clean device', () => {
  const d = disk(), s = played(d), { file, got } = mapExport(d);
  assert.deepEqual(Object.keys(got.keys).length, 1); assert.ok(Object.keys(got.keys).every(k => Checkpoint.SLOTS.includes(k)));
  const e = disk({}, { guard: false }), g = store51(e); assert.equal(g.importAny(JSON.parse(file)).ok, true);
  const five = oldBytes(e.map), r = Backup.restore(e, JSON.parse(file), { world: WORLD, check }); assert.deepEqual([r.ok, r.written], [true, [A]]); assert.equal(oldBytes(e.map), five);
  const u = begin(e); assert.equal(u.start().resumed, true); assert.deepEqual(plain(u.mission()), plain(s.mission()));
  assert.match(Backup.describe(JSON.parse(file)).text, /1 pin\./);
  const h = disk(); assert.equal(Backup.restore(h, got, { world: WORLD }).ok, true, 'the gather() result itself restores');
  const i = begin(disk()); i.start(); assert.equal(i.import(Checkpoint.sectionOf(JSON.parse(file))).ok, true, '"Open a file" takes the map backup');
});
test('restore keeps the previous expedition in the other slot, and an open tab notices', () => {
  const d = disk(), s = played(d), { file } = mapExport(d), e = disk(), w = target(), t = played(e, { window: w }); mustAct(t, { op: 'stripe.choose', stripe: 'rose' });
  const was = storedRecord(e); assert.equal(mapImport(e, file, { world: WORLD, check }).expedition.ok, true);
  assert.equal(storedRecord(e).mission.flags.stripe, 'teal'); assert.ok([e.map.get(A), e.map.get(B)].some(x => Checkpoint._open(x).record.mission.flags.stripe === was.mission.flags.stripe));
  w.fire('storage', { key: A }); assert.equal(t.scenes.paused(), true); t.save('pagehide'); assert.equal(storedRecord(e).mission.flags.stripe, 'teal');
});
test('refusals write nothing: damaged, newer, foreign key, other world, failed mission check, unreadable file', () => {
  const good = Checkpoint._seal(record(3), 4, 'z'), newer = Checkpoint._seal(record(3, { v: 2 }), 4, 'z');
  const cases = [['damaged', { keys: { [A]: good.slice(0, 50) } }], ['newer-version', { keys: { [A]: newer } }], ['newer-version', { genesis: { ...Checkpoint.wrap(record(1)), v: 2 } }],
    ['foreign-key', { keys: { [A]: good, [V2]: '{}' } }], ['damaged', { keys: { [A]: good, [B]: 'junk' } }], ['damaged', { genesis: { kind: 'genesis-expedition', v: 1, sum: '0', body: '{}' } }],
    ['world-mismatch', Checkpoint.wrap(record(1, { seed: 1 }))], ['refused', Checkpoint.wrap(record(1, { mission: { v: 2, seed: 1 } }))], ['damaged', null]];
  for (const [code, bundle] of cases) {
    const d = disk({ [A]: Checkpoint._seal(record(7), 1, 'y') }), before = slots(d), r = Backup.restore(d, bundle, { world: WORLD, check });
    assert.deepEqual([r.ok, r.code, r.written, d.puts], [false, code, [], []], code); assert.equal(slots(d), before);
  }
  for (const [code, raw] of [['newer-stored', newer], ['stored-other-world', Checkpoint._seal(record(1, { seed: 2 }), 1, 'y')]]) {
    const d = disk({ [A]: raw }); assert.equal(Backup.restore(d, Checkpoint.wrap(record(1)), { world: WORLD }).code, code); assert.deepEqual(d.puts, []);
  }
});
test('damaged and full storage: copy first, quota reported, previous expedition stays', () => {
  const d = disk({ [A]: '{cut' }); assert.equal(Backup.gather(d).code, 'damaged'); assert.equal(Backup.gather(d).section, null);
  const r = Backup.restore(d, Checkpoint.wrap(record(1))); assert.equal(r.ok, true); assert.ok([...d.map].some(([k, v]) => k.includes(':kept-unreadable-') && v === '{cut'));
  const e = disk({ [B]: Checkpoint._seal(record(7), 3, 'y') }); e.deny = () => true; assert.equal(Backup.restore(e, Checkpoint.wrap(record(1))).code, 'quota'); assert.equal(cp(e).load().record.t, 7);
  const none = disk(); assert.deepEqual([Backup.restore(none, plain(store51(none).exportAll())).ok, none.puts], [true, []], 'a plain 5.1 backup is a no-op');
  assert.equal(Backup.gather(disk()).section, null); assert.equal(Backup.gather({ getItem() { throw new Error(); } }).code, 'unavailable');
});

console.log('\n# K2/K3: checkpoint.js text patch (in memory)');
test('patched checkpoint: the loser of a same-instant write is told by event and refused on its next save', () => {
  const r = k2(patched('checkpoint.js', PATCH_STAMP)); assert.deepEqual(r, { mine: true, theirs: true, told: true, next: false });
});
test('patched checkpoint: a tab that missed the event is refused after a restart elsewhere', () => { assert.equal(k3(patched('checkpoint.js', PATCH_STAMP)).code, 'conflict'); });
test('patched checkpoint: ordinary saving, reload, takeover and setAside still work', () => {
  const C = patched('checkpoint.js', PATCH_STAMP), d = disk(), s = cp(d, {}, C); s.load(); for (let t = 1; t <= 5; t++) assert.equal(s.save(record(t)).ok, true);
  const u = cp(d, {}, C); u.load(); assert.equal(u.save(record(6)).ok, true); assert.equal(s.save(record(7)).code, 'conflict'); assert.equal(s.takeOver(record(8)).ok, true); assert.equal(s.save(record(9)).ok, true);
  assert.equal(s.setAside().ok, true); assert.equal(s.save(record(1)).ok, true); assert.equal(C.create({ storage: d, world: WORLD }).load().record.t, 1);
});
test('limit of the text patch: the overwritten tab closes before it saves again and hears no event', () => {
  const C = patched('checkpoint.js', PATCH_STAMP), d = disk(), one = cp(d, { tab: 'one' }, C); one.load(); one.save(record(1)); const two = cp(d, { tab: 'two' }, C); two.load();
  let theirs; d.before = () => { theirs = two.save(record(20)); }; assert.equal(one.save(record(2)).ok, true); assert.equal(theirs.ok, true);
  assert.equal(cp(d, {}, C).load().record.t, 2); assert.ok(![d.map.get(A), d.map.get(B)].some(x => x.includes('\\"t\\":20,')));
  return 'record t=20 was acknowledged and is gone: only tabs.js closes this';
});

console.log('\n# K2/K3: tabs.js interleavings');
/* Runs actors (lists of generator factories) under a schedule. A tab can be switched out before any storage call that
   `point` accepts. Every schedule is tried, with at most `bound` switches away from a tab that could have gone on. */
function explore(build, point, bound) {
  let count = 0, forks = 0; const stack = [[]];
  while (stack.length) {
    const prefix = stack.pop(), d = disk({}, { guard: false }), sim = build(d), trace = [];
    const actors = sim.actors.map(a => ({ jobs: a.jobs.slice(), tab: a.tab, gen: null, call: null }));
    const call = c => c.op === 'length' ? d.length : c.op === 'key' ? d.key(c.i) : c.op === 'get' ? d.getItem(c.k) : c.op === 'set' ? d.setItem(c.k, c.v) : d.removeItem(c.k);
    function advance(a, value) {
      for (;;) {
        if (!a.gen) { const job = a.jobs.shift(); if (!job) { a.call = null; return; } a.job = job; a.gen = job.make(a.tab); value = undefined; }
        const step = a.gen.next(value); if (!step.done) { a.call = step.value; return; }
        a.job.done(step.value); a.gen = null;
      }
    }
    actors.forEach(a => advance(a));
    let current = -1, used = 0;
    for (let at = 0; ; at++) {
      const alive = []; actors.forEach((a, i) => { if (a.call) alive.push(i); }); if (!alive.length) break;
      const goOn = current >= 0 && actors[current].call && (!point(actors[current].call) || at >= prefix.length);
      const pick = at < prefix.length ? prefix[at] : goOn ? current : alive[0];
      const free = current < 0 || !actors[current].call;
      if (at >= prefix.length && (free || point(actors[current].call))) for (const i of alive) if (i !== pick && used + (free ? 0 : 1) <= bound) stack.push([...trace, i]);
      if (!free && pick !== current) used++;
      current = pick; trace.push(pick);
      const a = actors[pick]; advance(a, call(a.call));
    }
    count++; if (sim.verify(d)) forks++;
  }
  return { count, forks };
}
const headsIn = d => Tabs._heads([...d.map].filter(([k]) => k.includes(':w:')).map(([, v]) => Tabs._open(v)));
/* n tabs, each loading then saving `saves` times; optionally the last tab clears and restarts instead. */
function scene(n, saves, seeded, restart) {
  return d => {
    if (seeded) assert.equal(Tabs.create({ storage: d, tab: 'seed' }).save('seed').ok, true);
    const acked = [], cleared = [], tabs = [];
    const actors = Array.from({ length: n }, (_, i) => {
      const tab = Tabs.create({ storage: d, tab: 't' + i }); tabs.push(tab);
      const jobs = [{ make: t => t.steps.load(), done() {} }];
      if (restart && i === n - 1) jobs.push({ make: t => t.steps.clear(), done() { cleared.push(true); } });
      for (let k = 0; k < saves; k++) jobs.push({ make: t => t.steps.save('t' + i + '-' + k), done(r) { if (r.ok) acked.push(r.id); } });
      return { tab, jobs };
    });
    return { actors, verify(dd) {
      const heads = headsIn(dd), lineage = heads.flatMap(h => [h.id, ...h.line]);
      /* No silent overwrite: every acknowledged write is a head or in a head's lineage. */
      if (!restart) for (const id of acked) assert.ok(lineage.includes(id), 'lost ' + id + ' heads ' + heads.map(h => h.id));
      if (!restart && seeded) assert.ok(heads.length >= 1);
      /* A visible fork stops every tab. */
      if (heads.length > 1) tabs.forEach(t => assert.equal(t.save('late').code, 'conflict'));
      /* At most one tab may go on writing, and only if it is on the only head. */
      else { const ok = tabs.filter(t => t.save('late').ok); assert.ok(ok.length <= 1, 'two tabs both continued'); }
      return heads.length > 1;
    } };
  };
}
/* Coarse: switch before a write, a removal or the start of a look. Fine: before any single storage call. */
const coarse = c => c.op === 'set' || c.op === 'remove' || c.op === 'length', every = () => true;
const sim = (name, args, point, bound) => test(name, () => { const r = explore(scene(...args), point, bound); assert.ok(r.count > 10); return r.count + ' schedules, ' + r.forks + ' ended in a visible fork, no acknowledged write lost silently'; });
sim('2 tabs, 2 saves each, every coarse ordering', [2, 2, true, false], coarse, Infinity);
sim('2 tabs, 1 save each, empty start, every coarse ordering', [2, 1, false, false], coarse, Infinity);
sim('2 tabs, 2 saves each, call by call, up to 2 switches', [2, 2, true, false], every, 2);
sim('3 tabs, 1 save each, every ordering with up to 4 coarse switches', [3, 1, true, false], coarse, 4);
sim('3 tabs, 1 save each, call by call, up to 2 switches', [3, 1, true, false], every, 2);
sim('3 tabs, one clearing and restarting, up to 3 coarse switches', [3, 1, true, true], coarse, 3);
test('tabs.js: K2 loser closes at once, the next launch still sees both records; K3 stale tab refused; takeover; quota', () => {
  const d = disk(), one = Tabs.create({ storage: d, tab: 'one' }); one.load(); one.save('1'); const two = Tabs.create({ storage: d, tab: 'two' }); two.load();
  let theirs; d.before = () => { theirs = two.save('20'); }; const mine = one.save('2');
  assert.equal(theirs.ok, true); assert.equal(mine.code, 'conflict'); assert.equal(mine.written, true);
  const fresh = Tabs.create({ storage: d, tab: 'new' }), seen = fresh.load(); assert.equal(seen.code, 'fork'); assert.deepEqual(seen.bodies.sort(), ['2', '20']);
  assert.equal(fresh.takeOver('20').ok, true); assert.equal(Tabs.create({ storage: d }).load().body, '20'); assert.equal(one.save('3').code, 'conflict');
  const e = disk(), a = Tabs.create({ storage: e, tab: 'a' }); a.load(); a.save('1'); a.save('2'); const b = Tabs.create({ storage: e, tab: 'b' }); b.load(); b.clear(); b.save('10'); b.save('11');
  assert.equal(a.save('3').code, 'conflict'); assert.equal(b.save('12').ok, true); assert.equal([...e.map.keys()].filter(k => k.includes(':w:')).length, 2, 'head and the one before');
  e.deny = () => true; assert.equal(b.save('13').code, 'quota'); assert.equal(Tabs.create({ storage: e }).load().body, '12');
  e.tear = true; assert.equal(b.save('14').ok, false); /* torn, and the retry fails too */ e.deny = null; assert.deepEqual(Tabs.create({ storage: e }).load(), { ok: true, body: '12', recovered: true });
});

console.log('\n# K4');
test('patched wording is true: nothing is changed or deleted by loading, and setAside copies first', () => {
  const C = patched('checkpoint.js', PATCH_K4), d = disk({ [A]: '{cut' }), s = cp(d, {}, C), r = s.load();
  assert.equal(r.reason, K4_TEXT); assert.equal(d.map.get(A), '{cut'); assert.deepEqual(d.puts, []); assert.equal(s.setAside().ok, true); assert.ok([...d.map].some(([k, v]) => k.includes(':kept-aside-') && v === '{cut'));
});

test('5.1 save byte-identical after every case', () => { for (const d of guarded) assert.equal(oldBytes(d.map), OLD_BYTES); return guarded.length + ' storages checked; every write and removal was also guarded'; });

/* ---- true while the problem still reproduces on the files as they are ---- */
const shell = () => ['game/shell/shell.js', 'game/app.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8'));
const DEFECTS = [
  ['K1 medium: map and realm backups leave the expedition out', () => {
    const d=disk();played(d);
    const window={localStorage:d,VG_SEED:77,GenesisHost:{Checkpoint}};
    vm.runInNewContext(saveStore,{window,Math,JSON});
    const out=window.VGSave.exportBackup();
    return !out.data.genesis || !!out.skipped ||
      shell().some(src=>!/(?:Save|store)\.exportBackup\(\)/.test(src));
  }],
  ['K2 low: two tabs writing in the same instant; the loser is not told', () => { const r = k2(Checkpoint); return r.mine && r.theirs && !r.told && r.next; }],
  ['K3 low: a tab that missed the event overwrites an expedition restarted elsewhere', () => k3(Checkpoint).ok === true],
  ['K4 low: only damaged slots: "A copy is kept on this device", but none is made and Export is hidden', () => {
    const d = disk({ [A]: '{cut' }), r = begin(d).start(); return r.code === 'damaged' && /copy is kept/.test(r.reason) && !r.record && ![...d.map.keys()].some(k => k.includes(':kept-'));
  }],
  ['N1 low (latent): a notebook full of long entries exceeds the slot cap and can no longer be saved or imported', () => tooLarge]
];
console.log('\n# KNOWN-DEFECT');
let open = 0;
for (const [text, fn] of DEFECTS) { let still; try { still = fn(); } catch (e) { still = true; console.log('     check threw: ' + e.message); } if (still) open++; console.log((still ? 'KNOWN-DEFECT ' : 'fixed        ') + text); }
console.log('\n' + (failed ? 'FAIL: ' : 'PASS: ') + passed + ' passed, ' + failed + ' failed, ' + open + ' known defects' + (strict ? ' (strict)' : ''));
if (failed || (strict && open)) process.exitCode = 1;
