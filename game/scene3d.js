/* Scene3D: offline CPU-projected 3D for the 3D bench (labs3d.js, docs/LABS3D.md). No WebGL and no network: every
   point is projected to a 2D canvas and the scene is drawn far to near (painter's algorithm), as lab3d.js does.
   World coordinates are maths coordinates: x and y on the floor, z up. The camera orbits a centre point.
   It also loads in Node (module.exports) with no canvas, so its maths is tested by qa/scene3d.test.js. */
(function (root) {
'use strict';
const TAU = Math.PI * 2;
/* The game's palette (styles.css custom properties and lab3d.js), for the dark panels. */
const COLORS = {
  bg: '#10232e', grid: '#29444b', frame: '#42656a', text: '#edf0dd', muted: '#91a29f',
  x: '#cf817b', y: '#84bd98', z: '#83aee0',
  lime: '#d4f36a', cyan: '#8cddd4', amber: '#f2b56b', pink: '#e9a2db', ivory: '#edf0dd',
  teal: '#689c98', sage: '#b4ce92', slate: '#3f505e', blue: '#84bed9'
};
const LIMITS = { pitch: 1.45, zoomMin: 0.5, zoomMax: 4 };
const DEFAULT_VIEW = { yaw: 0.65, pitch: 0.5, zoom: 1 };
const LIGHT = (() => { const l = [0.35, 0.25, 0.9], n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })();
const NO_DASH = [];
const finite3 = p => !!p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

/* ---------- camera maths ---------- */
/* Yaw is wrapped to (-π, π], pitch kept short of straight up or down, zoom inside its limits. */
function clampInto(c) {
  let yaw = Number.isFinite(c.yaw) ? c.yaw : DEFAULT_VIEW.yaw;
  if (yaw <= -Math.PI || yaw > Math.PI) { yaw = ((yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; if (yaw <= -Math.PI) yaw = Math.PI; }
  c.yaw = yaw;
  c.pitch = clamp(Number.isFinite(c.pitch) ? c.pitch : DEFAULT_VIEW.pitch, -LIMITS.pitch, LIMITS.pitch);
  c.zoom = clamp(Number.isFinite(c.zoom) ? c.zoom : DEFAULT_VIEW.zoom, LIMITS.zoomMin, LIMITS.zoomMax);
  return c;
}
const clampCamera = c => clampInto({ yaw: c && c.yaw, pitch: c && c.pitch, zoom: c && c.zoom });
/* Camera axes in world space: right R, up U, and D, the direction from the centre towards the camera. out: 9 numbers. */
function basis(cam, out) {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  out[0] = -sy; out[1] = cy; out[2] = 0;
  out[3] = -sp * cy; out[4] = -sp * sy; out[5] = cp;
  out[6] = cp * cy; out[7] = cp * sy; out[8] = sp;
  return out;
}
/* Pixels per world unit, and the camera distance (mild perspective: the camera sits 4 radii from the centre). */
const scaleOf = (view, cam) => cam.zoom * 0.45 * Math.min(view.width, view.height) / view.radius;
/* One point to the screen: [x, y, depth]; a larger depth is further from the camera. */
function project(p, cam, view, B) {
  B = B || basis(cam, new Array(9));
  const c = view.center || [0, 0, 0], x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
  const rx = x * B[0] + y * B[1] + z * B[2], uy = x * B[3] + y * B[4] + z * B[5], dz = x * B[6] + y * B[7] + z * B[8];
  const dist = 4 * view.radius, k = dist / Math.max(dist - dz, 0.25 * dist), s = scaleOf(view, cam);
  return [view.width / 2 + rx * k * s, view.height / 2 - uy * k * s, -dz];
}

/* ---------- geometry helpers ---------- */
/* A parametric surface (u, v) -> [x, y, z] as a grid of quads. Vertex (i, j) has index j * (nu + 1) + i; a vertex
   that is not finite is null, and a quad that touches one is left out. */
function mesh(fn, opts) {
  opts = opts || {};
  const u = opts.u || [0, 1], v = opts.v || [0, 1];
  const nu = Math.max(1, Math.floor(opts.nu || 24)), nv = Math.max(1, Math.floor(opts.nv || 24));
  const verts = [], quads = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    let p = null;
    try { p = fn(u[0] + (u[1] - u[0]) * i / nu, v[0] + (v[1] - v[0]) * j / nv); } catch (e) { p = null; }
    verts.push(finite3(p) ? [+p[0], +p[1], +p[2]] : null);
  }
  const at = (i, j) => j * (nu + 1) + i;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
    if (q.every(k => verts[k])) quads.push(q);
  }
  return { verts, quads, nu, nv };
}
/* Unit normal of a polygon (Newell's method), or null when it has no area. */
function normal(pts) {
  let nx = 0, ny = 0, nz = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
  }
  const n = Math.hypot(nx, ny, nz);
  return n > 1e-12 ? [nx / n, ny / n, nz / n] : null;
}
function rgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); const n = m ? parseInt(m[1], 16) : 0xedf0dd;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (c, k, a) => `rgba(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)},${a == null ? 1 : a})`;
/* Flat shading from the fixed light: both sides of a face are lit alike. Returns [brightness, css colour]. */
function shade(hex, n, alpha) {
  const k = n ? 0.42 + 0.58 * Math.abs(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) : 0.7;
  return [k, rgba(rgb(hex), k, alpha)];
}
/* Draw order: indices sorted far to near (larger depth first); equal depths keep the order they were added. */
let sortDepths = null;
const byDepth = (a, b) => sortDepths[b] - sortDepths[a] || a - b; // one comparator for every frame: no closure per sort
function sortOrder(depths, order) {
  order = order || [];
  order.length = depths.length;
  for (let i = 0; i < depths.length; i++) order[i] = i;
  sortDepths = depths; order.sort(byDepth); sortDepths = null;
  return order;
}
const reducedMotion = () => { try { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };

/* ---------- the scene ---------- */
/* create(canvas, opts): canvas may be null (Node, tests): everything is built and sorted, nothing is painted.
   opts: { view: { yaw, pitch, zoom, center: [x,y,z], radius }, label: text for aria-label, interactive: true,
           onChange(): called after the camera moves }. */
function create(canvas, opts) {
  opts = opts || {};
  const preset = opts.view || {};
  const home = clampCamera({ yaw: preset.yaw, pitch: preset.pitch, zoom: preset.zoom });
  const cam = clampCamera(home);
  let frame = preset.radius > 0 ? { center: finite3(preset.center) ? preset.center.slice() : [0, 0, 0], radius: preset.radius } : null, fitted = null;
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  const view = { width: 640, height: 440, radius: 1, center: [0, 0, 0] };
  let dpr = 1;
  /* Built geometry: vertices flat in V (x, y, z ...); items are polygons, line segments and points; labels draw last. */
  const V = [], items = [], labels = [], bmin = [Infinity, Infinity, Infinity], bmax = [-Infinity, -Infinity, -Infinity];
  let skipped = 0, PX = new Float64Array(0), depths = [], order = [], pending = false, visibleOnce = null, wasVisible = false;
  const B = new Array(9);
  const sc = { ok: !!ctx, colors: COLORS };

  function vert(p) {
    if (!finite3(p)) return -1;
    const k = V.length / 3; V.push(+p[0], +p[1], +p[2]);
    for (let i = 0; i < 3; i++) { if (p[i] < bmin[i]) bmin[i] = +p[i]; if (p[i] > bmax[i]) bmax[i] = +p[i]; }
    return k;
  }
  const colorOf = (style, fallback) => rgba(rgb(style && style.color || fallback), 1, style && style.alpha != null ? clamp(+style.alpha, 0, 1) : 1);
  function segs(a, b, style, kind, fallback) {
    if (!finite3(a) || !finite3(b)) { skipped++; return sc; }
    const n = Math.max(1, Math.min(32, Math.floor(style && style.segments || 4))), color = colorOf(style, fallback);
    const width = style && style.width > 0 ? +style.width : kind === 'arrow' ? 2.5 : 1.5, dash = style && style.dash ? style.dash.slice() : NO_DASH;
    let prev = vert(a);
    for (let s = 1; s <= n; s++) {
      const t = s / n, k = vert([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
      items.push({ kind: 'seg', vi: [prev, k], color, width, dash, head: kind === 'arrow' && s === n ? (style && style.head > 0 ? +style.head : 11) : 0, bias: 0.01 });
      prev = k;
    }
    if (style && style.label != null) sc.label(b, style.label, { color: style.color || fallback, dx: 6, dy: -6 });
    return sc;
  }
  sc.line = (a, b, style) => segs(a, b, style, 'line', COLORS.ivory);
  sc.arrow = (a, b, style) => {
    if (finite3(a) && finite3(b) && a[0] === b[0] && a[1] === b[1] && a[2] === b[2]) return sc.point(a, Object.assign({}, style, { size: 4 }));
    return segs(a, b, style, 'arrow', COLORS.lime);
  };
  sc.point = (p, style) => {
    const k = vert(p); if (k < 0) { skipped++; return sc; }
    items.push({ kind: 'pt', vi: [k], color: colorOf(style, COLORS.lime), r: style && style.size > 0 ? +style.size : 5, bias: 0.03 });
    if (style && style.label != null) sc.label(p, style.label, { color: style.color || COLORS.lime, dx: 8, dy: -8 });
    return sc;
  };
  sc.label = (p, text, style) => {
    const k = vert(p); if (k < 0) { skipped++; return sc; }
    labels.push({ vi: k, text: String(text), color: (style && style.color) || COLORS.text, size: style && style.size > 0 ? +style.size : 13, dx: style && Number.isFinite(style.dx) ? style.dx : 6, dy: style && Number.isFinite(style.dy) ? style.dy : -6 });
    return sc;
  };
  sc.polygon = (pts, style) => {
    if (!Array.isArray(pts) || pts.length < 3 || !pts.every(finite3)) { skipped++; return sc; }
    const alpha = style && style.alpha != null ? clamp(+style.alpha, 0, 1) : 1;
    const fill = style && style.shade === false ? rgba(rgb(style.color || COLORS.teal), 1, alpha) : shade(style && style.color || COLORS.teal, normal(pts), alpha)[1];
    items.push({ kind: 'poly', vi: pts.map(vert), fill, stroke: style && style.stroke ? rgba(rgb(style.stroke), 1, style.strokeAlpha != null ? +style.strokeAlpha : 0.6) : null, bias: style && Number.isFinite(style.bias) ? style.bias : 0 });
    return sc;
  };
  /* A parametric surface: style { u: [u0, u1], v: [v0, v1], nu, nv, color, alpha, stroke, wire }. wire: grid lines only. */
  sc.surface = (fn, style) => {
    style = style || {};
    const m = mesh(fn, style);
    skipped += m.nu * m.nv - m.quads.length;
    if (style.wire) {
      const ls = { color: style.color || COLORS.ivory, alpha: style.alpha != null ? style.alpha : 0.55, width: style.width || 1, segments: 1 };
      for (let j = 0; j <= m.nv; j++) for (let i = 0; i <= m.nu; i++) {
        const p = m.verts[j * (m.nu + 1) + i]; if (!p) continue;
        const r = i < m.nu && m.verts[j * (m.nu + 1) + i + 1], up = j < m.nv && m.verts[(j + 1) * (m.nu + 1) + i];
        if (r) segs(p, r, ls, 'line'); if (up) segs(p, up, ls, 'line');
      }
      return sc;
    }
    for (const q of m.quads) sc.polygon(q.map(k => m.verts[k]), style);
    return sc;
  };
  /* A box between two corners, six shaded faces. */
  sc.box = (a, b, style) => {
    if (!finite3(a) || !finite3(b)) { skipped++; return sc; }
    const [x0, y0, z0] = a, [x1, y1, z1] = b, P = (x, y, z) => [x, y, z];
    [[P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)],
     [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)],
     [P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1)], [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)]]
      .forEach(f => sc.polygon(f, style));
    return sc;
  };
  /* Axes through the origin from -size to size, each in its colour with its name at the positive end. */
  sc.axes = style => {
    const s = style && style.size > 0 ? +style.size : 2, names = style && style.labels || ['x', 'y', 'z'];
    [[1, 0, 0, COLORS.x], [0, 1, 0, COLORS.y], [0, 0, 1, COLORS.z]].forEach(([x, y, z, color], i) => {
      sc.line([-x * s, -y * s, -z * s], [x * s, y * s, z * s], { color, width: 1.5, segments: 8 });
      if (names[i]) sc.label([x * s * 1.08, y * s * 1.08, z * s * 1.08], names[i], { color, size: 14, dx: 2, dy: 4 });
    });
    return sc;
  };
  /* A floor grid on z = level: style { size, step, level, color }. */
  sc.grid = style => {
    const s = style && style.size > 0 ? +style.size : 2, st = style && style.step > 0 ? +style.step : 0.5, z = style && Number.isFinite(style.level) ? style.level : 0;
    const ls = { color: style && style.color || COLORS.grid, width: 1, segments: 4 };
    for (let t = -s; t <= s + 1e-9; t += st) { sc.line([t, -s, z], [t, s, z], ls); sc.line([-s, t, z], [s, t, z], ls); }
    return sc;
  };
  /* Fix the part of space the view frames. Without it, the first build is fitted and kept until Reset view. */
  sc.frame = f => { if (f && f.radius > 0) { frame = { center: finite3(f.center) ? f.center.slice() : [0, 0, 0], radius: +f.radius }; request(); } return sc; };
  sc.clear = () => { V.length = 0; items.length = 0; labels.length = 0; skipped = 0; bmin.fill(Infinity); bmax.fill(-Infinity); return sc; };
  sc.stats = () => ({ verts: V.length / 3, items: items.length, polygons: items.filter(i => i.kind === 'poly').length, lines: items.filter(i => i.kind === 'seg').length, points: items.filter(i => i.kind === 'pt').length, labels: labels.length, skipped });
  sc.camera = () => ({ yaw: cam.yaw, pitch: cam.pitch, zoom: cam.zoom });
  sc.setCamera = c => { Object.assign(cam, c); clampInto(cam); request(); if (opts.onChange) opts.onChange(); return sc; };
  sc.orbit = (dyaw, dpitch) => { cam.yaw += dyaw || 0; cam.pitch += dpitch || 0; clampInto(cam); request(); if (opts.onChange) opts.onChange(); return sc; };
  sc.zoomBy = f => { if (f > 0) { cam.zoom *= f; clampInto(cam); request(); if (opts.onChange) opts.onChange(); } return sc; };
  sc.resetView = () => { Object.assign(cam, home); fitted = null; request(); if (opts.onChange) opts.onChange(); return sc; };
  sc.view = () => { prepare(); return { width: view.width, height: view.height, radius: view.radius, center: view.center.slice() }; };
  sc.project = p => { prepare(); return project(p, cam, view, basis(cam, B)); };

  function prepare() {
    const f = frame || fitted || (V.length ? (() => {
      const c = [0, 1, 2].map(i => (bmin[i] + bmax[i]) / 2);
      let r = 0; for (let k = 0; k < V.length; k += 3) r = Math.max(r, Math.hypot(V[k] - c[0], V[k + 1] - c[1], V[k + 2] - c[2]));
      return (fitted = { center: c, radius: r > 1e-9 ? r : 1 });
    })() : { center: [0, 0, 0], radius: 1 });
    view.center = f.center; view.radius = f.radius;
  }
  /* Project every vertex once, then give each item the mean depth of its vertices less a small bias (lines and points
     sit just in front of the face they lie on), and sort. No allocation unless the scene grew. */
  function layout() {
    prepare(); basis(cam, B);
    const n = V.length / 3; if (PX.length < n * 3) PX = new Float64Array(n * 3 + 96);
    const c = view.center, dist = 4 * view.radius, s = scaleOf(view, cam), w2 = view.width / 2, h2 = view.height / 2;
    for (let k = 0, o = 0; k < n; k++, o += 3) {
      const x = V[o] - c[0], y = V[o + 1] - c[1], z = V[o + 2] - c[2];
      const dz = x * B[6] + y * B[7] + z * B[8], kk = dist / Math.max(dist - dz, 0.25 * dist) * s;
      PX[o] = w2 + (x * B[0] + y * B[1] + z * B[2]) * kk; PX[o + 1] = h2 - (x * B[3] + y * B[4] + z * B[5]) * kk; PX[o + 2] = -dz;
    }
    depths.length = items.length;
    for (let i = 0; i < items.length; i++) {
      const vi = items[i].vi; let d = 0; for (let j = 0; j < vi.length; j++) d += PX[vi[j] * 3 + 2];
      depths[i] = d / vi.length - items[i].bias * view.radius;
    }
    sortOrder(depths, order);
  }
  /* The draw order as item kinds, far to near (for tests and debugging). */
  sc.drawOrder = () => { layout(); return order.map(i => items[i].kind); };
  sc.items = () => items;

  function paint() {
    pending = false;
    if (!ctx) { layout(); return; }
    if (canvas.clientWidth === 0 && opts.autosize !== false) return; // hidden (a closed drop-down): drawn once shown
    layout();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = COLORS.bg; ctx.fillRect(0, 0, view.width, view.height);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let o = 0; o < order.length; o++) {
      const it = items[order[o]], vi = it.vi;
      if (it.kind === 'poly') {
        ctx.beginPath(); ctx.moveTo(PX[vi[0] * 3], PX[vi[0] * 3 + 1]);
        for (let j = 1; j < vi.length; j++) ctx.lineTo(PX[vi[j] * 3], PX[vi[j] * 3 + 1]);
        ctx.closePath(); ctx.fillStyle = it.fill; ctx.fill();
        if (it.stroke) { ctx.strokeStyle = it.stroke; ctx.lineWidth = 0.6; ctx.setLineDash(NO_DASH); ctx.stroke(); }
      } else if (it.kind === 'seg') {
        const ax = PX[vi[0] * 3], ay = PX[vi[0] * 3 + 1], bx = PX[vi[1] * 3], by = PX[vi[1] * 3 + 1];
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
        ctx.strokeStyle = it.color; ctx.lineWidth = it.width; ctx.setLineDash(it.dash); ctx.stroke();
        if (it.head) {
          /* No head when the arrow points straight at the camera (its last piece has no length on screen). */
          const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
          if (l > 1e-6) {
            const ux = dx / l, uy = dy / l, h = it.head, wdt = h * 0.45;
            ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - ux * h + uy * wdt, by - uy * h - ux * wdt); ctx.lineTo(bx - ux * h - uy * wdt, by - uy * h + ux * wdt); ctx.closePath();
            ctx.fillStyle = it.color; ctx.fill();
          }
        }
      } else {
        ctx.beginPath(); ctx.arc(PX[vi[0] * 3], PX[vi[0] * 3 + 1], it.r, 0, TAU);
        ctx.fillStyle = it.color; ctx.fill(); ctx.lineWidth = 1.5; ctx.setLineDash(NO_DASH); ctx.strokeStyle = COLORS.bg; ctx.stroke();
      }
    }
    ctx.setLineDash(NO_DASH); ctx.textBaseline = 'middle';
    for (let i = 0; i < labels.length; i++) {
      const L = labels[i], x = PX[L.vi * 3] + L.dx, y = PX[L.vi * 3 + 1] + L.dy;
      ctx.font = `600 ${L.size}px "DM Sans", sans-serif`;
      ctx.lineWidth = 3; ctx.strokeStyle = COLORS.bg; ctx.strokeText(L.text, x, y); // keeps text readable over the mesh
      ctx.fillStyle = L.color; ctx.fillText(L.text, x, y);
    }
    if (!wasVisible) { wasVisible = true; if (visibleOnce) { const f = visibleOnce; visibleOnce = null; f(); } }
  }
  function request() {
    if (pending) return;
    pending = true;
    if (ctx && typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(paint); else paint();
  }
  sc.render = () => { request(); return sc; };
  sc.drawNow = () => { paint(); return sc; };
  /* fn runs once, the first time the scene is actually painted at a visible size. */
  sc.whenVisible = fn => { if (wasVisible) fn(); else visibleOnce = fn; return sc; };

  /* Animation hook: onFrame(t) for t from 0 to 1 over the given seconds, then onDone(). Returns a stop function, or
     null without running anything when the player asked for reduced motion (show a static frame and a slider). */
  sc.play = (seconds, onFrame, onDone) => {
    if (reducedMotion() || typeof root.requestAnimationFrame !== 'function') return null;
    let start = null, stopped = false;
    const step = now => {
      if (stopped) return;
      if (start === null) start = now;
      const t = Math.min(1, (now - start) / (Math.max(0.1, seconds) * 1000));
      onFrame(t);
      if (t < 1) root.requestAnimationFrame(step); else if (onDone) onDone();
    };
    root.requestAnimationFrame(step);
    return () => { stopped = true; };
  };

  /* ---------- size and input (browser only) ---------- */
  function resize() {
    if (!ctx) return;
    const w = Math.round(canvas.clientWidth || 0); if (!w) return;
    const h = Math.round(Math.min(Math.max(w * 0.72, 220), 460));
    dpr = Math.min(2, root.devicePixelRatio || 1);
    if (view.width !== w || view.height !== h || canvas.width !== Math.round(w * dpr)) {
      view.width = w; view.height = h; canvas.style.height = h + 'px';
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    request();
  }
  sc.resize = resize;
  const cleanup = [];
  if (ctx) {
    if (opts.label) canvas.setAttribute('aria-label', opts.label);
    if (!canvas.hasAttribute('tabindex')) canvas.setAttribute('tabindex', '0');
    canvas.style.touchAction = 'none';
    let ro = null;
    if (typeof root.ResizeObserver === 'function') { ro = new root.ResizeObserver(() => { if (!canvas.isConnected) { ro.disconnect(); return; } resize(); }); ro.observe(canvas); cleanup.push(() => ro.disconnect()); }
    else if (typeof root.addEventListener === 'function') { const onWin = () => resize(); root.addEventListener('resize', onWin); cleanup.push(() => root.removeEventListener('resize', onWin)); }
    const det = canvas.closest && canvas.closest('details');
    if (det) { const onT = () => resize(); det.addEventListener('toggle', onT); cleanup.push(() => det.removeEventListener('toggle', onT)); }
    if (opts.interactive !== false) {
      /* One finger or the mouse turns the view; two fingers pinch to zoom. Pointer records are made on touch-down only. */
      const pts = []; let pinch = 0;
      const find = id => { for (let i = 0; i < pts.length; i++) if (pts[i].id === id) return pts[i]; return null; };
      const gap = () => Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const down = e => {
        if (pts.length >= 2 || find(e.pointerId)) return;
        pts.push({ id: e.pointerId, x: e.clientX, y: e.clientY });
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not captured: moves still arrive over the canvas */ }
        if (pts.length === 2) pinch = gap();
        canvas.style.cursor = 'grabbing';
      };
      const move = e => {
        const p = find(e.pointerId); if (!p) return;
        e.preventDefault();
        if (pts.length === 1) { const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; sc.orbit(-dx * 0.01, dy * 0.01); }
        else { p.x = e.clientX; p.y = e.clientY; const g = gap(); if (pinch > 0 && g > 0) sc.zoomBy(g / pinch); pinch = g; }
      };
      const up = e => { const p = find(e.pointerId); if (!p) return; pts.splice(pts.indexOf(p), 1); pinch = pts.length === 2 ? gap() : 0; if (!pts.length) canvas.style.cursor = ''; };
      const key = e => {
        const k = e.key, s = 0.15;
        if (k === 'ArrowLeft') sc.orbit(-s, 0); else if (k === 'ArrowRight') sc.orbit(s, 0);
        else if (k === 'ArrowUp') sc.orbit(0, s); else if (k === 'ArrowDown') sc.orbit(0, -s);
        else if (k === '+' || k === '=') sc.zoomBy(1.15); else if (k === '-' || k === '_') sc.zoomBy(1 / 1.15);
        else if (k === 'Home' || k === '0') sc.resetView();
        else return;
        e.preventDefault();
      };
      [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key]].forEach(([t, f]) => { canvas.addEventListener(t, f); cleanup.push(() => canvas.removeEventListener(t, f)); });
    }
    resize();
  }
  sc.destroy = () => { cleanup.forEach(f => f()); cleanup.length = 0; };
  return sc;
}

const Scene3D = { create, mesh, normal, shade, project, basis, clampCamera, sortOrder, reducedMotion, COLORS, LIMITS, DEFAULT_VIEW, LIGHT };
if (typeof module !== 'undefined' && module.exports) module.exports = Scene3D;
if (root) root.Scene3D = Scene3D;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
