/* Genesis host: accepted art for the live view. Each file under ../art assigns one Three.js editor document to
   GenesisArtU.<key>, with every buffer as base64 little-endian bytes (Codex export "Genesis art U 1"). This turns the
   buffers back into typed arrays and hands the document to THREE.ObjectLoader. No network, no modules, works from file://.
   build() returns null when a file is missing or damaged, and the caller keeps its plain stand-in. */
(function (root) {
'use strict';
var TYPES = { Float32Array: Float32Array, Uint16Array: Uint16Array, Uint32Array: Uint32Array, Uint8Array: Uint8Array, Int16Array: Int16Array, Int8Array: Int8Array, Int32Array: Int32Array };
function bytes(text) {
  if (typeof root.atob === 'function') { var s = root.atob(text), out = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; }
  var b = Buffer.from(text, 'base64'); return new Uint8Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
}
function typed(entry) {
  if (!entry || typeof entry.array !== 'string') return entry;
  var Type = TYPES[entry.type]; if (!Type) throw new Error('unknown buffer type ' + entry.type);
  var raw = bytes(entry.array); if (raw.length % Type.BYTES_PER_ELEMENT) throw new Error('buffer length does not fit ' + entry.type);
  return Object.assign({}, entry, { array: new Type(raw.buffer, 0, raw.length / Type.BYTES_PER_ELEMENT) });
}
/* A copy of the document with real arrays. The stored document is left as it was, so it can be built again. */
function decode(doc) {
  return Object.assign({}, doc, { geometries: (doc.geometries || []).map(function (g) {
    var d = g.data || {}, attributes = {}, morphs = d.morphAttributes ? {} : undefined;
    Object.keys(d.attributes || {}).forEach(function (k) { attributes[k] = typed(d.attributes[k]); });
    if (morphs) Object.keys(d.morphAttributes).forEach(function (k) { morphs[k] = d.morphAttributes[k].map(typed); });
    var data = Object.assign({}, d, { attributes: attributes }); if (d.index) data.index = typed(d.index); if (morphs) data.morphAttributes = morphs;
    return Object.assign({}, g, { data: data });
  }) });
}
function stats(object) {
  var out = { meshes: 0, triangles: 0, bytes: 0 }, seen = {};
  object.traverse(function (o) { if (!o.isMesh) return; out.meshes++; var g = o.geometry; out.triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
    if (seen[g.uuid]) return; seen[g.uuid] = true; if (g.index) out.bytes += g.index.array.byteLength; Object.keys(g.attributes).forEach(function (k) { out.bytes += g.attributes[k].array.byteLength; }); });
  return out;
}
/* -> { object, stats, dispose() } or null. errors, when given, collects the reason. */
function build(T, key, errors) {
  try {
    var doc = root.GenesisArtU && root.GenesisArtU[key]; if (!doc || !T || !T.ObjectLoader) throw new Error('not loaded');
    var object = new T.ObjectLoader().parse(decode(doc)), geometries = [], materials = [];
    object.traverse(function (o) { if (!o.isMesh) return; if (geometries.indexOf(o.geometry) < 0) geometries.push(o.geometry); [].concat(o.material).forEach(function (m) { if (materials.indexOf(m) < 0) materials.push(m); }); });
    if (!geometries.length) throw new Error('no meshes');
    return { key: key, object: object, stats: stats(object), named: function (name) { return object.getObjectByName(name); },
      dispose: function () { geometries.forEach(function (g) { g.dispose(); }); materials.forEach(function (m) { m.dispose(); }); } };
  } catch (e) { if (errors) errors.push('art ' + key + ': ' + (e && e.message || e)); return null; }
}
root.GenesisHost = root.GenesisHost || {};
root.GenesisHost.Art = { build: build, decode: decode, has: function (key) { return !!(root.GenesisArtU && root.GenesisArtU[key]); } };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisHost.Art;
})(typeof globalThis !== 'undefined' ? globalThis : this);
