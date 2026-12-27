/* Genesis look: the ground material. GenesisLook.terrain.create({ THREE, core, world, renderer }).
   One MeshLambertMaterial for every patch. A fragment patch (onBeforeCompile) shades by true height, slope and noise taken from
   planet-local position, so nothing depends on a patch, a cube face or a UV. The vertex colours come from the same rules
   without the finest noise, and are what is shown when the shader cannot run (WebGL1, changed Three chunks, link error).
   It reads heights and normals only. It never changes positions, collision or world state. Notes: docs/genesis/look/terrain.md */
(function (root, factory) {
  var api = factory();
  root.GenesisLook = root.GenesisLook || {}; root.GenesisLook.terrain = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
'use strict';
var SIZE = 32, CELL = [46, 8.3];
/* Reach of the broad normal, metres. The relief has true creases (max and abs in pelara-r01). Normals sampled right at the vertices
   alternate from side to side along a crease and draw it as saw teeth; differences over 3 m turn it into a ramp wider than a cell. */
var REACH = 3;
/* sRGB. Stand-in values near the host's height bands, a little less saturated. CX replaces any of them with setLayers({ palette }). */
var PALETTE = {
  deep: 0x0d4460, shallow: 0x4a8a86, wet: 0xa58a62, sand: 0xd2ba90, meadow: 0x8d9660, moss: 0x5a7450, earth: 0x8d7152,
  rust: 0xb0785a, pale: 0xd3a88a, crest: 0xe6d9c6, rock: 0x8a7264, rockHigh: 0xb39480
};
var NAMES = Object.keys(PALETTE);
/* CX-04 r01 HANDOFF: p = 480 (nx, ny) / nz on the +Z face, u = (px - 12) / 96, v = (py - 76) / 128 from the bottom left. */
var HOOK = { scale: 480, x: 12, y: 76, w: 96, h: 128 };

function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function smooth(a, b, x) { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); }
function lerp(a, b, t) { return a + (b - a) * t; }
function mix3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function linear(c) { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
function toLinear(hex) { return [linear(hex >> 16 & 255), linear(hex >> 8 & 255), linear(hex & 255)]; }

/* 32^3 lattice of four independent random bytes. Own generator: it never touches the world's random table. */
function noiseData() {
  var out = new Uint8Array(SIZE * SIZE * SIZE * 4);
  for (var i = 0; i < out.length; i++) { var q = i + 52025 | 0; q = Math.imul(q ^ q >>> 16, 0x45d9f3b); q = Math.imul(q ^ q >>> 16, 0x45d9f3b); out[i] = (q ^ q >>> 16) & 255; }
  return out;
}
/* The shader's lattice(), at full detail. */
function sampler(data) {
  return function (x, y, z, cell, off) {
    var q = [x / cell + off, y / cell + off, z / cell + off], i = q.map(Math.floor), f = q.map(function (v, k) { v -= i[k]; return v * v * (3 - 2 * v); }), out = [0, 0, 0, 0];
    for (var c = 0; c < 8; c++) {
      var a = c & 1, b = c >> 1 & 1, d = c >> 2, w = (a ? f[0] : 1 - f[0]) * (b ? f[1] : 1 - f[1]) * (d ? f[2] : 1 - f[2]);
      var at = ((i[0] + a & 31) + (i[1] + b & 31) * SIZE + (i[2] + d & 31) * SIZE * SIZE) * 4;
      for (var k = 0; k < 4; k++) out[k] += w * data[at + k] / 255;
    }
    return out;
  };
}

/* GX_TURN * p */
function turned(x, y, z) { return [.36 * x - .8 * y + .48 * z, .48 * x + .6 * y + .64 * z, -.8 * x + .6 * z]; }

/* What covers the ground. The shader below has the same rules: change both. a, b, c: noise at 46, 8.3 and 1.35 m. */
function coverOf(h, slope, a, b, c) {
  var wob = (a[0] - .5) * 1.3 + (b[0] - .5) * .8 + (c[0] - .5) * .35;
  return {
    sand: 1 - smooth(.5, 2.3, h + wob * 2.2 * smooth(0, 1.5, h) + slope * .8),
    wet: 1 - smooth(.03, .5, h + (b[1] - .5) * .3),
    moss: smooth(.3, .7, .5 + (a[1] - .5) * 1.1 + (b[1] - .5) * .6 + (c[1] - .5) * .3 + (h - 9) * .03),
    earth: smooth(.62, .92, b[2] * .5 + a[2] * .25 + c[2] * .25 + slope * .35),
    rust: smooth(13, 25, h + wob * 8), pale: smooth(26, 40, h + wob * 9), crest: smooth(40, 56, h + wob * 9),
    rock: smooth(.55, .84, slope + wob * .2)
  };
}
function shade(P, h, slope, a, b, c) {
  var k = coverOf(h, slope, a, b, c), col = mix3(P.meadow, P.moss, k.moss);
  col = mix3(col, P.earth, k.earth * .75);
  col = mix3(col, mix3(mix3(P.rust, P.pale, k.pale), P.crest, k.crest), k.rust);
  col = mix3(col, mix3(P.sand, P.wet, k.wet), k.sand);
  col = mix3(col, mix3(P.rock, P.rockHigh, clamp01(k.pale * .8 + (a[3] - .5) * .5)), k.rock * smooth(-.5, 1.2, h));
  if (h < 0) col = mix3(col, mix3(P.shallow, P.deep, smooth(2, 14, -h)), smooth(0, 2.6, -h));
  var tone = 1 + (a[3] - .5) * .22 + (b[3] - .5) * .24 + (c[3] - .5) * .2 + k.rock * ((b[0] - .5) * .4 + (c[0] - .5) * .5);
  return [clamp01(col[0] * tone), clamp01(col[1] * tone), clamp01(col[2] * tone)];
}

var VERT_HEAD = '#include <common>\nvarying highp vec3 vGxPos;\nvarying highp vec3 vGxNor;\nattribute vec3 gxNormal;';
/* A geometry without gxNormal reads as zero there, and then the ordinary normal is used. */
var VERT_NORMAL = 'vGxNor = dot(gxNormal, gxNormal) > .1 ? gxNormal : normal;\n#include <beginnormal_vertex>\nobjectNormal = normalize(mix(normal, vGxNor, .75));';
var VERT_BODY = '#include <begin_vertex>\nvGxPos = transformed;';
var FRAG_HEAD = [
  '#include <common>',
  'varying highp vec3 vGxPos;', 'varying highp vec3 vGxNor;',
  'uniform highp sampler3D gxNoise;', 'uniform float gxRadius;', 'uniform vec3 gxPal[' + NAMES.length + '];',
  '#ifdef GX_DETAIL', 'uniform sampler2D gxDetail;', 'uniform vec3 gxDetailScale;', '#endif',
  '#ifdef GX_ALBEDO', 'uniform sampler2D gxAlbedo;', 'uniform vec2 gxAlbedoScale;', '#endif',
  '#ifdef GX_PIGMENT', 'uniform sampler2D gxPigment;', '#endif',
  'uniform mat3 normalMatrix;', 'float gxRelief = 0.;', 'vec3 gxGrad = vec3(0.);', 'vec2 gxStep = vec2(0.);',
  'vec4 lattice(highp vec3 p, float cell, float off, float foot) {',
  '  highp vec3 q = p / cell + off, i = floor(q), f = q - i; f = f * f * (3. - 2. * f);',
  '  return textureLod(gxNoise, (i + f + .5) / 32., max(0., log2(foot / cell) + 1.));',
  '}',
  /* Three planes blended by the surface normal, never by cube face. Explicit gradients, so it is legal inside a branch. */
  'vec4 planes(sampler2D t, highp vec3 p, vec3 dx, vec3 dy, vec3 n) {',
  '  vec3 w = abs(n); w *= w; w *= w; w /= w.x + w.y + w.z; w *= step(.02, w); vec4 s = vec4(0.);',
  '  if (w.x > 0.) s += w.x * textureGrad(t, p.yz, dx.yz, dy.yz);',
  '  if (w.y > 0.) s += w.y * textureGrad(t, p.zx, dx.zx, dy.zx);',
  '  if (w.z > 0.) s += w.z * textureGrad(t, p.xy, dx.xy, dy.xy);',
  '  return s / (w.x + w.y + w.z);',
  '}',
  /* A fixed turn for the second, wider sample, so the two grids never line up. */
  'const mat3 GX_TURN = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6);'
].join('\n');
var FRAG_COLOR = [
  '#include <color_fragment>',
  '{',
  '  highp vec3 p = vGxPos; vec3 dx = dFdx(p), dy = dFdy(p);',
  /* foot: metres a pixel covers. far: along its longest side. Relief finer than two pixels would only alias, so it fades by far. */
  '  float far = max(length(dx), length(dy));',
  '  float foot = sqrt(max(length(dx) * length(dy), 1e-10)), h = length(p) - gxRadius;',
  '  vec3 n = normalize(vGxNor); float slope = acos(clamp(dot(n, normalize(p)), -1., 1.));',
  /* Each lattice is turned against the last and pushed about by the wide one, so no straight cell edges show. */
  '  highp vec3 q = GX_TURN * p, r;',
  '#ifndef GX_LOW', '  vec4 a = lattice(p, 46., 3.19, foot); q += (a.gba - .5) * 9.;', '#endif',
  '  vec4 b = lattice(q, 8.3, 11.37, foot); r = GX_TURN * q + (b.gba - .5) * 1.6;',
  '  vec4 c = lattice(r, 1.35, 5.71, foot);',
  '  float moss, rock, rust, sand; vec3 col;',
  '#ifdef GX_LOW',
  /* Cheap tier: the vertex colour is the ground, only detail colour is added, no relief from it. */
  '  col = diffuseColor.rgb; moss = clamp((col.g - col.r) * 6. + .3, 0., 1.); rock = smoothstep(.55, .84, slope); rust = 0.; sand = 1. - smoothstep(.5, 2.3, h);',
  '#else',
  '  float wob = (a.r - .5) * 1.3 + (b.r - .5) * .8 + (c.r - .5) * .35;',
  '  sand = 1. - smoothstep(.5, 2.3, h + wob * 2.2 * smoothstep(0., 1.5, h) + slope * .8);',
  '  float wet = 1. - smoothstep(.03, .5, h + (b.g - .5) * .3);',
  '  moss = smoothstep(.3, .7, .5 + (a.g - .5) * 1.1 + (b.g - .5) * .6 + (c.g - .5) * .3 + (h - 9.) * .03);',
  '  float earth = smoothstep(.62, .92, b.b * .5 + a.b * .25 + c.b * .25 + slope * .35);',
  '  rust = smoothstep(13., 25., h + wob * 8.); float pale = smoothstep(26., 40., h + wob * 9.), crest = smoothstep(40., 56., h + wob * 9.);',
  '  rock = smoothstep(.55, .84, slope + wob * .2);',
  '  col = mix(gxMEADOW, gxMOSS, moss);',
  '  col = mix(col, gxEARTH, earth * .75);',
  '  col = mix(col, mix(mix(gxRUST, gxPALE, pale), gxCREST, crest), rust);',
  '  col = mix(col, mix(gxSAND, gxWET, wet), sand);',
  '  col = mix(col, mix(gxROCK, gxROCKHIGH, clamp(pale * .8 + (a.a - .5) * .5, 0., 1.)), rock * smoothstep(-.5, 1.2, h));',
  '  if (h < 0.) col = mix(col, mix(gxSHALLOW, gxDEEP, smoothstep(2., 14., -h)), smoothstep(0., 2.6, -h));',
  '  col *= 1. + (a.a - .5) * .22 + (b.a - .5) * .24 + (c.a - .5) * .2 + rock * ((b.r - .5) * .4 + (c.r - .5) * .5);',
  '#endif',
  '  float rough = 1. + 1.6 * rock - .6 * sand; moss *= (1. - rock) * (1. - sand) * (1. - rust);',
  /* Relief of the wide lattices as a slope over a tenth of a cell. A screen derivative of them would show the 1/256 steps of
     texture filtering as a dot grid. The warp's own slope is left out: it is small. */
  '#ifndef GX_LOW',
  '  float kb = (.10 + .9 * rock) * (1. - smoothstep(.4, 2., far)), kc = (.05 * rough + .22 * rock) * (1. - smoothstep(.08, .4, far));',
  '  if (kb > .001) {',
  '    vec3 t = normalize(abs(n.y) < .8 ? vec3(n.z, 0., -n.x) : vec3(0., -n.z, n.y)), u = cross(n, t), tq = GX_TURN * t, uq = GX_TURN * u;',
  '    gxGrad = kb / .83 * (t * (lattice(q + tq * .83, 8.3, 11.37, foot).g - b.g) + u * (lattice(q + uq * .83, 8.3, 11.37, foot).g - b.g));',
  '    if (kc > .001) gxGrad += kc / .135 * (t * (lattice(r + GX_TURN * tq * .135, 1.35, 5.71, foot).b - c.b) + u * (lattice(r + GX_TURN * uq * .135, 1.35, 5.71, foot).b - c.b));',
  '  }',
  '#endif',
  '#ifdef GX_DETAIL',
  '  if (foot < .3) {',
  '    float near = 1. - smoothstep(.008, .045, foot), wide = 1. - smoothstep(.07, .3, foot);',
  '    vec4 s = vec4(.5);',
  '    s += (planes(gxDetail, GX_TURN * p * gxDetailScale.y, GX_TURN * dx * gxDetailScale.y, GX_TURN * dy * gxDetailScale.y, GX_TURN * n) - .5) * wide * .55;',
  '    if (near > 0.) {',
  '      highp vec3 pd = p * gxDetailScale.x; vec3 xd = dx * gxDetailScale.x, yd = dy * gxDetailScale.x; vec4 m = planes(gxDetail, pd, xd, yd, n); s += (m - .5) * near * .8;',
  /* The height one pixel over, as Three's bump map does it: a screen derivative would come in 2 x 2 blocks. */
  '#ifndef GX_LOW',
  '      float kd = gxDetailScale.z * rough * near * (1. - smoothstep(.012, .05, far));',
  '      if (kd > .0001) gxStep = kd * vec2(planes(gxDetail, pd + xd, xd, yd, n).a - m.a, planes(gxDetail, pd + yd, xd, yd, n).a - m.a);',
  '#endif',
  '    }',
  '    col *= max(.1, 1. + 1.8 * (mix(s.r, s.g, moss) - .5));',
  '  }',
  '#else',
  '  if (foot < .1) {',
  '    vec4 d = lattice(p, .21, 1.93, foot), e = lattice(p, .047, 7.77, foot); float near = 1. - smoothstep(.03, .1, foot);',
  '    float grit = smoothstep(.70, .82, d.b * .7 + e.b * .3) * (1. - moss);',
  '    col *= 1. + near * ((d.r - .5) * .34 + (e.r - .5) * .42 + (d.a - .5) * moss * .3 + grit * .22);',
  '    gxRelief += near * (d.r * .016 + e.r * .005 + grit * .008) * rough * (1. - smoothstep(.01, .04, far));',
  '  }',
  '#endif',
  '#ifdef GX_ALBEDO',
  '  col *= planes(gxAlbedo, p * gxAlbedoScale.x, dx * gxAlbedoScale.x, dy * gxAlbedoScale.x, n).rgb / max(textureLod(gxAlbedo, vec2(.5), 16.).rgb, vec3(.02));',
  '#endif',
  '#ifdef GX_PIGMENT',
  '  if (p.z > 0.) {',
  '    highp float k = 480. / p.z; highp vec2 uv = (k * p.xy - vec2(12., 76.)) / vec2(96., 128.);',
  '    if (all(greaterThan(uv, vec2(0.))) && all(lessThan(uv, vec2(1.)))) {',
  '      vec2 ux = k * (dx.xy - p.xy * dx.z / p.z) / vec2(96., 128.), uy = k * (dy.xy - p.xy * dy.z / p.z) / vec2(96., 128.);',
  '      vec4 m = textureGrad(gxPigment, uv, ux, uy);',
  /* Its own colour and alpha. Only light-and-dark of the ground carries through it. */
  '      col = mix(col, m.rgb * (1. + (c.a - .5) * .16 + (b.a - .5) * .1), m.a);',
  '    }',
  '  }',
  '#endif',
  '  diffuseColor.rgb = clamp(col, 0., 1.);',
  '}'
].join('\n').replace(/gx(MEADOW|MOSS|EARTH|RUST|PALE|CREST|SAND|WET|ROCKHIGH|ROCK|SHALLOW|DEEP)\b/g, function (m, k) {
  return 'gxPal[' + NAMES.map(function (s) { return s.toUpperCase(); }).indexOf(k) + ']';
});
/* Bump from the fine relief in metres, by screen derivatives (Mikkelsen), plus the wide slope. View space, the same method as Three's own bump map. */
var FRAG_NORMAL = [
  '#include <normal_fragment_maps>',
  '{',
  '  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1);',
  '  vec3 g = sign(det) * ((dFdx(gxRelief) + gxStep.x) * r1 + (dFdy(gxRelief) + gxStep.y) * r2); float most = abs(det) * 1.1, len = length(g);',
  '  if (len > most) g *= most / len;',
  '  g += abs(det) * (normalMatrix * gxGrad);',
  '  if (abs(det) > 0.) normal = normalize(abs(det) * normal - g);',
  '}'
].join('\n');
var EDITS = { vertexShader: [['#include <common>', VERT_HEAD], ['#include <beginnormal_vertex>', VERT_NORMAL], ['#include <begin_vertex>', VERT_BODY]], fragmentShader: [['#include <common>', FRAG_HEAD], ['#include <color_fragment>', FRAG_COLOR], ['#include <normal_fragment_maps>', FRAG_NORMAL]] };

function bytesOf(x) {
  if (typeof x !== 'string') return x;
  var s = atob(x), out = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out;
}
/* Straight alpha: give clear texels the mean pigment colour, or smaller mip levels darken along the edge. */
function bleed(px) {
  var s = [0, 0, 0], w = 0, i, k;
  for (i = 0; i < px.length; i += 4) { w += px[i + 3]; for (k = 0; k < 3; k++) s[k] += px[i + k] * px[i + 3]; }
  if (w) for (i = 0; i < px.length; i += 4) if (px[i + 3] < 8) for (k = 0; k < 3; k++) px[i + k] = Math.round(s[k] / w);
  return px;
}
function pigmentUV(n) {
  if (!(n[2] > 0)) return null;
  var u = (HOOK.scale * n[0] / n[2] - HOOK.x) / HOOK.w, v = (HOOK.scale * n[1] / n[2] - HOOK.y) / HOOK.h;
  return u > 0 && u < 1 && v > 0 && v < 1 ? [u, v] : null;
}

function create(o) {
  var T = o.THREE, world = o.world, R = world.radius, caps = o.renderer && o.renderer.capabilities || {}, data = noiseData(), at = sampler(data);
  var P = {}, palette = Object.assign({}, PALETTE), owned = {}, layers = {}, dead = false, checked = false, why = '', noise = null;
  var canShade = !!caps.isWebGL2 && typeof T.Data3DTexture === 'function' && !o.vertexOnly, mode = canShade ? 'shader' : 'vertex';
  if (!canShade) why = o.vertexOnly ? 'asked for' : 'no WebGL2';
  var U = { gxNoise: { value: null }, gxRadius: { value: R }, gxPal: { value: NAMES.map(function () { return new T.Vector3(); }) }, gxDetail: { value: null }, gxDetailScale: { value: new T.Vector3(1 / 2.4, 1 / 11, .026) }, gxAlbedo: { value: null }, gxAlbedoScale: { value: new T.Vector2(1 / 6, 0) }, gxPigment: { value: null } };
  function paletteChanged() { NAMES.forEach(function (k, i) { P[k] = toLinear(palette[k]); U.gxPal.value[i].fromArray(P[k]); }); }
  paletteChanged();
  var material = new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });

  if (canShade) {
    noise = new T.Data3DTexture(data, SIZE, SIZE, SIZE); noise.format = T.RGBAFormat; noise.type = T.UnsignedByteType;
    noise.wrapS = noise.wrapT = noise.wrapR = T.RepeatWrapping; noise.magFilter = T.LinearFilter; noise.minFilter = T.LinearMipmapLinearFilter; noise.generateMipmaps = true; noise.needsUpdate = true;
    U.gxNoise.value = noise; material.defines = {}; if (o.quality === 'low') material.defines.GX_LOW = '';
    material.precision = 'highp';
    material.onBeforeCompile = function (shader) {
      if (mode !== 'shader') return;
      var next = {}, ok = Object.keys(EDITS).every(function (part) { next[part] = shader[part]; return EDITS[part].every(function (e) { if (next[part].indexOf(e[0]) < 0) return false; next[part] = next[part].replace(e[0], function () { return e[1]; }); return true; }); });
      if (!ok) { mode = 'vertex'; why = 'Three shader chunks changed'; return; }
      shader.vertexShader = next.vertexShader; shader.fragmentShader = next.fragmentShader; Object.assign(shader.uniforms, U);
    };
    material.customProgramCacheKey = function () { return 'genesis-ground-1-' + mode; };
  }
  function fallBack(reason) { if (mode === 'vertex') return; mode = 'vertex'; why = reason; material.needsUpdate = true; }

  function slopeAt(n, normal) { return Math.acos(Math.max(-1, Math.min(1, n[0] * normal[0] + n[1] * normal[1] + n[2] * normal[2]))); }
  /* Linear RGB 0 to 1. A pure function of place, so patches, faces and detail levels agree wherever they share a vertex. */
  var MID = [.5, .5, .5, .5];
  function colorFor(n, height, slope) {
    var r = R + height, x = n[0] * r, y = n[1] * r, z = n[2] * r;
    var a = at(x, y, z, CELL[0], 3.19), q = turned(x, y, z);
    return shade(P, height, slope || 0, a, at(q[0] + (a[1] - .5) * 9, q[1] + (a[2] - .5) * 9, q[2] + (a[3] - .5) * 9, CELL[1], 11.37), MID);
  }
  /* Ground normal over REACH metres, from four heights on fixed axes: also the same on every patch, face and level. */
  var CORNER = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], broad = typeof WeakMap === 'function' ? new WeakMap() : null;
  function broadNormal(n, height) {
    var e = REACH / R / Math.SQRT2, g = [0, 0, 0], k, i;
    for (i = 0; i < 4; i++) { var c = CORNER[i], x = n[0] + e * c[0], y = n[1] + e * c[1], z = n[2] + e * c[2], l = Math.sqrt(x * x + y * y + z * z), h = world.height([x / l, y / l, z / l]); for (k = 0; k < 3; k++) g[k] += c[k] * h; }
    var s = 1 / (4 * e * (R + height)), d = (g[0] * n[0] + g[1] * n[1] + g[2] * n[2]) * s, q = [0, 1, 2].map(function (k) { return n[k] * (1 + d) - g[k] * s; }), m = Math.hypot(q[0], q[1], q[2]);
    return [q[0] / m, q[1] / m, q[2] / m];
  }
  function broadOf(patch) {
    var got = broad && broad.get(patch); if (got) return got;
    var out = new Int16Array(patch.vertexCount * 4), p = patch.positions, grid = patch.gridVertices, rim = 0, S = patch.segments;
    for (var i = 0; i < grid; i++) { var k = 3 * i, l = Math.hypot(p[k], p[k + 1], p[k + 2]), q = broadNormal([p[k] / l, p[k + 1] / l, p[k + 2] / l], patch.heights[i]); for (var j = 0; j < 3; j++) out[4 * i + j] = Math.round(q[j] * 32767); }
    /* The skirt hangs from the rim, in the order patches.js walks it. */
    function hang(v) { out.set(out.subarray(4 * v, 4 * v + 4), 4 * (grid + rim++)); }
    for (i = 0; i < S; i++) hang(i); for (i = 0; i < S; i++) hang(i * (S + 1) + S); for (i = S; i > 0; i--) hang(S * (S + 1) + i); for (i = S; i > 0; i--) hang(i * (S + 1));
    if (broad) broad.set(patch, out); return out;
  }
  /* The whole colour attribute of one patch: Uint8, 3 per vertex, linear, normalized. Same size as the host's own. */
  function paint(patch) {
    var c = new Uint8Array(patch.vertexCount * 3), p = patch.positions, q = broadOf(patch);
    for (var i = 0; i < patch.vertexCount; i++) {
      var k = 3 * i, l = Math.hypot(p[k], p[k + 1], p[k + 2]), n = [p[k] / l, p[k + 1] / l, p[k + 2] / l], s = colorFor(n, patch.heights[i], slopeAt(n, [q[4 * i] / 32767, q[4 * i + 1] / 32767, q[4 * i + 2] / 32767]));
      c[k] = s[0] * 255 + .5; c[k + 1] = s[1] * 255 + .5; c[k + 2] = s[2] * 255 + .5;
    }
    return c;
  }

  function own(name, tex) { if (owned[name]) { owned[name].dispose(); delete owned[name]; } if (tex) owned[name] = tex; return tex; }
  function dataTexture(px, w, h, srgb, repeat) {
    var t = new T.DataTexture(px, w, h, T.RGBAFormat, T.UnsignedByteType);
    t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping;
    t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(4, caps.getMaxAnisotropy ? caps.getMaxAnisotropy() : 1); t.needsUpdate = true; return t;
  }
  function tile(name, x, srgb) {
    if (!x) return own(name, null);
    if (x.isTexture) { own(name, null); return x; }
    var w = x.width || x.size, h = x.height || x.size, px = bytesOf(x.rgba);
    if (!px || px.length !== w * h * 4) throw new Error('Genesis ground: ' + name + ' needs ' + w * h * 4 + ' bytes');
    return own(name, dataTexture(px, w, h, srgb, true));
  }
  /* A loaded image or a texture of one, or { width, height, rgba } with row 0 at the top. */
  function pigment(x) {
    if (!x) return own('pigment', null);
    if (x.isDataTexture) { own('pigment', null); return x; }
    var img = x.isTexture ? x.image : x, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, px;
    if (img.rgba) { px = new Uint8Array(bytesOf(img.rgba)); if (px.length !== w * h * 4) throw new Error('Genesis ground: pigment needs ' + w * h * 4 + ' bytes'); }
    else {
      try { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); px = new Uint8Array(g.getImageData(0, 0, w, h).data.buffer); }
      catch (e) { throw new Error('Genesis ground: the pigment image cannot be read. From file:// give it as a data: URL'); }
    }
    bleed(px);
    var up = new Uint8Array(px.length), row = w * 4; for (var y = 0; y < h; y++) up.set(px.subarray(y * row, y * row + row), (h - 1 - y) * row);
    return own('pigment', dataTexture(up, w, h, true, false));
  }
  /* Each key is optional. A key left out stays as it is; null takes the layer away. A bad layer throws and that layer stays as it was. */
  function setLayers(l) {
    if (dead || !l) return;
    if (l.palette !== undefined) {
      Object.keys(l.palette || {}).forEach(function (k) { if (!(k in PALETTE)) throw new Error('Genesis ground: no palette colour ' + k); });
      palette = Object.assign({}, PALETTE, l.palette); paletteChanged();
    }
    if (l.scale) { var s = l.scale; if (s.detail) U.gxDetailScale.value.x = 1 / s.detail; if (s.wide) U.gxDetailScale.value.y = 1 / s.wide; if (s.relief !== undefined) U.gxDetailScale.value.z = s.relief; if (s.albedo) U.gxAlbedoScale.value.x = 1 / s.albedo; }
    if (!canShade) return;
    [['detail', 'gxDetail', 'GX_DETAIL'], ['albedo', 'gxAlbedo', 'GX_ALBEDO'], ['pigment', 'gxPigment', 'GX_PIGMENT']].forEach(function (d) {
      if (l[d[0]] === undefined) return;
      var t = d[0] === 'pigment' ? pigment(l.pigment) : tile(d[0], l[d[0]], d[0] === 'albedo'), had = !!layers[d[0]];
      U[d[1]].value = t; layers[d[0]] = t || null;
      if (t) material.defines[d[2]] = ''; else delete material.defines[d[2]];
      if (had !== !!t) { material.needsUpdate = true; checked = false; }
    });
  }

  return {
    material: material, colorFor: colorFor, paint: paint,
    /* { gxNormal: { array, itemSize, normalized } }: 8 bytes a vertex. Without it the ground still draws, with saw teeth along creases. */
    attributesFor: function (patch) { return mode === 'shader' ? { gxNormal: { array: broadOf(patch), itemSize: 4, normalized: true } } : {}; },
    setLayers: setLayers,
    /* Once a frame, before drawing. After a program's first use it checks, once, that the program linked. */
    update: function () {
      if (dead || checked || mode !== 'shader' || !o.renderer.properties) return;
      var used = o.renderer.properties.get(material).currentProgram; if (!used || !used.program || material.version !== o.renderer.properties.get(material).__version) return;
      var gl = o.renderer.getContext(); checked = true;
      if (!gl.isContextLost() && !gl.getProgramParameter(used.program, gl.LINK_STATUS)) fallBack('shader did not link');
    },
    fallBack: function () { fallBack('asked for'); },
    info: function () {
      var bytes = noise ? Math.round(data.length * 8 / 7) : 0; Object.keys(owned).forEach(function (k) { var m = owned[k].image; bytes += Math.round(m.width * m.height * 4 * 4 / 3); });
      return { mode: mode, reason: why, quality: o.quality === 'low' ? 'low' : 'high', linkChecked: checked, layers: Object.keys(layers).filter(function (k) { return layers[k]; }), textureBytes: bytes, disposed: dead };
    },
    dispose: function () { if (dead) return; dead = true; material.dispose(); if (noise) noise.dispose(); Object.keys(owned).forEach(function (k) { owned[k].dispose(); }); owned = {}; layers = {}; }
  };
}
return { create: create, pigmentUV: pigmentUV, coverOf: coverOf, bleed: bleed, PALETTE: PALETTE, HOOK: HOOK };
});
