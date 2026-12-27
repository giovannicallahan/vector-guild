/* Genesis look: the inside of the Kestrel, its real ramp and the flexible ramp end. window.GenesisLook.cabin.create().
   Draws the accepted art files Cabin, Apron, BridgeDetails and ValeSeatFar. Owns no game state: the host says which scene,
   mission and pose to show. Everything is in the ship's deck frame, meters: +X right, +Y up, -Z nose, origin at deck centre.
   How it is lit: the scene's sun and sky light have no shadows, so a closed room would glow. Each cabin material gets one
   extra block that lets the sun in only through the windscreen, the inner doorway and the open hatch, and adds the ceiling
   strips, the breaker's glow and light from the sky outside. No lights are added to the scene, so nothing else changes. */
(function (root) {
'use strict';
var EYE = [0, 1.62, -3.06], HATCH_SHUT = .54, HATCH_OPEN = 1.636, STRIP = 1.312;
/* The ramp: 2.5495 m long and 88 mm deep, drawn 11.31 degrees down. Its end piece reaches 0.46 m further and bends down by up to
   0.25 m at five places across. Numbers and method from deliveries/CX-05/r01/flight/fit-v03/ramp. */
var LONG = Math.sqrt(6.5), REST = Math.atan2(.5, 2.5), DEEP = .088, REACH = .46, LIP = .012, AIR = .011, STROKE = .25, ACROSS = [-1.01, -.505, 0, .505, 1.01], SOLES = -.66;
/* Looking down further than this in flight is a look through the belly camera, not at the console. Radians below the nose. */
var BELLY = .42, BACK = .36;
/* The look back at the crew seat: from the pilot's own eye, turned left past the shoulder and down. Radians in the deck frame.
   Vale and the recorder beside her are both inside it from a 390 x 844 phone to a wide screen. */
var GLANCE = { yaw: 108 * Math.PI / 180, pitch: -26 * Math.PI / 180 }, glance = 0;
/* 0 is ahead, 1 is the look back, between them the turn. Set by the host (host/glance.js); never saved. */
function turn(k) { glance = Math.max(0, Math.min(1, +k || 0)); }

var VERTEX = 'varying vec3 vCabP; varying vec3 vCabN; uniform mat4 cabInverse;\n';
var VERTEX_END = '\nvCabP = (cabInverse * modelMatrix * vec4(transformed, 1.)).xyz; vCabN = mat3(cabInverse) * mat3(modelMatrix) * objectNormal;\n';
var FRAGMENT = [
'varying vec3 vCabP; varying vec3 vCabN; uniform vec3 cabSun, cabSky, cabEye, cabLamp; uniform float cabWarm, cabOpen;',
'float cabHole(vec3 p, float z, vec2 lo, vec2 hi) { float t = (z - p.z) / cabSun.z; vec2 q = p.xy + cabSun.xy * t; float s = .015 + .012 * t;',
'  vec2 e = smoothstep(lo - s, lo + s, q) * (1. - smoothstep(hi - s, hi + s, q)); return e.x * e.y; }',
'float cabSunlit(vec3 p) {',
'  bool fore = p.z < 0.; float k = 1.;',
'  if (cabSun.z < -.01) { k = cabHole(p, -4.93, vec2(-2.86, .79), vec2(2.86, 2.8)); if (!fore) k *= cabHole(p, 0., vec2(-1.08, 0.), vec2(1.08, 2.47)); }',
'  else if (cabSun.z > .01) { k = cabOpen * cabHole(p, 4.93, vec2(-1.08, 0.), vec2(1.08, 2.47)); if (fore) k *= cabHole(p, 0., vec2(-1.08, 0.), vec2(1.08, 2.47)); }',
'  else k = 0.;',
'  return k; }',
'vec3 cabPane(vec3 p, vec3 n, vec3 at, float side, float area) { vec3 l = at - p; float d2 = dot(l, l); l /= sqrt(d2); return cabSky * max(dot(n, l) * .85 + .15, 0.) * max(l.z * side, 0.) * area / (3.14 * d2 + area); }',
''].join('\n');
var FRAGMENT_END = [
'',
'{ vec3 P = vCabP, N = normalize(vCabN), V = normalize(cabEye - P), R = reflect(-V, N);',
'  float inside = 1. - smoothstep(4.95, 5.05, P.z);',
'  if (inside > 0.) {',
'    float sun = mix(1., cabSunlit(P + N * .01), inside); reflectedLight.directDiffuse *= sun; reflectedLight.directSpecular *= sun;',
'    reflectedLight.indirectDiffuse *= 1. - inside; reflectedLight.indirectSpecular *= 1. - inside;',
/* Corners are darker: every surface lies on one plane of the room, so the second nearest plane says how deep in a corner it is. */
'    float a = 2.86 - abs(P.x), b = min(P.y, 3.15 - P.y), c = P.z < 0. ? min(-P.z, P.z + 4.93) : min(P.z, 4.93 - P.z);',
'    float ao = mix(.34, 1., smoothstep(0., .8, max(min(a, b), min(max(a, b), c))));',
'    if (P.z < -3.85 && P.y < 1.) ao *= .55; if (abs(P.x) > 1.5 && P.z > 1.2 && P.z < 3.55 && P.y < .64) ao *= .7;',
'    float z = P.z < 0. ? clamp(P.z, -3.72, -.28) : clamp(P.z, .28, 3.72); vec3 lit = vec3(0.), shine = vec3(0.);',
'    for (int i = 0; i < 2; i++) { vec3 l = vec3(i == 0 ? -1.675 : 1.675, 3.05, z) - P; float d = length(l); l /= d;',
'      float fall = max(l.y, 0.) / (d + .45); lit += cabLamp * max(dot(N, l) * .82 + .18, 0.) * fall;',
'      shine += cabLamp * pow(max(dot(N, normalize(l + V)), 0.), 48.) * fall * 2.2; }',
'    lit += cabLamp * (.075 + .055 * max(-N.y, 0.));', /* light sent back up by the floor and walls */
'    if (P.z < 0.) lit += cabPane(P, N, vec3(0., 1.8, -4.93), -1., 11.); else lit += cabOpen * cabPane(P, N, vec3(0., 1.25, 4.93), 1., 5.3);',
'    lit += cabSky * .05;',
'    vec3 w = vec3(0., 1.26, -3.86) - P; float w2 = dot(w, w); lit += vec3(1., .5, .16) * cabWarm * max(dot(N, w) / sqrt(w2) * .8 + .2, 0.) / (w2 + .12);',
'    vec3 seen = mix(vec3(.03, .05, .06), vec3(.55, .6, .6), smoothstep(-.5, .9, R.y)) * (cabLamp * .8 + .06) + cabSky * .45 * smoothstep(.35, .95, P.z < 0. ? -R.z : R.z * cabOpen);',
'    float rim = pow(1. - max(dot(N, V), 0.), 5.);',
'    reflectedLight.indirectDiffuse += material.diffuseColor * lit * ao * inside;',
'    reflectedLight.indirectSpecular += (material.specularColor + (1. - material.specularColor) * rim * .25) * (seen + shine) * ao * inside;',
'  } }',
''].join('\n');

function create(o) {
  var T = o && o.THREE, core = o && o.core, world = o && o.world, Art = o && o.art, errors = (o && o.errors) || [], parts = {}, dead = false;
  function fail(why) { errors.push('cabin: ' + why); Object.keys(parts).forEach(function (k) { if (parts[k]) parts[k].dispose(); }); return null; }
  if (!T || !Art || typeof Art.build !== 'function') return fail('no art loader');
  /* The room, its ramp and the ramp's end are one thing: without any of them the host keeps the view it has. */
  var must = ['Cabin', 'Apron', 'BridgeDetails'], i; for (i = 0; i < must.length; i++) { parts[must[i]] = Art.build(T, must[i], errors); if (!parts[must[i]]) return fail(must[i] + ' is missing'); }
  parts.ValeSeatFar = Art.build(T, 'ValeSeatFar', errors); /* without her model the seat stays empty */
  var cab = parts.Cabin.named, find = {}, names = { shell: 'Shell_static', hatchL: 'pivot_hatch_L', hatchR: 'pivot_hatch_R', ramp: 'pivot_ramp', aqua: 'Shell_static__3', caution: 'Shell_static__6', seat: 'socket_vale' };
  for (var k in names) if (!(find[k] = cab(names[k]))) return fail(names[k] + ' not found');
  var apron = parts.Apron.named('KE_Apron'), recorder = parts.BridgeDetails.named('recorder_docked'), vale = parts.ValeSeatFar && parts.ValeSeatFar.object;
  if (!apron || !recorder) return fail('ramp end or recorder not found');

  var object = new T.Group(); object.name = 'GenesisCabin'; object.matrixAutoUpdate = false;
  object.add(parts.Cabin.object, parts.Apron.object, parts.BridgeDetails.object); if (vale) { find.seat.add(vale); vale.visible = false; }

  /* ---- materials: front faces only (every triangle's winding agrees with its normal), glass in one pass, room light ---- */
  var U = { cabInverse: { value: new T.Matrix4() }, cabSun: { value: new T.Vector3(0, 1, 0) }, cabSky: { value: new T.Color(0x9fd0dc) }, cabEye: { value: new T.Vector3().fromArray(EYE) }, cabLamp: { value: new T.Color(0, 0, 0) }, cabWarm: { value: 0 }, cabOpen: { value: 1 } };
  var sun = new T.Vector3(-4, 6, 5).normalize(), lastFrame = -1, lastCamera = null, turnBack = new T.Matrix3();
  function lightRoom(shader) {
    for (var u in U) shader.uniforms[u] = U[u];
    shader.vertexShader = VERTEX + shader.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>' + VERTEX_END);
    shader.fragmentShader = FRAGMENT + shader.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>' + FRAGMENT_END);
  }
  /* Read from the matrices three.js is about to draw with, so the light can never lag behind the pose. */
  function before(renderer, scene, camera) {
    var f = renderer.info.render.frame; if (f === lastFrame && camera === lastCamera) return; lastFrame = f; lastCamera = camera;
    U.cabInverse.value.copy(object.matrixWorld).invert(); turnBack.setFromMatrix4(U.cabInverse.value);
    U.cabEye.value.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(U.cabInverse.value); U.cabSun.value.copy(sun).applyMatrix3(turnBack).normalize();
  }
  /* The lit console buttons are one mesh with every other lamp and cannot be switched singly, so one button's shape is copied out. */
  function button() {
    var g = find.aqua.geometry, p = g.attributes.position, n = g.attributes.normal, low = find.shell.position.y, at = [], face = [], j, q, v;
    function part(i) { return Math.abs(p.getX(i) + .236) < .06 && Math.abs(p.getY(i) + low - 1.09) < .03 && Math.abs(p.getZ(i) + 4.142) < .06; }
    for (j = 0; j < g.index.count; j += 3) if (part(g.index.getX(j))) for (q = 0; q < 3; q++) { v = g.index.getX(j + q); at.push(p.getX(v) + .236, p.getY(v) + low - 1.09, p.getZ(v) + 4.142); face.push(n.getX(v), n.getY(v), n.getZ(v)); }
    if (!at.length) return null; var out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(at, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(face, 3)); return out;
  }
  var lampOn = new T.MeshStandardMaterial({ color: 0x55e7e5, emissive: 0x9ffcf0, emissiveIntensity: 1, roughness: .4 }), lampOff = new T.MeshStandardMaterial({ color: 0x1d2f3f, roughness: .45 }), cap = button(), own = [lampOn, lampOff]; if (!cap) { own.forEach(function (q) { q.dispose(); }); return fail('no console buttons'); } own.push(cap);
  /* Three caps, 4 % larger, over the first button under each console screen, left to right. */
  var switches = ['radio', 'droneBay', 'telescope'].map(function (name, j) { var m = new T.Mesh(cap, lampOff); m.name = 'switch_' + name; m.position.set([-1.050, -.236, .578][j], 1.09, -4.142); /* CX lamp-fit.json: centred on the real lamps, no cyan edge when off */ m.scale.setScalar(1.04); m.visible = false; object.add(m); return m; });
  var meshes = [], bytes = 0, apronMeshes = [];
  object.traverse(function (m) { if (!m.isMesh) return; meshes.push(m);
    [].concat(m.material).forEach(function (q) { q.side = T.FrontSide; if (q.transparent) q.forceSinglePass = true; for (var p = m; p; p = p.parent) if (p === apron) return; q.onBeforeCompile = lightRoom; });
    m.onBeforeRender = before; });
  /* The ramp's end bends only when the ship lands, so its five shapes are mixed here once instead of in the shader each frame.
     That also works where the graphics card allows only four. */
  apron.traverse(function (m) { if (!m.isMesh) return; var g = m.geometry, at = m.morphTargetDictionary || {}, order = ['Pad0', 'Pad1', 'Pad2', 'Pad3', 'Pad4'].map(function (n) { return at[n]; });
    apronMeshes.push({ mesh: m, order: order, position: g.attributes.position.array.slice(), normal: g.attributes.normal.array.slice(), dp: g.morphAttributes.position, dn: g.morphAttributes.normal, relative: g.morphTargetsRelative });
    g.morphAttributes = {}; m.updateMorphTargets(); });
  if (!apronMeshes.length || !apronMeshes.every(function (a) { return a.relative && a.dp && a.dn && a.order.every(function (j) { return j !== undefined; }); })) { own.forEach(function (x) { x.dispose(); }); return fail('the ramp end has no bend shapes'); }
  meshes.forEach(function (m) { var g = m.geometry; for (var a in g.attributes) bytes += g.attributes[a].array.byteLength; if (g.index) bytes += g.index.array.byteLength; });
  function bend(weights) {
    apronMeshes.forEach(function (a) { var g = a.mesh.geometry, p = g.attributes.position, n = g.attributes.normal; p.array.set(a.position); n.array.set(a.normal);
      weights.forEach(function (w, j) { var dp = a.dp[a.order[j]].array, dn = a.dn[a.order[j]].array; if (w) for (var q = 0; q < dp.length; q++) { p.array[q] += w * dp[q]; n.array[q] += w * dn[q]; } });
      p.needsUpdate = n.needsUpdate = true; g.computeBoundingSphere(); g.boundingBox = null; });
  }

  /* ---- ramp ---- */
  var ramp = { pitch: REST, weights: [0, 0, 0, 0, 0], ground: null, gap: null, edgeZ: null, measured: false };
  /* Height of the real ground in the deck frame under a point x, z of the landed ship. */
  function groundUnder(ship) {
    if (!core || !world || typeof core.shipFrame !== 'function') return null;
    var f = core.shipFrame(world, ship.n, ship.h, 0, true), R = world.radius;
    return function (x, z) { var y = SOLES; for (var t = 0; t < 3; t++) { var p = f.at([x, y, z]), r = Math.hypot(p[0], p[1], p[2]), d = [p[0] / r, p[1] / r, p[2] / r]; y += R + world.height(d) - r; } return y; };
  }
  /* r: { rampHigh (m, ground at the ramp foot against the foot plane, + higher), legs (kept for info), ship: { n, h } }.
     With ship, the ground is measured under the ramp and its end follows it across. Without, it is level at rampHigh. */
  function setRamp(r) {
    r = r || {}; var high = isFinite(r.rampHigh) && r.rampHigh !== null ? +r.rampHigh : 0, flat = SOLES + Math.max(-.6, Math.min(.35, high)), under = r.ship ? groundUnder(r.ship) : null, G = under || function () { return flat; };
    function clear(t) { var y = -LONG * Math.sin(t), z = 5 + LONG * Math.cos(t), top = -Infinity; for (var j = 0; j <= 8; j++) top = Math.max(top, G(-1.01 + .2525 * j, z - DEEP * Math.sin(t))); return y - DEEP * Math.cos(t) - top; }
    var lo = 0, hi = 35 * Math.PI / 180, j, t; if (clear(0) > AIR) for (j = 0; j < 22; j++) { t = (lo + hi) / 2; if (clear(t) > AIR) lo = t; else hi = t; }
    var y = -LONG * Math.sin(lo), z = 5 + LONG * Math.cos(lo), ground = ACROSS.map(function (x) { return G(x, z + REACH); });
    var weights = ground.map(function (g) { return Math.max(0, Math.min(1, (y - g - LIP) / STROKE)); });
    find.ramp.rotation.x = lo - REST; parts.Apron.object.position.set(0, y, z); bend(weights);
    ramp = { pitch: lo, weights: weights, ground: ground, gap: ground.map(function (g, q) { return y - weights[q] * STROKE - LIP - g; }), edgeZ: z + REACH, measured: !!under, legs: r.legs || null };
    return ramp;
  }

  /* ---- what shows ---- */
  var state = { scene: 'bridge', landed: true, mission: null }, view = { aboard: true, stern: true, belly: false };
  function show() {
    var m = state.mission && state.mission.power ? state.mission : null, aboard = view.aboard, inside = aboard ? !view.belly : view.stern;
    var power = !m || !!(m.power && m.power.breaker), on = (m && m.power && m.power.on) || [], saved = !!(m && m.sims && m.sims.rescue && m.sims.rescue.stage === 'done'), clipped = !!(m && m.flags && m.flags.recorder);
    find.shell.visible = find.hatchL.visible = find.hatchR.visible = inside;
    find.ramp.visible = parts.Apron.object.visible = state.landed && !(aboard && view.belly);
    find.hatchL.position.x = -(state.landed ? HATCH_OPEN : HATCH_SHUT); find.hatchR.position.x = state.landed ? HATCH_OPEN : HATCH_SHUT; U.cabOpen.value = state.landed ? 1 : 0;
    parts.BridgeDetails.object.visible = inside && aboard; recorder.visible = clipped; if (vale) vale.visible = saved;
    find.aqua.material.emissiveIntensity = power ? STRIP : 0; find.caution.material.emissiveIntensity = 1;
    U.cabLamp.value.setRGB(.9, 1, .97).multiplyScalar(power ? .82 : 0); U.cabWarm.value = power ? .05 : .2;
    switches.forEach(function (q) { q.visible = inside && aboard && !!m && power; q.material = on.indexOf(q.name.slice(7)) >= 0 ? lampOn : lampOff; });
  }
  /* s: { scene, landed, mission }. A field that is left out keeps its value; mission null is the preview without a story. */
  function setState(s) { ['scene', 'landed', 'mission'].forEach(function (key) { if (s && s[key] !== undefined) state[key] = s[key]; }); state.landed = !!state.landed; view.aboard = state.scene !== 'surface'; if (state.landed || !view.aboard || state.scene === 'bridge') view.belly = false; show(); }

  /* ---- pose ---- */
  var x = new T.Vector3(), up = new T.Vector3(), back = new T.Vector3(), seat = new T.Vector3(), tip = new T.Matrix4(), local = new T.Vector3();
  function vec(out, a) { return a.isVector3 ? out.copy(a) : out.fromArray(a); }
  /* f, once per drawn frame: { basis: { origin, right, up, forward } of the deck, eye: camera position,
       gimbal: how far the nose is held below the deck's level to keep the planet in the windscreen (rad, minus is down, 0 when landed),
       look: the camera's own pitch measured from there, tilt: 0 to 1, the turn to the landing marks,
       sun: direction toward the sun, sky: colour outside }.  Leave basis out to place the group yourself. */
  function update(f) {
    if (dead || !f) return; var b = f.basis; hook();
    if (f.sun) vec(sun, f.sun).normalize(); if (f.sky) U.cabSky.value.copy(f.sky);
    var aboard = view.aboard;
    if (b) {
      vec(x, b.right); vec(up, b.up); vec(back, b.forward).negate(); object.matrix.makeBasis(x, up, back);
      if (aboard && f.gimbal) object.matrix.multiply(tip.makeRotationX(f.gimbal));
      vec(seat, b.origin);
      /* Aboard, the room is held to the eye, not to the deck: while the camera settles after a landing the seat settles with it. */
      if (aboard && f.eye) { local.fromArray(EYE).applyMatrix4(object.matrix); vec(seat, f.eye).sub(local); }
      object.matrix.setPosition(seat); object.matrixWorldNeedsUpdate = true;
    }
    var stern = view.stern, belly = view.belly;
    if (!aboard && f.eye && b) { vec(local, f.eye).sub(vec(seat, b.origin)); stern = local.dot(back) > 4.6; }
    if (aboard) { var flying = !state.landed && state.scene !== 'bridge' && state.scene !== 'dock', look = f.look || 0; belly = flying && ((f.tilt || 0) > .001 || look < -(belly ? BACK : BELLY)); }
    if (stern !== view.stern || belly !== view.belly) { view.stern = stern; view.belly = belly; show(); }
  }

  /* ---- the look back ---- */
  /* The host writes the forward camera again every frame, so only the drawn picture turns. three.js calls this after the matrices
     are up to date and before it decides what is in view. At 0 the camera is not touched at all. */
  var hooked = null, wasHook = null, room = new T.Quaternion(), side = new T.Quaternion().setFromEuler(new T.Euler(GLANCE.pitch, GLANCE.yaw, 0, 'YXZ'));
  function lookBack(renderer, scene, camera) {
    if (wasHook) wasHook.apply(this, arguments);
    if (dead || !glance || state.scene !== 'bridge') return;
    room.setFromRotationMatrix(object.matrix).multiply(side); camera.quaternion.slerp(room, glance); camera.updateMatrixWorld();
  }
  function hook() { var s = object.parent; if (s && s.isScene && s !== hooked) { unhook(); hooked = s; wasHook = s.onBeforeRender; s.onBeforeRender = lookBack; } }
  function unhook() { if (hooked && hooked.onBeforeRender === lookBack) hooked.onBeforeRender = wasHook; hooked = wasHook = null; }

  /* ---- the pilot's view, measured on the meshes that are showing ---- */
  function shown(m) { for (; m && m !== object; m = m.parent) if (!m.visible) return false; return true; }
  function cast(from, dir) { object.updateMatrixWorld(true); var q = new T.Raycaster(new T.Vector3().fromArray(from).applyMatrix4(object.matrixWorld), new T.Vector3().fromArray(dir).transformDirection(object.matrixWorld)), hit = q.intersectObjects(meshes, false).filter(function (h) { return shown(h.object); })[0]; return hit ? { distance: hit.distance, part: hit.object.name } : null; }
  function pilot() {
    var out = {}; [['up30', 30], ['level', 0], ['down8', -8], ['start', -15], ['breaker', -26.46], ['floor', -83.65]].forEach(function (d) { var a = d[1] * Math.PI / 180; out[d[0]] = cast(EYE, [0, Math.sin(a), -Math.cos(a)]); });
    return { eye: EYE.slice(), clearances: out };
  }

  setRamp({ rampHigh: 0 }); show();
  return {
    /* The camera's near distance: 0.45 m while the room is drawn round the pilot (its nearest part is 0.94 m away), else the host's own. */
    near: function (other) { return view.aboard && !view.belly ? .45 : other; },
    object: object, setState: setState, setRamp: setRamp, pilot: pilot, cast: cast, update: update, ready: function () { return !dead; },
    dispose: function () { if (dead) return; dead = true; unhook(); if (object.parent) object.parent.remove(object); Object.keys(parts).forEach(function (key) { if (parts[key]) parts[key].dispose(); }); own.forEach(function (q) { q.dispose(); }); meshes.forEach(function (m) { m.onBeforeRender = function () {}; }); meshes = []; apronMeshes = []; object.clear(); },
    info: function () { var calls = 0, triangles = 0; meshes.forEach(function (m) { if (shown(m)) { calls++; triangles += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; } }); return { meshes: meshes.length, bytes: bytes, calls: calls, triangles: triangles, inside: find.shell.visible, belly: view.belly, stern: view.stern, ramp: ramp, vale: !!(vale && vale.visible), recorder: recorder.visible, scene: state.scene, landed: state.landed }; }
  };
}
root.GenesisLook = root.GenesisLook || {};
root.GenesisLook.cabin = { create: create, turn: turn, GLANCE: GLANCE };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisLook.cabin;
})(typeof globalThis !== 'undefined' ? globalThis : this);
