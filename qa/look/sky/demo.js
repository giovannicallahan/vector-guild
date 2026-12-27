/* Demo for look/sky.js and look/shadow.js. ?at=noon|dusk|night|orbit|limb|ship &t=seconds &alt= &yaw= &pitch= (degrees) &clean=1
   &off=1 today's view.js lighting   &cx=0 the fallback sky   &limb=1 the optional rim of air   &env=0 no reflections   &gl=1 WebGL 1   &ship=1 park the ship at any preset
   Drag to look, W and S to climb and sink. The ground is view.js's: same streamer, bands and Lambert paint. */
(function () {
'use strict';
var q = new URLSearchParams(location.search), at = q.get('at') || 'ship', off = q.get('off') === '1', T = THREE, core = GenesisCore, world = core.createWorld(), R = world.radius, canvas = document.getElementById('c');
function num(k, d) { return q.has(k) && isFinite(+q.get(k)) ? +q.get(k) : d; }
function v3(a) { return new T.Vector3(a[0], a[1], a[2]); }
var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: true, context: q.get('gl') === '1' ? canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true }) : undefined }), scene = new T.Scene(), camera = new T.PerspectiveCamera(66, 1, .1, 6000), SUN = GenesisLook.sky.model.SUN;
var B = [0.08428360707715117, 0.2546019482055276, 0.9633660371572241], F = core.unit([-0.401933851733823, 0.3090169943749474, -0.8619499266302462]);
function sunward(n, right) { return core.turnHeading(n, core.tangent(n, SUN), (right || 0) * core.DEG); }
/* Dry, gentle ground with the sun about deg up, nearest to a start. */
function land(from, deg) {
  var best = from, cost = 1e9; for (var a = 0; a < 360; a += 5) for (var d = 0; d < 1.6; d += .04) {
    var n = core.arc(from, core.turnHeading(from, core.tangent(from, [0, 1, 0]), a * core.DEG), d), h = world.height(n); if (h < 3 || h > 22) continue;
    var k = Math.abs(Math.asin(core.dot(n, SUN)) / core.DEG - deg) * 3 + d * 20; if (k < cost && world.slope(n) < .16) { cost = k; best = n; }
  } return best;
}
/* A time with the moon well lit and 9 to 40 degrees up over n. */
function moonlit(n) { var best = 0, score = -1; for (var t = 0; t < 480; t += 4) { var e = core.moonElevation(world, n, t, 2), k = GenesisLook.sky.model.phase(core.moonAt(t).position, core.mul(n, R)); if (e > .3 && e < .75 && k > score && !core.moonBehind(world, n, t, 2)) { score = k; best = t; } } return best; }
var PRESETS = {
  noon: function () { var n = land(B, 60); return { n: n, h: sunward(n, 115), alt: 1.7, pitch: .06, t: 0 }; },
  dusk: function () { var n = land(F, 1.5); return { n: n, h: sunward(n, 14), alt: 6, pitch: .1, t: 0 }; },
  night: function () { var n = land(core.unit([.5, -.35, -.75]), -40), t = moonlit(n), m = core.moonAt(t).position; return { n: n, h: core.turnHeading(n, core.tangent(n, m), .3), alt: 4, pitch: .2, t: t }; },
  orbit: function () { var n = core.unit([.75, .2, .62]); return { n: n, h: sunward(n, 70), alt: 360, pitch: -.78, t: 40 }; },
  limb: function () { var n = core.unit(core.cross(SUN, [0, 1, 0])); return { n: n, h: sunward(n, 12), alt: 700, pitch: -.95, t: 330 }; }
};
/* The most tilted landing the real check allows within 90 m, up to 10 degrees. */
function steepest(s) {
  var best = s, tilt = 0; for (var a = 0; a < 360; a += 12) for (var d = 6; d < 90; d += 6) { var n = core.arc(B, core.turnHeading(B, core.tangent(B, [0, 1, 0]), a * core.DEG), d / R); for (var k = 0; k < 360; k += 45) { var h = core.turnHeading(n, core.tangent(n, [0, 1, 0]), k * core.DEG), c = core.landingCheck(world, n, h); if (c.ok && c.details.tilt > tilt) { tilt = c.details.tilt; best = { n: n, h: h }; } } }
  return best;
}
var place = PRESETS[at] ? PRESETS[at]() : null, shipF = null, details = null, wants = !place || q.get('ship') === '1';
if (wants) {
  var s = core.nearestSafe(world, place ? place.n : B, 120); if (q.get('steep') === '1') s = steepest(s); shipF = core.shipFrame(world, s.n, s.h, 0, true); details = core.landingCheck(world, s.n, s.h).details;
  var n1 = core.arc(s.n, core.turnHeading(s.n, s.h, num('side', 215) * core.DEG), num('dist', 19) / R), up1 = num('alt', 3), eye1 = core.mul(n1, R + Math.max(0, world.height(n1)) + up1), look1 = core.unit(core.mad(shipF.at([0, .6, 0]), eye1, -1));
  place = { n: n1, h: core.tangent(n1, look1), alt: up1, pitch: Math.asin(core.dot(look1, n1)), t: place ? place.t : 0 };
}
var yaw = num('yaw', 0) * core.DEG, pitch = place.pitch + num('pitch', 0) * core.DEG, alt = num('alt', place.alt), t = num('t', place.t);

/* ---- ground, sea and moon as in view.js ---- */
var BANDS = [[-20, 0x0d4460], [-3, 0x1f7f93], [0, 0xe2c48b], [2.6, 0x9dbd69], [10, 0x3f8d6c], [18, 0xb77551], [29, 0xe3ab80], [38, 0xf5e8d4]].map(function (b) { return [b[0], new T.Color(b[1])]; }), mixed = new T.Color(), ground = new T.MeshLambertMaterial({ vertexColors: true }), meshes = {}, shown = [];
function tint(h) { var i = BANDS.length - 1; while (i > 0 && BANDS[i][0] > h) i--; mixed.copy(BANDS[i][1]); return BANDS[i + 1] ? mixed.lerp(BANDS[i + 1][1], Math.max(0, Math.min(1, (h - BANDS[i][0]) / (BANDS[i + 1][0] - BANDS[i][0])))) : mixed; }
var streamer = core.createStreamer(world, { onLoad: function (p) {
  var g = new T.BufferGeometry(), c = new Uint8Array(p.vertexCount * 3); for (var i = 0; i < p.vertexCount; i++) { var k = tint(p.heights[i]); c[3 * i] = k.r * 255; c[3 * i + 1] = k.g * 255; c[3 * i + 2] = k.b * 255; }
  g.setAttribute('position', new T.BufferAttribute(p.positions, 3)); g.setAttribute('normal', new T.BufferAttribute(p.normals, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3, true)); g.setIndex(new T.BufferAttribute(p.indices, 1)); g.boundingSphere = new T.Sphere(v3(p.center), p.boundingRadius);
  var m = new T.Mesh(g, ground); m.visible = false; meshes[p.key] = m; scene.add(m);
}, onEvict: function (p) { scene.remove(meshes[p.key]); meshes[p.key].geometry.dispose(); delete meshes[p.key]; } });
scene.add(new T.Mesh(new T.SphereGeometry(R + .03, 192, 96), new T.MeshLambertMaterial({ color: 0x2a93a8, transparent: true, opacity: .82 })));
var moon = new T.Group(), M = core.MOON, axis = v3(core.unit(core.cross(M.start, M.toward))), face = new T.MeshLambertMaterial({ color: 0xe0bfa5, fog: false }), mare = new T.MeshLambertMaterial({ color: 0xa98873, fog: false });
moon.add(new T.Mesh(new T.IcosahedronGeometry(M.radius, 5), face)); [[.12, .2, 46], [-.42, .1, 34], [.2, -.45, 26]].forEach(function (s) { var z = Math.sqrt(1 - s[0] * s[0] - s[1] * s[1]), r = M.radius - s[2] * .72, m = new T.Mesh(new T.SphereGeometry(s[2], 24, 16), mare); m.position.set(s[0] * r, s[1] * r, z * r); moon.add(m); }); scene.add(moon);

var sky = null, shadow = null, old = null, errors = [], ship = null, dressed = null;
if (!off) {
  sky = GenesisLook.sky.create({ THREE: T, core: core, world: world, scene: scene, camera: camera, renderer: renderer, environment: q.get('env') !== '0', limb: q.get('limb') === '1', sky: q.get('cx') === '0' ? null : undefined });
  sky.mountMoon(moon); shadow = GenesisLook.shadow.create({ THREE: T, core: core, world: world, scene: scene }); shadow.park(shipF, details);
} else { var sun = new T.DirectionalLight(0xffecd0, 2.2); sun.position.set(-4, 6, 5); scene.add(sun, new T.AmbientLight(0xd4e6f2, 1.5)); scene.background = new T.Color(0x9fd0dc); scene.fog = new T.FogExp2(0x9fd0dc, .004); old = { day: new T.Color(0x9fd0dc), space: new T.Color(0x040b14) }; }
if (wants) {
  ship = GenesisHost.Art.build(T, 'Gear', errors); var group = new T.Group(); group.matrixAutoUpdate = false; group.matrix.makeBasis(v3(shipF.right), v3(shipF.up), v3(shipF.forward).negate()).setPosition(v3(shipF.origin));
  if (ship) { group.add(ship.object); if (sky) dressed = sky.dressShip(ship.object); ['LF', 'RF', 'LA', 'RA'].forEach(function (k, i) { var d = Math.max(-.3, Math.min(.3, details.legs[i])); ship.named('KE_Pad_' + k).position.y = -.66 + d; ship.named('KE_Link_' + k).scale.y = 1 - d / .34; }); }
  var ramp = new T.Mesh(new T.BoxGeometry(2.02, .085, 2.6).translate(0, -.0425, 1.3), new T.MeshLambertMaterial({ color: 0xffbf5e })); ramp.position.z = 5; ramp.rotation.x = Math.atan2(.66 - (details.rampHigh || 0) - .085, 2.5); group.add(ramp); scene.add(group);
}

function pose() {
  var n = place.n, h = core.turnHeading(n, place.h, yaw), up = v3(n), aim = v3(h), right = new T.Vector3().crossVectors(aim, up).normalize();
  aim.multiplyScalar(Math.cos(pitch)).addScaledVector(up, Math.sin(pitch)).normalize(); up.crossVectors(right, aim); camera.position.copy(v3(n)).multiplyScalar(R + Math.max(0, world.height(n)) + alt); camera.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right, up, aim.negate()));
  camera.near = alt > 60 ? 1 : .1; camera.updateProjectionMatrix();
}
function resize() { renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; }
function update() {
  pose(); var eye = camera.position.toArray(); streamer.update(eye, 1.5 + Math.max(0, Math.min(3, alt / 100)));
  shown.forEach(function (m) { m.visible = false; }); shown = streamer.visible().map(function (p) { return meshes[p.key]; }); shown.forEach(function (m) { m.visible = true; });
  var m = core.moonAt(t), z = v3(m.facing); moon.position.fromArray(m.position); moon.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(axis, z).normalize(), axis, z));
  if (sky) { sky.update({ time: t, eye: eye, up: place.n, altitude: alt, reducedMotion: false }); shadow.update({ light: sky.light(), visible: true }); }
  else { var k = Math.max(0, Math.min(1, (alt - 40) / 260)); k = k * k * (3 - 2 * k); scene.background.copy(old.day).lerp(old.space, k); scene.fog.color.copy(scene.background); scene.fog.density = .004 * Math.pow(1 - k, 2); }
}
function settle() { for (var i = 0; i < 40; i++) { update(); if (!streamer.pump(400)) break; } }
function draw() { update(); renderer.info.autoReset = false; renderer.info.reset(); renderer.render(scene, camera); }
var gl = renderer.getContext(), px = new Uint8Array(4);
window.look = {
  sky: sky, shadow: shadow, errors: errors, dressed: dressed && dressed.count, tilt: details && details.tilt / core.DEG,
  set: function (o) { if (o.alt !== undefined) alt = o.alt; if (o.t !== undefined) t = o.t; if (o.yaw !== undefined) yaw = o.yaw * core.DEG; if (o.pitch !== undefined) pitch = o.pitch * core.DEG; settle(); draw(); words(); },
  /* ms per frame, GPU included: readPixels waits for the picture. */
  time: function (count) { var out = [], i; for (i = 0; i < 10; i++) draw(); for (i = 0; i < count; i++) { var t0 = performance.now(); draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); out.push(performance.now() - t0); } out.sort(function (a, b) { return a - b; }); return { median: +out[count >> 1].toFixed(2), p95: +out[Math.floor(count * .95)].toFixed(2), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
  /* The drawn pixel at a world direction and the JS model's colour for it, sRGB 0-255. Only means something where nothing stands in front. */
  compare: function (dir) { draw(); var p = v3(dir).multiplyScalar(1000).add(camera.position).project(camera); if (p.z > 1 || Math.abs(p.x) > .99 || Math.abs(p.y) > .99) return null; gl.readPixels(Math.floor((p.x + 1) / 2 * gl.drawingBufferWidth), Math.floor((p.y + 1) / 2 * gl.drawingBufferHeight), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); var c = sky.colorAt(dir), k = new T.Color().setRGB(Math.min(1, c[0]), Math.min(1, c[1]), Math.min(1, c[2]), T.LinearSRGBColorSpace).getHex(); return { drawn: Array.from(px.slice(0, 3)), model: [k >> 16, k >> 8 & 255, k & 255] }; },
  /* The same along a line from delta degrees above the horizon ahead. Hides everything but the sky. */
  horizon: function (delta) { var kept = scene.children.filter(function (c) { return c.visible && c.name.indexOf('look-sky') && !c.isLight; }); kept.forEach(function (c) { c.visible = false; }); update(); shown.forEach(function (m) { m.visible = false; }); var h = sky.horizonAhead(), a = (delta || 0) * core.DEG, d = core.unit(core.add(core.mul(h, Math.cos(a)), core.mul(core.tangent(h, place.n), Math.sin(a)))); var hold = shown; shown = []; var real = streamer.visible; streamer.visible = function () { return []; }; var r = look.compare(d); streamer.visible = real; shown = hold; kept.forEach(function (c) { c.visible = true; }); draw(); return r; },
  /* Shadow pixels the ground swallows: the picture against one whose shadow is pulled ten times further toward the eye. Ship hidden. */
  buried: function () {
    var m = scene.getObjectByName('look-ship-shadow').material, v = m.vertexShader, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4), b = new Uint8Array(w * h * 4), c = new Uint8Array(w * h * 4), i, differ = 0, all = 0, s = scene.getObjectByName('look-ship-shadow');
    group.visible = false; draw(); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); m.vertexShader = v.replace('.9985', '.985'); m.needsUpdate = true; draw(); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); m.vertexShader = v; m.needsUpdate = true; m.visible = false; draw(); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, c); m.visible = true; group.visible = true; draw();
    for (i = 0; i < a.length; i += 4) { if (Math.abs(b[i + 1] - c[i + 1]) > 8) { all++; if (Math.abs(a[i + 1] - b[i + 1]) > 8) differ++; } } return { shadow: all, buried: differ };
  },
  memory: function () { return Object.assign({ scene: scene.children.length }, renderer.info.memory); },
  gpu: function () { var e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); }
};
function words() { var o = document.getElementById('i'), nav = document.querySelector('nav'); if (q.get('clean') === '1') { o.hidden = nav.hidden = true; return; } if (!sky) { o.textContent = 'today: flat sky, fixed lights'; return; } var i = sky.info(); o.textContent = i.sky + '  sun ' + i.sunElevation.toFixed(1) + '°  light ' + i.light + '  moon ' + Math.round(i.moonPhase * 100) + '% lit, ' + i.moonElevation.toFixed(0) + '° up  altitude ' + alt.toFixed(0) + ' m  reflections ' + (i.environment.on ? i.environment.count : i.environment.reason); }
document.querySelector('nav').innerHTML = ['noon', 'dusk', 'night', 'orbit', 'limb', 'ship'].map(function (k) { return '<a href="?at=' + k + '">' + k + '</a>'; }).join('') + '<a href="?at=' + at + (off ? '' : '&off=1') + '">' + (off ? 'new look' : 'today’s look') + '</a>';
addEventListener('resize', function () { resize(); draw(); }); addEventListener('pointermove', function (e) { if (e.buttons) { yaw += e.movementX * .004; pitch = Math.max(-1.5, Math.min(1.5, pitch + e.movementY * .004)); settle(); draw(); words(); } }); addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === 'w' || k === 's') { alt = Math.max(1.6, alt * (k === 'w' ? 1.08 : .93)); settle(); draw(); words(); } });
resize(); settle(); draw(); words();
/* ready once the moon's two pictures have decoded */
var tries = 0; (function wait() { if (!sky || sky.info().moonMaps === 2 || tries++ > 60) { draw(); words(); window.ready = true; } else setTimeout(wait, 50); })();
})();
