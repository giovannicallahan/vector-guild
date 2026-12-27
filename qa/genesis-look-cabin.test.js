/* Genesis look: the Kestrel's cabin and ramp. Node only, no pixels. Usage: node qa/genesis-look-cabin.test.js */
const path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game'); let n = 0; const ok = (name, f) => { f(); n++; console.log('ok   ' + name); };
const warn = console.warn; console.warn = () => {}; global.window = globalThis; global.self = globalThis;
const T = require(path.join(game, 'shell/vendor/three.min.js')); console.warn = warn;
const FILES = { Cabin: 'b6b99d4462f3abdfa3b1e66f45cc253010b821ec288557c235a6b54def96bc20', Apron: '33befd242e9117cc00ac923528aa0034c1301bcdffa8e80ea76c57af4379caa6', BridgeDetails: '4ab74a82baf77d1ec7c6ad8a6e9b091ab776258bf0e457056f89ac3503f678e5', ValeSeatFar: '6c89168493e5ac997011fcfdb2895d58c1699c5b71a538866ff636e94fe11477', Gear: '446baa1fdb7a85c95e8b39667df52040acdc8f8190edc14c1283c60166cbaf9c' };
Object.keys(FILES).forEach(k => require(path.join(game, 'genesis/art', k + '.js')));
const Art = require(path.join(game, 'genesis/host/art.js')), core = require(path.join(game, 'genesis/core')), Cabin = require(path.join(game, 'genesis/look/cabin.js'));
const world = core.createWorld(), errors = [], make = () => Cabin.create({ THREE: T, core, world, art: Art, errors }), M = (breaker, on, stage, recorder) => ({ power: { breaker, on, kite: 'docked' }, sims: { rescue: { stage } }, flags: { recorder } });
const named = (c, name) => c.object.getObjectByName(name), shown = (c, name) => { const o = named(c, name); assert.ok(o, name); for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const near = (a, b, e, what) => assert.ok(Math.abs(a - b) <= e, `${what}: ${a} against ${b}`);
const c = make(); assert.ok(c, errors.join());

ok('the art files are the accepted export, byte for byte', () => { for (const k in FILES) assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(game, 'genesis/art', k + '.js'))).digest('hex'), FILES[k], k); });
ok('mesh and triangle counts match the kit', () => {
  const want = { Cabin: [14, 12056], Apron: [4, 932], BridgeDetails: [10, 1756], ValeSeatFar: [12, 3220] }; for (const k in want) { const a = Art.build(T, k); assert.deepEqual([a.stats.meshes, a.stats.triangles], want[k], k); a.dispose(); }
  assert.equal(c.info().meshes, 14 + 4 + 10 + 12 + 3); });
/* Cabin and Apron arrive marked double-sided. Drawing only their fronts is safe because the winding is right everywhere.
   The other two arrive front-sided. */
ok('no double-sided material, and every cabin, ramp and apron triangle faces the way its normal points', () => {
  const A = new T.Vector3(), B = A.clone(), C = A.clone(), N = A.clone(); let count = 0;
  c.object.traverse(m => { if (!m.isMesh) return; [].concat(m.material).forEach(q => { assert.equal(q.side, T.FrontSide, m.name); if (q.transparent) assert.ok(q.forceSinglePass, m.name); });
    if (/^(BridgeDetails|recorder|Vale|switch)/.test(m.name)) return; const g = m.geometry, p = g.attributes.position, x = g.index; for (let i = 0; i < x.count; i += 3) { A.fromBufferAttribute(p, x.getX(i)); B.fromBufferAttribute(p, x.getX(i + 1)); C.fromBufferAttribute(p, x.getX(i + 2)); N.fromBufferAttribute(g.attributes.normal, x.getX(i)); B.sub(A).cross(C.sub(A)); if (B.dot(N) < -1e-9) assert.fail(m.name + ' triangle ' + i / 3); count++; } });
  assert.equal(count, 12056 + 932); });
ok('the shader hooks still find their places in this three.js', () => { assert.ok(T.ShaderLib.standard.vertexShader.includes('#include <fog_vertex>')); assert.ok(T.ShaderLib.standard.fragmentShader.includes('#include <lights_fragment_end>')); });
ok('from the pilot eye the level view, 8 degrees down and 28 up are open; the console and floor are where CX put them', () => {
  c.setState({ scene: 'bridge', landed: false, mission: null }); const p = c.pilot(); assert.deepEqual(p.eye, [0, 1.62, -3.06]); assert.equal(p.clearances.level, null); assert.equal(p.clearances.down8, null);
  for (const yaw of [-30, -15, 0, 15, 30]) for (const pitch of [-8, 0, 10, 20, 28]) { if (pitch === 28 && Math.abs(yaw) === 30) continue; /* the window header */ const a = pitch * Math.PI / 180, b = yaw * Math.PI / 180, hit = c.cast(p.eye, [Math.cos(a) * Math.sin(b), Math.sin(a), -Math.cos(a) * Math.cos(b)]); assert.ok(!hit || /Shell_static__0/.test(hit.part) && Math.abs(yaw) === 30, `yaw ${yaw} pitch ${pitch}: ${JSON.stringify(hit)}`); }
  near(p.clearances.start.distance, 1.406, .01, 'start view'); near(p.clearances.breaker.distance, .987, .005, 'breaker'); assert.equal(p.clearances.breaker.part, 'Shell_static__6'); near(p.clearances.floor.distance, 1.636, .02, 'floor'); });
ok('nothing in the room is nearer to the eye than 0.94 m, so a near plane of 0.45 m cuts nothing at any window shape up to 2.2 : 1', () => {
  let least = 9; for (let i = 0; i < 3000; i++) { const y = 1 - 2 * (i + .5) / 3000, t = i * 2.39996, r = Math.sqrt(1 - y * y), h = c.cast([0, 1.62, -3.06], [r * Math.cos(t), y, r * Math.sin(t)]); if (h) least = Math.min(least, h.distance); }
  assert.ok(least > .94, least); const v = Math.tan(33 * Math.PI / 180); assert.ok(.45 * Math.hypot(1, v, v * 2.2) < least); });
ok('orbit: the nose is held on the planet, so the middle of the view stays open; looking down at the marks removes the room', () => {
  const n = core.fromLatLon(15.390625, 5.015625), h = core.tangent(n, [0, 1, 0]), f = core.shipFrame(world, n, h, 320, false), g = -1.25 * Math.acos(480 / 800), eye = f.at([0, 1.62, -3.06]);
  c.setState({ scene: 'orbit', landed: false }); c.update({ basis: f, eye, gimbal: g, look: 0, tilt: 0 }); c.object.updateMatrixWorld(true);
  const seat = new T.Vector3(0, 1.62, -3.06).applyMatrix4(c.object.matrixWorld); near(seat.distanceTo(new T.Vector3(...eye)), 0, 1e-6, 'seat is at the eye');
  const fwd = new T.Vector3(0, 0, -1).transformDirection(c.object.matrixWorld), want = core.add(core.mul(f.forward, Math.cos(g)), core.mul(f.up, Math.sin(g))); near(fwd.dot(new T.Vector3(...want)), 1, 1e-9, 'nose direction');
  assert.equal(c.cast([0, 1.62, -3.06], [0, 0, -1]), null); assert.equal(c.info().inside, true);
  c.setState({ scene: 'descent' }); c.update({ basis: f, eye, gimbal: g, look: -.2, tilt: 0 }); assert.equal(c.info().inside, true); c.update({ basis: f, eye, gimbal: g, look: -.5, tilt: 0 }); assert.equal(c.info().calls, 0); c.update({ basis: f, eye, gimbal: g, look: -.38, tilt: 0 }); assert.equal(c.info().calls, 0); c.update({ basis: f, eye, gimbal: g, look: -.3, tilt: 0 }); assert.equal(c.info().inside, true); c.update({ basis: f, eye, gimbal: g, look: 0, tilt: .01 }); assert.equal(c.info().calls, 0);
  c.setState({ scene: 'bridge', landed: true }); assert.equal(c.info().inside, true); });
/* Lowest point of the drawn ramp end near each contact line, and the drawn beam's height over a level ground. */
function drawn(c) { c.object.updateMatrixWorld(true); const v = new T.Vector3(), toe = [1e9, 1e9, 1e9, 1e9, 1e9]; let tip = -1e9, beam = 1e9; const each = (o, f) => o.traverse(m => { if (m.isMesh) for (let i = 0; i < m.geometry.attributes.position.count; i++) f(v.fromBufferAttribute(m.geometry.attributes.position, i).applyMatrix4(m.matrixWorld)); });
  each(named(c, 'KE_Apron'), p => { tip = Math.max(tip, p.z); }); each(named(c, 'KE_Apron'), p => { if (p.z > tip - .02) [-1.01, -.505, 0, .505, 1.01].forEach((x, i) => { if (Math.abs(p.x - x) < .03) toe[i] = Math.min(toe[i], p.y); }); }); each(named(c, 'pivot_ramp'), p => { beam = Math.min(beam, p.y); }); return { toe, tip, beam }; }
ok('the ramp foot meets level ground within 3 cm for rampHigh -0.60 to 0.35, and the beam stays out of it', () => {
  c.object.matrix.identity(); let worst = 0;
  for (let k = -60; k <= 35; k += 5) { const r = c.setRamp({ rampHigh: k / 100, legs: [0, 0, 0, 0] }), g = -.66 + k / 100, d = drawn(c); d.toe.forEach(y => { worst = Math.max(worst, Math.abs(y - g)); near(y, g, .03, 'toe at rampHigh ' + k / 100); }); assert.ok(d.beam > g - .001, `beam ${d.beam} in ground ${g}`); near(d.tip, r.edgeZ, .01, 'edge'); }
  console.log('     worst toe gap ' + (worst * 1000).toFixed(1) + ' mm'); });
ok('on the four real landings the bent end follows the ground across within 3 cm, and agrees with the CX poses', () => {
  const sites = { B: [15.390625, 5.015625, 260, .3239], R: [15.6953125, 13.8125, 93, .20099], F: [13.453125, -152.6640625, 97, .22602], U: [-1.0078125, -73.8828125, 108, .22691] };
  for (const s in sites) { const [la, lo, b, pitch] = sites[s], n = core.fromLatLon(la, lo), h = core.turnHeading(n, core.tangent(n, [0, 1, 0]), b * Math.PI / 180), chk = core.landingCheck(world, n, h); assert.ok(chk.ok, s);
    const r = c.setRamp({ rampHigh: chk.details.rampHigh, legs: chk.details.legs, ship: { n, h } }), d = drawn(c); assert.ok(r.measured); near(r.pitch, pitch, .012, s + ' pitch');
    const f = core.shipFrame(world, n, h, 0, true); d.toe.forEach((y, i) => { const p = f.at([[-1.01, -.505, 0, .505, 1.01][i], y, d.tip]), l = core.len(p); near(l - 480 - world.height(core.unit(p)), 0, .03, s + ' toe ' + i); }); } });
ok('state tables: a fresh bridge, power, rescue, recorder, and the preview without a story', () => {
  const aqua = () => named(c, 'Shell_static__3').material.emissiveIntensity, lamp = k => named(c, 'switch_' + k).material.emissiveIntensity > .5 && named(c, 'switch_' + k).material.emissive.getHex() > 0;
  c.setState({ scene: 'bridge', landed: false, mission: M(false, [], 'axis', false) });
  assert.equal(aqua(), 0); assert.equal(named(c, 'Shell_static__6').material.emissiveIntensity, 1); for (const k of ['pivot_ramp', 'KE_Apron', 'recorder_docked', 'Vale-Seat-LOD', 'switch_radio']) assert.equal(shown(c, k), false, k); for (const k of ['Shell_static', 'pivot_hatch_L', 'BridgeDetails_mesh']) assert.equal(shown(c, k), true, k);
  near(named(c, 'pivot_hatch_L').position.x, -.54, 1e-9, 'hatch L'); near(named(c, 'pivot_hatch_R').position.x, .54, 1e-9, 'hatch R'); assert.deepEqual([c.info().calls, c.info().triangles], [16, 12800], 'the entry.json counts');
  c.setState({ mission: M(true, ['radio', 'droneBay'], 'plane', false) }); near(aqua(), 1.312, 1e-9, 'aqua'); assert.deepEqual(['radio', 'droneBay', 'telescope'].map(lamp), [true, true, false]); assert.ok(shown(c, 'switch_radio')); assert.equal(shown(c, 'Vale-Seat-LOD'), false);
  c.setState({ mission: M(true, ['radio', 'droneBay'], 'done', false) }); assert.ok(shown(c, 'Vale-Seat-LOD')); assert.equal(shown(c, 'recorder_docked'), false);
  c.setState({ mission: M(true, ['radio', 'telescope'], 'done', true) }); assert.ok(shown(c, 'recorder_docked')); assert.deepEqual(['radio', 'droneBay', 'telescope'].map(lamp), [true, false, true]); assert.equal(shown(c, 'pivot_ramp'), false);
  c.setState({ landed: true }); for (const k of ['pivot_ramp', 'KE_Apron']) assert.ok(shown(c, k), k); near(named(c, 'pivot_hatch_L').position.x, -1.636, 1e-9, 'open');
  c.setState({ mission: null }); near(aqua(), 1.312, 1e-9, 'preview'); for (const k of ['recorder_docked', 'Vale-Seat-LOD', 'switch_radio']) assert.equal(shown(c, k), false, k); });
ok('outside, the aisle shows from behind the stern and is left out from the bow; the ramp always shows', () => {
  const n = core.fromLatLon(15.390625, 5.015625), h = core.tangent(n, [0, 1, 0]), f = core.shipFrame(world, n, h, 0, true); c.setState({ scene: 'surface', landed: true });
  c.update({ basis: f, eye: f.at([1, 1, 12]) }); assert.ok(shown(c, 'Shell_static')); assert.ok(shown(c, 'pivot_ramp')); c.update({ basis: f, eye: f.at([2, 1, -12]) }); assert.equal(shown(c, 'Shell_static'), false); assert.ok(shown(c, 'pivot_ramp')); });
ok('missing art gives null and a reason, and frees what was built', () => {
  const e = [], keep = globalThis.GenesisArtU.Apron; delete globalThis.GenesisArtU.Apron; assert.equal(Cabin.create({ THREE: T, core, world, art: Art, errors: e }), null); globalThis.GenesisArtU.Apron = keep; assert.ok(e.some(x => /Apron/.test(x)));
  const v = globalThis.GenesisArtU.ValeSeatFar; delete globalThis.GenesisArtU.ValeSeatFar; const c2 = Cabin.create({ THREE: T, core, world, art: Art, errors: [] }); globalThis.GenesisArtU.ValeSeatFar = v; assert.ok(c2, 'without her model the seat is empty'); c2.setState({ mission: M(true, [], 'done', false) }); assert.equal(c2.info().vale, false); c2.dispose(); assert.equal(Cabin.create({ errors: e }), null); });
ok('dispose frees every geometry and material once', () => {
  const g = new Set(), m = new Set(), gone = []; c.object.traverse(o => { if (o.isMesh) { g.add(o.geometry); [].concat(o.material).forEach(q => m.add(q)); } }); ['radio', 'droneBay'].forEach(k => m.add(named(c, 'switch_' + k).material));
  c.setState({ mission: M(true, ['radio'], 'axis', false) }); ['radio', 'droneBay'].forEach(k => m.add(named(c, 'switch_' + k).material)); [...g, ...m].forEach(x => x.addEventListener('dispose', () => gone.push(x))); const home = new T.Group(); home.add(c.object);
  c.dispose(); c.dispose(); assert.equal(gone.length, g.size + m.size); assert.equal(new Set(gone).size, gone.length); assert.equal(home.children.length, 0); });
assert.deepEqual(errors, []);
console.log('PASS: ' + n + ' genesis look cabin tests.');
