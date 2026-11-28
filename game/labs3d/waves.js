/* Waves models for the 3D bench (docs/LABS3D.md). Loaded by realm.html after labs3d.js when the waves pack has
   labs: ['concept', 'scene3d']. These are pictures of the formulas the missions teach, not simulations of real
   materials; every model opens on its own numbers, never a mission's. */
(function () {
'use strict';
const L = window.Labs3D;
if (!L) return;
const TAU = 2 * Math.PI, DEG = Math.PI / 180;
const poly = (scene, pts, style) => { for (let i = 1; i < pts.length; i++) scene.line(pts[i - 1], pts[i], Object.assign({ segments: 1 }, style)); };
const sample = (a, b, n, f) => { const out = []; for (let i = 0; i <= n; i++) out.push(f(a + (b - a) * i / n)); return out; };

/* (a) A mass on a spring: x = A cos(ωt), ω = √(k/m), T = 2π/ω. */
const spring = p => { const w = Math.sqrt(p.k / p.m); return { w, T: TAU / w, f: w / TAU, x: p.A * Math.cos(w * p.t), v: -p.A * w * Math.sin(w * p.t), E: 0.5 * p.k * p.A * p.A }; };
L.register('waves', 'spring-swing', {
  title: 'A mass swinging on a spring',
  intro: 'A block hangs from a spring, like the arm of the seismometer. The pink curve is a record of where the block has been since the start. This is a picture of the formulas, not a simulation of a real spring.',
  missions: ['q01', 'q02', 'q03', 'q04'],
  notice: 'A stiffer spring or a lighter block makes each swing quicker, so the period gets shorter and the frequency rises. A bigger swing changes how far the block goes, not how long one swing takes.',
  view: { yaw: 0.3, pitch: 0.15, center: [0, 1.4, 1.6], radius: 2.6 },
  animate: { control: 't', seconds: 6 },
  controls: [
    { id: 'm', label: 'Mass of the block (kg)', type: 'range', min: 0.1, max: 2, step: 0.05, value: 0.35 },
    { id: 'k', label: 'Stiffness of the spring (N/m)', type: 'range', min: 5, max: 50, step: 1, value: 18 },
    { id: 'A', label: 'Size of the swing (m)', type: 'range', min: 0.05, max: 0.4, step: 0.01, value: 0.22 },
    { id: 't', label: 'Time since release (s)', type: 'range', min: 0, max: 4, step: 0.05, value: 0.4 }
  ],
  build(scene, p) {
    const C = scene.colors, s = spring(p), S = 2, zc = 1.5 + S * s.x;
    scene.box([-0.5, -0.3, 3], [0.5, 0.3, 3.15], { color: C.slate });
    scene.line([0, 0, 1.5], [0, 3.2, 1.5], { color: C.muted, dash: [4, 4], segments: 4 });
    scene.label([0, 3.2, 1.5], 'rest', { color: C.muted });
    const top = zc + 0.18, coil = [[0, 0, 3]];
    for (let i = 1; i <= 12; i++) coil.push([i % 2 ? 0.14 : -0.14, 0, 3 + (top - 3) * i / 13]);
    coil.push([0, 0, top]); poly(scene, coil, { color: C.cyan, width: 2 });
    scene.box([-0.2, -0.2, zc - 0.18], [0.2, 0.2, top], { color: C.amber });
    const tr = sample(0, p.t, Math.max(2, Math.round(p.t * 24)), u => [0, 0.5 + u * 0.65, 1.5 + S * p.A * Math.cos(s.w * u)]);
    poly(scene, tr, { color: C.pink, width: 2 });
    scene.point(tr[tr.length - 1], { color: C.pink, size: 4 });
  },
  readout(p) { const s = spring(p); return [['Time for one full swing (period)', s.T, 's'], ['Swings each second (frequency)', s.f, 'Hz'], ['Angular frequency', s.w, 'rad/s'], ['Position now, up from rest', s.x, 'm'], ['Velocity now (up is positive)', s.v, 'm/s'], ['Total energy of the swing', s.E, 'J']]; }
});

/* (b) A travelling wave y = A sin(kx − ωt), v = fλ. */
const trav = p => ({ k: TAU / p.lam, w: TAU * p.f, v: p.lam * p.f, T: 1 / p.f });
const tx = 1.5;
L.register('waves', 'travelling-wave', {
  title: 'A wave running along a string',
  intro: 'The orange line is a wave on a long string at one moment, and the lime dot is one spot on the string. Slide time and the pattern moves along while the dot only bobs up and down. A picture of y = A sin(kx − ωt), not a simulation.',
  missions: ['q07', 'q08'],
  notice: 'The crest-to-crest arrow is the wavelength. In one period the pattern moves forward by exactly one wavelength, which is why the speed is the wavelength times the frequency.',
  view: { yaw: -1.3, pitch: 0.3, center: [3.2, 0, 0], radius: 3.4 },
  animate: { control: 't', seconds: 6 },
  controls: [
    { id: 'A', label: 'Height of the wave (m)', type: 'range', min: 0.1, max: 0.8, step: 0.05, value: 0.45 },
    { id: 'lam', label: 'Wavelength (m)', type: 'range', min: 0.8, max: 3, step: 0.1, value: 2.3 },
    { id: 'f', label: 'Frequency (Hz)', type: 'range', min: 0.2, max: 2, step: 0.1, value: 0.7 },
    { id: 't', label: 'Time (s)', type: 'range', min: 0, max: 4, step: 0.1, value: 0.6 }
  ],
  build(scene, p) {
    const C = scene.colors, q = trav(p), y = x => p.A * Math.sin(q.k * x - q.w * p.t);
    scene.line([0, 0, 0], [6.4, 0, 0], { color: C.muted, dash: [4, 4], segments: 6 });
    poly(scene, sample(0, 6.4, 96, x => [x, 0, y(x)]), { color: C.amber, width: 2.5 });
    let x1 = ((Math.PI / 2 + q.w * p.t) / q.k) % p.lam; if (x1 < 0) x1 += p.lam;
    const zt = p.A + 0.25;
    scene.arrow([x1, 0, zt], [x1 + p.lam, 0, zt], { color: C.cyan, label: 'one wavelength', segments: 6 });
    scene.line([x1, 0, p.A], [x1, 0, zt], { color: C.cyan, alpha: 0.6, segments: 2 });
    scene.line([x1 + p.lam, 0, p.A], [x1 + p.lam, 0, zt], { color: C.cyan, alpha: 0.6, segments: 2 });
    scene.line([tx, 0, -0.9], [tx, 0, 0.9], { color: C.lime, alpha: 0.4, dash: [3, 3], segments: 4 });
    scene.point([tx, 0, y(tx)], { color: C.lime, size: 6 });
  },
  readout(p) { const q = trav(p); return [['Speed of the wave (frequency × wavelength)', q.v, 'm/s'], ['Time for one wave to pass (period)', q.T, 's'], ['Wave number (k)', q.k, 'rad/m'], ['Angular frequency (ω)', q.w, 'rad/s'], ['Height of the lime dot now', p.A * Math.sin(q.k * tx - q.w * p.t), 'm']]; }
});

/* (c) Two sources: the ripple surface, and the height at a listening point. A ripple spreading in a circle weakens
   with distance: its size is 1 ÷ √(distance + 0.25) (the 0.25 keeps it finite at the source). The sheet, the readout
   and the notice all use these sizes. The combined size is given as a multiple of the two waves' average size there,
   so 2 means fully in step and a small number means they almost cancel. */
const rippleSize = r => 1 / Math.sqrt(r + 0.25);
const rip = p => {
  const s1 = [-p.d / 2, 0], s2 = [p.d / 2, 0], q = [p.px, 4.2];
  const r1 = Math.hypot(q[0] - s1[0], q[1]), r2 = Math.hypot(q[0] - s2[0], q[1]), dl = Math.abs(r1 - r2);
  const a1 = rippleSize(r1), a2 = rippleSize(r2), ph = TAU * dl / p.lam, both = Math.sqrt(Math.max(0, a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(ph)));
  const off = dl / p.lam - Math.floor(dl / p.lam); // how far the path difference is past a whole number of wavelengths
  return { s1, s2, q, r1, r2, dl, a1, a2, ratio: dl / p.lam, off, amp: both / ((a1 + a2) / 2), strength: a1 / a2 };
};
L.register('waves', 'two-source-ripples', {
  title: 'Ripples from two sources',
  intro: 'Two speakers, or two taps on a pond, send out ripples. The sheet shows the combined height of both sets of ripples at one moment. The green dot is a listening point you can slide along a far row. A picture of adding waves, not a simulation.',
  missions: ['q12', 'q22'],
  notice: p => {
    const r = rip(p), inStep = r.off < 0.1 || r.off > 0.9, outStep = Math.abs(r.off - 0.5) < 0.1;
    if (inStep) return `The paths differ by about a whole number of wavelengths, so the two waves arrive in step, crest with crest, and add up to a wave about ${L.format(r.amp)} times their average size: a loud spot.`;
    if (outStep) return `The paths differ by about a half wavelength more than a whole number, so the waves arrive out of step, crest with trough, and mostly cancel: a quiet spot. They do not cancel completely, because the nearer source\'s ripple has spread less and is a little stronger here, so a small wave (size ${L.format(r.amp)}) is left.`;
    return 'The waves are partly in step, so this spot is somewhere between loud and quiet. Slide the point and watch the combined size follow the path difference.';
  },
  view: { yaw: -1.4, pitch: 0.75, center: [0, 2.2, 0], radius: 3.8 },
  animate: { control: 'ph', seconds: 6 },
  controls: [
    { id: 'lam', label: 'Wavelength (m)', type: 'range', min: 0.7, max: 1.6, step: 0.05, value: 0.85 },
    { id: 'd', label: 'Gap between the two sources (m)', type: 'range', min: 0.8, max: 3, step: 0.1, value: 1.7 },
    { id: 'px', label: 'Listening point, across the far row (m)', type: 'range', min: -3, max: 3, step: 0.1, value: 1.1 },
    { id: 'ph', label: 'Moment in the ripple cycle (fraction of one cycle)', type: 'range', min: 0, max: 2, step: 0.05, value: 0.3 }
  ],
  build(scene, p) {
    const C = scene.colors, r = rip(p), k = TAU / p.lam;
    const h = (x, y) => { const a = Math.hypot(x - r.s1[0], y - r.s1[1]), b = Math.hypot(x - r.s2[0], y - r.s2[1]); return 0.2 * (Math.cos(k * a - TAU * p.ph) * rippleSize(a) + Math.cos(k * b - TAU * p.ph) * rippleSize(b)); };
    scene.surface((u, v) => [u, v, h(u, v)], { u: [-3.2, 3.2], v: [-0.4, 4.8], nu: 36, nv: 30, color: C.teal, stroke: C.bg, strokeAlpha: 0.25 });
    scene.point([r.s1[0], 0, 0.3], { color: C.amber, size: 6, label: 'source 1' });
    scene.point([r.s2[0], 0, 0.3], { color: C.amber, size: 6, label: 'source 2' });
    scene.line([r.s1[0], 0, 0.3], [r.q[0], r.q[1], 0.3], { color: C.pink, alpha: 0.8, segments: 8 });
    scene.line([r.s2[0], 0, 0.3], [r.q[0], r.q[1], 0.3], { color: C.cyan, alpha: 0.8, segments: 8 });
    scene.point([r.q[0], r.q[1], 0.3], { color: C.lime, size: 7, label: 'listener' });
  },
  readout(p) { const r = rip(p); return [['Path from source 1', r.r1, 'm'], ['Path from source 2', r.r2, 'm'], ['Path difference', r.dl, 'm'], ['Path difference in wavelengths', r.ratio], ['Wave from source 1 ÷ wave from source 2, here', r.strength], ['Size of the combined wave here (1 = one wave of the two waves\' average size)', r.amp]]; }
});

/* (d) A standing wave on a string fixed at both ends, harmonic n. */
const stand = p => ({ lam: 2 * p.L / p.n, f: p.n * p.v / (2 * p.L), gap: p.L / p.n });
L.register('waves', 'standing-wave', {
  title: 'A standing wave on a string',
  intro: 'A string is held fixed at both ends and shaken at just the right rate. The wave does not travel: it swells and shrinks in place. The lime dots mark the nodes, the spots that never move. A picture of the formulas, not a simulation.',
  missions: ['q13'],
  notice: 'Between two neighbouring nodes the string moves up and down together as one loop. The higher the harmonic, the more loops fit, the shorter the wavelength and the higher the frequency.',
  view: { yaw: -1.35, pitch: 0.25, center: [1.25, 0, 0], radius: 1.5 },
  animate: { control: 'ph', seconds: 5 },
  controls: [
    { id: 'n', label: 'Harmonic number (loops on the string)', type: 'range', min: 1, max: 8, step: 1, value: 2 },
    { id: 'L', label: 'Length of the string (m)', type: 'range', min: 0.6, max: 2.4, step: 0.1, value: 1.9 },
    { id: 'v', label: 'Speed of a wave on the string (m/s)', type: 'range', min: 100, max: 400, step: 10, value: 210 },
    { id: 'ph', label: 'Moment in one cycle (fraction)', type: 'range', min: 0, max: 1, step: 0.05, value: 0.15 }
  ],
  build(scene, p) {
    const C = scene.colors, a = 0.35, sh = x => Math.sin(p.n * Math.PI * x / p.L);
    /* A metre ruler under the string, long enough for the longest string, marked every 0.5 m. */
    scene.line([0, 0, -0.55], [2.5, 0, -0.55], { color: C.grid, width: 1.5, segments: 2 });
    for (let x = 0; x <= 2.51; x += 0.5) scene.line([x, 0, -0.55], [x, 0, -0.47], { color: C.grid, width: 1, segments: 1 });
    scene.label([2.5, 0, -0.55], '2.5 m', { color: C.muted, size: 11, dy: 14 });
    scene.line([0, 0, 0], [p.L, 0, 0], { color: C.muted, dash: [4, 4], segments: 6 });
    poly(scene, sample(0, p.L, 96, x => [x, 0, a * sh(x)]), { color: C.cyan, alpha: 0.45, dash: [3, 3] });
    poly(scene, sample(0, p.L, 96, x => [x, 0, -a * sh(x)]), { color: C.cyan, alpha: 0.45, dash: [3, 3] });
    poly(scene, sample(0, p.L, 96, x => [x, 0, a * sh(x) * Math.cos(TAU * p.ph)]), { color: C.amber, width: 2.5 });
    scene.box([-0.06, -0.1, -0.5], [0, 0.1, 0.5], { color: C.slate });
    scene.box([p.L, -0.1, -0.5], [p.L + 0.06, 0.1, 0.5], { color: C.slate });
    for (let m = 0; m <= p.n; m++) scene.point([m * p.L / p.n, 0, 0], { color: C.lime, size: 5 });
  },
  readout(p) { const s = stand(p); return [['Wavelength (twice the node-to-node gap)', s.lam, 'm'], ['Frequency that makes this pattern', s.f, 'Hz'], ['Gap between neighbouring nodes', s.gap, 'm'], ['Nodes still, ends included', p.n + 1], ['Loops', p.n]]; }
});

/* (e) A ray meeting a boundary: reflection, refraction (Snell's law) and total internal reflection. */
const CL = 3.0;
const refr = p => {
  const t1 = p.th * DEG, s = p.n1 * Math.sin(t1) / p.n2, tir = s > 1;
  return { t1, t2: tir ? null : Math.asin(s), tir, crit: p.n2 >= p.n1 ? null : Math.asin(p.n2 / p.n1) / DEG, v1: CL / p.n1, v2: CL / p.n2 };
};
L.register('waves', 'ray-boundary', {
  title: 'A ray of light meeting glass or water',
  intro: 'A ray of light comes down onto the boundary between two clear materials. The top block has the first refractive index and the bottom block the second. Part of the light bounces back (dim line) and part carries on bent (bright line). An illustration of the rules, not a simulation.',
  missions: ['q24', 'q25', 'q26'],
  notice: p => {
    const r = refr(p);
    if (r.tir) return 'The ray is inside the material with the bigger index and leaning so far that no light can get out: all of it bounces back. This is total internal reflection.';
    if (p.n1 === p.n2) return 'Both materials slow the light equally, so the ray goes straight on.';
    if (p.th === 0) return `The ray meets the boundary head-on, along the dotted normal line, so it goes straight on without bending. It still ${p.n2 > p.n1 ? 'slows down' : 'speeds up'} as it crosses.`;
    return p.n2 > p.n1 ? 'Going into the material with the bigger index, the light slows down and bends toward the dotted normal line.' : 'Going into the material with the smaller index, the light speeds up and bends away from the dotted normal line.';
  },
  view: { yaw: -1.4, pitch: 0.15, center: [0, 0, 0], radius: 2.6 },
  controls: [
    { id: 'th', label: 'Angle of the incoming ray from the normal (degrees)', type: 'range', min: 0, max: 89, step: 1, value: 33 },
    { id: 'n1', label: 'Index of the top material (n₁)', type: 'range', min: 1, max: 2.4, step: 0.05, value: 1.05 },
    { id: 'n2', label: 'Index of the bottom material (n₂)', type: 'range', min: 1, max: 2.4, step: 0.05, value: 1.55 }
  ],
  build(scene, p) {
    const C = scene.colors, r = refr(p), R = 2.4, tint = n => 0.08 + 0.12 * (n - 1);
    scene.box([-3, -0.3, 0], [3, 0.3, 2.2], { color: C.cyan, alpha: tint(p.n1), shade: false });
    scene.box([-3, -0.3, -2.2], [3, 0.3, 0], { color: C.blue, alpha: tint(p.n2), shade: false });
    scene.line([0, 0, -2.2], [0, 0, 2.2], { color: C.muted, dash: [4, 4], segments: 8, label: 'normal' });
    scene.arrow([-R * Math.sin(r.t1), 0, R * Math.cos(r.t1)], [0, 0, 0], { color: C.amber, label: 'in', segments: 8 });
    scene.line([0, 0, 0], [R * Math.sin(r.t1), 0, R * Math.cos(r.t1)], { color: C.amber, alpha: r.tir ? 1 : 0.4, width: r.tir ? 2.5 : 1.5, segments: 8 });
    if (!r.tir) scene.arrow([0, 0, 0], [R * Math.sin(r.t2), 0, -R * Math.cos(r.t2)], { color: C.lime, label: 'out', segments: 8 });
    scene.label([2.2, 0, 1.7], 'n₁ = ' + p.n1.toFixed(2), { color: C.cyan }); scene.label([2.2, 0, -1.7], 'n₂ = ' + p.n2.toFixed(2), { color: C.blue });
  },
  readout(p) { const r = refr(p); return [['Speed of light in the top material (÷10⁸)', r.v1, '×10⁸ m/s'], ['Speed of light in the bottom material (÷10⁸)', r.v2, '×10⁸ m/s'], ['Angle of the bent ray', r.t2 === null ? null : r.t2 / DEG, 'degrees', 'none: no light gets out'], ['Angle of the bounced ray', p.th, 'degrees'], ['Largest incoming angle that still gets out', r.crit, 'degrees', 'no limit: light always gets out']]; }
});

/* (f) Polarised light: crossed E and B arrows, and a second filter at an angle (Malus's law). */
const pol = p => { const c = Math.cos(p.th * DEG); return { c, I: 100 * c * c }; };
L.register('waves', 'polarised-light', {
  title: 'Polarised light through a second filter',
  intro: 'Light travels along x. The orange arrows are its electric wave and the blue arrows its magnetic wave, always at right angles to each other and to the travel direction. Before the first filter the electric wave points every which way; the first filter lets only its up-and-down part through; the second filter is turned by the angle you choose. A picture of the rule, not a simulation.',
  missions: ['q27'],
  notice: 'Only the part of the electric wave lined up with the second filter gets through, so turning the filter shrinks the arrows after it. At 90 degrees nothing is left.',
  view: { yaw: -0.8, pitch: 0.35, center: [2.2, 0, 0], radius: 3 },
  animate: { control: 'ph', seconds: 5 },
  controls: [
    { id: 'th', label: 'Turn of the second filter (degrees)', type: 'range', min: 0, max: 90, step: 1, value: 37 },
    { id: 'ph', label: 'Moment in the wave (fraction of a cycle)', type: 'range', min: 0, max: 1, step: 0.05, value: 0.2 }
  ],
  build(scene, p) {
    const C = scene.colors, c = Math.cos(p.th * DEG), s = Math.sin(p.th * DEG), F1 = 1.2, F2 = 3.2;
    scene.line([0, 0, 0], [4.6, 0, 0], { color: C.muted, dash: [4, 4], segments: 6 });
    const ring = (x, ang, col) => {
      poly(scene, sample(0, TAU, 28, a => [x, 0.9 * Math.cos(a), 0.9 * Math.sin(a)]), { color: col, width: 2 });
      scene.line([x, -0.9 * Math.sin(ang), -0.9 * Math.cos(ang)], [x, 0.9 * Math.sin(ang), 0.9 * Math.cos(ang)], { color: col, width: 2.5, segments: 2 });
    };
    ring(F1, 0, C.pink); ring(F2, p.th * DEG, C.lime);
    scene.label([F1, 0, 1.1], 'filter 1', { color: C.pink }); scene.label([F2, 0, 1.1], 'filter 2', { color: C.lime });
    for (let x = 0.1; x < 4.5; x += 0.2) {
      if (Math.abs(x - F1) < 0.1 || Math.abs(x - F2) < 0.1) continue;
      const w = 0.55 * Math.sin(TAU * (x / 1.6 - p.ph)), after = x > F2, a = after ? c : 1, mixed = x < F1, g = 2.3 * x;
      /* Before filter 1 the light is unpolarised: its electric wave points every which way (drawn turning). */
      const dir = mixed ? [Math.sin(g), Math.cos(g)] : after ? [s, c] : [0, 1], perp = mixed ? [Math.cos(g), -Math.sin(g)] : after ? [c, -s] : [1, 0];
      scene.arrow([x, 0, 0], [x, w * a * dir[0], w * a * dir[1]], { color: C.amber, width: 2, head: 6, segments: 1 });
      scene.arrow([x, 0, 0], [x, w * a * perp[0], w * a * perp[1]], { color: C.blue, width: 2, head: 6, segments: 1 });
    }
  },
  readout(p) { const q = pol(p); return [['Share of the electric wave that gets through', q.c * 100, '%'], ['Share of the light energy that gets through', q.I, '%'], ['Angle between the two filters', p.th, 'degrees']]; }
});

/* (g) Young's double slit: bright bands on a screen. */
const slit = p => {
  const lam = p.lam * 1e-9, d = p.d * 1e-6, sp = lam * p.D / d, th1 = Math.asin(Math.min(1, lam / d));
  return { lam, d, sp, th1, win: 60, bands: 2 * Math.floor(60 / (sp * 1000)) + 1, sideOff: sp * 1000 > 60 };
};
L.register('waves', 'double-slit', {
  title: 'Light through two narrow slits',
  intro: 'Light from the left reaches a wall with two narrow slits, then lands on a screen. The ridge on the screen shows how bright each spot is: where the two beams arrive in step it is bright, where they arrive out of step it is dark. The sizes drawn are not to scale; the numbers are.',
  missions: ['q30', 'q31'],
  notice: p => (slit(p).sideOff ? `The bands are now so far apart that the first side band, ${L.format(slit(p).sp * 1000)} mm from the middle, lands beyond the edge of this 120 mm screen: only the middle band is on it. ` : 'The pink lines run from the two slits to the first side band. ')
    + 'Longer-wavelength light, a farther screen or closer slits spreads the bands further apart. Red light makes wider bands than blue.',
  view: { yaw: -2.4, pitch: 0.5, center: [1.2, 0, 0.6], radius: 3.2 },
  controls: [
    { id: 'lam', label: 'Wavelength of the light (nm)', type: 'range', min: 400, max: 700, step: 10, value: 540 },
    { id: 'd', label: 'Gap between the slits (µm)', type: 'range', min: 20, max: 120, step: 5, value: 45 },
    { id: 'D', label: 'Distance to the screen (m)', type: 'range', min: 1, max: 4, step: 0.1, value: 2.3 }
  ],
  build(scene, p) {
    const C = scene.colors, q = slit(p), W = 2, mm = y => y * q.win / W, sg = 0.12 + (p.d - 20) / 100 * 0.5, X = 3;
    scene.box([-0.04, -2.2, 0], [0.04, -sg - 0.04, 1.6], { color: C.slate, alpha: 0.4 });
    scene.box([-0.04, -sg + 0.04, 0], [0.04, sg - 0.04, 1.6], { color: C.slate, alpha: 0.4 });
    scene.box([-0.04, sg + 0.04, 0], [0.04, 2.2, 1.6], { color: C.slate, alpha: 0.4 });
    scene.polygon([[X, -2, 0], [X, 2, 0], [X, 2, 1.6], [X, -2, 1.6]], { color: C.ivory, alpha: 0.18, shade: false });
    poly(scene, sample(-W, W, 160, y => [X, y, 0.15 + 1.2 * Math.pow(Math.cos(Math.PI * mm(y) * 1e-3 / q.sp), 2)]), { color: C.amber, width: 2.5 });
    for (let m = -4; m <= 4; m++) { const y = m * q.sp * 1000 / q.win * W; if (Math.abs(y) <= W) scene.point([X, y, 0.04], { color: C.lime, size: 4 }); }
    scene.arrow([-1.6, 0, 0.8], [-0.1, 0, 0.8], { color: C.cyan, label: 'light', segments: 4 });
    /* The two paths to the first side band, only when that band is on the screen. */
    if (!q.sideOff) {
      const y1 = q.sp * 1000 / q.win * W;
      scene.line([0, -sg, 0.8], [X, y1, 0.8], { color: C.pink, alpha: 0.6, segments: 6 }); scene.line([0, sg, 0.8], [X, y1, 0.8], { color: C.pink, alpha: 0.6, segments: 6 });
    } else scene.label([X, W, 0.15], 'first side band: off the screen', { color: C.pink, size: 11 });
  },
  readout(p) { const q = slit(p); return [['Gap from one bright band to the next', q.sp * 1000, 'mm'], ['Angle of the first bright band', q.th1 / DEG, 'degrees'], ['Bright bands on a 120 mm wide screen', q.bands]]; }
});
})();
