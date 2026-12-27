/* Scenery demo on the real planet. ?at=K|basin|ridge|shore|tree|ice|dry|fieldB|fieldR|outcrop|ship|orbit
   &occupied=B  &scatter=0  &field=0  &geology=1  &hide=0 (ship: no keep-out)  &d=metres back  &h=eye height
   &turn=degrees round the target  &id=placement. Terrain streaming, colours, sea and light as in host/view.js. */
(function () {
'use strict';
var T = THREE, core = GenesisCore, world = core.createWorld(), R = world.radius, Q = new URLSearchParams(location.search);
var at = Q.get('at') || 'K', data = GenesisLook.scatterData, canvas = document.getElementById('c');
var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true }), scene = new T.Scene(), camera = new T.PerspectiveCamera(66, 1, .1, 6000);
var sky = scene.background = new T.Color(0x9fd0dc), fog = scene.fog = new T.FogExp2(0x9fd0dc, .004);
var sun = new T.DirectionalLight(0xffecd0, 2.2); sun.position.set(-4, 6, 5); scene.add(sun, new T.AmbientLight(0xd4e6f2, 1.5));
var BANDS = [[-20, 0x0d4460], [-3, 0x1f7f93], [0, 0xe2c48b], [2.6, 0x9dbd69], [10, 0x3f8d6c], [18, 0xb77551], [29, 0xe3ab80], [38, 0xf5e8d4]];
var bands = BANDS.map(function (b) { return [b[0], new T.Color(b[1])]; }), mix = new T.Color(), land = new T.MeshLambertMaterial({ vertexColors: true }), meshes = {};
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function v3(a) { return new T.Vector3().fromArray(a); }
function tint(h) { var i = bands.length - 1; while (i > 0 && bands[i][0] > h) i--; mix.copy(bands[i][1]); return bands[i + 1] ? mix.lerp(bands[i + 1][1], clamp((h - bands[i][0]) / (bands[i + 1][0] - bands[i][0]), 0, 1)) : mix; }
var streamer = core.createStreamer(world, {
  onLoad: function (p) {
    var g = new T.BufferGeometry(), c = new Uint8Array(p.vertexCount * 3);
    for (var i = 0; i < p.vertexCount; i++) { var q = tint(p.heights[i]); c[3 * i] = q.r * 255; c[3 * i + 1] = q.g * 255; c[3 * i + 2] = q.b * 255; }
    g.setAttribute('position', new T.BufferAttribute(p.positions, 3)); g.setAttribute('normal', new T.BufferAttribute(p.normals, 3));
    g.setAttribute('color', new T.BufferAttribute(c, 3, true)); g.setIndex(new T.BufferAttribute(p.indices, 1));
    g.boundingSphere = new T.Sphere(v3(p.center), p.boundingRadius);
    var m = new T.Mesh(g, land); m.visible = false; meshes[p.key] = m; scene.add(m);
  },
  onEvict: function (p) { var m = meshes[p.key]; if (!m) return; scene.remove(m); m.geometry.dispose(); delete meshes[p.key]; }
});
scene.add(new T.Mesh(new T.SphereGeometry(R + .03, 192, 96), new T.MeshLambertMaterial({ color: 0x2a93a8, transparent: true, opacity: .82 })));
var errors = [], occupied = (Q.get('occupied') || '').split(',').filter(Boolean);
var scatter = GenesisLook.scatter.create({ THREE: T, core: core, world: world, scene: scene, art: GenesisHost.Art, data: data, field: Q.get('field') === '0' ? null : PelaraField, errors: errors, geology: Q.get('geology') === '1' });
scatter.setOccupied(occupied);
GenesisHost.Sites.packed.forEach(function (s) {
  var c = GenesisHost.Art.build(T, 'Packed', errors); if (!c) return;
  c.object.matrixAutoUpdate = false; c.object.matrix.makeBasis(v3(s.right), v3(s.up), v3(s.back)).setPosition(v3(s.origin)); scene.add(c.object);
});

function move(p, east, north) { var f = core.tangent(p, [0, 1, 0]), r = core.cross(f, p), b = R + world.surface(p); return core.unit([0, 1, 2].map(function (i) { return p[i] * b + r[i] * east + f[i] * north; })); }
function mark(id) { return GenesisHost.Landmarks.filter(function (l) { return l.id === id; })[0].n; }
var fieldRows = []; PelaraField.models.forEach(function (m) { m.instances.forEach(function (i) { fieldRows.push({ id: i.id, n: i.n, near: m.key, site: i.site }); }); });
var rows = data.instances.concat(fieldRows);
function densest(key, near, within) {
  var list = rows.filter(function (i) { return i.near === key; });
  function score(a) { if (near) return -core.angle(a.n, near); return rows.filter(function (b) { return core.angle(a.n, b.n) * R < (within || 14); }).length; }
  return list.sort(function (a, b) { return score(b) - score(a); })[0];
}
/* target and how to stand: back metres, eye height, look height */
var view = {
  K: function () { return { p: densest('Sedge', mark('K')).n, d: 4.5, h: 1.62, y: .2, turn: 200 }; },
  basin: function () { return { p: data.instances.filter(function (i) { return i.id === 'vicinity-K-162'; })[0].n, d: 6, h: 1.62, y: .3, turn: 190 }; },
  ridge: function () { return { p: densest('Ridge', mark('R')).n, d: 8, h: 1.8, y: .5, turn: 200 }; },
  shore: function () { return { p: densest('Shore').n, d: 4.5, h: 1.62, y: 0, turn: 180 }; },
  tree: function () { return { p: densest('Tree').n, d: 13, h: 1.62, y: 1.6, turn: 200 }; },
  dry: function () { return { p: densest('Dry').n, d: 3, h: 1.5, y: 0, turn: 200 }; },
  ice: function () { return { p: densest('Ice').n, d: 7, h: 1.62, y: .3, turn: 200 }; },
  fieldB: function () { return { p: densest('PF_tussock', null, 5).n, d: 5, h: 1.62, y: 0, turn: 200 }; },
  fieldR: function () { return { p: densest('PF_tuft', null, 5).n, d: 5, h: 1.62, y: 0, turn: 200 }; },
  outcrop: function () { return { p: densest('PF_outcrop_r').n, d: 11, h: 1.8, y: .5, turn: 200 }; },
  ship: function () { return { p: densest('PF_mire', null, 5).n, d: 17, h: 3, y: 0, turn: 200 }; },
  orbit: function () { return { p: densest('Tree').n, d: 0, h: 320, y: 0, turn: 0 }; }
}[at]();
var chosen = Q.get('id') && rows.filter(function (i) { return i.id === Q.get('id'); })[0]; if (chosen) view.p = chosen.n;
['d', 'h', 'turn', 'y'].forEach(function (k) { if (Q.has(k)) view[k] = +Q.get(k); });

/* The parked ship, wherever the landing check accepts it near the target, with its keep-out. */
var parked = null;
if (at === 'ship') {
  var spot = core.nearestSafe(world, view.p, 60, core.tangent(view.p, [0, 1, 0]), scatter.obstacles()), gear = spot && GenesisHost.Art.build(T, 'Gear', errors);
  if (gear) {
    var f = core.shipFrame(world, spot.n, spot.h, 0, true); gear.object.matrixAutoUpdate = false;
    gear.object.matrix.makeBasis(v3(f.right), v3(f.up), v3(f.forward).negate()).setPosition(v3(f.origin)); scene.add(gear.object);
    parked = { n: spot.n, h: spot.h, ship: true }; view.p = spot.n;
    if (Q.get('hide') !== '0') scatter.setKeepouts([parked]);
  }
}
/* Unless &turn is given, stand where the ground hides least of the target's base: the view's own bearing first. */
if (view.d && !Q.has('turn')) view.turn = [0, 30, -30, 60, -60, 90, -90, 120, -120, 150, -150, 180].map(function (k, order) {
  var t = view.turn + k, from = move(view.p, Math.sin(t * core.DEG) * view.d, Math.cos(t * core.DEG) * view.d), e = from.map(function (x) { return x * (R + world.surface(from) + view.h); }), worst = Infinity;
  var base = view.p.map(function (x) { return x * (R + world.surface(view.p) + .15); });
  for (var i = 1; i < 40; i++) { var q = [0, 1, 2].map(function (j) { return e[j] + (base[j] - e[j]) * i / 40; }), r = Math.hypot(q[0], q[1], q[2]); worst = Math.min(worst, r - R - world.surface([q[0] / r, q[1] / r, q[2] / r])); }
  var crowded = scatter.obstacles().some(function (q) { return core.angle(q.n, from) * R < q.radius + 3; });
  return { turn: t, score: (worst > 0 && world.height(from) > .2 ? 0 : 100) + (crowded ? 50 : 0) + order };
}).sort(function (x, y) { return x.score - y.score; })[0].turn;
var a = view.turn * core.DEG, from = view.d ? move(view.p, Math.sin(a) * view.d, Math.cos(a) * view.d) : view.p, altitude = at === 'orbit' ? view.h : 0;
var eye = from.map(function (x) { return x * (R + world.surface(from) + view.h); }), target = view.p.map(function (x) { return x * (R + world.surface(view.p) + view.y); });
camera.position.fromArray(eye); camera.up.fromArray(from); if (at === 'orbit') camera.up.set(0, 1, 0); camera.lookAt(v3(target));
var high = clamp((altitude - 40) / 260, 0, 1); sky.lerp(new T.Color(0x040b14), high); fog.color.copy(sky); fog.density = .004 * Math.pow(1 - high, 2); camera.near = altitude > 60 ? 1 : .1;

var w = innerWidth, h = innerHeight; renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
streamer.update(eye, 1.5 + clamp(altitude / 100, 0, 3)); while (streamer.pump(8)) { /* all of it */ }
streamer.visible().forEach(function (p) { meshes[p.key].visible = true; });
var on = Q.get('scatter') !== '0';
function frame() { if (on) scatter.update({ eye: eye, altitude: altitude, time: 0, reducedMotion: true, camera: camera, viewportHeight: h }); renderer.render(scene, camera); }
frame();
var info = scatter.info(), say = document.getElementById('say');
say.textContent = 'at=' + at + (occupied.length ? ' occupied=' + occupied : '') + '  accepted ' + info.accepted + '/' + info.total + '  drawn ' + info.shown.length + ' in ' + info.calls + ' batches' + (parked ? '  hidden by ship ' + info.covered.length : '') + (errors.length ? '\n' + errors.join('\n') : '');
if (Q.get('label') === '0') say.style.display = 'none';
window.DEMO = {
  ready: true,
  /* ms per frame (waiting for the GPU with a one pixel read), draw calls and triangles, scenery on and off */
  cost: function (n) {
    var gl = renderer.getContext(), px = new Uint8Array(4), out = {}, ours = scene.children.filter(function (m) { return /^scatter_/.test(m.name); });
    function run(show) {
      var was = ours.map(function (m) { return m.visible; }); if (!show) ours.forEach(function (m) { m.visible = false; });
      var times = [];
      for (var k = 0; k < 5; k++) { var t0 = performance.now(); for (var i = 0; i < n; i++) { if (show) scatter.update({ eye: eye, altitude: altitude, camera: camera, viewportHeight: h }); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } times.push((performance.now() - t0) / n); }
      var r = { ms: +times.sort()[2].toFixed(3), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
      ours.forEach(function (m, i) { m.visible = was[i]; }); return r;
    }
    run(true); out.without = run(false); out.with = run(true);
    var t0 = performance.now(); for (var i = 0; i < 1000; i++) scatter.update({ eye: eye, altitude: altitude, camera: camera, viewportHeight: h }); out.updateMs = +((performance.now() - t0) / 1000).toFixed(4);
    var c = move(from, 0, .08); t0 = performance.now(); for (i = 0; i < 1000; i++) scatter.blocks(from, c); out.blocksMs = +((performance.now() - t0) / 1000).toFixed(4);
    var list = scatter.obstacles(); t0 = performance.now(); for (i = 0; i < 100; i++) core.landingCheck(world, from, core.tangent(from, [0, 1, 0]), null, list); out.landingWithMs = +((performance.now() - t0) / 100).toFixed(3);
    var ext = gl.getExtension('WEBGL_debug_renderer_info'); out.gpu = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    return out;
  },
  info: function () { return scatter.info(); }
};
})();
