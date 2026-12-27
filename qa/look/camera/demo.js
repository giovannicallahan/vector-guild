/* Demo: host/view.js draws the planet; unless ?old=1 the pose and the labels are replaced by the look modules just before
   each draw. ?shot=hill or ?shot=ship: one still. ?run=1: the whole route without drawing, then the largest steps. */
(function () {
'use strict';
var q = new URLSearchParams(location.search), old = q.get('old') === '1', shot = q.get('shot'), $ = function (id) { return document.getElementById(id); };
var core = window.GenesisCore, H = window.GenesisHost, world = core.createWorld({ planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01', radius: 480 }), R = world.radius;
var camera = window.GenesisLook.camera.create({ core: core, world: world }), labels = window.GenesisLook.labels.create({ core: core, world: world });
var pose = null, frameInfo = null, sprites = null, tags = {}, results = [];
var texts = H.Landmarks.map(function (a) { return a.name; }).concat(H.Landmarks.map(function (a) { return a.group; }).filter(function (g, i, all) { return all.indexOf(g) === i; }));
var canvas = $('view');

function apply(scene, cam) {
  if (old) return;
  var T = window.THREE, f = new T.Vector3().fromArray(pose.forward), u = new T.Vector3().fromArray(pose.up), r = new T.Vector3().crossVectors(f, u);
  cam.position.fromArray(pose.eye); cam.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r, u, f.negate()));
  sprites = sprites || scene.children.filter(function (c) { return c.isSprite; });
  var w = canvas.clientWidth, h = canvas.clientHeight, unit = h / 2 / Math.tan(pose.fov * Math.PI / 360), places = H.Landmarks.length;
  var list = sprites.map(function (s, i) {
    var region = i >= places;
    return { id: (region ? 'region ' : '') + texts[i], text: texts[i], anchor: s.position.toArray(), width: .2 * unit, height: .031 * unit, near: region ? null : undefined, far: region ? null : undefined, tracked: texts[i] === frameInfo.tracked && !region };
  }).filter(function (it, i) { return i < places || frameInfo.altitude > 90; });
  frameInfo.pins.forEach(function (p, i) { list.push({ id: 'pin' + i, text: p.label, anchor: core.mul(p.n, R + Math.max(0, world.height(p.n)) + .5), width: 90, height: 22, tracked: i === 0 }); });
  results = labels.layout(list, { eye: pose.eye, forward: pose.forward, up: pose.up, fov: pose.fov, width: w, height: h, ship: frameInfo.ship, dt: frameInfo.dt });
  var byId = {}; results.forEach(function (x) { byId[x.id] = x; });
  sprites.forEach(function (s, i) {
    var x = byId[(i >= places ? 'region ' : '') + texts[i]];
    s.material.opacity = x ? x.alpha * (i >= places ? Math.min(1, Math.max(0, (frameInfo.altitude - 90) / 60)) : 1) : 0;
    s.visible = s.material.opacity > 0; s.center.set(.5, .5 + (x ? x.dy : 0) / (.031 * unit));
  });
  /* The pin discs, so that none shows through the open stern. */
  var group = scene.children.filter(function (c) { return c.isGroup && c.children.length === frameInfo.pins.length && c.children.every(function (m) { return m.isMesh && !m.children.length; }); })[0];
  if (group) group.children.forEach(function (m, i) { m.visible = !(byId['pin' + i] && byId['pin' + i].reason === 'ship'); });
}
function tag(id, text, x, y) { var d = tags[id]; if (!d) { d = tags[id] = document.body.appendChild(document.createElement('div')); d.className = 'tag'; } d.hidden = !text; if (text) { d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px'; } }
function overlay(cam) {
  var T = window.THREE;
  frameInfo.pins.forEach(function (p, i) {
    if (old) { var v = new T.Vector3().fromArray(core.mul(p.n, R + Math.max(0, world.height(p.n)) + .5)).project(cam); tag('pin' + i, v.z < 1 ? p.label : '', (v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight); }
  });
  if (old) return;
  var list = document.getElementById('words'); list.textContent = '';
  results.forEach(function (r, i) {
    if (/^pin/.test(r.id)) tag(r.id, r.shown ? r.text : '', r.x, r.y + r.dy);
    var arrow = r.edge ? ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'][(Math.round(r.edge.angle / (Math.PI / 4)) + 8) % 8] : '';
    tag('edge ' + r.id, r.edge ? arrow + ' ' + r.text : '', r.edge ? Math.max(50, Math.min(innerWidth - 50, r.edge.x)) : 0, r.edge ? r.edge.y : 0);
  });
  labels.describe(results.filter(function (r) { return r.tracked || r.shown || r.reason === 'ground' && r.distance < 90 || r.reason === 'ship'; })).forEach(function (t) { list.appendChild(document.createElement('li')).textContent = t; });
}
var lastCamera = null;
var T2 = Object.assign({}, window.THREE, { WebGLRenderer: function (o) { var r = new window.THREE.WebGLRenderer(Object.assign({ preserveDrawingBuffer: true }, o)), draw = r.render.bind(r); r.render = function (scene, cam) { apply(scene, cam); draw(scene, cam); lastCamera = cam; }; return r; } });
function makeView() { var v = H.View.create({ THREE: T2, core: core, world: world, canvas: canvas, window: window, landmarks: H.Landmarks, sites: H.Sites }); v.resize(); return v; }

/* ---- steps between frames ---- */
var prev = null, most = { turn: 0, eye: 0 }, cuts = [];
function measure(f) {
  var p = old ? f.old : pose, feet = core.feet(world, f.input.state), turn = 0, eye = 0;
  if (prev) {
    turn = Math.max(core.angle(p.forward, prev.p.forward), core.angle(p.up, prev.p.up)) / core.DEG;
    eye = Math.hypot(p.eye[0] - prev.p.eye[0] - feet[0] + prev.feet[0], p.eye[1] - prev.p.eye[1] - feet[1] + prev.feet[1], p.eye[2] - prev.p.eye[2] - feet[2] + prev.feet[2]);
    if (!old && p.cut) cuts.push(p.cut); else if (!(old && (f.input.scene === 'surface') !== prev.surface)) { most.turn = Math.max(most.turn, turn); most.eye = Math.max(most.eye, eye); }
  }
  prev = { p: p, feet: feet, surface: f.input.scene === 'surface' };
  return 'step ' + f.name + ' (' + f.input.scene + ')\nturn this frame ' + turn.toFixed(2) + '°, eye ' + eye.toFixed(3) + ' m\nlargest outside cuts ' + most.turn.toFixed(2) + '°, ' + most.eye.toFixed(3) + ' m';
}

function play() {
  var route = window.GenesisRoute({ Session: H.Session, core: core, dt: 1 / 60 }), view = makeView(), pins = [], time = 0, run = q.get('run') === '1';
  function frame() {
    var f = route.next(); if (!f) return false;
    time += 1 / 60; pose = camera.pose(f.input);
    frameInfo = { pins: pins, ship: f.input.scene === 'surface' ? f.input.ship : null, dt: 1 / 60, altitude: f.input.state.altitude, tracked: null };
    if (!run || old) view.render({ state: f.input.state, pitch: f.input.pitch, scene: f.input.scene, ship: f.input.ship, markers: pins, landing: f.input.landing, reducedMotion: false, time: time });
    if (old) f.old = { eye: lastCamera.position.toArray(), forward: new window.THREE.Vector3(0, 0, -1).applyQuaternion(lastCamera.quaternion).toArray(), up: new window.THREE.Vector3(0, 1, 0).applyQuaternion(lastCamera.quaternion).toArray() };
    var text = measure(f);
    if (!run) overlay(lastCamera);
    $('info').textContent = (old ? 'view.js camera and labels\n' : 'look camera and labels\n') + text;
    return true;
  }
  if (run) { while (frame()) { /* all of it */ } $('info').textContent += '\ncuts: ' + cuts.join(', ') + '\ndone'; return; }
  (function loop() { if (frame()) requestAnimationFrame(loop); })();
}

/* ---- stills ---- */
function still() {
  var spawn = core.fromLatLon(15.390625, 5.015625), h = core.turnHeading(spawn, core.tangent(spawn, [0, 1, 0]), -100 * core.DEG), ship = { n: spawn, h: h, state: 'landed' };
  var n, aimAt, pins = [], tracked = null;
  if (shot === 'hill') {
    n = core.behindShip(world, ship, 12).n;
    var target = H.Landmarks.filter(function (a) { return a.id === (q.get('id') || 'M'); })[0]; aimAt = target.n; tracked = target.name;
  } else {
    n = core.behindShip(world, ship, 13).n;
    var front = core.shipFrame(world, ship.n, ship.h, 0, true).at([0, 0, -12]); pins = [{ n: core.unit(front), label: 'Pin 1' }]; aimAt = pins[0].n;
  }
  var toward = core.tangent(n, core.mad(aimAt, n, -core.dot(aimAt, n))), state = core.createState(world, { n: n, h: toward });
  var view = makeView(), input = { state: state, scene: 'surface', ship: ship, pitch: +(q.get('pitch') || 0), dt: 1 / 60 };
  var left = 90;
  (function loop() {
    pose = camera.pose(input); frameInfo = { pins: pins, ship: ship, dt: 1 / 60, altitude: 0, tracked: tracked };
    view.render({ state: state, pitch: input.pitch, scene: 'surface', ship: ship, markers: pins, landing: null, reducedMotion: false, time: (90 - left) / 60 });
    overlay(lastCamera);
    var i = view.info(), seen = old ? '' : '\n' + results.filter(function (r) { return r.tracked; }).map(function (r) { return r.text + ': ' + (r.shown ? 'shown' : 'hidden, ' + r.reason); }).join('\n');
    $('info').textContent = (old ? 'view.js labels' : 'look labels') + seen;
    if (--left > 0 || (i.terrain && i.terrain.pending && left > -600)) { left = Math.max(left, i.terrain.pending ? 1 : left); if (left > 0) requestAnimationFrame(loop); }
  })();
}
if (shot) still(); else play();
})();
