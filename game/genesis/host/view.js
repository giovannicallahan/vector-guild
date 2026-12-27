/* Genesis host: the 3D view. window.GenesisHost.View. It draws what the session says and owns no state.
   Ground, ship and moon all come from GenesisCore, so what is drawn is what the landing check and the walker use.
   The Kestrel, the moon and the markers are temporary shapes with the agreed dimensions until the CX art is in. */
(function (root) {
'use strict';
var DAY = 0x9fd0dc, SPACE = 0x040b14, GLIDE_S = .9;
/* Height (m) to colour, blended between rows: sea floor, shallows, sand, meadow, forest, rust rock, pale rock, crest. */
var BANDS = [[-20, 0x2b3f3e], [-6, 0x6f7a5c], [-1.5, 0xb59f6e], [0, 0xe2c48b], [2.6, 0x9dbd69], [10, 0x3f8d6c], [18, 0xb77551], [29, 0xe3ab80], [38, 0xf5e8d4]];
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function create(o) {
  var T = o.THREE, core = o.core, world = o.world, canvas = o.canvas, win = o.window || root, R = world.radius, doc = win.document;
  var opts = { antialias: true, alpha: false, powerPreference: 'default' };
  var context = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts);
  if (!context) return null;
  var renderer = new T.WebGLRenderer(Object.assign({ canvas: canvas, context: context }, opts));
  var scene = new T.Scene(), camera = new T.PerspectiveCamera(66, 1, .1, 6000), meshes = {}, streamer = null, shown = [], buffers = 0, dead = false, trash = [];
  var day = new T.Color(DAY), space = new T.Color(SPACE), sky = scene.background = new T.Color(DAY);
  var fog = scene.fog = new T.FogExp2(DAY, .004);
  var sun = new T.DirectionalLight(0xffecd0, 2.2); sun.position.set(-4, 6, 5); var ambient = new T.AmbientLight(0xd4e6f2, 1.5); scene.add(sun, ambient);
  function keep(x) { trash.push(x); return x; }
  function v3(a) { return new T.Vector3(a[0], a[1], a[2]); }
  function paint(color, more) { return keep(new T.MeshLambertMaterial(Object.assign({ color: color }, more))); }
  function solid(parent, shape, material, x, y, z) { var m = new T.Mesh(keep(shape), material); m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m; }

  /* ---- ground: one mesh per loaded patch, freed when the streamer drops it ---- */
  var bands = BANDS.map(function (b) { return [b[0], new T.Color(b[1])]; }), mix = new T.Color(), land = paint(0xffffff, { vertexColors: true });
  function tint(h) {
    var i = bands.length - 1; while (i > 0 && bands[i][0] > h) i--;
    mix.copy(bands[i][1]);
    return bands[i + 1] ? mix.lerp(bands[i + 1][1], clamp((h - bands[i][0]) / (bands[i + 1][0] - bands[i][0]), 0, 1)) : mix;
  }
  /* The ground material from look/terrain.js: colour by slope and height, fine detail from Codex's ground texture, the dry channel's pigment.
     Without it (no module, WebGL1, a shader that fails) the height bands below are used, as before. */
  var Ground = root.GenesisLook && root.GenesisLook.terrain, ground = null, groundErrors = [];
  try { ground = Ground ? Ground.create({ THREE: T, core: core, world: world, renderer: renderer }) : null; } catch (e) { ground = null; groundErrors.push('terrain: ' + String(e && e.message || e)); }
  if (ground && root.PelaraGround) try { ground.setLayers(root.PelaraPalette ? { detail: root.PelaraGround, palette: root.PelaraPalette } : { detail: root.PelaraGround }); } catch (e) { groundErrors.push('ground texture: ' + String(e && e.message || e)); }
  if (ground && root.HookPigment && win.Image) { var pig = new win.Image(); pig.onload = function () { if (!dead && ground) try { ground.setLayers({ pigment: pig }); } catch (e) { groundErrors.push('pigment: ' + String(e && e.message || e)); } }; pig.src = root.HookPigment; }
  function loaded(p) {
    var g = new T.BufferGeometry(), c = ground ? ground.paint(p) : new Uint8Array(p.vertexCount * 3), extra = 0;
    if (!ground) for (var i = 0; i < p.vertexCount; i++) { var q = tint(p.heights[i]); c[3 * i] = q.r * 255; c[3 * i + 1] = q.g * 255; c[3 * i + 2] = q.b * 255; }
    if (ground) { var more = ground.attributesFor(p); for (var k in more) { g.setAttribute(k, new T.BufferAttribute(more[k].array, more[k].itemSize, more[k].normalized)); extra += more[k].array.byteLength; } }
    g.setAttribute('position', new T.BufferAttribute(p.positions, 3)); g.setAttribute('normal', new T.BufferAttribute(p.normals, 3));
    /* One index attribute per geometry: disposing a shared one would drop it for every patch. */
    g.setAttribute('color', new T.BufferAttribute(c, 3, true)); g.setIndex(new T.BufferAttribute(p.indices, 1));
    g.boundingSphere = new T.Sphere(v3(p.center), p.boundingRadius);
    var m = new T.Mesh(g, ground ? ground.material : land); m.matrixAutoUpdate = false; m.visible = false;
    m.userData.bytes = p.positions.byteLength + p.normals.byteLength + c.byteLength + p.indices.byteLength + extra; buffers += m.userData.bytes;
    meshes[p.key] = m; scene.add(m);
  }
  function evicted(p) { var m = meshes[p.key]; if (!m) return; scene.remove(m); buffers -= m.userData.bytes; m.geometry.dispose(); delete meshes[p.key]; }
  if (typeof core.createStreamer === 'function') streamer = (core.fast && core.fast.createStreamer ? core.fast : core).createStreamer(world, { onLoad: loaded, onEvict: evicted });
  /* Raised 3 cm because a faceted sphere sags up to 6 cm between its corners. */
  /* The sea: depth colour, soft shore, small waves and sun glint from look/sea.js. The plain shell stays as the fallback. */
  var lookErrors = [];
  /* Sky, haze, sun, moonlight and the ship's ground shadow from look/sky.js and look/shadow.js (Codex's PelaraSky when present).
     When they are missing or fail, the flat sky, fixed sun and plain stars above stay in use. */
  var air = null, shade = null;
  try { if (streamer && root.GenesisLook && root.GenesisLook.sky) { air = root.GenesisLook.sky.create({ THREE: T, core: core, world: world, scene: scene, camera: camera, renderer: renderer, limb: true /* one thin blue rim from orbit, gone on the way down (CX) */ }); if (air) { scene.remove(sun, ambient); fog = scene.fog; } } }
  catch (e) { air = null; lookErrors.push('sky: ' + String(e && e.message || e)); }
  try { if (air && root.GenesisLook.shadow) shade = root.GenesisLook.shadow.create({ THREE: T, core: core, world: world, scene: scene }); } catch (e) { shade = null; lookErrors.push('shadow: ' + String(e && e.message || e)); }
  var seaKey = new T.Color(), seaFill = new T.Color();
  var Sea = root.GenesisLook && root.GenesisLook.sea, water = null, sunDir = sun.position.clone().normalize().toArray();
  try { water = streamer && Sea ? Sea.create({ THREE: T, core: core, world: world, scene: scene, camera: camera, renderer: renderer }) : null; } catch (e) { water = null; lookErrors.push('sea: ' + String(e && e.message || e)); }
  if (!water) solid(scene, new T.SphereGeometry(R + (streamer ? .03 : 0), 192, 96), paint(streamer ? 0x2a93a8 : 0x58786e, streamer ? { transparent: true, opacity: .82 } : {}));
  function stream(eye, altitude) {
    if (!streamer) return;
    streamer.update(eye, 1.5 + clamp(altitude / 100, 0, 3));
    if (streamer.pumpFor) streamer.pumpFor(4); else { var end = win.performance.now() + 4; while (win.performance.now() < end && streamer.pump(1)) { /* until the time is used up */ } }
    shown.forEach(function (m) { m.visible = false; });
    shown = streamer.visible().map(function (p) { return meshes[p.key]; }); shown.forEach(function (m) { m.visible = true; });
  }

  /* ---- moon and stars ---- */
  var moon = new T.Group(), face = paint(0xe0bfa5, { fog: false }), mare = paint(0xa98873, { fog: false }), M = core.MOON;
  if (M) {
    solid(moon, new T.IcosahedronGeometry(M.radius, 5), face);
    /* Dark plains on the +Z side only, so it can be seen that the same face always looks at Pelara. */
    [[.12, .2, 46], [-.42, .1, 34], [.2, -.45, 26]].forEach(function (s) { var z = Math.sqrt(1 - s[0] * s[0] - s[1] * s[1]), r = M.radius - s[2] * .72; solid(moon, new T.SphereGeometry(s[2], 24, 16), mare, s[0] * r, s[1] * r, z * r); });
    scene.add(moon);
  }
  if (M && air) try { air.mountMoon(moon); } catch (e) { lookErrors.push('moon: ' + String(e && e.message || e)); }
  var axis = M && v3(core.unit(core.cross(M.start, M.toward))), stars = (function () {
    var a = new Float32Array(900), g = keep(new T.BufferGeometry()), seed = 9;
    function next() { seed = seed * 48271 % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 300; i++) { var y = 2 * next() - 1, t = 2 * Math.PI * next(), c = Math.sqrt(1 - y * y); a.set([c * Math.cos(t) * 5000, y * 5000, c * Math.sin(t) * 5000], i * 3); }
    g.setAttribute('position', new T.BufferAttribute(a, 3));
    var p = new T.Points(g, keep(new T.PointsMaterial({ color: 0xe8f2ff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }))); scene.add(p); p.visible = !air; return p;
  })();

  /* ---- the Kestrel, temporary: deck 6 x 10 m, belly 0.24 m under it, pods and wings to 8.66 m, four feet 0.66 m under it, ramp ---- */
  var legs = [], ship = new T.Group(), hull = paint(0xe9e2d2), dark = paint(0x33444a), trim = paint(0xffbf5e);
  function mirrored(fn) { fn(1); fn(-1); }
  solid(ship, new T.BoxGeometry(6, 3.4, 10), hull, 0, 1.46, 0); solid(ship, new T.BoxGeometry(5, 2.4, 1.7), hull, 0, 1, -5.8); solid(ship, new T.BoxGeometry(4.4, 1, .1), dark, 0, 2.1, -5.05); solid(ship, new T.BoxGeometry(4.2, .9, .1), dark, 0, 1.5, -6.66);
  solid(ship, new T.BoxGeometry(2.3, 2.4, .1), dark, 0, 1.2, 5.02);
  mirrored(function (s) {
    solid(ship, new T.BoxGeometry(2.6, 3.4, 9.2), hull, s * 4.8, 2.05, .68); solid(ship, new T.BoxGeometry(2.7, .35, 9.25), trim, s * 4.8, 2.4, .68);
    var wing = solid(ship, new T.BoxGeometry(2.9, .3, 3), hull, s * 7.35, 2.3, 3.2); wing.rotation.z = s * .4;
    [-3.7, 3.7].forEach(function (z) { var pad = solid(ship, new T.BoxGeometry(.72, .12, 1.04), dark, s * 2.55, -.6, z), leg = solid(ship, new T.CylinderGeometry(.11, .11, 1, 10), dark, s * 2.55, 0, z); legs[(z > 0 ? 2 : 0) + (s > 0 ? 1 : 0)] = function (d) { pad.position.y = d - .6; leg.scale.y = .54 - d; leg.position.y = (d - .54) / 2; }; });
  });
  var ramp = new T.Group(); ramp.position.set(0, 0, 5); solid(ramp, new T.BoxGeometry(2.02, .085, 2.6), trim, 0, -.0425, 1.3); solid(ramp, new T.BoxGeometry(2.16, .03, .34), dark, 0, -.07, 2.75); ship.add(ramp);
  ship.matrixAutoUpdate = false; scene.add(ship);
  if (o.sceneryGroup) scene.add(o.sceneryGroup); /* plants and stones: owned by the launcher, so they outlive a rebuilt view */
  /* The accepted Kestrel (Gear) takes the place of the boxes when its file loaded. The separate ramp stays: Gear has an open stern.
     Feet in host order LF, RF, LA, RA: a pad moves with its leg, the link above it stretches about its top (Y -0.255, 0.34 m long). */
  var Art = o.art || (root.GenesisHost && root.GenesisHost.Art), artErrors = [], mounted = {}, gear = Art ? Art.build(T, 'Gear', artErrors) : null;
  if (gear) {
    var feet = ['LF', 'RF', 'LA', 'RA'].map(function (k) { return { pad: gear.named('KE_Pad_' + k), link: gear.named('KE_Link_' + k) }; });
    if (feet.every(function (f) { return f.pad && f.link; })) {
      ship.children.forEach(function (c) { if (c !== ramp) c.visible = false; });
      ship.add(gear.object); mounted.Gear = gear.stats; if (air) try { air.dressShip(gear.object); } catch (e) { lookErrors.push('ship daylight: ' + String(e && e.message || e)); }
      legs = feet.map(function (f) { return function (d) { f.pad.position.y = -.66 + d; f.link.scale.y = 1 - d / .34; }; });
      legs.forEach(function (set) { set(0); });
    } else { artErrors.push('art Gear: feet not found'); gear.dispose(); gear = null; }
  }
  /* The packed nursery case on the ground at each site, on its own fitted pose. */
  var cases = [];
  /* The field station (case, shelter, modules) belongs to the launcher, like the scenery, so its rules outlive a lost view. */
  if (o.station && o.station.object) { scene.add(o.station.object); mounted.Packed = true; }
  else ((o.sites && o.sites.packed) || []).forEach(function (site) {
    var c = Art ? Art.build(T, 'Packed', artErrors) : null; if (!c) return;
    c.object.matrixAutoUpdate = false; c.object.matrix.makeBasis(v3(site.right), v3(site.up), v3(site.back)).setPosition(v3(site.origin)); c.object.matrixWorldNeedsUpdate = true;
    scene.add(c.object); cases.push(c); mounted.Packed = c.stats;
  });
  /* The outpost, its two lights and the service craft, seen from the bridge while docked. */
  var dock = null, dockKey = null;
  try { dock = root.GenesisLook && root.GenesisLook.dock ? root.GenesisLook.dock.create({ THREE: T, core: core, world: world, art: Art, errors: artErrors, sun: sun.position.toArray() }) : null; if (dock && dock.object) scene.add(dock.object); } catch (e) { dock = null; lookErrors.push('dock: ' + String(e && e.message || e)); }
  var tags = null, tagTime = 0, tagAim = new T.Vector3(), tagUp = new T.Vector3();
  try { tags = root.GenesisLook && root.GenesisLook.labels && core.CONTRACT ? root.GenesisLook.labels.create({ core: core, world: world }) : null; } catch (e) { tags = null; }
  var basis = new T.Matrix4();
  function stand(group, f) { basis.makeBasis(v3(f.right), v3(f.up), v3(f.forward).negate()).setPosition(v3(f.origin)); group.matrix.copy(basis); group.matrixWorldNeedsUpdate = true; }
  function frameOf(p, altitude, landed) {
    if (core.shipFrame) return core.shipFrame(world, p.n, p.h, altitude, landed);
    var r = R + altitude + .66, n = p.n, h = p.h; return { origin: [n[0] * r, n[1] * r, n[2] * r], up: n, forward: h, right: [h[1] * n[2] - h[2] * n[1], h[2] * n[0] - h[0] * n[2], h[0] * n[1] - h[1] * n[0]] };
  }
  /* The cabin, aisle and real ramp from look/cabin.js (Codex's Cabin, Apron and BridgeDetails). It hangs in the scene, not on the
     ship, because the ship's outside is hidden while aboard. Without it the open view from the pilot's seat and the box ramp stay. */
  var cabin = null, berth = null, cabinSun = new T.Vector3();
  try { cabin = gear && root.GenesisLook && root.GenesisLook.cabin ? root.GenesisLook.cabin.create({ THREE: T, core: core, world: world, art: Art, errors: artErrors }) : null; } catch (e) { cabin = null; artErrors.push('cabin: ' + String(e && e.message || e)); }
  if (cabin) { scene.add(cabin.object); ramp.visible = false; }
  /* Parked: the ramp turns on its hinge until its edge meets the ground. */
  var parked = '';
  function park(s) {
    var key = s.ship.state === 'landed' ? s.ship.n.concat(s.ship.h).join() : ''; if (key === parked) return; parked = key; berth = null; if (!key) { if (shade) shade.park(null); return; }
    var pf = frameOf(s.ship, 0, true); stand(ship, pf); if (shade) shade.park(pf);
    var d = core.landingCheck ? core.landingCheck(world, s.ship.n, s.ship.h).details : null;
    if (cabin) { berth = pf; cabin.setRamp({ rampHigh: d ? d.rampHigh : 0, legs: d && d.legs, ship: s.ship }); }
    ramp.rotation.x = Math.atan2(.66 - ((d && d.rampHigh) || 0) - .085, 2.5);
    legs.forEach(function (set, i) { set(d ? clamp(d.legs[i], -.3, .3) : 0); });
  }

  /* ---- approach aid: the four feet and the ramp on the ground, a tick shape or an outlined cross as well as a colour ---- */
  var aid = new T.Group(), good = keep(new T.MeshBasicMaterial({ color: 0x7dffc0, fog: false })), bad = keep(new T.MeshBasicMaterial({ color: 0xff6b4a, fog: false })), edge = keep(new T.MeshBasicMaterial({ color: 0x0b1418, fog: false })), pads = [], cross = new T.Group();
  [[-2.55, -3.7], [2.55, -3.7], [-2.55, 3.7], [2.55, 3.7], [0, 7.5]].forEach(function (p, i) { solid(aid, i < 4 ? new T.BoxGeometry(1.1, .04, 1.4) : new T.BoxGeometry(2.4, .04, .5), edge, p[0], -.48, p[1]); pads.push(solid(aid, i < 4 ? new T.BoxGeometry(.72, .06, 1.04) : new T.BoxGeometry(2.02, .06, .26), good, p[0], -.46, p[1])); });
  mirrored(function (s) { var a = solid(cross, new T.BoxGeometry(1.5, .05, 9.4), edge, 0, -.06, 0), b = solid(cross, new T.BoxGeometry(.8, .07, 8.7), bad, 0, -.04, 0); a.rotation.y = b.rotation.y = s * .7; });
  aid.add(cross); aid.matrixAutoUpdate = false; aid.visible = false; scene.add(aid);

  /* ---- places: a low disc on the ground with a name above it, one name per region from high up, and the player's pins ---- */
  var pins = new T.Group(), disc = keep(new T.CylinderGeometry(.5, .6, .35, 20)), pinPaint = paint(0xff7a59), rim = keep(new T.CylinderGeometry(.75, .8, .16, 20)), spots = [], regions = {}, UP = new T.Vector3(0, 1, 0);
  scene.add(pins);
  function label(text) {
    var c = doc.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 80; x.font = '600 44px system-ui, sans-serif';
    var w = Math.min(500, x.measureText(text).width + 32); x.fillStyle = 'rgba(5,22,32,.85)'; x.fillRect((512 - w) / 2, 0, w, 80);
    x.fillStyle = '#fff1cf'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 42, 480);
    var map = keep(new T.CanvasTexture(c)); map.colorSpace = T.SRGBColorSpace;
    var s = new T.Sprite(keep(new T.SpriteMaterial({ map: map, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 }))); s.scale.set(.2, .031, 1); scene.add(s); return s;
  }
  function on(n, up) { return v3(n).multiplyScalar(R + Math.max(0, world.height(n)) + up); }
  (o.landmarks || []).forEach(function (a) {
    var g = new T.Group(); solid(g, rim, edge, 0, .06, 0); solid(g, disc, trim, 0, .16, 0); g.position.copy(on(a.n, 0)); g.quaternion.setFromUnitVectors(UP, v3(a.n)); scene.add(g);
    var tag = label(a.name); tag.position.copy(on(a.n, 1.5)); spots.push({ tag: tag, group: g, at: tag.position, name: a.name });
    (regions[a.group] = regions[a.group] || []).push(a.n);
  });
  Object.keys(regions).forEach(function (name) { var sum = new T.Vector3(); regions[name].forEach(function (n) { sum.add(v3(n)); }); sum.normalize(); var tag = label(name); tag.position.copy(on(sum.toArray(), 12)); regions[name] = tag; });

  /* ---- camera ---- */
  var at = new T.Vector3(), up = new T.Vector3(), aim = new T.Vector3(), right = new T.Vector3(), turn = new T.Matrix4(), look = new T.Quaternion(), held = null, glide = null, lastPlace = '', lastScene = '', down01 = null, lookDown = false, waited = 0, lastTime = 0, spot = new T.Vector3();
  /* Looks down as the horizon drops: level on the ground, most of the planet in view from orbit. One rule, no jumps. */
  /* On an approach the ship's own landing marks lie straight below. Once it has been slow for a moment the seat looks down
     at them, and it looks ahead again when the ship keeps moving. Look up and Look down add to this as always. */
  var DOWN = -1.46, TILT_S = 1.8;
  function approach(s, altitude) {
    var t = s.time || 0, dt = clamp(t - lastTime, 0, .1), v = s.state.vel, speed = v ? Math.hypot(v[0], v[1], v[2]) : 0, on = s.scene === 'descent' && altitude < 110; lastTime = t;
    waited = lookDown === (speed < 2) ? 0 : waited + dt;
    if (!on) { lookDown = false; waited = 0; } else if (down01 === null) lookDown = speed < 2; else if (waited > (lookDown ? 1.5 : .4)) { lookDown = !lookDown; waited = 0; }
    down01 = down01 === null || s.reducedMotion ? +lookDown : clamp(down01 + (lookDown ? dt : -dt) / TILT_S, 0, 1);
    return down01 * down01 * (3 - 2 * down01);
  }
  function resting(altitude) { return -1.25 * Math.acos(R / (R + Math.max(0, altitude))); }

  return {
    resize: function () {
      var w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setPixelRatio(Math.min(2, win.devicePixelRatio || 1)); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    },
    /* s: { state, pitch, scene, ship, markers, landing, reducedMotion, time (s) } */
    render: function (s) {
      if (dead) return;
      var docked = !!dock && !!s.ship && s.ship.state === 'docked' && s.scene !== 'surface';
      if (dock && dock.object) dock.object.visible = docked;
      if (docked) {
        dock.place(s.state.n, s.state.h, s.state.altitude);
        var dk = JSON.stringify([s.mission && s.mission.flags, s.dockFocus]); if (dk !== dockKey) { dockKey = dk; dock.setMission(s.mission, s.dockFocus); }
        dock.update({ time: s.time, reducedMotion: s.reducedMotion });
        s = Object.assign({}, s, { pitch: s.pitch + dock.pitchOffset(s.state.altitude) });
      }
      var aboard = s.scene !== 'surface', altitude = s.state.altitude, down = aboard && s.ship.state === 'landed', f = frameOf(s.state, altitude, down), tilt = approach(s, altitude), p = clamp((aboard ? resting(altitude) + (DOWN - resting(altitude)) * tilt : 0) + s.pitch, -1.5, 1.5);
      /* Aboard, the eye is at the pilot's seat: 1.62 m above the deck, 3.06 m ahead of its middle. */
      if (aboard) at.copy(v3(f.origin)).addScaledVector(v3(f.up), 1.62).addScaledVector(v3(f.forward), 3.06); else at.fromArray(core.eye(world, s.state));
      up.fromArray(aboard ? f.up : s.state.n); aim.fromArray(aboard ? f.forward : s.state.h); right.crossVectors(aim, up).normalize();
      aim.multiplyScalar(Math.cos(p)).addScaledVector(up, Math.sin(p)).normalize(); up.crossVectors(right, aim);
      look.setFromRotationMatrix(turn.makeBasis(right, up, aim.negate()));
      /* The ship settling on its legs is a short move of the camera. Stepping out or aboard is a cut: until there is a hatch
         that opens, a move between the two would pass through the hull. */
      var place = aboard ? (down ? 'parked' : 'flying') : 'outside', t = s.time || 0;
      /* Entering the bridge in flight levels the player's own look angle, so that is a glide too. */
      if (lastPlace && place !== 'outside' && lastPlace !== 'outside' && (place !== lastPlace || (s.scene === 'bridge' && lastScene !== 'bridge')) && held && !s.reducedMotion) glide = { from: held.at.clone(), look: held.look.clone(), t0: t };
      if (place === 'outside' || lastPlace === 'outside') glide = null;
      lastPlace = place; lastScene = s.scene;
      if (glide) { var k = clamp((t - glide.t0) / GLIDE_S, 0, 1); k = k * k * (3 - 2 * k); if (k >= 1) glide = null; else { at.lerpVectors(glide.from, at.clone(), k); look.copy(glide.look.clone().slerp(look, k)); } }
      held = held || { at: new T.Vector3(), look: new T.Quaternion() }; held.at.copy(at); held.look.copy(look);
      camera.position.copy(at); camera.quaternion.copy(look);

      var high = clamp((altitude - 40) / 260, 0, 1); high = high * high * (3 - 2 * high);
      if (!air) { sky.copy(day).lerp(space, high); fog.color.copy(sky); fog.density = .004 * Math.pow(1 - high, 2); stars.material.opacity = high; stars.position.copy(at); sun.intensity = 2.2; }
      park(s); var near = altitude > 60 ? 1 : .1;
      if (cabin) {
        var gimbal = aboard && !down && !docked ? resting(altitude) : 0, /* docked, the ship lies level beside the outpost */ lt = air && air.light();
        cabin.setState({ scene: s.scene, landed: s.ship.state === 'landed', mission: s.mission || null });
        cabin.update({ basis: aboard ? f : berth, eye: at, gimbal: gimbal, look: p - gimbal, tilt: down ? 0 : tilt, sun: lt ? cabinSun.fromArray(lt.direction) : sun.position, sky: air && scene.fog ? scene.fog.color : sky });
        near = cabin.near(near);
      }
      camera.near = near;
      /* On an upright phone the lower half is controls: while looking down, the picture moves up so the marks stay clear. */
      if (tilt && camera.aspect < 1) camera.setViewOffset(canvas.clientWidth || 1, canvas.clientHeight || 1, 0, .26 * tilt * (canvas.clientHeight || 1), canvas.clientWidth || 1, canvas.clientHeight || 1); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
      camera.updateProjectionMatrix();
      stream(at.toArray(), altitude);
      if (o.scenery) o.scenery.update({ eye: at.toArray(), altitude: altitude, time: s.time, reducedMotion: s.reducedMotion, camera: camera, viewportHeight: canvas.clientHeight || 1 });
      if (M) { var m = core.moonAt(s.state.time), z = v3(m.facing); moon.position.fromArray(m.position); moon.quaternion.setFromRotationMatrix(turn.makeBasis(right.crossVectors(axis, z).normalize(), axis, z)); }

      ship.visible = s.ship.state === 'landed' && !aboard;
      var L = s.landing; aid.visible = !!(L && s.scene === 'descent' && altitude < 120);
      if (aid.visible) { stand(aid, frameOf(s.state, 0, !!(L.details && L.details.tilt < .6))); var fits = L.ok || L.reason === 'height'; cross.visible = !fits; pads.forEach(function (q) { q.material = fits ? good : bad; }); }
      while (pins.children.length > s.markers.length) pins.remove(pins.children[pins.children.length - 1]);
      s.markers.forEach(function (q, i) { if (!pins.children[i]) pins.add(new T.Mesh(disc, pinPaint)); var c = pins.children[i]; c.position.copy(on(q.n, .16)); c.quaternion.setFromUnitVectors(UP, v3(q.n)); });
      /* Names hide behind ground, sea and the parked hull, and never overlap (look/labels.js). Without it: by distance only. */
      if (tags) try {
        var lw = canvas.clientWidth || 1, lh = canvas.clientHeight || 1, lu = lh / 2 / Math.tan(camera.fov * Math.PI / 360), lt = s.time || 0, ldt = clamp(lt - tagTime, 0, .25); tagTime = lt;
        tagAim.set(0, 0, -1).applyQuaternion(camera.quaternion); tagUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
        var parked = !aboard && s.ship && s.ship.state === 'landed' ? s.ship : null;
        tags.layout(spots.map(function (q, i) { return { id: i, text: q.name, anchor: q.at.toArray(), width: .2 * lu, height: .031 * lu }; }), { eye: at.toArray(), forward: tagAim.toArray(), up: tagUp.toArray(), fov: camera.fov, width: lw, height: lh, ship: parked, dt: ldt, reducedMotion: s.reducedMotion })
          .forEach(function (r) { var tag = spots[r.id].tag; tag.material.opacity = r.alpha; tag.visible = r.alpha > 0; tag.center.set(.5, .5 + r.dy / (.031 * lu)); });
        pins.children.forEach(function (c) { c.visible = !parked || !tags.shipBetween(at.toArray(), c.position.toArray(), parked); });
      } catch (e) { lookErrors.push('labels: ' + String(e && e.message || e)); tags = null; }
      if (!tags) spots.forEach(function (q) { var d = q.at.distanceTo(at), a = clamp((90 - d) / 30, 0, 1) * clamp((d - 2) / 2, 0, 1); q.tag.material.opacity = a; q.tag.visible = a > 0; });
      var far = clamp((altitude - 90) / 60, 0, 1); for (var name in regions) { regions[name].material.opacity = far; regions[name].visible = far > 0; }
      if (air) { try { air.update({ time: s.state.time, eye: at.toArray(), up: s.state.n, altitude: altitude, reducedMotion: s.reducedMotion }); if (shade) shade.update({ light: air.light(), visible: ship.visible }); }
        catch (e) { lookErrors.push('sky frame: ' + String(e && e.message || e)); throw e; } }
      if (ground) ground.update();
      if (water) water.update({ time: s.time || 0, eye: at.toArray(), altitude: altitude, sun: air && air.light() ? air.light().direction : sunDir, sunLight: air && air.light() ? seaKey.fromArray(air.light().key).multiplyScalar(1 / Math.PI) : undefined, ambient: air && air.light() ? seaFill.fromArray(air.light().fill).multiplyScalar(1 / Math.PI) : undefined, reducedMotion: !!s.reducedMotion, scene: s.scene });
      if (o.station) o.station.update(at.toArray(), canvas.clientHeight || 1, camera.fov);
      renderer.render(scene, camera);
    },
    info: function () { return { art: { mounted: mounted, errors: artErrors }, look: { cabin: cabin ? cabin.info() : null, sky: air ? air.info() : null, shadow: !!shade, sea: !!water, ground: ground ? ground.info() : null, errors: lookErrors.concat(groundErrors) }, terrain: streamer ? streamer.info() : null, buffers: buffers, geometries: renderer.info.memory.geometries, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, camera: at.toArray(), moving: !!glide,
      /* where the middle of the approach marks is on the screen, -1 to 1 */
      aid: aid.visible ? (function () { spot.setFromMatrixPosition(aid.matrix).project(camera); return { x: spot.x, y: spot.y, fits: !cross.visible, inView: spot.z < 1 && Math.abs(spot.x) < 1 && Math.abs(spot.y) < 1 }; })() : null,
      moon: M ? (function () { var q = moon.position.clone().project(camera); return { x: q.x, y: q.y, inView: q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1 }; })() : null }; },
    dispose: function () { if (o.sceneryGroup) scene.remove(o.sceneryGroup); if (o.station && o.station.object) scene.remove(o.station.object);
      if (dead) return; dead = true;
      if (streamer) streamer.clear(); if (water) water.dispose(); if (ground) ground.dispose();
      trash.forEach(function (x) { x.dispose(); }); trash = [];
      if (gear) gear.dispose(); cases.forEach(function (c) { c.dispose(); }); gear = null; cases = [];
      if (dock) dock.dispose(); if (cabin) cabin.dispose(); if (shade) shade.dispose(); if (air) air.dispose();
      renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss();
    }
  };
}
root.GenesisHost = root.GenesisHost || {};
root.GenesisHost.View = { create: create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
