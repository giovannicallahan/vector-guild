/* Save format 2 (docs/SAVE-V2.md). One localStorage entry holds every realm's progress:
   { v: 2, seed, seeds?: { <packId>: seed }, intro, realms: { <packId>: <slice> }, meta?: <collection> }
   meta (since 2.1, docs/COLLECTION.md) is the global collection: stardust, figures, achievements.
   A slice is the 1.4.1 save object without its seed, with the pack's local mission ids.
   This module never normalises a slice: only the realm page that loaded a pack validates that pack's slice.
   The 1.x entry is read once for migration and is never deleted or rewritten.
   Every function is safe when localStorage is missing or throws. */
window.VGSave = (() => {
  'use strict';
  const KEY = 'vector-guild-save-v2', V1_KEY = 'vector-guild-save-v1';
  const isObject = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const clone = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  const validSeed = s => Number.isInteger(s) && s >= 0;
  /* New players get a random non-zero seed; tests pin it through window.VG_SEED (as in 1.4.1). */
  const newSeed = () => Number.isInteger(window.VG_SEED) ? window.VG_SEED : 1 + Math.floor(Math.random() * 2147483646);
  function storage() { try { return window.localStorage || null; } catch (e) { return null; } }
  function readRaw(key) { try { const s = storage(); return s ? s.getItem(key) : null; } catch (e) { return null; } }
  function write(data) {
    parsedRaw = parsed = null;
    try { const s = storage(); if (!s) return false; s.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
  }
  const isV2 = o => isObject(o) && o.v === 2 && isObject(o.realms) && Object.values(o.realms).every(isObject);
  const isV1 = o => isObject(o) && o.v === undefined && Array.isArray(o.solved) && Array.isArray(o.tools);
  /* A backup is only restored when every slice has the two lists a realm page needs to accept it (the same
     test isV1 applies to a 1.x file). The stored save is read with the lenient isV2, so it is never rejected. */
  const strings = a => Array.isArray(a) && a.every(x => typeof x === 'string');
  const isSlice = s => isObject(s) && strings(s.solved) && strings(s.tools);
  const isV2Backup = o => isV2(o) && Object.values(o.realms).every(isSlice);
  /* Per-realm seed overrides: only whole numbers >= 0 are kept. Most saves have none. */
  function tidySeeds(o) { const out = {}; if (isObject(o)) for (const [id, s] of Object.entries(o)) if (validSeed(s)) out[id] = s; return out; }
  /* The collection (2.1). Every known field is made safe; figure and achievement ids this build does not know,
     and fields a later build may add, are kept. Anything that is not an object becomes an empty collection. */
  const count = n => Number.isInteger(n) && n >= 0 ? n : 0;
  const unique = (a, ok) => Array.isArray(a) ? [...new Set(a.filter(ok))] : [];
  const isText = x => typeof x === 'string' && x !== '';
  /* Writing the key "__proto__" would swap an object's prototype instead of adding a key, so it is never kept. */
  const safeKey = id => id !== '__proto__';
  /* The daily review (2.3, game/daily.js, docs/COLLECTION.md "Daily review"). Kept only when the save has one, so an
     older save loads unchanged. day: the last local calendar day (whole days since 1970) whose review was paid, or
     null; streak: days in a row ending on that day; best: the longest streak; paid: the streak milestones already
     paid; at: {day, n} problems done on a day that is not finished yet; seen: {"<realm>:<mission>": day last asked}. */
  const dayNo = n => Number.isInteger(n) && n >= 0 && n < 1e7 ? n : null;
  function tidyDaily(d) {
    const day = dayNo(d.day), streak = day === null ? 0 : Math.max(1, count(d.streak)), seen = {};
    if (isObject(d.seen)) for (const [id, n] of Object.entries(d.seen).filter(e => safeKey(e[0]) && dayNo(e[1]) !== null).sort((x, y) => y[1] - x[1]).slice(0, 400)) seen[id] = n;
    const out = Object.assign(d, { day, streak, best: Math.max(count(d.best), streak), paid: unique(d.paid, n => Number.isInteger(n) && n > 0).sort((x, y) => x - y), seen });
    const at = isObject(d.at) && dayNo(d.at.day) !== null && (day === null || d.at.day > day) && Number.isInteger(d.at.n) && d.at.n > 0 && d.at.n < 100 ? { day: d.at.day, n: d.at.n } : null;
    /* right (4.4): how many of the problems done so far were answered right; daily review pays per right answer. */
    if (at && Number.isInteger(d.at.right) && d.at.right >= 0) at.right = Math.min(d.at.right, at.n);
    if (at) out.at = at; else delete out.at;
    return out;
  }
  function tidyMeta(m) {
    const src = isObject(m) ? clone(m) : {}, owned = {}, paid = {}, looks = {};
    if (Object.prototype.hasOwnProperty.call(src, 'resume')) {
      const r = src.resume;
      if (isObject(r) && typeof r.realm === 'string' && /^[a-z0-9]{1,40}$/.test(r.realm) && typeof r.mission === 'string' && /^(?:q[0-9]{2,4}[a-z]?|v(?:[1-9]|1[0-8]))$/.test(r.mission)) {
        src.resume = { realm: r.realm, mission: r.mission };
      } else delete src.resume;
    }
    if (isObject(src.daily)) src.daily = tidyDaily(src.daily); else delete src.daily;
    if (isObject(src.owned)) for (const [id, n] of Object.entries(src.owned)) if (safeKey(id) && Number.isInteger(n) && n > 0) owned[id] = n;
    if (isObject(src.paid)) for (const [id, p] of Object.entries(src.paid)) if (safeKey(id) && isObject(p)) paid[id] = { solved: unique(p.solved, isText), clean: unique(p.clean, isText), chapters: unique(p.chapters, n => Number.isInteger(n) && n >= 0) };
    if (isObject(src.looks)) for (const [id, l] of Object.entries(src.looks)) { const list = unique(l, isText); if (safeKey(id) && list.length) looks[id] = list; }
    return Object.assign(src, { v: 1, dust: count(src.dust), earned: count(src.earned), owned,
      equipped: isText(src.equipped) && Object.prototype.hasOwnProperty.call(owned, src.equipped) ? src.equipped : null,
      ach: unique(src.ach, isText), pulls: count(src.pulls), sinceRare: count(src.sinceRare), sinceLegend: count(src.sinceLegend), paid, drills: count(src.drills), looks });
  }
  /* A stored or imported v2 object, with only its top-level fields made safe. Slices are kept as they are.
     A save without a collection (2.0) stays without one until something is earned. */
  function tidyV2(o) {
    const d = { v: 2, seed: validSeed(o.seed) ? o.seed : 0, intro: o.intro === true, realms: clone(o.realms) }, seeds = tidySeeds(o.seeds);
    if (Object.keys(seeds).length) d.seeds = seeds;
    if (isObject(o.meta)) d.meta = tidyMeta(o.meta);
    return d;
  }
  /* A 1.x save becomes the linear algebra slice. Its seed moves to the top (missing means 0, the authored
     numbers). Review counts stored as bare integers (1.3) become {n, last: 0}, as 1.4 does on load. */
  function sliceFromV1(o) {
    const slice = clone(o); delete slice.seed; delete slice.v;
    if (isObject(slice.reviews)) for (const [id, r] of Object.entries(slice.reviews)) if (Number.isInteger(r) && r > 0) slice.reviews[id] = { n: Math.min(r, 999), last: 0 };
    return slice;
  }
  function fromV1(o) { return { v: 2, seed: validSeed(o.seed) ? o.seed : 0, intro: false, realms: { la: sliceFromV1(o) } }; }
  const fresh = () => ({ v: 2, seed: newSeed(), intro: false, realms: {} });
  /* The stored v2 object, or null when there is none or it cannot be read.
     Speed (4.4): the home page asks for slices a few hundred times per refresh. The text read from storage is
     compared with the text parsed last time, and only parsed again when it differs, so another tab's or page's
     write is still seen at once, while an unchanged save is parsed once. The cache is also dropped on a write and
     on the storage event. Callers get copies (realm, meta, exportAll), never the cached object itself. */
  let parsedRaw = null, parsed = null;
  function stored() {
    const raw = readRaw(KEY); if (raw === null) { parsedRaw = parsed = null; return null; }
    if (raw === parsedRaw && parsed) return parsed;
    try { const o = JSON.parse(raw); if (isV2(o)) { parsedRaw = raw; parsed = tidyV2(o); return parsed; } } catch (e) { /* fall through */ }
    /* Keep an unreadable entry aside instead of losing it when a new save is written. */
    try { const s = storage(); if (s && s.getItem(KEY + '-unreadable') === null) s.setItem(KEY + '-unreadable', raw); } catch (e) { /* ignore */ }
    return null;
  }
  let cache = null;
  /* Whole v2 object, migrating from 1.x or starting fresh when needed. Never throws. */
  function load() {
    let data = stored();
    if (!data) {
      let v1 = null; try { const raw = readRaw(V1_KEY); if (raw) v1 = JSON.parse(raw); } catch (e) { v1 = null; }
      data = isV1(v1) ? fromV1(v1) : fresh();
      write(data);
    }
    cache = data;
    return clone(data);
  }
  /* Latest copy: storage first (another page may have written), else what this page holds. */
  function current() { const s = stored(); if (s) { cache = s; return s; } return cache || (load(), cache); }
  function realm(id) { const d = current(); return Object.prototype.hasOwnProperty.call(d.realms, id) ? clone(d.realms[id]) : null; }
  /* Writes one realm's slice and leaves every other realm untouched. Returns false if it could not be stored. */
  function putRealm(id, slice) {
    const d = current(); d.realms[id] = clone(slice); cache = d;
    const ok = write(d);
    if (ok && isObject(slice) && Array.isArray(slice.solved) && slice.solved.length) askPersist();
    return ok;
  }
  /* The seed that decides a realm's numbers: its own override when it has one, else the global seed. */
  function seed(id) { const d = current(); return id !== undefined && d.seeds && Object.prototype.hasOwnProperty.call(d.seeds, id) && validSeed(d.seeds[id]) ? d.seeds[id] : d.seed; }
  const totalXp = () => Object.values(current().realms).reduce((n, s) => n + (Number.isFinite(s && s.xp) ? s.xp : 0), 0);
  const introSeen = () => current().intro === true;
  function setIntroSeen() { const d = current(); d.intro = true; cache = d; return write(d); }
  /* The collection: a normalised copy (an empty collection when the save has none yet). */
  const meta = () => tidyMeta(current().meta);
  /* Stores the collection and leaves everything else untouched. Returns false if it could not be stored. */
  function putMeta(m, options) {
    // Publish both the payment marker and the balance only after storage accepts them.
    const d = Object.assign({}, current(), { meta: tidyMeta(m) });
    const ok = write(d);
    // Ordinary progress can still be played in memory if a browser blocks storage.
    if (ok || !options?.durable) cache = d;
    return ok;
  }
  const exportAll = () => clone(current());
  // The old origin is read-only during a site move. Do not call load() here:
  // it could create a new save or migrate a 1.x save on the source device.
  function transferSnapshot() {
    try {
      const s = storage();
      if (!s) return {error: 'Storage is unavailable. Open the old game in your usual browser.'};
      const raw = s.getItem(KEY);
      if (raw !== null) {
        const data = JSON.parse(raw);
        if (!isV2Backup(data)) throw new Error();
        return {data};
      }
      const legacy = s.getItem(V1_KEY);
      if (legacy === null) return {};
      const data = JSON.parse(legacy);
      if (isV1(data) && isSlice(data)) return {data: fromV1(data)};
    } catch (_) {}
    return {error: 'Could not read the original save. It has been left untouched.'};
  }
  // Visiting the map creates an empty seed and marks the intro as seen. Only
  // that empty shell may be replaced. Recheck on arrival, not just on click.
  function emptyForTransfer() {
    try {
      const s = storage();
      if (!s || s.getItem(V1_KEY) !== null || s.getItem(KEY+'-unreadable') !== null) return false;
      const raw = s.getItem(KEY);
      if (raw === null) return true;
      const d = JSON.parse(raw);
      return isV2(d) && !Object.keys(d.realms).length &&
        Object.keys(d).every(k => ['v','seed','intro','realms'].includes(k));
    } catch (_) { return false; }
  }
  function copyToEmpty(data) {
    if (!isV2Backup(data)) return {error:'The save was incomplete. Nothing was copied.'};
    if (!emptyForTransfer()) return {error:'This browser already has a save or storage is unavailable. No progress was replaced.'};
    // One atomic localStorage write preserves every field, including per-realm
    // seeds, daily rewards and progress fields from older game versions.
    try {
      const s = storage(), raw = JSON.stringify(data);
      s.setItem(KEY, raw);
      forget();
      if (s.getItem(KEY) === raw) { cache = tidyV2(data); return {ok:true}; }
    } catch (_) {}
    return {error:'Could not verify the copy. The original save is safe on the old site.'};
  }
  /* The expedition in the backup file (5.2). It has its own save (genesis/host/checkpoint.js: two slots) and one label for
     the home page. The backup carries them in an optional top-level `genesis`, which 5.1 accepts and ignores:
       { kind: 'genesis-expedition', v: 1, sum, body, keys: { <storage key>: <raw text> } }
     keys is what a restore uses, text for text. kind to body is the expedition's own export of the newest record, so the
     expedition's "Open a file" reads a map backup too; a section with only those fields is accepted here as well.
     The checks are the checkpoint's own (window.GenesisHost.Checkpoint). A page without that script restores the map and
     says that the expedition was not restored. */
  const EXP_KIND = 'genesis-expedition', EXP_V = 1, EXP_NOTE = 'genesis-home-note-v1', EXP_NOTE_MAX = 4000;
  /* The world of every 5.2 expedition save. The expedition was removed in 5.3.0; its saves can still be backed up and restored. */
  const EXP_WORLD = { planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01' };
  const EXP_WHY = {
    'newer-version': 'this file\u2019s expedition data is from a newer version.',
    damaged: 'this file\u2019s expedition data is incomplete or damaged.',
    'world-mismatch': 'this file\u2019s expedition belongs to a different version of the planet.',
    'no-checker': 'this page cannot check expedition data. Reload the map and restore the file there.',
    unavailable: 'this device is not allowing the game to store it.',
    'stored-newer': 'the expedition on this device is from a newer version, so it was left alone.',
    'stored-other-world': 'the expedition on this device belongs to a different version of the planet, so it was left alone.',
    'not-stored': 'this device could not store it. Any expedition already here is unchanged.',
    'changed-elsewhere': 'the expedition was saved in another tab at the same moment. Close that tab and restore the file again.',
    'not-undone': 'this device stopped storing data part way. Open the expedition to check it before you restore again.'
  };
  const expNo = code => ({ code, reason: EXP_WHY[code] });
  const expCheck = () => { const h = window.GenesisHost, c = h && h.Checkpoint; return c && typeof c._open === 'function' ? c : null; };
  const isWorld = r => Object.keys(EXP_WORLD).every(k => r[k] === EXP_WORLD[k]);
  function isNote(raw) {
    if (typeof raw !== 'string' || raw.length > EXP_NOTE_MAX) return false;
    try { const n = JSON.parse(raw); return isObject(n) && typeof n.title === 'string' && typeof n.text === 'string'; } catch (e) { return false; }
  }
  /* The map backup and, when this device has an expedition, its section. skipped says why an expedition was left out. */
  function exportBackup() {
    const data = exportAll(), s = storage(), C = expCheck(); let raws, note;
    const left = why => ({ data, skipped: { part: 'expedition', reason: why } });
    try { raws = [':a', ':b'].map(x => ['genesis-expedition-v1' + x, s ? s.getItem('genesis-expedition-v1' + x) : null]).filter(x => x[1] !== null); note = s ? s.getItem(EXP_NOTE) : null; }
    catch (e) { return left('The expedition could not be read.'); }
    if (!raws.length) return { data, skipped: null };
    if (!C) return left('Part of this page did not load. Reload it and try again.');
    /* A slot torn by a power cut is left out when the other one is good: a load would pass over it too. */
    const keys = {}; let top = null;
    raws.forEach(x => { const slot = C._open(x[1]); if (!slot.record) return; keys[x[0]] = x[1]; if (!top || slot.seq > top.seq) top = slot; });
    if (!top) return left('The expedition on this device could not be read.');
    if (isNote(note)) keys[EXP_NOTE] = note;
    data.genesis = Object.assign(C.wrap(top.record), { kind: EXP_KIND, v: Math.max(EXP_V, top.record.v), keys });
    return { data, skipped: null };
  }
  /* Reads a section without writing: { keys } to store, or { code, reason }. */
  function expeditionPlan(g) {
    const C = expCheck();
    if (!isObject(g) || g.kind !== EXP_KIND || !Number.isInteger(g.v) || g.v < 1) return expNo('damaged');
    if (g.v > EXP_V) return expNo('newer-version');
    if (!C) return expNo('no-checker');
    const got = C.unwrap(g);
    if (!got.ok) return expNo(got.code === 'newer-version' ? 'newer-version' : 'damaged');
    if (!isWorld(got.record)) return expNo('world-mismatch');
    let keys = {};
    if (g.keys === undefined) keys[C.SLOTS[0]] = C._seal(got.record, 1, 'restore');
    else {
      if (!isObject(g.keys)) return expNo('damaged');
      let bad = null, top = null;
      Object.keys(g.keys).forEach(k => {
        const raw = g.keys[k];
        if (k === EXP_NOTE) { if (!isNote(raw)) bad = bad || 'damaged'; return; }
        const slot = C.SLOTS.indexOf(k) >= 0 && typeof raw === 'string' && raw.length <= C.MAX_CHARS ? C._open(raw) : null;
        if (!slot || !slot.record) bad = bad || 'damaged';
        else if (slot.state === 'newer') bad = 'newer-version';
        else if (!isWorld(slot.record)) bad = bad || 'world-mismatch';
        else if (!top || slot.seq > top.seq) top = slot;
      });
      if (bad) return expNo(bad);
      if (!top || JSON.stringify(top.record) !== JSON.stringify(got.record)) return expNo('damaged');
      keys = g.keys;
    }
    return C.SLOTS.some(k => keys[k] !== undefined && keys[k].length > C.MAX_CHARS) ? expNo('damaged') : { keys };
  }
  /* Replaces the stored expedition with checked keys, all or nothing. Returns null, or why it did not happen.
     An expedition tab that is open notices by itself (checkpoint.js compares the stored text before each save and pauses).
     Its save can still land between two of these writes: then the read-back differs, and undo leaves the tab's text alone. */
  function putExpedition(keys) {
    const C = expCheck(), s = storage(), todo = [];
    const same = (k, v) => s.getItem(k) === v;
    const set = (k, v) => { if (v === null) s.removeItem(k); else s.setItem(k, v); };
    try {
      if (!s) return expNo('unavailable');
      const now = C.SLOTS.map(k => C._open(s.getItem(k)));
      if (now.some(x => x.state === 'newer')) return expNo('stored-newer');
      if (now.some(x => x.record && !isWorld(x.record))) return expNo('stored-other-world');
      /* Unreadable text is never dropped: a copy is kept first, as checkpoint.js does. */
      now.forEach(x => { if (x.state === 'damaged') { const k = C.KEY + ':kept-unreadable-' + C.wrap(x.raw).sum; todo.push({ k, was: s.getItem(k), to: x.raw }); } });
      C.SLOTS.concat(EXP_NOTE).forEach(k => todo.push({ k, was: s.getItem(k), to: keys[k] === undefined ? null : keys[k] }));
    } catch (e) { return expNo('unavailable'); }
    const work = todo.filter(x => x.to !== x.was).sort((a, b) => (a.to === null) - (b.to === null)); /* removals last */
    let threw = false;
    try { work.forEach(x => { x.tried = true; set(x.k, x.to); }); } catch (e) { threw = true; }
    /* Text of another tab: a whole slot or label that is neither ours nor what was here. Torn text is not. */
    const foreign = x => { const at = s.getItem(x.k); return at !== null && at !== x.to && at !== x.was && (x.k === EXP_NOTE ? isNote(at) : C.SLOTS.indexOf(x.k) >= 0 && !!C._open(at).record); };
    try { if (!threw && work.every(x => same(x.k, x.to) || (x.k === EXP_NOTE && foreign(x)))) return null; } catch (e) { threw = true; }
    /* Undo. Two passes: putting back a long text can need the room that putting back a shorter one frees. */
    let elsewhere = false;
    for (let pass = 0; pass < 2; pass++) work.forEach(x => {
      if (!x.tried) return;
      try {
        if (foreign(x)) elsewhere = elsewhere || x.k !== EXP_NOTE;
        else if (!same(x.k, x.was)) set(x.k, x.was);
      } catch (e) { /* checked below */ }
    });
    if (elsewhere) return expNo('changed-elsewhere');
    try { if (work.every(x => same(x.k, x.was) || foreign(x))) return expNo('not-stored'); } catch (e) { /* storage stopped answering */ }
    return expNo('not-undone');
  }
  /* Accepts a v2 backup (replaces the whole save) or a 1.x backup (replaces the linear algebra slice and
     gives that realm the backup's seed, so it keeps the numbers it had). For a 1.x file every other realm,
     the collection, and the global seed their numbers come from, stay as they are.
     A v2 backup brings its own collection; one made before 2.1 has none, and then the collection on this
     device is kept (its record of what was already paid goes with it, so nothing is paid twice).
     A v2 backup may hold the expedition too (`genesis`). One without it leaves the expedition on this device alone. With
     it, the answer also has restored: ['map', 'expedition'], skipped: [{ part, code, reason }], partial and message:
     a section that cannot be used never stops the map, and is never dropped without saying so.
     Nothing is changed, and ok is false, when the file is not a complete save or the device could not store it. */
  const NOT_STORED = 'This device could not store the save. Your progress was not changed.';
  function importAny(o) {
    if (isObject(o) && o.v === 2) {
      if (!isV2Backup(o)) return { ok: false, error: 'That file is not a complete MathCosmos save.' };
      /* The expedition section is checked in full before the map is written, and written only after the map is stored. */
      const plan = o.genesis === undefined ? null : expeditionPlan(o.genesis);
      const d = tidyV2(o);
      if (!d.meta) {
        const now = current().meta;
        if (isObject(now)) { d.meta = tidyMeta(now); delete d.meta.resume; }
      }
      if (!write(d)) return { ok: false, error: NOT_STORED, kind: 2 };
      cache = d;
      const done = { ok: true, error: null, kind: 2 };
      if (!plan) return done;
      const wrong = plan.code ? plan : putExpedition(plan.keys);
      done.partial = !!wrong; done.restored = wrong ? ['map'] : ['map', 'expedition'];
      done.skipped = wrong ? [{ part: 'expedition', code: wrong.code, reason: wrong.reason }] : [];
      done.message = wrong ? 'Map progress restored. Expedition progress was not restored: ' + wrong.reason : 'Map and expedition progress restored.';
      return done;
    }
    if (isV1(o)) {
      const d = clone(current()), v = fromV1(o); d.realms.la = v.realms.la;
      if (d.meta && d.meta.resume && d.meta.resume.realm === 'la') delete d.meta.resume;
      if (v.seed === d.seed) { if (d.seeds) delete d.seeds.la; } else d.seeds = Object.assign(d.seeds || {}, { la: v.seed });
      if (d.seeds && !Object.keys(d.seeds).length) delete d.seeds;
      if (!write(d)) return { ok: false, error: NOT_STORED, kind: 1 };
      cache = d; return { ok: true, error: null, kind: 1 };
    }
    return { ok: false, error: 'That file is not a MathCosmos save.' };
  }
  /* A reset realm also drops its seed override, so it starts again from the global seed. The collection stays:
     stardust already paid for that realm's missions is not paid again when they are solved again. */
  function reset(id) { const d = current(); delete d.realms[id]; if (d.meta && d.meta.resume && d.meta.resume.realm === id) delete d.meta.resume; if (d.seeds) { delete d.seeds[id]; if (!Object.keys(d.seeds).length) delete d.seeds; } cache = d; return write(d); }
  /* Everything goes, including the seed, the intro flag and the collection. The 1.x entry is still left alone. */
  function resetAll() { const d = fresh(); cache = d; return write(d); }
  /* Missions solved over every realm (distinct ids per realm), for the backup reminder. */
  function totalSolved() {
    let n = 0;
    for (const s of Object.values(current().realms)) if (isObject(s) && Array.isArray(s.solved)) n += new Set(s.solved.filter(isText)).size;
    return n;
  }
  /* Backup reminder (4.4): meta.backup = { last: <ms of the last export>, solvesSince: <solves since then>, at:
     <missions solved at that export> }. markBackup() is called when a backup file is made (home page or realm
     page); backupInfo() works the count out from today's totals, so solves on any page are counted without each
     page having to remember them. A save with no backup counts every solve.
     A backup written without `at` (a page that only stores { last, solvesSince }) is anchored the first time it is
     read here: at = today's total minus solvesSince, stored once, so every later solve is counted from then on. */
  const BACKUP_SOLVES = 15, BACKUP_DAYS = 7, DAY_MS = 86400000;
  function backupInfo(now) {
    const t = Number.isFinite(now) ? now : Date.now(), b = isObject(current().meta) && isObject(current().meta.backup) ? current().meta.backup : null;
    const last = b && Number.isFinite(b.last) && b.last > 0 ? b.last : 0, total = totalSolved();
    let at = last && Number.isInteger(b.at) && b.at >= 0 ? b.at : null;
    if (last && at === null) {
      at = Math.max(0, total - count(b.solvesSince));
      const d = current(), m = tidyMeta(d.meta);
      m.backup = Object.assign({}, m.backup, { at });
      d.meta = m; cache = d; write(d); /* if it cannot be stored, this read still uses the anchor */
    }
    const since = !last ? total : Math.max(0, total - at);
    return { last, solvesSince: since, due: since >= BACKUP_SOLVES && (!last || t - last > BACKUP_DAYS * DAY_MS) };
  }
  function markBackup(now) {
    const d = current(), m = tidyMeta(d.meta);
    m.backup = { last: Number.isFinite(now) ? now : Date.now(), solvesSince: 0, at: totalSolved() };
    d.meta = m; cache = d; return write(d);
  }
  /* Asks the browser once to keep this site's storage when space runs low (web only; the Android app keeps its own
     files). Called after a solve is stored. Asked at most once per device: the answer is remembered on its own key. */
  const PERSIST_KEY = 'mathcosmos-persist-asked';
  function askPersist() {
    try {
      const nav = window.navigator, st = nav && nav.storage, s = storage();
      if (!st || typeof st.persist !== 'function' || !s || s.getItem(PERSIST_KEY)) return false;
      if (window.location && window.location.protocol === 'file:') return false;
      s.setItem(PERSIST_KEY, '1');
      const go = () => { try { const p = st.persist(); if (p && typeof p.then === 'function') p.then(null, () => {}); } catch (e) { /* ignore */ } };
      const asked = typeof st.persisted === 'function' ? st.persisted() : null;
      if (asked && typeof asked.then === 'function') asked.then(on => { if (!on) go(); }, go); else go();
      return true;
    } catch (e) { return false; }
  }
  function forget() { parsedRaw = parsed = null; }
  if (typeof window.addEventListener === 'function') window.addEventListener('storage', e => { if (!e || !e.key || e.key === KEY) forget(); });
  return { KEY, V1_KEY, load, realm, putRealm, seed, totalXp, introSeen, setIntroSeen, meta, putMeta, exportAll, exportBackup, importAny, reset, resetAll,
    transferSnapshot, emptyForTransfer, copyToEmpty, totalSolved, backupInfo, markBackup, askPersist, forget };
})();
