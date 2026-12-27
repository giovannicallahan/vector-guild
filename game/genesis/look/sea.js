/* Genesis look: the sea. root.GenesisLook.sea.create({ THREE, core, world, scene, camera, renderer }) -> { update, dispose, info }.
   One transparent shell at sea level, shaded per pixel from the real sea-floor depth. Nothing is displaced: the drawn
   surface is the sphere the walker skims on. Depth comes from world.height, in two textures: the whole planet (3 m a
   texel) and a finer window round the eye (0.75 m), both baked in small slices so no frame waits for them.
   Works on WebGL1 and WebGL2: no derivatives, no texture LOD calls, no loops over textures. */
(function (root) {
'use strict';
var LIFT = .03, HALF = 48, WIN = 128, MOVE = 10, LOW = 80, WAVE = 256, SHALLOW = 4, DEEP = 40;
/* Two copies of one wave map: tile size (m), root-mean-square slope, drift (tiles a second). */
var LAYERS = [{ tile: 4.7, slope: .08, drift: [.060, .037] }, { tile: 21.3, slope: .085, drift: [-.017, .028] }];
var TAU = 2 * Math.PI, serial = 0;
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function fract(x) { return x - Math.floor(x); }

/* ---- depth textures: positive under water, negative on land (m) ----
   WebGL2: one half-float channel. WebGL1: bytes, R = -4..4 m finely, G = 0..40 m coarsely. */
function codec(T, bytes) {
  return bytes ? {
    name: 'bytes', make: function (n) { return new Uint8Array(n * 4); },
    put: function (a, i, d) { a[4 * i] = Math.round(clamp(d / (2 * SHALLOW) + .5, 0, 1) * 255); a[4 * i + 1] = Math.round(clamp(d / DEEP, 0, 1) * 255); a[4 * i + 3] = 255; },
    get: function (a, i) { return a[4 * i] < 255 ? (a[4 * i] / 255 - .5) * 2 * SHALLOW : a[4 * i + 1] / 255 * DEEP; },
    texture: function (a, w, h) { return new T.DataTexture(a, w, h, T.RGBAFormat, T.UnsignedByteType); }
  } : {
    name: 'half', make: function (n) { return new Uint16Array(n); },
    put: function (a, i, d) { a[i] = T.DataUtils.toHalfFloat(d); },
    get: function (a, i) { return T.DataUtils.fromHalfFloat(a[i]); },
    texture: function (a, w, h) { return new T.DataTexture(a, w, h, T.RedFormat, T.HalfFloatType); }
  };
}
/* Texel centre to direction for the planet map (row 0 is the south pole; longitude 0 is +Z, 90 is +X, as in core). */
function mapDir(i, j, w, h) {
  var la = ((j + .5) / h - .5) * Math.PI, lo = ((i + .5) / w - .5) * TAU, c = Math.cos(la);
  return [Math.sin(lo) * c, Math.sin(la), Math.cos(lo) * c];
}

/* ---- wave map: R,G slope, B slope squared, A height. Mip levels average slope and slope squared separately, so detail
   that is too far to draw comes back as roughness instead of shimmer. ---- */
var SR = 5, VR = 12;
function waveMap() {
  var N = WAVE, h = new Float32Array(N * N), cosine = new Float32Array(N), q = 77, i, x, y, sum = 0;
  function next() { q = q * 48271 % 2147483647; return q / 2147483647; }
  for (i = 0; i < N; i++) cosine[i] = Math.cos(TAU * i / N);
  for (i = 0; i < 60; i++) {
    /* Whole waves per tile, so it repeats without a seam. Mostly one wind, some cross sea. */
    var k = 3 * Math.pow(20, next()), a = .6 + (next() + next() - 1) * 1.9, kx = Math.round(k * Math.cos(a)), ky = Math.round(k * Math.sin(a)), l = Math.hypot(kx, ky) || 1, amp = Math.pow(l, -1), p = Math.floor(next() * N);
    if (!kx && !ky) continue;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) h[y * N + x] += amp * cosine[(kx * x + ky * y + p) & (N - 1)];
  }
  for (i = 0; i < N * N; i++) sum += h[i] * h[i];
  var s = 1 / Math.sqrt(sum / (N * N)); for (i = 0; i < N * N; i++) { h[i] *= s; h[i] += .16 * h[i] * h[i]; } /* sharper crests, flatter troughs */
  var gx = new Float32Array(N * N), gy = new Float32Array(N * N); sum = 0;
  for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
    i = y * N + x; gx[i] = h[y * N + ((x + 1) & (N - 1))] - h[y * N + ((x - 1) & (N - 1))]; gy[i] = h[((y + 1) & (N - 1)) * N + x] - h[((y - 1) & (N - 1)) * N + x];
    sum += gx[i] * gx[i] + gy[i] * gy[i];
  }
  s = 1 / Math.sqrt(sum / (N * N)); var out = new Uint8Array(N * N * 4);
  for (i = 0; i < N * N; i++) {
    var u = clamp(gx[i] * s, -SR / 2, SR / 2), v = clamp(gy[i] * s, -SR / 2, SR / 2);
    out[4 * i] = Math.round((u / SR + .5) * 255); out[4 * i + 1] = Math.round((v / SR + .5) * 255);
    out[4 * i + 2] = Math.round(clamp((u * u + v * v) / VR, 0, 1) * 255); out[4 * i + 3] = Math.round(clamp(h[i] / 6 + .5, 0, 1) * 255);
  }
  return out;
}

/* A cap round the eye: rings close together underfoot and wide far away, so the flat triangles sag under 2 cm within
   100 m. It reaches 100 degrees round the planet, past any horizon. */
function capGeometry(T, r) {
  var A = 128, K = 64, far = 100 * Math.PI / 180, bend = 4, pos = new Float32Array((K * A + 1) * 3), idx = [], k, a;
  pos[1] = r;
  for (k = 1; k <= K; k++) {
    var t = far * (Math.exp(bend * k / K) - 1) / (Math.exp(bend) - 1), y = r * Math.cos(t), s = r * Math.sin(t);
    for (a = 0; a < A; a++) pos.set([s * Math.sin(TAU * a / A), y, s * Math.cos(TAU * a / A)], (1 + (k - 1) * A + a) * 3);
  }
  for (a = 0; a < A; a++) idx.push(0, 1 + a, 1 + (a + 1) % A);
  for (k = 1; k < K; k++) for (a = 0; a < A; a++) { var p = 1 + (k - 1) * A + a, q = 1 + (k - 1) * A + (a + 1) % A; idx.push(p, p + A, q, q, p + A, q + A); }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(idx), 1));
  g.boundingSphere = new T.Sphere(new T.Vector3(), r); return g;
}

var VERTEX = [
  '#include <common>', '#include <fog_pars_vertex>', 'varying vec3 vWorld;',
  'void main() {', '  vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz;', '  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;', '  #include <fog_vertex>', '}'
].join('\n');
var FRAGMENT = [
  '#include <common>', '#include <fog_pars_fragment>',
  'varying vec3 vWorld;',
  'uniform sampler2D uMap, uNear, uWaves;',
  'uniform float uNearOn, uSwash;',
  'uniform vec3 uC, uA, uB, uSun, uSunLight, uAmbient, uHorizon, uZenith, uShallow, uDeep, uSand, uSilt, uMud;',
  'uniform vec4 uTile, uDrift;',
  'float decode(vec4 t) {',
  '#ifdef SEA_BYTES',
  '  return t.r < 0.99 ? (t.r - 0.5) * SEA_FINE : t.g * SEA_DEEP;',
  '#else', '  return t.r;', '#endif', '}',
  /* the planet map, and the fine window where the eye is */
  'float depthAt(vec3 n) {',
  '  float d = decode(texture2D(uMap, vec2(atan(n.x, n.z) / 6.28318531 + 0.5, asin(clamp(n.y, -1.0, 1.0)) / 3.14159265 + 0.5)));',
  '  vec2 q = vec2(dot(n, uA), dot(n, uB)) * uNear2;',
  '  float k = uNearOn * step(0.0, dot(n, uC)) * (1.0 - smoothstep(0.7, 0.95, max(abs(q.x), abs(q.y))));',
  '  return mix(d, decode(texture2D(uNear, clamp(q, -1.0, 1.0) * 0.5 + 0.5)), k);', '}',
  /* one wave layer on the three axis planes: world slope, unresolved slope variance, height */
  'void layer(vec3 p, vec3 w, vec2 drift, out vec3 g, out float v, out float h) {',
  '  vec4 a = texture2D(uWaves, p.yz + drift), b = texture2D(uWaves, p.zx + drift), c = texture2D(uWaves, p.xy + drift);',
  '  vec2 x = (a.xy - 0.502) * SR, y = (b.xy - 0.502) * SR, z = (c.xy - 0.502) * SR;',
  '  g = w.x * vec3(0.0, x) + w.y * vec3(y.y, 0.0, y.x) + w.z * vec3(z, 0.0);',
  '  v = dot(w, max(vec3(0.0), vec3(a.z, b.z, c.z) * VR - vec3(dot(x, x), dot(y, y), dot(z, z))));',
  '  h = (dot(w, vec3(a.w, b.w, c.w)) - 0.5) * 6.0;', '}',
  'void main() {',
  '  vec3 n = normalize(vWorld), toEye = cameraPosition - vWorld; float far = length(toEye); vec3 V = toEye / far;',
  '  float depth = depthAt(n);',
  '  if (depth < -0.12) discard;',
  '  vec3 w = n * n; w *= w; w /= w.x + w.y + w.z;',
  '  vec3 g1, g2; float v1, v2, h1, h2;',
  '  layer(vWorld * uTile.x, w, uDrift.xy, g1, v1, h1); layer(vWorld * uTile.y, w, uDrift.zw, g2, v2, h2);',
  /* calmer in the shallows */
  '  float calm = mix(0.45, 1.0, smoothstep(0.1, 2.0, depth));',
  /* A repeating pattern shows from far off, so each layer turns wholly into roughness: the small one by 90 m, the big one by 200 m. */
  '  float k1 = 1.0 - smoothstep(18.0, 90.0, far), k2 = 1.0 - smoothstep(45.0, 200.0, far), s1 = uTile.z * calm, s2 = uTile.w * calm;',
  '  float rough = 0.0014 + s1 * s1 * mix(1.0, v1, k1) + s2 * s2 * mix(1.0, v2, k2);',
  '  vec3 g = g1 * s1 * k1 + g2 * s2 * k2; g -= n * dot(g, n); h1 *= k1; h2 *= 1.0 - smoothstep(20.0, 90.0, far);',
  '  vec3 N = normalize(n - g);',
  '  float nv = max(dot(N, V), 0.02), sigma = sqrt(rough);',
  /* Fresnel for a rough sea (Bruneton 2010): the far sea does not turn into a mirror */
  '  float F = 0.02 + 0.98 * pow(1.0 - nv, 5.0 * exp(-2.69 * sigma)) / (1.0 + 22.7 * pow(sigma, 1.5));',
  /* light through the water: the ray bends down, so the path is at most 1.5 times the depth */
  '  float mu = max(dot(n, V), 0.0), path = max(depth, 0.0) / sqrt(1.0 - (1.0 - mu * mu) / 1.777);',
  '  float murk = 1.0 - exp(-0.62 * path);',
  '  float day = max(dot(n, uSun), 0.0);',
  '  vec3 light = uAmbient + uSunLight * mix(day, max(dot(N, uSun), 0.0), 0.7);',
  '  vec3 body = mix(uDeep, uShallow, exp(-0.24 * max(depth, 0.0))) * light;',
  '  body += uShallow * light * 0.10 * clamp(h1 * 0.4 + h2 * 0.6, -0.6, 2.0) * calm;',
  '  vec3 R = reflect(-V, N); vec3 sky = mix(uHorizon, uZenith, pow(clamp(dot(R, n), 0.0, 1.0), 0.55));',
  /* sun glint: Beckmann slopes, with the unresolved waves as roughness */
  '  vec3 H = normalize(V + uSun); float nh = max(dot(N, H), 0.001), n2 = nh * nh;',
  '  float D = exp((n2 - 1.0) / (n2 * rough)) / (3.14159265 * rough * n2 * n2);',
  '  float hv = max(dot(H, V), 0.0), glint = D * (0.02 + 0.98 * pow(1.0 - hv, 5.0)) / (4.0 * max(nv, 0.12)) * smoothstep(-0.02, 0.12, dot(n, uSun));',
  '  float flash = min(glint * 2.0, 50.0); vec3 spark = uSunLight * flash / (1.0 + 0.4 * flash);',
  /* foam: a thin broken edge that breathes, and one or two lines coming in behind it */
  '  float px = far * 0.0016, slant = clamp(mu * 4.0, 0.15, 1.0);', /* thinner where the eye looks along the water: the floor behind the line is far below */
  '  float grain = h1 * 0.55 + h2 * 0.45, reach = 0.05 + 0.03 * k1 * sin(uSwash + h2 * 1.2);',
  '  float lip = 1.0 - smoothstep(reach, reach + 0.11 + px * 0.3, depth);',
  '  float wash = sin(depth * 15.0 + uSwash + h2 * 0.9);',
  '  float lines = smoothstep(0.72, 0.98, wash) * (1.0 - smoothstep(0.2, 0.75, depth)) * (1.0 - smoothstep(25.0, 70.0, far));',
  '  float torn = clamp(0.34 - 0.24 * grain + 0.34 * length(g1) * k1, 0.14, 0.95);',
  '  float foam = 0.9 * smoothstep(torn, torn + 0.3, max(lip, lines * 0.8 * smoothstep(-0.6, 1.0, h2)));',
  '  vec3 white = vec3(0.95, 0.98, 0.98) * (uAmbient + uSunLight * day);',
  /* everything as one layer over the sea floor, then a soft start at the water line */
  '  float under = murk * (1.0 - F);',
  /* The floor is coloured here too, from the depth right below. The terrain under the sea is only seen in the last
     centimetres: its far slopes would otherwise show through as hard outlines, which bent light does not do. */
  '  vec3 floorTint = depth < 1.5 ? mix(uSand, uSilt, max(depth, 0.0) / 1.5) : mix(uSilt, uMud, clamp((depth - 1.5) / 8.0, 0.0, 1.0));',
  '  float solid = smoothstep(0.0, 0.1 * slant, depth), bed = (1.0 - murk) * (1.0 - F) * solid;',
  '  floorTint *= light * (1.0 + 0.16 * clamp(h1 * 0.8 + h2 * 0.2, -1.0, 2.0) * solid);',
  '  vec3 rgb = floorTint * bed + body * under + sky * F + spark; float alpha = bed + under + F; alpha = clamp(max(alpha, max(spark.r, spark.g)), 0.001, 1.0);',
  '  rgb = mix(rgb, white, foam); alpha = mix(alpha, 1.0, foam);',
  '  float edge = smoothstep(-0.02, 0.07 * slant + px * 0.25, depth);',
  '  if (alpha * edge < 0.004) discard;',
  '  gl_FragColor = vec4(rgb / alpha, alpha * edge);',
  '  #include <tonemapping_fragment>', '  #include <colorspace_fragment>', '  #include <fog_fragment>', '}'
].join('\n');

/* o also takes, all optional: mapWidth (1024), budgetMs (1.5 a frame), webgl1 (force the byte path), colors { shallow, deep, sand }. */
function create(o) {
  var T = o.THREE, core = o.core, world = o.world, scene = o.scene, renderer = o.renderer, R = world.radius + world.seaLevel;
  var caps = renderer && renderer.capabilities, bytes = !!o.webgl1 || !(caps && caps.isWebGL2), code = codec(T, bytes);
  var now = root.performance && root.performance.now ? function () { return root.performance.now(); } : Date.now, budget = o.budgetMs || 1.5;
  var trash = [], dead = false, W = o.mapWidth || 1024, cost = { map: 0, waves: 0, slices: 0, longestSlice: 0, windows: 0 };
  function keep(x) { trash.push(x); return x; }
  function depthOf(n) { return world.seaLevel - world.height(n); }

  /* ---- baking in slices ---- */
  function job(w, h, dir, done) {
    var a = code.make(w * h), i = 0, n = w * h;
    return { step: function (ms) {
      var t0 = now(), end = t0 + ms;
      while (i < n) { code.put(a, i, depthOf(dir(i % w, (i / w) | 0))); i++; if (!(i & 63) && now() >= end) break; }
      if (i >= n) { done(a); return true; } return false;
    } };
  }
  function linear(t, repeat) { t.magFilter = t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.wrapS = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.wrapT = T.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
  function mapJob(w, done) { return job(w, w / 2, function (i, j) { return mapDir(i, j, w, w / 2); }, done); }

  /* A half-size map at once, so the first frame is right; the full one replaces it while the game runs. */
  var t0 = now(), map = null, mapW = W / 2, uniforms;
  mapJob(mapW, function (a) { map = linear(code.texture(a, mapW, mapW / 2), true); }).step(Infinity); cost.map = now() - t0;
  var fine = mapJob(W, function (a) { var old = map; map = linear(code.texture(a, W, W / 2), true); mapW = W; uniforms.uMap.value = map; old.dispose(); });
  var nearTexture = keep(linear(code.texture(code.make(WIN * WIN), WIN, WIN))), near = null, nearJob = null;
  t0 = now();
  var waves = keep(new T.DataTexture(waveMap(), WAVE, WAVE, T.RGBAFormat, T.UnsignedByteType)); cost.waves = now() - t0;
  waves.wrapS = waves.wrapT = T.RepeatWrapping; waves.magFilter = T.LinearFilter; waves.minFilter = T.LinearMipmapLinearFilter; waves.generateMipmaps = true;
  waves.anisotropy = caps && caps.getMaxAnisotropy ? Math.min(4, caps.getMaxAnisotropy()) : 1; waves.needsUpdate = true;

  var tone = o.colors || {};
  uniforms = Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog), {
    uMap: { value: map }, uNear: { value: nearTexture }, uWaves: { value: waves }, uNearOn: { value: 0 }, uSwash: { value: 0 },
    uC: { value: new T.Vector3(0, 0, 1) }, uA: { value: new T.Vector3(1, 0, 0) }, uB: { value: new T.Vector3(0, 1, 0) }, uSun: { value: new T.Vector3(0, 1, 0) },
    /* What the present view.js lights give a flat surface: intensity / pi. */
    uSunLight: { value: new T.Color(0xffecd0).multiplyScalar(2.2 / Math.PI) }, uAmbient: { value: new T.Color(0xd4e6f2).multiplyScalar(1.5 / Math.PI) },
    uHorizon: { value: new T.Color(0x9fd0dc) }, uZenith: { value: new T.Color(0x3f86b4) },
    uShallow: { value: new T.Color(tone.shallow === undefined ? 0x2fa3a0 : tone.shallow) }, uDeep: { value: new T.Color(tone.deep === undefined ? 0x0a3f5c : tone.deep) },
    /* the sea floor at the water line, at 1.5 m and from 10 m down; sand is view.js's own beach colour */
    uSand: { value: new T.Color(tone.sand === undefined ? 0xe2c48b : tone.sand) }, uSilt: { value: new T.Color(0xb59f6e) }, uMud: { value: new T.Color(0x3f4a40) },
    uTile: { value: new T.Vector4(1 / LAYERS[0].tile, 1 / LAYERS[1].tile, LAYERS[0].slope, LAYERS[1].slope) }, uDrift: { value: new T.Vector4() }
  });
  function num(x) { return x.toFixed(4); }
  var defines = { SR: num(SR), VR: num(VR), uNear2: num(R / HALF) };
  if (bytes) { defines.SEA_BYTES = 1; defines.SEA_FINE = num(2 * SHALLOW); defines.SEA_DEEP = num(DEEP); }
  var material = keep(new T.ShaderMaterial({ uniforms: uniforms, defines: defines, vertexShader: VERTEX, fragmentShader: FRAGMENT, fog: true, transparent: true, depthTest: true, depthWrite: true, side: T.FrontSide }));
  material.name = 'genesis-sea';
  /* After the solid ground, before labels and stars, and it writes depth so those are hidden behind the sea's horizon. */
  var mesh = new T.Mesh(keep(capGeometry(T, R + LIFT)), material); mesh.name = 'genesis-sea-' + (++serial); mesh.renderOrder = -1; mesh.frustumCulled = false; scene.add(mesh);

  var UP = new T.Vector3(0, 1, 0), dir = new T.Vector3(), clock = 0, frozen = false;
  function startWindow(n) {
    var a = core.tangent(n, [0, 1, 0]), b = core.cross(n, a);
    nearJob = job(WIN, WIN, function (i, j) {
      var x = ((i + .5) / WIN * 2 - 1) * HALF / R, y = ((j + .5) / WIN * 2 - 1) * HALF / R, z = Math.sqrt(1 - x * x - y * y);
      return [a[0] * x + b[0] * y + n[0] * z, a[1] * x + b[1] * y + n[1] * z, a[2] * x + b[2] * y + n[2] * z];
    }, function (data) {
      nearTexture.image.data = data; nearTexture.needsUpdate = true; near = n; cost.windows++;
      uniforms.uC.value.fromArray(n); uniforms.uA.value.fromArray(a); uniforms.uB.value.fromArray(b);
    });
  }
  function bake(n, altitude, ms) {
    var low = altitude < LOW; uniforms.uNearOn.value = near && low ? 1 : 0;
    if (!low) nearJob = null; else if (!nearJob && (!near || core.angle(near, n) * R > MOVE)) startWindow(n);
    if (!nearJob && !fine) return;
    var t = now();
    if (nearJob) { if (nearJob.step(ms)) { nearJob = null; uniforms.uNearOn.value = 1; } } else if (fine.step(ms)) fine = null;
    cost.slices++; cost.longestSlice = Math.max(cost.longestSlice, now() - t);
  }

  return {
    /* frame: { time, eye, altitude, sun, reducedMotion, scene } and, optional, sunLight and ambient (THREE.Color, already
       times intensity / pi), horizon and zenith (THREE.Color) when the sky is more than one colour. */
    update: function (frame) {
      if (dead) return;
      dir.fromArray(frame.eye).normalize(); mesh.quaternion.setFromUnitVectors(UP, dir);
      bake(dir.toArray(), frame.altitude || 0, budget);
      /* Reduced motion holds the water at the moment it was asked for. */
      frozen = !!frame.reducedMotion; if (!frozen) clock = frame.time || 0;
      var a = LAYERS[0].drift, b = LAYERS[1].drift;
      uniforms.uDrift.value.set(fract(a[0] * clock), fract(a[1] * clock), fract(b[0] * clock), fract(b[1] * clock)); uniforms.uSwash.value = (clock * .9) % TAU;
      if (frame.sun) uniforms.uSun.value.fromArray(frame.sun).normalize();
      if (frame.sunLight) uniforms.uSunLight.value.copy(frame.sunLight); if (frame.ambient) uniforms.uAmbient.value.copy(frame.ambient);
      /* The sea mirrors the sky that is drawn: the fog colour at the horizon, a deeper blue of it overhead. */
      var h = uniforms.uHorizon.value, z = uniforms.uZenith.value;
      if (frame.horizon) h.copy(frame.horizon); else if (scene.fog) h.copy(scene.fog.color);
      if (frame.zenith) z.copy(frame.zenith); else z.setRGB(h.r * .32, h.g * .52, h.b * .74);
    },
    /* Finish every pending bake now (tests and still pictures). */
    settle: function (eye, altitude) { if (dead) return; var n = dir.fromArray(eye).normalize().toArray(), i = 0; do bake(n, altitude || 0, 1e9); while ((nearJob || fine) && ++i < 9); },
    /* Depth (m) the shader starts from at a direction: bilinear, from the planet map. */
    depthAt: function (n) {
      if (dead) return NaN;
      var h = mapW / 2, x = (Math.atan2(n[0], n[2]) / TAU + .5) * mapW - .5, y = clamp((Math.asin(clamp(n[1], -1, 1)) / Math.PI + .5) * h - .5, 0, h - 1), i = Math.floor(x), j = Math.min(h - 2, Math.floor(y)), u = x - i, v = y - j, d = map.image.data;
      function at(p, q) { return code.get(d, q * mapW + ((p + mapW) % mapW)); }
      return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
    },
    mesh: mesh,
    info: function () {
      return { path: bytes ? 'webgl1' : 'webgl2', codec: code.name, disposed: dead, frozen: frozen, clock: clock, mapWidth: mapW, pending: !!(fine || nearJob), window: near ? near.slice() : null, windowOn: uniforms.uNearOn.value === 1,
        triangles: mesh.geometry.index ? mesh.geometry.index.count / 3 : 0, drawCalls: 1, textureBytes: dead ? 0 : (map.image.data.byteLength + nearTexture.image.data.byteLength + Math.round(waves.image.data.byteLength * 4 / 3)), cost: Object.assign({}, cost) };
    },
    dispose: function () {
      if (dead) return; dead = true; fine = nearJob = null;
      scene.remove(mesh); map.dispose(); trash.forEach(function (x) { x.dispose(); }); trash = [];
    }
  };
}
root.GenesisLook = root.GenesisLook || {};
root.GenesisLook.sea = { create: create, mapDir: mapDir };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisLook.sea;
})(typeof globalThis !== 'undefined' ? globalThis : this);
