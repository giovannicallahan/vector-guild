/* Linear algebra models for the 3D bench (docs/LABS3D.md). Loaded by realm.html after labs3d.js when the la pack has
   'scene3d' in features.labs. Plain vector addition stays with the rover bench (vector3d); every model here opens on
   its own numbers, never a mission's answer. */
(function () {
'use strict';
const L = window.Labs3D;
if (!L) return;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const len = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => { const n = len(a); return n < 1e-12 ? [0, 0, 0] : mul(a, 1 / n); };
const clean = x => (Math.abs(x) < 1e-9 ? 0 : x);
const lin = (cols, x) => add(add(mul(cols[0], x[0]), mul(cols[1], x[1])), mul(cols[2], x[2]));
const det3 = (a, b, c) => dot(a, cross(b, c));
/* A flat sheet through point `c` spanned by directions `a` and `b`, drawn as a few quads. */
const sheet = (scene, c, a, b, half, style) => scene.surface((u, v) => add(c, add(mul(a, u), mul(b, v))), Object.assign({ u: [-half, half], v: [-half, half], nu: 6, nv: 6 }, style));
/* Two unit directions lying in the plane with normal n. */
const planeBasis = n => { const m = unit(n), h = Math.abs(m[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a = unit(cross(m, h)); return [a, cross(m, a)]; };

/* Axes over chosen extents (scene.axes always runs from −size to size). */
const axesOn = (scene, xr, yr, zr, names) => {
  const C = scene.colors, nm = names || ['x', 'y', 'z'];
  [[xr, [1, 0, 0], C.x], [yr, [0, 1, 0], C.y], [zr, [0, 0, 1], C.z]].forEach(([r, e, color], i) => {
    scene.line(mul(e, r[0]), mul(e, r[1]), { color, width: 1.5, segments: 6 });
    scene.label(mul(e, r[1] * 1.06), nm[i], { color, size: 14, dx: 2, dy: 4, priority: 0 });
  });
};

/* (a) The unit cube pushed through a 3 x 3 matrix. */
const MAPS = {
  stretch: { name: 'Stretch', cols: [[1.6, 0, 0], [0, 0.7, 0], [0, 0, 1.3]] },
  shear: { name: 'Shear', cols: [[1, 0, 0], [0.8, 1, 0], [0, 0.5, 1]] },
  rotation: { name: 'Rotation', cols: [[Math.cos(0.87), Math.sin(0.87), 0], [-Math.sin(0.87), Math.cos(0.87), 0], [0, 0, 1]] },
  projection: { name: 'Flatten onto the floor', cols: [[1, 0, 0], [0, 1, 0], [0.5, 0.3, 0]] },
  singular: { name: 'Squash onto a plane', cols: [[1, 0, 0.5], [0, 1, 0.5], [1, 1, 1]] }
};
const blend = p => {
  const m = MAPS[p.map] || MAPS.stretch, I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], t = p.amount;
  return m.cols.map((c, i) => add(mul(I[i], 1 - t), mul(c, t)));
};
L.register('la', 'cube-map', {
  title: 'A matrix acting on a cube',
  intro: 'The grey box is a cube with sides of length 1. The coloured box is what a 3 × 3 matrix turns it into. The three coloured arrows are the matrix’s columns: where the matrix sends the three edges of the cube that start at the corner.',
  missions: ['q06', 'q07', 'q09', 'q17'],
  view: { yaw: 0.6, pitch: 0.4, center: [0.6, 0.6, 0.8], radius: 2.2 },
  animate: { control: 'amount', seconds: 5 },
  controls: [
    { id: 'map', label: 'Matrix', type: 'select', value: 'stretch', options: Object.keys(MAPS).map(k => ({ value: k, label: MAPS[k].name })) },
    { id: 'amount', label: 'How much of the matrix is applied', type: 'range', min: 0, max: 1, step: 0.05, value: 0.8 }
  ],
  notice: p => {
    const d = det3.apply(null, blend(p));
    return Math.abs(d) < 0.03
      ? 'The cube has been flattened: the coloured box has no thickness, so its volume is zero. A matrix that does this cannot be undone, because many points land on the same spot.'
      : d < 0 ? 'The volume factor is negative: the cube has been turned inside out, like a mirror image. The size of the number still tells how much the volume grew or shrank.'
        : 'Every point of the cube moves the same way, so straight edges stay straight. The volume of the coloured box, compared with 1, is the determinant: bigger than 1 means stretched, smaller than 1 means squeezed.';
  },
  build(scene, p) {
    const C = scene.colors, cols = blend(p), o = [0, 0, 0];
    axesOn(scene, [-0.9, 2.1], [-0.4, 2.1], [-0.3, 2.3]);
    scene.box([0, 0, 0], [1, 1, 1], { color: C.slate, alpha: 0.25, stroke: C.muted, strokeAlpha: 0.7 });
    const corner = (i, j, k) => lin(cols, [i, j, k]);
    const faces = [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
      [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]];
    for (const f of faces) scene.polygon(f.map(q => corner(q[0], q[1], q[2])), { color: C.amber, alpha: 0.5, stroke: C.ivory, strokeAlpha: 0.8 });
    scene.arrow(o, cols[0], { color: C.x, label: 'column 1' });
    scene.arrow(o, cols[1], { color: C.y, label: 'column 2' });
    scene.arrow(o, cols[2], { color: C.z, label: 'column 3' });
  },
  readout(p) {
    const c = blend(p), d = det3(c[0], c[1], c[2]);
    return [['Volume factor (determinant)', clean(d)], ['Volume of the coloured box', Math.abs(clean(d)), 'cubic units'], ['Length of the first column', len(c[0])], ['Length of the longest diagonal of the box', len(lin(c, [1, 1, 1]))]];
  }
});

/* (b) Two vectors span a plane; is a third vector in it? */
const SU = [1.2, 0.1, 0.3], SV = [-0.2, 1.1, 0.5];
L.register('la', 'span-plane', {
  title: 'The plane two vectors span, and a third vector',
  intro: 'The pink and cyan arrows are two vectors. Mixing them in every possible amount sweeps out the flat orange sheet, called their span. The lime arrow is a third vector you steer with the sliders.',
  missions: ['q15', 'q16', 'q51'],
  view: { yaw: -0.6, pitch: 0.4, center: [0, 0, 0.4], radius: 2.8 },
  controls: [
    { id: 'wx', label: 'Third vector, x part', type: 'range', min: -2, max: 2, step: 0.1, value: 0.7 },
    { id: 'wy', label: 'Third vector, y part', type: 'range', min: -2, max: 2, step: 0.1, value: -0.4 },
    { id: 'wz', label: 'Third vector, z part', type: 'range', min: -2, max: 2, step: 0.1, value: 1.7 }
  ],
  notice: p => {
    const n = unit(cross(SU, SV)), w = [p.wx, p.wy, p.wz], off = Math.abs(clean(dot(w, n)));
    return off === 0
      ? 'The lime arrow lies in the sheet, so it is a mix of the other two: it adds nothing new. Vectors like this are called dependent.'
      : off < 0.05 ? 'The lime arrow sits just off the sheet, by the small distance in the readout. However small, that is enough: no mix of the other two reaches it, so it still points in a new direction.'
      : 'The lime arrow sticks out of the sheet, so no mix of the other two can reach it: it points in a genuinely new direction. Slide it onto the sheet and the box they form flattens to nothing.';
  },
  build(scene, p) {
    const C = scene.colors, n = unit(cross(SU, SV)), w = [p.wx, p.wy, p.wz], off = dot(w, n), foot = sub(w, mul(n, off));
    scene.axes({ size: 2.4 });
    sheet(scene, [0, 0, 0], mul(SU, 1.6), mul(SV, 1.6), 1, { color: C.amber, alpha: 0.4, bias: 0.015 });
    scene.arrow([0, 0, 0], SU, { color: C.pink, label: 'first' });
    scene.arrow([0, 0, 0], SV, { color: C.cyan, label: 'second' });
    scene.arrow([0, 0, 0], w, { color: C.lime, label: 'third' });
    if (Math.abs(clean(off)) > 0) { scene.line(w, foot, { color: C.muted, dash: [4, 4], segments: 4 }); scene.point(foot, { color: C.muted, size: 3 }); }
  },
  readout(p) {
    const n = unit(cross(SU, SV)), w = [p.wx, p.wy, p.wz], off = dot(w, n);
    return [['Distance of the third vector from the sheet', Math.abs(clean(off))], ['Volume of the box the three vectors make', Math.abs(clean(det3(SU, SV, w))), 'cubic units'], ['Length of the third vector', len(w)]];
  }
});

/* (c) Three planes: one point, a line, or nothing. */
const N1 = [1, 1, 0], D1 = 1.3, N2 = [0, 1, 1], D2 = 0.7;
const planes3 = p => {
  const cut = p.kind === 'cut', n3 = cut ? [1, 0, 1.4] : add(N1, N2), d3 = p.push;
  const dir = cross(N1, N2), p0 = mul(add(mul(cross(N2, dir), D1), mul(cross(dir, N1), D2)), 1 / dot(dir, dir));
  const t = cut ? (d3 - dot(n3, p0)) / dot(n3, dir) : 0, hit = add(p0, mul(dir, t));
  return { cut, n3, d3, dir, p0, hit, det: det3(N1, N2, n3), gap: cut ? 0 : Math.abs(d3 - (D1 + D2)) / len(n3) };
};
L.register('la', 'three-planes', {
  title: 'Three planes: how an equation set can end',
  intro: 'Each equation in x, y and z is a flat sheet in space. The orange and cyan sheets always cross along a line. The pink sheet is the third equation: slide it, or change how it is tilted, and see where all three sheets meet.',
  missions: ['q11', 'q12', 'q52'],
  view: { yaw: 0.75, pitch: 0.45, center: [0.4, 0.4, 0.3], radius: 3 },
  controls: [
    { id: 'kind', label: 'Third sheet', type: 'select', value: 'cut', options: [{ value: 'cut', label: 'tilted to cut the line' }, { value: 'parallel', label: 'tilted to run along the line' }] },
    { id: 'push', label: 'Third sheet, how far from the origin', type: 'range', min: -2, max: 2.5, step: 0.1, value: 0.9 }
  ],
  notice: p => {
    const s = planes3(p);
    if (s.cut) return 'All three sheets pass through one single point (the lime dot). Move the third sheet and the point slides along the line where the first two cross: there is exactly one answer.';
    return clean(s.gap) === 0 ? 'The third sheet now contains the whole crossing line, so every point on the line solves all three equations: there are endless answers.'
      : 'The third sheet runs parallel to the crossing line but misses it, so no point lies on all three sheets: there is no answer. Slide the sheet until it holds the line.';
  },
  build(scene, p) {
    const C = scene.colors, s = planes3(p), sets = [[N1, D1, C.amber], [N2, D2, C.cyan], [s.n3, s.d3, C.pink]];
    scene.axes({ size: 2.4 });
    for (const [n, d, col] of sets) { const b = planeBasis(n); sheet(scene, mul(n, d / dot(n, n)), b[0], b[1], 1.45, { color: col, alpha: 0.32, bias: 0.015 }); }
    const u = unit(s.dir);
    scene.line(sub(s.p0, mul(u, 2.4)), add(s.p0, mul(u, 2.4)), { color: C.ivory, dash: [5, 4], segments: 6 });
    if (s.cut) scene.point(s.hit, { color: C.lime, size: 6, label: 'meeting point' });
    else if (clean(s.gap) === 0) scene.line(sub(s.p0, mul(u, 2.4)), add(s.p0, mul(u, 2.4)), { color: C.lime, width: 4, segments: 6 });
  },
  readout(p) {
    const s = planes3(p);
    return s.cut
      ? [['Volume of the box the three normals make', Math.abs(s.det), 'cubic units'], ['Meeting point, distance from the origin', len(s.hit)], ['Meeting point, height z', s.hit[2]]]
      : [['Volume of the box the three normals make', Math.abs(clean(s.det)), 'cubic units'], ['Gap between the third sheet and the line', clean(s.gap)], ['Third sheet, distance from the origin', Math.abs(s.d3) / len(s.n3)]];
  }
});

/* (d) Projecting a vector onto a line or onto a plane. */
const PA = [1.2, 0.6, 0.5];
const projGeom = p => {
  const b = [p.bx, p.by, p.bz];
  if (p.onto === 'line') { const a = unit(PA); return { b, proj: mul(a, dot(b, a)), dim: 1, dirs: [a] }; }
  const n = unit(cross([1, 0, 0.2], [0, 1, -0.3])), proj = sub(b, mul(n, dot(b, n)));
  return { b, proj, dim: 2, dirs: planeBasis(n), n };
};
L.register('la', 'projection', {
  title: 'Dropping a vector straight onto a line or a plane',
  intro: 'The lime arrow is a vector b. The closest point to it on the orange line (or sheet) is its projection, the cyan arrow. The pink arrow is the leftover error, and it always meets the line or sheet at a right angle.',
  missions: ['q18'],
  view: { yaw: -1.45, pitch: 0.75, center: [0, 0, 0], radius: 2.6 },
  controls: [
    { id: 'onto', label: 'Project onto', type: 'select', value: 'line', options: [{ value: 'line', label: 'a line' }, { value: 'plane', label: 'a plane' }] },
    { id: 'bx', label: 'Vector b, x part', type: 'range', min: -2, max: 2, step: 0.1, value: 1.1 },
    { id: 'by', label: 'Vector b, y part', type: 'range', min: -2, max: 2, step: 0.1, value: 1.4 },
    { id: 'bz', label: 'Vector b, z part', type: 'range', min: -2, max: 2, step: 0.1, value: 1.3 }
  ],
  notice: 'The error arrow is the shortest possible way from the tip of b to the line or sheet, which is why it meets it at a right angle. Move b and the projection slides, but the right angle never changes.',
  build(scene, p) {
    const C = scene.colors, g = projGeom(p), e = sub(g.b, g.proj);
    scene.axes({ size: 2.4 });
    if (g.dim === 1) scene.line(mul(g.dirs[0], -2.4), mul(g.dirs[0], 2.4), { color: C.amber, width: 3, segments: 6 });
    else sheet(scene, [0, 0, 0], g.dirs[0], g.dirs[1], 1.8, { color: C.amber, alpha: 0.35, bias: 0.015 });
    scene.arrow([0, 0, 0], g.b, { color: C.lime, label: 'b' });
    scene.arrow([0, 0, 0], g.proj, { color: C.cyan, label: 'projection' });
    scene.arrow(g.proj, g.b, { color: C.pink, label: 'error' });
    /* A small square corner where the error meets the line or sheet. */
    if (len(e) > 0.12 && len(g.proj) > 0.12) {
      const u = mul(unit(g.proj), -0.14), w = mul(unit(e), 0.14), q = add(g.proj, u);
      scene.line(q, add(q, w), { color: C.ivory, width: 1.5, segments: 1 }); scene.line(add(q, w), add(g.proj, w), { color: C.ivory, width: 1.5, segments: 1 });
    }
  },
  readout(p) {
    const g = projGeom(p), e = sub(g.b, g.proj);
    return [['Length of b', len(g.b)], ['Length of the projection', len(g.proj)], ['Length of the error', len(e)], ['Error times the line or sheet direction (dot product)', clean(g.dirs.reduce((m, d) => Math.max(m, Math.abs(dot(e, d))), 0))]];
  }
});

/* (e) Least squares as projection onto the column space. */
const LT = [0, 1, 2];
const lsq = p => {
  const y = [p.y1, p.y2, p.y3], n = 3, st = 3, stt = 5, sy = y[0] + y[1] + y[2], sty = y[1] + 2 * y[2];
  const d = (n * sty - st * sy) / (n * stt - st * st), c = (sy - d * st) / n, fit = LT.map(t => c + d * t);
  return { y, c, d, fit, err: sub(y, fit) };
};
L.register('la', 'least-squares', {
  title: 'Best fit as the closest spot on a sheet',
  intro: 'Three measurements y1, y2, y3 are drawn as one lime arrow in 3D. Every straight line y = c + d × t, read at t = 0, 1, 2, gives a point on the orange sheet. The best-fit line is the point of the sheet closest to your measurements.',
  missions: ['q20', 'q21'],
  view: { yaw: -0.3, pitch: 0.4, center: [1.2, 1.2, 1.2], radius: 3.2 },
  controls: [
    { id: 'y1', label: 'Measurement y1 (at t = 0)', type: 'range', min: -1, max: 4, step: 0.1, value: 0.6 },
    { id: 'y2', label: 'Measurement y2 (at t = 1)', type: 'range', min: -1, max: 4, step: 0.1, value: 2.4 },
    { id: 'y3', label: 'Measurement y3 (at t = 2)', type: 'range', min: -1, max: 4, step: 0.1, value: 1.9 }
  ],
  notice: 'The pink arrow is what the best line cannot explain, and it meets the sheet at a right angle. Put your three measurements exactly on one straight line and the lime arrow lands on the sheet and the error vanishes.',
  build(scene, p) {
    const C = scene.colors, s = lsq(p);
    axesOn(scene, [-1.2, 4.2], [-1.2, 4.2], [-1.2, 4.2], ['y1', 'y2', 'y3']);
    sheet(scene, [0, 0, 0], mul([1, 1, 1], 1.4), mul([0, 1, 2], 0.9), 1.4, { color: C.amber, alpha: 0.32, bias: 0.015 });
    scene.arrow([0, 0, 0], s.y, { color: C.lime, label: 'data' });
    scene.arrow([0, 0, 0], s.fit, { color: C.cyan, label: 'best line' });
    scene.arrow(s.fit, s.y, { color: C.pink, label: 'error' });
    if (len(s.err) > 0.15 && len(s.fit) > 0.15) {
      const u = mul(unit(s.fit), -0.2), w = mul(unit(s.err), 0.2), q = add(s.fit, u);
      scene.line(q, add(q, w), { color: C.ivory, width: 1.5, segments: 1 }); scene.line(add(q, w), add(s.fit, w), { color: C.ivory, width: 1.5, segments: 1 });
    }
  },
  readout(p) {
    const s = lsq(p);
    return [['Best line: height at t = 0 (c)', s.c], ['Best line: rise per step (d)', s.d], ['Size of the error arrow', len(s.err)], ['Squared error', dot(s.err, s.err)]];
  }
});

/* (f) Which direction does a matrix only stretch? */
const Q = [[Math.cos(0.52), Math.sin(0.52), 0], [-Math.sin(0.52), Math.cos(0.52), 0], [0, 0, 1]];
const EIG = {
  sym: { name: 'Stretch along tilted axes', ev: [1.8, 1, 0.5], cols: null, dirs: Q },
  shear: { name: 'Shear', cols: [[1.4, 0, 0], [0.9, 1.4, 0], [0, 0, 0.7]], dirs: [[1, 0, 0], [0, 0, 1]] },
  spin: { name: 'Spin and stretch', cols: [[1.2 * Math.cos(0.7), 1.2 * Math.sin(0.7), 0], [-1.2 * Math.sin(0.7), 1.2 * Math.cos(0.7), 0], [0, 0, 0.6]], dirs: [[0, 0, 1]] }
};
/* sym is built as A = Q D Q^T: columns of A are A e_j */
(() => { const D = EIG.sym.ev; EIG.sym.cols = [0, 1, 2].map(j => { const e = [0, 0, 0]; e[j] = 1; const qt = Q.map(q => dot(q, e)); return lin(Q.map((q, i) => mul(q, D[i])), qt); }); })();
const turn = p => {
  const m = EIG[p.m] || EIG.sym, a = p.az * Math.PI / 180, e = p.el * Math.PI / 180, v = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)], av = lin(m.cols, v);
  return { m, v, av, stretch: len(av), ang: Math.acos(Math.max(-1, Math.min(1, dot(v, unit(av))))) * 180 / Math.PI };
};
L.register('la', 'eigen-turn', {
  title: 'Spin a vector and watch the matrix act on it',
  intro: 'The cyan arrow v has length 1; you aim it with the sliders. The amber arrow is what the matrix turns it into. Most directions get both stretched and turned. A few special directions (the dashed lines) are only stretched.',
  missions: ['q23', 'q24'],
  view: { yaw: 0.7, pitch: 0.5, center: [0, 0, 0], radius: 2.1 },
  animate: { control: 'az', seconds: 8 },
  controls: [
    { id: 'm', label: 'Matrix', type: 'select', value: 'sym', options: Object.keys(EIG).map(k => ({ value: k, label: EIG[k].name })) },
    { id: 'az', label: 'Aim v: turn around (degrees)', type: 'range', min: 0, max: 360, step: 5, value: 100 },
    { id: 'el', label: 'Aim v: tilt up (degrees)', type: 'range', min: -90, max: 90, step: 5, value: 25 }
  ],
  notice: p => { const a = clean(turn(p).ang); return a === 0
    ? 'The two arrows lie on one line: v is only stretched, not turned. That is a special direction (an eigenvector) and the stretch factor is its eigenvalue.'
    : a < 3 ? 'The two arrows almost line up: v is very close to a special direction (an eigenvector), and the small angle left in the readout is the turn. The exact direction lies between two steps of the sliders.'
    : 'The amber arrow does not line up with the cyan one, so the matrix turned v as well as stretching it. Sweep the sliders to find the directions where the angle drops to zero.'; },
  build(scene, p) {
    const C = scene.colors, t = turn(p);
    scene.axes({ size: 1.6 });
    for (const d of t.m.dirs) scene.line(mul(unit(d), -2), mul(unit(d), 2), { color: C.muted, dash: [5, 4], segments: 6 });
    scene.arrow([0, 0, 0], t.v, { color: C.cyan, label: 'v' });
    scene.arrow([0, 0, 0], t.av, { color: C.amber, label: 'A v' });
  },
  readout(p) {
    const t = turn(p);
    return [['Length of Av (the stretch, as v has length 1)', t.stretch], ['Angle between v and Av', clean(t.ang), 'degrees'], ['Height of Av', t.av[2]]];
  }
});

/* (g) Column space and null space. */
const NC = {
  rank2: { name: 'Columns 1 and 2 are new, column 3 is a mix', cols: [[0.5, 0, 0.4], [0, 0.5, -0.25], [0.5, 1, -0.1]], rank: 2, nul: [[1, 2, -1]], row: null },
  rank1: { name: 'Every column points the same way', cols: [[0.5, 0.25, -0.35], [-0.75, -0.375, 0.525], [0.3, 0.15, -0.21]], rank: 1, nul: null, row: [1, -1.5, 0.6] }
};
const nc = p => {
  const m = NC[p.m] || NC.rank2, x = [p.x1, p.x2, p.x3], ax = lin(m.cols, x), nx = len(x);
  let nullPart, rowPart;
  if (m.nul) { nullPart = Math.abs(dot(x, unit(m.nul[0]))); rowPart = Math.sqrt(Math.max(0, nx * nx - nullPart * nullPart)); }
  else { rowPart = Math.abs(dot(x, unit(m.row))); nullPart = Math.sqrt(Math.max(0, nx * nx - rowPart * rowPart)); }
  return { m, x, ax, nx, nullPart, rowPart };
};
L.register('la', 'null-column', {
  title: 'What a matrix reaches, and what it wipes out',
  intro: 'The cyan arrow x is an input. The amber arrow is the output the matrix makes from it. All the outputs the matrix can reach fill the orange sheet or line (the column space). The green line or sheet holds the inputs that the matrix turns into zero (the null space).',
  missions: ['q13', 'q14', 'q47'],
  view: { yaw: 2.6, pitch: 0.55, center: [0, 0, 0], radius: 2.8 },
  controls: [
    { id: 'm', label: 'Matrix', type: 'select', value: 'rank2', options: Object.keys(NC).map(k => ({ value: k, label: NC[k].name })) },
    { id: 'x1', label: 'Input x, first part', type: 'range', min: -1.5, max: 1.5, step: 0.1, value: 0.9 },
    { id: 'x2', label: 'Input x, second part', type: 'range', min: -1.5, max: 1.5, step: 0.1, value: -0.6 },
    { id: 'x3', label: 'Input x, third part', type: 'range', min: -1.5, max: 1.5, step: 0.1, value: 1.4 }
  ],
  notice: p => { const s = nc(p), out = clean(len(s.ax)); return s.nx > 1e-9 && out === 0
    ? 'The input lies in the null space, so the matrix sends it to zero: the amber arrow has shrunk to nothing.'
    : s.nx > 1e-9 && out < 0.05 ? 'The input lies almost in the null space, so nearly all of it is wiped out and the output is tiny, but not zero.'
    : 'The amber output never leaves the orange column space, however you move x. Slide x along the green null space and the output does not change, because that part of x is wiped out.'; },
  build(scene, p) {
    const C = scene.colors, s = nc(p), m = s.m;
    scene.axes({ size: 2.4 });
    if (m.rank === 2) sheet(scene, [0, 0, 0], unit(m.cols[0]), unit(m.cols[1]), 2.2, { color: C.amber, alpha: 0.3, bias: 0.015 });
    else scene.line(mul(unit(m.cols[0]), -2.4), mul(unit(m.cols[0]), 2.4), { color: C.amber, width: 3, segments: 6 });
    if (m.nul) scene.line(mul(unit(m.nul[0]), -2.4), mul(unit(m.nul[0]), 2.4), { color: C.sage, width: 3, dash: [6, 4], segments: 6 });
    else { const b = planeBasis(m.row); sheet(scene, [0, 0, 0], b[0], b[1], 1.6, { color: C.sage, alpha: 0.28, bias: 0.015 }); }
    scene.arrow([0, 0, 0], s.x, { color: C.cyan, label: 'input' });
    scene.arrow([0, 0, 0], s.ax, { color: C.amber, label: 'output' });
  },
  readout(p) {
    const s = nc(p);
    return [['Length of the input x', s.nx], ['Length of the output', clean(len(s.ax))], ['Part of x lost in the null space', s.nullPart], ['Part of x that is passed on', s.rowPart]];
  }
});
})();
