/* Genesis host: PROPOSAL for defects K2 and K3. NOT WIRED IN. window.GenesisHost.Tabs, or require() in Node.

   Two tabs cannot be stopped from writing at the same moment with localStorage alone: there is no compare-and-set.
   So no write ever goes over another one. Each save is a NEW key, never changed afterwards:

     <prefix>:w:<tab>:<n>  =  { f, id: '<tab>:<n>', line: [ids it was built on, newest first], sum, body }

   tab is random per page load; n counts this tab's writes. A record is superseded when its id is in another stored
   record's line. The records that are not superseded are the heads. One head: that is the save. Two or more: two tabs
   wrote from the same point; both bodies are still stored, and every reader sees the fork, with or without events.
   Only superseded records are ever removed (the head and the one before it stay), so removal cannot race with a write.
   The body is an opaque string: record checks stay in checkpoint.js.

     create({ storage, tab, prefix, window, onConflict }) ->
       load()           { ok, body } | { ok: false, code: 'empty' | 'damaged' | 'fork', bodies }
       save(body)       { ok, id } | { ok: false, code: 'conflict' | 'quota' | 'not-verified', cleared, bodies, written }
       takeOver(body)   the player chose this tab: a record that supersedes every head
       external(e)      a storage event; heard events only make the notice earlier, safety does not depend on them
       clear()          removes the stored records (setAside keeps its copies first)

   Each operation is also a generator of single storage calls (steps.*), so a test can interleave tabs call by call. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.GenesisHost = root.GenesisHost || {}; root.GenesisHost.Tabs = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
'use strict';
var FORMAT = 'genesis-node', LINE = 64;
/* cyrb53, as in checkpoint.js: finds damage, not tampering. */
function hash(text) {
  var a = 0xdeadbeef, b = 0x41c6ce57;
  for (var i = 0; i < text.length; i++) { var c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16);
}
function sumOf(id, line, body) { return hash(id + '|' + line.join(',') + '|' + body); }
function open(raw) {
  var o; try { o = JSON.parse(raw); } catch (e) { return null; }
  return o && o.f === FORMAT && typeof o.id === 'string' && Array.isArray(o.line) && typeof o.body === 'string' && o.sum === sumOf(o.id, o.line, o.body) ? o : null;
}
function headsOf(nodes) {
  var covered = Object.create(null);
  nodes.forEach(function (x) { x.line.forEach(function (id) { covered[id] = true; }); });
  return nodes.filter(function (x) { return !covered[x.id]; });
}

function create(options) {
  var o = options || {}, storage = o.storage, tab = o.tab || Math.random().toString(36).slice(2, 10);
  var pre = (o.prefix || 'genesis-expedition-v1') + ':w:', n = 0, last = null, conflict = false, off = null;

  function call(c) {
    if (c.op === 'length') return storage.length;
    if (c.op === 'key') return storage.key(c.i);
    if (c.op === 'get') return storage.getItem(c.k);
    if (c.op === 'set') return storage.setItem(c.k, c.v);
    return storage.removeItem(c.k);
  }
  function run(gen) {
    var step = gen.next();
    while (!step.done) { var value, threw = null; try { value = call(step.value); } catch (e) { threw = e; } step = threw ? gen.throw(threw) : gen.next(value); }
    return step.value;
  }
  function* scan() {
    var length = yield { op: 'length' }, keys = [], nodes = [], damaged = 0;
    for (var i = 0; i < length; i++) { var k = yield { op: 'key', i: i }; if (typeof k === 'string' && k.indexOf(pre) === 0 && keys.indexOf(k) < 0) keys.push(k); }
    for (var j = 0; j < keys.length; j++) {
      var raw = yield { op: 'get', k: keys[j] }; if (raw === null || raw === undefined) continue;
      var x = open(raw); if (x) { x.key = keys[j]; nodes.push(x); } else damaged++;
    }
    return { nodes: nodes, heads: headsOf(nodes), damaged: damaged };
  }
  /* Is what is stored exactly what this tab last saw? */
  function mine(heads) { return last === null ? heads.length === 0 : heads.length === 1 && heads[0].id === last; }
  function refused(s, written) { conflict = true; return { ok: false, code: 'conflict', written: !!written, cleared: s.heads.length === 0, bodies: s.heads.map(function (x) { return x.body; }) }; }
  function* load() {
    var s = yield* scan(); conflict = false; last = null;
    if (s.heads.length === 1) { last = s.heads[0].id; return { ok: true, body: s.heads[0].body, recovered: s.damaged > 0 }; }
    if (!s.heads.length) return { ok: false, code: s.damaged ? 'damaged' : 'empty' };
    conflict = true; return { ok: false, code: 'fork', bodies: s.heads.map(function (x) { return x.body; }) };
  }
  /* Removes superseded records, keeping each head and the one it was built on. */
  function* compact(s, keepParents) {
    var keep = Object.create(null);
    s.heads.forEach(function (h) { keep[h.id] = true; if (keepParents && h.line.length) keep[h.line[0]] = true; });
    for (var i = 0; i < s.nodes.length; i++) if (!keep[s.nodes[i].id]) yield { op: 'remove', k: s.nodes[i].key };
  }
  function* write(body, force) {
    var s = yield* scan();
    if (!force && (conflict || !mine(s.heads))) return refused(s, false);
    var line = [];
    function add(id) { if (id !== null && line.length < LINE && line.indexOf(id) < 0) line.push(id); }
    if (force) {
      s.heads.forEach(function (h) { add(h.id); }); add(last); s.nodes.forEach(function (x) { add(x.id); });
      s.heads.forEach(function (h) { h.line.forEach(add); });
    } else if (s.heads.length) { add(s.heads[0].id); s.heads[0].line.forEach(add); }
    var id = tab + ':' + (++n), key = pre + id, text = JSON.stringify({ f: FORMAT, id: id, line: line, sum: sumOf(id, line, body), body: body });
    try { yield { op: 'set', k: key, v: text }; }
    catch (e) {
      /* Make room by dropping the older generation, never a head, and try once more. */
      try { if (s.heads.length === 1) yield* compact(s, false); yield { op: 'set', k: key, v: text }; } catch (e2) { return { ok: false, code: 'quota' }; }
    }
    if ((yield { op: 'get', k: key }) !== text) return { ok: false, code: 'not-verified' };
    last = id; conflict = false;
    /* Look again: a tab that wrote at the same moment shows up here or in its own look. */
    var after = yield* scan();
    if (after.heads.length > 1) return refused(after, true);
    if (after.heads.length === 1 && after.heads[0].id === id) yield* compact(after, true);
    return { ok: true, id: id };
  }
  function* check() { var s = yield* scan(); if (!mine(s.heads)) { refused(s, false); return { conflict: true, cleared: !s.heads.length }; } return { conflict: false }; }
  function* clear() { var s = yield* scan(); for (var i = 0; i < s.nodes.length; i++) yield { op: 'remove', k: s.nodes[i].key }; last = null; conflict = false; return { ok: true }; }

  function safe(gen) { try { return run(gen); } catch (e) { return { ok: false, code: 'unavailable' }; } }
  function external(e) {
    if (e && e.key && e.key.indexOf(pre) !== 0) return;
    if (e && e.storageArea && e.storageArea !== storage) return;
    var r = safe(check()); if (r.conflict && typeof o.onConflict === 'function') o.onConflict(r);
  }
  if (o.window && o.window.addEventListener) { o.window.addEventListener('storage', external); off = function () { o.window.removeEventListener('storage', external); }; }

  return {
    load: function () { return safe(load()); },
    save: function (body) { return safe(write(body, false)); },
    takeOver: function (body) { return safe(write(body, true)); },
    clear: function () { return safe(clear()); },
    external: external,
    conflicted: function () { return conflict; },
    last: function () { return last; },
    steps: { load: load, save: function (b) { return write(b, false); }, takeOver: function (b) { return write(b, true); }, clear: clear },
    destroy: function () { if (off) off(); off = null; }
  };
}
return { create: create, _open: open, _heads: headsOf };
});
