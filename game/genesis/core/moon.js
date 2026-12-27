/* Genesis core: the moon of Pelara. Scenery with a fixed clockwork: its place is a pure function of expedition time
   (state.time, which is saved), so the same expedition always sees the same sky. It has no gravity and cannot be visited.
   The orbit is circular, about the planet centre, in the plane that holds both the CX-04 art position (time 0) and the
   zenith of landing site B, so it rises over B as well as F. The +Z face of the model always looks at Pelara. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./math.js'));
  else root.GenesisCore = Object.assign(root.GenesisCore || {}, factory(root.GenesisCore));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M) {
  'use strict';
  const { dot, add, mul, mad, unit, len, tangent, fromLatLon } = M;
  const START = unit([-0.3488878454, 0.4995439605, -0.7929269215]); // about 30.0 N, 156.3 W
  const OVER = fromLatLon(15.390625, 5.015625); // site B
  // Simulation assumption: a compressed period, long enough that the moon does not visibly race.
  const MOON = Object.freeze({ distance: 2260, radius: 158, period: 480, start: START, toward: tangent(START, OVER) });

  // {n: unit direction, position: m, facing: unit vector from the moon to Pelara, the way the +Z face looks}
  function moonAt(time) {
    const a = 2 * Math.PI * ((Number.isFinite(time) ? time : 0) % MOON.period) / MOON.period;
    const n = unit(add(mul(MOON.start, Math.cos(a)), mul(MOON.toward, Math.sin(a))));
    return { n, position: mul(n, MOON.distance), facing: mul(n, -1) };
  }
  // Angle of the moon's centre above the horizontal plane at a point, radians. altitude is above the surface.
  function moonElevation(world, n, time, altitude) {
    const to = mad(moonAt(time).position, n, -(world.radius + world.surface(n) + (altitude || 0)));
    return Math.asin(Math.max(-1, Math.min(1, dot(to, n) / len(to))));
  }
  // What stands between an eye this far above the surface and the moon's centre: 'horizon' when the smooth sea-level ball
  // alone would hide it, 'ground' when only the hills do, null when it is in the open. Follows the sight line
  // in steps that start at 1 m and grow to 6 m, until it is above the highest ground.
  function moonBehind(world, n, time, eyeAbove) {
    const from = mul(n, world.radius + world.surface(n) + (eyeAbove || 0)), dir = unit(mad(moonAt(time).position, from, -1));
    return blocked(world, from, dir, () => 0) ? 'horizon' : blocked(world, from, dir, world.surface) ? 'ground' : null;
  }
  const moonHidden = (world, n, time, eyeAbove) => !!moonBehind(world, n, time, eyeAbove);
  function blocked(world, from, dir, surface) {
    for (let t = 1; t < 1900; t += Math.min(6, 1 + t * .03)) {
      const p = mad(from, dir, t), r = len(p);
      if (r > world.radius + 90) { if (dot(p, dir) > 0) return false; continue; }
      if (r < world.radius + surface(unit(p))) return true;
    }
    return false;
  }
  return { MOON, moonAt, moonElevation, moonHidden, moonBehind };
});
