/* Genesis look: which names and markers may be seen, and where. window.GenesisLook.labels, or require() in Node.
   No DOM, no Three, no mesh raycasts: the sight line is marched against world.surface and tested against a few boxes
   in the parked ship's frame.

     var L = GenesisLook.labels.create({ core, world });
     L.visible(eye, anchor, { ship, near: [2, 4], far: [60, 90], was })  -> { shown, alpha, reason, distance }
     L.layout(list, { eye, forward, up, fov, width, height, ship, dt, reducedMotion }) -> [result]
       list: [{ id, anchor, text, tracked, near, far, width, height }] (sizes in px)
       result: { id, text, shown, alpha, reason, distance, x, y, dy, edge }   edge: { x, y, angle } or null
     L.describe(results) -> one line of text per item, for the DOM.

   reason: null, 'ground', 'ship', 'near', 'far', 'behind', 'overlap', 'pending'. Pass ship only while the ship is parked and
   the eye is outside it. eye, anchor: planet-local metres. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GenesisLook = root.GenesisLook || {};
  root.GenesisLook.labels = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  /* Ship-local boxes [x0, x1, y0, y1, z0, z1] in metres (+Y up from the deck, -Z forward): body with its closed-off stern,
     the two pods and the two wings, the sizes of the near exterior. The legs hide too little to count. */
  var HULL = [
    [-3.4, 3.4, -.24, 3.16, -6.69, 5.1],
    [3.4, 6.2, .35, 3.75, -3.98, 5.35], [-6.2, -3.4, .35, 3.75, -3.98, 5.35],
    [6.2, 8.66, 1.8, 3.1, .5, 4.9], [-8.66, -6.2, 1.8, 3.1, .5, 4.9]
  ];
  /* The lowered ramp, a thin plate from its hinge to its edge: [half width, hinge y, hinge z, edge y, edge z]. */
  var RAMP = [1.08, 0, 5, -.66, 7.6];
  var DEFAULTS = Object.freeze({
    budget: 6,          /* sight lines marched per frame */
    near: [2, 4], far: [60, 90],
    hide: .2,           /* m of ground over the sight line before a shown label is hidden */
    show: .05,          /* m: a hidden one returns only when this clear */
    confirm: 2,         /* results in a row before a label changes */
    fade: .15,          /* s */
    gap: 4, edge: 28,   /* px */
    top: 90             /* m: higher than any ground */
  });
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  function create(o) {
    var core = o.core, world = o.world, R = world.radius, set = Object.assign({}, DEFAULTS, o.options);

    /* Does the ground stand more than `margin` over the straight line from eye to target? Steps shrink near the ground
       (0.25 m) and grow in the open. The last half metre is left out: an anchor stands on the ground it labels. */
    function groundBetween(eye, target, margin) {
      var dx = target[0] - eye[0], dy = target[1] - eye[1], dz = target[2] - eye[2], L = Math.hypot(dx, dy, dz);
      if (!(L > .5)) return false;
      dx /= L; dy /= L; dz /= L;
      var end = L - .5, along = eye[0] * dx + eye[1] * dy + eye[2] * dz;
      /* The sea ball alone: the closest the line comes to the centre. */
      var tc = clamp(-along, 0, end);
      if (Math.hypot(eye[0] + dx * tc, eye[1] + dy * tc, eye[2] + dz * tc) < R - margin) return true;
      var n = [0, 0, 0];
      for (var t = .5; ;) {
        var x = eye[0] + dx * t, y = eye[1] + dy * t, z = eye[2] + dz * t, r = Math.sqrt(x * x + y * y + z * z);
        var gap;
        if (r > R + set.top) { if (along + t > 0) return false; gap = r - R - set.top; }
        else { n[0] = x / r; n[1] = y / r; n[2] = z / r; gap = r - R - world.surface(n); if (gap < -margin) return true; }
        if (t >= end) return false;
        t = Math.min(end, t + clamp(gap * .4, .25, 16));
      }
    }

    /* Slab test of the segment against the boxes, in the parked ship's frame. */
    var frameKey = '', frame = null;
    function shipFrame(ship) {
      var key = ship.n.join() + ship.h.join();
      if (key !== frameKey) { frameKey = key; frame = core.shipFrame(world, ship.n, ship.h, 0, true); }
      return frame;
    }
    function shipBetween(eye, target, ship) {
      if (!ship || (ship.state && ship.state !== 'landed')) return false;
      var f = shipFrame(ship);
      function into(p) { var d = [p[0] - f.origin[0], p[1] - f.origin[1], p[2] - f.origin[2]]; return [dot(d, f.right), dot(d, f.up), -dot(d, f.forward)]; }
      var a = into(eye), b = into(target);
      /* Height over the ramp's plane at both ends: a change of sign is a crossing, which counts if it is on the plate. */
      function over(p) { return p[1] - RAMP[1] - (RAMP[3] - RAMP[1]) * (p[2] - RAMP[2]) / (RAMP[4] - RAMP[2]); }
      var ha = over(a), hb = over(b);
      if (ha * hb < 0) {
        var s = ha / (ha - hb), x = a[0] + (b[0] - a[0]) * s, z = a[2] + (b[2] - a[2]) * s;
        if (Math.abs(x) <= RAMP[0] && z >= RAMP[2] && z <= RAMP[4]) return true;
      }
      return HULL.some(function (box) {
        var t0 = 0, t1 = 1, inside = true;
        for (var k = 0; k < 3; k++) inside = inside && a[k] > box[2 * k] && a[k] < box[2 * k + 1];
        if (inside) return false; /* the eye is in this box: it cannot hide what it looks out at */
        for (var i = 0; i < 3; i++) {
          var d = b[i] - a[i], lo = box[2 * i], hi = box[2 * i + 1];
          if (Math.abs(d) < 1e-9) { if (a[i] < lo || a[i] > hi) return false; continue; }
          var u = (lo - a[i]) / d, v = (hi - a[i]) / d;
          t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
          if (t0 > t1) return false;
        }
        return true;
      });
    }

    function fadeAt(d, near, far) {
      var a = near ? clamp((d - near[0]) / (near[1] - near[0]), 0, 1) : 1;
      return far && d > far[0] ? a * clamp((far[1] - d) / (far[1] - far[0]), 0, 1) : a;
    }

    function visible(eye, target, opts) {
      var q = opts || {}, d = Math.hypot(target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]);
      var alpha = fadeAt(d, q.near === undefined ? set.near : q.near, q.far === undefined ? set.far : q.far);
      var reason = alpha <= 0 ? (d < (set.near[1] + 1) ? 'near' : 'far') : null;
      if (!reason && shipBetween(eye, target, q.ship)) reason = 'ship';
      if (!reason && groundBetween(eye, target, q.was === false ? set.show : set.hide)) reason = 'ground';
      return { shown: !reason, alpha: reason ? 0 : alpha, reason: reason, distance: d };
    }

    var memory = new Map(), turn = 0, marched = 0;

    /* Camera-space position: +x right, +y up, +z ahead. */
    function project(cam, basis, p) {
      var d = [p[0] - cam.eye[0], p[1] - cam.eye[1], p[2] - cam.eye[2]], x = dot(d, basis), y = dot(d, cam.up), z = dot(d, cam.forward);
      var focal = cam.height / 2 / Math.tan((cam.fov || 66) * Math.PI / 360);
      var sx = cam.width / 2 + x * focal / Math.max(z, 1e-6), sy = cam.height / 2 - y * focal / Math.max(z, 1e-6);
      var on = z > .1 && sx >= 0 && sx <= cam.width && sy >= 0 && sy <= cam.height;
      return { x: sx, y: sy, on: on, cx: x, cy: y };
    }
    function edgeMarker(cam, p) {
      var dx = p.cx, dy = -p.cy; if (Math.hypot(dx, dy) < 1e-6) dx = 1;
      var hw = cam.width / 2 - set.edge, hh = cam.height / 2 - set.edge, k = Math.min(hw / (Math.abs(dx) || 1e-9), hh / (Math.abs(dy) || 1e-9));
      return { x: cam.width / 2 + dx * k, y: cam.height / 2 + dy * k, angle: Math.atan2(dy, dx) };
    }

    function layout(list, cam) {
      var basis = cross(cam.forward, cam.up), dt = cam.dt > 0 ? cam.dt : 0, live = new Set();
      var items = list.map(function (it) {
        live.add(it.id);
        var m = memory.get(it.id); if (!m) memory.set(it.id, m = { blocked: null, reason: null, against: 0, alpha: 0, lift: 0 });
        var p = project(cam, basis, it.anchor), d = Math.hypot(it.anchor[0] - cam.eye[0], it.anchor[1] - cam.eye[1], it.anchor[2] - cam.eye[2]);
        var near = it.near === undefined ? set.near : it.near, far = it.tracked ? null : it.far === undefined ? set.far : it.far;
        return { it: it, m: m, p: p, d: d, fade: fadeAt(d, near, far), want: (p.on || it.tracked) };
      });
      memory.forEach(function (v, k) { if (!live.has(k)) memory.delete(k); });

      /* Spend the budget: the tracked pin first, then the rest in turn. */
      var queue = items.filter(function (q) { return q.want && q.fade > 0; });
      var first = queue.filter(function (q) { return q.it.tracked; }), rest = queue.filter(function (q) { return !q.it.tracked; });
      var fresh = rest.filter(function (q) { return q.m.blocked === null; }), known = rest.filter(function (q) { return q.m.blocked !== null; });
      var start = known.length ? turn % known.length : 0, order = first.concat(fresh, known.slice(start), known.slice(0, start)).slice(0, set.budget);
      turn += Math.max(0, order.length - first.length - fresh.length);
      marched = 0;
      order.forEach(function (q) {
        var m = q.m, was = m.blocked === null ? undefined : !m.blocked, reason = null;
        if (shipBetween(cam.eye, q.it.anchor, cam.ship)) reason = 'ship';
        else { marched++; if (groundBetween(cam.eye, q.it.anchor, was === false ? set.show : set.hide)) reason = 'ground'; }
        if (m.blocked === null) { m.blocked = !!reason; m.reason = reason; }
        else if (!!reason === m.blocked) { m.against = 0; if (reason) m.reason = reason; }
        else if (++m.against >= set.confirm) { m.blocked = !!reason; m.reason = reason; m.against = 0; }
      });

      var out = items.map(function (q) {
        var reason = q.fade <= 0 ? (q.d < 5 ? 'near' : 'far') : !q.want ? 'behind' : q.m.blocked === null ? 'pending' : q.m.blocked ? q.m.reason : !q.p.on ? 'behind' : null;
        var edge = q.it.tracked && (reason === 'ground' || reason === 'ship' || reason === 'behind') ? edgeMarker(cam, q.p) : null;
        return { id: q.it.id, text: q.it.text, tracked: !!q.it.tracked, shown: !reason, reason: reason, distance: q.d, x: q.p.x, y: q.p.y, dy: 0, edge: edge, fade: q.fade, q: q };
      });

      /* Screen space: the tracked one first, then what was already up, then the nearest. A later box moves up once or
         twice; if it still touches, it waits. */
      var taken = [];
      out.filter(function (r) { return r.shown; }).sort(function (a, b) {
        return (b.tracked - a.tracked) || ((b.q.m.alpha > 0) - (a.q.m.alpha > 0)) || (a.distance - b.distance);
      }).forEach(function (r) {
        var w = r.q.it.width || 120, h = r.q.it.height || 20;
        function free(dy) { return taken.every(function (t) { return Math.abs(t.x - r.x) >= (t.w + w) / 2 + set.gap || Math.abs(t.y - (r.y + dy)) >= (t.h + h) / 2 + set.gap; }); }
        var step = h + set.gap, tries = [r.q.m.lift, 0, -step, -2 * step];
        for (var i = 0; i < tries.length; i++) if (free(tries[i])) { r.dy = r.q.m.lift = tries[i]; taken.push({ x: r.x, y: r.y + tries[i], w: w, h: h }); return; }
        r.shown = false; r.reason = 'overlap';
      });

      return out.map(function (r) {
        var m = r.q.m, goal = r.shown ? r.fade : 0;
        /* Behind a hill or the hull it goes at once; it only ever fades back in, or away for distance and crowding. */
        if (r.reason === 'ground' || r.reason === 'ship' || r.reason === 'pending') m.alpha = 0;
        else if (cam.reducedMotion || !dt) m.alpha = goal;
        else m.alpha += clamp(goal - m.alpha, -dt / set.fade, dt / set.fade);
        r.alpha = m.alpha; delete r.q; delete r.fade; return r;
      });
    }

    function describe(results) {
      return results.map(function (r) {
        var why = r.reason === 'ground' ? ', hidden by ground' : r.reason === 'ship' ? ', behind the ship' : r.reason === 'behind' ? ', out of view' : '';
        var side = r.edge ? ', to the ' + (Math.abs(Math.cos(r.edge.angle)) > .5 ? (Math.cos(r.edge.angle) < 0 ? 'left' : 'right') : Math.sin(r.edge.angle) < 0 ? 'top' : 'bottom') : '';
        return (r.text || r.id) + ', ' + Math.round(r.distance) + ' m' + why + side + '.';
      });
    }

    return {
      visible: visible, layout: layout, describe: describe,
      groundBetween: groundBetween, shipBetween: shipBetween,
      stats: function () { return { marched: marched, held: memory.size }; },
      reset: function () { memory.clear(); turn = 0; }
    };
  }
  return { create: create, HULL: HULL, DEFAULTS: DEFAULTS };
});
