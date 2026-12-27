/* Genesis host logic without a browser: input, scenes, checkpoints, the session on the real core, and synthetic 5.1
   saves that must come through untouched. Usage: node qa/genesis-host.test.js */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), host = path.join(root, 'game/genesis/host');
const Input = require(host + '/input.js'), Scenes = require(host + '/scenes.js'), Checkpoint = require(host + '/checkpoint.js'), Session = require(host + '/session.js');
const coreDir = path.join(root, 'game/genesis/core/index.js'), core = fs.existsSync(coreDir) ? require(coreDir) : null;
const { large, V1, V2 } = require('./fixtures/genesis-51/make.js');
const [A, B] = Checkpoint.SLOTS, plain = o => JSON.parse(JSON.stringify(o));
let count = 0;
const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };

/* An event target, and localStorage with a character limit over keys and values, as browsers count it. */
function target(extra) {
  const on = {};
  return Object.assign({ addEventListener: (n, f) => (on[n] = on[n] || []).push(f), removeEventListener: (n, f) => { on[n] = (on[n] || []).filter(x => x !== f); },
    fire: (n, e) => (on[n] || []).slice().forEach(f => f(Object.assign({ preventDefault() { this.defaultPrevented = true; } }, e))), listeners: () => Object.values(on).flat().length }, extra);
}
function disk(map = new Map(), limit = Infinity) {
  const s = { map, limit, writes: [], fail: null,
    getItem: k => map.has(k) ? map.get(k) : null, removeItem: k => { s.writes.push(k); map.delete(k); },
    setItem(k, v) {
      s.writes.push(k); v = String(v);
      if (s.fail) { const f = s.fail; s.fail = null; return f(k, v); }
      let used = 0; for (const [a, b] of map) if (a !== k) used += a.length + b.length;
      if (used + k.length + v.length > s.limit) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      map.set(k, v);
    } };
  return s;
}
const WORLD = { planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01' };
const record = (t = 1, more) => ({ v: 1, ...WORLD, n: [0, 0, 1], h: [0, 1, 0], mode: 'walk', safeSpawn: { n: [0, 0, 1], h: [0, 1, 0] }, ship: null, station: null, markers: [], mission: {}, scene: 'surface', t, ...more });
const store = (storage, more) => Checkpoint.create({ storage, world: WORLD, ...more });

/* ---- input ---- */
function pad(options) {
  const win = target({ innerWidth: 400, matchMedia: () => ({ matches: false }), ...(options || {}).win }), doc = target({ hidden: false });
  const surface = target({ getBoundingClientRect: () => ({ left: 0, width: 400 }), setPointerCapture() {} });
  return { win, doc, surface, input: Input.create({ window: win, document: doc, surface, ...options }) };
}
const key = (p, code, extra) => p.win.fire('keydown', { code, ...extra }), up = (p, code) => p.win.fire('keyup', { code });

test('input: keys become the core input object; opposite keys cancel; keyup stops', () => {
  const p = pad(); key(p, 'KeyW'); key(p, 'KeyD'); key(p, 'ShiftLeft');
  assert.deepEqual(p.input.frame(.1).input, { forward: 1, strafe: 0, turn: 1, lift: 0, run: true, hover: true, yaw: 0 });
  key(p, 'ArrowUp'); assert.equal(p.input.frame(.1).input.forward, 1, 'two keys for one action count once');
  key(p, 'KeyS'); assert.equal(p.input.frame(.1).input.forward, 0);
  for (const c of ['KeyW', 'KeyD', 'ShiftLeft', 'KeyS', 'ArrowUp']) up(p, c);
  assert.deepEqual(p.input.frame(.1).input, { forward: 0, strafe: 0, turn: 0, lift: 0, run: false, hover: true, yaw: 0 });
});
test('input: one-shot actions fire once per press, not on key repeat, and not while typing or with Ctrl', () => {
  const p = pad(); key(p, 'KeyH'); key(p, 'KeyX'); key(p, 'KeyG'); assert.deepEqual(p.input.frame(.1).actions, ['recover', 'hold', 'around'], 'H is only for Recover'); key(p, 'KeyE'); key(p, 'KeyE', { repeat: true });
  assert.deepEqual(p.input.frame(.1).actions, ['interact']); assert.deepEqual(p.input.frame(.1).actions, []);
  key(p, 'KeyE', { target: { tagName: 'INPUT' } }); key(p, 'KeyL', { ctrlKey: true }); assert.deepEqual(p.input.frame(.1).actions, []);
});
test('input: losing focus or being hidden lets go of everything', () => {
  const p = pad(); key(p, 'KeyW'); p.win.fire('blur'); assert.equal(p.input.frame(.1).input.forward, 0);
  key(p, 'KeyW'); p.doc.hidden = true; p.doc.fire('visibilitychange'); assert.equal(p.input.frame(.1).input.forward, 0);
});
test('input: touch left moves, touch right looks, both at once; mirrored swaps; cancel releases', () => {
  const p = pad(), t = (id, x, y) => ({ pointerType: 'touch', pointerId: id, clientX: x, clientY: y });
  p.surface.fire('pointerdown', t(1, 50, 300)); p.surface.fire('pointerdown', t(2, 300, 300));
  p.surface.fire('pointermove', t(1, 50, 236)); p.surface.fire('pointermove', t(2, 320, 280));
  let f = p.input.frame(.1); assert.equal(f.input.forward, 1); assert.ok(Math.abs(f.input.yaw - .1) < 1e-12); assert.ok(Math.abs(f.pitch - .1) < 1e-12);
  f = p.input.frame(.1); assert.equal(f.input.yaw, 0, 'look is used once'); assert.equal(f.input.forward, 1, 'the stick is held');
  p.surface.fire('pointercancel', t(1)); assert.equal(p.input.frame(.1).input.forward, 0);
  p.surface.fire('pointerup', t(2)); p.input.setMirrored(true);
  p.surface.fire('pointerdown', t(3, 350, 300)); p.surface.fire('pointermove', t(3, 350, 200)); assert.equal(p.input.frame(.1).input.forward, 1);
});
test('input: a mouse drag always looks; the right button does nothing', () => {
  const p = pad(); p.surface.fire('pointerdown', { pointerType: 'mouse', button: 2, pointerId: 1, clientX: 10, clientY: 10 }); p.surface.fire('pointermove', { pointerId: 1, clientX: 60, clientY: 10 });
  assert.equal(p.input.frame(.1).input.yaw, 0);
  p.surface.fire('pointerdown', { pointerType: 'mouse', button: 0, pointerId: 1, clientX: 10, clientY: 10 }); p.surface.fire('pointermove', { pointerId: 1, clientX: 60, clientY: 10 });
  assert.equal(p.input.frame(.1).input.yaw, .25);
});
test('input: a step is the same length at every frame rate, and a turn step is 15 degrees', () => {
  for (const dt of [1 / 144, 1 / 60, 1 / 30, .25, .4]) { const p = pad(); p.input.pulse('moveForward', 1); let d = 0; for (let i = 0; i < 400; i++) d += p.input.frame(dt).input.forward * dt; assert.ok(Math.abs(d - 1) < 1e-9, dt + ' gave ' + d); }
  const p = pad(); p.input.turnStep(-1); assert.equal(p.input.frame(.1).input.yaw, -Math.PI / 12);
});
test('input: rebinding moves a key, refuses unknown actions, and pause always keeps a key', () => {
  const p = pad(); assert.equal(p.input.rebind('sample', 'KeyE').ok, true); key(p, 'KeyE'); assert.deepEqual(p.input.frame(.1).actions, ['sample']);
  assert.deepEqual(p.input.bindings().interact, []);
  assert.equal(p.input.rebind('pause', []).code, 'pause-needs-a-key'); assert.equal(p.input.rebind('sample', 'Escape').code, 'pause-needs-a-key'); assert.equal(p.input.rebind('fire', 'KeyX').code, 'unknown-action');
  const table = Input.cleanBindings({ sample: ['Escape', 'KeyX'], pause: [], run: 'KeyZ', junk: ['KeyQ'] });
  assert.deepEqual(table.pause, ['Escape']); assert.deepEqual(table.sample, ['KeyX']); assert.deepEqual(table.run, Input.DEFAULTS.run); assert.equal('junk' in table, false);
});
test('input: gamepad sticks and buttons, with a dead zone and one press per push', () => {
  const g = { mapping: 'standard', connected: true, axes: [.1, -1, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
  const p = pad({ win: { navigator: { getGamepads: () => [null, g] } } });
  assert.equal(p.input.frame(.1).input.forward, 1); assert.equal(p.input.frame(.1).input.strafe, 0);
  g.buttons[2].pressed = true; assert.deepEqual(p.input.frame(.1).actions, ['sample']); assert.deepEqual(p.input.frame(.1).actions, []);
});
test('input: disabled input only hears pause; reduced motion follows the system unless overridden; destroy removes listeners', () => {
  const p = pad({ win: { matchMedia: () => ({ matches: true }) } }); assert.equal(p.input.frame(.1).reducedMotion, true); p.input.setReducedMotion(false); assert.equal(p.input.frame(.1).reducedMotion, false);
  p.input.setEnabled(false); key(p, 'KeyW'); key(p, 'KeyE'); key(p, 'Escape'); const f = p.input.frame(.1); assert.equal(f.input.forward, 0); assert.deepEqual(f.actions, ['pause']);
  p.input.destroy(); assert.equal(p.win.listeners() + p.doc.listeners() + p.surface.listeners(), 0);
});

/* ---- scenes ---- */
test('scenes: the whole trip runs in order and shortcuts are refused', () => {
  const s = Scenes.create(); for (const to of ['bridge', 'surface', 'bridge', 'ascent', 'descent', 'ascent', 'orbit', 'descent', 'orbit', 'dock', 'bridge']) assert.equal(s.go(to).ok, true, to);
  assert.equal(s.go('descent').code, 'no-route'); assert.equal(s.go('moon').code, 'unknown-scene'); assert.equal(s.scene(), 'bridge');
});
test('scenes: a guard blocks with its reason, and a guard that throws blocks too', () => {
  let ok = false; const s = Scenes.create({ guards: { 'boot>bridge': () => ok || { ok: false, reason: 'dark' }, 'bridge>orbit': () => { throw new Error('bad'); } } });
  assert.equal(s.go('bridge').reason, 'dark'); assert.equal(s.scene(), 'boot'); ok = true; assert.equal(s.go('bridge').ok, true); assert.equal(s.go('orbit').code, 'guard-error');
});
test('scenes: exit, disposal (last first, one failure tolerated) and enter happen in that order', () => {
  const log = [], s = Scenes.create({ hooks: { 'exit:bridge': () => log.push('exit'), 'enter:orbit': () => log.push('enter') } }); s.go('bridge');
  s.own(() => log.push('first')); s.own(() => { throw new Error('leak'); }); s.own({ dispose: () => log.push('last') }); s.go('orbit');
  assert.deepEqual(log, ['exit', 'last', 'first', 'enter']); assert.equal(s.errors()[0].where, 'dispose');
});
test('scenes: a scene that cannot be built is undone, and a hook cannot start another change', () => {
  let freed = 0, inner; const s = Scenes.create({ hooks: { 'enter:orbit': (e, m) => { m.own(() => freed++); inner = m.go('dock'); throw new Error('no memory'); } } }); s.go('bridge');
  const r = s.go('orbit'); assert.equal(r.code, 'enter-failed'); assert.equal(s.scene(), 'bridge'); assert.equal(freed, 1); assert.equal(inner.code, 'busy');
});
test('scenes: pause and fallback are layers; a saved flight reopens at a safe scene', () => {
  const s = Scenes.create(); s.go('bridge'); s.go('orbit'); s.enterFallback('no WebGL'); assert.equal(s.status(), 'fallback'); assert.equal(s.go('descent').ok, true, 'travel works without graphics');
  s.pause(); assert.equal(s.status(), 'pause'); assert.equal(s.go('surface').code, 'paused'); s.resume(); assert.equal(s.scene(), 'descent');
  const saved = plain(s.serialize()); assert.deepEqual(saved, { v: 1, scene: 'descent', resume: 'descent' });
  const again = Scenes.create(); again.restore(saved); assert.equal(again.scene(), 'descent'); assert.equal(again.restore(saved).code, 'already-started');
  const odd = Scenes.create(); odd.restore({ scene: 'constructor' }); assert.equal(odd.scene(), 'bridge');
});

/* ---- checkpoints ---- */
test('checkpoint: writes alternate between two slots and the newest is loaded', () => {
  const d = disk(), s = store(d); assert.equal(s.load().code, 'empty');
  assert.deepEqual([1, 2, 3].map(t => s.save(record(t)).slot), ['a', 'b', 'a']);
  const r = store(d).load(); assert.equal(r.record.t, 3); assert.equal(r.seq, 3); assert.equal(r.recovered, false); assert.deepEqual([...d.map.keys()], [A, B]);
});
test('checkpoint: cut at any length, the newest slot falls back to the one before', () => {
  const d = disk(), s = store(d); s.load(); s.save(record(1)); s.save(record(2)); const full = d.map.get(B);
  for (let n = 0; n < full.length; n += 7) { d.map.set(B, full.slice(0, n)); const r = store(d).load(); assert.equal(r.ok, true); assert.equal(r.record.t, 1); assert.equal(r.recovered, true); }
  d.map.set(B, full.replace('\\"t\\":2', '\\"t\\":9')); assert.equal(store(d).load().record.t, 1, 'a changed digit fails the checksum');
});
test('checkpoint: a write that dies between slots, or stores half, loses only itself', () => {
  const d = disk(), s = store(d); s.load(); s.save(record(1)); s.save(record(2));
  d.fail = () => { throw new Error('killed'); }; assert.equal(s.save(record(3)).ok, false); assert.equal(store(d).load().record.t, 2);
  d.fail = (k, v) => d.map.set(k, v.slice(0, 90)); assert.equal(s.save(record(3)).code, 'not-verified'); assert.equal(store(d).load().record.t, 2);
  assert.equal(s.save(record(4)).ok, true); assert.equal(store(d).load().record.t, 4); assert.ok([...d.map.keys()].some(k => k.startsWith(Checkpoint.KEY + ':kept-unreadable')), 'the damaged text is kept aside');
});
test('checkpoint: a full device reports quota and keeps the last checkpoint', () => {
  const d = disk(), s = store(d); s.load(); s.save(record(1)); const one = d.map.get(A); d.limit = A.length + one.length + 50;
  const r = s.save(record(2)); assert.equal(r.code, 'quota'); assert.equal(d.map.get(A), one); assert.equal(store(d).load().record.t, 1);
  d.limit = Infinity; assert.equal(s.save(record(3)).ok, true, 'it works again once there is room');
});
test('checkpoint: no storage, or storage that throws, is reported and never thrown', () => {
  for (const bad of [null, { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } }]) { const s = store(bad); assert.equal(s.load().code, 'unavailable'); assert.equal(s.save(record()).code, 'unavailable'); }
});
test('checkpoint: another planet, seed or generator, or a newer format, is refused and never overwritten', () => {
  for (const change of [{ planetId: 'other' }, { seed: 1 }, { generatorVersion: 'pelara-r02' }]) {
    const d = disk(); d.map.set(A, Checkpoint._seal(record(5, change), 4, 'x')); const before = d.map.get(A), s = store(d), r = s.load();
    assert.equal(r.code, 'world-mismatch'); assert.equal(r.record.t, 5); assert.equal(s.save(record(6)).code, 'world-mismatch'); assert.equal(s.takeOver(record(6)).code, 'world-mismatch'); assert.equal(d.map.get(A), before); assert.equal(d.map.size, 1);
  }
  const d = disk(); d.map.set(B, Checkpoint._seal(record(5, { v: 2 }), 9, 'x')); const s = store(d); assert.equal(s.load().code, 'newer-version'); assert.equal(s.save(record(6)).code, 'newer-version');
  assert.equal(s.setAside().ok, true); assert.equal(s.save(record(6)).ok, true); assert.ok([...d.map.entries()].some(([k, v]) => k.includes(':kept-aside-') && v.includes('\\"v\\":2')));
});
test('checkpoint: setAside changes nothing when there is no room for the copy', () => {
  const d = disk(); d.map.set(A, Checkpoint._seal(record(5, { seed: 1 }), 4, 'x')); d.limit = A.length + d.map.get(A).length + 10; const before = d.map.get(A);
  assert.equal(store(d).setAside().code, 'quota'); assert.equal(d.map.get(A), before);
});
test('checkpoint: invalid records are refused before anything is written', () => {
  const d = disk(), s = store(d); s.load();
  for (const bad of [{ n: [0, 0, 2] }, { n: [NaN, 0, 1] }, { h: [0, 0, 1] }, { mode: 'swim' }, { markers: [{ id: 'a', n: [0, 0, 1] }, { id: 'a', n: [0, 0, 1] }] }, { mission: null }, { t: -1 }, { mission: { x: Infinity } }, { station: { n: [0, 0, 0] } }]) assert.equal(s.save(record(1, bad)).code, 'invalid', JSON.stringify(bad));
  assert.equal(s.save(record(1, { mission: { x: 'y'.repeat(Checkpoint.MAX_CHARS) } })).code, 'too-large'); assert.equal(d.writes.length, 0);
});
test('checkpoint: two tabs. The second writer is stopped and told, then the player chooses', () => {
  const d = disk(), w1 = target(), w2 = target(), heard = [], one = store(d, { tab: 'one', window: w1, onExternal: i => heard.push(i) }), two = store(d, { tab: 'two', window: w2 });
  one.load(); one.save(record(1)); two.load(); assert.equal(two.save(record(20)).ok, true);
  w1.fire('storage', { key: V2 }); assert.equal(heard.length, 0, 'the main save is not our business');
  w1.fire('storage', { key: B }); assert.equal(heard[0].record.t, 20); assert.equal(one.save(record(2)).code, 'conflict'); assert.equal(store(d).load().record.t, 20);
  assert.equal(one.takeOver(record(2)).ok, true); assert.equal(store(d).load().record.t, 2); assert.equal(two.save(record(21)).code, 'conflict', 'found on save even if no event came');
  assert.equal(two.load().record.t, 2); assert.equal(two.save(record(22)).ok, true);
  d.map.clear(); assert.equal(two.save(record(23)).cleared, true); one.destroy(); assert.equal(w1.listeners(), 0);
});
test('checkpoint: export and import round-trip; damaged, foreign and other files change nothing', () => {
  const d = disk(), s = store(d); s.load(); s.save(record(7, { later: { keep: [1] } })); const file = plain(s.export());
  const e = disk(), into = store(e); into.load(); into.save(record(1)); assert.equal(into.import(file).ok, true); assert.deepEqual(plain(store(e).load().record), plain(record(7, { later: { keep: [1] } })), 'unknown fields survive');
  const before = [...e.map.values()].join();
  for (const bad of [null, {}, { v: 2, realms: {} }, { ...file, sum: '0' }, { ...file, v: 2 }, Checkpoint.wrap(record(7, { seed: 3 }))]) assert.equal(into.import(bad).ok, false);
  assert.equal([...e.map.values()].join(), before);
});

/* ---- session on the real core, with synthetic 5.1 saves in the same storage ---- */
const saveStore = fs.readFileSync(path.join(root, 'game/save-store.js'), 'utf8');
/* The game's real save store on its own copy of the storage, so reading it cannot change what is compared. */
function readAsGame(map) { const d = disk(new Map(map)), window = { localStorage: d, VG_SEED: 77 }; vm.runInNewContext(saveStore, { window, Math, JSON }); return { store: window.VGSave, all: plain(window.VGSave.load()), xp: window.VGSave.totalXp(), meta: plain(window.VGSave.meta()) }; }
const events = [], begin = (storage, more) => Session.create({ core, storage, onEvent: (n, d) => events.push([n, d]), ...more });
const run = (s, seconds, dt = 1 / 60) => { for (let i = 0; i < Math.round(seconds / dt); i++) s.tick(dt); };
if (!core) { console.log('SKIP game/genesis/core is missing: session and fixture tests did not run'); process.exitCode = 1; }
else {
  const legacy = map => JSON.stringify([...map].filter(([k]) => !k.startsWith(Checkpoint.KEY)));
  /* Boot, walk, fly round, land, pin, pause, reopen, export and import. */
  function play(storage, full) {
    let s = begin(storage), r = s.start(); assert.equal(r.ok, true); assert.equal(r.fallbackCore, false);
    assert.equal(s.go('surface').ok, true); s.input.pulse('moveForward', 1); run(s, 1.5); const p = s.pin('Test'); s.act('pause'); const at = s.state().n.slice(); s.destroy();
    s = begin(storage); r = s.start(); const kept = r.resumed; if (full) assert.ok(!kept || s.scenes.scene() === 'surface', 'an older checkpoint, or none'); else { assert.deepEqual(plain(s.state().n), at); assert.equal(s.markers()[0].id, p.id); assert.equal(s.scenes.scene(), 'surface'); }
    const file = plain(s.export()); const put = s.import(file); assert.equal(put.ok, !full); if (full) assert.equal(put.code, 'quota'); s.destroy(); return kept;
  }
  const dir = path.join(__dirname, 'fixtures/genesis-51');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) test('5.1 save "' + f.slice(0, -5) + '" is byte-identical after an expedition and reads the same', () => {
    const fixture = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); assert.equal(fixture.synthetic, true);
    const d = disk(new Map(Object.entries(fixture.storage))), before = legacy(d.map), as = readAsGame(d.map);
    assert.equal(play(d), true); assert.equal(legacy(d.map), before); assert.ok(d.writes.length && d.writes.every(k => k.startsWith(Checkpoint.KEY + ':')), 'only genesis keys are written');
    const now = readAsGame(d.map); assert.deepEqual(now.all, as.all); assert.equal(now.xp, as.xp); assert.deepEqual(now.meta, as.meta);
  });
  test('5.1 save near the storage limit: checkpoints fail cleanly and the save is untouched', () => {
    const LIMIT = 5242880;
    for (const room of [500, 2300]) {
      const d = disk(new Map(Object.entries(large(LIMIT - V2.length - room).storage)), LIMIT), before = legacy(d.map); events.length = 0;
      play(d, true); assert.equal(legacy(d.map), before); assert.ok(events.some(([n, e]) => n === 'save-failed' && e.code === 'quota')); assert.equal(events.filter(([n]) => n === 'saved').length > 0, room > 1500);
      assert.equal(readAsGame(d.map).xp, 1200);
    }
  });
  test('a backup with the expedition attached: 5.1 restores all of the old progress and ignores the rest', () => {
    const d = disk(new Map(Object.entries(JSON.parse(fs.readFileSync(path.join(dir, 'mid-progress.json'), 'utf8')).storage))); play(d);
    const old = readAsGame(d.map).store, backup = plain(old.exportAll()), section = store(d).export(), both = plain(Checkpoint.attachToBackup(backup, section));
    const a = readAsGame(new Map()).store, b = readAsGame(new Map()).store; assert.equal(a.importAny(backup).ok, true); assert.equal(b.importAny(both).ok, true); assert.deepEqual(plain(b.exportAll()), plain(a.exportAll()));
    const e = store(disk()); e.load(); assert.equal(e.import(Checkpoint.sectionOf(both)).ok, true); assert.equal(Checkpoint.sectionOf(backup), null, 'an old backup has no expedition');
  });
  /* Runs until fn() is true. Checks on every frame that the height never jumps. */
  const until = (s, fn, limit = 120, dt = 1 / 60) => { let last = s.place().elevation, t = 0; while (!fn()) { assert.ok(t < limit, 'took over ' + limit + ' s in ' + s.scenes.scene()); s.tick(dt); t += dt; const e = s.place().elevation; assert.ok(Math.abs(e - last) <= 100 * dt + .01, 'height jumped ' + (e - last)); last = e; } return t; };
  const where = s => s.scenes.scene();
  /* Puts the ship in the air over a place, holding, as if it had flown there. */
  function over(s, lat, lon, bearing, altitude = 30) { s.go('ascent'); const st = s.state(); st.n = core.fromLatLon(lat, lon); st.h = core.turnHeading(st.n, core.tangent(st.n, [0, 1, 0]), bearing * Math.PI / 180); st.altitude = altitude; s.go('descent'); s.hold(); run(s, 1.5); }
  test('session: walk, board, climb to orbit, descend and land in one continuous height, with every refusal explained', () => {
    const d = disk(), s = begin(d); s.start(); assert.equal(s.go('orbit').reason, 'Take off first.'); s.go('surface'); assert.ok(s.place().toRamp < 1); s.input.pulse('moveForward', 5); run(s, 5.5);
    assert.match(s.go('bridge').reason, /^The ramp is \d+ m away/); s.input.turnStep(1, Math.PI); s.input.pulse('moveForward', 5); run(s, 5.5); assert.equal(s.go('bridge').ok, true); assert.deepEqual(plain(s.state().n), plain(s.ship().n));
    const from = s.state().n.slice(); assert.equal(s.go('ascent').ok, true); until(s, () => s.goal() === null); assert.equal(where(s), 'ascent'); assert.ok(core.clearance(s.world, s.state()) > 19); assert.equal(s.go('orbit').reason, 'Climb to 320 m first.');
    s.climb(); until(s, () => where(s) === 'orbit'); until(s, () => s.goal() === null); assert.ok(Math.abs(s.place().elevation - 360) < 1); assert.deepEqual(plain(s.state().n), from, 'straight up');
    s.go('descent'); until(s, () => s.goal() === null); assert.equal(where(s), 'descent'); assert.equal(s.landing().ok, true, s.landing().text); assert.equal(s.land().ok, true); until(s, () => where(s) === 'bridge');
    assert.ok(s.state().impactSpeed <= 1.5); assert.equal(s.ship().state, 'landed'); assert.ok(s.place().toShip < 1); assert.equal(core.landingCheck(s.world, s.ship().n, s.ship().h).ok, true); assert.equal(s.state().recoveries, 0);
    const n = plain(s.ship().n); s.destroy(); const again = begin(d); again.start(); assert.equal(where(again), 'bridge'); assert.deepEqual(plain(again.ship().n), n); assert.equal(again.go('surface').ok, true); assert.ok(again.place().toRamp < 1);
  });
  test('session: holding Climb leaves for orbit by hand, letting go holds the height, Descend comes back', () => {
    const s = begin(disk()); s.start(); s.go('ascent'); for (let i = 0; i < 40 && where(s) !== 'orbit'; i++) { s.input.pulse('rise', 1); run(s, 1); } assert.equal(where(s), 'orbit');
    run(s, 4); const e = s.place().elevation; run(s, 5); assert.ok(Math.abs(s.place().elevation - e) < .01, 'holds'); for (let i = 0; i < 40 && where(s) !== 'descent'; i++) { s.input.pulse('fall', 1); run(s, 1); } assert.equal(where(s), 'descent'); assert.ok(s.place().elevation < 281);
    s.input.pulse('fall', 60); run(s, 60); assert.equal(where(s), 'descent', 'Descend alone never touches the ground'); assert.ok(core.clearance(s.world, s.state()) > 1.5); s.destroy();
  });
  test('session: water and steep ground refuse Land with the reason, and the go-around climbs away', () => {
    let s = begin(disk()), wet, steep; for (let lon = -180; lon < 180; lon += 3) { const c = core.fromLatLon(-20, lon); if (!wet && s.world.height(c) < -8) wet = lon; if (!steep && s.world.height(c) > 3 && s.world.slope(c) > .6) steep = lon; }
    for (const [lon, id, text] of [[wet, 'feet-wet', 'A landing foot would stand in water.'], [steep, 'tilt', 'The ground is too steep for the ship.']]) {
      s.destroy(); s = begin(disk()); s.start(); over(s, -20, lon, 0); events.length = 0; const r = s.land(); assert.equal(r.ok, false); assert.equal(r.reason, text); assert.equal(s.landing().reason, id); assert.ok(s.landing().near || s.landing().hint); assert.equal(s.goal(), null);
      const before = s.place().elevation; assert.equal(s.around().ok, true); assert.equal(where(s), 'ascent'); until(s, () => s.goal() === null); assert.ok(s.place().elevation > before); assert.ok(core.clearance(s.world, s.state()) > 39);
    }
    s.destroy();
  });
  test('session: the turn hint and the nearest safe spot lead to a landing the player flies', () => {
    const s = begin(disk()); s.start(); over(s, 13.453125, -152.6640625, 157); assert.equal(s.landing().reason, 'ramp'); assert.match(s.landing().hint.text, /turn left 64°, give or take 48°/); assert.equal(s.face(), true); run(s, 2); assert.equal(s.landing().ok, true, s.landing().text);
    assert.equal(s.land().ok, true); until(s, () => where(s) === 'bridge'); const at = core.latLon(s.ship().n); assert.ok(Math.abs(at.lon + 152.664) < .05); s.destroy();
    const u = begin(disk()); u.start(); over(u, 16.5, 5.015625, 260); assert.equal(u.landing().ok, false); assert.equal(u.landing().hint, null); assert.match(u.landing().near.text, /^Nearest safe spot \d+ m, bearing \d+°/); const n = plain(u.state().n); run(u, 1); assert.deepEqual(plain(u.state().n), n, 'nothing snaps'); u.destroy();
  });
  test('session: Land is checked again with the real touchdown speeds, and moving or climbing stops it', () => {
    const s = begin(disk()); s.start(); over(s, 15.390625, 5.015625, 260); assert.equal(s.land().ok, true); run(s, 1); s.input.pulse('rise', .2); run(s, .5); assert.equal(s.goal(), null); assert.equal(where(s), 'descent'); run(s, 1);
    assert.equal(s.land().ok, true); until(s, () => s.place().altitude < .3); s.state().vel = s.state().h.map(x => x * 6); events.length = 0; until(s, () => where(s) !== 'descent'); assert.equal(where(s), 'ascent'); assert.match(events.find(([e, x]) => e === 'action' && x.name === 'land')[1].result.reason, /sideways.*Climbing away/); assert.equal(s.ship().state, 'orbit'); until(s, () => s.goal() === null); s.destroy();
  });
  test('session: pausing while walking, turning or flying stops all motion, and a reload opens the exact pose', () => {
    for (const flying of [false, true]) for (const dt of [1 / 60, .05]) {
      const d = disk(), s = begin(d); s.start(); if (flying) { over(s, 15.390625, 5.015625, 260, 80); s.input.pulse('moveForward', 5); s.input.pulse('rise', 5); } else { s.go('surface'); s.input.pulse('moveForward', 1); s.input.pulse('run', 1); }
      run(s, .5, dt); s.act('pause'); const pose = plain([s.state().n, s.state().h, s.state().altitude]); run(s, 1, dt); assert.deepEqual(plain([s.state().n, s.state().h, s.state().altitude]), pose); s.destroy();
      const again = begin(d); again.start(); assert.equal(where(again), flying ? 'descent' : 'surface'); run(again, 2, dt); assert.deepEqual(plain([again.state().n, again.state().h]), pose.slice(0, 2)); assert.ok(Math.abs(again.state().altitude - pose[2]) < 1e-9, 'altitude ' + (again.state().altitude - pose[2]));
      again.input.pulse('moveForward', 1); run(again, .4, dt); assert.equal(again.save('pagehide').ok, true); const cut = plain(again.state().n); const third = begin(d); third.start(); run(third, 1, dt); assert.deepEqual(plain(third.state().n), cut, 'also when it was closed without a pause');
    }
  });
  test('session: a core with a missing file is not used as the planet', () => { const half = { ...core }; delete half.CONTRACT; const d = disk(), s = begin(d, { core: half }); assert.equal(s.start().fallbackCore, true); s.pin(); assert.equal(d.writes.length, 0); });
  test('session: the first parking place passes the core landing check', () => { const s = begin(disk()); s.start(); assert.equal(core.landingCheck(s.world, s.ship().n, s.ship().h).ok, true); });
  test('session: closing the app in mid-descent reopens at the same height, holding, with nothing lost', () => {
    const d = disk(), s = begin(d); s.start(); s.pin('Before'); over(s, 15.390625, 5.015625, 260, 150); s.go('descent'); s.input.pulse('fall', 1); run(s, 1); assert.equal(s.save('test').ok, true); const e = s.place().elevation; s.destroy();
    const again = begin(d); assert.equal(again.start().resumed, true); assert.equal(where(again), 'descent'); run(again, 3); assert.ok(Math.abs(again.place().elevation - e) < 1e-6); assert.equal(again.markers()[0].label, 'Before');
  });
  test('session: a straight climb, a hold, a descent and an orbit hold are all changes worth saving', () => {
    const again = d => { const t = begin(d); assert.equal(t.start().resumed, true); return t; }, same = (d, e, what) => { const t = again(d); assert.ok(Math.abs(t.place().elevation - e) < 1e-9, what + ': ' + t.place().elevation + ' for ' + e); run(t, 1); assert.ok(Math.abs(t.place().elevation - e) < 1e-6, what + ' then drifted'); t.destroy(); };
    const d = disk(), s = begin(d); s.start(); s.go('ascent'); until(s, () => s.place().altitude > 10); s.input.pulse('rise', 30); until(s, () => s.place().altitude > 35); s.act('pause'); same(d, s.place().elevation, 'climb');
    s.resume(); s.climb(); until(s, () => where(s) === 'orbit' && s.goal() === null); run(s, 21); same(d, s.place().elevation, 'orbit hold, by the timed save'); assert.ok(s.place().elevation > 359.9);
    s.input.pulse('fall', 2); run(s, 1); s.act('pause'); same(d, s.place().elevation, 'descent'); s.resume(); s.input.pulse('fall', .5); run(s, .5); assert.equal(s.save('pagehide').unchanged, undefined); same(d, s.place().elevation, 'closed while sinking'); s.destroy();
  });
  test('session: in a reopened flight, each command alone counts as a change', () => {
    const d = disk(), s = begin(d); s.start(); s.go('ascent'); until(s, () => s.goal() === null); s.act('pause'); s.destroy(); const t = begin(d); t.start(); assert.equal(t.climb().ok, true); until(t, () => where(t) === 'orbit' && t.goal() === null); run(t, 11); t.destroy();
    let u = begin(d); assert.equal(u.start().resumed, true); assert.ok(u.place().elevation > 359.9, 'climb: ' + u.place().elevation); assert.equal(u.go('descent').ok, true); until(u, () => u.goal() === null); run(u, 11); const low = u.place().elevation; u.destroy(); u = begin(d); u.start(); assert.ok(Math.abs(u.place().elevation - low) < 1e-6, 'descent'); assert.equal(u.around().ok, true); until(u, () => u.goal() === null); run(u, 11); const up = u.place().elevation; assert.ok(up > low + 20); u.destroy(); u = begin(d); u.start(); assert.ok(Math.abs(u.place().elevation - up) < 1e-6, 'go around'); u.destroy();
  });
  test('session: an idle tab opened on any part of a flight writes nothing, even just off the ground', () => {
    for (const altitude of [.3, 35, 360]) { const d = disk(), s = begin(d); s.start(); s.go('ascent'); s.hold(); s.state().altitude = altitude; s.act('pause'); assert.equal(s.save('x').ok, true); s.destroy(); const looking = begin(d); looking.start(); assert.ok(Math.abs(looking.state().altitude - altitude) < 1e-9); d.writes.length = 0; run(looking, 25); looking.pause('hidden'); assert.equal(looking.save('hidden').unchanged, true); assert.equal(d.writes.length, 0, 'at ' + altitude + ' m');
      looking.resume(); looking.input.pulse('rise', 1); run(looking, 2); assert.equal(looking.save('x').unchanged, undefined, 'flying it is a change'); looking.destroy(); }
  });
  test('session: an obstacle on the way out refuses Land in words, and the hint leads past it', () => {
    const s = begin(disk()); s.start(); over(s, 13.453125, -152.6640625, 97); assert.equal(s.landing().ok, true); s.setObstacles([{ id: 'boulder', n: core.behindShip(s.world, s.state(), 8.35).n, radius: .8 }]); assert.equal(s.land().reason, 'Something stands in the way out.'); assert.equal(s.landing().reason, 'obstacle'); assert.ok(s.landing().hint); assert.equal(s.face(), true); run(s, 3); assert.equal(s.land().ok, true); until(s, () => where(s) === 'bridge'); s.destroy();
  });
  test('session: the parked ship is solid from every side, at every frame rate, and the way in stays open', () => {
    const s = begin(disk()); s.start(); s.go('surface'); const G = core, w = s.world, ship = s.ship(), q = G.shipFrame(w, ship.n, ship.h, 0, true), right = q.right, d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const spot = (x, z) => G.unit([0, 1, 2].map(i => q.origin[i] + right[i] * x - q.forward[i] * z)), local = () => { const e = G.eye(w, s.state()).map((v, i) => v - q.origin[i]); return [d(e, right), d(e, q.up), -d(e, q.forward)]; };
    for (const dt of [1 / 60, .25]) for (let b = 0; b < 360; b += 15) for (const aim of [[0, 0], [4, 2], [-7, 3], [0, -6]]) { const a = b * Math.PI / 180, n = spot(aim[0] + 14 * Math.sin(a), aim[1] + 14 * Math.cos(a)), m = spot(...aim), st = s.state(); if (G.insideShip(w, ship, n)) continue; st.n = n; st.h = G.turnHeading(n, G.tangent(n, [0, 1, 0]), G.turnToward(n, G.tangent(n, [0, 1, 0]), m)); st.vel = [0, 0, 0]; st.mode = 'walk'; s.input.pulse('moveForward', 6); s.input.pulse('run', 6);
      for (let i = 0; i < 3 / dt; i++) { s.tick(dt); const [x, y, z] = local(); assert.ok(!(Math.abs(x) < 3 && Math.abs(z) < 5) && !(Math.abs(x) < 6.1 && z > -3.92 && z < 5.2), 'in the hull at ' + [x, z]); assert.equal(G.insideShip(w, ship, st.n), false); assert.equal(G.insideShip(w, ship, st.safe.n), false); assert.ok(Math.abs(d(st.n, st.h)) < 1e-9 && Math.abs(d(st.n, st.vel)) < 1e-9); } s.input.release(); run(s, .5); }
    s.state().n = spot(0, 11); s.state().h = G.tangent(s.state().n, ship.h); s.input.release(); s.input.pulse('moveForward', 2); run(s, 2.5); assert.ok(local()[2] < 5.7 && local()[2] > 5, 'up to the stern door: ' + local()[2]); assert.equal(s.go('bridge').ok, true); s.destroy();
  });
  test('session: Track ship leads round the hull to the ramp from anywhere, poles and antipode included', () => {
    const s = begin(disk()); s.start(); assert.equal(s.guide(), null); assert.equal(s.track().ok, false); s.go('surface'); assert.equal(s.canBoard(), true); const G = core, w = s.world, ship = s.ship();
    for (let b = 0; b < 360; b += 30) { const n = G.arc(ship.n, G.turnHeading(ship.n, ship.h, b * Math.PI / 180), 18 / 480), st = s.state(); st.n = n; st.h = G.tangent(n, [0, 1, 0]); st.vel = [0, 0, 0]; for (let k = 0; k < 60 && !(s.place().toRamp < 2); k++) { assert.equal(s.track().ok, true); run(s, 2); s.input.pulse('moveForward', Math.min(1, s.place().toRamp / 6)); run(s, 1.3); } assert.ok(s.place().toRamp < 2, 'from ' + b + ': ' + s.place().toRamp); assert.equal(s.canBoard(), true); }
    for (const n of [[0, 1, 0], [0, -1, 0], ship.n.map(x => -x)]) { const st = s.state(); st.n = n.slice(); st.h = G.tangent(n, [0, 0, 1]); st.vel = [0, 0, 0]; events.length = 0; const g = s.guide(); assert.ok(Number.isFinite(g.turn) && Math.abs(g.turn) <= Math.PI + 1e-9); assert.match(g.text, /^Ship ramp \d+ m, (turn (left|right) \d+°|straight ahead)\.$/); assert.equal(s.canBoard(), false); s.act('mode'); assert.equal(where(s), 'surface', 'M tracks'); assert.equal(events.find(([e]) => e === 'action')[1].name, 'track'); run(s, 2.2); assert.ok(Math.abs(s.guide().turn) < .01, 'faces it: ' + s.guide().turn); }
    s.destroy();
  });
  test('session: an old checkpoint inside the hull opens at the ramp', () => {
    const d = disk(), s = begin(d); s.start(); s.go('surface'); s.state().n = s.ship().n.slice(); s.input.pulse('turnLeft', .1); run(s, .2); s.act('pause'); s.destroy(); const t = begin(d); assert.equal(t.start().resumed, true); assert.equal(core.insideShip(t.world, t.ship(), t.state().n), false); assert.equal(t.canBoard(), true); t.destroy();
  });
  test('session: the clock is saved on pause and every 30 s once the player has acted, never by a tab that only looks', () => {
    const d = disk(), s = begin(d); s.start(); s.go('surface'); run(s, 1); s.save('x'); d.writes.length = 0; run(s, 25); assert.equal(d.writes.length, 0, 'standing still is not written every 10 s'); run(s, 10); assert.ok(d.writes.length > 0); run(s, 3); s.act('pause'); const t0 = s.state().time; assert.equal(s.save('pagehide').unchanged, true, 'nothing new after the pause'); s.destroy();
    const t = begin(d); t.start(); assert.equal(t.state().time, t0); d.writes.length = 0; run(t, 65); t.act('pause'); assert.equal(t.save('hidden').unchanged, true); assert.equal(d.writes.length, 0); t.destroy();
  });
  test('session: the approach says how the feet, ramp and hull stand', () => {
    const s = begin(disk()); s.start(); over(s, 13.453125, -152.6640625, 97); s.tick(1 / 60); assert.deepEqual(plain(s.landing().gear), { feet: ['ok', 'ok', 'ok', 'ok'], ramp: 'ok', hull: 'ok', text: 'All four feet and the ramp fit.' });
    const r = begin(disk()); r.start(); over(r, 13.453125, -152.6640625, 157); r.tick(1 / 60); assert.equal(r.landing().gear.ramp, 'bad'); assert.equal(r.landing().gear.hull, 'unknown'); s.setObstacles([{ radius: -1 }]); assert.match(s.land().reason, /damaged/); assert.equal(s.landing().near.n, null); s.destroy(); r.destroy();
  });
  test('session: a CC-02 checkpoint made in flight, or down on refused ground, opens safely in the air', () => {
    for (const [scene, mode, altitude] of [['orbit', 'fly', 600], ['descent', 'fly', 90], ['descent', 'walk', 0]]) { const d = disk(), s = begin(d); s.start(); const r = plain(s.record()); s.destroy(); Object.assign(r, { scene, mode }); r.ship.state = 'orbit'; Object.assign(r.core.state, { mode, altitude }); d.map.set(A, Checkpoint._seal(r, 9, 'x'));
      const again = begin(d); assert.equal(again.start().resumed, true); run(again, 8); assert.equal(where(again), scene === 'descent' && mode === 'walk' ? 'descent' : scene); assert.equal(again.state().mode, 'fly'); assert.ok(core.clearance(again.world, again.state()) > (altitude ? altitude - 15 : 18)); again.destroy(); }
  });
  test('session: Back pauses and saves, then saves and leaves; a failed save keeps the page open', () => {
    const d = disk(), s = begin(d); s.start(); s.go('surface'); events.length = 0; assert.equal(s.back(), true); assert.equal(s.scenes.status(), 'pause'); assert.equal(events.filter(([n]) => n === 'saved').length, 1);
    s.resume(); s.input.pulse('moveForward', 1); run(s, 1.5); s.back(); s.markers().push({ id: 'late', n: s.state().n.slice() }); d.fail = () => { throw new Error('full'); }; assert.equal(s.back(), true); assert.ok(events.some(([n]) => n === 'leave-blocked')); assert.ok(!events.some(([n]) => n === 'leave')); s.back(); assert.ok(events.some(([n]) => n === 'leave'));
  });
  test('session: another tab taking over pauses this one, and import stops the old session from saving over it', () => {
    const d = disk(), win = target(), s = begin(d, { window: win }); s.start(); s.go('surface'); const other = begin(d); other.start(); other.pin('Theirs'); events.length = 0;
    win.fire('storage', { key: B }); assert.ok(events.some(([n]) => n === 'conflict')); assert.equal(s.scenes.paused(), true); assert.equal(s.resume(), false); assert.equal(s.takeOver().ok, true); assert.equal(s.resume(), true);
    const file = plain(other.export()); assert.equal(s.import(file).ok, true); assert.equal(s.save('pagehide').code, 'not-started'); assert.equal(begin(d).store.load().record.markers[0].label, 'Theirs');
  });
  test('session: a tab that only looked writes nothing when it closes, so it cannot stop the tab in use', () => {
    const d = disk(), s = begin(d); s.start(); s.go('surface'); s.pin(); const looking = begin(d); looking.start(); run(looking, 2); d.writes.length = 0;
    assert.equal(looking.save('pagehide').unchanged, true); assert.equal(d.writes.length, 0); s.pin(); assert.equal(s.store.conflicted(), false); assert.equal(looking.save('pagehide').unchanged, true); assert.equal(begin(d).store.load().record.markers.length, 2);
  });
  test('session: a saved world the core refuses is reported and left alone', () => {
    const d = disk(), s = begin(d); s.start(); s.pin(); const r = plain(s.record()); r.core.state.world.radius = 500; s.destroy(); const raw = Checkpoint._seal(r, 9, 'x'); d.map.set(B, raw);
    const again = begin(d); assert.equal(again.start().code, 'core-refused'); again.save('pagehide'); assert.equal(again.tick(.1), null); assert.equal(d.map.get(B), raw);
  });
}
test('session: without the core there is a practice ball that never writes to storage', () => {
  const d = disk(), s = Session.create({ core: undefined, storage: d }); const r = s.start(); assert.equal(r.fallbackCore, true); assert.equal(r.saving, false);
  s.go('surface'); s.input.pulse('moveForward', 2); const n = s.state().n.slice(); run(s, 2); assert.notDeepEqual(s.state().n, n); s.act('pause'); s.back(); assert.equal(d.writes.length, 0);
});
test('host page: plain scripts in load order, no modules, no network, and the main save is never named', () => {
  const html = fs.readFileSync(path.join(root, 'game/genesis/index.html'), 'utf8'), src = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  if (core) { const need = [...fs.readFileSync(coreDir, 'utf8').matchAll(/require\('\.\/([\w-]+\.js)'\)/g)].map(m => 'core/' + m[1]); assert.deepEqual(src.filter(f => f.startsWith('core/') && f !== 'core/fast.js'), [...need, 'core/index.js'], 'the page loads the files core/index.js asks for'); assert.ok(src.indexOf('core/fast.js') < 0 || src.indexOf('core/fast.js') > src.indexOf('core/patches.js'), 'the optional fast paths load after the code they copy'); }
  for (const f of src) if (core || !f.startsWith('core/')) assert.ok(fs.existsSync(path.join(root, 'game/genesis', f)), f);
  assert.ok(src.indexOf('core/index.js') < src.indexOf('host/session.js')); assert.doesNotMatch(html, /type="module"|https?:|save-store\.js"/);
  for (const f of fs.readdirSync(host).filter(f => f.endsWith('.js'))) { const code = fs.readFileSync(path.join(host, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); assert.doesNotMatch(code, /vector-guild-save|VGSave|fetch\(|(?<![.\w])import\s*\(|^export |https?:/m, f); }
});
console.log('PASS: ' + count + ' genesis host tests.');
