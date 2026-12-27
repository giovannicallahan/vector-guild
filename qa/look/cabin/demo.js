/* Standalone look study of game/genesis/look/cabin.js. Ground, sky, fog and lights copy host/view.js as of 2026-12-26 and the
   cabin gets the same calls the host would make. window.Demo: { ready, info, errors, measure() }. */
(function () {
'use strict';
var T = THREE, core = GenesisCore, world = core.createWorld(), R = world.radius, q = new URLSearchParams(location.search), at = q.get('at') || 'pilot', which = q.get('state') || (/flight|orbit|descent/.test(at) ? 'fresh' : 'landed');
var canvas = document.getElementById('c'), errors = [], renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: true }), scene = new T.Scene(), camera = new T.PerspectiveCamera(66, 1, .1, 6000);
var BANDS = [[-20, 0x0d4460], [-3, 0x1f7f93], [0, 0xe2c48b], [2.6, 0x9dbd69], [10, 0x3f8d6c], [18, 0xb77551], [29, 0xe3ab80], [38, 0xf5e8d4]].map(function (b) { return [b[0], new T.Color(b[1])]; });
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function v3(a) { return new T.Vector3(a[0], a[1], a[2]); }
var mix = new T.Color(); function tint(h) { var i = BANDS.length - 1; while (i > 0 && BANDS[i][0] > h) i--; mix.copy(BANDS[i][1]); return BANDS[i + 1] ? mix.lerp(BANDS[i + 1][1], clamp((h - BANDS[i][0]) / (BANDS[i + 1][0] - BANDS[i][0]), 0, 1)) : mix; }
var sun = new T.DirectionalLight(0xffecd0, 2.2); sun.position.set(-4, 6, 5); scene.add(sun, new T.AmbientLight(0xd4e6f2, 1.5));
var land = new T.MeshLambertMaterial({ vertexColors: true }), patches = {};
var streamer = core.createStreamer(world, { onLoad: function (p) {
  var g = new T.BufferGeometry(), c = new Uint8Array(p.vertexCount * 3); for (var i = 0; i < p.vertexCount; i++) { var k = tint(p.heights[i]); c[3 * i] = k.r * 255; c[3 * i + 1] = k.g * 255; c[3 * i + 2] = k.b * 255; }
  g.setAttribute('position', new T.BufferAttribute(p.positions, 3)); g.setAttribute('normal', new T.BufferAttribute(p.normals, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3, true)); g.setIndex(new T.BufferAttribute(p.indices, 1));
  g.boundingSphere = new T.Sphere(v3(p.center), p.boundingRadius); var m = new T.Mesh(g, land); m.visible = false; patches[p.key] = m; scene.add(m);
}, onEvict: function (p) { var m = patches[p.key]; if (m) { scene.remove(m); m.geometry.dispose(); delete patches[p.key]; } } });
scene.add(new T.Mesh(new T.SphereGeometry(R + .03, 192, 96), new T.MeshLambertMaterial({ color: 0x2a93a8, transparent: true, opacity: .82 })));

/* The proposed basin landing, as in host/session.js. &site=R, F or U gives the other three surveyed landings. */
var site = { B: [15.390625, 5.015625, 260], R: [15.6953125, 13.8125, 93], F: [13.453125, -152.6640625, 97], U: [-1.0078125, -73.8828125, 108] }[q.get('site') || 'B'];
var n = core.fromLatLon(site[0], site[1]), h = core.turnHeading(n, core.tangent(n, [0, 1, 0]), site[2] * Math.PI / 180), check = core.landingCheck(world, n, h).details;
var ship = new T.Group(); ship.matrixAutoUpdate = false; scene.add(ship);
function basisOf(altitude, landed) { return core.shipFrame(world, n, h, altitude, landed); }
var parked = basisOf(0, true); ship.matrix.makeBasis(v3(parked.right), v3(parked.up), v3(parked.forward).negate()).setPosition(v3(parked.origin));
var gear = GenesisHost.Art.build(T, 'Gear', errors); ship.add(gear.object);
['LF', 'RF', 'LA', 'RA'].forEach(function (k, i) { var d = clamp(check.legs[i], -.3, .3); gear.named('KE_Pad_' + k).position.y = -.66 + d; gear.named('KE_Link_' + k).scale.y = 1 - d / .34; });

var cabin = q.get('cabin') === '0' ? null : GenesisLook.cabin.create({ THREE: T, core: core, world: world, art: GenesisHost.Art, errors: errors });
var MISSION = { fresh: { power: { breaker: false, on: [], kite: 'docked' }, sims: { rescue: { stage: 'axis' } }, flags: { recorder: false } }, rescued: { power: { breaker: true, on: ['radio', 'droneBay'], kite: 'out' }, sims: { rescue: { stage: 'done' } }, flags: { recorder: true } }, landed: { power: { breaker: true, on: ['radio', 'telescope'], kite: 'docked' }, sims: { rescue: { stage: 'done' } }, flags: { recorder: true } } };
/* altitude; eye in the deck frame; pitch; turned round */
var P = { pilot: { p: 0 }, start: { p: -15 }, 'pilot-down': { p: -83.65 }, aisle: { eye: [0, 1.62, -1.6], p: -6, aft: 1 }, bay: { eye: [0, 1.62, 1], p: -8, aft: 1 }, cockpit: { eye: [.35, 1.7, 1.5], p: -8 }, seat: { eye: [-.2, 1.62, -1], p: -20, yaw: 40 },
  stern: { out: [1.6, 11.5], p: 4, yaw: 8 }, ramp: { out: [2.9, 9.6], p: -14, yaw: 43 }, 'ramp-side': { out: [3.6, 7.6], p: -22, yaw: 88 }, toe: { out: [1.9, 9.1], p: -48, yaw: 58 }, side: { out: [16, 9], p: 0, yaw: 62 },
  flight: { alt: 60, p: 0, scene: 'bridge' }, orbit: { alt: 320, p: 0, scene: 'orbit' }, descent: { alt: 14, p: 0, tilt: 1, scene: 'descent' }, 'descent-level': { alt: 40, p: 0, scene: 'descent' } }[at] || { p: 0 };
var alt = P.alt || 0, landed = !P.alt, aboard = !P.out, place = P.scene || (aboard ? 'bridge' : 'surface'), basis = basisOf(alt, landed);
var resting = -1.25 * Math.acos(R / (R + alt)), tilt = P.tilt || 0, gimbal = landed ? 0 : resting, look = (landed ? 0 : (-1.46 - resting) * tilt) + P.p * Math.PI / 180;
var eye = new T.Vector3(), quat = new T.Quaternion(), F = v3(basis.forward), U = v3(basis.up), X = v3(basis.right);
if (P.out) { /* on foot: 1.7 m above the real ground at a ship-local spot, upright along the local vertical */
  var g = v3(core.shipFrame(world, n, h, 0, true).at([P.out[0], -.66, P.out[1]])).normalize(); eye.copy(g).multiplyScalar(R + world.surface(g.toArray()) + 1.7); U.copy(g); F.addScaledVector(U, -F.dot(U)).normalize(); X.crossVectors(F, U);
} else { var e = P.eye || [0, 1.62, -3.06]; eye.copy(v3(basis.at(e))); if (P.aft) { F.negate(); X.negate(); } }
if (P.yaw) { F.applyAxisAngle(U, P.yaw * Math.PI / 180); X.crossVectors(F, U); }
var a = gimbal + look; F.multiplyScalar(Math.cos(a)).addScaledVector(U, Math.sin(a)).normalize(); U.crossVectors(X, F); quat.setFromRotationMatrix(new T.Matrix4().makeBasis(X, U, F.clone().negate()));
camera.position.copy(eye); camera.quaternion.copy(quat);
var high = clamp((alt - 40) / 260, 0, 1); high = high * high * (3 - 2 * high); scene.background = new T.Color(0x9fd0dc).lerp(new T.Color(0x040b14), high); scene.fog = new T.FogExp2(scene.background, .004 * Math.pow(1 - high, 2));
var aid = null; if (P.scene === 'descent') { aid = new T.Group(); var mat = new T.MeshBasicMaterial({ color: 0x7dffc0, fog: false }), f = basisOf(0, true); aid.matrixAutoUpdate = false; aid.matrix.makeBasis(v3(f.right), v3(f.up), v3(f.forward).negate()).setPosition(v3(f.origin)); [[-2.55, -3.7], [2.55, -3.7], [-2.55, 3.7], [2.55, 3.7], [0, 7.5]].forEach(function (s, i) { var m = new T.Mesh(new T.BoxGeometry(i < 4 ? .72 : 2.02, .06, i < 4 ? 1.04 : .26), mat); m.position.set(s[0], -.4, s[1]); aid.add(m); }); scene.add(aid); }
ship.visible = landed && !aboard;
/* The eye in presets other than the pilot's is a study camera: tell the cabin where the pilot would be so that it stays on the deck. */
function drive() { if (!cabin) return; cabin.update({ basis: basis, eye: aboard ? v3(core.add ? basis.at([0, 1.62, -3.06]) : [0, 0, 0]) : eye, gimbal: gimbal, look: look, tilt: tilt, sun: sun.position, sky: scene.background }); }
if (cabin) { scene.add(cabin.object); cabin.setState({ scene: place, landed: landed, mission: MISSION[which] }); if (landed) cabin.setRamp({ rampHigh: check.rampHigh, legs: check.legs, ship: { n: n, h: h } }); drive(); if (at === 'descent' && q.get('belly') === '0') cabin.update({ basis: basis, eye: eye, gimbal: -1.46, look: 0, tilt: 0 }); }
function size() { renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.near = aboard ? .4 : .1; camera.updateProjectionMatrix(); }
size(); addEventListener('resize', function () { size(); draw(); });
for (var i = 0; i < 400; i++) { streamer.update(eye.toArray(), 1.5 + clamp(alt / 100, 0, 3)); if (!streamer.pump(8) && !streamer.info().pending) break; }
streamer.visible().forEach(function (p) { patches[p.key].visible = true; });
function draw() { renderer.render(scene, camera); }
draw(); var gl = renderer.getContext(), px = new Uint8Array(4);
function finish() { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
/* Median ms of a drawn and finished frame with and without the cabin, 60 frames each, turn about. */
function measure() { var on = [], off = [], k; if (!cabin) return null; for (k = 0; k < 130; k++) { cabin.object.visible = !(k & 1); var t = performance.now(); drive(); draw(); finish(); t = performance.now() - t; if (k >= 10) (k & 1 ? off : on).push(t); } cabin.object.visible = true; draw(); function mid(x) { return +x.sort(function (a, b) { return a - b; })[x.length >> 1].toFixed(3); } return { on: mid(on), off: mid(off) }; }
/* Draws, frees the cabin, draws again: what the graphics card holds before and after. */
function freed() { draw(); var a = { geometries: renderer.info.memory.geometries, programs: renderer.info.programs.length }; cabin.dispose(); draw(); return { before: a, after: { geometries: renderer.info.memory.geometries, programs: renderer.info.programs.length }, gl: gl.getError() }; }
window.Demo = { freed: freed, ready: true, errors: errors, cabin: cabin, measure: measure, info: function () { draw(); var r = renderer.info, out = { at: at, state: which, calls: r.render.calls, triangles: r.render.triangles, geometries: r.memory.geometries, textures: r.memory.textures, programs: r.programs.length, gl: gl.getError(), gpu: (function () { var x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; })(), errors: errors, rampHigh: check.rampHigh }; if (cabin) { out.cabin = cabin.info(); if (aboard) out.pilot = cabin.pilot(); } return out; } };
})();
