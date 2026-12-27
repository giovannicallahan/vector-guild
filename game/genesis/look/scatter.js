/* Genesis look: scenery on the real terrain. window.GenesisLook.scatter. Data contract: docs/genesis/look/scatter.md.
   Draws accepted CX art with one InstancedMesh per art key and mesh part, and answers what is solid.
   Two sources: the realism field (window.PelaraField, the main one) and the older CX-04 placements (scatterData).
   Collision and the obstacle list never depend on what is visible, on the detail tier or on visual keep-outs. */
(function (root) {
'use strict';
/* CX-04 field kit: near above 100 projected pixels, far below 78, nothing below 3 (hidden again only under 2.5). */
var LOD = { nearPx: 100, farPx: 78, showPx: 3, hidePx: 2.5 };
var MAX_FLOAT = .05, MAX_SINK = .2, FOCAL = 616; /* 800 px high, 66 degree vertical field */

function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function unit(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
/* Ground plan of the parked Kestrel with its ramp strip, ship-local metres [x half-width from, to, z from, to];
   the same rectangles as PLAN in core/landing.js. */
var SHIP = [[0, 3.4, -6.69, 5.42], [3.4, 6.36, -3.98, 5.42], [6.36, 8.66, -.1, 4.91], [0, 1.08, 5, 8.85]];
function toSegment(p, a, b) {
  var v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], k = Math.max(0, Math.min(1, dot(w, v) / (dot(v, v) || 1)));
  return dist(p, [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k]);
}

/* o: { THREE, core, world, scene, art, data (null for none), field (null for none), errors,
        geology (bool, default data.fixed[].enabled), lod } */
function create(o) {
  var T = o.THREE, world = o.world, scene = o.scene, Art = o.art || (root.GenesisHost && root.GenesisHost.Art), R = world.radius;
  var data = o.data === undefined ? root.GenesisLook && root.GenesisLook.scatterData : o.data, field = o.field === undefined ? root.PelaraField : o.field, errors = o.errors || [], lodRule = Object.assign({}, LOD, o.lod);
  var buckets = {}, items = [], rejected = [], occupied = [], keepouts = [], solids = null, signature = null, dead = false, gaps = {}, total = 0;
  if (!data && !field) errors.push('scatter: no placement data');
  if (data && (!Array.isArray(data.instances) || (data.world && (data.world.seed !== world.seed || data.world.generator !== world.generatorVersion)))) { errors.push('scatter: placement data is damaged or for another planet'); data = null; }
  if (field && (!Array.isArray(field.models) || field.seed !== world.seed || field.generator !== world.generatorVersion || field.radius !== R)) { errors.push('scatter: the field is damaged or for another planet'); field = null; }
  data = data || { instances: [] };

  function bucket(key) {
    if (key in buckets) return buckets[key];
    var art = Art && Art.has(key) ? Art.build(T, key, errors) : null;
    if (!art) { if (!Art || !Art.has(key)) errors.push('scatter: art ' + key + ' not loaded'); return (buckets[key] = null); }
    var parts = [], box = new T.Box3();
    art.object.updateMatrixWorld(true);
    art.object.traverse(function (m) {
      if (!m.isMesh) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));
      parts.push({ source: m, local: m.matrixWorld.clone(), mesh: null, triangles: (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 });
    });
    return (buckets[key] = { key: key, art: art, parts: parts, box: box, users: [] });
  }

  /* One placed thing, or null when no art for it loaded at all. */
  function item(row) {
    var near = bucket(row.near), far = bucket(row.far); if (!near && !far) return null;
    near = near || far; far = far || near;
    var matrix = new T.Matrix4().fromArray(row.matrix), scale = Math.hypot(row.matrix[0], row.matrix[1], row.matrix[2]);
    var size = near.box.getSize(new T.Vector3()), mid = near.box.getCenter(new T.Vector3()), box = near.box;
    /* How far the drawn thing reaches sideways. A solid thing uses its declared circle, the one the landing check saw,
       so that nothing solid is ever hidden by a ship that was allowed to stand there. */
    var reach = Math.hypot(Math.max(-box.min.x, box.max.x), Math.max(-box.min.z, box.max.z)) * scale;
    var it = { id: row.id, row: row, near: near, far: far, matrix: matrix, center: mid.applyMatrix4(matrix), radius: size.length() / 2 * scale, size: Math.max(size.x, size.y, size.z) * scale, reach: row.solid ? row.keepout : Math.max(reach, row.keepout || 0), lod: -1, shown: -1, omitted: false, covered: false };
    near.users.push(it); if (far !== near) far.users.push(it);
    return it;
  }

  /* Why a placement may not stand, or null. The fixture and route masks belong to the older data only: the field was
     cleared against the walks by its author, and the parked ship is handled where it really is, by setKeepouts. */
  function fault(row, masks) {
    var p = [row.matrix[12], row.matrix[13], row.matrix[14]], r = Math.hypot(p[0], p[1], p[2]), n = unit(p), h = world.height(n), gap = r - R - h;
    if (dist(n, row.n) * R > .01) return { reason: 'matrix does not stand on n', gap: gap };
    if (h <= world.seaLevel) return { reason: 'under water', gap: gap };
    if (!(gap <= MAX_FLOAT)) return { reason: 'floats', gap: gap };
    if (!(gap >= -MAX_SINK)) return { reason: 'sinks', gap: gap };
    if (!masks) return { reason: null, gap: gap };
    var k = row.keepout, at = [row.n[0] * R, row.n[1] * R, row.n[2] * R], i;
    function metres(m) { return [m[0] * R, m[1] * R, m[2] * R]; }
    for (i = 0; i < (data.fixtures || []).length; i++) if (dist(at, metres(data.fixtures[i].n)) < data.fixtures[i].radius + k) return { reason: 'inside landing fixture ' + data.fixtures[i].id, gap: gap };
    var way = data.route;
    if (way) for (i = 0; i + 1 < way.points.length; i++) if (toSegment(at, metres(way.points[i]), metres(way.points[i + 1])) < way.halfWidth + k) return { reason: 'on the walking route', gap: gap };
    return { reason: null, gap: gap };
  }

  function place(row, source) {
    total++;
    var f = fault(row, source === 'scenery');
    if (f.reason) { rejected.push({ id: row.id, key: row.near, reason: f.reason, gap: f.gap }); return; }
    var it = item(row); if (!it) return;
    var g = gaps[source] || (gaps[source] = { min: f.gap, max: f.gap, count: 0 });
    g.min = Math.min(g.min, f.gap); g.max = Math.max(g.max, f.gap); g.count++;
    it.fixed = false; it.source = source; items.push(it);
  }
  if (field) {
    var circles = {}; (field.obstacles || []).forEach(function (c) { circles[c.id] = c.radius; });
    var at = new T.Vector3(), turn = new T.Quaternion(), grow = new T.Vector3();
    field.models.forEach(function (m) {
      m.instances.forEach(function (p) {
        var solid = circles[p.id] !== undefined;
        place({ id: p.id, near: m.key, far: m.key, n: p.n, site: p.site, solid: solid, keepout: solid ? circles[p.id] : p.radius,
          matrix: new T.Matrix4().compose(at.fromArray(p.p), turn.fromArray(p.q).normalize(), grow.set(p.s, p.s, p.s)).toArray() }, 'field');
      });
    });
  }
  data.instances.forEach(function (row) { place(row, 'scenery'); });
  /* Fixed geology: meshes already in planet coordinates, with their own obstacle circles. Off unless asked for. */
  var geologyObstacles = [];
  (data.fixed || []).forEach(function (row) {
    if (!(o.geology === undefined ? row.enabled : o.geology)) return;
    var it = item(row); if (!it) return;
    it.fixed = true; items.push(it); geologyObstacles = geologyObstacles.concat(row.obstacles || []);
  });

  Object.keys(buckets).forEach(function (key) {
    var b = buckets[key]; if (!b || !b.users.length) return;
    b.parts.forEach(function (part) {
      var mesh = new T.InstancedMesh(part.source.geometry, part.source.material, b.users.length);
      mesh.name = 'scatter_' + key; mesh.count = 0; mesh.visible = false; mesh.matrixAutoUpdate = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      part.mesh = mesh; scene.add(mesh);
    });
  });

  var frustum = new T.Frustum(), projection = new T.Matrix4(), sphere = new T.Sphere(), matrix = new T.Matrix4();

  function upload() {
    Object.keys(buckets).forEach(function (key) {
      var b = buckets[key]; if (!b) return;
      var drawn = b.users.filter(function (it) { return it.shown >= 0 && (it.shown ? it.far : it.near) === b; });
      b.parts.forEach(function (part) {
        var mesh = part.mesh; if (!mesh) return;
        drawn.forEach(function (it, i) { mesh.setMatrixAt(i, matrix.multiplyMatrices(it.matrix, part.local)); });
        mesh.count = drawn.length; mesh.visible = drawn.length > 0; mesh.instanceMatrix.needsUpdate = true;
        if (drawn.length) mesh.computeBoundingSphere();
      });
    });
  }

  /* frame: { eye: [x,y,z], altitude, time, reducedMotion, camera?, viewportHeight? }. With a camera each thing is also
     tested against the view; without one the renderer culls whole batches by their bounding sphere. */
  function update(frame) {
    if (dead) return;
    var eye = frame.eye, er = Math.max(R, Math.hypot(eye[0], eye[1], eye[2])), en = unit(eye), horizon = Math.acos(R / er);
    var camera = frame.camera, focal = FOCAL, sig = '';
    if (camera) {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      focal = (frame.viewportHeight || 800) / 2 / Math.tan(camera.fov * Math.PI / 360);
    }
    for (var i = 0; i < items.length; i++) {
      var it = items[i], c = it.center, px = it.size * focal / Math.max(.01, Math.hypot(c.x - eye[0], c.y - eye[1], c.z - eye[2]));
      if (it.omitted || it.covered || px < (it.lod < 0 ? lodRule.showPx : lodRule.hidePx)) it.lod = -1;
      else it.lod = (it.lod === 0 ? px < lodRule.farPx : !(px > lodRule.nearPx)) ? 1 : 0;
      it.shown = it.lod;
      if (it.shown >= 0) {
        /* Over the horizon of the sea-level sphere, counting its own height. Hills that hide more are left to depth. */
        var top = c.length() + it.radius, apart = Math.acos(Math.max(-1, Math.min(1, (c.x * en[0] + c.y * en[1] + c.z * en[2]) / c.length())));
        if (apart > horizon + Math.acos(Math.min(1, R / top)) + it.radius / R) it.shown = -1;
        else if (camera && !frustum.intersectsSphere(sphere.set(c, it.radius))) it.shown = -1;
      }
      sig += it.shown + 1;
    }
    if (sig !== signature) { signature = sig; upload(); }
  }

  /* Site ids ('B', 'R'), or { id, n, radius } for a station standing somewhere else. */
  function setOccupied(list) {
    occupied = (list || []).slice();
    items.forEach(function (it) {
      var row = it.row;
      it.omitted = !it.fixed && occupied.some(function (s) {
        if (typeof s === 'string') return (row.omitWhenOccupied || []).indexOf(s) >= 0;
        return dist(row.n, s.n) * R < s.radius + row.keepout;
      });
      if (it.omitted) it.lod = it.shown = -1;
    });
    solids = null; signature = null;
    upload();
  }

  /* Whether a drawn thing runs into one keep-out: a circle { n, radius }, or the parked ship { n, h, ship: true }. */
  function touches(it, k) {
    var n = it.row.n, ground = R + world.surface(k.n), c = dot(n, k.n); if (c < .9) return false;
    if (!k.ship) return Math.hypot(n[0] - k.n[0], n[1] - k.n[1], n[2] - k.n[2]) * ground < k.radius + it.reach;
    var x = Math.abs(dot(n, cross(k.h, k.n)) / c * ground), z = -dot(n, k.h) / c * ground;
    return SHIP.some(function (s) { return Math.hypot(Math.max(s[0] - x, 0, x - s[1]), Math.max(s[2] - z, 0, z - s[3])) <= it.reach; });
  }
  /* Visual only: the parked ship wherever it stands, its ramp strip, a station structure. Replaces the previous list.
     Solidity and obstacles() are unchanged, so the landing check stays the authority. */
  function setKeepouts(list) {
    keepouts = (list || []).filter(function (k) { return k && k.n && (k.ship ? k.h : k.radius >= 0); });
    items.forEach(function (it) {
      it.covered = !it.fixed && keepouts.some(function (k) { return touches(it, k); });
      if (it.covered) it.lod = it.shown = -1;
    });
    signature = null;
    upload();
  }

  function solidList() {
    if (solids) return solids;
    solids = [];
    items.forEach(function (it) { if (!it.fixed && !it.omitted && it.row.solid) solids.push({ n: it.row.n, radius: it.row.keepout, id: it.id }); });
    geologyObstacles.forEach(function (g) { solids.push(g); });
    return solids;
  }
  function obstacles() { return solidList().map(function (c) { return { n: c.n.slice(), radius: c.radius, id: c.id }; }); }

  /* A step on foot from aN to bN: null when nothing is in the way, else { n } where it ends, sliding round the circle.
     Someone already inside a circle (old save, new station) may walk out but not further in. */
  function blocks(aN, bN) {
    var base = R + world.surface(aN), ahead = unit(cross(cross(aN, Math.abs(aN[1]) < .9 ? [0, 1, 0] : [0, 0, 1]), aN)), right = cross(ahead, aN);
    function to(m) { var k = dot(m, aN); return k > .9 ? [dot(m, right) / k * base, dot(m, ahead) / k * base] : null; }
    var q = to(bN); if (!q) return null;
    var length = Math.hypot(q[0], q[1]), near = [];
    solidList().forEach(function (c) { var p = to(c.n); if (p && Math.hypot(p[0], p[1]) <= c.radius + length + .1) near.push({ x: p[0], y: p[1], r: c.radius }); });
    if (!near.length) return null;
    var count = Math.max(1, Math.ceil(length / .05)), x = 0, y = 0;
    function limit(c) { return Math.min(c.r, Math.hypot(x - c.x, y - c.y)); }
    for (var i = 0; i < count; i++) {
      var nx = x + q[0] / count, ny = y + q[1] / count;
      for (var pass = 0; pass < 2; pass++) near.forEach(function (c) {
        var d = Math.hypot(nx - c.x, ny - c.y), min = limit(c);
        if (d < min && d > 1e-9) { nx = c.x + (nx - c.x) * min / d; ny = c.y + (ny - c.y) * min / d; }
      });
      if (near.every(function (c) { return Math.hypot(nx - c.x, ny - c.y) >= limit(c) - 1e-6; })) { x = nx; y = ny; }
    }
    if (Math.hypot(x - q[0], y - q[1]) < 1e-3) return null;
    return { n: Math.hypot(x, y) < 1e-6 ? aN.slice() : unit([aN[0] * base + right[0] * x + ahead[0] * y, aN[1] * base + right[1] * x + ahead[1] * y, aN[2] * base + right[2] * x + ahead[2] * y]) };
  }

  function info() {
    var drawn = {}, calls = 0, triangles = 0;
    Object.keys(buckets).forEach(function (key) {
      var b = buckets[key]; if (!b) return;
      b.parts.forEach(function (p) { if (!p.mesh || !p.mesh.count) return; drawn[key] = p.mesh.count; calls++; triangles += p.mesh.count * p.triangles; });
    });
    return {
      total: total, accepted: items.filter(function (i) { return !i.fixed; }).length, rejected: rejected.slice(), gap: JSON.parse(JSON.stringify(gaps)),
      covered: items.filter(function (i) { return i.covered; }).map(function (i) { return i.id; }),
      omitted: items.filter(function (i) { return i.omitted; }).map(function (i) { return i.id; }),
      shown: items.filter(function (i) { return i.shown >= 0; }).map(function (i) { return { id: i.id, lod: i.shown ? 'far' : 'near' }; }),
      drawn: drawn, calls: calls, triangles: triangles, errors: errors.slice()
    };
  }

  function dispose() {
    if (dead) return; dead = true;
    Object.keys(buckets).forEach(function (key) {
      var b = buckets[key]; if (!b) return;
      b.parts.forEach(function (p) { if (p.mesh) { scene.remove(p.mesh); p.mesh.dispose(); p.mesh = null; } });
      b.art.dispose();
    });
    buckets = {}; items = []; geologyObstacles = []; solids = null;
  }

  return { update: update, setOccupied: setOccupied, setKeepouts: setKeepouts, obstacles: obstacles, blocks: blocks, dispose: dispose, info: info };
}
root.GenesisLook = root.GenesisLook || {};
root.GenesisLook.scatter = { create: create, LOD: LOD };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisLook.scatter;
})(typeof globalThis !== 'undefined' ? globalThis : this);
