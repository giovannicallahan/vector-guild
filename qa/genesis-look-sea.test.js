/* Sea look module, everything that is not a pixel. Run: node qa/genesis-look-sea.test.js. No packages.
   Uses the game's own three.min.js (it runs in Node as long as nothing is drawn). Pixels: qa/look/sea/index.html. */
'use strict';
const assert = require('node:assert'), path = require('node:path'), at = p => path.join(__dirname, '..', p);
const warn = console.warn; console.warn = () => {}; const THREE = require(at('game/shell/vendor/three.min.js')); console.warn = warn;
const core = require(at('game/genesis/core')), sea = require(at('game/genesis/look/sea.js'));
const world = core.createWorld(), SUN = core.unit([-4, 6, 5]);
let passed = 0; function test(name, fn) { fn(); passed++; console.log('ok   ' + name); }
function make(more, gl2 = true) {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x9fd0dc, .004);
  return { scene, sea: sea.create(Object.assign({ THREE, core, world, scene, camera: new THREE.PerspectiveCamera(), renderer: { capabilities: { isWebGL2: gl2, getMaxAnisotropy: () => 1 } } }, more)) };
}
const eyeAt = (n, up = 1.62) => core.mul(n, world.radius + world.surface(n) + up);
const frame = (n, more) => Object.assign({ time: 1, eye: eyeAt(n), altitude: 0, sun: SUN, reducedMotion: false, scene: 'surface' }, more);
const spread = count => Array.from({ length: count }, (_, i) => { const y = 1 - 2 * (i + .5) / count, a = i * 2.399963, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a)]; });
/* A half float keeps 10 bits, cut off: up to 0.1 % of the depth. */
const uniforms = s => s.mesh.material.uniforms;
const WET = [0.50944, 0.81278, 0.28261], u = core.unit(WET);

test('the module registers itself and adds one mesh', () => {
  const m = make(); assert.strictEqual(globalThis.GenesisLook.sea, sea); assert.strictEqual(m.scene.children.length, 1);
  assert.strictEqual(m.sea.info().drawCalls, 1); m.sea.dispose();
});
for (const [name, gl2, limit] of [['half-float', true, .001], ['byte', false, .08]]) test(name + ' map: every texel sampled equals world.height', () => {
  const { sea: s } = make({}, gl2); s.settle(eyeAt(u), 0); assert.strictEqual(s.info().mapWidth, 1024);
  for (let k = 0; k < 4000; k++) {
    const i = k * 379 % 1024, j = k * 131 % 512, n = sea.mapDir(i, j, 1024, 512), d = -world.height(n), got = s.depthAt(n);
    if (!gl2 && d < -4) assert.ok(got < -3.9); else assert.ok(Math.abs(got - d) <= Math.max(limit, Math.abs(d) * (gl2 ? .001 : 0)), `${i},${j}: ${got} for ${d}`);
  }
  s.dispose();
});
test('between texels the map stays near world.height where it matters, at the shore', () => {
  const { sea: s } = make(); s.settle(eyeAt(u), 0);
  const e = spread(60000).map(n => [world.height(n), n]).filter(q => Math.abs(q[0]) < 1).map(q => Math.abs(s.depthAt(q[1]) + q[0])).sort((a, b) => a - b);
  console.log(`     ${e.length} shore points: median ${e[e.length >> 1].toFixed(3)} m, 95 % ${e[e.length * .95 | 0].toFixed(3)} m, worst ${e[e.length - 1].toFixed(3)} m`);
  assert.ok(e[e.length >> 1] < .06 && e[e.length * .95 | 0] < .2); s.dispose();
});
test('the map joins at longitude 180 and holds at both poles', () => {
  const { sea: s } = make(); s.settle(eyeAt(u), 0);
  for (let la = -85; la <= 85; la += 5) assert.ok(Math.abs(s.depthAt(core.fromLatLon(la, 179.9999)) - s.depthAt(core.fromLatLon(la, -179.9999))) < .01);
  /* The last row lies 1.5 m from the pole, so the pole takes a value from that ring. */
  for (const y of [1, -1]) { const ring = Array.from({ length: 64 }, (_, i) => -world.height(sea.mapDir(i * 16, y > 0 ? 511 : 0, 1024, 512))), d = s.depthAt([0, y, 0]); assert.ok(d > Math.min(...ring) - .02 && d < Math.max(...ring) + .02); } s.dispose();
});
test('the fine window is centred on the eye, matches world.height, and moves only after 10 m', () => {
  const { sea: s } = make(), U = uniforms(s); s.settle(eyeAt(u), 0);
  const data = U.uNear.value.image.data, c = U.uC.value.toArray(), a = U.uA.value.toArray(), b = U.uB.value.toArray();
  assert.ok(core.angle(c, u) < 1e-9 && Math.abs(core.dot(a, b)) < 1e-12 && Math.abs(core.dot(a, c)) < 1e-12);
  for (let k = 0; k < 800; k++) {
    const i = k * 37 % 128, j = k * 53 % 128, x = ((i + .5) / 64 - 1) * 48 / 480, y = ((j + .5) / 64 - 1) * 48 / 480, z = Math.sqrt(1 - x * x - y * y);
    const n = core.add(core.add(core.mul(a, x), core.mul(b, y)), core.mul(c, z)), d = -world.height(n);
    assert.ok(Math.abs(THREE.DataUtils.fromHalfFloat(data[j * 128 + i]) - d) < .001 + Math.abs(d) * .001);
  }
  const go = core.tangent(u, [0, 0, 1]), count = () => s.info().cost.windows, first = count();
  s.settle(eyeAt(core.arc(u, go, 9 / 480)), 0); assert.strictEqual(count(), first);
  s.settle(eyeAt(core.arc(u, go, 11 / 480)), 0); assert.strictEqual(count(), first + 1);
  s.settle(eyeAt(u, 360), 360); assert.strictEqual(count(), first + 1); assert.strictEqual(s.info().windowOn, false); s.dispose();
});
test('baking goes on in slices during update and finishes', () => {
  const { sea: s } = make({ budgetMs: 1 }); assert.strictEqual(s.info().mapWidth, 512); assert.ok(s.info().pending);
  let n = 0; while (s.info().pending && n++ < 5000) s.update(frame(u, { time: n / 60 }));
  assert.ok(n > 2 && !s.info().pending); assert.strictEqual(s.info().mapWidth, 1024); s.dispose();
});
test('WebGL1 is used when the renderer has no WebGL2, or when asked', () => {
  const a = make({}, false).sea, b = make({ webgl1: true }).sea, c = make().sea;
  for (const s of [a, b]) { assert.strictEqual(s.info().path, 'webgl1'); assert.strictEqual(uniforms(s).uMap.value.type, THREE.UnsignedByteType); assert.strictEqual(uniforms(s).uMap.value.format, THREE.RGBAFormat); assert.strictEqual(s.mesh.material.defines.SEA_BYTES, 1); }
  assert.strictEqual(c.info().path, 'webgl2'); assert.strictEqual(uniforms(c).uMap.value.type, THREE.HalfFloatType); assert.ok(!('SEA_BYTES' in c.mesh.material.defines));
  assert.ok(!/dFdx|dFdy|fwidth|textureLod|texelFetch|#version/.test(a.mesh.material.fragmentShader)); [a, b, c].forEach(s => s.dispose());
});
test('waves move with time, and reduced motion holds them where they are', () => {
  const { sea: s } = make(), U = uniforms(s), read = () => U.uDrift.value.toArray().concat(U.uSwash.value);
  s.update(frame(u, { time: 2 })); const a = read(); s.update(frame(u, { time: 3 })); const b = read(); assert.notDeepStrictEqual(a, b);
  s.update(frame(u, { time: 9, reducedMotion: true })); assert.deepStrictEqual(read(), b); s.update(frame(u, { time: 50, reducedMotion: true })); assert.deepStrictEqual(read(), b); assert.ok(s.info().frozen);
  s.update(frame(u, { time: 51 })); assert.notDeepStrictEqual(read(), b); s.dispose();
  const still = make().sea; still.update(frame(u, { time: 77, reducedMotion: true })); assert.strictEqual(still.info().clock, 0); still.dispose();
});
test('a long session keeps the drift numbers small', () => {
  const { sea: s } = make(); s.update(frame(u, { time: 1e6 })); uniforms(s).uDrift.value.toArray().forEach(x => assert.ok(x >= 0 && x < 1)); assert.ok(uniforms(s).uSwash.value < 6.2832); s.dispose();
});
test('the surface is the sea-level sphere, front faces out, and the cap follows the eye', () => {
  const { sea: s } = make(), g = s.mesh.geometry, p = g.attributes.position, r = world.radius + .03;
  for (let i = 0; i < p.count; i++) assert.ok(Math.abs(Math.hypot(p.getX(i), p.getY(i), p.getZ(i)) - r) < 1e-3);
  const v = k => new THREE.Vector3().fromBufferAttribute(p, g.index.getX(k)); let sag = 0;
  for (let k = 0; k < g.index.count; k += 3) {
    const a = v(k), b = v(k + 1), c = v(k + 2), mid = a.clone().add(b).add(c).divideScalar(3), out = b.clone().sub(a).cross(c.clone().sub(a));
    assert.ok(out.dot(mid) > 0, 'face ' + k / 3); if (Math.acos(Math.min(1, mid.y / mid.length())) * 480 < 100) sag = Math.max(sag, r - mid.length());
  }
  console.log(`     flat triangles sag at most ${(sag * 1000).toFixed(1)} mm within 100 m of the eye`); assert.ok(sag < .02);
  for (const n of [[0, 1, 0], [0, -1, 0], u, core.mul(u, -1)]) { s.update(frame(n)); assert.ok(core.angle(new THREE.Vector3(0, 1, 0).applyQuaternion(s.mesh.quaternion).toArray(), n) < 1e-6); }
  s.dispose();
});
test('draw settings: after the ground, writes depth, takes the scene fog and its colour', () => {
  const { sea: s, scene } = make(), m = s.mesh.material; assert.ok(m.transparent && m.depthTest && m.depthWrite && m.fog && s.mesh.renderOrder < 0);
  scene.fog.color.set(0x040b14); s.update(frame(u)); assert.ok(uniforms(s).uHorizon.value.equals(scene.fog.color)); scene.fog = null; s.update(frame(u)); s.dispose();
});
test('dispose frees every geometry, material and texture it made, once, and stops all work', () => {
  const live = new Set(), made = [], spied = Object.assign({}, THREE);
  for (const k of ['DataTexture', 'BufferGeometry', 'ShaderMaterial']) spied[k] = class extends THREE[k] { constructor(...a) { super(...a); live.add(this); made.push(k); this.addEventListener('dispose', () => { assert.ok(live.delete(this), k + ' disposed twice'); }); } };
  const { sea: s, scene } = make({ THREE: spied }); s.settle(eyeAt(u), 0); s.update(frame(u));
  assert.strictEqual(made.length, 6); assert.strictEqual(live.size, 5); /* the half-size map went when the full one came */
  s.dispose(); assert.strictEqual(live.size, 0); assert.strictEqual(scene.children.length, 0);
  s.dispose(); s.update(frame(u)); s.settle(eyeAt(u), 0); assert.strictEqual(made.length, 6); assert.ok(s.info().disposed);
  const early = make({ THREE: spied }).sea; early.dispose(); assert.strictEqual(live.size, 0);
});
console.log(passed + ' passed');
