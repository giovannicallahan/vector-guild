/* Demo of game/genesis/look/terrain.js on real streamed patches. Streaming, light, fog and sea are copied from host/view.js. */
(function () {
'use strict';
var T = THREE, core = GenesisCore, Q = new URLSearchParams(location.search), world = core.createWorld(), R = world.radius, canvas = document.getElementById('c'), say = document.getElementById('t');
var BANDS = [[-20, 0x0d4460], [-3, 0x1f7f93], [0, 0xe2c48b], [2.6, 0x9dbd69], [10, 0x3f8d6c], [18, 0xb77551], [29, 0xe3ab80], [38, 0xf5e8d4]];
/* n: where, to: look toward, up: eye height over the ground, pitch: radians */
var S = [.10156309149902497, .26723837607825685, .9582633191332207], K = [.11717760144036568, .27479839189018057, .9543349797294729], F = [.102121981888039, .2764761098339808, .9555794375698587], M = [.07194094730482707, .18738131458572463, .9796492959447324], G = [.10550628605979191, .36243803828370164, .9260167881884925];
var AT = {
  K: { n: S, to: K, up: 1.62, pitch: .04 }, channel: { n: K, to: F, up: 1.62, pitch: -.32 }, shore: { n: core.unit([.0745, .204, .976]), to: core.unit([-.06, .2, .976]), up: 2.6, pitch: -.16 },
  slope: { n: [.3604955373645226, .3019934136454244, .8825207904945059], to: [.3134793687213714, .30857850672145304, .8980590826706872], up: 1.62, pitch: .3 }, orbit: { n: K, to: G, up: 360, pitch: -1.3 },
  low: { n: core.unit([.09, .2, .976]), to: G, up: 45, pitch: -.45 }, down: { n: S, to: K, up: 1.62, pitch: -1.2 }
};
var at = AT[Q.get('at')] || AT.K, old = Q.has('old'), renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'default' });
renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight, false);
var scene = new T.Scene(), camera = new T.PerspectiveCamera(66, innerWidth / innerHeight, .1, 6000), day = new T.Color(0x9fd0dc), space = new T.Color(0x040b14);
var sun = new T.DirectionalLight(0xffecd0, 2.2); sun.position.set(-4, 6, 5); scene.add(sun, new T.AmbientLight(0xd4e6f2, 1.5));
scene.background = day.clone(); scene.fog = new T.FogExp2(0x9fd0dc, .004);
var look = GenesisLook.terrain.create({ THREE: T, core: core, world: world, renderer: renderer, quality: Q.get('quality'), vertexOnly: Q.has('fallback') });
if (Q.has('break')) { var edit = look.material.onBeforeCompile; look.material.onBeforeCompile = function (s) { edit(s); if (look.info().mode === 'shader') s.fragmentShader += '\nbroken\n'; }; }
var plain = new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), bands = BANDS.map(function (b) { return [b[0], new T.Color(b[1])]; }), mix = new T.Color();
function tint(h) { var i = bands.length - 1; while (i > 0 && bands[i][0] > h) i--; mix.copy(bands[i][1]); return bands[i + 1] ? mix.lerp(bands[i + 1][1], Math.max(0, Math.min(1, (h - bands[i][0]) / (bands[i + 1][0] - bands[i][0])))) : mix; }
var meshes = {}, shown = [], paintMs = 0, painted = 0;
function loaded(p) {
  var g = new T.BufferGeometry(), c, t = performance.now();
  if (old) { c = new Uint8Array(p.vertexCount * 3); for (var i = 0; i < p.vertexCount; i++) { var q = tint(p.heights[i]); c[3 * i] = q.r * 255; c[3 * i + 1] = q.g * 255; c[3 * i + 2] = q.b * 255; } } else c = look.paint(p);
  paintMs += performance.now() - t; painted++;
  g.setAttribute('position', new T.BufferAttribute(p.positions, 3)); g.setAttribute('normal', new T.BufferAttribute(p.normals, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3, true)); if (!old) { var more = look.attributesFor(p); for (var name in more) g.setAttribute(name, new T.BufferAttribute(more[name].array, more[name].itemSize, more[name].normalized)); } g.setIndex(new T.BufferAttribute(p.indices, 1));
  g.boundingSphere = new T.Sphere(new T.Vector3().fromArray(p.center), p.boundingRadius);
  var m = new T.Mesh(g, old ? plain : look.material); m.matrixAutoUpdate = false; m.visible = false; meshes[p.key] = m; scene.add(m);
}
var streamer = core.createStreamer(world, { onLoad: loaded, onEvict: function (p) { scene.remove(meshes[p.key]); meshes[p.key].geometry.dispose(); delete meshes[p.key]; } });
scene.add(new T.Mesh(new T.SphereGeometry(R + .03, 192, 96), new T.MeshLambertMaterial({ color: 0x2a93a8, transparent: true, opacity: .82 })));

function place(a) {
  var up = new T.Vector3().fromArray(a.n), ahead = new T.Vector3().fromArray(a.to).sub(up); ahead.addScaledVector(up, -ahead.dot(up)).normalize();
  var right = new T.Vector3().crossVectors(ahead, up), aim = ahead.multiplyScalar(Math.cos(a.pitch)).addScaledVector(up, Math.sin(a.pitch)).normalize(), top = new T.Vector3().crossVectors(right, aim);
  camera.position.copy(up).multiplyScalar(R + world.surface(a.n) + a.up); camera.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right, top, aim.clone().negate()));
  var high = Math.max(0, Math.min(1, (a.up - 40) / 260)); high = high * high * (3 - 2 * high);
  scene.background.copy(day).lerp(space, high); scene.fog.color.copy(scene.background); scene.fog.density = .004 * Math.pow(1 - high, 2); camera.near = a.up > 60 ? 1 : .1; camera.updateProjectionMatrix();
  for (var k = 0; k < 40; k++) { streamer.update(camera.position.toArray(), 1.5 + Math.max(0, Math.min(3, a.up / 100))); if (!streamer.pump(1000)) break; }
  shown.forEach(function (m) { m.visible = false; }); shown = streamer.visible().map(function (p) { return meshes[p.key]; }); shown.forEach(function (m) { m.visible = true; });
}
function draw() { look.update({ camera: camera }); renderer.render(scene, camera); }
/* Median ms for one frame, drawn back to back and closed by a pixel read, so it holds the GPU's work. */
function bench(frames) {
  var gl = renderer.getContext(), px = new Uint8Array(4), runs = [];
  for (var k = 0; k < 9; k++) { var t = performance.now(); for (var i = 0; i < frames; i++) draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); runs.push((performance.now() - t) / frames); }
  runs.sort(function (a, b) { return a - b; }); return { ms: +runs[4].toFixed(3), best: +runs[0].toFixed(3), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
}
function begin() {
  place(at); draw(); draw(); draw();
  var f = look.info(); say.textContent = (Q.get('at') || 'K') + ' · ' + (old ? 'host material now' : 'new ground, ' + f.mode + ' ' + f.quality + (f.layers.length ? ', ' + f.layers.join(' + ') : '')) + ' · ' + renderer.info.render.calls + ' calls';
  window.Demo = { ready: true, look: look, bench: bench, renderer: renderer, place: place, AT: AT, draw: draw, streamer: streamer, scene: scene, camera: camera, paint: function () { return { patches: painted, msPerPatch: +(paintMs / Math.max(1, painted)).toFixed(3) }; } };
}
if (!old && !Q.has('proc')) look.setLayers({ detail: window.PelaraGround });
if (old || Q.has('nopigment')) begin();
else { var img = new Image(); img.onload = function () { look.setLayers({ pigment: img }); begin(); }; img.src = window.HookPigment; }
addEventListener('resize', function () { if (!window.Demo) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; place(at); draw(); });
})();
