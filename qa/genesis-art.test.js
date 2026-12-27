/* Genesis art mount: the two accepted first-playable files decode, parse in the game's own Three.js, and bind by name.
   Node only: no pixels are drawn here. Usage: node qa/genesis-art.test.js */
const path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game'); let n = 0; const ok = (name, f) => { f(); n++; console.log('ok   ' + name); };
const warn = console.warn; console.warn = () => {}; global.window = globalThis; global.self = globalThis;
const T = require(path.join(game, 'shell/vendor/three.min.js')); console.warn = warn;
require(path.join(game, 'genesis/art/Gear.js')); require(path.join(game, 'genesis/art/Packed.js'));
const Art = require(path.join(game, 'genesis/host/art.js')), Sites = require(path.join(game, 'genesis/host/sites.js')), core = require(path.join(game, 'genesis/core'));
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(game, 'genesis/art', f))).digest('hex');
ok('the two files are the accepted export, byte for byte', () => {
  assert.equal(sha('Gear.js'), '446baa1fdb7a85c95e8b39667df52040acdc8f8190edc14c1283c60166cbaf9c'); assert.equal(sha('Packed.js'), '4e345dc2c52dc4f6b46fb8b9b8f5240486c71f4009bda95bd34c3fa0a0c3a864'); });
ok('Gear: 21 meshes, 13,728 triangles, 671,856 buffer bytes, four named feet and links in host order', () => {
  const g = Art.build(T, 'Gear'); assert.deepEqual(g.stats, { meshes: 21, triangles: 13728, bytes: 671856 });
  ['LF', 'RF', 'LA', 'RA'].forEach((k, i) => { const p = g.named('KE_Pad_' + k), l = g.named('KE_Link_' + k), f = core.KESTREL && core.KESTREL.feet ? core.KESTREL.feet[i] : null;
    assert.ok(p && l, k); assert.ok(Math.abs(p.position.y + .66) < 1e-6 && Math.abs(l.position.y + .255) < 1e-6);
    if (f) assert.ok(Math.abs(p.position.x - f[0]) < 1e-6 && Math.abs(p.position.z - f[2]) < 1e-6, k + ' pad is over host foot ' + i); });
  g.object.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => assert.notEqual(m.side, T.DoubleSide, 'no double-sided material (the visor would block the pilot)')); });
});
ok('Packed: 2 meshes, 856 triangles, focus point present; a second build is independent', () => {
  const a = Art.build(T, 'Packed'), b = Art.build(T, 'Packed'); assert.deepEqual(a.stats, { meshes: 2, triangles: 856, bytes: 59856 }); assert.ok(a.named('focus_unpack')); assert.notEqual(a.object, b.object); a.dispose(); b.dispose(); });
ok('a missing or damaged file gives null and a reason, never a throw', () => {
  const e = []; assert.equal(Art.build(T, 'Nope', e), null); assert.equal(e.length, 1);
  globalThis.GenesisArtU.Bad = { geometries: [{ data: { attributes: { position: { type: 'Float32Array', array: 'AAA=' } } } }], object: {} }; assert.equal(Art.build(T, 'Bad', e), null); assert.equal(e.length, 2); delete globalThis.GenesisArtU.Bad; });
ok('each packed case stands on dry ground on a right-handed frame, within 5 cm of the terrain', () => {
  const w = core.createWorld();
  Sites.packed.forEach(s => { const r = Math.hypot(...s.origin), nrm = s.origin.map(x => x / r), h = w.height(nrm); assert.ok(h > 0.1, s.id + ' dry'); assert.ok(Math.abs(r - 480 - h) < 0.05, s.id + ' gap ' + (r - 480 - h));
    const c = core.cross(s.right, s.up); assert.ok(core.len(core.add(c, core.mul(s.back, -1))) < 1e-6, s.id + ' handed'); });
});
ok('the page loads art before the view and still names no module or network address', () => {
  const html = fs.readFileSync(path.join(game, 'genesis/index.html'), 'utf8'), at = s => html.indexOf(s);
  assert.ok(at('art/Gear.js') > 0 && at('art/Gear.js') < at('host/art.js') && at('host/art.js') < at('host/sites.js') && at('host/sites.js') < at('host/view.js') || at('host/sites.js') < at('host/launch.js')); assert.ok(!/type="module"|https?:\/\//.test(html)); });
console.log('PASS: ' + n + ' genesis art tests.');
