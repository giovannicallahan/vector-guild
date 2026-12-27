/* Genesis look: the parked Kestrel's shadow. window.GenesisLook.shadow.create({THREE, core, world, scene}). No shadow maps.
   A mesh laid on world.height under the ship darkens the ground by multiplying it: close under the belly and pads because
   the ship hides the sky there, and along the light because five boxes of the hull's size hide the sun.
   Ship-local meters as in core/landing.js: +X right, +Y up, -Z forward, origin at the deck centre. */
(function (root) {
'use strict';
var LIFT = .02, CELL = .375, REACH = 15, MARGIN = 2.2, REFIT = Math.cos(8 * Math.PI / 180);
/* [x0, y0, z0, x1, y1, z1]; pods and wings are mirrored in the shader. */
var BODY = [-3.1, -.24, -6.5, 3.1, 3.2, 5.1], POD = [3.4, .4, -3.95, 6.2, 3.8, 5.3], WING = [6.2, 1.9, .4, 8.6, 2.9, 4.8];
var PLAN = { x: 8.66, z0: -6.69, z1: 7.6, top: 3.6 };
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
/* How far a shadow of the hull's height reaches, on level ground, ship-local [x, z]. */
function offset(sun) { var y = Math.max(sun[1], .05), x = -sun[0] / y * PLAN.top, z = -sun[2] / y * PLAN.top, l = Math.hypot(x, z), k = l > REACH ? REACH / l : 1; return [x * k, z * k]; }
function bounds(sun) { var d = offset(sun); return [Math.min(-PLAN.x, -PLAN.x + d[0]) - MARGIN, Math.max(PLAN.x, PLAN.x + d[0]) + MARGIN, Math.min(PLAN.z0, PLAN.z0 + d[1]) - MARGIN, Math.max(PLAN.z1, PLAN.z1 + d[1]) + MARGIN]; }
function toLocal(f, v) { return [dot(v, f.right), dot(v, f.up), -dot(v, f.forward)]; }
/* The mesh as plain arrays: positions relative to the ship's origin, ship-local positions, and 0 at the rim to 1 inside. */
function fit(core, world, f, sun) {
  var b = bounds(sun), nx = Math.ceil((b[1] - b[0]) / CELL), nz = Math.ceil((b[3] - b[2]) / CELL), side = nx + 1, count = side * (nz + 1);
  var local = new Float32Array(count * 3), position = new Float32Array(count * 3), edge = new Float32Array(count), index = new Uint16Array(nx * nz * 6), o = f.origin;
  for (var j = 0, k = 0; j <= nz; j++) for (var i = 0; i <= nx; i++, k++) {
    var x = b[0] + (b[1] - b[0]) * i / nx, z = b[2] + (b[3] - b[2]) * j / nz, p = [0, 1, 2].map(function (a) { return o[a] + f.right[a] * x - f.up[a] * .66 - f.forward[a] * z; });
    var n = core.unit(p), r = world.radius + world.surface(n) + LIFT, q = [n[0] * r - o[0], n[1] * r - o[1], n[2] * r - o[2]];
    position.set(q, k * 3); local.set(toLocal(f, q), k * 3); // relative to the ship, for 32-bit accuracy
    edge[k] = clamp(Math.min(x - b[0], b[1] - x, z - b[2], b[3] - z) / 1.6, 0, 1);
  }
  for (var v = 0, t = 0; v < nz; v++) for (var s = 0; s < nx; s++, t += 6) { var a = v * side + s; index.set([a, a + side, a + 1, a + 1, a + side, a + side + 1], t); }
  return { position: position, local: local, edge: edge, index: index, bounds: b, count: count };
}
var V = ['attribute vec3 local; attribute float edge; varying vec3 vP; varying float vEdge;', '#include <common>', '#include <fog_pars_vertex>', '#include <logdepthbuf_pars_vertex>', 'void main() {',
  '  vP = local; vEdge = edge; vec4 mvPosition = modelViewMatrix * vec4(position, 1.);',
  /* Slid 0.15 % toward the eye along its own sight line: same place on the screen, but in front of a slightly coarser ground. */
  '  mvPosition.xyz *= .9985; gl_Position = projectionMatrix * mvPosition;', '  #include <logdepthbuf_vertex>', '  #include <fog_vertex>', '}'].join('\n');
function vec(a) { return 'vec3(' + a.map(function (x) { return x.toFixed(3); }).join(', ') + ')'; }
function box(b) { return 'block(' + vec(b.slice(0, 3)) + ', ' + vec(b.slice(3)) + ')'; }
function other(b) { return [-b[3], b[1], b[2], -b[0], b[4], b[5]]; }
var F = ['uniform vec3 uTo, uKey, uFill; uniform float uCast; varying vec3 vP; varying float vEdge;', '#include <common>', '#include <fog_pars_fragment>', '#include <logdepthbuf_pars_fragment>',
  /* Length of the light ray inside a box, softened with its distance: a cheap penumbra. */
  'float block(vec3 lo, vec3 hi) { vec3 a = (lo - vP) / uTo, b = (hi - vP) / uTo, n = min(a, b), f = max(a, b); float t0 = max(max(n.x, n.y), max(n.z, 0.)), t1 = min(f.x, min(f.y, f.z)); return smoothstep(0., .35 + .16 * t0, t1 - t0); }',
  'float plate(vec2 lo, vec2 hi, float s) { vec2 a = smoothstep(lo - s, lo + s, vP.xz) * (1. - smoothstep(hi - s, hi + s, vP.xz)); return a.x * a.y; }',
  'void main() {', '  #include <logdepthbuf_fragment>',
  '  vec2 pad = abs(vec2(abs(vP.x) - 2.55, abs(vP.z) - 3.7)) - vec2(.36, .52);',
  '  float open = (1. - .82 * plate(vec2(-3.1, -6.5), vec2(3.1, 5.1), .95)) * (1. - .5 * (plate(vec2(3.3, -4.), vec2(6.2, 5.3), 1.3) + plate(vec2(-6.2, -4.), vec2(-3.3, 5.3), 1.3)));',
  '  open *= (1. - .16 * (plate(vec2(6., .4), vec2(8.6, 4.8), 1.6) + plate(vec2(-8.6, .4), vec2(-6., 4.8), 1.6))) * (1. - .55 * plate(vec2(-1.05, 5.), vec2(1.05, 7.55), .3));',
  '  open *= mix(.3, 1., smoothstep(-.05, .32, length(max(pad, 0.))));',
  '  float dark = max(' + box(BODY) + ', max(max(' + box(POD) + ', ' + box(other(POD)) + '), max(' + box(WING) + ', ' + box(other(WING)) + ')));',
  '  vec3 lit = uKey * (1. - dark * uCast) + uFill * open, f = mix(vec3(1.), lit / (uKey + uFill), vEdge);',
  '  #ifdef USE_FOG', '    f = mix(vec3(1.), f, exp(-fogDensity * fogDensity * vFogDepth * vFogDepth));', '  #endif',
  '  gl_FragColor = vec4(f, 1.);', '  #include <colorspace_fragment>', '}'].join('\n');

function create(o) {
  var T = o.THREE, core = o.core, world = o.world, scene = o.scene, frame = null, sun = null, mesh = null, dead = false, fits = 0, ms = 0;
  var U = Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog), { uTo: { value: new T.Vector3(0, 1, 0) }, uKey: { value: new T.Vector3(1, 1, 1) }, uFill: { value: new T.Vector3(1, 1, 1) }, uCast: { value: 1 } });
  /* Multiplies what is already drawn, so it needs no idea of the ground's colour. */
  var material = new T.ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, fog: true, toneMapped: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  function now() { return root.performance ? root.performance.now() : 0; }
  function away() { if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); mesh = null; } }
  function build(d) {
    var t0 = now(), m = fit(core, world, frame, d), g = new T.BufferGeometry(); away();
    g.setAttribute('position', new T.BufferAttribute(m.position, 3)); g.setAttribute('local', new T.BufferAttribute(m.local, 3)); g.setAttribute('edge', new T.BufferAttribute(m.edge, 1)); g.setIndex(new T.BufferAttribute(m.index, 1));
    mesh = new T.Mesh(g, material); mesh.name = 'look-ship-shadow'; mesh.position.fromArray(frame.origin); mesh.renderOrder = -10; scene.add(mesh); sun = d; fits++; ms = now() - t0;
  }
  return {
    /* shipFrame: core.shipFrame(world, n, h, 0, true), or null when the ship is not on the ground. A second argument (landingCheck details) may be given; nothing in it is needed yet. */
    park: function (shipFrame) { if (dead) return; frame = shipFrame || null; sun = null; if (!frame) away(); },
    /* frame: { light: sky.light(), visible }. Fits the mesh on the first call after park, and again when the light has turned 8 degrees. */
    update: function (s) {
      if (dead || !frame) return;
      var L = s && s.light, d = toLocal(frame, L ? L.direction : [-.45584, .68376, .5698]), up = d[1];
      if (!mesh || !sun || dot(sun, d) < REFIT) build(d);
      mesh.visible = !s || s.visible !== false;
      U.uTo.value.set(Math.abs(d[0]) < 1e-4 ? 1e-4 : d[0], Math.max(up, .05), Math.abs(d[2]) < 1e-4 ? 1e-4 : d[2]); U.uCast.value = clamp((up - .05) / .12, 0, 1);
      if (L) { U.uKey.value.fromArray(L.key).multiplyScalar(Math.max(0, up)); U.uFill.value.fromArray(L.fill); }
    },
    info: function () { return { parked: !!frame, vertices: mesh ? mesh.geometry.attributes.position.count : 0, fits: fits, ms: ms }; },
    dispose: function () { if (dead) return; dead = true; away(); material.dispose(); }
  };
}
root.GenesisLook = root.GenesisLook || {};
root.GenesisLook.shadow = { create: create, fit: fit, bounds: bounds, offset: offset, LIFT: LIFT };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisLook.shadow;
})(typeof globalThis !== 'undefined' ? globalThis : this);
