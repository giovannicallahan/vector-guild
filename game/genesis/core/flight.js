/* Genesis core: assisted flight from the ground to orbit and back, as one continuous altitude.
   The engines cancel gravity: letting go of everything holds the height above the mean sphere. This is a control
   assumption, not orbital mechanics; core step() without hover still falls freely under radial gravity.
   Heights here: altitude = ship above the ground straight below; elevation = ship above the mean sphere;
   clearance = ship above the highest ground anywhere under its wings. Pure functions of world, state and control. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./math.js'), require('./motion.js'));
  else root.GenesisCore = Object.assign(root.GenesisCore || {}, factory(root.GenesisCore, root.GenesisCore));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M, Motion) {
  'use strict';
  const { mul, add, cross, len, unit, tangent, arc, clamp } = M;
  const FLIGHT = Object.freeze({
    orbit: 320, orbitExit: 280, ceiling: 900, // elevation, m
    hover: 2, takeoff: 20, around: 40, approach: 40, landFrom: 80, // clearance, m
    span: 8.7, sub: 1 / 60
  });
  const elevation = (world, state) => world.surface(state.n) + state.altitude;

  // Highest ground, sea included, at the centre and on a ring as wide as the wings.
  function footprintTop(world, n) {
    const x = tangent(n, [0, 1, 0]), y = cross(x, n), r = FLIGHT.span / world.radius; let top = world.surface(n);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; top = Math.max(top, world.surface(unit(add(n, add(mul(x, r * Math.cos(a)), mul(y, r * Math.sin(a))))))); }
    return top;
  }
  const clearance = (world, state) => elevation(world, state) - footprintTop(world, state.n);
  // Full-stick ground speed. Slow near the ground, about 45 s around the planet from orbit height.
  const cruise = clear => Math.min(120, 5 + .4 * Math.max(0, clear));

  /* One control step. control: forward, strafe, turn, lift in [-1,1]; run; yaw in radians; and at most one of
       land: true              sink straight down to a touchdown at about 1.2 m/s
       goal: {clearance: m}    or {elevation: m}: climb or sink there and hold. Lift overrides it.
     Unless land is set the ship never comes closer than FLIGHT.hover to the ground and climbs over rising ground ahead.
     Returns state. After a touchdown state.mode is no longer 'fly' and impactSpeed holds the speed. */
  function pilot(world, state, control, dt) {
    const c = control || {}, lift = Number.isFinite(c.lift) ? clamp(c.lift, -1, 1) : 0;
    if (!Number.isFinite(dt) || dt <= 0) return Motion.step(world, state, { yaw: c.yaw }, 0);
    if (dt > Motion.TUNING.maxStep) { state.droppedTime += dt - Motion.TUNING.maxStep; dt = Motion.TUNING.maxStep; }
    const count = Math.max(1, Math.ceil(dt / FLIGHT.sub - 1e-9)), sub = dt / count;
    for (let k = 0; k < count; k++) {
      const yaw = k ? 0 : c.yaw;
      if (c.land) {
        Motion.step(world, state, { yaw: 0, hover: true, speed: 0, rate: -Math.min(8, .9 + .45 * state.altitude) }, sub);
        if (state.mode !== 'fly') break;
        continue;
      }
      const up = elevation(world, state), clear = up - footprintTop(world, state.n);
      const rise = Math.min(45, 6 + .25 * Math.max(0, clear)), sink = Math.min(45, 1 + .45 * Math.max(0, clear - FLIGHT.hover));
      let rate = lift > 0 ? lift * rise : lift * sink;
      if (!lift && c.goal) rate = clamp(.8 * (c.goal.clearance !== undefined ? c.goal.clearance - clear : c.goal.elevation - up), -sink, rise);
      if (rate > 0) rate = Math.min(rate, Math.max(0, .6 * (FLIGHT.ceiling - up)));
      // The least climb that keeps the hover clearance here and over the ground about to be reached.
      const speed = len(state.vel);
      rate = Math.max(rate, 2 * (FLIGHT.hover - clear));
      if (speed > .5) for (const t of [.35, .7, 1.2, 2]) {
        const ahead = footprintTop(world, arc(state.n, tangent(state.n, state.vel), speed * t / (world.radius + up)));
        rate = Math.max(rate, Math.min(90, (ahead + FLIGHT.hover - up) / t));
      }
      Motion.step(world, state, {
        forward: c.forward, strafe: c.strafe, turn: c.turn, yaw, hover: true, lift: state.mode === 'fly' ? 0 : 1,
        speed: cruise(clear) * (c.run ? 1.5 : 1), rate
      }, sub);
      if (state.mode !== 'fly') break;
    }
    return state;
  }
  return { pilot, elevation, clearance, footprintTop, FLIGHT };
});
