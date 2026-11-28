/* Calculus 3 models for the 3D bench (docs/LABS3D.md). Loaded by realm.html after labs3d.js when the calc3 pack has
   labs: ['concept', 'scene3d']. Every model opens on its own surfaces and numbers, never a mission's. */
(function () {
'use strict';
const L = window.Labs3D;
if (!L) return;

/* (a) A surface z = f(x, y), a point on it, its tangent plane and the gradient. */
const SURFACES = {
  bowl: { f: (x, y) => (x * x + y * y) / 4, fx: x => x / 2, fy: (x, y) => y / 2 },
  saddle: { f: (x, y) => (x * x - y * y) / 4, fx: x => x / 2, fy: (x, y) => -y / 2 },
  ripple: { f: (x, y) => Math.sin(x) * Math.cos(y), fx: (x, y) => Math.cos(x) * Math.cos(y), fy: (x, y) => -Math.sin(x) * Math.sin(y) }
};
const at = p => { const s = SURFACES[p.surface] || SURFACES.bowl, x = p.x, y = p.y; return { x, y, z: s.f(x, y), gx: s.fx(x, y), gy: s.fy(x, y), s }; };
L.register('calc3', 'tangent-plane', {
  title: 'A point, its tangent plane and the uphill arrow',
  intro: 'The teal surface is the graph of a function of two inputs: above each floor point (x, y) it sits at height z. Move the point P across the floor and watch the flat orange plane that just touches the surface there.',
  missions: ['q14', 'q16', 'q19', 'q20', 'q21'],
  view: { yaw: 0.65, pitch: 0.45, center: [0, 0, 0], radius: 3.2 },
  controls: [
    { id: 'surface', label: 'Surface', type: 'select', value: 'bowl', options: [
      { value: 'bowl', label: 'Bowl: z = (x² + y²) ÷ 4' }, { value: 'saddle', label: 'Saddle: z = (x² − y²) ÷ 4' }, { value: 'ripple', label: 'Ripple: z = sin x × cos y' }] },
    { id: 'x', label: 'Point P, x on the floor', type: 'range', min: -1.8, max: 1.8, step: 0.1, value: 1 },
    { id: 'y', label: 'Point P, y on the floor', type: 'range', min: -1.8, max: 1.8, step: 0.1, value: -0.5 }
  ],
  notice: p => {
    const a = at(p);
    return Math.hypot(a.gx, a.gy) < 0.02
      ? 'Here the ground is level: the orange plane lies flat and the pink arrow has shrunk to nothing. Tops, bottoms and saddle points all look like this.'
      : 'The orange plane touches the surface at P and tilts exactly as the ground does there. The pink arrow on the floor points the way the ground rises fastest, and the steeper the spot, the longer it is.';
  },
  build(scene, p) {
    const a = at(p), C = scene.colors, g = Math.hypot(a.gx, a.gy);
    scene.axes({ size: 2.6 });
    scene.surface((u, v) => [u, v, a.s.f(u, v)], { u: [-2, 2], v: [-2, 2], nu: 24, nv: 24, color: C.teal, stroke: C.bg, strokeAlpha: 0.45 });
    const plane = (u, v) => [u, v, a.z + a.gx * (u - a.x) + a.gy * (v - a.y)];
    scene.surface(plane, { u: [a.x - 0.9, a.x + 0.9], v: [a.y - 0.9, a.y + 0.9], nu: 6, nv: 6, color: C.amber, alpha: 0.6, bias: 0.015 });
    scene.line([a.x, a.y, a.z], [a.x, a.y, 0], { color: C.muted, dash: [4, 4], segments: 6 });
    scene.point([a.x, a.y, 0], { color: C.muted, size: 3 });
    if (g > 0.02) {
      scene.arrow([a.x, a.y, 0], [a.x + a.gx, a.y + a.gy, 0], { color: C.pink, label: '∇f', segments: 6 });
      const k = 0.8 / g;
      scene.arrow([a.x, a.y, a.z], [a.x + a.gx * k, a.y + a.gy * k, a.z + g * g * k], { color: C.cyan, label: 'uphill', segments: 6 });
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
      ['Uphill direction, measured from the x axis', g < 1e-12 ? 0 : Math.atan2(a.gy, a.gx) * 180 / Math.PI, 'degrees']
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
    scene.axes({ size: 2.6 });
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
})();
