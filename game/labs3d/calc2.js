/* Calculus 2 models for the 3D bench (docs/LABS3D.md). Loaded by realm.html after labs3d.js when the calc2 pack has
   labs: ['concept', 'scene3d']. Every model opens on its own curves and numbers, never a mission's.
   Framing: the view fits the first drawing, so each model draws a few faint guides as big as its sliders can reach. */
(function () {
'use strict';
const L = window.Labs3D;
if (!L) return;
const PI = Math.PI, TAU = 2 * PI;

/* Area under f from a to b (Simpson's rule, fine enough to be exact to every digit shown). The "exact" rows use the
   same functions as the drawings. */
const integral = (f, a, b) => { const n = 400, h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const count = v => Math.max(1, Math.round(v));
/* Which of n equal pieces of [a, b] holds x. */
const pieceAt = (x, a, b, n) => Math.min(n - 1, Math.max(0, Math.floor((x - a) / (b - a) * n + 1e-9)));
const names = o => Object.keys(o).map(k => ({ value: k, label: o[k].name }));
const pct = (sum, exact) => { const g = Math.abs(sum - exact) / exact * 100; return g < 0.05 ? 'within 0.05% of' : g.toFixed(g < 1 ? 2 : 1) + '% away from'; };

const axis = (scene, a, b, color, name) => { scene.line(a, b, { color, width: 1.5, segments: 8 }); if (name) scene.label(b, name, { color, size: 14, dx: 6, dy: 0, priority: 0 }); };
/* A smooth curve through at(t), t from 0 to 1. */
const trace = (scene, at, n, style) => { for (let i = 0; i < n; i++) scene.line(at(i / n), at((i + 1) / n), Object.assign({ segments: 1 }, style)); };
/* Skin between two outlines with the same number of points, and a solid between them. */
const skin = (scene, A, B, style, open) => { for (let i = 0; i < A.length - (open ? 1 : 0); i++) { const j = (i + 1) % A.length; scene.polygon([A[i], A[j], B[j], B[i]], style); } };
const prism = (scene, A, B, style) => { scene.polygon(A, style); scene.polygon(B, style); skin(scene, A, B, style); };

/* Turned solids. ACROSS: the spin axis lies along x, angle 0 is straight up, 90 degrees is away from the viewer.
   UPRIGHT: the spin axis is vertical, angle 0 points right, 90 degrees is away from the viewer. */
const ACROSS = (h, r, a) => [h, r * Math.sin(a), r * Math.cos(a)];
const UPRIGHT = (h, r, a) => [r * Math.cos(a), r * Math.sin(a), h];
/* A ring between radii r0 and r1 and between h0 and h1, turned through the angle `turn` in m steps. */
const ring = (scene, P, h0, h1, r0, r1, turn, m, style, inside) => {
  const hole = r0 > 1e-9;
  for (let i = 0; i < m; i++) {
    const a = turn * i / m, b = turn * (i + 1) / m;
    scene.polygon([P(h0, r1, a), P(h1, r1, a), P(h1, r1, b), P(h0, r1, b)], style);
    if (hole) scene.polygon([P(h0, r0, a), P(h1, r0, a), P(h1, r0, b), P(h0, r0, b)], inside || style);
    for (const h of [h0, h1]) scene.polygon(hole ? [P(h, r0, a), P(h, r1, a), P(h, r1, b), P(h, r0, b)] : [P(h, 0, 0), P(h, r1, a), P(h, r1, b)], style);
  }
  if (turn < TAU - 1e-9) for (const a of [0, turn]) scene.polygon([P(h0, r0, a), P(h1, r0, a), P(h1, r1, a), P(h0, r1, a)], style);
};

/* (a) Volume by slicing: slabs of a known shape standing on a flat floor plan. */
const PLANS = {
  wedge: { f: x => 2 - x / 2, name: 'Wedge: y = 2 − x ÷ 2' },
  bulge: { f: x => 0.6 + 0.6 * x * (3 - x), name: 'Bulge: y = 0.6 + 0.6 × x × (3 − x)' },
  wavy: { f: x => 1.4 + 0.6 * Math.sin(2 * x), name: 'Wavy edge: y = 1.4 + 0.6 × sin(2x)' }
};
const FACES = {
  square: { name: 'Square', area: s => s * s, outline: s => [[0, 0], [s, 0], [s, s], [0, s]] },
  half: { name: 'Half circle', area: s => PI * s * s / 8, outline: s => Array.from({ length: 13 }, (_, i) => [s / 2 + s / 2 * Math.cos(PI * i / 12), s / 2 * Math.sin(PI * i / 12)]) },
  triangle: { name: 'Triangle with equal sides', area: s => Math.sqrt(3) / 4 * s * s, outline: s => [[0, 0], [s, 0], [s / 2, s * Math.sqrt(3) / 2]] }
};
const PULL = 2.3; // how far in front of the solid its floor plan is drawn
const slabs = p => {
  const g = PLANS[p.plan] || PLANS.wedge, face = FACES[p.face] || FACES.square, n = count(p.n), d = 3 / n, k = pieceAt(p.x, 0, 3, n);
  const all = Array.from({ length: n }, (_, i) => ({ x: i * d, s: g.f((i + 0.5) * d) }));
  return { g, face, n, d, k, all, side: all[k].s, area: face.area(all[k].s), sum: all.reduce((t, q) => t + face.area(q.s) * d, 0), exact: integral(x => face.area(g.f(x)), 0, 3) };
};
L.register('calc2', 'stacked-slices', {
  title: 'A solid built from slices',
  intro: 'The white outline in front is the floor plan of a solid, with one upright slice (lime) standing on it. Behind it is the whole solid: slices side by side along the same plan, each as wide as the plan is there.',
  missions: ['q09'],
  view: { yaw: -0.72, pitch: 0.42, center: [1.5, -0.2, 0.7], radius: 2.9 },
  animate: { control: 'n', seconds: 6 },
  controls: [
    { id: 'plan', label: 'Floor plan', type: 'select', value: 'wedge', options: names(PLANS) },
    { id: 'face', label: 'Shape of every slice', type: 'select', value: 'square', options: names(FACES) },
    { id: 'n', label: 'Number of slices', type: 'range', min: 2, max: 20, step: 1, value: 6 },
    { id: 'x', label: 'Show the slice at x', type: 'range', min: 0, max: 3, step: 0.1, value: 1.3 }
  ],
  notice: p => { const s = slabs(p); return `Every slice is easy: the area of its face times its thickness. Adding all ${s.n} gives a total ${pct(s.sum, s.exact)} the exact volume. Thinner slices follow the plan more closely, and the total they settle on is the integral of the face area.`; },
  build(scene, p) {
    const C = scene.colors, s = slabs(p), plan = { color: C.ivory, width: 2.5 }, F = -PULL;
    axis(scene, [0, 0, 0], [3.5, 0, 0], C.x, 'x'); axis(scene, [0, 0, 0], [0, 2.7, 0], C.y, 'y');
    for (const x of [0, 3]) scene.line([x, F + s.g.f(x), 0], [x, 0, 0], { color: C.grid, segments: 4 });
    scene.line([3, 1.75, 0], [3, 1.75, 1.75], { alpha: 0, segments: 1 }); // unseen: keeps room for the widest slices
    s.all.forEach((q, i) => {
      const at = (x, y0) => s.face.outline(q.s).map(([y, z]) => [x, y + y0, z]), st = { color: i === s.k ? C.lime : C.teal, stroke: C.bg, strokeAlpha: 0.7 };
      prism(scene, at(q.x, 0), at(q.x + s.d, 0), st);
      if (i === s.k) prism(scene, at(q.x, F), at(q.x + s.d, F), st);
    });
    trace(scene, t => [3 * t, F + s.g.f(3 * t), 0], 30, plan);
    for (const x of [0, 3]) scene.line([x, F, 0], [x, F + s.g.f(x), 0], plan);
    scene.line([0, F, 0], [3, F, 0], plan);
  },
  readout(p) {
    const s = slabs(p);
    return [['Width of the lime slice', s.side, 'units'], ['Area of its face', s.area, 'square units'], ['Thickness of each slice', s.d, 'units'], ['All slices together', s.sum, 'cubic units'], ['Exact volume', s.exact, 'cubic units']];
  }
});

/* (b) Discs and washers about a level axis. */
const PROFILES = {
  bell: { f: x => 1 + x * x / 9, name: 'Bell: y = 1 + x² ÷ 9' },
  cone: { f: x => 1.9 - 0.3 * x, name: 'Cone: y = 1.9 − 0.3x' },
  barrel: { f: x => 1.8 - (x - 1.5) * (x - 1.5) / 3, name: 'Barrel: y = 1.8 − (x − 1.5)² ÷ 3' }
};
const washers = p => {
  const g = PROFILES[p.curve] || PROFILES.bell, n = count(p.n), d = 3 / n, r = p.hole, k = pieceAt(p.x, 0, 3, n), area = R => PI * (R * R - r * r);
  const all = Array.from({ length: n }, (_, i) => ({ x: i * d, R: g.f((i + 0.5) * d) }));
  return { g, n, d, r, k, all, R: all[k].R, area: area(all[k].R), sum: all.reduce((t, q) => t + area(q.R) * d, 0), exact: integral(x => area(g.f(x)), 0, 3) };
};
L.register('calc2', 'discs-washers', {
  title: 'Discs and washers on a spinning rod',
  intro: 'Spin the space under the white curve around the red x line and it sweeps out a round solid. Here that solid is a row of flat round slices. Give it a hole and each slice becomes a ring, called a washer. A quarter is cut away so you can look inside.',
  missions: ['q10'],
  view: { yaw: -0.95, pitch: 0.42, center: [1.5, 0, 0], radius: 2.8 },
  animate: { control: 'n', seconds: 6 },
  controls: [
    { id: 'curve', label: 'Outer curve', type: 'select', value: 'bell', options: names(PROFILES) },
    { id: 'hole', label: 'Radius of the hole (0: no hole)', type: 'range', min: 0, max: 0.9, step: 0.1, value: 0.5 },
    { id: 'n', label: 'Number of slices', type: 'range', min: 1, max: 12, step: 1, value: 5 },
    { id: 'x', label: 'Colour the slice at x', type: 'range', min: 0, max: 3, step: 0.1, value: 2 },
    { id: 'cut', label: 'Show', type: 'select', value: 'open', options: [{ value: 'open', label: 'with a quarter cut away' }, { value: 'whole', label: 'the whole solid' }] }
  ],
  notice: p => {
    const s = washers(p);
    return (s.r > 0
      ? 'The face of the lime slice is a ring: the big circle’s area take away the hole’s area. Square each radius first and then subtract. Squaring the width of the ring gives a wrong, smaller answer.'
      : 'There is no hole, so the lime slice is a full disc and its face is a plain circle: π times the radius squared. Open the hole to turn every disc into a ring.')
      + ` The slices add up to a total ${pct(s.sum, s.exact)} the exact volume of the whole solid.`;
  },
  build(scene, p) {
    const C = scene.colors, s = washers(p), open = p.cut !== 'whole', m = open ? 15 : 20, turn = open ? 1.5 * PI : TAU;
    axis(scene, [-0.5, 0, 0], [3.7, 0, 0], C.x, 'x');
    for (const x of [0, 3]) trace(scene, t => ACROSS(x, 2, TAU * t), 32, { color: C.grid, bias: -3 });
    s.all.forEach((q, i) => ring(scene, ACROSS, q.x, q.x + s.d, s.r, q.R, turn, m, { color: i === s.k ? C.lime : C.teal, stroke: C.bg, strokeAlpha: 0.35 }, { color: i === s.k ? C.lime : C.amber, stroke: C.bg, strokeAlpha: 0.35 }));
    trace(scene, t => ACROSS(3 * t, s.g.f(3 * t), 0), 24, { color: C.ivory, width: 2.5, bias: 0.15 });
  },
  readout(p) {
    const s = washers(p);
    return [['Outer radius of the lime slice', s.R, 'units'], ['Radius of the hole', s.r, 'units'], ['Area of its face', s.area, 'square units'], ['Thickness of each slice', s.d, 'units'], ['All slices together, whole solid', s.sum, 'cubic units'], ['Exact volume, whole solid', s.exact, 'cubic units']];
  }
});

/* (c) A flat plate between two curves swung around a level line. Where the curves cross, they swap places: the one
   further from the line is always the outside. */
const PLATES = {
  leaf: { f: x => 0.4 + x / 2, g: x => 0.4 + x * x / 6, name: 'Leaf: between y = 0.4 + x ÷ 2 and y = 0.4 + x² ÷ 6' },
  band: { f: x => 1.4 + 0.4 * Math.sin(2 * x), g: () => 0.6, name: 'Band: between y = 1.4 + 0.4 × sin(2x) and y = 0.6' },
  swap: { f: x => 0.5 + 0.5 * x, g: () => 1.25, name: 'Bow tie: y = 0.5 + 0.5x crosses y = 1.25' }
};
const swept = p => {
  const g = PLATES[p.plate] || PLATES.leaf, out = x => Math.max(g.f(x), g.g(x)), inn = x => Math.min(g.f(x), g.g(x));
  const cut = (F) => integral(F, 0, 1.5) + integral(F, 1.5, 3); // the bow tie crosses at 1.5: each half is smooth
  const area = cut(x => out(x) - inn(x)), full = cut(x => PI * (out(x) * out(x) - inn(x) * inn(x)));
  return { out, inn, area, full, now: full * p.turn / 360, a: p.turn * PI / 180 };
};
L.register('calc2', 'spin-a-plate', {
  title: 'A flat plate swung into a solid',
  intro: 'The lime plate is a flat shape between two curves. Swing it around the red x line, like a flag turning around its pole, and it sweeps out a solid. The teal skin is made by the edge further from the line, the orange skin by the nearer edge.',
  missions: ['q11'],
  view: { yaw: -0.95, pitch: 0.42, center: [1.5, 0, 0], radius: 2.8 },
  animate: { control: 'turn', seconds: 7 },
  controls: [
    { id: 'plate', label: 'Plate', type: 'select', value: 'leaf', options: names(PLATES) },
    { id: 'turn', label: 'How far it has swung (degrees)', type: 'range', min: 0, max: 360, step: 10, value: 230 }
  ],
  notice: p => (p.turn === 0 ? 'The plate has not moved yet, so it has an area but has swept out no volume. '
    : p.turn === 360 ? 'A full turn: the plate is back where it started and the solid is complete. '
    : 'Each extra degree adds the same amount of volume, and a full turn makes the whole solid. ')
    + (p.plate === 'swap' ? 'The two edges cross half way, so they swap jobs there: the outside skin always comes from whichever edge is further from the line. Work out the two halves one at a time.'
      : 'The space inside the orange skin stays empty, because the plate never touches it. That is why the volume is the outer solid take away the inner one.'),
  build(scene, p) {
    const C = scene.colors, s = swept(p), m = Math.max(1, Math.ceil(p.turn / 18)), line = { stroke: C.bg, strokeAlpha: 0.35 };
    axis(scene, [-0.5, 0, 0], [3.7, 0, 0], C.x, 'x');
    for (const x of [0, 3]) trace(scene, t => ACROSS(x, 2, TAU * t), 32, { color: C.grid, bias: -3 });
    if (p.turn > 0) {
      const span = { u: [0, 3], v: [0, s.a], nu: 12, nv: m };
      scene.surface((x, a) => ACROSS(x, s.out(x), a), Object.assign({ color: C.teal }, line, span));
      scene.surface((x, a) => ACROSS(x, s.inn(x), a), Object.assign({ color: C.amber }, line, span));
      for (const x of [0, 3]) if (s.out(x) - s.inn(x) > 1e-9) scene.surface((r, a) => ACROSS(x, r, a), Object.assign({ color: C.teal }, line, { u: [s.inn(x), s.out(x)], v: [0, s.a], nu: 1, nv: m }));
    }
    for (const a of p.turn > 0 && p.turn < 360 ? [0, s.a] : [0]) {
      scene.surface((x, k) => ACROSS(x, s.inn(x) + (s.out(x) - s.inn(x)) * k, a), { u: [0, 3], v: [0, 1], nu: 12, nv: 2, color: C.lime, alpha: 0.95, bias: 0.01 });
      for (const f of [s.out, s.inn]) trace(scene, t => ACROSS(3 * t, f(3 * t), a), 24, { color: C.ivory, width: 2, bias: 0.04 });
    }
  },
  readout(p) {
    const s = swept(p);
    return [['Area of the flat plate', s.area, 'square units'], ['Part of a full turn', p.turn / 3.6, '%'], ['Volume swept so far', s.now, 'cubic units'], ['Volume after a full turn', s.full, 'cubic units']];
  }
});

/* (d) Cylindrical shells about an upright axis. The region runs from c to c + 2 away from the axis. */
const ROOFS = {
  slope: { f: x => 1.6 - 0.5 * x, name: 'Slope: y = 1.6 − 0.5x' },
  ridge: { f: x => 0.5 + 0.9 * x * (2 - x), name: 'Ridge: y = 0.5 + 0.9 × x × (2 − x)' },
  rise: { f: x => 0.3 + 0.2 * x * x, name: 'Rise: y = 0.3 + 0.2x²' }
};
const LIFT = 1; // how far the lime shell is raised
const shells = p => {
  const g = ROOFS[p.curve] || ROOFS.slope, n = count(p.n), d = 2 / n, c = p.c, k = pieceAt(p.x, 0, 2, n);
  const all = Array.from({ length: n }, (_, i) => { const x = (i + 0.5) * d, r = c + x, h = g.f(x); return { r0: c + i * d, r1: c + (i + 1) * d, r, h, vol: TAU * r * h * d }; });
  return { g, n, d, c, k, all, one: all[k], sum: all.reduce((t, q) => t + q.vol, 0), exact: integral(x => TAU * (c + x) * g.f(x), 0, 2) };
};
L.register('calc2', 'nested-shells', {
  title: 'Shells nested like tins',
  intro: 'The space under the white curve is spun around the upright blue axis. The solid is made of thin round walls, one inside the next, like tins without lids. The lime wall is lifted out so you can see it. A quarter is cut away.',
  missions: ['q12'],
  view: { yaw: -0.95, pitch: 0.5, center: [0, 0, 0.9], radius: 3.4 },
  animate: { control: 'n', seconds: 6 },
  controls: [
    { id: 'curve', label: 'Curve', type: 'select', value: 'slope', options: names(ROOFS) },
    { id: 'n', label: 'Number of shells', type: 'range', min: 2, max: 12, step: 1, value: 5 },
    { id: 'x', label: 'Lift out the shell at x', type: 'range', min: 0, max: 2, step: 0.1, value: 1.1 },
    { id: 'c', label: 'Move the axis away to the left by', type: 'range', min: 0, max: 0.8, step: 0.1, value: 0.3 }
  ],
  notice: p => {
    const s = shells(p);
    return `Cut a thin shell and flatten it: it becomes a sheet as long as the circle around it (2π times its radius), as tall as the curve and as thick as the slice. ${s.c > 0 ? 'The axis is away from the edge of the shape, so every radius is that much longer and the middle is left empty.' : 'The axis runs along the edge of the shape, so the radius of a shell is just its x.'} The shells add up to a total ${pct(s.sum, s.exact)} the exact volume of the whole solid.`;
  },
  build(scene, p) {
    const C = scene.colors, s = shells(p);
    trace(scene, t => UPRIGHT(0, 2.8, TAU * t), 40, { color: C.grid });
    trace(scene, t => UPRIGHT(2.2, 2.8, TAU * t), 12, { alpha: 0 }); // unseen: keeps room for the tallest lifted shell
    axis(scene, [0, 0, -0.2], [0, 0, 2.8], C.z, 'spin axis');
    scene.line([s.c, 0, 0], [3.3, 0, 0], { color: C.x, segments: 8 }); scene.label([3.3, 0, 0], 'x', { color: C.x, size: 14, priority: 0 });
    if (s.c > 0) { scene.line([0, 0, 0], [s.c, 0, 0], { color: C.muted, dash: [4, 4], segments: 1 }); scene.label([s.c, 0, 0], 'x = 0', { color: C.x, size: 12, dx: -14, dy: 14 }); }
    s.all.forEach((q, i) => {
      const up = i === s.k ? LIFT : 0, st = { color: i === s.k ? C.lime : i % 2 ? C.teal : C.blue, stroke: C.bg, strokeAlpha: 0.35 };
      ring(scene, UPRIGHT, up, q.h + up, q.r0, q.r1, 1.5 * PI, 18, st);
    });
    trace(scene, t => UPRIGHT(s.g.f(2 * t), s.c + 2 * t, 0), 24, { color: C.ivory, width: 2.5, bias: 0.04 });
  },
  readout(p) {
    const s = shells(p), q = s.one;
    return [['Radius of the lime shell (axis to mid-wall)', q.r, 'units'], ['Distance once around it', TAU * q.r, 'units'], ['Its height', q.h, 'units'], ['Its thickness', s.d, 'units'], ['Volume of the lime shell', q.vol, 'cubic units'], ['All shells together, whole solid', s.sum, 'cubic units'], ['Exact volume, whole solid', s.exact, 'cubic units']];
  }
});

/* (e) Arc length: a bent ramp made of straight planks, and the same planks laid flat on the floor. */
const RAMPS = {
  climb: { f: x => x * x / 9, df: x => 2 * x / 9, name: 'Climb: steeper and steeper' },
  hump: { f: x => Math.sin(PI * x / 3), df: x => PI / 3 * Math.cos(PI * x / 3), name: 'Hump: up and down again' },
  step: { f: x => (1 - Math.cos(PI * x / 3)) / 2, df: x => PI / 6 * Math.sin(PI * x / 3), name: 'Smooth step: level, steep, level' }
};
const ramp = p => {
  const g = RAMPS[p.shape] || RAMPS.hump, n = count(p.n), f = x => p.k * g.f(x), pts = Array.from({ length: n + 1 }, (_, i) => [3 * i / n, f(3 * i / n)]);
  const planks = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  return { f, n, pts, planks, sum: planks.reduce((a, b) => a + b, 0), exact: integral(x => Math.hypot(1, p.k * g.df(x)), 0, 3), level: p.k === 0 };
};
L.register('calc2', 'bent-ramp', {
  title: 'How long is a bent ramp?',
  intro: 'The white curve is the side of a bent ramp that covers 3 units of floor. Straight planks run from point to point along it. The same planks lie flat in front, end to end beside a ruler, so you can read their total length.',
  missions: ['q13'],
  view: { yaw: -1.15, pitch: 0.45, center: [2.4, -0.3, 0.5], radius: 3 },
  animate: { control: 'n', seconds: 6 },
  controls: [
    { id: 'shape', label: 'Shape of the ramp', type: 'select', value: 'hump', options: names(RAMPS) },
    { id: 'k', label: 'Height of the ramp', type: 'range', min: 0, max: 1.8, step: 0.1, value: 1.4 },
    { id: 'n', label: 'Number of planks', type: 'range', min: 1, max: 16, step: 1, value: 4 }
  ],
  notice: p => {
    const s = ramp(p), gap = s.exact - s.sum;
    if (s.level) return 'The ramp is level, so its length is exactly the 3 units of floor it covers. Raise it and the same stretch of floor needs a longer ramp.';
    return `A straight plank takes a shortcut, so the planks come out a little short, never too long. ${s.n === 1 ? 'This single plank is' : 'These ' + s.n + ' planks are'} ${gap < 0.0005 ? 'less than 0.001' : gap.toFixed(3)} units short of the curve. More, shorter planks hug the curve, and the steeper it is, the more length each step along the floor needs.`;
  },
  build(scene, p) {
    const C = scene.colors, s = ramp(p), W = 0.9, y0 = -1.5, y1 = -0.8;
    scene.line([0, y0 - 0.2, 0], [5, y0 - 0.2, 0], { color: C.muted, width: 2, segments: 10 });
    for (let i = 0; i <= 5; i++) { scene.line([i, y0 - 0.2, 0], [i, y0 - 0.35, 0], { color: C.muted, segments: 1 }); scene.label([i, y0 - 0.35, 0], String(i), { color: C.muted, size: 12, dx: -3, dy: 10 }); }
    for (const y of [0, W]) scene.line([0, y, 0], [3, y, 0], { color: C.grid, segments: 6 });
    for (const x of [0, 3]) scene.line([x, 0, 0], [x, W, 0], { color: C.grid, segments: 2 });
    scene.line([0, W, 0], [0, W, 1.9], { color: C.grid, segments: 4, bias: -3 });
    let at = 0;
    s.planks.forEach((len, i) => {
      const a = s.pts[i], b = s.pts[i + 1], st = { color: i % 2 ? C.lime : C.cyan, stroke: C.bg, strokeAlpha: 0.8 };
      scene.polygon([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], W, b[1]], [a[0], W, a[1]]], st);
      scene.polygon([[at, y0, 0], [at + len, y0, 0], [at + len, y1, 0], [at, y1, 0]], st);
      if (i > 0) scene.line([a[0], 0, a[1]], [a[0], 0, 0], { color: C.muted, dash: [3, 4], segments: 3 });
      at += len;
    });
    trace(scene, t => [3 * t, 0, s.f(3 * t)], 40, { color: C.ivory, width: 2.5, bias: 0.03 });
  },
  readout(p) {
    const s = ramp(p);
    return [['Floor covered', 3, 'units'], ['Planks laid end to end', s.sum, 'units'], ['True length of the curve', s.exact, 'units'], ['Planks fall short by', Math.max(0, s.exact - s.sum), 'units']];
  }
});

/* (f) Pumping a tank: every thin layer has its own area and its own distance to climb. Metres, water, g = 9.8. */
const TANK_H = 2, LAYER = 0.1;
const round = (r, y) => Array.from({ length: 24 }, (_, i) => [r * Math.cos(TAU * i / 24), r * Math.sin(TAU * i / 24), y]);
const TANKS = {
  drum: { name: 'Upright drum', area: () => PI * 1.21, loop: y => round(1.1, y) },
  cone: { name: 'Cone, point down', area: y => PI * 0.36 * y * y, loop: y => round(0.6 * y, y) },
  trough: { name: 'V-shaped trough', area: y => 2.4 * 1.1 * y, loop: y => [[-1.2, -0.55 * y, y], [1.2, -0.55 * y, y], [1.2, 0.55 * y, y], [-1.2, 0.55 * y, y]] }
};
const pump = p => {
  const g = TANKS[p.tank] || TANKS.cone, top = TANK_H + p.s, mid = p.y + LAYER / 2, wet = p.y + LAYER <= p.d + 1e-9;
  const weight = 9.8 * g.area(mid) * LAYER; // kilonewtons
  return { g, top, mid, wet, area: g.area(mid), lift: top - mid, weight, work: weight * (top - mid), total: integral(y => 9.8 * g.area(y) * (top - y), 0, p.d) };
};
L.register('calc2', 'pump-tank', {
  title: 'Emptying a tank one layer at a time',
  intro: 'A tank 2 m tall holds water (blue). A pump must lift all of it to the spout. The lime layer is 0.1 m thick, and the pink arrow is the climb that layer has to make.',
  missions: ['q15'],
  view: { yaw: -0.95, pitch: 0.32, center: [0, 0, 1.5], radius: 2.2 },
  animate: { control: 'y', seconds: 6 },
  controls: [
    { id: 'tank', label: 'Tank', type: 'select', value: 'cone', options: names(TANKS) },
    { id: 'd', label: 'Depth of the water (m)', type: 'range', min: 0.2, max: 2, step: 0.1, value: 1.6 },
    { id: 'y', label: 'Bottom of the lime layer, height in the tank (m)', type: 'range', min: 0, max: 1.9, step: 0.1, value: 0.9 },
    { id: 's', label: 'Spout above the top of the tank (m)', type: 'range', min: 0, max: 1, step: 0.1, value: 0.6 }
  ],
  notice: p => {
    const s = pump(p);
    if (!s.wet) return 'There is no water at this height, so there is nothing to lift here. Lower the layer until it is in the water. The total only adds up layers that hold water.';
    return 'Layers near the bottom climb furthest, so no single distance works for all the water. '
      + (p.tank === 'drum' ? 'In the drum every layer weighs the same, and only the climb changes.' : 'In this tank the layers also get wider, and so heavier, higher up. Both the weight and the climb change.')
      + ' The total work adds weight times climb over every layer.';
  },
  build(scene, p) {
    const C = scene.colors, s = pump(p), g = s.g, wall = { color: C.muted, alpha: 0.1, stroke: C.muted, strokeAlpha: 0.35, shade: false }, water = { color: C.blue, alpha: 0.3 };
    scene.line([-1.2, 0, 0], [1.9, 0, 0], { color: C.grid, segments: 6, bias: -3 });
    skin(scene, g.loop(0), g.loop(TANK_H), wall);
    const rim = g.loop(TANK_H); rim.forEach((a, i) => scene.line(a, rim[(i + 1) % rim.length], { color: C.ivory, width: 2, segments: 2 }));
    /* Water below and above the lime layer, as separate bodies, so the layer never hides inside them. */
    const body = (a, b) => { if (b - a > 1e-9) skin(scene, g.loop(a), g.loop(b), water); };
    if (s.wet) { body(0, p.y); body(p.y + LAYER, p.d); } else body(0, p.d);
    scene.polygon(g.loop(p.d), Object.assign({}, water, { alpha: 0.45, stroke: C.blue, strokeAlpha: 0.9 }));
    if (s.wet) prism(scene, g.loop(p.y), g.loop(p.y + LAYER), { color: C.lime, alpha: 0.95, bias: 0.02 });
    else { const l = g.loop(s.mid); l.forEach((a, i) => scene.line(a, l[(i + 1) % l.length], { color: C.muted, dash: [4, 4], segments: 1 })); }
    if (s.wet) scene.arrow([0, 0, s.mid], [0, 0, s.top], { color: C.pink, segments: 8, bias: 0.06 });
    scene.line([0, 0, s.top], [1.6, 0, s.top], { color: C.muted, dash: [4, 4], segments: 1 });
    scene.line([1.6, 0, 0], [1.6, 0, 3], { color: C.grid, width: 3, segments: 8 });
    scene.point([1.6, 0, s.top], { color: C.amber, size: 6, label: 'spout' });
  },
  readout(p) {
    const s = pump(p), dry = 'no water here';
    return [['Area of the lime layer', s.wet ? s.area : null, 'square metres', dry], ['Weight of the layer', s.wet ? s.weight : null, 'kilonewtons', dry], ['Climb to the spout, from mid-layer', s.wet ? s.lift : null, 'metres', dry],
      ['Work to lift this layer', s.wet ? s.work : null, 'kilojoules', dry], ['Work to empty the whole tank', s.total, 'kilojoules']];
  }
});

/* (g) Centre of mass of a bar that gets heavier towards one end. */
const BAR = 4, BITS = 8, REST = 1.6;
const bar = p => {
  const rho = x => p.a + p.b * x, mass = integral(rho, 0, BAR), moment = integral(x => x * rho(x), 0, BAR), balance = moment / mass;
  const off = Math.abs(balance - p.s) < 1e-9 ? 0 : balance - p.s;
  return { rho, mass, moment, balance, off, tilt: 0.14 * off };
};
L.register('calc2', 'balance-bar', {
  title: 'Where does an uneven bar balance?',
  intro: 'A bar 4 m long rests on one support. It gets thicker, and so heavier, towards the right. The pink arrows show how heavy each half metre is. Slide the support until the bar lies level.',
  missions: ['q16'],
  view: { yaw: -1.2, pitch: 0.25, center: [2, 0, 1.4], radius: 2.6 },
  animate: { control: 's', seconds: 7 },
  controls: [
    { id: 's', label: 'Support, distance from the left end (m)', type: 'range', min: 0, max: 4, step: 0.1, value: 1.4 },
    { id: 'a', label: 'Weight of the bar at the left end (kg per metre)', type: 'range', min: 1, max: 3, step: 0.5, value: 2 },
    { id: 'b', label: 'Extra for each metre to the right (kg per metre)', type: 'range', min: 0, max: 1.5, step: 0.5, value: 1.5 }
  ],
  notice: p => {
    const s = bar(p);
    if (s.off === 0) return 'The bar lies level: the support is exactly at the centre of mass, and the turning effects on its two sides cancel.' + (p.b === 0 ? ' This bar is the same all along, so it balances at its middle.' : ' That point is right of the middle, because the right end is heavier.');
    return `${Math.abs(s.off) < 0.1 ? 'Almost level (the exact point may lie between two steps of the slider), but the bar still' : 'The bar'} tips to the ${s.off > 0 ? 'right, because its centre of mass is to the right of the support' : 'left, because its centre of mass is to the left of the support'}. A small weight far from the support can turn the bar as strongly as a big weight close to it. The drawn tilt is only a sign of how far off you are: a real bar would keep falling.`;
  },
  build(scene, p) {
    const C = scene.colors, s = bar(p), c = Math.cos(s.tilt), n = Math.sin(s.tilt), W = 0.3, thick = x => 0.09 * s.rho(x);
    /* Bar coordinates (x along it from the left end, z above its underside), turned about the top of the support. */
    const at = (x, y, z) => [p.s + (x - p.s) * c + z * n, y, REST - (x - p.s) * n + z * c];
    scene.line([-0.3, 0, 0], [4.4, 0, 0], { color: C.grid, width: 2, segments: 8 });
    scene.line([-0.3, 0, 3.1], [4.3, 0, 3.1], { alpha: 0, segments: 1 }); // unseen: keeps room for the bar at its highest
    for (let i = 0; i <= 4; i++) { scene.line([i, -0.35, 0], [i, 0.35, 0], { color: C.grid, segments: 2 }); scene.label([i, -0.35, 0], i + ' m', { color: C.muted, size: 12, dx: -8, dy: 10, priority: 0 }); }
    prism(scene, [[p.s - 0.3, -W, 0], [p.s + 0.3, -W, 0], [p.s, -W, REST]], [[p.s - 0.3, W, 0], [p.s + 0.3, W, 0], [p.s, W, REST]], { color: C.amber, stroke: C.bg });
    for (let i = 0; i < BITS; i++) {
      const x0 = BAR * i / BITS, x1 = BAR * (i + 1) / BITS, mid = (x0 + x1) / 2, face = x => [at(x, -W, 0), at(x, W, 0), at(x, W, thick(x)), at(x, -W, thick(x))];
      prism(scene, face(x0), face(x1), { color: i % 2 ? C.teal : C.cyan, stroke: C.bg, strokeAlpha: 0.6 });
      const tip = at(mid, 0, thick(mid));
      scene.arrow([tip[0], 0, tip[2] + 0.18 * s.rho(mid) * BAR / BITS + 0.12], tip, { color: C.pink, segments: 2, head: 8 });
    }
    if (s.off === 0) scene.point([p.s, -W, REST], { color: C.lime, size: 7, label: 'level' });
  },
  readout(p) {
    const s = bar(p);
    return [['Mass of the bar', s.mass, 'kg'], ['Turning effect about the left end (moment)', s.moment, 'kg·m'], ['Centre of mass, from the left end', s.balance, 'metres'], ['Support is off by (negative: too far right)', s.off, 'metres']];
  }
});
})();
