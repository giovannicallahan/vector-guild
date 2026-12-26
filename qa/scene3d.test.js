/* The 3D renderer (game/scene3d.js), without a browser.
   Run: node qa/scene3d.test.js
     - the camera is clamped: yaw wraps, pitch stops short of straight up and down, zoom stays in its limits
     - projection: the centre lands mid-canvas, x comes towards the default camera, y goes right, z goes up; nearer
       points spread wider (mild perspective) and zoom scales the picture
     - depth order: polygons, lines and points are sorted together, far to near, ties in the order added
     - the mesh builder: vertex and quad counts and layout, points that are not finite left out
     - shading, the animation hook (nothing plays with reduced motion) and the input wiring on a stand-in canvas
     - a 24 × 24 surface lays out quickly enough to drag on a phone */
'use strict';
const assert = require('node:assert/strict');
const S = require('../game/scene3d.js');
let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

test('camera clamp', () => {
  const c = S.clampCamera({ yaw: 4 * Math.PI + 0.3, pitch: 3, zoom: 100 });
  assert.ok(near(c.yaw, 0.3) && c.pitch === S.LIMITS.pitch && c.zoom === S.LIMITS.zoomMax);
  const d = S.clampCamera({ yaw: -Math.PI, pitch: -9, zoom: 0.01 });
  assert.ok(near(d.yaw, Math.PI) && d.pitch === -S.LIMITS.pitch && d.zoom === S.LIMITS.zoomMin);
  const e = S.clampCamera({ yaw: NaN, pitch: undefined, zoom: 'x' });
  assert.deepEqual(e, { yaw: S.DEFAULT_VIEW.yaw, pitch: S.DEFAULT_VIEW.pitch, zoom: S.DEFAULT_VIEW.zoom });
  for (let i = 0; i < 200; i++) { const r = S.clampCamera({ yaw: (i - 100) * 0.7, pitch: (i - 100) * 0.05, zoom: i * 0.03 }); assert.ok(r.yaw > -Math.PI && r.yaw <= Math.PI && Math.abs(r.pitch) <= S.LIMITS.pitch && r.zoom >= S.LIMITS.zoomMin && r.zoom <= S.LIMITS.zoomMax); }
  const sc = S.create(null); sc.orbit(0, 10); assert.equal(sc.camera().pitch, S.LIMITS.pitch); sc.zoomBy(1e6); assert.equal(sc.camera().zoom, S.LIMITS.zoomMax);
  sc.resetView(); assert.deepEqual(sc.camera(), S.clampCamera(S.DEFAULT_VIEW));
});

test('camera basis is orthonormal', () => {
  for (const cam of [{ yaw: 0, pitch: 0 }, { yaw: 1.2, pitch: -0.7 }, { yaw: -2.9, pitch: 1.4 }]) {
    const B = S.basis(cam, []), R = B.slice(0, 3), U = B.slice(3, 6), D = B.slice(6, 9), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (const v of [R, U, D]) assert.ok(near(dot(v, v), 1));
    assert.ok(near(dot(R, U), 0) && near(dot(R, D), 0) && near(dot(U, D), 0));
  }
});

test('projection', () => {
  const view = { width: 400, height: 300, radius: 2, center: [0, 0, 0] }, cam = { yaw: 0, pitch: 0, zoom: 1 };
  const o = S.project([0, 0, 0], cam, view);
  assert.ok(near(o[0], 200) && near(o[1], 150) && near(o[2], 0), 'the centre is mid-canvas at depth 0');
  const y = S.project([0, 1, 0], cam, view), z = S.project([0, 0, 1], cam, view), x = S.project([1, 0, 0], cam, view);
  assert.ok(y[0] > 200 && near(y[1], 150), 'y goes right'); assert.ok(z[1] < 150 && near(z[0], 200), 'z goes up'); assert.ok(x[2] < 0, 'x comes towards the camera at yaw 0');
  const nearer = S.project([1, 1, 0], cam, view), farther = S.project([-1, 1, 0], cam, view);
  assert.ok(nearer[0] - 200 > farther[0] - 200 && farther[0] > 200, 'perspective: nearer points spread wider');
  const zoomed = S.project([0, 1, 0], { yaw: 0, pitch: 0, zoom: 2 }, view);
  assert.ok(near(zoomed[0] - 200, 2 * (y[0] - 200)), 'zoom 2 doubles the picture');
  const moved = S.project([5, 5, 5], cam, Object.assign({}, view, { center: [5, 5, 5] }));
  assert.ok(near(moved[0], 200) && near(moved[1], 150), 'the view centre lands mid-canvas');
  const top = S.project([0, 0, 1], { yaw: 0.4, pitch: S.LIMITS.pitch, zoom: 1 }, view);
  assert.ok(top[2] < 0 && top.every(Number.isFinite), 'looking down from the top, +z comes towards the camera');
  const sc = S.create(null, { view: { yaw: 0, pitch: 0, center: [0, 0, 0], radius: 2 } });
  assert.deepEqual(sc.project([0, 1, 0]).map(v => +v.toFixed(9)), S.project([0, 1, 0], cam, { width: 640, height: 440, radius: 2, center: [0, 0, 0] }).map(v => +v.toFixed(9)), 'a scene projects with its own view');
});

test('depth order: polygons, lines and points together, far to near', () => {
  const sc = S.create(null, { view: { yaw: 0, pitch: 0, center: [0, 0, 0], radius: 3 } });
  const sq = x => [[x, -0.5, -0.5], [x, 0.5, -0.5], [x, 0.5, 0.5], [x, -0.5, 0.5]];
  sc.polygon(sq(2), { color: '#ff0000' });                      // nearest (x towards the camera)
  sc.point([1, 0, 0]);                                           // middle
  sc.line([-1, -1, 0], [-1, 1, 0], { segments: 1 });            // behind the point
  sc.polygon(sq(-2), { color: '#0000ff' });                     // farthest
  assert.deepEqual(sc.drawOrder(), ['poly', 'seg', 'pt', 'poly']);
  sc.setCamera({ yaw: Math.PI }); // from the other side the order reverses
  assert.deepEqual(sc.drawOrder(), ['poly', 'pt', 'seg', 'poly']);
  assert.deepEqual(S.sortOrder([1, 3, 3, 2]), [1, 2, 3, 0], 'equal depths keep the order they were added');
  /* a point on a face is drawn after (in front of) that face */
  const on = S.create(null, { view: { yaw: 0.3, pitch: 0.4, center: [0, 0, 0], radius: 2 } });
  on.point([0, 0, 0]); on.polygon([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]]);
  assert.deepEqual(on.drawOrder(), ['poly', 'pt']);
  /* a long line is cut into pieces, so it can pass behind and in front of other things */
  const long = S.create(null); long.line([0, 0, 0], [1, 0, 0], { segments: 5 }); assert.equal(long.stats().lines, 5);
});

test('mesh builder', () => {
  const m = S.mesh((u, v) => [u, v, u * v], { u: [0, 1], v: [0, 2], nu: 4, nv: 3 });
  assert.equal(m.verts.length, 5 * 4); assert.equal(m.quads.length, 12);
  assert.deepEqual(m.verts[0], [0, 0, 0]); assert.deepEqual(m.verts[4], [1, 0, 0]); assert.deepEqual(m.verts[5], [0, 2 / 3, 0]);
  assert.deepEqual(m.quads[0], [0, 1, 6, 5], 'quad (i, j) runs (i, j), (i+1, j), (i+1, j+1), (i, j+1)');
  const holes = S.mesh((u, v) => u < 0.3 ? [NaN, 0, 0] : u > 0.9 ? (() => { throw new Error('x'); })() : [u, v, 0], { nu: 10, nv: 2 });
  assert.equal(holes.verts.filter(v => v === null).length, 3 * 3 + 1 * 3); assert.ok(holes.quads.length < 20 && holes.quads.every(q => q.every(k => holes.verts[k])));
  const sc = S.create(null); sc.surface((u, v) => [u, v, Math.sqrt(u)], { u: [-1, 1], v: [0, 1], nu: 4, nv: 4 });
  assert.equal(sc.stats().polygons, 8); assert.equal(sc.stats().skipped, 8, 'quads with a point that is not finite are counted as skipped');
  const n = S.normal([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]]); assert.deepEqual(n.map(Math.abs), [0, 0, 1]);
  assert.equal(S.normal([[0, 0, 0], [1, 1, 1], [2, 2, 2]]), null, 'no normal for a polygon with no area');
  const w = S.create(null); w.surface((u, v) => [u, v, 0], { nu: 3, nv: 2, wire: true }); assert.equal(w.stats().lines, 3 * 3 + 4 * 2);
});

test('primitives, shading and bad input', () => {
  const sc = S.create(null);
  sc.axes({ size: 2 }).grid({ size: 1, step: 0.5 }).arrow([0, 0, 0], [1, 1, 1], { label: 'v' }).point([1, 0, 0], { label: 'P' }).label([0, 0, 1], 'top').box([0, 0, 0], [1, 1, 1]);
  const st = sc.stats();
  assert.equal(st.polygons, 6); assert.equal(st.points, 1); assert.equal(st.labels, 3 + 3); assert.equal(st.skipped, 0);
  sc.line([0, 0, NaN], [1, 1, 1]).point([Infinity, 0, 0]).polygon([[0, 0, 0], [1, 0, 0]]).label(null, 'x');
  assert.equal(sc.stats().skipped, 4); sc.clear(); assert.deepEqual(sc.stats(), { verts: 0, items: 0, polygons: 0, lines: 0, points: 0, labels: 0, skipped: 0 });
  for (const [key,hex] of Object.entries(S.COLORS))
    assert.deepEqual(S.shade(key, S.LIGHT, .7),S.shade(hex, S.LIGHT, .7),key);
  assert.notEqual(S.shade('cyan', S.LIGHT, 1)[1], S.shade('amber', S.LIGHT, 1)[1]);
  const facing = S.shade('#808080', S.LIGHT, 1), edge = S.shade('#808080', [S.LIGHT[1], -S.LIGHT[0], 0].map((v, i, a) => v / Math.hypot(a[0], a[1])), 0.5);
  assert.ok(facing[0] > edge[0], 'a face towards the light is brighter'); assert.ok(/,0\.5\)$/.test(edge[1]), 'alpha is kept');
  assert.equal(S.shade('#808080', S.LIGHT.map(x => -x), 1)[0], facing[0], 'both sides are lit alike');
  sc.arrow([1, 1, 1], [1, 1, 1]); assert.equal(sc.stats().points, 1, 'a zero arrow is a point');
  for (const k of ['bg', 'x', 'y', 'z', 'lime', 'cyan', 'amber', 'pink', 'teal', 'muted', 'ivory']) assert.match(S.COLORS[k], /^#[0-9a-f]{6}$/);
});

test('the animation hook honours reduced motion', () => {
  const queue = []; globalThis.requestAnimationFrame = f => queue.push(f);
  try {
    globalThis.matchMedia = () => ({ matches: true });
    const sc = S.create(null); let frames = 0;
    assert.equal(sc.play(1, () => frames++), null); assert.equal(queue.length, 0); assert.equal(frames, 0);
    globalThis.matchMedia = () => ({ matches: false });
    const seen = []; let done = false; const stop = sc.play(1, t => seen.push(t), () => { done = true; });
    assert.equal(typeof stop, 'function');
    for (const now of [0, 250, 500, 1000]) queue.shift()(now);
    assert.deepEqual(seen, [0, 0.25, 0.5, 1]); assert.ok(done); assert.equal(queue.length, 0, 'the loop ends: nothing runs after the last frame');
    sc.play(1, t => seen.push(t))(); queue.shift()(0); assert.equal(seen.length, 4, 'stop() ends it');
  } finally { delete globalThis.requestAnimationFrame; delete globalThis.matchMedia; }
});

test('input on a stand-in canvas: drag, touch, keys, focus and size', () => {
  const handlers = {}, calls = { fill: 0 }, attrs = {};
  const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'fill' ? () => calls.fill++ : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  const canvas = { clientWidth: 360, style: {}, width: 0, height: 0, isConnected: true, getContext: () => ctx, setAttribute: (k, v) => { attrs[k] = v; }, hasAttribute: k => k in attrs,
    addEventListener: (t, f) => { handlers[t] = f; }, removeEventListener: t => { delete handlers[t]; }, setPointerCapture() {}, closest: () => null };
  const sc = S.create(canvas, { label: 'Test view', view: { yaw: 0, pitch: 0 } });
  assert.equal(attrs['aria-label'], 'Test view'); assert.equal(attrs.tabindex, '0'); assert.equal(canvas.style.touchAction, 'pan-y', 'a vertical swipe scrolls the page');
  assert.equal(canvas.width, 360); assert.equal(canvas.style.height, Math.round(360 * 0.92) + 'px', 'narrow: nearly square');
  sc.surface((u, v) => [u, v, u * v], { nu: 4, nv: 4 }).drawNow(); assert.ok(calls.fill >= 16, 'the background and every face are painted');
  let blocked = 0; const ev = (id, x, y, type) => ({ pointerId: id, pointerType: type || 'mouse', clientX: x, clientY: y, preventDefault() { blocked++; } });
  handlers.pointerdown(ev(1, 100, 100)); handlers.pointermove(ev(1, 150, 120)); handlers.pointerup(ev(1, 150, 120));
  assert.ok(near(sc.camera().yaw, -0.5) && near(sc.camera().pitch, 0.2), 'a mouse drag turns and tilts the view');
  sc.setCamera({ yaw: 0, pitch: 0 }); blocked = 0;
  handlers.pointerdown(ev(3, 100, 100, 'touch')); handlers.pointermove(ev(3, 100, 160, 'touch'));
  assert.ok(near(sc.camera().yaw, 0) && near(sc.camera().pitch, 0) && blocked === 0, 'an up-and-down swipe leaves the view alone and the scroll to the page');
  handlers.pointerdown(ev(4, 200, 100, 'touch')); handlers.pointermove(ev(4, 300, 100, 'touch')); handlers.pointermove(ev(3, 150, 160, 'touch'));
  assert.ok(near(sc.camera().yaw, -0.5) && near(sc.camera().zoom, 1), 'a sideways drag turns it; a second finger neither turns nor zooms');
  handlers.pointercancel(ev(3, 150, 160, 'touch')); handlers.pointerup(ev(4));
  sc.zoomBy(2); assert.ok(near(sc.camera().zoom, 2), 'zoom is on the keys and buttons'); sc.setCamera({ yaw: -0.5, pitch: 0.2 });
  let prevented = 0; const key = k => handlers.keydown({ key: k, preventDefault: () => prevented++ });
  key('ArrowLeft'); assert.ok(near(sc.camera().yaw, -0.65)); key('-'); assert.ok(sc.camera().zoom < 2); key('Home'); assert.deepEqual(sc.camera(), { yaw: 0, pitch: 0, zoom: 1 });
  key('a'); assert.equal(prevented, 3, 'only the view keys are taken from the page');
  sc.destroy(); assert.equal(Object.keys(handlers).length, 0);
});

test('labels never overlap: the lower priority one moves or is hidden', () => {
  const m = (t, size) => t.length * size * 0.6;
  const at = (text, priority, px = 100, py = 100) => ({ text, size: 13, dx: 6, dy: -6, priority, px, py });
  const out = S.placeLabels([at('∇f', 1), at('uphill', 1, 104, 102), at('P', 2, 102, 98)], m, 300, 220);
  const boxes = out.filter(Boolean).map(o => o.box);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j]; assert.ok(!(a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]), 'no two label boxes overlap');
  }
  assert.ok(out[2], 'the point name (highest priority) is always shown');
  assert.ok(out[2].x === 108 && out[2].y === 92, 'and keeps its own place');
  const crowd = S.placeLabels(Array.from({ length: 40 }, (_, i) => at('label' + i, 0, 20, 20)), m, 120, 80);
  assert.ok(crowd.some(x => x === null) && crowd.some(Boolean), 'with no room left, labels are hidden rather than piled up');
  for (const o of crowd.filter(Boolean)) assert.ok(o.box[0] >= 0 && o.box[1] >= 0 && o.box[0] + o.box[2] <= 120 && o.box[1] + o.box[3] <= 80, 'inside the canvas');
  const sc = S.create(null, { view: { yaw: 0.65, pitch: 0.45, center: [0, 0, 0], radius: 3 } });
  sc.point([0, 0, 0], { label: 'P' }).arrow([0, 0, 0], [0.05, 0, 0], { label: 'uphill' }).arrow([0, 0, 0], [0, 0.05, 0], { label: '∇f' });
  const lay = sc.labelLayout(); assert.ok(lay.some(l => l.text === 'P'));
});

test('the fit uses the canvas: the drawing fills most of the width', () => {
  const sc = S.create(null, { view: { yaw: 0.65, pitch: 0.45, center: [0, 0, 0], radius: 3.2 } });
  sc.axes({ size: 2.6 }).surface((u, v) => [u, v, (u * u + v * v) / 4], { u: [-2, 2], v: [-2, 2], nu: 8, nv: 8 });
  const v = sc.view(), base = 0.45 * Math.min(v.width, v.height) / v.radius;
  assert.ok(v.scale >= 0.85 * base && v.scale <= 2.2 * base, 'kept near the sphere fit');
  let lo = Infinity, hi = -Infinity, top = Infinity, bottom = -Infinity;
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const u = -2 + i / 2, w = -2 + j / 2, p = sc.project([u, w, (u * u + w * w) / 4]); lo = Math.min(lo, p[0]); hi = Math.max(hi, p[0]); top = Math.min(top, p[1]); bottom = Math.max(bottom, p[1]); }
  assert.ok((hi - lo) / v.width > 0.6, 'the surface spans well over half the width (' + ((hi - lo) / v.width).toFixed(2) + ')');
  assert.ok(lo >= 0 && hi <= v.width && top >= 0 && bottom <= v.height, 'and stays inside the canvas');
  const before = sc.view().scale; sc.clear(); sc.surface((u, v) => [u, v, 0], { u: [-0.2, 0.2], v: [-0.2, 0.2], nu: 1, nv: 1 }); assert.equal(sc.view().scale, before, 'a rebuild (a slider) does not rescale');
  assert.equal(S.fitScale({ width: 400, height: 300, radius: 2 }, null), 0.45 * 300 / 2);
});

test('a 24 × 24 surface lays out fast enough to drag', () => {
  const sc = S.create(null); sc.axes({ size: 2 }); sc.surface((u, v) => [u, v, Math.sin(u) * Math.cos(v)], { u: [-2, 2], v: [-2, 2], nu: 24, nv: 24, stroke: '#10232e' });
  assert.equal(sc.stats().polygons, 576);
  sc.drawOrder();
  const t0 = process.hrtime.bigint(); for (let i = 0; i < 200; i++) { sc.orbit(0.01, 0.002); sc.drawOrder(); }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / 200;
  assert.ok(ms < 4, `layout and sort take ${ms.toFixed(2)} ms per frame (under 4 ms here leaves room on a mid phone)`);
});

console.log(`PASS: ${count} Scene3D checks.`);
