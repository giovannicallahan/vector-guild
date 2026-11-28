/* Electricity and magnetism models for the 3D bench (docs/LABS3D.md). Loaded by realm.html after labs3d.js when the em pack has
   labs: ['concept', 'scene3d']. These are pictures of the formulas the missions teach, not simulations. */
(function () {
'use strict';
const L = window.Labs3D;
if (!L) return;
const K = 8.99e9;            // Coulomb constant, N m² / C²
const MU0_4PI = 1e-7;        // μ0 / 4π, T m / A
const E_CHARGE = 1.602e-19;  // C
const DEG = Math.PI / 180;
const sgn = v => (v > 0 ? 1 : v < 0 ? -1 : 0);
const chargeColor = (scene, q) => (q > 0 ? scene.colors.pink : q < 0 ? scene.colors.cyan : scene.colors.muted);
const chargeText = q => (q > 0 ? '+' : q < 0 ? '−' : '') + Math.abs(q) + ' µC';

/* (a) Coulomb's law: two point charges on a line. */
L.register('em', 'two-charges', {
  title: 'The push or pull between two charges',
  intro: 'Two point charges sit on a line. Pink balls are positive, blue balls are negative. The arrows show the force each charge feels from the other. This is a picture of Coulomb\'s law, not a simulation.',
  missions: ['q02', 'q04'],
  view: { yaw: -1.35, pitch: 0.45, center: [0, 0, 0.3], radius: 2 },
  controls: [
    { id: 'q1', label: 'Left charge (µC)', type: 'range', min: -6, max: 6, step: 0.5, value: 3.5 },
    { id: 'q2', label: 'Right charge (µC)', type: 'range', min: -6, max: 6, step: 0.5, value: -2.5 },
    { id: 'd', label: 'Distance between them (m)', type: 'range', min: 0.3, max: 2.4, step: 0.1, value: 0.9 }
  ],
  notice: p => (p.q1 * p.q2 === 0
    ? 'With no charge on one side there is no force at all: both arrows vanish.'
    : (p.q1 * p.q2 > 0 ? 'Charges of the same sign push apart. ' : 'Charges of opposite sign pull together. ') + 'Double the distance and the force drops to a quarter: move the distance slider and watch the force readout.'),
  build(scene, p) {
    const C = scene.colors, f = K * p.q1 * p.q2 * 1e-12 / (p.d * p.d), h = p.d / 2;
    const len = Math.abs(f) / (Math.abs(f) + 0.1) * 0.65, push = f > 0 ? 1 : -1;
    /* A ruler along the line, marked every 0.5 m, as long as the widest setting needs. */
    scene.line([-1.9, 0, 0], [1.9, 0, 0], { color: C.grid, width: 1.5, segments: 4 });
    for (let x = -1.5; x <= 1.51; x += 0.5) scene.line([x, 0, 0], [x, 0, 0.06], { color: C.grid, width: 1, segments: 1 });
    scene.line([-h, 0, 0], [h, 0, 0], { color: C.muted, dash: [4, 4] });
    scene.point([-h, 0, 0], { color: chargeColor(scene, p.q1), size: 9 });
    scene.point([h, 0, 0], { color: chargeColor(scene, p.q2), size: 9 });
    /* Charge names below the line, so they never cover the force arrows above it. */
    scene.label([-h, 0, 0], chargeText(p.q1), { color: chargeColor(scene, p.q1), dx: -24, dy: 22, priority: 2 });
    scene.label([h, 0, 0], chargeText(p.q2), { color: chargeColor(scene, p.q2), dx: -24, dy: 22, priority: 2 });
    if (f !== 0) {
      scene.arrow([-h, 0, 0.25], [-h - push * len, 0, 0.25], { color: C.amber, label: 'force on left' });
      scene.arrow([h, 0, 0.6], [h + push * len, 0, 0.6], { color: C.lime, label: 'force on right' });
    }
  },
  readout(p) {
    const f = K * Math.abs(p.q1 * p.q2) * 1e-12 / (p.d * p.d);
    return [['Force on each charge', f, 'newtons'], ['Force if the distance were doubled', f / 4, 'newtons'], ['Field of the left charge at the right one', K * Math.abs(p.q1) * 1e-6 / (p.d * p.d), 'newtons per coulomb']];
  }
});

/* (b) Field arrows around two charges (superposition, dipole). */
const fieldAt = (p, x, y) => {
  let ex = 0, ey = 0, h = p.s / 2;
  for (const [q, cx] of [[p.q1, -h], [p.q2, h]]) {
    const dx = x - cx, dy = y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2);
    if (r < 1e-9) continue;
    ex += K * q * 1e-6 * dx / (r2 * r); ey += K * q * 1e-6 * dy / (r2 * r);
  }
  return [ex, ey];
};
L.register('em', 'field-two-charges', {
  title: 'Field arrows around two charges',
  intro: 'Each small arrow shows which way a positive test charge would be pushed at that spot. The field of two charges is the sum of the two single-charge fields. Try equal and opposite charges to see a dipole. A picture of the formulas, not a simulation.',
  missions: ['q03', 'q06'],
  view: { yaw: -Math.PI / 2, pitch: 1.15, center: [0, 0, 0], radius: 2.2 },
  controls: [
    { id: 'q1', label: 'Left charge (µC)', type: 'range', min: -4, max: 4, step: 0.5, value: 2.5 },
    { id: 'q2', label: 'Right charge (µC)', type: 'range', min: -4, max: 4, step: 0.5, value: -1.5 },
    { id: 's', label: 'Gap between the charges (m)', type: 'range', min: 0.6, max: 2, step: 0.1, value: 1.3 }
  ],
  notice: p => p.q1 === 0 && p.q2 === 0
    ? 'With no charge on either side there is no field anywhere: no arrows, and the field at the probe has no direction.'
    : 'Arrows point away from a positive charge and toward a negative one, and they are brightest close to a charge. The amber arrow at the probe is the sum of the two single-charge fields there; its size and direction are in the readout.',
  build(scene, p) {
    const C = scene.colors, h = p.s / 2, L0 = 0.34;
    /* Seen from above. Every arrow has the same length and shows only the direction; a brighter arrow is a stronger field. */
    scene.surface((u, v) => [u, v, -0.02], { u: [-1.95, 1.95], v: [-1.4, 1.4], nu: 4, nv: 4, color: C.slate, alpha: 0.3, shade: false });
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) {
      const x = i * 0.55, y = j * 0.55;
      if (Math.hypot(x + h, y) < 0.28 || Math.hypot(x - h, y) < 0.28) continue;
      const [ex, ey] = fieldAt(p, x, y), m = Math.hypot(ex, ey);
      if (m < 1) continue;
      const dx = ex / m * L0 / 2, dy = ey / m * L0 / 2;
      scene.arrow([x - dx, y - dy, 0], [x + dx, y + dy, 0], { color: C.teal, head: 7, width: 1.8, alpha: 0.3 + 0.7 * m / (m + 20000), segments: 1 });
    }
    scene.point([-h, 0, 0], { color: chargeColor(scene, p.q1), size: 9, label: chargeText(p.q1) });
    scene.point([h, 0, 0], { color: chargeColor(scene, p.q2), size: 9, label: chargeText(p.q2) });
    const [px, py] = fieldAt(p, 0.3, 1), pm = Math.hypot(px, py);
    if (pm > 1) scene.arrow([0.3, 1, 0], [0.3 + px / pm * 0.5, 1 + py / pm * 0.5, 0], { color: C.amber, segments: 1 });
    scene.point([0.3, 1, 0], { color: C.amber, size: 6, label: 'probe' });
  },
  readout(p) {
    const [ex, ey] = fieldAt(p, 0.3, 1), m = Math.hypot(ex, ey);
    return [['Net charge of the pair', p.q1 + p.q2, 'µC'], ['Field at the probe', m, 'newtons per coulomb'], ['Field direction at the probe (from the x axis)', m < 1e-9 ? null : Math.atan2(ey, ex) / DEG, 'degrees', 'none: there is no field here']];
  }
});

/* (c) Potential as a height surface over a plane. */
/* One charge's potential at (x, y), in volts. Exactly at a (non-zero) charge it has no finite value: null. */
const onePot = (q, cx, x, y) => { const r = Math.hypot(x - cx, y); return q === 0 ? 0 : r < 1e-6 ? null : K * q * 1e-6 / r; };
const pots = (p, x, y) => { const a = onePot(p.q1, -0.8, x, y), b = onePot(p.q2, 0.8, x, y); return { a, b, total: a === null || b === null ? null : a + b }; };
/* For the sheet: the total, with a charge's own spot taken as an endless hill or well (the sheet caps it). */
const potAt = (p, x, y) => { const v = pots(p, x, y); if (v.total !== null) return v.total; const q = v.a === null ? p.q1 : p.q2; return q > 0 ? Infinity : -Infinity; };
const atCharge = p => pots(p, p.px, p.py).total === null;
L.register('em', 'potential-surface', {
  title: 'Potential as a hill or a well',
  intro: 'The sheet\'s height shows the electric potential at each spot on the floor: a hill around a positive charge, a well around a negative one. Heights are squashed so very tall peaks stay on screen; the readout is exact. A picture, not a simulation.',
  missions: ['q12', 'q14'],
  view: { yaw: 0.7, pitch: 0.5, center: [0, 0, 0], radius: 3.1 },
  controls: [
    { id: 'q1', label: 'Left charge (µC)', type: 'range', min: -4, max: 4, step: 0.5, value: 3 },
    { id: 'q2', label: 'Right charge (µC)', type: 'range', min: -4, max: 4, step: 0.5, value: 1 },
    { id: 'px', label: 'Marker, x position (m)', type: 'range', min: -1.8, max: 1.8, step: 0.1, value: 0.3 },
    { id: 'py', label: 'Marker, y position (m)', type: 'range', min: -1.8, max: 1.8, step: 0.1, value: 0.7 }
  ],
  notice: p => atCharge(p)
    ? 'The marker sits right on a charge. There the potential has no value: it grows without limit as you come closer, so the readout cannot give a number and the sheet is cut off at its top (or bottom) height. Move the marker off the charge.'
    : 'Potentials add as plain numbers, point by point: the sheet over two charges is the sum of two hills or wells. Where it is high, a positive charge would roll away; where it is low, it would roll in.',
  build(scene, p) {
    /* Heights are squashed (tanh), so a charge's endless peak is capped at 1.4 units. */
    const C = scene.colors, z = (x, y) => 1.4 * Math.tanh(potAt(p, x, y) / 40000);
    scene.axes({ size: 2.2 });
    scene.surface((u, v) => [u, v, z(u, v)], { u: [-2, 2], v: [-2, 2], nu: 22, nv: 22, color: C.teal, stroke: C.bg, strokeAlpha: 0.4 });
    scene.point([-0.8, 0, z(-0.8, 0.02)], { color: chargeColor(scene, p.q1), size: 5, label: chargeText(p.q1) });
    scene.point([0.8, 0, z(0.8, 0.02)], { color: chargeColor(scene, p.q2), size: 5, label: chargeText(p.q2) });
    scene.line([p.px, p.py, 0], [p.px, p.py, z(p.px, p.py)], { color: C.muted, dash: [4, 4], segments: 6 });
    scene.point([p.px, p.py, z(p.px, p.py)], { color: C.amber, size: 6, label: atCharge(p) ? 'marker (on a charge)' : 'marker' });
  },
  readout(p) {
    const v = pots(p, p.px, p.py), kv = x => x === null ? null : x / 1000, HERE = 'undefined at the charge';
    return [['Potential from the left charge', kv(v.a), 'kilovolts', HERE], ['Potential from the right charge', kv(v.b), 'kilovolts', HERE], ['Total potential at the marker', kv(v.total), 'kilovolts', HERE]];
  }
});

/* (d) Uniform field between parallel plates. */
L.register('em', 'parallel-plates', {
  title: 'The even field between two plates',
  intro: 'A battery holds the top plate at a higher voltage than the bottom plate. Between them the field arrows are all the same: it points from high voltage to low and does not change from place to place. A picture of V = E × d, not a simulation.',
  missions: ['q15', 'q16'],
  view: { yaw: 0.6, pitch: 0.35, center: [0, 0, 1], radius: 2.6 },
  controls: [
    { id: 'v', label: 'Battery voltage (volts)', type: 'range', min: 2, max: 12, step: 0.5, value: 7.5 },
    { id: 'd', label: 'Gap between the plates (cm)', type: 'range', min: 1, max: 4.5, step: 0.5, value: 3.5 },
    { id: 'h', label: 'Test charge height above the bottom plate (fraction of the gap)', type: 'range', min: 0, max: 1, step: 0.1, value: 0.4 },
    { id: 'q', label: 'Test charge (nC)', type: 'range', min: -4, max: 4, step: 1, value: 3 }
  ],
  notice: 'Squeeze the gap and the field gets stronger for the same voltage. Moving the test charge up raises its potential in even steps, and the force on it never changes with height: that is what "uniform" means.',
  build(scene, p) {
    const C = scene.colors, gap = p.d * 0.38, e = p.v / (p.d / 100), len = Math.min(gap * 0.7, 0.3 + 0.45 * e / (e + 600));
    scene.axes({ size: 1.2 });
    scene.surface((u, v) => [u, v, 0], { u: [-1.2, 1.2], v: [-1.2, 1.2], nu: 4, nv: 4, color: C.cyan, alpha: 0.6, shade: false });
    scene.surface((u, v) => [u, v, gap], { u: [-1.2, 1.2], v: [-1.2, 1.2], nu: 4, nv: 4, color: C.pink, alpha: 0.6, shade: false });
    scene.label([-1.2, -1.2, gap], '+ (high voltage)', { color: C.pink });
    /* A centimetre ruler at the back corner, tall enough for the widest gap. */
    scene.line([-1.2, 1.2, 0], [-1.2, 1.2, 4.6 * 0.38], { color: C.grid, width: 1.5, segments: 2 });
    for (let k = 1; k <= 4; k++) scene.line([-1.2, 1.2, k * 0.38], [-1.08, 1.2, k * 0.38], { color: C.grid, width: 1, segments: 1 });
    scene.label([-1.2, -1.2, 0], '− (low voltage)', { color: C.cyan });
    for (const x of [-0.8, 0, 0.8]) for (const y of [-0.8, 0, 0.8]) {
      const z0 = gap / 2 + len / 2;
      scene.arrow([x, y, z0], [x, y, z0 - len], { color: C.teal, head: 8, width: 2 });
    }
    const zq = p.h * gap, F = p.q === 0 ? 0 : sgn(p.q) * -1 * Math.min(0.6, 0.2 + Math.abs(p.q) * 0.1);
    scene.point([1.0, 0.9, zq], { color: chargeColor(scene, p.q), size: 8, label: 'test charge' });
    if (F) scene.arrow([1.0, 0.9, zq], [1.0, 0.9, zq + F], { color: C.amber, label: 'force' });
  },
  readout(p) {
    const e = p.v / (p.d / 100);
    return [['Field between the plates', e, 'volts per metre'], ['Potential at the test charge', p.v * p.h, 'volts'], ['Force on the test charge', p.q * e, 'nanonewtons (negative = pushed up)']];
  }
});

/* (e) Magnetic field around a straight current-carrying wire. */
L.register('em', 'wire-field', {
  title: 'Magnetic field circling a straight wire',
  intro: 'A long straight wire carries current along the z axis (up on the screen). The field loops around the wire in circles, never towards or away from it. Point your right thumb along the current and your fingers curl the way the arrows go. A picture of B = μ0 I ÷ 2πr, not a simulation.',
  missions: ['q33'],
  view: { yaw: 0.6, pitch: 0.55, center: [0, 0, 0], radius: 2.6 },
  controls: [
    { id: 'i', label: 'Current (amps)', type: 'range', min: 1, max: 20, step: 1, value: 7 },
    { id: 'r', label: 'Distance from the wire (cm)', type: 'range', min: 1, max: 10, step: 1, value: 4 },
    { id: 'dir', label: 'Current flows', type: 'select', value: 'up', options: [{ value: 'up', label: 'up (+z)' }, { value: 'down', label: 'down (−z)' }] }
  ],
  notice: 'Double the current and the field doubles; double the distance and it halves. Reverse the current and every arrow turns round.',
  build(scene, p) {
    const C = scene.colors, up = p.dir === 'up' ? 1 : -1, R = p.r * 0.12, b = 2 * MU0_4PI * p.i / (p.r / 100), len = 0.7 * b / (b + 5e-5);
    scene.axes({ size: 1.2 });
    /* A faint ring 10 cm out (the largest setting), so the view holds every distance. */
    scene.surface((u) => [1.2 * Math.cos(u), 1.2 * Math.sin(u), -0.6], { u: [0, 2 * Math.PI], v: [0, 1], nu: 36, nv: 1, wire: true, color: C.grid, alpha: 0.6 });
    scene.arrow([0, 0, up > 0 ? -1.3 : 1.3], [0, 0, up > 0 ? 1.3 : -1.3], { color: C.amber, width: 4, label: 'current I' });
    for (const k of [0, 0.5, 1]) {
      const zz = -0.6 + k * 1.2;
      scene.surface((u) => [R * Math.cos(u), R * Math.sin(u), zz], { u: [0, 2 * Math.PI], v: [0, 1], nu: 36, nv: 1, wire: true, color: C.muted, alpha: 0.5 });
    }
    for (let a = 0; a < 4; a++) {
      const t = a * Math.PI / 2 + 0.4, tx = -Math.sin(t) * up, ty = Math.cos(t) * up, x = R * Math.cos(t), y = R * Math.sin(t);
      scene.arrow([x, y, 0], [x + tx * len, y + ty * len, 0], { color: C.lime, label: a === 0 ? 'B' : undefined });
    }
  },
  readout(p) {
    const b = 2 * MU0_4PI * p.i / (p.r / 100);
    return [['Field strength at that distance', b * 1e6, 'microtesla'], ['Field at twice the distance', b * 5e5, 'microtesla'], ['Length of one loop at that distance', 2 * Math.PI * p.r, 'centimetres']];
  }
});

/* (f) Force on a moving charge: F = qvB sin(theta). */
L.register('em', 'magnetic-force', {
  title: 'Force on a moving charge in a magnetic field',
  intro: 'The blue arrow is a magnetic field pointing up. The green arrow is the velocity of a positive charge, tilted by an angle you choose. The amber arrow is the force: always at right angles to both. A current in a wire is just many moving charges, so the same picture shows the push on a wire. Not a simulation.',
  missions: ['q30', 'q32'],
  view: { yaw: -0.55, pitch: 0.35, center: [0, 0, 0.4], radius: 1.8 },
  animate: { control: 'theta', seconds: 6 },
  controls: [
    { id: 'v', label: 'Speed (million metres per second)', type: 'range', min: 1, max: 10, step: 0.5, value: 4.5 },
    { id: 'b', label: 'Field strength (tesla)', type: 'range', min: 0.1, max: 2, step: 0.1, value: 0.8 },
    { id: 'theta', label: 'Angle between velocity and field (degrees)', type: 'range', min: 0, max: 180, step: 5, value: 50 },
    { id: 'sign', label: 'Charge', type: 'select', value: 'pos', options: [{ value: 'pos', label: 'Positive' }, { value: 'neg', label: 'Negative' }] }
  ],
  notice: 'The force is zero when the charge moves along the field (angle 0 or 180) and biggest at 90. A negative charge feels the force the opposite way.',
  build(scene, p) {
    const C = scene.colors, t = p.theta * DEG, s = p.sign === 'pos' ? 1 : -1, f = E_CHARGE * p.v * 1e6 * p.b * Math.sin(t) * 1e12, vl = 0.15 * p.v;
    for (const [x, y] of [[-0.9, 0.7], [0.9, 0.7], [-0.9, -0.7], [0.9, -0.7]]) scene.arrow([x, y, -0.6], [x, y, 1.2], { color: C.blue, alpha: 0.45, width: 1.5, head: 8 });
    scene.arrow([0, 0, 0], [0, 0, 1.3], { color: C.blue, label: 'field B' });
    scene.arrow([0, 0, 0], [vl * Math.sin(t), 0, vl * Math.cos(t)], { color: C.lime, label: 'velocity v' });
    if (f > 1e-9) scene.arrow([0, 0, 0], [0, -s * 1.1 * f / (f + 0.2), 0], { color: C.amber, label: 'force F' });
    scene.point([0, 0, 0], { color: s > 0 ? C.pink : C.cyan, size: 7 });
  },
  readout(p) {
    const t = p.theta * DEG;
    return [['Force on the charge', E_CHARGE * p.v * 1e6 * p.b * Math.sin(t) * 1e12, 'piconewtons'], ['Part of the speed across the field (v sin θ)', p.v * Math.sin(t), 'million metres per second'], ['Sine of the angle', Math.sin(t)]];
  }
});

/* (g) Magnetic flux through a tilting loop. */
L.register('em', 'flux-loop', {
  title: 'Flux through a tilting loop',
  intro: 'Blue arrows show a steady magnetic field pointing along x. The flat square loop can tilt. Flux counts how much field passes through the loop: most when it faces the field, none when it is edge-on. Spinning a loop makes this number rise and fall, which is how a generator works. A picture, not a simulation.',
  missions: ['q35', 'q36'],
  view: { yaw: -1.0, pitch: 0.35, center: [0, 0, 0], radius: 2.1 },
  animate: { control: 'angle', seconds: 6 },
  controls: [
    { id: 'b', label: 'Field strength (tesla)', type: 'range', min: 0.1, max: 1, step: 0.05, value: 0.65 },
    { id: 'a', label: 'Loop area (square centimetres)', type: 'range', min: 10, max: 100, step: 5, value: 55 },
    { id: 'angle', label: 'Angle between the loop\'s facing direction and the field (degrees)', type: 'range', min: 0, max: 180, step: 5, value: 65 }
  ],
  notice: 'Flux is biggest when the loop faces the field (angle 0), shrinks as it tilts, is zero edge-on (90), and turns negative past that because the field now enters from the other face.',
  build(scene, p) {
    const C = scene.colors, t = p.angle * DEG, s = Math.sqrt(p.a) / 10, nx = Math.cos(t), nz = Math.sin(t), ux = -Math.sin(t), uz = Math.cos(t);
    scene.axes({ size: 1.2 });
    for (const y of [-0.8, 0, 0.8]) for (const z of [-0.5, 0.5]) scene.arrow([-1.5, y, z], [-1.5 + 1.1 + 1.4 * p.b, y, z], { color: C.blue, head: 7, width: 1.8, alpha: 0.7 });
    const c = (a, b) => [a * s / 2 * ux, b * s / 2, a * s / 2 * uz];
    scene.polygon([c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)], { color: C.amber, alpha: 0.65, stroke: C.ivory, shade: false });
    scene.arrow([0, 0, 0], [nx * 0.9, 0, nz * 0.9], { color: C.lime, label: 'facing' });
  },
  readout(p) {
    const t = p.angle * DEG;
    return [['Magnetic flux through the loop', p.b * p.a * 1e-4 * Math.cos(t) * 1000, 'milliwebers'], ['Cosine of the angle', Math.cos(t)], ['Area facing the field', p.a * Math.abs(Math.cos(t)), 'square centimetres']];
  }
});
})();
