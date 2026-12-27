/* Sea demo. ?at=shore|along|skim|orbit|limb|night &t=seconds (still; without it the clock runs) &reduced=1 &sea=0 (none) &sea=old (the shell
   view.js draws today) &floor=old (view.js sea-floor colours) &gl=1 (WebGL1) &turn=deg &pitch=deg &alt=m.
   Ground, fog, lights and sky follow game/genesis/host/view.js. */
(function () {
'use strict';
var T = THREE, core = GenesisCore, world = core.createWorld(), R = world.radius, q = new URLSearchParams(location.search), canvas = document.getElementById('c');
var SUN = core.unit([-4, 6, 5]);
var AT = {
  shore: { n: [0.33123, 0.94344, 0.01465], alt: 0, pitch: -7, turn: 0 },
  along: { n: [0.33123, 0.94344, 0.01465], alt: 0, pitch: -14, turn: 60 },
  skim: { n: [0.50944, 0.81278, 0.28261], alt: 0, pitch: -5, turn: 0 },
  orbit: { n: [0.1, 0.35, 0.93], alt: 360, pitch: -69, turn: 0 },
  limb: { n: [0.1, 0.35, 0.93], alt: 360, pitch: -42, turn: 0 },
  night: { n: [0.35608, -0.89877, -0.25575], alt: 60, pitch: -25, turn: 0 }
};
var gl1 = q.get('gl') === '1', attrs = { antialias: true, alpha: false }, context = canvas.getContext(gl1 ? 'webgl' : 'webgl2', attrs);
var renderer = new T.WebGLRenderer(Object.assign({ canvas: canvas, context: context }, attrs));
var scene = new T.Scene(), camera = new T.PerspectiveCamera(66, 1, .1, 6000), day = new T.Color(0x9fd0dc), space = new T.Color(0x040b14);
scene.background = new T.Color(); scene.fog = new T.FogExp2(0x9fd0dc, .004);
var light = new T.DirectionalLight(0xffecd0, 2.2); light.position.fromArray(SUN); scene.add(light, new T.AmbientLight(0xd4e6f2, 1.5));

var BANDS = (q.get('floor') === 'old' ? [[-20, 0x0d4460], [-3, 0x1f7f93]] : [[-20, 0x2b3f3e], [-6, 0x6f7a5c], [-1.5, 0xb59f6e]]).concat([[0, 0xe2c48b], [2.6, 0x9dbd69], [10, 0x3f8d6c], [18, 0xb77551], [29, 0xe3ab80], [38, 0xf5e8d4]]).map(function (b) { return [b[0], new T.Color(b[1])]; });
var mix = new T.Color(), land = new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), meshes = {}, shown = [];
function tint(h) { var i = BANDS.length - 1; while (i > 0 && BANDS[i][0] > h) i--; mix.copy(BANDS[i][1]); return BANDS[i + 1] ? mix.lerp(BANDS[i + 1][1], Math.max(0, Math.min(1, (h - BANDS[i][0]) / (BANDS[i + 1][0] - BANDS[i][0])))) : mix; }
var streamer = core.createStreamer(world, {
  onLoad: function (p) {
    var g = new T.BufferGeometry(), c = new Uint8Array(p.vertexCount * 3); for (var i = 0; i < p.vertexCount; i++) { var k = tint(p.heights[i]); c[3 * i] = k.r * 255; c[3 * i + 1] = k.g * 255; c[3 * i + 2] = k.b * 255; }
    g.setAttribute('position', new T.BufferAttribute(p.positions, 3)); g.setAttribute('normal', new T.BufferAttribute(p.normals, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3, true)); g.setIndex(new T.BufferAttribute(p.indices, 1));
    g.boundingSphere = new T.Sphere(new T.Vector3().fromArray(p.center), p.boundingRadius); var m = new T.Mesh(g, land); m.matrixAutoUpdate = false; m.visible = false; meshes[p.key] = m; scene.add(m);
  },
  onEvict: function (p) { var m = meshes[p.key]; scene.remove(m); m.geometry.dispose(); delete meshes[p.key]; }
});
var sea = null, old = null, mode = q.get('sea') || '1';
if (mode === 'old') { old = new T.Mesh(new T.SphereGeometry(R + .03, 192, 96), new T.MeshLambertMaterial({ color: 0x2a93a8, transparent: true, opacity: .82 })); scene.add(old); }
else if (mode !== '0') sea = GenesisLook.sea.create({ THREE: T, core: core, world: world, scene: scene, camera: camera, renderer: renderer });

var place = Object.assign({}, AT[q.get('at')] || AT.shore), eye = [0, 0, 0], reduced = q.get('reduced') === '1', still = q.has('t');
['alt', 'pitch', 'turn'].forEach(function (k) { if (q.has(k)) place[k] = +q.get(k); });
function aim(p) {
  Object.assign(place, p); var n = core.unit(place.n), h = core.turnHeading(n, core.tangent(n, SUN), place.turn * Math.PI / 180), r = R + world.surface(n) + place.alt + 1.62, a = place.pitch * Math.PI / 180;
  eye = core.mul(n, r); var f = core.add(core.mul(h, Math.cos(a)), core.mul(n, Math.sin(a))), up = core.add(core.mul(n, Math.cos(a)), core.mul(h, -Math.sin(a)));
  camera.position.fromArray(eye); camera.up.fromArray(up); camera.lookAt(eye[0] + f[0], eye[1] + f[1], eye[2] + f[2]);
  var k = Math.max(0, Math.min(1, (place.alt - 40) / 260)); k = k * k * (3 - 2 * k); scene.background.copy(day).lerp(space, k); scene.fog.color.copy(scene.background); scene.fog.density = .004 * Math.pow(1 - k, 2);
  camera.near = place.alt > 60 ? 1 : .1; size();
}
function size() { var w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
function ground(all) {
  streamer.update(eye, 1.5 + Math.max(0, Math.min(3, place.alt / 100))); streamer.pump(all ? 1e4 : 2);
  shown.forEach(function (m) { m.visible = false; }); shown = streamer.visible().map(function (p) { return meshes[p.key]; }); shown.forEach(function (m) { m.visible = true; });
}
function draw(t) {
  if (sea) sea.update({ time: t, eye: eye, altitude: place.alt, sun: SUN, reducedMotion: reduced, scene: place.alt > 300 ? 'orbit' : place.alt > 0 ? 'bridge' : 'surface' });
  renderer.render(scene, camera);
}
addEventListener('resize', size);
aim({}); ground(true); if (sea && still) sea.settle(eye, place.alt); draw(+q.get('t') || 0);
if (!still) (function loop(ms) { ground(false); draw(ms / 1000); requestAnimationFrame(loop); })(0);
window.seaDemo = {
  ready: true, get sea() { return sea; }, renderer: renderer, scene: scene, aim: aim, places: AT,
  draw: function (t, isReduced) { if (isReduced !== undefined) reduced = isReduced; ground(true); if (sea) sea.settle(eye, place.alt); draw(t || 0); },
  pixels: function () { var g = renderer.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, a = new Uint8Array(w * h * 4); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, a); return { w: w, h: h, a: a }; },
  /* Whole frames, each ended by a one-pixel read so the GPU has really finished. Browser clocks step by 0.1 ms: use the mean. */
  time: function (frames) {
    var g = renderer.getContext(), px = new Uint8Array(4), out = [], i, sum = 0;
    for (i = 0; i < frames + 20; i++) { var t0 = performance.now(); draw(i / 60); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); if (i >= 20) out.push(performance.now() - t0); }
    out.forEach(function (x) { sum += x; }); out.sort(function (a, b) { return a - b; }); return { mean: sum / out.length, median: out[out.length >> 1], p95: out[Math.floor(out.length * .95)], calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  },
  show: function (on) { if (sea) sea.mesh.visible = on; }
};
})();
