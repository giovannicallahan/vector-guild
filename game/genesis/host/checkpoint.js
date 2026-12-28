/* Genesis host: crash-safe expedition checkpoints. window.GenesisHost.Checkpoint, or require() in Node.
   It uses its own localStorage keys and never reads, writes or removes vector-guild-save-v2 or -v1.

     genesis-expedition-v1:a, genesis-expedition-v1:b   two slots, written in turn
     genesis-expedition-v1:kept-...                      raw copies of slots set aside (unreadable, or another world)

   A slot is JSON { f: 'genesis-checkpoint', seq, by, sum, body }. body is the record as a JSON string, seq grows by one
   per write, by names the tab, sum covers seq, by and body. A save always replaces the OLDER slot and is read back, so
   a torn, truncated or refused write leaves the newest good slot alone. Loading takes the valid slot with the highest seq.

   Record v1: { v, planetId, seed, generatorVersion, n, h, mode, safeSpawn:{n,h}, ship, station, markers:[{id,n}],
     mission, scene, t }. Fields this build does not know are kept. n and h are unit vectors, h tangent to n.
   A record of another planet, seed or generator, or a newer format, is reported and locked: never regenerated, never
   overwritten, until the player exports it or calls setAside(). */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.GenesisHost = root.GenesisHost || {}; root.GenesisHost.Checkpoint = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
'use strict';
var KEY = 'genesis-expedition-v1', FORMAT = 'genesis-checkpoint', EXPORT = 'genesis-expedition', V = 1;
/* localStorage holds about 5 million characters for the whole game. Two slots of this size stay a small part of it. */
/* Accept full archived notebooks, including 120 long notes. The on-disk
   format, validation, existing keys and conflict checks are unchanged. */
var MAX_CHARS = 262144, MAX_MARKERS = 200, MODES = ['walk', 'skim', 'fly'];

function isObject(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
/* cyrb53: a 53-bit hash. It finds damage, not tampering. */
function hash(text) {
  var a = 0xdeadbeef, b = 0x41c6ce57;
  for (var i = 0; i < text.length; i++) { var c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16);
}
function vec(n) { return Array.isArray(n) && n.length === 3 && n.every(Number.isFinite); }
function unit(n) { return vec(n) && Math.abs(Math.hypot(n[0], n[1], n[2]) - 1) < 1e-6; }
function pose(p) { return isObject(p) && unit(p.n) && unit(p.h) && Math.abs(p.n[0] * p.h[0] + p.n[1] * p.h[1] + p.n[2] * p.h[2]) < 1e-6; }
/* JSON turns NaN and Infinity into null, which would hide a broken simulation inside a valid file. */
function finite(x, depth) {
  if (typeof x === 'number') return Number.isFinite(x);
  if (x && typeof x === 'object') { if (depth > 40) return false; for (var k in x) if (!finite(x[k], depth + 1)) return false; }
  return true;
}
/* The first thing wrong with a record, or null. */
function problem(r) {
  if (!isObject(r)) return 'not a record';
  if (r.v !== V) return 'format version ' + r.v;
  if (typeof r.planetId !== 'string' || !r.planetId) return 'planetId';
  if (!Number.isInteger(r.seed)) return 'seed';
  if (typeof r.generatorVersion !== 'string' || !r.generatorVersion) return 'generatorVersion';
  if (!pose(r)) return 'position or heading';
  if (MODES.indexOf(r.mode) < 0) return 'mode';
  if (!pose(r.safeSpawn)) return 'safeSpawn';
  if (r.ship !== null && !(isObject(r.ship) && unit(r.ship.n))) return 'ship';
  if (r.station !== null && !(isObject(r.station) && unit(r.station.n))) return 'station';
  var ids = {};
  if (!Array.isArray(r.markers) || r.markers.length > MAX_MARKERS || !r.markers.every(function (m) {
    if (!isObject(m) || typeof m.id !== 'string' || !m.id || ids['$' + m.id] || !unit(m.n)) return false;
    return (ids['$' + m.id] = true);
  })) return 'markers';
  if (!isObject(r.mission)) return 'mission';
  if (typeof r.scene !== 'string') return 'scene';
  if (!Number.isFinite(r.t) || r.t < 0) return 't';
  return finite(r, 0) ? null : 'a number that is not finite';
}
function sumOf(seq, by, body) { return hash(seq + '|' + by + '|' + body); }
function seal(record, seq, by) { var body = JSON.stringify(record); return JSON.stringify({ f: FORMAT, seq: seq, by: by, sum: sumOf(seq, by, body), body: body }); }
/* What one slot holds: { state: 'empty' | 'damaged' | 'newer' | 'good', seq, by, record, raw }. */
function open(raw) {
  if (raw === null || raw === undefined) return { state: 'empty', seq: 0, raw: null };
  var o, r;
  try { o = JSON.parse(raw); } catch (e) { return { state: 'damaged', seq: 0, raw: raw }; }
  if (!isObject(o) || o.f !== FORMAT || !Number.isSafeInteger(o.seq) || o.seq < 1 || typeof o.body !== 'string' || o.sum !== sumOf(o.seq, o.by, o.body)) return { state: 'damaged', seq: 0, raw: raw };
  try { r = JSON.parse(o.body); } catch (e2) { return { state: 'damaged', seq: 0, raw: raw }; }
  if (isObject(r) && Number.isInteger(r.v) && r.v > V) return { state: 'newer', seq: o.seq, by: o.by, record: r, raw: raw };
  return problem(r) ? { state: 'damaged', seq: 0, raw: raw } : { state: 'good', seq: o.seq, by: o.by, record: r, raw: raw };
}
function sameWorld(a, b) { return a.planetId === b.planetId && a.seed === b.seed && a.generatorVersion === b.generatorVersion; }
function clone(x) { return JSON.parse(JSON.stringify(x)); }
function memory() { var m = {}; return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; }

/* options: { storage, world: {planetId, seed, generatorVersion}, tab, window, onExternal(info) } */
function create(options) {
  var o = options || {}, storage = o.storage || null, world = o.world, tab = o.tab || Math.random().toString(36).slice(2, 10);
  var slots = [KEY + ':a', KEY + ':b'], known = 0, mark = '', conflict = false, off = null; /* mark: the stored text this tab last read or wrote; another tab's save changes it even at the same count */
  if (!world || typeof world.planetId !== 'string' || !Number.isInteger(world.seed) || typeof world.generatorVersion !== 'string') throw new Error('Checkpoint.create needs the world identity');

  function read(key) { try { return { ok: true, raw: storage.getItem(key) }; } catch (e) { return { ok: false }; } }
  function look() {
    var a = read(slots[0]), b = read(slots[1]);
    if (!storage || !a.ok || !b.ok) return null;
    var s = [open(a.raw), open(b.raw)], top = null;
    s.forEach(function (x) { if (x.record && (!top || x.seq > top.seq)) top = x; });
    return { slots: s, top: top, seq: top ? top.seq : 0 };
  }
  /* Why this build must not write over what is stored, or null. */
  function locked(top) {
    if (!top) return null;
    if (top.state === 'newer') return { ok: false, code: 'newer-version', record: clone(top.record), reason: 'This expedition was saved by a newer version of the game. Update to open it.' };
    if (!sameWorld(top.record, world)) return { ok: false, code: 'world-mismatch', record: clone(top.record), expected: clone(world), reason: 'This expedition belongs to a different version of the planet. It has not been changed.' };
    return null;
  }
  function load() {
    var s = look();
    if (!s) return { ok: false, code: 'unavailable', reason: 'This device is not allowing the game to store progress.' };
    known = s.seq; mark = s.top ? s.top.raw : ''; conflict = false;
    var lock = locked(s.top); if (lock) return lock;
    var damaged = s.slots.filter(function (x) { return x.state === 'damaged'; }).length;
    if (!s.top) return damaged ? { ok: false, code: 'damaged', reason: 'The saved expedition could not be read. The unreadable data is still on this device and has not been changed.' } : { ok: false, code: 'empty' };
    return { ok: true, record: clone(s.top.record), seq: s.top.seq, recovered: damaged > 0 };
  }
  function keep(raw, why) {
    var base = KEY + ':kept-' + why + '-' + hash(raw);
    try { if (storage.getItem(base) === raw) return true; storage.setItem(base, raw); return storage.getItem(base) === raw; } catch (e) { return false; }
  }
  function write(record, force) {
    var wrong = problem(record);
    if (wrong) return { ok: false, code: 'invalid', reason: wrong };
    if (!sameWorld(record, world)) return { ok: false, code: 'world-mismatch', reason: 'the record is for another world' };
    var s = look();
    if (!s) return { ok: false, code: 'unavailable', reason: 'This device is not allowing the game to store progress.' };
    var lock = locked(s.top); if (lock) return lock;
    if (!force && (conflict || (s.top ? s.top.raw : '') !== mark)) {
      conflict = true;
      return { ok: false, code: 'conflict', cleared: !s.top, record: s.top ? clone(s.top.record) : null, reason: 'The expedition changed in another tab.' };
    }
    /* The slot that does not hold the newest good record. */
    var at = s.top && s.top === s.slots[0] ? 1 : 0, target = s.slots[at], seq = Math.max(s.seq, known) + 1, text = seal(record, seq, tab);
    if (text.length > MAX_CHARS) return { ok: false, code: 'too-large', reason: 'The expedition record is too large to store.' };
    if (target.state === 'damaged') keep(target.raw, 'unreadable'); /* best effort; the good slot is not involved */
    try { storage.setItem(slots[at], text); } catch (e) {
      return { ok: false, code: 'quota', reason: s.top ? 'This device is out of space for saves. The last checkpoint is safe. Export the expedition to keep the latest steps.' : 'This device is out of space for saves, and nothing is stored yet. Export the expedition to keep it.' };
    }
    var back = read(slots[at]);
    if (!back.ok || back.raw !== text) return { ok: false, code: 'not-verified', reason: 'The checkpoint could not be confirmed. The last one is safe.' };
    known = seq; mark = text; conflict = false;
    return { ok: true, seq: seq, slot: at ? 'b' : 'a' };
  }
  /* Another tab wrote or cleared a slot. This tab stops writing until the player chooses reload (load()) or takeOver(). */
  function external(e) {
    if (e && e.key && slots.indexOf(e.key) < 0) return;
    if (e && e.storageArea && storage && e.storageArea !== storage) return;
    var s = look();
    if (!s || (s.top ? s.top.raw : '') === mark) return;
    conflict = true;
    if (typeof o.onExternal === 'function') o.onExternal({ cleared: !s.top, seq: s.seq, record: s.top ? clone(s.top.record) : null });
  }
  if (o.window && o.window.addEventListener) { o.window.addEventListener('storage', external); off = function () { o.window.removeEventListener('storage', external); }; }

  return {
    load: load,
    save: function (record) { return write(record, false); },
    /* The player chose this tab. The other tab's record stays in the second slot until the next save. */
    takeOver: function (record) { return write(record, true); },
    conflicted: function () { return conflict; },
    /* Moves an unreadable, newer or other-world expedition out of the slots, after a verified copy of each. */
    setAside: function () {
      var s = look(); if (!s) return { ok: false, code: 'unavailable' };
      for (var i = 0; i < 2; i++) if (s.slots[i].raw !== null && !keep(s.slots[i].raw, 'aside')) return { ok: false, code: 'quota', reason: 'There is no room to keep a copy, so nothing was changed.' };
      try { slots.forEach(function (k) { storage.removeItem(k); }); } catch (e) { return { ok: false, code: 'unavailable' }; }
      known = 0; mark = ''; conflict = false; return { ok: true };
    },
    export: function (record) {
      var s = record ? null : look(), r = record || (s && s.top && s.top.record);
      if (!r || (record && problem(record))) return null;
      return wrap(r);
    },
    import: function (file) {
      var got = unwrap(file); if (!got.ok) return got;
      if (!sameWorld(got.record, world)) return { ok: false, code: 'world-mismatch', reason: 'That expedition belongs to a different version of the planet. Nothing was changed.' };
      return write(got.record, true);
    },
    destroy: function () { if (off) off(); off = null; }
  };
}
/* The export section. On its own it is a file; inside a v2 backup it sits at the top level as `genesis`. */
function wrap(record) { var body = JSON.stringify(record); return { kind: EXPORT, v: V, sum: hash(body), body: body }; }
function unwrap(file) {
  var bad = { ok: false, code: 'not-an-expedition', reason: 'That file is not a complete expedition. Nothing was changed.' };
  if (!isObject(file) || file.kind !== EXPORT) return bad;
  if (Number.isInteger(file.v) && file.v > V) return { ok: false, code: 'newer-version', reason: 'That expedition needs a newer version of the game. Nothing was changed.' };
  if (file.v !== V || typeof file.body !== 'string' || file.sum !== hash(file.body)) return bad;
  var r; try { r = JSON.parse(file.body); } catch (e) { return bad; }
  return problem(r) ? bad : { ok: true, record: r };
}
/* 5.1 accepts a backup with an extra top-level field and drops that field on import (save-store.js tidyV2), so a backup
   made this way still restores all older progress in an older build. */
function attachToBackup(backup, section) { var out = clone(backup); if (section) out.genesis = section; return out; }
function sectionOf(backup) { return isObject(backup) && isObject(backup.genesis) ? backup.genesis : null; }

return { KEY: KEY, SLOTS: [KEY + ':a', KEY + ':b'], MAX_CHARS: MAX_CHARS, create: create, problem: problem, memory: memory,
  wrap: wrap, unwrap: unwrap, attachToBackup: attachToBackup, sectionOf: sectionOf, _seal: seal, _open: open };
});
