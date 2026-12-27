/* Genesis core: traveler state and motion. Walk, skim (water) and fly, all on one sphere.
   Position is a unit direction plus altitude; heading is a unit tangent carried by parallel transport. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./math.js'));
  else root.GenesisCore = Object.assign(root.GenesisCore || {}, factory(root.GenesisCore));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M) {
  'use strict';
  const { dot, cross, add, mul, mad, len, unit, isVec, clamp, angle, tangent, turnHeading, arc, transport } = M;
  const STATE_VERSION = 1, MODES = ['walk', 'skim', 'fly'];
  const TUNING = Object.freeze({
    walk: 4.7, walkRun: 13, skim: 7, skimRun: 16, fly: 40, flyRun: 90, lift: 20, // m/s along the real path
    turnRate: 1.7, ease: 0.08, airEase: 0.35, jump: 4.6,
    slopeEase: 35 * M.DEG, slopeHard: 65 * M.DEG, slopeMin: 0.25, // steep ground slows, never blocks
    maxSub: 1 / 60, maxStep: 1, safeSlope: 20 * M.DEG, logSize: 64
  });
  // Identity travels inside the state, so serialize(state) alone is enough to refuse the wrong planet later.
  const IDENTITY = ['planetId', 'seed', 'generatorVersion', 'radius', 'seaLevel', 'flat'];
  const identity = world => IDENTITY.reduce((o, k) => (o[k] = world[k], o), {});
  const num = (x, lo, hi) => Number.isFinite(x) ? clamp(x, lo, hi) : 0;
  const groundMode = (world, n) => world.height(n) < world.seaLevel ? 'skim' : 'walk';

  function note(state, type, extra) {
    state.log.push(Object.assign({ t: state.time, type }, extra));
    if (state.log.length > TUNING.logSize) state.log.shift();
  }

  /* spawn: {n, h?, mode?, altitude?}. n and h may be unnormalized; h defaults to north. */
  function createState(world, spawn) {
    const s = spawn || {}, n = unit(s.n || [0, 0, 1]), h = tangent(n, s.h || [0, 1, 0]);
    const alt = Math.max(0, num(s.altitude, 0, 1e7)), fly = s.mode === 'fly' || alt > 0;
    return {
      world: identity(world),
      n, h, mode: fly ? 'fly' : groundMode(world, n), altitude: alt,
      vel: [0, 0, 0],       // tangent velocity, m/s
      climb: 0,             // radial velocity, m/s, fly only
      nominalDistance: 0,   // m on the reference sphere: radius x angle travelled
      pathDistance: 0,      // m actually travelled, hills included
      time: 0, steps: 0, droppedTime: 0,
      waterEntries: 0, waterExits: 0, impactSpeed: 0,
      recoveries: 0,        // proof runs assert this stays 0
      safe: { n: n.slice(), h: h.slice() }, safeAt: 0,
      log: []
    };
  }

  // Fraction of normal speed on a grade (rise over run along the direction of travel).
  function slopeFactor(grade) {
    const a = Math.atan(Math.abs(grade));
    if (a <= TUNING.slopeEase) return 1;
    return Math.max(TUNING.slopeMin, 1 - (1 - TUNING.slopeMin) * (a - TUNING.slopeEase) / (TUNING.slopeHard - TUNING.slopeEase));
  }

  function setGround(world, state) {
    const mode = groundMode(world, state.n);
    if (mode === state.mode) return;
    if (mode === 'skim') state.waterEntries++; else if (state.mode === 'skim') state.waterExits++;
    note(state, 'mode', { from: state.mode, to: mode });
    state.mode = mode;
  }

  // Exact solution of v' = (target - v)/tau over dt: new velocity and displacement.
  function easeTo(v, target, tau, dt) {
    const k = Math.exp(-dt / tau), d = [v[0] - target[0], v[1] - target[1], v[2] - target[2]];
    return { v: mad(target, d, k), d: mad(mul(target, dt), d, tau * (1 - k)) };
  }

  function moveTo(world, state, m, a) {
    const n0 = state.n, n1 = arc(n0, m, a);
    state.h = tangent(n1, transport(state.h, n0, m, a));
    const v = transport(state.vel, n0, m, a);
    state.vel = mad(v, n1, -dot(v, n1));
    state.n = n1;
    state.nominalDistance += world.radius * Math.abs(a);
  }

  function wish(state, input, speed) {
    let f = input.forward, r = input.strafe; const l = Math.hypot(f, r);
    if (l > 1) { f /= l; r /= l; }
    return add(mul(state.h, f * speed), mul(cross(state.h, state.n), r * speed));
  }

  function groundStep(world, state, input, dt) {
    const wet = state.mode === 'skim';
    const speed = wet ? (input.run ? TUNING.skimRun : TUNING.skim) : (input.run ? TUNING.walkRun : TUNING.walk);
    const e = easeTo(state.vel, wish(state, input, speed), TUNING.ease, dt);
    state.vel = len(e.v) < 1e-5 ? [0, 0, 0] : e.v;
    const want = len(e.d);
    if (want < 1e-9) return;
    const r0 = world.radius + world.surface(state.n), m = tangent(state.n, e.d);
    // Look ahead one full step for the grade, then shorten the arc so speed is held along the ground.
    const r1 = world.radius + world.surface(arc(state.n, m, want / r0)), grade = (r1 - r0) / want;
    const a = want * slopeFactor(grade) / Math.sqrt(1 + grade * grade) / r0;
    moveTo(world, state, m, a);
    const r2 = world.radius + world.surface(state.n);
    // Chord between the two contact points.
    state.pathDistance += Math.sqrt((r2 - r0) * (r2 - r0) + 4 * r0 * r2 * Math.pow(Math.sin(a / 2), 2));
    setGround(world, state);
  }

  function flyStep(world, state, input, dt) {
    const n0 = state.n, r0 = world.radius + world.surface(n0) + state.altitude;
    let dT, dR; // tangent and radial displacement
    if (input.hover || input.lift || input.rate !== null) {
      // Assisted flight: engines hold altitude, lift commands a climb rate. flight.js sets both speeds itself.
      const e = easeTo(state.vel, wish(state, input, input.speed !== null ? input.speed : input.run ? TUNING.flyRun : TUNING.fly), TUNING.airEase, dt);
      const c = easeTo([state.climb, 0, 0], [input.rate !== null ? input.rate : input.lift * TUNING.lift, 0, 0], TUNING.airEase, dt);
      dT = e.d; dR = c.d[0]; state.vel = e.v; state.climb = c.v[0];
      const d = len(dT), m = d > 1e-12 ? tangent(state.n, dT) : state.h;
      moveTo(world, state, m, d / r0);
      settle(world, state, r0 + dR);
    } else {
      // Free fall: velocity Verlet in Cartesian space under radial inverse-square gravity.
      const g = r => world.gravity * Math.pow(world.radius / r, 2);
      const p0 = mul(state.n, r0), v0 = mad(state.vel, state.n, state.climb), a0 = mul(state.n, -g(r0));
      const p1 = mad(mad(p0, v0, dt), a0, dt * dt / 2), r1 = len(p1), n1 = unit(p1);
      const v1 = mad(v0, add(a0, mul(n1, -g(r1))), dt / 2), a = angle(state.n, n1);
      if (a > 1e-14) moveTo(world, state, tangent(state.n, n1), a);
      state.climb = dot(v1, state.n); state.vel = mad(v1, state.n, -state.climb);
      settle(world, state, r1);
    }
    function settle(w, s, r) {
      const ground = w.radius + w.surface(s.n), top = Math.max(r, ground);
      const d = angle(n0, s.n);
      s.pathDistance += Math.sqrt((top - r0) * (top - r0) + 4 * r0 * top * Math.pow(Math.sin(d / 2), 2));
      s.altitude = top - ground;
      if (r <= ground && s.climb <= 0) {
        s.impactSpeed = -s.climb; s.climb = 0; s.altitude = 0;
        note(s, 'touchdown', { speed: s.impactSpeed });
        setGround(w, s);
      }
    }
  }

  function rememberSafe(world, state) {
    if (state.mode !== 'walk' || state.time - state.safeAt < 1) return;
    state.safeAt = state.time;
    if (world.slope(state.n) < TUNING.safeSlope) state.safe = { n: state.n.slice(), h: state.h.slice() };
  }

  /* input: forward, strafe, turn, lift in [-1,1]; run, hover, jump, recover booleans; yaw = immediate turn in radians.
     In assisted flight, speed (m/s at full stick) and rate (climb, m/s) replace the fixed values when given.
     Positive strafe and turn go right. dt in seconds; long steps are split, and time past 1 s is dropped and counted. */
  function step(world, state, input, dt) {
    const i = input || {};
    const c = {
      forward: num(i.forward, -1, 1), strafe: num(i.strafe, -1, 1), turn: num(i.turn, -1, 1), lift: num(i.lift, -1, 1),
      run: !!i.run, hover: !!i.hover,
      speed: Number.isFinite(i.speed) ? clamp(i.speed, 0, 400) : null, rate: Number.isFinite(i.rate) ? clamp(i.rate, -100, 100) : null
    };
    if (i.recover) recover(world, state);
    const yaw = num(i.yaw, -Math.PI, Math.PI);
    if (yaw) state.h = turnHeading(state.n, state.h, yaw);
    if (!Number.isFinite(dt) || dt <= 0) return state;
    if (dt > TUNING.maxStep) { state.droppedTime += dt - TUNING.maxStep; dt = TUNING.maxStep; }
    if (state.mode !== 'fly' && (i.jump || c.lift > 0)) {
      note(state, 'liftoff'); state.mode = 'fly'; state.climb = i.jump ? TUNING.jump : 0;
    }
    const count = Math.max(1, Math.ceil(dt / TUNING.maxSub - 1e-9)), sub = dt / count;
    for (let k = 0; k < count; k++) {
      const half = c.turn * TUNING.turnRate * sub / 2;
      if (half) state.h = turnHeading(state.n, state.h, half);
      if (state.mode === 'fly') flyStep(world, state, c, sub); else groundStep(world, state, c, sub);
      if (half) state.h = turnHeading(state.n, state.h, half);
      state.time += sub;
      rememberSafe(world, state);
    }
    state.steps++;
    return state;
  }

  // Player-requested rescue to the last gentle dry spot. Always counted and logged.
  function recover(world, state) {
    note(state, 'recovery', { from: state.n.slice(), to: state.safe.n.slice() });
    state.recoveries++;
    state.n = state.safe.n.slice(); state.h = state.safe.h.slice();
    state.vel = [0, 0, 0]; state.climb = 0; state.altitude = 0;
    state.mode = groundMode(world, state.n);
    return state;
  }

  // Feet and eye in planet-local meters.
  const feet = (world, state) => mul(state.n, world.radius + world.surface(state.n) + state.altitude);
  const eye = (world, state) => mul(state.n, world.radius + world.surface(state.n) + state.altitude + world.eyeHeight);

  const NUMBERS = ['altitude', 'climb', 'nominalDistance', 'pathDistance', 'time', 'steps', 'droppedTime',
    'waterEntries', 'waterExits', 'impactSpeed', 'recoveries', 'safeAt'];

  // Plain JSON-safe data. Doubles survive JSON exactly, so a restored run continues bit for bit.
  const serialize = state => ({ version: STATE_VERSION, state: JSON.parse(JSON.stringify(state)) });
  // Throws rather than placing a traveler on a different or damaged planet.
  function restore(world, data) {
    const d = typeof data === 'string' ? JSON.parse(data) : data;
    if (!d || d.version !== STATE_VERSION || !d.state) throw new Error('Genesis: unsupported state version');
    if (!d.state.world) throw new Error('Genesis: damaged state');
    for (const k of IDENTITY) if (d.state.world[k] !== world[k]) throw new Error('Genesis: saved for another world (' + k + ')');
    const s = JSON.parse(JSON.stringify(d.state));
    const pair = p => p && isVec(p.n) && isVec(p.h) && Math.abs(len(p.n) - 1) < 1e-6 && Math.abs(len(p.h) - 1) < 1e-6 && Math.abs(dot(p.n, p.h)) < 1e-6;
    if (!pair(s) || !pair(s.safe) || !isVec(s.vel) || !MODES.includes(s.mode) || !Array.isArray(s.log) ||
      !NUMBERS.every(k => Number.isFinite(s[k])) || s.altitude < 0) throw new Error('Genesis: damaged state');
    return s;
  }
  return { createState, step, recover, serialize, restore, feet, eye, slopeFactor, TUNING, STATE_VERSION };
});
