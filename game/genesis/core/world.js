/* Genesis core: the planet. One analytic height function serves collision, meshes and anchors.
   pelara-r01 is the generator of the Genesis kit reference (genesis/world.js), value for value, sea floor included.
   The kit's display mesh differs: it flattens the sea bed to 0.24 m and interpolates over 8 m triangles. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./math.js'));
  else root.GenesisCore = Object.assign(root.GenesisCore || {}, factory(root.GenesisCore));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M) {
  'use strict';
  const { unit, stream, mad, mul, dot } = M;

  // pelara-r01. The constants are the planet: changing any of them needs a new generatorVersion.
  function pelaraRelief(seed) {
    let q = seed >>> 0;
    const table = new Float32Array(65536);
    for (let i = 0; i < 65536; i++) {
      q = (Math.imul(1664525, q) + 1013904223) >>> 0;
      table[i] = q / 4294967296 * 2 - 1;
    }
    const val = (i, j, k) => table[(Math.imul(i, 1271) ^ Math.imul(j, 38123) ^ Math.imul(k, 27521)) & 65535];
    const mix = (a, b, t) => a + (b - a) * t, s = t => t * t * (3 - 2 * t);
    function noise(x, y, z) {
      const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = s(x - i), v = s(y - j), w = s(z - k);
      const a = mix(mix(val(i, j, k), val(i + 1, j, k), u), mix(val(i, j + 1, k), val(i + 1, j + 1, k), u), v);
      const b = mix(mix(val(i, j, k + 1), val(i + 1, j, k + 1), u), mix(val(i, j + 1, k + 1), val(i + 1, j + 1, k + 1), u), v);
      return mix(a, b, w);
    }
    return function (n) {
      const x = n[0], y = n[1], z = n[2], f = a => noise(x * a + 6.5, y * a + 8.3, z * a + 4.72);
      const a = f(2.65) * .62 + f(5.4) * .36 + f(10.5) * .2 + f(20) * .092 + f(44) * .045 + .055;
      const ridge = Math.max(0, 1 - Math.abs(f(6.1)) * 2);
      return a * 39 + Math.max(0, a - .18) * ridge * 67;
    };
  }
  const GENERATORS = { 'pelara-r01': pelaraRelief };

  function createWorld(opts) {
    const o = Object.assign({
      planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01', radius: 480, seaLevel: 0,
      flat: false, gravity: 9.8, eyeHeight: 1.62
    }, opts);
    if (!GENERATORS[o.generatorVersion]) throw new Error('Genesis: unknown generatorVersion ' + o.generatorVersion);
    if (!Number.isInteger(o.seed)) throw new Error('Genesis: seed must be an integer');
    if (!(o.radius > 0 && Number.isFinite(o.radius))) throw new Error('Genesis: radius must be positive');
    if (![o.seaLevel, o.gravity, o.eyeHeight].every(Number.isFinite)) throw new Error('Genesis: bad world option');
    const R = o.radius, sea = o.seaLevel, flat = !!o.flat;
    // Canonical height above the mean sphere, meters. Negative values are the sea floor.
    const height = flat ? () => 0 : GENERATORS[o.generatorVersion](o.seed);
    // What a traveler stands or floats on.
    const surface = n => Math.max(height(n), sea);

    const EPS = 0.05 / R; // 5 cm central differences
    // Outward unit normal of the terrain. Uses fixed axes, so it does not depend on cube face or detail level.
    function normal(n) {
      if (flat) return n.slice();
      const g = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        const a = n.slice(), b = n.slice(); a[k] += EPS; b[k] -= EPS;
        g[k] = (height(unit(a)) - height(unit(b))) / (2 * EPS);
      }
      const r = R + height(n), t = mad(g, n, -dot(g, n));
      return unit(mad(n, t, -1 / r));
    }
    // Slope angle in radians at n (0 on water).
    const slope = n => height(n) < sea ? 0 : Math.acos(Math.min(1, dot(normal(n), n)));

    // Cosmetic scatter for one cell. Pure in (seed, cell): never reads or advances the terrain table.
    function decorations(face, level, i, j, count) {
      const rnd = stream(o.seed, 'decor/' + face + '/' + level + '/' + i + '/' + j), out = [], S = 1 << level;
      for (let k = 0; k < (count || 6); k++) {
        const u = rnd(), v = rnd(), size = 1.1 + rnd() * 3.3, tint = rnd();
        const n = cubeDir(face, (i + u) / S * 2 - 1, (j + v) / S * 2 - 1), h = height(n);
        if (h > 3 && h < 17) out.push({ kind: 'plant', n, h, size, tint });
        else if (h > 18) out.push({ kind: 'stone', n, h, size, tint });
      }
      return out;
    }
    return Object.freeze({
      planetId: o.planetId, seed: o.seed, generatorVersion: o.generatorVersion, radius: R, seaLevel: sea,
      flat, gravity: o.gravity, eyeHeight: o.eyeHeight, circumference: 2 * Math.PI * R,
      height, surface, normal, slope, decorations,
      isWater: n => height(n) < sea,
      position: n => mul(n, R + height(n))
    });
  }

  // Cube face to direction. The squares are summed smallest first, so the same edge point
  // reached from two faces gives bit-identical directions and therefore identical vertices.
  // The cubic warp evens out cell sizes using arithmetic only.
  const warp = s => s * (0.75 + 0.25 * s * s);
  function cubeDir(face, s, t) {
    const a = face >> 1, d = [0, 0, 0], u = warp(s), v = warp(t);
    d[a] = face & 1 ? -1 : 1; d[(a + 1) % 3] = u; d[(a + 2) % 3] = v;
    const p = u * u, q = v * v, l = Math.sqrt((Math.min(p, q) + Math.max(p, q)) + 1);
    return [d[0] / l, d[1] / l, d[2] / l];
  }
  return { createWorld, cubeDir, GENERATOR_VERSIONS: Object.keys(GENERATORS) };
});
