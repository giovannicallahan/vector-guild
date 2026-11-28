/* Mechanics models for the 3D bench (docs/LABS3D.md). Loaded by realm.html after labs3d.js when the mech pack has
   labs: ['concept', 'scene3d']. These are illustrations of the maths: every position and arrow comes from the closed-form
   formulas the missions teach (no physics engine, no air drag). z is up. Defaults are the model's own numbers.
   Framing: the view fits the first drawing, so each model draws a few faint guides (rulers, a track, a wheel) as big
   as its sliders can reach; the subject then fills the canvas and stays inside it at every slider end. */
(function () {
'use strict';
const L = window.Labs3D;
if (!L) return;
const D = Math.PI / 180, G = 9.8;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
/* A circle (or arc) on the floor or in any plane: centre c, unit directions e1, e2, radius r, from angle a0 to a1. */
const arc = (scene, c, e1, e2, r, a0, a1, style, n) => {
  n = n || 32; let prev = null;
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, q = add(c, add(mul(e1, r * Math.cos(a)), mul(e2, r * Math.sin(a))));
    if (prev) scene.line(prev, q, Object.assign({ segments: 1 }, style)); prev = q;
  }
  return prev;
};
/* A box with edges along the unit directions u, v, w (half sizes hu, hv, hw) about centre c. */
const obox = (scene, c, u, v, w, hu, hv, hw, style) => {
  const P = (a, b, d) => add(c, add(mul(u, a * hu), add(mul(v, b * hv), mul(w, d * hw))));
  [[P(-1, -1, -1), P(1, -1, -1), P(1, 1, -1), P(-1, 1, -1)], [P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)],
   [P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1)], [P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1)],
   [P(-1, -1, -1), P(-1, 1, -1), P(-1, 1, 1), P(-1, -1, 1)], [P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1)]].forEach(f => scene.polygon(f, style));
};
/* Axes with their own extents (scene.axes is symmetric, which wastes room on a model that only uses part of space). */
const axes3 = (scene, xr, yr, zr) => {
  const C = scene.colors;
  [[xr, [1, 0, 0], C.x, 'x'], [yr, [0, 1, 0], C.y, 'y'], [zr, [0, 0, 1], C.z, 'z']].forEach(([r, e, color, name]) => {
    if (!r) return;
    scene.line(mul(e, r[0]), mul(e, r[1]), { color, width: 1.5, segments: 6 });
    scene.label(mul(e, r[1] * 1.06), name, { color, size: 14, dx: 2, dy: 4, priority: 0 });
  });
};
const FORMULA = ' The picture is drawn from the formulas, not simulated.';

/* (a) Adding two vectors by components. */
const vecs = p => {
  const A = [p.a * Math.cos(p.alpha * D), p.a * Math.sin(p.alpha * D), p.az];
  const B = [p.b * Math.cos(p.beta * D), p.b * Math.sin(p.beta * D), p.bz];
  const R = add(A, B);
  const flat = Math.hypot(R[0], R[1]) < 1e-9; // the sum points straight up or down (or is zero): no direction on the floor
  return { A, B, R, flat, mag: Math.hypot(R[0], R[1], R[2]), dir: flat ? null : ((Math.atan2(R[1], R[0]) / D) + 360) % 360 };
};
L.register('mech', 'vector-add', {
  title: 'Two arrows added tip to tail',
  intro: 'Two arrows (for example two forces) start at the same point. Slide the second arrow so its tail sits on the first arrow\'s tip: the pink arrow from the start to the far tip is their sum, the resultant.',
  missions: ['q03', 'q04'],
  view: { yaw: -0.45, pitch: 0.45, center: [0, 0, 1], radius: 7 },
  controls: [
    { id: 'a', label: 'Arrow A, length', type: 'range', min: 1, max: 5, step: 0.5, value: 4.5 },
    { id: 'alpha', label: 'Arrow A, direction on the floor from the x axis (degrees)', type: 'range', min: 0, max: 360, step: 5, value: 25 },
    { id: 'az', label: 'Arrow A, rise upward', type: 'range', min: -3, max: 3, step: 0.5, value: 1 },
    { id: 'b', label: 'Arrow B, length', type: 'range', min: 1, max: 5, step: 0.5, value: 3.5 },
    { id: 'beta', label: 'Arrow B, direction on the floor from the x axis (degrees)', type: 'range', min: 0, max: 360, step: 5, value: 115 },
    { id: 'bz', label: 'Arrow B, rise upward', type: 'range', min: -3, max: 3, step: 0.5, value: 2 }
  ],
  notice: p => 'Each arrow splits into an x, a y and a z part (its components). The sum\'s components are just the matching components added; that is why adding vectors is done part by part.'
    + (vecs(p).flat ? ' Here the floor parts cancel, so the sum points straight up or down and has no direction on the floor.' : ''),
  build(scene, p) {
    const v = vecs(p), C = scene.colors, o = [0, 0, 0];
    scene.grid({ size: 4, step: 1 });
    axes3(scene, [-7, 7], [-7, 7.5], [-2, 5]);
    scene.arrow(o, v.B, { color: C.amber, alpha: 0.35, dash: [4, 4] });
    scene.arrow(o, v.A, { color: C.cyan, label: 'A' });
    scene.arrow(v.A, v.R, { color: C.amber });
    scene.label(mul(add(v.A, v.R), 0.5), 'B', { color: C.amber });
    scene.line(v.R, [v.R[0], v.R[1], 0], { color: C.muted, dash: [4, 4] });
    scene.point([v.R[0], v.R[1], 0], { color: C.muted, size: 3 });
    scene.arrow(o, v.R, { color: C.pink, label: 'A + B', width: 3.5 });
  },
  readout(p) {
    const v = vecs(p);
    return [['Sum, x part', v.R[0]], ['Sum, y part', v.R[1]], ['Sum, z part', v.R[2]], ['Length of the sum', v.mag], ['Direction of the sum on the floor', v.dir, 'degrees', 'none: the sum has no floor part']];
  }
});

/* (b) Dot product and the angle between two vectors (seen from above). */
const dot = p => { const c = Math.cos(p.phi * D); return { d: p.a * p.b * c, proj: p.b * c }; };
L.register('mech', 'dot-angle', {
  title: 'The dot product and the angle between two arrows',
  intro: 'Two arrows start at one point, seen from above. The yellow strip on the line of arrow A is the shadow of arrow B falling onto A. The dot product is the length of A times the length of that shadow.',
  missions: ['q05'],
  view: { yaw: -Math.PI / 2, pitch: 1.4, center: [0, 2.5, 0], radius: 5 },
  controls: [
    { id: 'a', label: 'Arrow A, length', type: 'range', min: 1, max: 6, step: 0.5, value: 5.5 },
    { id: 'b', label: 'Arrow B, length', type: 'range', min: 1, max: 6, step: 0.5, value: 3.5 },
    { id: 'phi', label: 'Angle between them (degrees)', type: 'range', min: 0, max: 180, step: 5, value: 65 }
  ],
  notice: 'At 90 degrees the shadow shrinks to nothing and the dot product is zero. Past 90 degrees B leans backwards, the shadow falls behind the start and the dot product turns negative.',
  build(scene, p) {
    const C = scene.colors, c = Math.cos(p.phi * D), s = Math.sin(p.phi * D), B = [p.b * c, p.b * s, 0], pr = [p.b * c, 0, 0];
    scene.line([-6, 0, 0], [6, 0, 0], { color: C.grid, width: 1, segments: 2 });
    scene.line([0, 0, 0], [0, 6, 0], { color: C.grid, width: 1, segments: 2 });
    if (p.phi > 0) arc(scene, [0, 0, 0], [1, 0, 0], [0, 1, 0], 0.9, 0, p.phi * D, { color: C.muted, width: 1.5 }, 24);
    scene.label([1.5 * Math.cos(p.phi * D / 2), 1.5 * Math.sin(p.phi * D / 2), 0], p.phi + '°', { color: C.muted, size: 12, dx: -8, dy: 5 });
    const sh = [pr[0], -0.2, 0];
    scene.line(B, sh, { color: C.muted, dash: [4, 4] });
    scene.line([0, -0.2, 0], sh, { color: C.amber, width: 6, alpha: 0.9 });
    scene.label([pr[0] / 2, -0.2, 0], 'shadow', { color: C.amber, dx: -20, dy: 18 });
    scene.arrow([0, 0, 0], [p.a, 0, 0], { color: C.cyan, label: 'A' });
    scene.arrow([0, 0, 0], B, { color: C.pink, label: 'B' });
  },
  readout(p) { const d = dot(p); return [['Length of the shadow of B on A (negative: behind)', d.proj], ['Dot product A · B', d.d]]; }
});

/* (c) Projectile: closed-form path, time slider. Scale 0.1 world units per metre. */
const K = 0.1;
const proj = p => {
  const th = p.theta * D, vx = p.v * Math.cos(th), vy0 = p.v * Math.sin(th), T = 2 * vy0 / G, landed = p.t >= T;
  /* After landing the ball rests where it came down: no velocity, no arrows. */
  const t = Math.min(p.t, T), vy = landed ? 0 : vy0 - G * t;
  return { vx, vy0, T, t, landed, vxNow: landed ? 0 : vx, x: vx * t, z: landed ? 0 : Math.max(0, vy0 * t - 0.5 * G * t * t), vy, range: vx * T, hmax: vy0 * vy0 / (2 * G) };
};
L.register('mech', 'projectile', {
  title: 'A launch: the path and the two motions inside it',
  intro: 'A ball is launched from the origin. Sideways it keeps a steady speed; up and down it is slowed and then pulled back by gravity (g = 9.8 m/s², no air). The ball is placed by the formulas at the chosen time: a picture of the formula, not a simulation.',
  missions: ['q12', 'q13'],
  view: { yaw: -1.3, pitch: 0.22, center: [4.5, 0, 1.5], radius: 5 },
  animate: { control: 't', seconds: 6 },
  controls: [
    { id: 'v', label: 'Launch speed (m/s)', type: 'range', min: 5, max: 30, step: 1, value: 23 },
    { id: 'theta', label: 'Launch angle above the ground (degrees)', type: 'range', min: 5, max: 85, step: 1, value: 37 },
    { id: 't', label: 'Time since launch (s)', type: 'range', min: 0, max: 6.5, step: 0.1, value: 1.7 }
  ],
  notice: p => { const r = proj(p); return r.landed
    ? `The flight is over: the ball landed after ${L.format(r.T)} s and now rests where it came down, so it has no velocity and no arrows. Move the time below ${L.format(r.T)} s to see it in the air.`
    : 'The orange arrow is the velocity. Its sideways part (cyan) never changes during the flight; its upward part (lime) shrinks, is zero at the top of the path and then points down.'; },
  build(scene, p) {
    const r = proj(p), C = scene.colors, T = r.T;
    /* Rulers: 0 to 90 m along the ground, 0 to 30 m up, ticks every 10 m. */
    scene.line([0, 0, 0], [9, 0, 0], { color: C.muted, width: 1.5, segments: 2 });
    scene.line([0, 0, 0], [0, 0, 3], { color: C.muted, width: 1, segments: 2 });
    for (let m = 10; m <= 90; m += 10) scene.line([m * K, 0, 0], [m * K, 0, 0.12], { color: C.muted, width: 1, segments: 1 });
    for (let m = 10; m <= 30; m += 10) scene.line([0, 0, m * K], [0.12, 0, m * K], { color: C.muted, width: 1, segments: 1 });
    scene.label([9, 0, 0], '90 m', { color: C.muted, size: 11, dx: -14, dy: 14 });
    scene.label([0, 0, 3], '30 m up', { color: C.muted, size: 11 });
    let prev = [0, 0, 0];
    for (let i = 1; i <= 40; i++) {
      const t = T * i / 40, q = [r.vx * t * K, 0, Math.max(0, r.vy0 * t - 0.5 * G * t * t) * K];
      scene.line(prev, q, { color: C.teal, width: 2, segments: 1 }); prev = q;
    }
    const pos = [r.x * K, 0, r.z * K], s = 0.11;
    scene.line(pos, [pos[0], 0, 0], { color: C.muted, dash: [4, 4] });
    scene.point([r.range * K, 0, 0], { color: C.muted, size: 4, label: 'lands' });
    if (!r.landed) {
      scene.arrow(pos, add(pos, [r.vx * s, 0, 0]), { color: C.cyan, alpha: 0.85 });
      scene.arrow(pos, add(pos, [0, 0, r.vy * s]), { color: C.lime, alpha: 0.85 });
      scene.arrow(pos, add(pos, [r.vx * s, 0, r.vy * s]), { color: C.amber, label: 'velocity' });
    }
    scene.point(pos, { color: C.pink, size: 6, label: r.landed ? 'ball (landed)' : 'ball' });
  },
  readout(p) {
    const r = proj(p);
    return [['Distance along the ground now', r.x, 'm'], ['Height now', r.z, 'm'], ['Sideways speed now (0 once landed)', r.vxNow, 'm/s'], ['Upward speed now (negative: falling; 0 once landed)', r.vy, 'm/s'],
      ['Total flight time', r.T, 's'], ['Highest point of the whole flight', r.hmax, 'm'], ['Range (where it lands)', r.range, 'm']];
  }
});

/* (d) Uniform circular motion and centripetal force. Scale 0.5 world units per metre. */
const circ = p => {
  const w = p.v / p.r, ang = w * p.t, ac = p.v * p.v / p.r;
  return { w, ang, ac, T: 2 * Math.PI * p.r / p.v, F: p.m * ac, pos: [p.r * Math.cos(ang), p.r * Math.sin(ang), 0] };
};
L.register('mech', 'circle', {
  title: 'Going round a circle: velocity along, pull inward',
  intro: 'A body moves round a circle at a steady speed. Its velocity (orange) always points along the circle, so its direction keeps changing. That change needs an inward pull (pink) towards the centre.' + FORMULA,
  missions: ['q14', 'q24'],
  view: { yaw: 0.65, pitch: 0.95, center: [0, 0, 0], radius: 4.5 },
  animate: { control: 't', seconds: 8 },
  controls: [
    { id: 'r', label: 'Radius of the circle (m)', type: 'range', min: 4, max: 8, step: 0.5, value: 6.5 },
    { id: 'v', label: 'Speed (m/s)', type: 'range', min: 2, max: 14, step: 0.5, value: 7.5 },
    { id: 'm', label: 'Mass (kg)', type: 'range', min: 1, max: 20, step: 1, value: 3 },
    { id: 't', label: 'Time (s)', type: 'range', min: 0, max: 10, step: 0.1, value: 1.3 }
  ],
  notice: 'Speed stays the same but the orange arrow keeps turning. Doubling the speed makes the inward pull four times as strong; a smaller circle at the same speed needs a stronger pull.',
  build(scene, p) {
    const c = circ(p), C = scene.colors, k = 0.5, o = [0, 0, 0], q = mul(c.pos, k);
    arc(scene, o, [1, 0, 0], [0, 1, 0], 4.4, 0, 2 * Math.PI, { color: C.grid, width: 1 }, 48);
    arc(scene, o, [1, 0, 0], [0, 1, 0], p.r * k, 0, 2 * Math.PI, { color: C.teal }, 48);
    const ux = Math.cos(c.ang), uy = Math.sin(c.ang);
    scene.line(o, q, { color: C.muted, dash: [4, 4] });
    scene.point(o, { color: C.muted, size: 3, label: 'centre' });
    scene.arrow(q, add(q, [-ux * c.ac * 0.1, -uy * c.ac * 0.1, 0]), { color: C.pink, label: 'inward pull' });
    scene.arrow(q, add(q, [-uy * p.v * 0.2, ux * p.v * 0.2, 0]), { color: C.amber, label: 'velocity' });
    scene.point(q, { color: C.lime, size: 6 });
  },
  readout(p) {
    const c = circ(p);
    return [['Time for one lap', c.T, 's'], ['Turning rate', c.w, 'rad/s'], ['Inward acceleration', c.ac, 'm/s²'], ['Inward force on the body', c.F, 'N'], ['Angle gone round', (c.ang / D) % 360, 'degrees']];
  }
});

/* (e) Forces on a block on a ramp. The ramp is at most 6 m long and 4 m high; forces at 0.022 world units per newton. */
const ramp = p => {
  const th = p.th * D, W = p.m * G, par = W * Math.sin(th), N = W * Math.cos(th), maxS = p.mu * N;
  const slides = par > maxS + 1e-9, fr = slides ? maxS : par, net = par - fr, acc = net / p.m;
  /* The block starts 0.7 m from the top and can slide until it is 0.6 m from the bottom; there it stops. */
  const Lr = Math.min(6, 4 / Math.sin(th)), d0 = Lr - 0.7, room = d0 - 0.6, free = slides ? 0.5 * acc * p.t * p.t : 0;
  const bottom = slides && free >= room, s = bottom ? room : free;
  return { th, W, par, N, fr, slides, net, acc, s, bottom, room, Lr, d0 };
};
L.register('mech', 'ramp', {
  title: 'Forces on a block on a ramp',
  intro: 'A block rests on a ramp. Gravity pulls straight down (weight, pink). The ramp pushes back at right angles to its surface (normal, cyan) and friction (lime) resists sliding. If friction cannot hold the block, it slides; the time slider shows how far.' + FORMULA,
  missions: ['q21', 'q22'],
  view: { yaw: -1.3, pitch: 0.38, center: [2.5, 0, 1.5], radius: 4 },
  animate: { control: 't', seconds: 5 },
  controls: [
    { id: 'th', label: 'Ramp angle (degrees)', type: 'range', min: 5, max: 60, step: 1, value: 28 },
    { id: 'm', label: 'Mass of the block (kg)', type: 'range', min: 1, max: 12, step: 1, value: 6 },
    { id: 'mu', label: 'Friction coefficient (stickiness)', type: 'range', min: 0, max: 1, step: 0.05, value: 0.3 },
    { id: 't', label: 'Time (s), if it slides', type: 'range', min: 0, max: 3, step: 0.1, value: 0 }
  ],
  notice: p => { const r = ramp(p); return !r.slides ? 'Friction exactly cancels the part of the weight along the ramp (dashed), so the block stays still. Steepen the ramp or lower the stickiness until it lets go.'
    : 'Friction is too weak: the part of the weight along the ramp (dashed) is bigger, so the block slides and the leftover force speeds it up.'
      + (r.bottom ? ` By this time it has slid the whole ${L.format(r.room)} m of the ramp and stopped at the bottom.` : ''); },
  build(scene, p) {
    const r = ramp(p), C = scene.colors, c = Math.cos(r.th), s = Math.sin(r.th), k = 0.019;
    const up = [c, 0, s], n = [-s, 0, c], X = r.Lr * c;
    /* Fixed guides: the ground from 0 to 6 m and a 4 m post, so the frame holds every angle. */
    scene.line([-0.5, 0, 0], [6.3, 0, 0], { color: C.muted, segments: 2 });
    scene.line([6.3, 0, 0], [6.3, 0, 4], { color: C.grid, width: 1, segments: 2 });
    scene.surface((u, v) => [u * r.Lr * c, v, u * r.Lr * s], { u: [0, 1], v: [-0.8, 0.8], nu: 6, nv: 2, color: C.sage, alpha: 0.6 });
    scene.line([X, 0, 0], [X, 0, r.Lr * s], { color: C.muted });
    const d = r.d0 - r.s, h = 0.35, ctr = add(mul(up, d), mul(n, h));
    obox(scene, ctr, up, [0, 1, 0], n, 0.45, 0.4, h, { color: C.amber, alpha: 0.95 });
    const f = add(ctr, mul(n, h + 0.02));
    scene.arrow(ctr, add(ctr, [0, 0, -r.W * k]), { color: C.pink, label: 'weight' });
    scene.arrow(f, add(f, mul(n, r.N * k)), { color: C.cyan, label: 'normal' });
    if (r.fr > 1e-9) scene.arrow(f, add(f, mul(up, r.fr * k)), { color: C.lime, label: 'friction' });
    const g = add(ctr, [0, -0.55, 0]);
    scene.arrow(g, add(g, mul(up, -r.par * k)), { color: C.pink, alpha: 0.7, dash: [4, 4], label: 'along ramp' });
  },
  readout(p) {
    const r = ramp(p);
    return [['Weight', r.W, 'N'], ['Weight along the ramp', r.par, 'N'], ['Weight into the ramp (normal force)', r.N, 'N'], ['Friction acting', r.fr, 'N'],
      ['Leftover force down the ramp', r.net, 'N'], ['Acceleration down the ramp while it slides', r.acc, 'm/s²'], ['Distance slid so far', r.s, 'm']];
  }
});

/* (f) Torque as a cross product, and rotation from it. Scale 3 world units per metre of arm. */
const tq = p => {
  const ph = p.phi * D, Fy = p.F * Math.sin(ph), Fx = p.F * Math.cos(ph), tau = p.r * Fy;
  return { ph, Fx, Fy, tau, alpha: tau / p.I };
};
L.register('mech', 'torque', {
  title: 'Torque: a push on a wrench',
  intro: 'A wrench turns a wheel about the grey pivot. You push at its far end (pink arrow). Only the part of the push at right angles to the wrench (dashed) turns it. The torque is drawn as the cyan arrow along the turning axis, pointing up for an anticlockwise turn seen from above.' + FORMULA,
  missions: ['q37'],
  view: { yaw: -0.75, pitch: 0.8, center: [0.8, 0.8, 0.8], radius: 3.6 },
  controls: [
    { id: 'r', label: 'Length of the wrench (m)', type: 'range', min: 0.2, max: 1, step: 0.05, value: 0.65 },
    { id: 'F', label: 'Push (N)', type: 'range', min: 5, max: 60, step: 1, value: 34 },
    { id: 'phi', label: 'Angle of the push from the wrench (degrees)', type: 'range', min: 0, max: 180, step: 5, value: 70 },
    { id: 'I', label: 'How hard the wheel is to spin (kg·m²)', type: 'range', min: 0.5, max: 10, step: 0.5, value: 3.5 }
  ],
  notice: 'A push straight along the wrench (0 or 180 degrees) does nothing; at 90 degrees the whole push turns it. A longer wrench or a bigger push gives more torque, and the same torque spins a harder-to-spin wheel more slowly.',
  build(scene, p) {
    const t = tq(p), C = scene.colors, R = p.r * 3, k = 0.04, o = [0, 0, 0];
    arc(scene, o, [1, 0, 0], [0, 1, 0], 3.6, 0, 2 * Math.PI, { color: C.grid, width: 1 }, 48);
    arc(scene, o, [1, 0, 0], [0, 1, 0], R, 0, 2 * Math.PI, { color: C.slate, width: 1.5 }, 40);
    scene.line(o, [R, 0, 0], { color: C.ivory, width: 6 });
    const tip = [R, 0, 0];
    if (t.Fy > 1e-9) scene.arrow(tip, add(tip, [0, t.Fy * k, 0]), { color: C.pink, alpha: 0.5, dash: [4, 4] });
    scene.arrow(tip, add(tip, [t.Fx * k, t.Fy * k, 0]), { color: C.pink, label: 'push' });
    if (t.tau > 1e-9) { const e = arc(scene, [0, 0, 0.05], [1, 0, 0], [0, 1, 0], 0.55, 0.3, 1.9, { color: C.cyan, width: 2 }, 12); scene.arrow(e, add(e, [-0.12, -0.04, 0]), { color: C.cyan, head: 9 }); }
    scene.arrow(o, [0, 0, t.tau * 0.07], { color: C.cyan, label: 'torque', width: 3.5 });
    scene.point(o, { color: C.muted, size: 6 });
  },
  readout(p) {
    const t = tq(p);
    return [['Part of the push that turns', t.Fy, 'N'], ['Torque', t.tau, 'N·m'], ['Spin-up rate (torque ÷ hardness)', t.alpha, 'rad/s²']];
  }
});

/* (g) Two carts colliding on a line: momentum before and after. Scale 0.4 world units per metre. */
const T0 = -1.5, GAP = 1; // the time slider's start; if the carts never meet, their faces are GAP m apart then
const col = p => {
  const hit = p.u1 > p.u2, M = p.m1 + p.m2;
  let v1 = p.u1, v2 = p.u2;
  if (hit) {
    if (p.kind === 'stick') { v1 = v2 = (p.m1 * p.u1 + p.m2 * p.u2) / M; }
    else { v1 = ((p.m1 - p.m2) * p.u1 + 2 * p.m2 * p.u2) / M; v2 = ((p.m2 - p.m1) * p.u2 + 2 * p.m1 * p.u1) / M; }
  }
  /* Positions of the facing sides. Carts that meet touch at x = 0 at time 0. Carts that never meet start GAP apart at
     the start of the slider and the gap only grows, so they never pass through each other. */
  const t = p.t, at = (u1, u2, v1, v2, tt) => hit ? (tt < 0 ? [u1 * tt, u2 * tt] : [v1 * tt, v2 * tt]) : [-GAP / 2 + u1 * (tt - T0), GAP / 2 + u2 * (tt - T0)];
  const [x1, x2] = at(p.u1, p.u2, v1, v2, t);
  /* Metres to world units: as large as fits the rail at both ends of the time slider. */
  const reach = Math.max(1, ...[T0, -T0].flatMap(tt => at(p.u1, p.u2, v1, v2, tt).map(Math.abs)));
  return { hit, v1, v2, t, x1, x2, gap: x2 - x1, k: Math.min(0.4, 5.2 / reach), pb: p.m1 * p.u1 + p.m2 * p.u2, pa: p.m1 * v1 + p.m2 * v2,
    keb: 0.5 * p.m1 * p.u1 * p.u1 + 0.5 * p.m2 * p.u2 * p.u2, kea: 0.5 * p.m1 * v1 * v1 + 0.5 * p.m2 * v2 * v2 };
};
L.register('mech', 'collision', {
  title: 'Two carts collide: momentum before and after',
  intro: 'Two carts run along a rail. The arrows above them show momentum (mass times velocity; to the right is positive). Slide the time from before the bump (negative) to after it (positive). Choose whether they bounce off each other or stick together.' + FORMULA,
  missions: ['q32', 'q33'],
  view: { yaw: -1.4, pitch: 0.45, center: [0, 0, 0.8], radius: 5 },
  animate: { control: 't', seconds: 6 },
  controls: [
    { id: 'kind', label: 'The carts', type: 'select', value: 'bounce', options: [{ value: 'bounce', label: 'bounce off perfectly (elastic)' }, { value: 'stick', label: 'stick together' }] },
    { id: 'm1', label: 'Mass of the left cart (kg)', type: 'range', min: 1, max: 10, step: 0.5, value: 3.5 },
    { id: 'u1', label: 'Velocity of the left cart before (m/s, + is to the right)', type: 'range', min: -4, max: 6, step: 0.5, value: 4.5 },
    { id: 'm2', label: 'Mass of the right cart (kg)', type: 'range', min: 1, max: 10, step: 0.5, value: 2 },
    { id: 'u2', label: 'Velocity of the right cart before (m/s, + is to the right)', type: 'range', min: -4, max: 6, step: 0.5, value: -1.5 },
    { id: 't', label: 'Time (s): 0 is the moment of the bump, if they meet', type: 'range', min: -1.5, max: 1.5, step: 0.1, value: -1.2 }
  ],
  notice: p => col(p).hit
    ? 'Add the two momentum arrows: their total (pink) is the same before and after the bump at time 0. The carts\' movement energy is also kept when they bounce, but some is lost when they stick.'
    : `The left cart is not faster than the right one, so the gap between them never closes: they never meet, nothing changes and the total momentum (pink) stays the same. Here the time slider just runs them on from where they start, ${GAP} m apart at ${L.format(T0)} s.`,
  build(scene, p) {
    const c = col(p), C = scene.colors, k = c.k, mk = 0.1;
    scene.line([-6, 0, 0], [6, 0, 0], { color: C.muted, width: 3 });
    /* A tick every 2 m of rail (the scale shrinks when fast carts need more room). */
    for (let m = 0; m * k <= 6 + 1e-9; m += 2) for (const x of m ? [m * k, -m * k] : [0]) scene.line([x, -0.25, 0], [x, 0.25, 0], { color: C.grid, width: 1, segments: 1 });
    const cart = (x, m, color, side) => {
      const s = 0.26 + 0.06 * Math.cbrt(m), cx = x * k + side * s;
      scene.box([cx - s, -s, 0], [cx + s, s, 2 * s], { color });
      return [cx, 0, 2 * s];
    };
    const before = c.t < 0 || !c.hit;
    const a = cart(c.x1, p.m1, C.cyan, -1), b = cart(c.x2, p.m2, C.amber, 1);
    const va = before ? p.u1 : c.v1, vb = before ? p.u2 : c.v2;
    if (Math.abs(p.m1 * va) > 1e-9) scene.arrow(add(a, [0, 0, 0.3]), add(a, [p.m1 * va * mk, 0, 0.3]), { color: C.cyan, label: 'left' });
    if (Math.abs(p.m2 * vb) > 1e-9) scene.arrow(add(b, [0, 0, 0.75]), add(b, [p.m2 * vb * mk, 0, 0.75]), { color: C.amber, label: 'right' });
    scene.arrow([0, 0, 2.2], [(before ? c.pb : c.pa) * mk, 0, 2.2], { color: C.pink, label: 'total', width: 3.5 });
  },
  readout(p) {
    const c = col(p);
    return [['Gap between the carts now', c.gap, 'm'], ['Total momentum before', c.pb, 'kg·m/s'], ['Total momentum after', c.pa, 'kg·m/s'], ['Left cart velocity after', c.v1, 'm/s'], ['Right cart velocity after', c.v2, 'm/s'],
      ['Movement energy before', c.keb, 'J'], ['Movement energy after', c.kea, 'J']];
  }
});
})();
