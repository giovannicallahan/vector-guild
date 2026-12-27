/* Genesis core: whole-planet terrain patches and the streamer that keeps the right ones loaded.
   A patch is a pure function of (world, face, level, i, j), so generation order cannot change it.
   Collision never reads a patch: it always uses world.height. Unloaded detail is a visual matter only. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./math.js'), require('./world.js'));
  else root.GenesisCore = Object.assign(root.GenesisCore || {}, factory(root.GenesisCore, root.GenesisCore));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M, W) {
  'use strict';
  const { mul, len, unit } = M, { cubeDir } = W;
  const keyOf = (face, level, i, j) => face + '/' + level + '/' + i + '/' + j;
  const patchSize = (world, level) => world.radius * Math.PI / 2 / (1 << level); // edge length, m

  // Two index lists per grid size (one per face winding), shared by every patch.
  const topology = new Map();
  function indicesFor(segments, flip) {
    const k = segments + (flip ? 'f' : ''), hit = topology.get(k);
    if (hit) return hit;
    const S = segments, side = S + 1, idx = [];
    const tri = (a, b, c) => flip ? idx.push(a, c, b) : idx.push(a, b, c);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const p = y * side + x;
      tri(p, p + 1, p + side); tri(p + 1, p + side + 1, p + side);
    }
    const rim = rimOf(S), base = side * side;
    for (let e = 0; e < rim.length; e++) {
      const f = (e + 1) % rim.length, a = rim[e], b = rim[f];
      tri(a, base + e, b); tri(b, base + e, base + f);
    }
    const out = new Uint16Array(idx); topology.set(k, out); return out;
  }
  // Boundary vertices, counterclockwise in (x, y).
  function rimOf(S) {
    const side = S + 1, r = [];
    for (let x = 0; x < S; x++) r.push(x);
    for (let y = 0; y < S; y++) r.push(y * side + S);
    for (let x = S; x > 0; x--) r.push(S * side + x);
    for (let y = S; y > 0; y--) r.push(y * side);
    return r;
  }

  function generatePatch(world, id, segments) {
    const S = segments || 16, side = S + 1, { face, level, i, j } = id, cells = S * (1 << level);
    const rim = rimOf(S), grid = side * side, count = grid + rim.length;
    const positions = new Float32Array(count * 3), normals = new Float32Array(count * 3), heights = new Float32Array(count);
    const P = new Array(grid);
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
      const p = y * side + x, n = cubeDir(face, 2 * (i * S + x) / cells - 1, 2 * (j * S + y) / cells - 1), h = world.height(n);
      P[p] = mul(n, world.radius + h); heights[p] = h;
      positions.set(P[p], p * 3); normals.set(world.normal(n), p * 3);
    }
    // Skirts hang below the rim and hide the step between neighbors at different detail.
    const skirtDepth = 2 * patchSize(world, level) / S + 0.5;
    rim.forEach((p, e) => {
      const q = grid + e, l = len(P[p]);
      positions.set(mul(P[p], (l - skirtDepth) / l), q * 3);
      normals.set(normals.subarray(p * 3, p * 3 + 3), q * 3); heights[q] = heights[p];
    });
    // Measured gap between the flat triangles and the true surface, at each cell's diagonal midpoint.
    let maxError = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const a = P[y * side + x + 1], b = P[(y + 1) * side + x], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      maxError = Math.max(maxError, Math.abs(len(m) - world.radius - world.height(unit(m))));
    }
    const center = P[(S / 2 | 0) * side + (S / 2 | 0)].slice();
    let radius = 0;
    for (let q = 0; q < count; q++) radius = Math.max(radius, Math.hypot(positions[q * 3] - center[0], positions[q * 3 + 1] - center[1], positions[q * 3 + 2] - center[2]));
    const indices = indicesFor(S, !!(face & 1));
    return {
      key: keyOf(face, level, i, j), face, level, i, j, segments: S, positions, normals, heights, indices,
      gridVertices: grid, vertexCount: count, triangleCount: indices.length / 3,
      center, boundingRadius: radius, skirtDepth, maxError,
      bytes: positions.byteLength + normals.byteLength + heights.byteLength
    };
  }

  /* Quadtree streamer. Call update(eye) when the viewer moves, pump(n) to do up to n patches of work,
     then draw visible(). onLoad/onEvict let a renderer own GPU buffers. */
  function createStreamer(world, options) {
    const o = Object.assign({ segments: 16, rootLevel: 1, maxLevel: 7, splitFactor: 1.5, maxBytes: 6 * 1024 * 1024, onLoad: null, onEvict: null }, options);
    if (o.segments < 2 || o.segments > 128 || o.segments % 2) throw new Error('Genesis: segments must be even, 2 to 128');
    const loaded = new Map(), touched = new Map(), nodes = new Map();
    let bytes = 0, tick = 0, queue = [], wanted = new Set(), split = new Set(), drawn = [];
    const stats = { generated: 0, evicted: 0, cancelled: 0, deferred: 0, peakBytes: 0, fallbacks: 0 };

    function node(face, level, i, j) {
      const key = keyOf(face, level, i, j); let q = nodes.get(key);
      if (!q) {
        const S = 1 << level, n = cubeDir(face, (2 * i + 1) / S - 1, (2 * j + 1) / S - 1);
        q = { key, face, level, i, j, center: mul(n, world.radius + world.surface(n)) }; nodes.set(key, q);
      }
      return q;
    }
    const kids = q => [0, 1, 2, 3].map(k => node(q.face, q.level + 1, 2 * q.i + (k & 1), 2 * q.j + (k >> 1)));
    const roots = [];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 1 << o.rootLevel; i++) for (let j = 0; j < 1 << o.rootLevel; j++) roots.push(node(f, o.rootLevel, i, j));
    const rootKeys = new Set(roots.map(q => q.key));

    function load(q) {
      const p = generatePatch(world, q, o.segments);
      loaded.set(q.key, p); touched.set(q.key, tick); bytes += p.bytes;
      stats.generated++; stats.peakBytes = Math.max(stats.peakBytes, bytes);
      if (o.onLoad) o.onLoad(p);
      return p;
    }
    function evict(key) {
      const p = loaded.get(key); loaded.delete(key); touched.delete(key); bytes -= p.bytes; stats.evicted++;
      if (o.onEvict) o.onEvict(p);
    }
    // The coarse globe loads first and is never evicted, so there is always something to draw.
    roots.forEach(load);
    const patchBytes = bytes / roots.length;
    if (o.maxBytes < bytes) throw new Error('Genesis: maxBytes is smaller than the coarse globe (' + bytes + ')');

    function update(eye, splitFactor) {
      tick++;
      const k = splitFactor || o.splitFactor, want = [], before = queue;
      wanted = new Set(); split = new Set();
      (function visit(list) {
        for (const q of list) {
          const size = patchSize(world, q.level);
          const d = Math.max(0, Math.hypot(eye[0] - q.center[0], eye[1] - q.center[1], eye[2] - q.center[2]) - size * 0.7);
          wanted.add(q.key); touched.set(q.key, tick);
          if (!loaded.has(q.key)) { touched.delete(q.key); want.push({ q, d }); }
          if (q.level < o.maxLevel && d < size * k) { split.add(q.key); visit(kids(q)); }
        }
      })(roots);
      // Coarse before fine, near before far, key as the tie-break.
      want.sort((a, b) => a.q.level - b.q.level || a.d - b.d || (a.q.key < b.q.key ? -1 : 1));
      queue = want.map(w => w.q);
      for (const q of before) if (!wanted.has(q.key)) stats.cancelled++;
      if (nodes.size > 20000) for (const key of nodes.keys()) if (!wanted.has(key) && !rootKeys.has(key)) nodes.delete(key);
      select();
    }
    // Free room for one patch from the least recently wanted. False when everything loaded is in use.
    function makeRoom() {
      while (bytes + patchBytes > o.maxBytes) {
        let old = null, age = Infinity;
        for (const [key, t] of touched) if (!wanted.has(key) && !rootKeys.has(key) && t < age) { old = key; age = t; }
        if (!old) return false;
        evict(old);
      }
      return true;
    }
    function pump(limit) {
      let done = 0;
      while (queue.length && done < limit) {
        if (!makeRoom()) { stats.deferred += queue.length; queue = []; break; }
        load(queue.shift()); done++;
      }
      if (done) select();
      return done;
    }
    // Draw a node's children only when they cover it completely; otherwise draw the node itself.
    function select() {
      drawn = []; stats.fallbacks = 0;
      const covers = q => loaded.has(q.key) || (split.has(q.key) && kids(q).every(covers));
      (function visit(list) {
        for (const q of list) {
          if (split.has(q.key)) {
            const c = kids(q);
            if (c.every(covers)) { visit(c); continue; }
            stats.fallbacks++;
          }
          drawn.push(loaded.get(q.key));
        }
      })(roots);
    }
    select();
    return {
      update, pump, visible: () => drawn, isLoaded: key => loaded.has(key), get: key => loaded.get(key),
      clear() { for (const key of [...loaded.keys()]) evict(key); queue = []; drawn = []; },
      info: () => Object.assign({ loaded: loaded.size, drawn: drawn.length, pending: queue.length, bytes, maxBytes: o.maxBytes, triangles: drawn.reduce((s, p) => s + p.triangleCount, 0) }, stats)
    };
  }
  return { generatePatch, createStreamer, patchSize, patchKey: keyOf };
});
