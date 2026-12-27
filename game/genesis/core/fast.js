/* Genesis core, OPTIONAL: faster versions of the expensive CPU paths. Nothing loads this file yet (docs/genesis/perf/CORE.md).
   Every result is meant to be bit-identical to world.js, patches.js and landing.js; qa/genesis-fast.test.js checks it.
   Browser: load after patches.js, then use GenesisCore.fast. Node: require('game/genesis/core/fast.js').
   Each part is used on its own:
     wrapWorld(world)            the same world, faster height and normal. Falls back to the given world if they ever differ
     generatePatch(world, id, S, {cache})   fewer allocations; cache reuses vertices shared with loaded neighbours
     createPatchJob(...)         the same patch in time slices: step(budgetMs) returns the patch, or null
     createStreamer(world, o)    createStreamer with cached child nodes and pumpFor(budgetMs)
     createSafeSearch(...)       nearestSafe in time slices, one landingCheck at a time
   The terrain code below is a copy of pelara-r01, and the streamer and searches copy patches.js and landing.js.
   A change to any of those needs the same change here; the test fails until it is made. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./math.js'), require('./world.js'), require('./landing.js'), require('./patches.js'));
  else root.GenesisCore = Object.assign(root.GenesisCore || {}, { fast: factory(root.GenesisCore, root.GenesisCore, root.GenesisCore, root.GenesisCore) });
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M, W, L, P) {
  'use strict';
  const { DEG, dot, cross, add, mul, mad, unit, tangent, turnHeading, arc, transport, angle } = M;
  const { cubeDir } = W, { patchSize, patchKey } = P;
  const clock = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

  /* ---- pelara-r01 without the per-call closures. Same operations in the same order, so the same bits. ---- */
  const tables = new Map();
  function tableFor(seed) {
    let t = tables.get(seed >>> 0);
    if (t) return t;
    let q = seed >>> 0; t = new Float32Array(65536);
    for (let i = 0; i < 65536; i++) { q = (Math.imul(1664525, q) + 1013904223) >>> 0; t[i] = q / 4294967296 * 2 - 1; }
    tables.set(seed >>> 0, t); return t;
  }
  /* The point goes in at buf[0..2] and the height comes out in buf[3], so no number has to be boxed on the way: in Node
     this is about twice as fast as world.height and allocates far less. */
  const FREQ = new Float64Array([2.65, 5.4, 10.5, 20, 44, 6.1]);
  function createKernel(seed) {
    const table = tableFor(seed), buf = new Float64Array(4), O = new Float64Array(6);
    function run() {
      const x = buf[0], y = buf[1], z = buf[2];
      for (let o = 0; o < 6; o++) {
        const s = FREQ[o], px = x * s + 6.5, py = y * s + 8.3, pz = z * s + 4.72;
        const i = Math.floor(px), j = Math.floor(py), k = Math.floor(pz), fx = px - i, fy = py - j, fz = pz - k;
        const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
        const i0 = Math.imul(i, 1271), i1 = Math.imul(i + 1, 1271), j0 = Math.imul(j, 38123), j1 = Math.imul(j + 1, 38123), k0 = Math.imul(k, 27521), k1 = Math.imul(k + 1, 27521);
        const c000 = table[(i0 ^ j0 ^ k0) & 65535], c100 = table[(i1 ^ j0 ^ k0) & 65535], c010 = table[(i0 ^ j1 ^ k0) & 65535], c110 = table[(i1 ^ j1 ^ k0) & 65535];
        const c001 = table[(i0 ^ j0 ^ k1) & 65535], c101 = table[(i1 ^ j0 ^ k1) & 65535], c011 = table[(i0 ^ j1 ^ k1) & 65535], c111 = table[(i1 ^ j1 ^ k1) & 65535];
        const a0 = c000 + (c100 - c000) * u, a1 = c010 + (c110 - c010) * u, b0 = c001 + (c101 - c001) * u, b1 = c011 + (c111 - c011) * u;
        const a = a0 + (a1 - a0) * v, b = b0 + (b1 - b0) * v;
        O[o] = a + (b - a) * w;
      }
      const a = O[0] * .62 + O[1] * .36 + O[2] * .2 + O[3] * .092 + O[4] * .045 + .055;
      const ridge = Math.max(0, 1 - Math.abs(O[5]) * 2);
      buf[3] = a * 39 + Math.max(0, a - .18) * ridge * 67;
    }
    return { buf, run };
  }
  function createHeight(seed) {
    const K = createKernel(seed), buf = K.buf;
    return function height(x, y, z) { buf[0] = x; buf[1] = y; buf[2] = z; K.run(); return buf[3]; };
  }

  /* world.normal written into out[at..at+2], given the point in P[0..2] and h = height there already known. G is scratch. */
  const P6 = new Float64Array(3), G3 = new Float64Array(6);
  function normalInto(K, R, h, out, at) {
    const buf = K.buf, E = 0.05 / R, D = 2 * E, x = P6[0], y = P6[1], z = P6[2];
    for (let s = 0; s < 6; s++) {
      const axis = s >> 1, step = s & 1 ? -E : E;
      const a = axis === 0 ? x + step : x, b = axis === 1 ? y + step : y, c = axis === 2 ? z + step : z, l = Math.sqrt(a * a + b * b + c * c);
      buf[0] = a / l; buf[1] = b / l; buf[2] = c / l; K.run(); G3[s] = buf[3];
    }
    const g0 = (G3[0] - G3[1]) / D, g1 = (G3[2] - G3[3]) / D, g2 = (G3[4] - G3[5]) / D;
    const r = R + h, md = -(g0 * x + g1 * y + g2 * z), k = -1 / r;
    const a = x + (g0 + x * md) * k, b = y + (g1 + y * md) * k, c = z + (g2 + z * md) * k, l = Math.sqrt(a * a + b * b + c * c);
    out[at] = a / l; out[at + 1] = b / l; out[at + 2] = c / l;
    return out;
  }

  function wrapWorld(world) {
    if (world.fast || world.flat || world.generatorVersion !== 'pelara-r01') return world;
    const K = createKernel(world.seed), buf = K.buf, R = world.radius, sea = world.seaLevel;
    const xyz = (x, y, z) => { buf[0] = x; buf[1] = y; buf[2] = z; K.run(); return buf[3]; };
    // If the planet in world.js has changed and this copy has not, the planet wins.
    for (let k = 0; k < 64; k++) {
      const n = cubeDir(k % 6, ((k * 37) % 64) / 32 - 1, ((k * 11) % 64) / 32 - 1);
      if (xyz(n[0], n[1], n[2]) !== world.height(n)) return world;
    }
    const height = n => xyz(n[0], n[1], n[2]);
    const surface = n => Math.max(xyz(n[0], n[1], n[2]), sea);
    const normal = n => { const h = height(n); P6[0] = n[0]; P6[1] = n[1]; P6[2] = n[2]; return normalInto(K, R, h, [0, 0, 0], 0); };
    const slope = n => height(n) < sea ? 0 : Math.acos(Math.min(1, dot(normal(n), n)));
    return Object.freeze(Object.assign({}, world, {
      height, surface, normal, slope, isWater: n => height(n) < sea, position: n => mul(n, R + height(n)), fast: { kernel: K }
    }));
  }

  /* ---- patches ---- */
  function rimOf(S) {
    const side = S + 1, r = [];
    for (let x = 0; x < S; x++) r.push(x);
    for (let y = 0; y < S; y++) r.push(y * side + S);
    for (let x = S; x > 0; x--) r.push(S * side + x);
    for (let y = S; y > 0; y--) r.push(y * side);
    return r;
  }
  const topology = new Map(), rims = new Map();
  const rimFor = S => { let r = rims.get(S); if (!r) rims.set(S, r = rimOf(S)); return r; };
  function indicesFor(S, flip) {
    const k = S + (flip ? 'f' : ''), hit = topology.get(k);
    if (hit) return hit;
    const side = S + 1, idx = [];
    const tri = (a, b, c) => flip ? idx.push(a, c, b) : idx.push(a, b, c);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = y * side + x; tri(p, p + 1, p + side); tri(p + 1, p + side + 1, p + side); }
    const rim = rimFor(S), base = side * side;
    for (let e = 0; e < rim.length; e++) { const f = (e + 1) % rim.length, a = rim[e], b = rim[f]; tri(a, base + e, b); tri(b, base + e, base + f); }
    const out = new Uint16Array(idx); topology.set(k, out); return out;
  }

  /* Heights (doubles) and normals of the last `limit` patches, so that a vertex shared with a neighbour, a parent or a child
     is not computed twice. About 6 KB a patch at 16 segments; the normals are the patch's own array, so nothing may write
     to it. One cache serves one world. Vertices on a cube face's edge are not looked up on the other face. */
  function createPatchCache(limit) {
    const map = new Map(), cap = limit || 256;
    const stats = { reused: 0, computed: 0 };
    return {
      stats, size: () => map.size, clear: () => map.clear(),
      get: key => map.get(key),
      put(key, h, nr, S) { map.delete(key); map.set(key, { h, nr, S }); if (map.size > cap) map.delete(map.keys().next().value); }
    };
  }
  // Everything cached that could hold a vertex of this patch: [entry, level step, offset x, offset y] in patch coordinates.
  function sources(cache, id, S) {
    const { face, level, i, j } = id, out = [], last = (1 << level) - 1;
    const want = (l, a, b, step, ox, oy) => { const e = cache.get(patchKey(face, l, a, b)); if (e && e.S === S) out.push([e, step, ox, oy]); };
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const a = i + di, b = j + dj;
      if (a >= 0 && b >= 0 && a <= last && b <= last) want(level, a, b, 0, a * S, b * S);
    }
    if (level > 0) want(level - 1, i >> 1, j >> 1, -1, (i >> 1) * S, (j >> 1) * S);
    for (let k = 0; k < 4; k++) { const a = 2 * i + (k & 1), b = 2 * j + (k >> 1); want(level + 1, a, b, 1, a * S, b * S); }
    return out;
  }

  /* One patch, computed a row at a time. step(budgetMs, now) works until the time is used up and returns the finished
     patch, or null to be called again; step() with no budget finishes. At least one row is done per call. */
  function createPatchJob(world, id, segments, options) {
    const S = segments || 16, side = S + 1, { face, level, i, j } = id, cells = S * (1 << level), R = world.radius;
    const cache = options && options.cache, rim = rimFor(S), grid = side * side, count = grid + rim.length;
    const positions = new Float32Array(count * 3), normals = new Float32Array(count * 3), heights = new Float32Array(count);
    const pts = new Float64Array(grid * 3), exact = cache ? new Float64Array(grid) : null;
    const K = world.fast ? world.fast.kernel : null, n1 = [0, 0, 0];
    const axis = face >> 1, ax = axis, ay = (axis + 1) % 3, az = (axis + 2) % 3, sign = face & 1 ? -1 : 1, d = [0, 0, 0];
    let from = null, y = 0, e = 0, maxError = 0, done = null;

    function vertices() {
      for (let x = 0; x < side; x++) {
        const p = y * side + x;
        // cubeDir without its arrays.
        const s = 2 * (i * S + x) / cells - 1, t = 2 * (j * S + y) / cells - 1, u = s * (0.75 + 0.25 * s * s), v = t * (0.75 + 0.25 * t * t);
        d[ax] = sign; d[ay] = u; d[az] = v;
        const a = u * u, b = v * v, l = Math.sqrt((Math.min(a, b) + Math.max(a, b)) + 1);
        const nx = d[0] / l, ny = d[1] / l, nz = d[2] / l;
        let h, found = false;
        if (from) for (let k = 0; k < from.length; k++) {
          const src = from[k], step = src[1];
          let gx = i * S + x, gy = j * S + y;
          if (step < 0) { if ((gx | gy) & 1) continue; gx >>= 1; gy >>= 1; } else if (step > 0) { gx *= 2; gy *= 2; }
          gx -= src[2]; gy -= src[3];
          if (gx < 0 || gy < 0 || gx > S || gy > S) continue;
          const q = gy * side + gx, nr = src[0].nr;
          h = src[0].h[q]; normals[p * 3] = nr[q * 3]; normals[p * 3 + 1] = nr[q * 3 + 1]; normals[p * 3 + 2] = nr[q * 3 + 2];
          found = true; cache.stats.reused++; break;
        }
        if (!found) {
          if (K) { const b = K.buf; b[0] = P6[0] = nx; b[1] = P6[1] = ny; b[2] = P6[2] = nz; K.run(); h = b[3]; normalInto(K, R, h, normals, p * 3); }
          else { n1[0] = nx; n1[1] = ny; n1[2] = nz; h = world.height(n1); normals.set(world.normal(n1), p * 3); }
          if (cache) cache.stats.computed++;
        }
        const r = R + h, px = nx * r, py = ny * r, pz = nz * r;
        pts[p * 3] = px; pts[p * 3 + 1] = py; pts[p * 3 + 2] = pz; heights[p] = h; if (exact) exact[p] = h;
        positions[p * 3] = px; positions[p * 3 + 1] = py; positions[p * 3 + 2] = pz;
      }
    }
    // Measured gap between the flat triangles and the true surface, at each cell's diagonal midpoint.
    function errors(row) {
      for (let x = 0; x < S; x++) {
        const a = (row * side + x + 1) * 3, b = ((row + 1) * side + x) * 3;
        const mx = (pts[a] + pts[b]) / 2, my = (pts[a + 1] + pts[b + 1]) / 2, mz = (pts[a + 2] + pts[b + 2]) / 2;
        const q = mx * mx + my * my + mz * mz, l = Math.sqrt(q);
        let h;
        if (K) { const b = K.buf; b[0] = mx / l; b[1] = my / l; b[2] = mz / l; K.run(); h = b[3]; } else { n1[0] = mx / l; n1[1] = my / l; n1[2] = mz / l; h = world.height(n1); }
        maxError = Math.max(maxError, Math.abs(l - R - h));
      }
    }
    function finish() {
      const skirtDepth = 2 * patchSize(world, level) / S + 0.5;
      for (let k = 0; k < rim.length; k++) {
        const p = rim[k], q = grid + k, x = pts[p * 3], yy = pts[p * 3 + 1], z = pts[p * 3 + 2];
        const l = Math.sqrt(x * x + yy * yy + z * z), c = (l - skirtDepth) / l;
        positions[q * 3] = x * c; positions[q * 3 + 1] = yy * c; positions[q * 3 + 2] = z * c;
        normals[q * 3] = normals[p * 3]; normals[q * 3 + 1] = normals[p * 3 + 1]; normals[q * 3 + 2] = normals[p * 3 + 2];
        heights[q] = heights[p];
      }
      const m = ((S / 2 | 0) * side + (S / 2 | 0)) * 3, center = [pts[m], pts[m + 1], pts[m + 2]];
      let radius = 0;
      for (let q = 0; q < count; q++) radius = Math.max(radius, Math.hypot(positions[q * 3] - center[0], positions[q * 3 + 1] - center[1], positions[q * 3 + 2] - center[2]));
      const indices = indicesFor(S, !!(face & 1)), key = patchKey(face, level, i, j);
      if (cache) cache.put(key, exact, normals, S);
      return {
        key, face, level, i, j, segments: S, positions, normals, heights, indices,
        gridVertices: grid, vertexCount: count, triangleCount: indices.length / 3,
        center, boundingRadius: radius, skirtDepth, maxError,
        bytes: positions.byteLength + normals.byteLength + heights.byteLength
      };
    }
    return {
      key: patchKey(face, level, i, j), id: { face, level, i, j },
      step(budgetMs, now) {
        if (done) return done;
        const time = now || clock, end = budgetMs === undefined ? Infinity : time() + budgetMs;
        // Looked up at the start of every slice: the cache may have changed since the last one.
        if (cache) from = sources(cache, id, S);
        do {
          if (y < side) { vertices(); y++; }
          else if (e < S) { errors(e); e++; }
          else return (done = finish());
        } while (end === Infinity || time() < end);
        return y >= side && e >= S ? (done = finish()) : null;
      }
    };
  }
  const generatePatch = (world, id, segments, options) => createPatchJob(world, id, segments, options).step();

  /* patches.js createStreamer, the same choices in the same order. Differences: children are remembered on their node
     instead of being looked up by a new string every frame, and pumpFor(budgetMs) spreads a patch over several frames.
     Extra options: cache (true or a createPatchCache; off by default, the gain is small), now (ms clock). */
  function createStreamer(world, options) {
    const o = Object.assign({ segments: 16, rootLevel: 1, maxLevel: 7, splitFactor: 1.5, maxBytes: 6 * 1024 * 1024, onLoad: null, onEvict: null, cache: false, now: null }, options);
    if (o.segments < 2 || o.segments > 128 || o.segments % 2) throw new Error('Genesis: segments must be even, 2 to 128');
    const cache = o.cache === true ? createPatchCache() : o.cache || null, jobOptions = { cache }, time = o.now || clock;
    const loaded = new Map(), touched = new Map(), nodes = new Map();
    let bytes = 0, tick = 0, queue = [], drawn = [], job = null;
    const stats = { generated: 0, evicted: 0, cancelled: 0, deferred: 0, peakBytes: 0, fallbacks: 0 };

    function node(face, level, i, j) {
      const key = patchKey(face, level, i, j); let q = nodes.get(key);
      if (!q) {
        const S = 1 << level, n = cubeDir(face, (2 * i + 1) / S - 1, (2 * j + 1) / S - 1);
        q = { key, face, level, i, j, center: mul(n, world.radius + world.surface(n)), kids: null, want: -1, split: -1 }; nodes.set(key, q);
      }
      return q;
    }
    function kids(q) {
      if (q.kids) return q.kids;
      const l = q.level + 1, i = 2 * q.i, j = 2 * q.j;
      return (q.kids = [node(q.face, l, i, j), node(q.face, l, i + 1, j), node(q.face, l, i, j + 1), node(q.face, l, i + 1, j + 1)]);
    }
    const roots = [];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 1 << o.rootLevel; i++) for (let j = 0; j < 1 << o.rootLevel; j++) roots.push(node(f, o.rootLevel, i, j));
    const rootKeys = new Set(roots.map(q => q.key));

    function accept(p) {
      loaded.set(p.key, p); touched.set(p.key, tick); bytes += p.bytes;
      stats.generated++; stats.peakBytes = Math.max(stats.peakBytes, bytes);
      if (o.onLoad) o.onLoad(p);
    }
    function evict(key) {
      const p = loaded.get(key); loaded.delete(key); touched.delete(key); bytes -= p.bytes; stats.evicted++;
      if (o.onEvict) o.onEvict(p);
    }
    roots.forEach(q => accept(generatePatch(world, q, o.segments, jobOptions)));
    const patchBytes = bytes / roots.length;
    if (o.maxBytes < bytes) throw new Error('Genesis: maxBytes is smaller than the coarse globe (' + bytes + ')');

    function update(eye, splitFactor) {
      tick++;
      const k = splitFactor || o.splitFactor, want = [], before = queue;
      const ex = eye[0], ey = eye[1], ez = eye[2];
      (function visit(list) {
        for (const q of list) {
          const size = patchSize(world, q.level);
          const d = Math.max(0, Math.hypot(ex - q.center[0], ey - q.center[1], ez - q.center[2]) - size * 0.7);
          q.want = tick; touched.set(q.key, tick);
          if (!loaded.has(q.key)) { touched.delete(q.key); want.push({ q, d }); }
          if (q.level < o.maxLevel && d < size * k) { q.split = tick; visit(kids(q)); }
        }
      })(roots);
      want.sort((a, b) => a.q.level - b.q.level || a.d - b.d || (a.q.key < b.q.key ? -1 : 1));
      queue = want.map(w => w.q);
      for (const q of before) if (q.want !== tick) stats.cancelled++;
      if (job && !isWanted(job.key)) job = null;
      if (nodes.size > 20000) { for (const key of nodes.keys()) if (!isWanted(key) && !rootKeys.has(key)) nodes.delete(key); roots.forEach(forget); }
      select();
    }
    // Pruned nodes must not stay reachable through remembered children.
    function forget(q) {
      if (!q.kids) return;
      for (const c of q.kids) forget(c);
      if (!q.kids.every(c => nodes.get(c.key) === c)) q.kids = null;
    }
    function isWanted(key) { const q = nodes.get(key); return !!q && q.want === tick; }
    function makeRoom() {
      while (bytes + patchBytes > o.maxBytes) {
        let old = null, age = Infinity;
        for (const [key, t] of touched) if (t < age && !isWanted(key) && !rootKeys.has(key)) { old = key; age = t; }
        if (!old) return false;
        evict(old);
      }
      return true;
    }
    // The job to work on: the one in hand, else the next in the queue. Null when there is none or no room.
    function current() {
      if (job) return job;
      if (!queue.length) return null;
      if (!makeRoom()) { stats.deferred += queue.length; queue = []; return null; }
      return (job = createPatchJob(world, queue.shift(), o.segments, jobOptions));
    }
    function complete(p) {
      job = null;
      const at = queue.findIndex(q => q.key === p.key); // an update while the job ran puts it back in the queue
      if (at >= 0) queue.splice(at, 1);
      if (!loaded.has(p.key)) accept(p);
    }
    function pump(limit) {
      let done = 0;
      while (done < limit && current()) { complete(job.step()); done++; }
      if (done) select();
      return done;
    }
    // Works for budgetMs (a row of a patch at the least) and returns how many patches were finished.
    function pumpFor(budgetMs) {
      const end = time() + budgetMs; let done = 0, left = budgetMs;
      while (current()) {
        const p = job.step(Math.max(0, left), time);
        if (p) { complete(p); done++; }
        left = end - time();
        if (left <= 0) break;
      }
      if (done) select();
      return done;
    }
    function select() {
      drawn = []; stats.fallbacks = 0;
      const covers = q => loaded.has(q.key) || (q.split === tick && kids(q).every(covers));
      (function visit(list) {
        for (const q of list) {
          if (q.split === tick) {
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
      update, pump, pumpFor, visible: () => drawn, isLoaded: key => loaded.has(key), get: key => loaded.get(key), busy: () => !!job,
      clear() { for (const key of [...loaded.keys()]) evict(key); queue = []; drawn = []; job = null; if (cache) cache.clear(); },
      info: () => Object.assign({ loaded: loaded.size, drawn: drawn.length, pending: queue.length + (job ? 1 : 0), bytes, maxBytes: o.maxBytes, triangles: drawn.reduce((s, p) => s + p.triangleCount, 0) }, stats)
    };
  }

  /* ---- landing.js nearestSafe, paused after every landingCheck. Same spots in the same order, same answer. ---- */
  function soundList(list) {
    return !list || (Array.isArray(list) && list.every(o => !!o && Array.isArray(o.n) && o.n.length === 3 && o.n.every(Number.isFinite) && Math.abs(Math.hypot(...o.n) - 1) < 1e-3 && Number.isFinite(o.radius) && o.radius >= 0));
  }
  function* hintSteps(world, n0, h0, obstacles) {
    if (!soundList(obstacles)) return null;
    const n = unit(n0), h = tangent(n, h0), known = new Map();
    const wrap = d => ((d % 360) + 360) % 360;
    function* fits(d) {
      const k = wrap(d);
      if (!known.has(k)) { known.set(k, L.landingCheck(world, n, k ? turnHeading(n, h, k * DEG) : h, null, obstacles).ok); yield; }
      return known.get(k);
    }
    const short = d => Math.abs(((d + 180) % 360 + 360) % 360 - 180);
    const coarse = []; for (let d = 0; d < 360; d += 5) coarse.push(yield* fits(d));
    if (!coarse.includes(true)) return null;
    let best = null;
    const offer = (from, to) => { const width = to - from, mid = Math.floor((from + to) / 2); if (!best || width > best.width || (width === best.width && short(mid) < short(best.mid))) best = { width, mid, margin: Math.min(mid - from, to - mid) }; };
    if (!coarse.includes(false)) { let d = 0; while (d < 360 && (yield* fits(d))) d++; if (d === 360) return { turn: 0, heading: h, margin: Math.PI }; }
    const seen = new Set();
    for (let i = 0; i < 72; i++) {
      if (!coarse[i] || seen.has(i * 5)) continue;
      let a = i * 5, b = a; while (b - a < 360 && (yield* fits(a - 1))) a--; while (b - a < 359 && (yield* fits(b + 1))) b++;
      for (let d = a; d <= b; d++) seen.add((d % 360 + 360) % 360);
      offer(a, b);
    }
    const d = ((best.mid + 180) % 360 + 360) % 360 - 180;
    return { turn: d * DEG, heading: d ? turnHeading(n, h, d * DEG) : h, margin: best.margin * DEG };
  }
  function tooSteep(world, n) {
    const h = tangent(n, [0, 1, 0]), right = cross(h, n), base = world.radius + world.surface(n);
    const y = (x, z) => {
      const d = unit([n[0] * base + right[0] * x - h[0] * z, n[1] * base + right[1] * x - h[1] * z, n[2] * base + right[2] * x - h[2] * z]);
      return (world.radius + world.height(d)) * dot(d, n) - base;
    };
    return Math.hypot(y(3, 0) - y(-3, 0), y(0, 3) - y(0, -3)) / 6 > 2 * Math.tan(L.KESTREL.maxTilt);
  }
  function* safeSteps(world, n0, radius, h0, obstacles) {
    if (!soundList(obstacles)) return null;
    const n = unit(n0), h = tangent(n, h0 || [0, 1, 0]), right = cross(h, n), limit = radius > 0 ? radius : 120;
    for (let r = 0; r <= limit; r += 3) {
      const count = r ? Math.ceil(2 * Math.PI * r / 3) : 1;
      for (let i = 0; i < count; i++) {
        const a = 2 * Math.PI * i / count, m = add(mul(h, Math.cos(a)), mul(right, Math.sin(a))), s = r / world.radius, p = r ? arc(n, m, s) : n;
        yield;
        if (world.height(p) <= L.KESTREL.minDry || tooSteep(world, p)) continue;
        const hint = yield* hintSteps(world, p, r ? tangent(p, transport(h, n, m, s)) : h, obstacles);
        if (hint) return { n: p, h: hint.heading, distance: angle(n, p) * world.radius, bearing: r ? L.compass(n, m) : 0, turn: r ? L.turnToward(n, h, p) : 0 };
      }
    }
    return null;
  }
  // step(budgetMs, now) returns {done, result}. step() with no budget finishes the search.
  function sliced(steps) {
    let state = { done: false, result: null };
    return {
      step(budgetMs, now) {
        if (state.done) return state;
        const time = now || clock, end = budgetMs === undefined ? Infinity : time() + budgetMs;
        do {
          const r = steps.next();
          if (r.done) return (state = { done: true, result: r.value });
        } while (end === Infinity || time() < end);
        return state;
      }
    };
  }
  const createSafeSearch = (world, n, radius, h, obstacles) => sliced(safeSteps(world, n, radius, h, obstacles));
  const createHeadingSearch = (world, n, h, obstacles) => sliced(hintSteps(world, n, h, obstacles));

  return { createHeight, wrapWorld, generatePatch, createPatchJob, createPatchCache, createStreamer, createSafeSearch, createHeadingSearch };
});
