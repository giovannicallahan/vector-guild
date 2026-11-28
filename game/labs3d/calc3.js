/* Calculus 3 models for the 3D bench (docs/LABS3D.md). Loaded by realm.html after labs3d.js when the calc3 pack has
   labs: ['concept', 'scene3d']. Every model opens on its own surfaces and numbers, never a mission's. */
(function () {
'use strict';
const L = window.Labs3D;
if (!L) return;

/* Axes over chosen extents (scene.axes always runs from −size to size). */
const axesOn = (scene, xr, yr, zr) => {
  const C = scene.colors;
  [[xr, [1, 0, 0], C.x, 'x'], [yr, [0, 1, 0], C.y, 'y'], [zr, [0, 0, 1], C.z, 'z']].forEach(([r, e, color, name]) => {
    const P = t => [e[0] * t, e[1] * t, e[2] * t];
    scene.line(P(r[0]), P(r[1]), { color, width: 1.5, segments: 6 });
    scene.label(P(r[1] * 1.06), name, { color, size: 14, dx: 2, dy: 4, priority: 0 });
  });
};

/* (a) A surface z = f(x, y), a point on it, its tangent plane and the gradient. */
const SURFACES = {
  bowl: { f: (x, y) => (x * x + y * y) / 4, fx: x => x / 2, fy: (x, y) => y / 2 },
  saddle: { f: (x, y) => (x * x - y * y) / 4, fx: x => x / 2, fy: (x, y) => -y / 2 },
  ripple: { f: (x, y) => Math.sin(x) * Math.cos(y), fx: (x, y) => Math.cos(x) * Math.cos(y), fy: (x, y) => -Math.sin(x) * Math.sin(y) }
};
const FLAT = 1e-9; // below this steepness the ground is level: no arrows, no uphill direction
const at = p => { const s = SURFACES[p.surface] || SURFACES.bowl, x = p.x, y = p.y; return { x, y, z: s.f(x, y), gx: s.fx(x, y), gy: s.fy(x, y), s }; };
L.register('calc3', 'tangent-plane', {
  title: 'A point, its tangent plane and the uphill arrow',
  intro: 'The teal surface is the graph of a function of two inputs: above each floor point (x, y) it sits at height z. Move the point P across the floor and watch the flat orange plane that just touches the surface there (the tangent plane).',
  missions: ['q14', 'q16', 'q19', 'q20', 'q21'],
  view: { yaw: 0.65, pitch: 0.62, center: [0, 0, 0], radius: 3.2 },
  controls: [
    { id: 'surface', label: 'Surface', type: 'select', value: 'bowl', options: [
      { value: 'bowl', label: 'Bowl: z = (x² + y²) ÷ 4' }, { value: 'saddle', label: 'Saddle: z = (x² − y²) ÷ 4' }, { value: 'ripple', label: 'Ripple: z = sin x × cos y' }] },
    { id: 'x', label: 'Point P, x on the floor', type: 'range', min: -1.6, max: 1.6, step: 0.1, value: -1.1 },
    { id: 'y', label: 'Point P, y on the floor', type: 'range', min: -1.6, max: 1.6, step: 0.1, value: -0.5 }
  ],
  notice: p => {
    const a = at(p);
    return Math.hypot(a.gx, a.gy) < FLAT
      ? 'Here the ground is level: the orange plane lies flat and the pink arrow has shrunk to nothing. Tops, bottoms and saddle points all look like this.'
      : 'The orange plane touches the surface at P and tilts exactly as the ground does there. The cyan arrow climbs the steepest way up from P. Its shadow on the floor (pink, seen through the surface) is the gradient ∇f: the steeper the spot, the longer it is.';
  },
  build(scene, p) {
    const a = at(p), C = scene.colors, g = Math.hypot(a.gx, a.gy);
    scene.axes({ size: 2.6 });
    scene.surface((u, v) => [u, v, a.s.f(u, v)], { u: [-2, 2], v: [-2, 2], nu: 24, nv: 24, color: C.teal, alpha: 0.82, stroke: C.bg, strokeAlpha: 0.45 });
    const plane = (u, v) => [u, v, a.z + a.gx * (u - a.x) + a.gy * (v - a.y)];
    scene.surface(plane, { u: [a.x - 0.75, a.x + 0.75], v: [a.y - 0.75, a.y + 0.75], nu: 6, nv: 6, color: C.amber, alpha: 0.75, bias: 0.06 });
    scene.line([a.x, a.y, a.z], [a.x, a.y, 0], { color: C.muted, dash: [4, 4], segments: 6 });
    scene.point([a.x, a.y, 0], { color: C.muted, size: 3 });
    if (g >= FLAT) {
      scene.arrow([a.x, a.y, 0], [a.x + a.gx, a.y + a.gy, 0], { color: C.pink, segments: 6 });
      const k = 0.8 / g;
      scene.arrow([a.x, a.y, a.z], [a.x + a.gx * k, a.y + a.gy * k, a.z + g * g * k], { color: C.cyan, label: 'uphill', segments: 6, bias: 0.08 });
    }
    scene.point([a.x, a.y, a.z], { color: C.lime, size: 6, label: 'P' });
  },
  readout(p) {
    const a = at(p), g = Math.hypot(a.gx, a.gy);
    return [
      ['Height of the surface at P', a.z],
      ['Slope going in the x direction (∂f/∂x)', a.gx],
      ['Slope going in the y direction (∂f/∂y)', a.gy],
      ['Steepness: length of the arrow |∇f|', g],
      ['Uphill direction, measured from the x axis', g < FLAT ? null : Math.atan2(a.gy, a.gx) * 180 / Math.PI, 'degrees', 'none: the ground is level here']
    ];
  }
});

/* (b) Volume under a surface over the floor square 0 ≤ x ≤ 2, 0 ≤ y ≤ 2, as a grid of columns. */
const ROOFS = {
  roof: { f: (x, y) => 1 + x * x * y / 4, exact: 16 / 3 },
  hill: { f: (x, y) => 3 - (x * x + y * y) / 4, exact: 28 / 3 },
  wave: { f: (x, y) => 1.5 + Math.sin(x) * Math.cos(y), exact: 6 + (1 - Math.cos(2)) * Math.sin(2) }
};
const columns = p => {
  const r = ROOFS[p.surface] || ROOFS.roof, n = Math.max(1, Math.round(p.n)), d = 2 / n, off = p.sample === 'corner' ? 0 : 0.5, cols = [];
  let sum = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const h = r.f((i + off) * d, (j + off) * d); sum += h * d * d; cols.push([i * d, j * d, h]); }
  return { r, n, d, sum, cols };
};
L.register('calc3', 'columns-volume', {
  title: 'Volume under a surface, one column at a time',
  intro: 'The white mesh is a roof over a square floor, 2 units by 2 units. Cut the floor into small squares and stand a column on each one, as tall as the roof above it. The columns together hold nearly the same volume as the space under the roof.',
  missions: ['q24'],
  view: { yaw: 0.65, pitch: 0.42, center: [1, 1, 1.2], radius: 2.9 },
  animate: { control: 'n', seconds: 6 },
  controls: [
    { id: 'surface', label: 'Roof', type: 'select', value: 'roof', options: [
      { value: 'roof', label: 'Sloping roof: z = 1 + x² × y ÷ 4' }, { value: 'hill', label: 'Hill: z = 3 − (x² + y²) ÷ 4' }, { value: 'wave', label: 'Wave: z = 1.5 + sin x × cos y' }] },
    { id: 'n', label: 'Squares along each side', type: 'range', min: 1, max: 12, step: 1, value: 3 },
    { id: 'sample', label: 'Column height taken at', type: 'select', value: 'middle', options: [
      { value: 'middle', label: 'the middle of each square' }, { value: 'corner', label: 'the corner of each square nearest the origin' }] }
  ],
  notice: p => {
    const c = columns(p), gap = Math.abs(c.sum - c.r.exact) / c.r.exact * 100;
    return `Each column holds its floor area times its height. With ${c.n * c.n} column${c.n === 1 ? '' : 's'} the total is ${gap < 0.05 ? 'within 0.05%' : 'off by ' + gap.toFixed(gap < 1 ? 2 : 1) + '%'} of the exact volume. More, thinner columns close the gap: the exact volume they approach is the double integral.`;
  },
  build(scene, p) {
    const c = columns(p), C = scene.colors;
    axesOn(scene, [-0.3, 2.6], [-0.3, 2.6], [-0.3, 3.3]);
    [[[0, 0, 0], [2, 0, 0]], [[2, 0, 0], [2, 2, 0]], [[2, 2, 0], [0, 2, 0]], [[0, 2, 0], [0, 0, 0]]].forEach(([a, b]) => scene.line(a, b, { color: C.muted, width: 1.5 }));
    for (const [x, y, h] of c.cols) scene.box([x, y, 0], [x + c.d, y + c.d, h], { color: C.cyan, stroke: C.bg, strokeAlpha: 0.7 });
    scene.surface((u, v) => [u, v, c.r.f(u, v)], { u: [0, 2], v: [0, 2], nu: 12, nv: 12, wire: true, color: C.ivory, alpha: 0.75 });
  },
  readout(p) {
    const c = columns(p);
    return [
      ['Columns', c.n * c.n],
      ['Floor area of each column', c.d * c.d, 'square units'],
      ['Total volume of the columns', c.sum, 'cubic units'],
      ['Exact volume under the roof', c.r.exact, 'cubic units'],
      ['Columns minus exact', c.sum - c.r.exact, 'cubic units']
    ];
  }
});

/* Small vector helpers for the models below. */
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: a => Math.hypot(a[0], a[1], a[2]),
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
};
const unit3 = a => { const n = V.len(a); return n < 1e-12 ? [0, 0, 0] : V.mul(a, 1 / n); };

/* (c) A line in space meeting a plane with a normal arrow. */
const PL_D = 1.2, LN_P = [-1.6, -1.1, 2.3], LN_U = [1, 0.7, -0.55];
const linePlane = p => {
  const n = [p.nx, p.ny, p.nz], nn = V.len(n), pt = V.add(LN_P, V.mul(LN_U, p.t)), signed = (V.dot(n, pt) - PL_D) / nn;
  return { n, nn, pt, signed, hitT: (PL_D - V.dot(n, LN_P)) / V.dot(n, LN_U) };
};
L.register('calc3', 'line-plane', {
  title: 'A line in space, a plane and its normal arrow',
  intro: 'The orange sheet is a plane, and the pink arrow standing on it at a right angle is its normal. The cyan line is a path through space; the lime dot rides along it as you slide t. The dashed line is the shortest way from the dot to the plane.',
  missions: ['q07', 'q08', 'q09'],
  view: { yaw: -0.35, pitch: 0.55, center: [0, 0, 1], radius: 3.3 },
  animate: { control: 't', seconds: 6 },
  controls: [
    { id: 't', label: 'How far along the line (t)', type: 'range', min: 0, max: 3.6, step: 0.1, value: 0.6 },
    { id: 'nx', label: 'Plane normal, x part', type: 'range', min: -1.5, max: 1.5, step: 0.1, value: 0.6 },
    { id: 'ny', label: 'Plane normal, y part', type: 'range', min: -1.5, max: 1.5, step: 0.1, value: 0.4 },
    { id: 'nz', label: 'Plane normal, z part', type: 'range', min: 0.5, max: 2, step: 0.1, value: 1.3 }
  ],
  notice: p => {
    const s = linePlane(p);
    if (Math.abs(s.signed) < 1e-9) return 'The dot is on the plane: the line pierces the sheet at this value of t. The plane’s equation holds for the dot’s coordinates.';
    return (Math.abs(s.signed) < 0.1 ? 'The dot is close to the plane but not on it: the line pierces the sheet between two steps of the t slider, where the distance would read 0. ' : '')
      + 'The normal arrow is always at a right angle to the sheet, so it fixes the tilt: change its parts and the sheet tilts. The dashed line is measured along the normal, and its length is the distance from the dot to the plane.';
  },
  build(scene, p) {
    const C = scene.colors, s = linePlane(p), nu = unit3(s.n), c = V.mul(nu, PL_D / s.nn);
    const h = Math.abs(nu[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a = unit3(V.cross(nu, h)), b = V.cross(nu, a);
    scene.axes({ size: 2.4 });
    scene.surface((u, v) => V.add(c, V.add(V.mul(a, u), V.mul(b, v))), { u: [-1.8, 1.8], v: [-1.8, 1.8], nu: 6, nv: 6, color: C.amber, alpha: 0.4, bias: 0.015 });
    scene.line(V.add(LN_P, V.mul(LN_U, -0.3)), V.add(LN_P, V.mul(LN_U, 4.6)), { color: C.cyan, width: 2.5, segments: 8 });
    scene.arrow(c, V.add(c, nu), { color: C.pink, label: 'normal' });
    const foot = V.sub(s.pt, V.mul(nu, s.signed));
    scene.line(s.pt, foot, { color: C.muted, dash: [4, 4], segments: 4 });
    scene.point(foot, { color: C.muted, size: 3 });
    scene.point(s.pt, { color: C.lime, size: 6, label: 'P' });
  },
  readout(p) {
    const s = linePlane(p);
    return [['Distance from the dot to the plane', Math.abs(s.signed)], ['Which side of the plane (negative: below)', s.signed], ['Length of the normal arrow', s.nn], ['Height of the dot above the floor', s.pt[2]]];
  }
});

/* (d) Level curves: slice a surface with a flat sheet at height h. */
const HILLS = {
  hill: { f: (x, y) => 2.4 * Math.exp(-(x * x + y * y) / 2.2), name: 'Hill: z = 2.4 × e^(−(x² + y²) ÷ 2.2)' },
  trough: { f: (x, y) => (x * x + 2 * y * y) / 5 - 0.4, name: 'Trough: z = (x² + 2y²) ÷ 5 − 0.4' },
  pass: { f: (x, y) => (x * x - y * y) / 2 + 0.3 * x, name: 'Mountain pass: z = (x² − y²) ÷ 2 + 0.3x' }
};
const contour = (f, h, n) => {
  const segs = [], step = 4 / n, g = (i, j) => f(-2 + i * step, -2 + j * step) - h, pt = (i0, j0, i1, j1) => {
    const a = g(i0, j0), b = g(i1, j1), t = a / (a - b);
    return [-2 + (i0 + (i1 - i0) * t) * step, -2 + (j0 + (j1 - j0) * t) * step];
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)], e = [[i, j, i + 1, j], [i + 1, j, i + 1, j + 1], [i, j + 1, i + 1, j + 1], [i, j, i, j + 1]], hit = [];
    [[0, 1], [1, 2], [3, 2], [0, 3]].forEach(([a, b], k) => { if ((v[a] > 0) !== (v[b] > 0)) hit.push(pt.apply(null, e[k])); });
    if (hit.length === 2) segs.push([hit[0], hit[1]]);
    else if (hit.length === 4) { segs.push([hit[0], hit[1]]); segs.push([hit[2], hit[3]]); }
  }
  return segs;
};
/* Grid points where the surface is exactly at height h and every neighbour is on one side: the sheet only touches the
   surface there (a summit, a pit, or a corner of the drawn square), which the sign-crossing contour cannot see. */
const touches = (f, h, n) => {
  const step = 4 / n, out = [], g = (i, j) => f(-2 + i * step, -2 + j * step) - h;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
    if (Math.abs(g(i, j)) > 1e-9) continue;
    const nb = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a <= n && b <= n).map(([a, b]) => g(a, b));
    if (nb.every(v => v < -1e-9) || nb.every(v => v > 1e-9)) out.push([-2 + i * step, -2 + j * step]);
  }
  return out;
};
const slice = p => {
  const m = HILLS[p.shape] || HILLS.hill, segs = contour(m.f, p.h, 40).filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9), pts = touches(m.f, p.h, 40);
  let length = 0, above = 0;
  for (const [a, b] of segs) length += Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) if (m.f(-2 + (i + 0.5) * 0.1, -2 + (j + 0.5) * 0.1) > p.h) above += 0.01;
  return { m, segs, pts, length, above };
};
L.register('calc3', 'level-slice', {
  title: 'Slicing a surface into level curves',
  intro: 'The teal surface is a height map over the floor. The flat orange sheet cuts it at height h. Where the sheet meets the surface you get the lime curve, and the same curve drawn on the floor (pink, seen through the surface) is a contour line, the kind a hiking map shows.',
  missions: ['q12'],
  view: { yaw: 0.7, pitch: 0.6, center: [0, 0, 0.8], radius: 3.4 },
  animate: { control: 'h', seconds: 7 },
  controls: [
    { id: 'shape', label: 'Surface', type: 'select', value: 'hill', options: Object.keys(HILLS).map(k => ({ value: k, label: HILLS[k].name })) },
    { id: 'h', label: 'Height of the slicing sheet (h)', type: 'range', min: -0.8, max: 2.4, step: 0.1, value: 0.7 }
  ],
  notice: p => { const s = slice(p); return s.segs.length === 0 && s.pts.length
    ? `The sheet only just touches the surface, at ${s.pts.length === 1 ? 'a single point (the lime dot)' : s.pts.length + ' separate points (the lime dots)'}: at this exact height the level curve has shrunk to ${s.pts.length === 1 ? 'a point' : 'points'}. A little higher or lower and it is either a small loop or nothing.`
    : s.segs.length === 0
    ? 'The sheet does not touch the surface at this height, so this level has no curve at all.'
    : 'Every point on the lime curve is at exactly the same height h. Where the curves for neighbouring heights run close together, the ground is steep; where they are far apart, it is gentle.'; },
  build(scene, p) {
    const C = scene.colors, s = slice(p), h = p.h;
    scene.axes({ size: 2.6 });
    scene.surface((u, v) => [u, v, s.m.f(u, v)], { u: [-2, 2], v: [-2, 2], nu: 20, nv: 20, color: C.teal, alpha: 0.72, stroke: C.bg, strokeAlpha: 0.45 });
    scene.polygon([[-1.85, -1.85, h], [1.85, -1.85, h], [1.85, 1.85, h], [-1.85, 1.85, h]], { color: C.amber, alpha: 0.2, shade: false, stroke: C.amber, strokeAlpha: 0.6 });
    for (const [a, b] of s.segs) {
      scene.line([a[0], a[1], h], [b[0], b[1], h], { color: C.lime, width: 3, segments: 1 });
      scene.line([a[0], a[1], 0], [b[0], b[1], 0], { color: C.pink, width: 2, segments: 1 });
    }
    for (const [x, y] of s.pts) { scene.point([x, y, h], { color: C.lime, size: 6 }); scene.point([x, y, 0], { color: C.pink, size: 4 }); }
  },
  readout(p) {
    const s = slice(p);
    return [['Height of the slicing sheet (h)', p.h], ['Length of the level curve', s.length, 'units'], ['Floor area where the surface is above h', s.above, 'square units'], ['Highest point of the surface here', Math.max(...(() => { const o = []; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) o.push(s.m.f(-2 + i * 0.1, -2 + j * 0.1)); return o; })())]];
  }
});

/* (e) A space curve (a helix) with its velocity and acceleration arrows. */
const helix = p => {
  const R = p.R, c = p.climb, t = p.t, w = Math.sqrt(R * R + c * c);
  return { pos: [R * Math.cos(t), R * Math.sin(t), c * t], vel: [-R * Math.sin(t), R * Math.cos(t), c], acc: [-R * Math.cos(t), -R * Math.sin(t), 0], speed: w, arc: w * t };
};
L.register('calc3', 'helix-path', {
  title: 'A moving point on a spiral: velocity and acceleration',
  intro: 'The white spiral is the path of a point that circles while it climbs. The lime dot is where it is at time t. The cyan arrow is its velocity, always along the path; the pink arrow is its acceleration, the change in velocity. A picture of the formula, not a simulation.',
  missions: ['q10'],
  view: { yaw: 0.7, pitch: 0.4, center: [0, 0, 1.3], radius: 3.2 },
  animate: { control: 't', seconds: 8 },
  controls: [
    { id: 't', label: 'Time (t)', type: 'range', min: 0, max: 12, step: 0.2, value: 2.2 },
    { id: 'R', label: 'Radius of the spiral', type: 'range', min: 0.5, max: 1.8, step: 0.1, value: 1.3 },
    { id: 'climb', label: 'Climb per unit of time', type: 'range', min: 0.05, max: 0.2, step: 0.05, value: 0.15 }
  ],
  notice: 'The velocity arrow is the tangent: it touches the spiral and points the way the dot is going. Its length, the speed, never changes here, yet the acceleration is not zero, because the direction of travel keeps turning toward the middle.',
  build(scene, p) {
    const C = scene.colors, h = helix(p), n = 72, pts = [];
    for (let i = 0; i <= n; i++) pts.push(helix({ R: p.R, climb: p.climb, t: 12 * i / n }).pos);
    axesOn(scene, [-2, 2], [-2, 2], [-0.3, 2.6]);
    for (let i = 0; i < n; i++) scene.line(pts[i], pts[i + 1], { color: C.ivory, alpha: 0.7, width: 2, segments: 1 });
    scene.arrow(h.pos, V.add(h.pos, V.mul(h.vel, 0.9)), { color: C.cyan, label: 'velocity', segments: 4 });
    scene.arrow(h.pos, V.add(h.pos, V.mul(h.acc, 0.9)), { color: C.pink, label: 'acceleration', segments: 4 });
    scene.point(h.pos, { color: C.lime, size: 6 });
  },
  readout(p) {
    const h = helix(p);
    return [['Speed |v|', h.speed], ['Length of the acceleration |a|', V.len(h.acc)], ['Distance travelled along the path so far', h.arc], ['Height of the dot', h.pos[2]]];
  }
});

/* (f) One point in rectangular, cylindrical and spherical coordinates. */
const polar = p => {
  const rho = p.rho, th = p.theta * Math.PI / 180, ph = p.phi * Math.PI / 180, r = rho * Math.sin(ph);
  return { rho, th, ph, r, pos: [r * Math.cos(th), r * Math.sin(th), rho * Math.cos(ph)] };
};
const arc = (scene, rad, from, to, at, style) => {
  const n = 18; let prev = null;
  for (let i = 0; i <= n; i++) { const q = at(rad, from + (to - from) * i / n); if (prev) scene.line(prev, q, Object.assign({ segments: 1 }, style)); prev = q; }
};
L.register('calc3', 'sphere-coords', {
  title: 'One point, three ways to name it',
  intro: 'The lime dot can be named by walking along x, y and z, or by three round-coordinates: the distance ρ from the origin, the turn θ around the upright z axis, and the tilt φ down from the z axis. The cyan arc shows θ, the pink arc shows φ.',
  missions: ['q28'],
  view: { yaw: -0.45, pitch: 0.35, center: [0, 0, 0.9], radius: 2.7 },
  animate: { control: 'theta', seconds: 7 },
  controls: [
    { id: 'rho', label: 'Distance from the origin (ρ)', type: 'range', min: 0.5, max: 2.4, step: 0.1, value: 2.1 },
    { id: 'theta', label: 'Turn around the z axis (θ, degrees)', type: 'range', min: 0, max: 360, step: 5, value: 55 },
    { id: 'phi', label: 'Tilt down from the z axis (φ, degrees)', type: 'range', min: 5, max: 175, step: 5, value: 50 }
  ],
  notice: 'The point sits at the end of a straight arm of length ρ. Lift the tilt φ and it falls toward the floor; turn θ and it circles the z axis without changing height. The floor shadow is at distance ρ × sin φ from the axis, the radius used by cylindrical coordinates.',
  build(scene, p) {
    const C = scene.colors, s = polar(p), foot = [s.pos[0], s.pos[1], 0];
    scene.axes({ size: 2.6 });
    scene.line([0, 0, 0], foot, { color: C.muted, width: 2, segments: 4 });
    scene.line(foot, s.pos, { color: C.muted, dash: [4, 4], segments: 4 });
    scene.arrow([0, 0, 0], s.pos, { color: C.lime, label: 'ρ' });
    arc(scene, 0.9, 0, s.th, (r, a) => [r * Math.cos(a), r * Math.sin(a), 0], { color: C.cyan, width: 3 });
    const az = [Math.cos(s.th), Math.sin(s.th)];
    arc(scene, 0.9, 0, s.ph, (r, a) => [r * Math.sin(a) * az[0], r * Math.sin(a) * az[1], r * Math.cos(a)], { color: C.pink, width: 3 });
    scene.label([1.05 * Math.cos(s.th / 2), 1.05 * Math.sin(s.th / 2), 0], 'θ', { color: C.cyan, size: 14 });
    scene.label([1.1 * Math.sin(s.ph / 2) * az[0], 1.1 * Math.sin(s.ph / 2) * az[1], 1.1 * Math.cos(s.ph / 2)], 'φ', { color: C.pink, size: 14 });
    scene.point(foot, { color: C.muted, size: 3 });
    scene.point(s.pos, { color: C.lime, size: 6 });
  },
  readout(p) {
    const s = polar(p);
    return [['x', s.pos[0]], ['y', s.pos[1]], ['z (height)', s.pos[2]], ['Distance from the z axis (cylindrical r)', s.r]];
  }
});
})();
