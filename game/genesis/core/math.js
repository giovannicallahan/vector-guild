/* Genesis core: vectors, spherical coordinates and seeded streams. No DOM, no Three.
   Axes (contract v0.1): +Y north pole, +Z longitude 0, +X 90 degrees east. Meters, seconds, radians. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.GenesisCore = Object.assign(root.GenesisCore || {}, factory());
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const DEG = Math.PI / 180;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; // a + k b
  const len = a => Math.sqrt(dot(a, a));
  function unit(a) {
    const l = len(a);
    if (!(l > 0) || !Number.isFinite(l)) throw new RangeError('Genesis: cannot normalize ' + JSON.stringify(a));
    return [a[0] / l, a[1] / l, a[2] / l];
  }
  const isVec = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  // Angle between directions; stable near 0 and pi, unlike acos.
  const angle = (a, b) => Math.atan2(len(cross(a, b)), dot(a, b));

  // Unit tangent nearest to h at n. A radial h falls back to a fixed axis, so no pole is special.
  function tangent(n, h) {
    let t = mad(h, n, -dot(h, n));
    if (len(t) < 1e-9) {
      const k = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
      t = mad(k, n, -dot(k, n));
    }
    t = unit(t);
    return unit(mad(t, n, -dot(t, n)));
  }
  // Rotate tangent h about n. Positive turns right (north to east).
  const turnHeading = (n, h, a) => tangent(n, add(mul(h, Math.cos(a)), mul(cross(h, n), Math.sin(a))));
  // Travel angle a from n along unit tangent m.
  const arc = (n, m, a) => unit(add(mul(n, Math.cos(a)), mul(m, Math.sin(a))));
  // Parallel transport of tangent vector v along that same arc.
  function transport(v, n, m, a) {
    const k = dot(v, m), c = k * (Math.cos(a) - 1), s = -k * Math.sin(a);
    return [v[0] + m[0] * c + n[0] * s, v[1] + m[1] * c + n[1] * s, v[2] + m[2] * c + n[2] * s];
  }

  // Degrees, for display and authoring only. Longitude at a pole is conventional (0).
  function latLon(n) {
    return { lat: Math.atan2(n[1], Math.hypot(n[0], n[2])) / DEG, lon: Math.atan2(n[0], n[2]) / DEG };
  }
  function fromLatLon(latDeg, lonDeg) {
    if (Math.abs(latDeg) === 90) return [0, Math.sign(latDeg), 0];
    const la = latDeg * DEG, lo = lonDeg * DEG;
    return unit([Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)]);
  }

  // Named streams: each consumer owns one, so the order things load in cannot change a value.
  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function stream(seed, name) {
    let a = hash(seed + '|' + name);
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  return { DEG, dot, cross, add, mul, mad, len, unit, isVec, clamp, angle, tangent, turnHeading, arc, transport, latLon, fromLatLon, stream };
});
