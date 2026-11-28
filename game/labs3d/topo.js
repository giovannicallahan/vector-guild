/* Topology models for the 3D bench (docs/LABS3D.md). Loaded by realm.html after labs3d.js when the topo pack has
   labs: ['concept', 'scene3d']. Every model opens on its own shapes and numbers, never a mission's answer. */
(function () {
'use strict';
const L = window.Labs3D;
if (!L) return;
const TAU = Math.PI * 2, DEG = 180 / Math.PI;
const sinc = a => (Math.abs(a) < 1e-6 ? 1 : Math.sin(a) / a);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const poly = (scene, pts, style) => { for (let i = 0; i + 1 < pts.length; i++) scene.line(pts[i], pts[i + 1], style); };

/* (a) Three rulers: the open ball of a given radius is a circle, a diamond or a square. */
const RULERS = {
  round: { d: (x, y) => Math.hypot(x, y), area: r => Math.PI * r * r, name: 'ordinary straight-line ruler' },
  diamond: { d: (x, y) => Math.abs(x) + Math.abs(y), area: r => 2 * r * r, name: 'city-block ruler (steps along the grid)' },
  square: { d: (x, y) => Math.max(Math.abs(x), Math.abs(y)), area: r => 4 * r * r, name: 'king-move ruler (the bigger of the two steps)' }
};
const ruler = p => RULERS[p.ruler] || RULERS.round;
const reach = p => { const a = p.angle / DEG, c = Math.cos(a), s = Math.sin(a); return p.r / ruler(p).d(c, s); };
L.register('topo', 'balls', {
  title: 'The ball around a point, for three rulers',
  intro: 'The coloured sheet is the distance from the centre point, measured with the ruler you pick: it rises like a cone or a pyramid. The orange plane is a chosen distance (the radius). Every point under the plane is closer than that: together they are the "ball".',
  missions: ['q01', 'q02'],
  view: { yaw: 0.65, pitch: 0.55, center: [0, 0, 0.8], radius: 4 },
  controls: [
    { id: 'ruler', label: 'Ruler', type: 'select', value: 'round', options: [
      { value: 'round', label: 'Straight line (as the crow flies)' }, { value: 'diamond', label: 'City block (along grid lines)' }, { value: 'square', label: 'King move (bigger of the two steps)' }] },
    { id: 'r', label: 'Radius: how far counts as "near"', type: 'range', min: 0.5, max: 2.4, step: 0.1, value: 1.7 },
    { id: 'angle', label: 'Direction of the arrow (degrees from the x axis)', type: 'range', min: 0, max: 90, step: 5, value: 25 }
  ],
  notice: p => `With the ${ruler(p).name}, the ball (the set of points nearer than the radius) is ${p.ruler === 'round' ? 'a round disc' : p.ruler === 'diamond' ? 'a diamond' : 'a square'}. The arrow runs from the centre to the edge of the ball: its straight length changes with the direction for the diamond and the square, but the ruler reading at its tip is always the radius.`,
  build(scene, p) {
    const R = ruler(p), C = scene.colors, E = 2.6;
    scene.axes({ size: 2.8, labels: ['x', 'y', 'dist'] });
    scene.surface((u, v) => [u, v, Math.min(R.d(u, v), 3.2)], { u: [-E, E], v: [-E, E], nu: 24, nv: 24, color: C.teal, alpha: 0.5, stroke: C.bg, strokeAlpha: 0.4 });
    scene.surface((u, v) => [u, v, p.r], { u: [-E, E], v: [-E, E], nu: 4, nv: 4, color: C.amber, alpha: 0.28, shade: false });
    let ring = [];
    if (p.ruler === 'round') for (let i = 0; i <= 64; i++) ring.push([p.r * Math.cos(i / 64 * TAU), p.r * Math.sin(i / 64 * TAU), 0]);
    else if (p.ruler === 'diamond') ring = [[p.r, 0, 0], [0, p.r, 0], [-p.r, 0, 0], [0, -p.r, 0], [p.r, 0, 0]];
    else ring = [[p.r, p.r, 0], [-p.r, p.r, 0], [-p.r, -p.r, 0], [p.r, -p.r, 0], [p.r, p.r, 0]];
    scene.polygon(ring.slice(0, -1), { color: C.amber, alpha: 0.7, shade: false, bias: 0.02 });
    poly(scene, ring, { color: C.lime, width: 2.5, segments: 6 });
    const a = p.angle / DEG, k = reach(p), tip = [k * Math.cos(a), k * Math.sin(a), 0];
    scene.arrow([0, 0, 0], tip, { color: C.pink, label: 'edge', segments: 6 });
    scene.line(tip, [tip[0], tip[1], p.r], { color: C.muted, dash: [4, 4], segments: 6 });
    scene.point([0, 0, 0], { color: C.ivory, size: 5, label: 'centre' });
  },
  readout: p => [
    ['Radius (ruler reading at the edge of the ball)', p.r],
    ['Straight-line length of the arrow to the edge', reach(p)],
    ['Area of the ball', ruler(p).area(p.r), 'square units'],
    ['Area of the ball ÷ radius squared', ruler(p).area(p.r) / (p.r * p.r)]
  ]
});

/* (b) A mesh on a surface: corners, edges and faces, and V − E + F while the mesh is refined. */
const MESH = {
  sheet: { name: 'Flat sheet', f: (n, m) => [(n + 1) * (m + 1), n * (m + 1) + m * (n + 1), n * m],
    P: (u, v) => [(u - 0.5) * 3.6, (v - 0.5) * 1.8, 0] },
  tube: { name: 'Open tube (a cylinder with no lids)', f: (n, m) => [n * (m + 1), n * (m + 1) + n * m, n * m],
    P: (u, v) => [0.8 * Math.cos(u * TAU), 0.8 * Math.sin(u * TAU), (v - 0.5) * 2.2] },
  doughnut: { name: 'Doughnut', f: (n, m) => [n * m, 2 * n * m, n * m],
    P: (u, v) => [(1.2 + 0.55 * Math.cos(v * TAU)) * Math.cos(u * TAU), (1.2 + 0.55 * Math.cos(v * TAU)) * Math.sin(u * TAU), 0.55 * Math.sin(v * TAU)] },
  twisted: { name: 'Twisted band (Möbius strip)', f: (n, m) => [n * (m + 1), n * (m + 1) + n * m, n * m],
    P: (u, v) => { const a = u * TAU, w = (v - 0.5) * 0.9, c = 1.25 + w * Math.cos(a / 2); return [c * Math.cos(a), c * Math.sin(a), w * Math.sin(a / 2)]; } },
  ball: { name: 'Ball', f: (n, m) => [n * (m - 1) + 2, n * (2 * m - 1), n * m],
    P: (u, v) => [1.3 * Math.sin(v * Math.PI) * Math.cos(u * TAU), 1.3 * Math.sin(v * Math.PI) * Math.sin(u * TAU), -1.3 * Math.cos(v * Math.PI)] }
};
const meshOf = p => { const M = MESH[p.shape] || MESH.sheet, s = Math.round(p.s), n = 2 * s, m = s, [V, E, F] = M.f(n, m); return { M, n, m, V, E, F, chi: V - E + F }; };
L.register('topo', 'mesh-count', {
  title: 'Counting corners, edges and faces on a surface',
  intro: 'The surface is cut into small tiles. Count the corners (V), the edges (E) and the faces (F), then work out V − E + F. Cut the tiles finer with the slider and watch the counts change.',
  missions: ['q20', 'q21'],
  view: { yaw: 0.65, pitch: 0.6, center: [0, 0, 0], radius: 2.9 },
  controls: [
    { id: 'shape', label: 'Surface', type: 'select', value: 'sheet', options: Object.keys(MESH).map(k => ({ value: k, label: MESH[k].name })) },
    { id: 's', label: 'How finely it is cut', type: 'range', min: 2, max: 10, step: 1, value: 3 }
  ],
  notice: p => { const m = meshOf(p); return `The three counts all grow as the tiles shrink, yet V − E + F stays at ${m.chi} for this surface. The answer is the same for any cutting of one surface. So two surfaces with different answers are certainly different shapes; but the same answer does not prove they are alike: the tube, the doughnut and the twisted band all give 0.`; },
  build(scene, p) {
    const m = meshOf(p), C = scene.colors;
    scene.surface(m.M.P, { u: [0, 1], v: [0, 1], nu: m.n, nv: m.m, color: C.teal, alpha: 0.95, stroke: C.lime, strokeAlpha: 0.9 });
  },
  readout(p) { const m = meshOf(p); return [['Corners (V)', m.V], ['Edges (E)', m.E], ['Faces (F)', m.F], ['Corners − edges + faces (V − E + F)', m.chi]]; }
});

/* (c) A flat rectangle with its edges glued: roll it into a tube, a doughnut or a twisted band. */
const GLUE_W = 8.2;
const glueP = (shape, t) => {
  const t1 = shape === 'doughnut' ? Math.min(1, 2 * t) : shape === 'tube' ? t : 0, t2 = shape === 'doughnut' ? Math.max(0, 2 * t - 1) : shape === 'twisted' ? t : 0;
  const Wd = shape === 'tube' ? 2.4 : GLUE_W, Wx = shape === 'twisted' ? 1.0 : Math.PI, k2 = TAU / GLUE_W * t2, k1 = TAU / Wx * t1;
  return (u, v) => {
    const s = (u - 0.5) * Wx, a = k1 * s;
    let y = (v - 0.5) * Wd, x = s * sinc(a), z = s * Math.sin(a / 2) * sinc(a / 2);
    if (shape === 'twisted') { const tw = Math.PI * t2 * (y / GLUE_W); z = x * Math.sin(tw); x = x * Math.cos(tw); }
    if (t2 > 0) { const psi = k2 * y; const X = x * Math.cos(psi) - y * Math.sin(psi / 2) * sinc(psi / 2), Y = x * Math.sin(psi) + y * sinc(psi); x = X + GLUE_W / TAU * t2; y = Y; }
    return [x, y, z];
  };
};
const glueGaps = p => {
  const P = glueP(p.shape, p.t), g1 = p.shape === 'twisted' ? dist(P(0.3, 0), P(0.7, 1)) : dist(P(0, 0.5), P(1, 0.5));
  return { g1, g2: p.shape === 'doughnut' ? dist(P(0.5, 0), P(0.5, 1)) : null };
};
L.register('topo', 'glue-square', {
  title: 'Gluing the edges of a flat sheet',
  intro: 'A flat strip of paper has arrows on its edges. Edges with the same arrows are to be sewn together, arrow to arrow. Slide from flat to glued and see what shape the sewing makes.',
  missions: ['q18', 'q19', 'q22', 'q28'],
  view: { yaw: 0.65, pitch: 0.7, center: [0, 0, 0.3], radius: 5.6 },
  controls: [
    { id: 'shape', label: 'Which edges are glued', type: 'select', value: 'doughnut', options: [
      { value: 'tube', label: 'One pair, arrows the same way (a tube)' }, { value: 'doughnut', label: 'Two pairs, arrows the same way (a doughnut)' }, { value: 'twisted', label: 'One pair, arrows opposite (a twisted band)' }] },
    { id: 't', label: 'From flat (0) to glued (1)', type: 'range', min: 0, max: 1, step: 0.01, value: 0.07 }
  ],
  animate: { control: 't', seconds: 7 },
  notice: p => p.shape === 'twisted'
    ? 'To glue arrows that point opposite ways, one end has to be given a half turn before it meets the other. The result has only one side and one edge: trace it with a finger and you come back upside down.'
    : p.shape === 'doughnut'
      ? 'The single-arrow edges meet first and make a tube; then the double-arrow ends are bent round to meet. The gaps close to zero only when the sewing is finished.'
      : 'Rolling the strip so the single-arrow edges meet makes a tube: the two open rims stay open. Watch the gap shrink to zero.',
  build(scene, p) {
    const P = glueP(p.shape, p.t), C = scene.colors, tw = p.shape === 'twisted', edge = (fn, st) => { const pts = []; for (let i = 0; i <= 16; i++) pts.push(fn(i / 16)); poly(scene, pts, st); };
    scene.surface(P, { u: [0, 1], v: [0, 1], nu: tw ? 4 : 10, nv: 24, color: C.teal, alpha: 0.9, stroke: C.bg, strokeAlpha: 0.4 });
    if (tw) {
      edge(w => P(w, 0), { color: C.pink, width: 3 }); edge(w => P(w, 1), { color: C.pink, width: 3 });
      scene.arrow(P(0.2, 0), P(0.8, 0), { color: C.pink, segments: 4 }); scene.arrow(P(0.8, 1), P(0.2, 1), { color: C.pink, segments: 4 });
      edge(v => P(0, v), { color: C.muted, width: 2 }); edge(v => P(1, v), { color: C.muted, width: 2 });
    } else {
      edge(v => P(0, v), { color: C.amber, width: 3 }); edge(v => P(1, v), { color: C.amber, width: 3 });
      scene.arrow(P(0, 0.42), P(0, 0.58), { color: C.amber, segments: 4 }); scene.arrow(P(1, 0.42), P(1, 0.58), { color: C.amber, segments: 4 });
      if (p.shape === 'doughnut') {
        edge(u => P(u, 0), { color: C.pink, width: 3 }); edge(u => P(u, 1), { color: C.pink, width: 3 });
        for (const e of [0, 1]) { scene.arrow(P(0.36, e), P(0.48, e), { color: C.pink, segments: 3 }); scene.arrow(P(0.52, e), P(0.64, e), { color: C.pink, segments: 3 }); }
      } else { edge(u => P(u, 0), { color: C.muted, width: 2 }); edge(u => P(u, 1), { color: C.muted, width: 2 }); }
    }
  },
  readout(p) {
    const g = glueGaps(p), rows = [['Folded so far', p.t * 100, '%'], [p.shape === 'twisted' ? 'Gap between the two arrowed ends' : 'Gap between the single-arrow edges', g.g1]];
    if (g.g2 !== null) rows.push(['Gap between the double-arrow edges', g.g2]);
    return rows;
  }
});

/* (d) A loop round a pole: can it be pulled tight to a point? */
const LOOP_R0 = 1.8, HOLE = 0.5;
const loopPts = p => {
  const w = Math.round(p.w), pts = [], pull = p.pull;
  if (w === 0) { const rad = 0.55 * (1 - pull) , cx = 1.5; for (let i = 0; i <= 48; i++) pts.push([cx + rad * Math.cos(i / 48 * TAU), rad * Math.sin(i / 48 * TAU), 0.01]); return pts; }
  const floor = p.space === 'hole' ? HOLE : 0, R = floor + (LOOP_R0 - floor) * (1 - pull), n = 48 * Math.abs(w);
  for (let i = 0; i <= n; i++) { const t = i / n, a = TAU * w * t, r = R * (1 + 0.18 * Math.sin(Math.PI * t) * (1 - pull)); pts.push([r * Math.cos(a), r * Math.sin(a), 0.01]); }
  return pts;
};
const loopLen = p => { const q = loopPts(p); let s = 0; for (let i = 0; i + 1 < q.length; i++) s += dist(q[i], q[i + 1]); return s; };
L.register('topo', 'loop-pole', {
  title: 'A loop round a pole: can it shrink to a point?',
  intro: 'The teal sheet is the floor of the lab and the loop is a rope laid on it. In one setting a tall pole stands in the floor, a spot the rope cannot cross; in the other the floor is solid all the way. Pull the rope tight with the slider.',
  missions: ['q35', 'q36', 'q37'],
  view: { yaw: 0.65, pitch: 0.75, center: [0, 0, 0.3], radius: 3.1 },
  controls: [
    { id: 'space', label: 'The floor', type: 'select', value: 'hole', options: [{ value: 'hole', label: 'With a pole standing in it' }, { value: 'solid', label: 'Solid, no pole' }] },
    { id: 'w', label: 'Times the loop goes round the pole (minus = the other way)', type: 'range', min: -3, max: 3, step: 1, value: -1 },
    { id: 'pull', label: 'Pull the rope tight', type: 'range', min: 0, max: 1, step: 0.05, value: 0.4 }
  ],
  animate: { control: 'pull', seconds: 6 },
  notice: p => Math.round(p.w) === 0
    ? 'This loop does not go round the pole, so it can be pulled all the way to a point without crossing it. A loop that goes round zero times can always shrink.'
    : p.space === 'hole'
      ? 'The rope catches on the pole: it can only be pulled tight against it, and it cannot shrink to a point. The number of times it goes round is the one thing that never changes however you pull.'
      : 'With no pole in the way, even a loop that goes round several times shrinks to a point. The pole is what made the turns count.',
  build(scene, p) {
    const C = scene.colors, solid = p.space === 'solid';
    scene.surface((u, v) => [u * Math.cos(TAU * v), u * Math.sin(TAU * v), 0], { u: [solid ? 0 : HOLE, 2.6], v: [0, 1], nu: 5, nv: 36, color: C.teal, alpha: 0.6, stroke: C.bg, strokeAlpha: 0.3 });
    if (solid) scene.point([0, 0, 0], { color: C.ivory, size: 4, label: 'centre' });
    else { scene.line([0, 0, 0], [0, 0, 1.4], { color: C.amber, width: 8, segments: 4 }); scene.label([0, 0, 1.4], 'pole', { color: C.amber }); }
    const q = loopPts(p); poly(scene, q, { color: C.pink, width: 3, segments: 2 });
    scene.point(q[0], { color: C.lime, size: 6, label: 'start' });
  },
  readout(p) {
    const w = Math.round(p.w), stuck = p.space === 'hole' && w !== 0, least = stuck ? Math.abs(w) * TAU * HOLE : 0;
    return [['Turns round the pole', w], ['Total turning', w * 360, 'degrees'], ['Length of the rope now', loopLen(p), 'units'], ['Shortest the rope can be pulled', least, 'units']];
  }
});

/* (e) Cut one point out of a figure: how many pieces are left? */
const ring = (cx, cy, r, n) => { const nodes = []; for (let i = 0; i < n; i++) nodes.push([cx + r * Math.cos(i / n * TAU), cy + r * Math.sin(i / n * TAU)]); return nodes; };
const FIGS = (() => {
  const T = { nodes: [[-1.6, 1], [0, 1], [1.6, 1], [0, -1.2]], edges: [[0, 1], [1, 2], [1, 3]] };
  const X = { nodes: [[-1.4, -1.4], [0, 0], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4]], edges: [[0, 1], [1, 2], [3, 1], [1, 4]] };
  const rn = ring(0, 0, 1.4, 16), O = { nodes: rn, edges: rn.map((_, i) => [i, (i + 1) % rn.length]) };
  const th = ring(0, 0, 1.4, 16), Th = { nodes: th, edges: th.map((_, i) => [i, (i + 1) % th.length]).concat([[0, 8]]) };
  const B = { nodes: [[-1.8, 0.9], [-0.2, 0.9], [0.2, -0.9], [1.8, -0.9]], edges: [[0, 1], [2, 3]] };
  return { tee: T, cross: X, ring: O, theta: Th, bars: B };
})();
const FIG_NAMES = { tee: 'Letter T', cross: 'Crossing (an X)', ring: 'Ring (letter O)', theta: 'Letter θ (ring with a bar)', bars: 'Two separate bars' };
const comps = (n, edges, skip) => {
  const par = Array.from({ length: n }, (_, i) => i), find = i => (par[i] === i ? i : (par[i] = find(par[i])));
  edges.forEach(([a, b], i) => { if (i !== skip) par[find(a)] = find(b); });
  return par.map((_, i) => find(i));
};
const cutOf = p => {
  const F = FIGS[p.fig] || FIGS.tee, ns = F.nodes, es = F.edges, lens = es.map(([a, b]) => dist([...ns[a], 0], [...ns[b], 0])), total = lens.reduce((a, b) => a + b, 0);
  let d = Math.min(Math.max(p.pos, 0), 1) * total, k = 0;
  while (k < es.length - 1 && d > lens[k]) { d -= lens[k]; k++; }
  const f = d / lens[k], [a, b] = es[k], snap = 0.1 / lens[k];
  let node = -1; if (f <= snap) node = a; else if (f >= 1 - snap) node = b;
  const at = node >= 0 ? ns[node] : [ns[a][0] + (ns[b][0] - ns[a][0]) * f, ns[a][1] + (ns[b][1] - ns[a][1]) * f];
  const before = new Set(comps(ns.length, es, -1)).size;
  let root, after, degree;
  if (node >= 0) {
    root = comps(ns.length, es.filter(e => e[0] !== node && e[1] !== node), -1); degree = es.filter(e => e[0] === node || e[1] === node).length;
    after = new Set(root.filter((_, i) => i !== node)).size;
  } else { root = comps(ns.length, es, k); degree = 2; after = new Set(root).size; }
  return { F, ns, es, k, node, at, root, before, after, degree, total, along: Math.min(Math.max(p.pos, 0), 1) * total, f };
};
L.register('topo', 'cut-pieces', {
  title: 'Cut one point out: how many pieces are left?',
  intro: 'A figure made of thin wire lies on the floor. Slide the pink mark along it to choose a single point, and that point is removed. Each piece that is left in one part is lifted to its own height and colour.',
  missions: ['q12', 'q13'],
  view: { yaw: 0.65, pitch: 0.6, center: [0, 0, 0.5], radius: 3.3 },
  controls: [
    { id: 'fig', label: 'Figure', type: 'select', value: 'tee', options: Object.keys(FIGS).map(k => ({ value: k, label: FIG_NAMES[k] })) },
    { id: 'pos', label: 'Where to cut (distance along the wire)', type: 'range', min: 0, max: 1, step: 0.005, value: 0 }
  ],
  animate: { control: 'pos', seconds: 8 },
  notice: p => {
    const c = cutOf(p), n = k => k === 1 ? 'one piece' : (k === 2 ? 'two' : String(k)) + ' pieces', was = c.before === 1 ? 'the figure' : `the piece it is on (the figure has ${n(c.before)})`;
    if (c.after > c.before) return `Cutting here splits ${was} in ${c.after - c.before + 1}, so ${n(c.after)} are left. The number of wires that meet at the point, ${c.degree}, is what decides it, unless the figure loops back round.`;
    if (c.degree === 1) return `You cut at an end of a wire. Taking away an end point splits nothing off, so the figure is still in ${n(c.after)}${c.after > 1 ? ', as before: they were never joined' : ''}. Slide the mark to the middle of a wire or to a place where wires meet.`;
    return `This cut does not split ${c.before === 1 ? 'the figure' : 'the piece it is on'}: you can still walk between every two parts of it, going round the other way. ${c.after === 1 ? 'It stays in one piece.' : `The figure still has ${n(c.after)}.`}`;
  },
  build(scene, p) {
    const c = cutOf(p), C = scene.colors, cols = [C.teal, C.amber, C.cyan, C.pink, C.sage], ids = Array.from(new Set(c.root)), lift = i => 0.35 * ids.indexOf(c.root[i]);
    const colour = i => cols[ids.indexOf(c.root[i]) % cols.length], pt = (i, z) => [c.ns[i][0], c.ns[i][1], z === undefined ? lift(i) : z];
    /* The table the wire lies on: the same size for every figure, so the view does not jump. */
    scene.surface((u, v) => [u, v, -0.02], { u: [-2.1, 2.1], v: [-2.1, 2.1], nu: 4, nv: 4, color: C.slate, alpha: 0.35, shade: false });
    c.es.forEach(([a, b], e) => {
      const st = { width: 3.5, segments: 6 }, A = pt(a), B = pt(b);
      if (e === c.k && c.node < 0) {
        const L0 = dist(A, B), g = 0.09 / L0, mid = [c.at[0], c.at[1]];
        scene.line(A, [A[0] + (mid[0] - A[0]) * (1 - g / (c.f || 1)), A[1] + (mid[1] - A[1]) * (1 - g / (c.f || 1)), A[2]], Object.assign({ color: colour(a) }, st));
        scene.line(B, [B[0] + (mid[0] - B[0]) * (1 - g / (1 - c.f || 1)), B[1] + (mid[1] - B[1]) * (1 - g / (1 - c.f || 1)), B[2]], Object.assign({ color: colour(b) }, st));
      } else if (a === c.node || b === c.node) {
        const o = a === c.node ? b : a, O = pt(o), tipP = c.ns[c.node], s = 0.88;
        scene.line(O, [O[0] + (tipP[0] - O[0]) * s, O[1] + (tipP[1] - O[1]) * s, O[2]], Object.assign({ color: colour(o) }, st));
      } else scene.line(A, B, Object.assign({ color: colour(a) }, st));
    });
    c.ns.forEach((n, i) => { if (i !== c.node) scene.point(pt(i), { color: colour(i), size: c.F.nodes.length > 8 ? 2 : 4 }); });
    scene.point([c.at[0], c.at[1], 0], { color: C.ivory, size: 6, alpha: 0.9, label: 'cut here' });
    scene.line([c.at[0], c.at[1], 0], [c.at[0], c.at[1], 0.9], { color: C.muted, dash: [3, 4], segments: 4 });
  },
  readout(p) { const c = cutOf(p); return [['Pieces before the cut', c.before], ['Pieces after the cut', c.after], ['Wires meeting at the cut point', c.degree], ['Distance along the wire to the cut', c.along, 'units']]; }
});

/* (f) A stretchable surface: what changes (size) and what does not (holes, pieces). */
const STRETCH = {
  ball: { name: 'Ball', holes: 0 }, doughnut: { name: 'Doughnut', holes: 1 }, pipe: { name: 'Open pipe (a ring-shaped band)', holes: 1 }
};
const stretchP = p => {
  const kx = p.kx, kz = p.kz, w = p.wobble;
  return (u, v) => {
    const a = u * TAU, b = v * TAU, mod = 1 + w * Math.sin(3 * a);
    if (p.shape === 'ball') { const r = 1.2 * mod, sb = Math.sin(v * Math.PI); return [kx * r * sb * Math.cos(a), r * sb * Math.sin(a), -kz * r * Math.cos(v * Math.PI)]; }
    if (p.shape === 'pipe') { const r = 1.2 * mod; return [kx * r * Math.cos(a), r * Math.sin(a), kz * (v - 0.5) * 1.6]; }
    const q = 1.3 + 0.55 * mod * Math.cos(b); return [kx * q * Math.cos(a), q * Math.sin(a), kz * 0.55 * mod * Math.sin(b)];
  };
};
const stretchArea = p => {
  const P = stretchP(p), nu = 36, nv = 18; let s = 0;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const A = P(i / nu, j / nv), B = P((i + 1) / nu, j / nv), C = P(i / nu, (j + 1) / nv), D = P((i + 1) / nu, (j + 1) / nv);
    const tri = (X, Y, Z) => { const ux = Y[0] - X[0], uy = Y[1] - X[1], uz = Y[2] - X[2], vx = Z[0] - X[0], vy = Z[1] - X[1], vz = Z[2] - X[2]; return 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); };
    s += tri(A, B, C) + tri(B, D, C);
  }
  return s;
};
const stretchWidth = p => { const P = stretchP(p); let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 48; i++) for (let j = 0; j <= 12; j++) { const x = P(i / 48, j / 12)[0]; lo = Math.min(lo, x); hi = Math.max(hi, x); } return hi - lo; };
L.register('topo', 'stretch', {
  title: 'Stretch it, squash it: what stays the same?',
  intro: 'A rubber surface can be stretched, squashed and bumped, but not cut, torn or glued. Move the sliders to change the shape and see which numbers move and which one refuses to.',
  missions: ['q14'],
  view: { yaw: 0.65, pitch: 0.55, center: [0, 0, 0], radius: 3.8 },
  controls: [
    { id: 'shape', label: 'Rubber surface', type: 'select', value: 'doughnut', options: Object.keys(STRETCH).map(k => ({ value: k, label: STRETCH[k].name })) },
    { id: 'kx', label: 'Stretch it sideways (x)', type: 'range', min: 0.6, max: 1.8, step: 0.1, value: 1.4 },
    { id: 'kz', label: 'Squash it up and down (z)', type: 'range', min: 0.4, max: 1.6, step: 0.1, value: 1.2 },
    { id: 'wobble', label: 'Bump it (size of the bumps)', type: 'range', min: 0, max: 0.4, step: 0.05, value: 0.15 }
  ],
  notice: p => `You can stretch, squash and bump it as much as you like and the area and width keep changing, but the number of holes stays ${STRETCH[p.shape].holes}. To turn a doughnut into a ball you would have to tear it or fill the hole, which stretching never does.`,
  build(scene, p) {
    const C = scene.colors;
    scene.axes({ size: 2.4 });
    scene.surface(stretchP(p), { u: [0, 1], v: [0, 1], nu: 24, nv: 16, color: C.teal, alpha: 0.95, stroke: C.bg, strokeAlpha: 0.35 });
  },
  readout: p => [['Holes you could put a finger through', STRETCH[p.shape].holes], ['Separate pieces', 1], ['Surface area', stretchArea(p), 'square units'], ['Width across (x)', stretchWidth(p), 'units']]
});

/* (g) A triangle on a sphere: its angles add to more than 180 degrees, by an amount that is area times curvature. */
const tri = p => { const lam = p.lam / DEG, R = p.R; return { lam, area: R * R * lam, K: 1 / (R * R), sum: 180 + p.lam }; };
L.register('topo', 'sphere-triangle', {
  title: 'A triangle drawn on a ball',
  intro: 'The orange triangle has one corner at the top of the ball and two on the equator, joined by the straightest lines the ball allows (arcs of great circles). Open it wider with the slider and resize the ball.',
  missions: ['q30', 'q31', 'q32'],
  view: { yaw: 0.2, pitch: 0.35, center: [0, 0, 0.6], radius: 2.8 },
  controls: [
    { id: 'lam', label: 'Angle at the top corner (degrees)', type: 'range', min: 20, max: 160, step: 5, value: 70 },
    { id: 'R', label: 'Size of the ball (radius)', type: 'range', min: 0.8, max: 1.5, step: 0.1, value: 1.2 }
  ],
  animate: { control: 'lam', seconds: 6 },
  notice: p => `On a flat sheet the three angles of a triangle always add to 180°. On the ball they add to ${(180 + p.lam).toFixed(0)}°: the extra ${p.lam.toFixed(0)}° is tied to how big the triangle is. A bigger ball is flatter, so the same triangle area gives a smaller extra.`,
  build(scene, p) {
    const C = scene.colors, R = p.R, h = p.lam / DEG / 2, S = (th, ph) => [R * Math.sin(th) * Math.cos(ph), R * Math.sin(th) * Math.sin(ph), R * Math.cos(th)];
    /* A fixed stand: the spin axis and a ring the size of the largest ball, so resizing the ball does not leave the view. */
    scene.line([0, 0, -1.6], [0, 0, 1.75], { color: C.grid, width: 1, segments: 4 });
    for (let i = 0; i < 48; i++) { const a0 = i / 48 * TAU, a1 = (i + 1) / 48 * TAU; scene.line([1.55 * Math.cos(a0), 1.55 * Math.sin(a0), 0], [1.55 * Math.cos(a1), 1.55 * Math.sin(a1), 0], { color: C.grid, width: 1, segments: 1 }); }
    scene.surface((u, v) => S(u * Math.PI, v * TAU), { u: [0, 1], v: [0, 1], nu: 12, nv: 24, color: C.slate, alpha: 0.4, stroke: C.bg, strokeAlpha: 0.35 });
    scene.surface((u, v) => S(u, v), { u: [0, Math.PI / 2], v: [-h, h], nu: 6, nv: 12, color: C.amber, alpha: 0.9, bias: 0.03 });
    const arc = (f, a, b) => { const pts = []; for (let i = 0; i <= 12; i++) pts.push(f(a + (b - a) * i / 12)); poly(scene, pts, { color: C.lime, width: 2.5, segments: 2 }); };
    arc(t => S(t, -h), 0, Math.PI / 2); arc(t => S(t, h), 0, Math.PI / 2); arc(t => S(Math.PI / 2, t), -h, h);
    const N = S(0, 0), A = S(Math.PI / 2, -h), B = S(Math.PI / 2, h);
    scene.point(N, { color: C.ivory, size: 5 }); scene.point(A, { color: C.ivory, size: 5 }); scene.point(B, { color: C.ivory, size: 5 });
    scene.label(N, `${p.lam.toFixed(0)}°`, { color: C.ivory, dy: -10 }); scene.label(A, '90°', { color: C.ivory }); scene.label(B, '90°', { color: C.ivory });
  },
  readout(p) {
    const t = tri(p);
    return [['Angles of the triangle added up', t.sum, 'degrees'], ['Extra over a flat triangle', p.lam, 'degrees'], ['Area of the triangle', t.area, 'square units'],
      ['Curvature of the ball (1 ÷ radius²)', t.K], ['Area × curvature', t.area * t.K, 'radians (extra angle)']];
  }
});
})();
