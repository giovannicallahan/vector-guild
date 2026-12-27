/* Genesis look: sky, haze, sun, moonlight and fill. window.GenesisLook.sky.create({THREE, core, world, scene, camera, renderer}).
   The sky's appearance is CX's shader (art/PelaraSky.js). This file drives it: uniforms, one fixed sun, fog in the colour of
   its horizon, lights that follow the local sun, stars, reflections, the moon's phase (art/PelaraMoon.js) and the Gear
   daylight settings (art/KestrelDaylight.js). Each file is optional. Without PelaraSky a plain gradient of our own is used.
   All vectors are planet-centred world space, all colours linear. */
(function (root) {
'use strict';
var DEG = Math.PI / 180;
/* The sun does not move: it is infinitely far along this planet-space direction, the one view.js has always used.
   Day, dusk and night come from where on Pelara you stand. Site B has it 43 degrees up. */
var SUN = (function (a) { var l = Math.hypot(a[0], a[1], a[2]); return Object.freeze([a[0] / l, a[1] / l, a[2] / l]); })([-4, 6, 5]);
/* sRGB hex or linear [r, g, b]. The first row colours the fallback gradient and the optional limb; CX's shader carries its
   own colours. The second row colours the lights and is used with either sky. sun is its colour at site B. */
var PALETTE = Object.freeze({
  zenith: 0x4a97c2, horizon: 0x9fd0dc, dusk: 0xf0a070, glow: 0xffe6bf, night: 0x0c1a30, space: 0x040b14,
  sun: 0xffecd0, fill: 0xd4e6f2, duskFill: 0xb9a9b8, nightFill: 0x6f8cc0, bounce: 0x9a8f70, moon: 0xb8cdf2, stars: 0xe8f2ff
});
var LEVELS = Object.freeze({ sun: 2.2, fill: 1.5, orbitFill: 1.2, nightFill: .5, moon: .6, env: .5, fog: .004 });
var AIR = Object.freeze({ low: 110, high: 11, thickLow: 2.2, thickHigh: .9, from: 20, over: 300, reach: 60, fogHeight: 60 });
var REF_SIN = .68465, BETA = [.02, .07, .17];
/* The constants of PelaraSky's atmosphere() that decide its horizon. qa/genesis-look-sky.test.js fails if the shader's change. */
var CX = Object.freeze({ space: [.00121411, .00334654, .00699541], poleNight: [.003, .012, .032], poleDay: [.006, .086, .159], horizonNight: [.030, .067, .105], horizonDay: [.347, .631, .716], amberDay: [1, .83, .57], amberDusk: [1, .40, .14] });

function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function mix(a, b, k) { return a + (b - a) * k; }
function mix3(a, b, k) { return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function linear(hex) { return [16, 8, 0].map(function (s) { var c = (hex >> s & 255) / 255; return c < .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }); }
function colours(p) { var out = {}; Object.keys(PALETTE).forEach(function (k) { var v = p && p[k] !== undefined ? p[k] : PALETTE[k]; out[k] = Array.isArray(v) ? v.slice(0, 3) : linear(v); }); return out; }

/* ---- the model, no THREE ---- */
/* Air along a ray from radius r, in scale heights (Chapman, closed form). Rays that would enter the planet count as grazing it. */
function airMass(R, r, mu, H) {
  var X = R / H, h = Math.max(0, r - R) / H, c = Math.sqrt(X + h);
  if (mu >= 0) return c / (c * mu + 1) * Math.exp(-h);
  var x0 = Math.max(X, Math.sqrt(Math.max(0, 1 - mu * mu)) * (X + h));
  return Math.max(0, 2 * Math.sqrt(x0) * Math.exp(X - x0) - c / (1 - c * mu) * Math.exp(-h));
}
/* What depends on height alone. radius is the eye's distance from the planet's centre, altitude its height above the surface. */
function airAt(R, altitude, radius) {
  var a = Math.max(0, altitude), high = smooth(AIR.from, AIR.from + AIR.over, a), r = Math.max(R, radius || R + a);
  var H = AIR.low * Math.pow(AIR.high / AIR.low, high), dipSin = Math.sqrt(1 - (R / r) * (R / r));
  return { altitude: a, high: high, r: r, H: H, thick: mix(AIR.thickLow, AIR.thickHigh, high), dip: Math.asin(dipSin), horizonMu: -dipSin, grazing: airMass(R, r, -dipSin, H), reach: AIR.reach * (1 - high),
    left: 1 - smooth(40, 300, a), // CX's own fade, vAir.z
    /* mean density of an exponential haze between the eye and the ground */
    fog: LEVELS.fog * (a < .01 ? 1 : AIR.fogHeight / a * (1 - Math.exp(-a / AIR.fogHeight))) };
}
/* PelaraSky's atmosphere() without its ice haze (which is zero at the horizon) and sun disc. */
function cxColor(air, up, dir) {
  var x = dot(up, SUN), s = -air.horizonMu, h = clamp((dot(dir, up) + s) / (1 + s), 0, 1), day = smooth(-.23, .4, x), source = smooth(-.035, .04, x + s), dusk = 1 - smooth(0, .42, Math.abs(x)), rim = 1 - h, haze = rim * rim * (.33 + .67 * rim * rim);
  var c = mix3(mix3(CX.poleNight, CX.poleDay, day), mix3(CX.horizonNight, CX.horizonDay, day), haze), mu = clamp(dot(dir, SUN), 0, 1), lobe = mu * mu * mu * mu, halo = lobe / (1 + 38 * (1 - mu));
  c = mix3(c, mix3(CX.amberDay, CX.amberDusk, dusk), source * (.54 * halo + .29 * dusk * lobe * rim));
  return air.altitude < 300 ? mix3(CX.space, c, air.left * mix(air.left, 1, haze)) : CX.space.slice();
}
/* The fallback sky along dir from an eye above unit vector up. No sun disc. */
function ownColor(R, air, up, dir, C, sunUp) {
  var mu = clamp(dot(dir, up), -1, 1), tau = airMass(R, air.r, mu, air.H), t = Math.min(1, tau / air.grazing), pale = smooth(.28, 1, t);
  var s = Math.max(0, -air.r * mu) + air.reach, q = unit([0, 1, 2].map(function (i) { return up[i] * air.r + dir[i] * s; }));
  var x = dot(q, SUN), cg = dot(dir, SUN), day = smooth(-.26, .14, x), dusk = Math.exp(-Math.pow((x + .02) / .13, 2)) * (.2 + .8 * Math.pow(.5 + .5 * cg, 1.5)) * mix(.12, 1, pale);
  var a = 1 - Math.exp(-air.thick * tau), g = (.12 * Math.pow(Math.max(cg, 0), 6) + .4 * Math.pow(Math.max(cg, 0), 90)) * a * sunUp;
  return [0, 1, 2].map(function (i) {
    var c = mix(C.night[i], mix(C.zenith[i], C.horizon[i], pale), day); c = mix(c, C.dusk[i] * mix(.3, 1, day), dusk * .85);
    return mix(C.space[i], c, a) + C.glow[i] * g;
  });
}
/* 0 to 1, how much of the sun clears the horizon the eye sees (it dips as the eye climbs). */
function sunShare(air, up) { return smooth(-3 * DEG, 4 * DEG, Math.asin(clamp(dot(up, SUN), -1, 1)) + air.dip); }
/* The horizon direction for a horizontal heading. */
function horizonDir(air, up, heading) { var h = Math.sqrt(1 - air.horizonMu * air.horizonMu); return unit([0, 1, 2].map(function (i) { return heading[i] * h + up[i] * air.horizonMu; })); }
/* Lit share of a body at m seen from eye, 0 new to 1 full. */
function phase(m, eye) { return (1 + dot(unit([eye[0] - m[0], eye[1] - m[1], eye[2] - m[2]]), SUN)) / 2; }
/* Light at the eye. key, fill and bounce are colour times intensity, in Three.js light units (surface = albedo * E / pi). */
function lightAt(air, up, eye, moonAt, C) {
  var x = dot(up, SUN), share = sunShare(air, up), day = smooth(-.26, .14, x), high = air.high, out = { sinSun: x, share: share, day: day };
  var m = mix(1 / (Math.max(x, 0) + .12), 1 / (REF_SIN + .12), high) - 1 / (REF_SIN + .12);
  var sun = C.sun.map(function (c, i) { return c * Math.exp(-BETA[i] * m) * LEVELS.sun * share; });
  var dusk = Math.exp(-Math.pow((x + .02) / .16, 2)) * (1 - high), level = mix(mix(LEVELS.nightFill, LEVELS.fill, day), LEVELS.orbitFill, high);
  var tint = mix3(mix3(C.nightFill, C.fill, mix(day, 1, high)), C.duskFill, dusk * .7);
  out.fill = tint.map(function (c) { return c * level; });
  out.bounce = C.bounce.map(function (c, i) { return mix(c * out.fill[i] * .9 + c * sun[i] * Math.max(0, x) * .2, C.nightFill[i] * .07, high); });
  out.kind = 'sun'; out.direction = SUN; out.key = sun; out.phase = null; out.moonElevation = null;
  if (moonAt) {
    var to = unit([moonAt[0] - eye[0], moonAt[1] - eye[1], moonAt[2] - eye[2]]), up1 = dot(to, up); out.phase = phase(moonAt, eye); out.moonElevation = Math.asin(clamp(up1, -1, 1));
    /* One light serves both: the sun's share has reached zero before the moon's leaves it. */
    if (share <= 0) { var k = LEVELS.moon * Math.pow(out.phase, 1.3) * smooth(-.03, .14, up1 + Math.sin(air.dip)) * smooth(3, 10, -(Math.asin(clamp(x, -1, 1)) + air.dip) / DEG); out.kind = 'moon'; out.direction = to; out.key = C.moon.map(function (c) { return c * k; }); }
  }
  return out;
}
var model = { SUN: SUN, PALETTE: PALETTE, LEVELS: LEVELS, AIR: AIR, CX: CX, colours: colours, linear: linear, airMass: airMass, airAt: airAt, cxColor: cxColor, ownColor: ownColor, sunShare: sunShare, horizonDir: horizonDir, phase: phase, lightAt: lightAt };

/* ---- shaders: the fallback gradient, which is also the optional limb ---- */
var OWN_V = 'varying vec3 vDir;\nvoid main() {\n  vec3 v = vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.);\n  vDir = v * mat3(viewMatrix); gl_Position = vec4(position.xy, 1., 1.);\n}';
var OWN_F = [
  'uniform vec3 uLocalUp, uSunDirection, uZenith, uHorizon, uDusk, uGlow, uNight, uSpace, uSunColor; uniform float uR, uEyeR, uH, uThick, uGrazing, uReach, uSunUp, uHigh; varying vec3 vDir;',
  'float airMass(float mu) {',
  '  float X = uR / uH, h = max(0., uEyeR - uR) / uH, c = sqrt(X + h);',
  '  if (mu >= 0.) return c / (c * mu + 1.) * exp(-h);',
  '  float x0 = max(X, sqrt(max(0., 1. - mu * mu)) * (X + h));',
  '  return max(0., 2. * sqrt(x0) * exp(X - x0) - c / (1. - c * mu) * exp(-h));',
  '}',
  'void main() {',
  '  vec3 dir = normalize(vDir); float mu = clamp(dot(dir, uLocalUp), -1., 1.), tau = airMass(mu);',
  '  float t = min(1., tau / uGrazing), pale = smoothstep(.28, 1., t);',
  '  float x = dot(normalize(uLocalUp * uEyeR + dir * (max(0., -uEyeR * mu) + uReach)), uSunDirection), cg = dot(dir, uSunDirection), day = smoothstep(-.26, .14, x), w = (x + .02) / .13;',
  '  float dusk = exp(-w * w) * (.2 + .8 * pow(max(.5 + .5 * cg, 0.), 1.5)) * mix(.12, 1., pale), a = 1. - exp(-uThick * tau), f = max(cg, 0.);',
  '  vec3 c = mix(mix(uNight, mix(uZenith, uHorizon, pale), day), uDusk * mix(.3, 1., day), dusk * .85);',
  '#ifdef LIMB',
  '  gl_FragColor = vec4(c, a * uHigh);',
  '#else',
  '  float d = distance(dir, uSunDirection), through = exp(-.35 * uThick * tau);',
  '  c = mix(uSpace, c, a) + uGlow * (.12 * pow(f, 6.) + .4 * pow(f, 90.)) * a * uSunUp;',
  '  c += uSunColor * (9. * (1. - smoothstep(.0145, .0165, d)) * through + (.55 * exp(-d * 45.) + .12 * exp(-d * 9.)) * uSunUp);',
  '  gl_FragColor = vec4(c, 1.);',
  '#endif',
  '  #include <colorspace_fragment>', '}'].join('\n');
/* Reflections: the shell again, dimmed to uGain and with lit ground below the horizon. */
var ENV_V = 'varying vec3 vRay;\nvoid main() { vRay = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); }';
var ENV_F = 'uniform vec3 uLocalUp, uGround; uniform float uGain; varying vec3 vRay;\nvoid main() { float g = 1. - smoothstep(-.1, .02, dot(normalize(vRay), uLocalUp)); gl_FragColor = vec4(uGround * uGain * g, 1. - uGain * (1. - g)); }';
/* Stars go out with daylight, thin toward the horizon, and never show through the moon. */
var STAR_V = [
  'attribute vec2 star; uniform float uTime, uPixel, uAir, uDay, uMoonCos; uniform vec3 uStars, uLocalUp, uMoonDir; varying vec3 vColor;',
  'void main() {',
  '  float h = clamp(dot(position, uLocalUp), 0., 1.), seen = mix(1., (1. - uDay) * smoothstep(.02, .45, h), uAir) * step(dot(position, uMoonDir), uMoonCos);',
  '  float blink = 1. - .35 * uAir * (.5 + .5 * sin(uTime * (2. + 3. * star.y) + star.y * 97.));',
  '  vColor = mix(uStars, mix(vec3(1., .78, .6), vec3(.7, .84, 1.), star.y), .45) * star.x * seen * blink;',
  '  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = vec4(p.xy, p.w * .999999, p.w); gl_PointSize = uPixel * (1.2 + 1.5 * star.x);',
  '}'].join('\n');
var STAR_F = 'varying vec3 vColor;\nvoid main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vColor * (1. - smoothstep(.2, .5, d)), 1.);\n  #include <colorspace_fragment>\n}';
/* The moon is lit by the sun alone and laid over the sky like light on light: its dark side is the colour of the sky. */
var MOON_V = 'varying vec3 vN; varying vec2 vUv2;\nvoid main() { vN = normal; vUv2 = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
var MOON_F = [
  'uniform sampler2D uMap, uNormal; uniform vec3 uTint, uSunLocal; uniform float uMapped, uBumped, uClear; varying vec3 vN; varying vec2 vUv2;',
  'void main() {',
  '  vec3 n = normalize(vN), t = normalize(vec3(n.z, 0., -n.x) + vec3(1e-5, 0., 0.)), m = texture2D(uNormal, vUv2).xyz * 2. - 1.;',
  '  n = normalize(mix(n, normalize(t * m.x + cross(n, t) * m.y + n * m.z), uBumped));',
  '  float s = dot(n, uSunLocal), lit = smoothstep(-.02, .06, s) * mix(.45, 1., clamp(s, 0., 1.)) * smoothstep(-.12, .05, dot(normalize(vN), uSunLocal));',
  '  vec3 c = mix(uTint, texture2D(uMap, vUv2).rgb, uMapped) * (1.35 * lit + .006) * uClear;',
  '  gl_FragColor = vec4(min(c, vec3(1.)), 1.);', '  #include <colorspace_fragment>', '}'].join('\n');

function create(o) {
  var T = o.THREE, core = o.core, world = o.world, scene = o.scene, camera = o.camera, renderer = o.renderer, R = world.radius, C = colours(), dead = false, trash = [];
  var kit = o.sky === undefined ? root.PelaraSky : o.sky, cx = !!(kit && kit.vertexShader && kit.fragmentShader);
  function keep(x) { trash.push(x); return x; }
  function v3(a) { return new T.Vector3(a[0], a[1], a[2]); }
  function shared(more) { return Object.assign({}, U, more); } // by reference: one write reaches every material
  var air = airAt(R, 0), lit = null, last = null, sunV = v3(SUN);
  var U = { uObserver: { value: new T.Vector3(0, R, 0) }, uLocalUp: { value: new T.Vector3(0, 1, 0) }, uSunDirection: { value: sunV }, uAltitude: { value: 0 }, // CX's four
    uR: { value: R }, uEyeR: { value: R }, uH: { value: 1 }, uThick: { value: 1 }, uGrazing: { value: 1 }, uReach: { value: 0 }, uSunUp: { value: 1 }, uHigh: { value: 0 }, uSunColor: { value: new T.Vector3(1, 1, 1) }, uGround: { value: new T.Vector3() },
    uAir: { value: 1 }, uDay: { value: 1 }, uMoonDir: { value: new T.Vector3(0, 0, 1) }, uMoonCos: { value: 2 } };
  var PAINTED = ['zenith', 'horizon', 'dusk', 'glow', 'night', 'space', 'stars']; PAINTED.forEach(function (k) { U['u' + k[0].toUpperCase() + k.slice(1)] = { value: new T.Vector3() }; });

  /* Both skies sit at the far plane and are drawn after the solid things, so only visible sky is shaded. */
  var tri = keep(new T.BufferGeometry()); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  var shell = keep(new T.SphereGeometry(1, 48, 24));
  function own(more) { return keep(new T.ShaderMaterial(Object.assign({ uniforms: shared(), vertexShader: OWN_V, fragmentShader: OWN_F, depthWrite: false, fog: false, toneMapped: false }, more))); }
  function dome() {
    var m = cx ? new T.Mesh(shell, keep(new T.ShaderMaterial({ uniforms: shared(), vertexShader: kit.vertexShader, fragmentShader: kit.fragmentShader, side: T.BackSide, depthTest: true, depthWrite: false, depthFunc: T.LessEqualDepth, fog: false, toneMapped: false }))) : new T.Mesh(tri, own());
    m.name = 'look-sky'; m.frustumCulled = false; m.renderOrder = 1000; m.matrixAutoUpdate = false; return m;
  }
  var sky = dome(), limb = null; scene.add(sky);
  /* A thin rim of air from orbit. CX's sky is plain space above 300 m, so with it the rim is asked for, not assumed. */
  if (cx && o.limb) { limb = new T.Mesh(tri, own({ defines: { LIMB: 1 }, transparent: true })); limb.name = 'look-limb'; limb.frustumCulled = false; limb.renderOrder = -1001; limb.matrixAutoUpdate = false; limb.visible = false; scene.add(limb); }

  var stars = (function () {
    var N = 900, p = new Float32Array(N * 3), q = new Float32Array(N * 2), seed = 9, g = keep(new T.BufferGeometry());
    function next() { seed = seed * 48271 % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < N; i++) { var y = 2 * next() - 1, t = 2 * Math.PI * next(), c = Math.sqrt(1 - y * y); p.set([c * Math.cos(t), y, c * Math.sin(t)], i * 3); q.set([.34 + .66 * Math.pow(next(), 4), next()], i * 2); }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('star', new T.BufferAttribute(q, 2));
    var m = new T.Points(g, keep(new T.ShaderMaterial({ uniforms: shared({ uTime: { value: 0 }, uPixel: { value: 1 } }), vertexShader: STAR_V, fragmentShader: STAR_F, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })));
    m.name = 'look-stars'; m.frustumCulled = false; m.renderOrder = -1000; m.matrixAutoUpdate = false; scene.add(m); return m;
  })();

  var light = new T.DirectionalLight(0xffffff, 1), fill = new T.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(light, light.target, fill);
  var before = { background: scene.background, fog: scene.fog, environment: scene.environment };
  scene.background = new T.Color(0); // equals the fog; only seen if the sky's shader cannot compile
  scene.fog = new T.FogExp2(0, LEVELS.fog);
  /* light.color carries the brightness too, so intensity stays 1. */
  function paint(c, a) { c.r = a[0]; c.g = a[1]; c.b = a[2]; }

  /* ---- reflections: a 64 px cube of this same sky, blurred by Three's PMREM. WebGL 2 with half-float targets only ---- */
  var env = { on: false, count: 0, ms: 0, key: null, at: 0, reason: null }, cube = null, probe = null, envScene = null, pmrem = null, envTarget = null;
  function now() { return root.performance ? root.performance.now() : 0; }
  (function () {
    if (!renderer || o.environment === false) { env.reason = 'off'; return; }
    if (!renderer.capabilities.isWebGL2 || !(renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'))) { env.reason = 'needs WebGL 2 with half-float targets'; return; }
    try {
      cube = keep(new T.WebGLCubeRenderTarget(64, { type: T.HalfFloatType, generateMipmaps: false, depthBuffer: false })); probe = new T.CubeCamera(.1, 10, cube); envScene = new T.Scene();
      var veil = new T.Mesh(shell, keep(new T.ShaderMaterial({ uniforms: shared({ uGain: { value: LEVELS.env } }), vertexShader: ENV_V, fragmentShader: ENV_F, side: T.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })));
      veil.frustumCulled = false; envScene.add(dome(), veil); pmrem = keep(new T.PMREMGenerator(renderer)); env.on = true;
    } catch (e) { env.reason = String(e && e.message || e); }
  })();
  function environment(time) {
    if (!env.on) return;
    var k = env.key, t = Number.isFinite(time) ? time : 0;
    /* First frame, a new palette, or 12 degrees of travel; at most every 2 s, and not above 120 m, where no shiny thing is near. */
    if (k && k.palette === C && (Math.acos(clamp(dot(k.up, last.up), -1, 1)) < 12 * DEG || air.altitude > 120 || Math.abs(t - env.at) < 2)) return;
    var t0 = now();
    try { probe.update(renderer, envScene); var next = pmrem.fromCubemap(cube.texture); if (envTarget) envTarget.dispose(); envTarget = next; scene.environment = next.texture; env.count++; }
    catch (e) { env.on = false; env.reason = String(e && e.message || e); scene.environment = before.environment; }
    env.key = { up: last.up, palette: C }; env.at = t; env.ms = now() - t0;
  }

  /* ---- moon: takes over the look of view.js's moon group and leaves its movement alone ---- */
  var moons = [], turned = new T.Matrix4();
  function mountMoon(group, radius) {
    if (dead) return false;
    var data = o.moon === undefined ? root.PelaraMoon : o.moon, blank = keep(new T.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1)); blank.needsUpdate = true;
    var u = { uMap: { value: blank }, uNormal: { value: blank }, uMapped: { value: 0 }, uBumped: { value: 0 }, uClear: { value: 1 }, uTint: { value: v3(linear(0xe0bfa5)) }, uSunLocal: { value: new T.Vector3(0, 0, 1) } };
    var m = new T.Mesh(keep(new T.SphereGeometry(radius || (data && data.radius) || core.MOON.radius, 64, 48)), keep(new T.ShaderMaterial({ uniforms: u, vertexShader: MOON_V, fragmentShader: MOON_F, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor })));
    m.name = 'look-moon'; m.renderOrder = -999; // after the stars, before the sea and clouds
    group.children.forEach(function (c) { c.visible = false; }); group.add(m); moons.push({ group: group, mesh: m, u: u, radius: radius || core.MOON.radius });
    if (data && data.albedo) [['albedo', 'uMap', 'uMapped', T.SRGBColorSpace], ['normal', 'uNormal', 'uBumped', T.NoColorSpace]].forEach(function (k) {
      if (!data[k[0]]) return;
      new T.TextureLoader().load(data[k[0]], function (map) { if (dead) { map.dispose(); return; } keep(map); map.colorSpace = k[3]; map.wrapS = T.RepeatWrapping; map.wrapT = T.ClampToEdgeWrapping; map.flipY = true; map.anisotropy = 4; map.needsUpdate = true; u[k[1]].value = map; u[k[2]].value = 1; }, undefined, function () { /* the plain moon stays */ });
    });
    return true;
  }

  /* ---- CX's daylight settings, on clones, for the Gear ship only ---- */
  function dressShip(object) {
    var K = o.daylight === undefined ? root.KestrelDaylight : o.daylight, clones = {}, swapped = [];
    if (!K || dead) return { count: 0, restore: function () {} };
    function dressed(m) {
      var L = K.lit && K.lit[m.name], S = K.metals && K.metals[m.name]; if (!L && !S) return m; if (clones[m.uuid]) return clones[m.uuid];
      var c = clones[m.uuid] = keep(m.clone());
      if (L) { c.color.multiplyScalar(K.litCommon.linearColorMultiplier); c.roughness = K.litCommon.roughness; c.emissive.set(L.emissive); c.emissiveIntensity = L.emissiveIntensity; }
      else { if (S.color) c.color.set(S.color); c.metalness = S.metalness; c.roughness = S.roughness; }
      return c;
    }
    object.traverse(function (x) { if (!x.isMesh) return; var was = x.material, is = Array.isArray(was) ? was.map(dressed) : dressed(was); if (Array.isArray(was) ? is.some(function (m, i) { return m !== was[i]; }) : is !== was) { swapped.push([x, was]); x.material = is; } });
    return { count: Object.keys(clones).length, restore: function () { swapped.forEach(function (s) { s[0].material = s[1]; }); swapped = []; } };
  }

  /* The way the picture faces along the ground, also when it looks straight down or up. */
  function facing(up) {
    camera.updateMatrixWorld(); var e = camera.matrixWorld.elements, f = [-e[8], -e[9], -e[10]], u = [e[4], e[5], e[6]], fu = dot(f, up), uu = dot(u, up), h = [0, 1, 2].map(function (i) { return (f[i] - up[i] * fu) - (u[i] - up[i] * uu) * fu; });
    return Math.hypot(h[0], h[1], h[2]) < 1e-6 ? core.tangent(up, [0, 1, 0]) : unit(h);
  }
  function colour(up, dir, share) { return cx ? cxColor(air, up, dir) : ownColor(R, air, up, dir, C, share); }
  function setPalette(p) { C = colours(p); PAINTED.forEach(function (k) { U['u' + k[0].toUpperCase() + k.slice(1)].value.fromArray(C[k]); }); }
  setPalette(o.palette);

  /* Call after the camera is placed and before renderer.render. frame: { time (s), eye, up (unit), altitude (m), reducedMotion } */
  function update(frame) {
    if (dead) return;
    var up = unit(frame.up), eye = frame.eye, moonPos = core.moonAt ? core.moonAt(frame.time).position : null, g = U.uGround.value;
    air = airAt(R, frame.altitude, Math.hypot(eye[0], eye[1], eye[2])); lit = lightAt(air, up, eye, moonPos, C); last = { up: up };
    U.uObserver.value.fromArray(eye); U.uLocalUp.value.fromArray(up); U.uAltitude.value = air.altitude;
    U.uEyeR.value = air.r; U.uH.value = air.H; U.uThick.value = air.thick; U.uGrazing.value = air.grazing; U.uReach.value = air.reach; U.uSunUp.value = lit.share; U.uHigh.value = air.high; U.uAir.value = air.left; U.uDay.value = smooth(-.24, -.02, lit.sinSun);
    if (lit.kind === 'sun') U.uSunColor.value.fromArray(lit.key).multiplyScalar(1 / LEVELS.sun / Math.max(.05, lit.share)); // the disc keeps its colour while it sets
    var s = Math.max(0, dot(lit.direction, up)); g.fromArray(C.bounce.map(function (c, i) { return c * (lit.fill[i] + lit.key[i] * s) / Math.PI; }));
    if (limb) limb.visible = air.high > .01;
    stars.material.uniforms.uTime.value = frame.reducedMotion ? 0 : (frame.time || 0) % 1000; stars.material.uniforms.uPixel.value = renderer ? renderer.getPixelRatio() : 1;

    var fog = colour(up, horizonDir(air, up, facing(up)), lit.share); paint(scene.fog.color, fog); scene.fog.density = air.fog; paint(scene.background, fog);
    light.target.position.fromArray(eye); light.position.fromArray(lit.direction).multiplyScalar(100).add(light.target.position); paint(light.color, lit.key);
    /* On the ground the fill comes from overhead. From orbit it leans to the sunlit side, so the night side goes dark. */
    fill.position.fromArray(up).lerp(sunV, air.high); if (fill.position.lengthSq() < 1e-6) fill.position.copy(sunV); fill.position.normalize(); paint(fill.color, lit.fill); paint(fill.groundColor, lit.bounce);
    if (moonPos) { var d = [moonPos[0] - eye[0], moonPos[1] - eye[1], moonPos[2] - eye[2]]; U.uMoonDir.value.fromArray(unit(d)); }
    moons.forEach(function (q) {
      q.group.updateMatrixWorld(); q.u.uSunLocal.value.copy(sunV).transformDirection(turned.copy(q.group.matrixWorld).invert());
      var dist = Math.hypot(d[0], d[1], d[2]), a = q.radius / dist; U.uMoonCos.value = Math.sqrt(1 - a * a); q.u.uClear.value = mix(1, .35 + .65 * smooth(-.02, .3, dot(unit(d), up)), air.left); // thicker air near the horizon
    });
    environment(frame.time);
  }

  return {
    sun: SUN, update: update, setPalette: setPalette, mountMoon: mountMoon, dressShip: dressShip, light: function () { return lit; },
    /* The colour of the sky along a direction, linear, without the ice haze and the sun disc. */
    colorAt: function (dir) { return colour(last ? last.up : [0, 1, 0], unit(dir), lit ? lit.share : 1); },
    horizonAhead: function () { return last ? horizonDir(air, last.up, facing(last.up)) : null; },
    info: function () { return { sky: cx ? 'PelaraSky' : 'own', limb: !!limb, moonMaps: moons.length ? moons[0].u.uMapped.value + moons[0].u.uBumped.value : 0, sunElevation: lit ? Math.asin(clamp(lit.sinSun, -1, 1)) / DEG : null, share: lit && lit.share, day: lit && lit.day, light: lit && lit.kind, moonPhase: lit && lit.phase, moonElevation: lit && lit.moonElevation !== null ? lit.moonElevation / DEG : null, high: air.high, dip: air.dip / DEG, fog: { color: [scene.fog.color.r, scene.fog.color.g, scene.fog.color.b], density: air.fog }, environment: { on: env.on, count: env.count, ms: env.ms, reason: env.reason } }; },
    dispose: function () {
      if (dead) return; dead = true; scene.remove(sky, stars, light, light.target, fill); if (limb) scene.remove(limb); light.dispose(); fill.dispose();
      moons.forEach(function (q) { q.group.remove(q.mesh); q.group.children.forEach(function (c) { c.visible = true; }); }); moons = [];
      scene.background = before.background; scene.fog = before.fog; scene.environment = before.environment;
      if (envTarget) envTarget.dispose(); trash.forEach(function (x) { x.dispose(); }); trash = [];
    }
  };
}
root.GenesisLook = root.GenesisLook || {};
root.GenesisLook.sky = { create: create, model: model };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisLook.sky;
})(typeof globalThis !== 'undefined' ? globalThis : this);
