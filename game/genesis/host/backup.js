/* Genesis host: the expedition inside the full game backup (defect K1). NOT WIRED IN. window.GenesisHost.Backup, or
   require() in Node. Load host/checkpoint.js first. See docs/genesis/audits/M6-save-k.md for the calling lines.

     gather(storage)                 -> { ok, keys: { slotKey: raw }, section, skipped: [{ key, why }] }
     restore(storage, bundle, opts)  -> { ok, written: [keys], refused: [{ key, code, reason }], code, reason }
     describe(bundle)                -> { ok, hasExpedition, text, ... }

   Only the two genesis-expedition-v1 slots (and a kept- copy of damaged bytes) are ever touched. The 5.1 keys are
   never read, written or removed. `section` is the ordinary export wrapper, for the backup's top-level `genesis` field
   (Checkpoint.attachToBackup), so the expedition page can also open a map backup with "Open a file".
   restore() accepts a gather() result, a section, or a whole backup with `genesis`. Every check runs before the first
   write; one refusal means nothing is written. opts: { world, check(record) -> reason|null, dryRun }. */
(function (root, factory) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports, H = root.GenesisHost || {};
  var api = factory(node ? require('./checkpoint.js') : H.Checkpoint);
  if (node) module.exports = api;
  else { root.GenesisHost = H; H.Backup = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Checkpoint) {
'use strict';
var SLOTS = Checkpoint.SLOTS;
var WHY = {
  'foreign-key': 'This backup asks to change something that is not an expedition. Nothing was changed.',
  damaged: 'The expedition in this backup is incomplete or damaged. Nothing was changed.',
  'newer-version': 'The expedition in this backup needs a newer version of the game. Nothing was changed.',
  'newer-stored': 'The expedition on this device was saved by a newer version of the game. Nothing was changed.',
  'world-mismatch': 'The expedition in this backup belongs to a different version of the planet. Nothing was changed.',
  'stored-other-world': 'The expedition on this device belongs to a different version of the planet. Nothing was changed.',
  refused: 'The expedition in this backup could not be opened. Nothing was changed.',
  'too-large': 'The expedition in this backup is too large to store. Nothing was changed.',
  unavailable: 'This device is not allowing the game to store progress. Nothing was changed.',
  'no-room-for-copy': 'There is no room to keep a copy of the data already here, so nothing was changed.',
  quota: 'This device is out of space, so the expedition was not restored.',
  'not-verified': 'The restored expedition could not be confirmed.'
};
function isObject(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
function sameWorld(a, b) { return a.planetId === b.planetId && a.seed === b.seed && a.generatorVersion === b.generatorVersion; }
function read(storage) {
  try {
    if (!storage) return null;
    return SLOTS.map(function (k) { var o = Checkpoint._open(storage.getItem(k)); o.key = k; return o; });
  } catch (e) { return null; }
}
/* The slot Checkpoint would load: highest seq among the readable ones, the first on a tie. */
function topOf(slots) { var top = null; slots.forEach(function (x) { if (x.record && (!top || x.seq > top.seq)) top = x; }); return top; }
/* wrap() stamps format 1; a newer record keeps its own number, so an old build says "needs a newer version". */
function sectionFor(record) { var s = Checkpoint.wrap(record); if (Number.isInteger(record.v) && record.v > s.v) s.v = record.v; return s; }

function gather(storage) {
  var slots = read(storage);
  if (!slots) return { ok: false, code: 'unavailable', keys: {}, section: null, skipped: [], reason: 'The expedition could not be read, so it is not in this backup.' };
  var top = topOf(slots), keys = {}, skipped = [];
  slots.forEach(function (x) { if (x.state === 'damaged') skipped.push({ key: x.key, why: 'damaged' }); });
  if (top) keys[top.key] = top.raw;
  /* Only damaged data: the backup is made without it and the caller must say so. */
  var lost = !top && skipped.length > 0;
  return { ok: !lost, code: lost ? 'damaged' : null, keys: keys, section: top ? sectionFor(top.record) : null, skipped: skipped,
    reason: lost ? 'The expedition on this device could not be read, so it is not in this backup.' : null };
}

/* -> { none: true } | { record } | { refused: [{key, code, reason}] } */
function unpack(bundle) {
  var refused = [], best = null;
  function no(key, code) { refused.push({ key: key, code: code, reason: WHY[code] }); }
  if (!isObject(bundle)) { no(null, 'damaged'); return { refused: refused }; }
  if (bundle.genesis !== undefined) bundle = bundle.genesis;
  else if (bundle.v === 2 && isObject(bundle.realms)) return { none: true }; /* a 5.1 backup with no expedition */
  if (!isObject(bundle)) { no(null, 'damaged'); return { refused: refused }; }
  if (bundle.keys !== undefined) {
    if (!isObject(bundle.keys)) { no(null, 'damaged'); return { refused: refused }; }
    Object.keys(bundle.keys).forEach(function (k) {
      if (SLOTS.indexOf(k) < 0) return no(k, 'foreign-key');
      var o = Checkpoint._open(bundle.keys[k]);
      if (o.state === 'newer') return no(k, 'newer-version');
      if (o.state !== 'good') return no(k, 'damaged');
      if (!best || o.seq > best.seq) best = { seq: o.seq, record: o.record, key: k };
    });
    if (!best && !refused.length) { if (!bundle.section) return { none: true }; bundle = bundle.section; }
  }
  if (!best && !refused.length) {
    var got = Checkpoint.unwrap(bundle);
    if (!got.ok) no(null, got.code === 'newer-version' ? 'newer-version' : 'damaged'); else best = { record: got.record, key: null };
  }
  return refused.length ? { refused: refused } : { record: best.record, key: best.key };
}

function result(ok, written, refused) { var f = refused[0]; return { ok: ok, written: written, refused: refused, code: f ? f.code : null, reason: f ? f.reason : null }; }
function restore(storage, bundle, opts) {
  var o = opts || {}, got = unpack(bundle);
  if (got.none) return result(true, [], []);
  if (got.refused) return result(false, [], got.refused);
  function refuse(code, key, reason) { return result(false, [], [{ key: key || got.key, code: code, reason: reason || WHY[code] }]); }
  var record = got.record;
  if (o.world && !sameWorld(record, o.world)) return refuse('world-mismatch');
  if (o.check) {
    var said; try { said = o.check(record); } catch (e) { said = WHY.refused; }
    if (said) return refuse('refused', null, typeof said === 'string' ? said : WHY.refused);
  }
  var slots = read(storage);
  if (!slots) return refuse('unavailable');
  var top = topOf(slots);
  if (slots.some(function (x) { return x.state === 'newer'; })) return refuse('newer-stored');
  if (top && !sameWorld(top.record, record)) return refuse('stored-other-world');
  /* One write, into the slot that does not hold the newest good record, with the next sequence number: the previous
     expedition stays in the other slot, a torn write leaves it in charge, and open tabs notice the change. */
  var at = top && top === slots[0] ? 1 : 0, target = slots[at], key = SLOTS[at];
  var text = Checkpoint._seal(record, (top ? top.seq : 0) + 1, 'restore-' + Math.random().toString(36).slice(2, 8));
  if (text.length > Checkpoint.MAX_CHARS) return refuse('too-large');
  if (o.dryRun) return result(true, [], []);
  var written = [];
  if (target.state === 'damaged') {
    var copy = Checkpoint.KEY + ':kept-unreadable-' + Checkpoint.wrap(target.raw).sum;
    try { if (storage.getItem(copy) !== target.raw) { storage.setItem(copy, target.raw); if (storage.getItem(copy) !== target.raw) throw new Error(); written.push(copy); } }
    catch (e) { return refuse('no-room-for-copy', key); }
  }
  try { storage.setItem(key, text); } catch (e) { return result(false, written, [{ key: key, code: 'quota', reason: WHY.quota }]); }
  var back; try { back = storage.getItem(key); } catch (e2) { back = null; }
  if (back !== text) return result(false, written, [{ key: key, code: 'not-verified', reason: WHY['not-verified'] }]);
  written.push(key);
  return result(true, written, []);
}

function describe(bundle) {
  var got = unpack(bundle);
  if (got.none) return { ok: true, hasExpedition: false, text: 'No expedition in this backup.' };
  if (got.refused) return { ok: false, hasExpedition: true, code: got.refused[0].code, text: got.refused[0].reason };
  var r = got.record, pins = r.markers.length, minutes = Math.floor(r.t / 60), beat = typeof r.mission.beat === 'string' ? r.mission.beat : null;
  return { ok: true, hasExpedition: true, planetId: r.planetId, pins: pins, minutes: minutes, beat: beat,
    text: 'Includes the expedition: ' + minutes + ' min, ' + pins + (pins === 1 ? ' pin' : ' pins') + '.' };
}

return { gather: gather, restore: restore, describe: describe };
});
