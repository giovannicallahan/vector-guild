/* Genesis look: the Telescope outpost in orbit, its two lights and the service craft, for the story beat "dock".
   window.GenesisLook.dock.create(), or require() in Node. It draws what the expedition already knows (flags.crossed, flags.lamps,
   flags.pear) and decides nothing. Design, numbers and the lines that mount it: docs/genesis/look/dock.md.

     var dock = GenesisLook.dock.create({ THREE, core, world, art, errors, sun });   art: GenesisHost.Art
     scene.add(dock.object); dock.place(ship.n, ship.h, altitude); dock.setMission(mission, 'service'); dock.update({ time, reducedMotion })

   Everything is in the ship's deck frame, meters: +X right, +Y up, -Z nose, origin at deck centre, the pilot's eye at EYE.
   Two light patterns, both slow (see glow()): the beacon repeats one pulse, the craft sends three marks and an empty slot.
   Without THREE, or without the art files, the states, the words and the geometry checks still work. */
(function (root) {
'use strict';
var EYE = [0, 1.62, -3.06], FOV = 66, PITCH = -10 * Math.PI / 180, RAD = Math.PI / 180;
var VIEWPORTS = [{ width: 1280, height: 800 }, { width: 390, height: 844 }];
/* What the Kestrel's windscreen leaves open from the pilot's eye, degrees, measured on the accepted Cabin art. */
var GLASS = { side: 32, down: -11, up: 24 };
/* Direction from the eye (degrees right and up) and distance (m) of each part's anchor. The pier's anchor is the middle of its deck. */
var AIM = { pier: { side: 0, up: -8, far: 62 }, beacon: { side: -8, up: 5, far: 24 }, tender: { side: 8.5, up: 2.5, far: 22 } };
var PIER_MIDDLE = [6.68, 0, -5.16], PIER_TURNS = [0, -20, 20];
/* Extents and lamp anchors of the accepted files, in each part's own axes; the stand-ins keep to them. */
var BOX = { pier: [[-9.43, -3.06, -15.18], [22.79, 3.76, 4.86]], beacon: [[-1.63, -3.12, -.47], [1.63, .52, .47]], tender: [[-1.98, -.92, -.74], [1.98, 1.36, .75]] };
var LAMP = { beacon: [0, 0, .215], service: [-.65, 1.1, .11] }, PAINT = [.015, .035, .737];
var FILES = { pier: 'TelescopeFar', beacon: 'Beacon', tender: 'Tender' };
/* Seconds. Starts of two flashes are never closer than SLOT_S, so a lamp starts at most one flash in any second. */
var BEACON_S = 2.4, BEACON_ON = .9, SLOT_S = 1.2, SLOTS = 4, MARK_ON = .7, RAMP_S = .15, LOW = .12, SOFT = .45;

function mad(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
function sub(a, b) { return mad(a, b, -1); }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function len(a) { return Math.sqrt(dot(a, a)); }
function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function vec(a) { return Array.isArray(a) && a.length === 3 && a.every(Number.isFinite) && len(a) > 1e-9; }
function spun(p, a) { var c = Math.cos(a), s = Math.sin(a); return [c * p[0] + s * p[2], p[1], c * p[2] - s * p[0]]; }

/* ---- where things are, in the ship's frame ---- */
function toward(a) { var s = a.side * RAD, u = a.up * RAD; return mad(EYE, [Math.sin(s) * Math.cos(u), Math.sin(u), -Math.cos(s) * Math.cos(u)], a.far); }
/* Each part: at (its origin) and yaw. The lamp mast and the craft show the pilot their front; the pier turns toward the sun. */
function layout(turn) {
  function facing(a) { var p = toward(a); return { at: p, yaw: Math.atan2(EYE[0] - p[0], EYE[2] - p[2]) }; }
  var yaw = (turn || 0) * RAD, out = { pier: { at: sub(toward(AIM.pier), spun(PIER_MIDDLE, yaw)), yaw: yaw }, beacon: facing(AIM.beacon), tender: facing(AIM.tender) };
  out.lamps = { beacon: point(out.beacon, LAMP.beacon), service: point(out.tender, LAMP.service) }; out.paint = point(out.tender, PAINT);
  return out;
}
function point(part, p) { return mad(part.at, spun(p, part.yaw), 1); }
function corners(part, box) { var out = []; for (var i = 0; i < 8; i++) out.push(point(part, [box[i & 1][0], box[i >> 1 & 1][1], box[i >> 2][2]])); return out; }
/* A point as the pilot sees it: angles in degrees, and screen place from -1 to 1 for one viewport. */
function seen(p, pitch, view) {
  var d = sub(p, EYE), c = Math.cos(pitch), s = Math.sin(pitch), deep = -d[2] * c + d[1] * s, high = d[1] * c + d[2] * s, t = Math.tan((view.fov || FOV) * RAD / 2);
  return { x: d[0] / (deep * t * view.width / view.height), y: high / (deep * t), deep: deep, side: Math.atan2(d[0], -d[2]) / RAD, up: Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD };
}
function inside(q) { return q.deep > 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1; }
function glazed(q) { return Math.abs(q.side) < GLASS.side && q.up > GLASS.down && q.up < GLASS.up; }
/* host/view.js looks this far down when nobody touches the view. At 360 m that is 69 degrees: the floor of the cabin. */
function resting(radius, altitude) { return -1.25 * Math.acos(radius / (radius + Math.max(0, altitude || 0))); }

/* ---- light: 0 to 1 at a time in seconds. Pure, so the flash rate can be checked. ---- */
function pulse(t, on) { var k = t < RAMP_S ? t / RAMP_S : t < on ? 1 : t < on + RAMP_S ? 1 - (t - on) / RAMP_S : 0; return LOW + (1 - LOW) * k * k * (3 - 2 * k); }
function glow(lamp, state, time, reduced) {
  if (state !== 'clear') return SOFT;
  if (reduced) return 1;
  var t = Number.isFinite(time) ? time : 0, whole = lamp === 'beacon' ? BEACON_S : SLOT_S * SLOTS; t = (t % whole + whole) % whole;
  if (lamp === 'beacon') return pulse(t, BEACON_ON);
  return Math.floor(t / SLOT_S) === SLOTS - 1 ? LOW : pulse(t % SLOT_S, MARK_ON);
}

/* ---- the state, from the expedition's own flags ---- */
function read(mission, wanted) {
  var f = mission && typeof mission === 'object' && mission.flags && typeof mission.flags === 'object' ? mission.flags : {}, crossed = f.crossed === true;
  var lamps = crossed && Array.isArray(f.lamps) ? f.lamps.filter(function (x, i, a) { return (x === 'beacon' || x === 'service') && a.indexOf(x) === i; }) : [];
  var service = lamps.indexOf('service') >= 0, pear = service && f.pear === true;
  var focus = lamps.indexOf(wanted) >= 0 || (wanted === 'paint' && pear) ? wanted : pear ? 'paint' : lamps.length ? lamps[lamps.length - 1] : null;
  return { stage: !crossed ? 'away' : pear ? 'inspected' : lamps.length === 2 ? 'both' : lamps.length ? 'one' : 'arrived',
    beacon: lamps.indexOf('beacon') >= 0 ? 'clear' : 'soft', service: service ? 'clear' : 'soft', tender: pear ? 'inspected' : service ? 'revealed' : 'hidden', focus: focus };
}
var ONE = {
  beacon: ['The left light is still a soft glow.', 'The left light is sharp: an automatic dock beacon on a mast.', 'It repeats one short pulse at equal times.', 'It is held steady here and marked with one ring.'],
  service: ['The right light is still a soft glow.', 'The right light is sharp: a small craft calling, with no answer.', 'It sends three marks, then leaves an empty slot.', 'It is held steady here and marked with three bars and an open slot.']
};
function words(s, reduced) {
  var out = ['The Telescope outpost is ahead, a little below you.'];
  if (s.beacon === 'soft' && s.service === 'soft') out.push('Above it are two lights, one on the left and one on the right. Both are soft glows.');
  else ['beacon', 'service'].forEach(function (k) { var t = ONE[k]; if (s[k] === 'soft') out.push(t[0]); else out.push(t[1], reduced ? t[3] : t[2]); });
  if (s.tender === 'revealed') out.push('There is a painted mark on the craft, too small to read from here.');
  if (s.tender === 'inspected') out.push('There is a painted pear on its hull.');
  if (s.focus) out.push(s.focus === 'paint' ? 'You are looking at the painted mark.' : 'You are focused on the ' + (s.focus === 'beacon' ? 'left' : 'right') + ' light.');
  return out.join(' ');
}

function create(o) {
  o = o || {};
  var T = o.THREE, core = o.core || root.GenesisCore, world = o.world, Art = o.art || (root.GenesisHost && root.GenesisHost.Art), errors = o.errors || [];
  var R = (world && world.radius) || 480, sun = unit(vec(o.sun) ? o.sun : [-4, 6, 5]), trash = [], mounts = [], dead = false;
  var state = read(null), at = layout(0), turn = 0, frame = null, reduced = false, light = { beacon: SOFT, service: SOFT }, placedAt = null, mounted = {}, lit = null, key = '';
  var object = null, node = {}, lampArt = [], halo = {}, marks = {};
  function keep(x) { trash.push(x); return x; }
  function fail(what, e) { errors.push('dock ' + what + ': ' + (e && e.message || e)); }

  /* ---- shapes ---- */
  function solid(parent, shape, color, x, y, z) { var m = new T.Mesh(keep(shape), keep(new T.MeshLambertMaterial({ color: color }))); m.position.set(x, y, z); parent.add(m); return m; }
  var standIn = {
    pier: function (g) { solid(g, new T.BoxGeometry(30, .6, 14), 0x33506a, 6.68, -.4, -5.16); solid(g, new T.BoxGeometry(28, .3, .3), 0xe9e2d2, 6.68, .9, 1.6); solid(g, new T.CylinderGeometry(.5, .5, 2.6, 12), 0xffbf5e, 13.2, 1.2, .8); },
    beacon: function (g) { solid(g, new T.CylinderGeometry(.12, .18, 2.8, 10), 0xe9e2d2, 0, -1.7, 0); solid(g, new T.BoxGeometry(3.2, .3, .7), 0x33506a, 0, -2.9, 0); solid(g, new T.CylinderGeometry(.2, .2, .32, 12), 0x33d9e6, 0, 0, 0); },
    tender: function (g) {
      solid(g, new T.BoxGeometry(3.8, 1.5, 1.3), 0x1c5a55, 0, -.1, 0); solid(g, new T.BoxGeometry(1.2, 1.1, .06), 0xf3e8d0, 0, .03, .67); solid(g, new T.CylinderGeometry(.05, .05, .5, 8), 0x33506a, -.65, .85, 0);
      /* the painted pear: two rounds and a leaf */
      solid(g, new T.CircleGeometry(.28, 20), 0xe0b13a, 0, -.08, .715); solid(g, new T.CircleGeometry(.17, 16), 0xe0b13a, 0, .2, .715); solid(g, new T.CircleGeometry(.09, 3), 0x1c6a50, .12, .42, .715);
    }
  };
  function part(name) {
    var g = node[name] = new T.Group(), b = null; g.name = 'dock_' + name; object.add(g);
    if (!Art || typeof Art.build !== 'function') fail(FILES[name], 'no art loader, plain shape used'); else b = Art.build(T, FILES[name], errors);
    if (b) { g.add(b.object); mounts.push(b); mounted[name] = 'art'; } else { standIn[name](g); mounted[name] = 'plain'; }
    g.position.fromArray(at[name].at); g.rotation.y = at[name].yaw;
    /* The craft's glowing parts share one mesh with its engine, so only the halo blinks there; the mast's lamp blinks itself. */
    if (b && name !== 'pier') b.object.traverse(function (m) { if (m.isMesh && /_Glow/.test(m.name) && m.material.emissiveIntensity !== undefined) { m.material.emissiveIntensity = .2; if (name === 'beacon') lampArt.push(m.material); } });
  }
  /* A round light that fades to nothing at its edge: a fan with vertex colors, added to what is behind it. */
  function disc(color) {
    var n = 28, p = [0, 0, 0], c = [], idx = [], q = new T.Color(color); c.push(q.r, q.g, q.b);
    [[.3, .5], [1, 0]].forEach(function (ring) { for (var i = 0; i < n; i++) { var a = 2 * Math.PI * i / n; p.push(ring[0] * Math.cos(a), ring[0] * Math.sin(a), 0); c.push(q.r * ring[1], q.g * ring[1], q.b * ring[1]); } });
    for (var i = 0; i < n; i++) { var j = (i + 1) % n; idx.push(0, 1 + i, 1 + j, 1 + i, 1 + n + i, 1 + n + j, 1 + i, 1 + n + j, 1 + j); }
    var g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(c), 3)); g.setIndex(idx);
    return new T.Mesh(g, keep(new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: SOFT, blending: T.AdditiveBlending, depthWrite: false, fog: false })));
  }
  function flat(parent, shape, material, x, y) { var m = new T.Mesh(keep(shape), material); m.position.set(x, y, 0); parent.add(m); return m; }
  function frameOf4(parent, w, h, thick, material) { flat(parent, new T.PlaneGeometry(w, thick), material, 0, h / 2); flat(parent, new T.PlaneGeometry(w, thick), material, 0, -h / 2); flat(parent, new T.PlaneGeometry(thick, h), material, -w / 2, 0); flat(parent, new T.PlaneGeometry(thick, h), material, w / 2, 0); }
  /* Faces the eye, a little in front of what it marks. */
  function sign(name, p, ahead) { var g = new T.Group(), d = unit(sub(EYE, p)); g.name = 'dock_' + name; g.position.fromArray(mad(p, d, ahead)); g.rotation.order = 'YXZ'; g.rotation.y = Math.atan2(d[0], d[2]); g.rotation.x = -Math.asin(d[1]); object.add(g); return g; }
  function build() {
    object = new T.Group(); object.name = 'dock'; object.matrixAutoUpdate = false; object.visible = false;
    ['pier', 'beacon', 'tender'].forEach(part);
    var line = keep(new T.MeshBasicMaterial({ color: 0xfff1cf, fog: false })), hot = keep(new T.MeshBasicMaterial({ color: 0xffbf5e, fog: false }));
    [['beacon', 0x7fe9ff], ['service', 0xffb347]].forEach(function (x) {
      var g = sign('halo_' + x[0], at.lamps[x[0]], .45); halo[x[0]] = disc(x[1]); g.add(halo[x[0]]);
      var m = marks[x[0]] = sign('mark_' + x[0], at.lamps[x[0]], .5);
      if (x[0] === 'beacon') flat(m, new T.RingGeometry(.62, .7, 32), line, 0, 0);
      else { [-.72, -.36, 0].forEach(function (u) { flat(m, new T.PlaneGeometry(.17, .5), line, u + .18, .85); }); var slot = new T.Group(); slot.position.set(.6, .85, 0); m.add(slot); frameOf4(slot, .22, .5, .045, line); }
      /* The one in focus also stands between two brackets. */
      var b = marks['focus_' + x[0]] = sign('focus_' + x[0], at.lamps[x[0]], .5);
      [-1, 1].forEach(function (s) { flat(b, new T.PlaneGeometry(.07, 1), hot, s, 0); [-1, 1].forEach(function (v) { flat(b, new T.PlaneGeometry(.26, .07), hot, s * .9, v * .5); }); });
    });
    marks.focus_paint = sign('focus_paint', at.paint, .3); frameOf4(marks.focus_paint, 1.25, 1.25, .05, hot);
  }
  try { if (T && T.Group) build(); else fail('view', 'no THREE, words only'); }
  catch (e) { fail('view', e); if (object) object.visible = false; clear(); object = null; }
  function clear() {
    mounts.concat(trash).forEach(function (x) { try { if (x && x.dispose) x.dispose(); } catch (e) { fail('dispose', e); } }); mounts = []; trash = []; lampArt = []; halo = {}; marks = {}; node = {};
    if (object && object.parent && object.parent.remove) object.parent.remove(object);
  }
  function show() {
    if (!object) return;
    /* Until the player has focused on the right light there is only a light there: the craft is what focusing finds. */
    if (node.tender) node.tender.visible = state.tender !== 'hidden';
    Object.keys(marks).forEach(function (k) { marks[k].visible = /^focus_/.test(k) ? state.focus === k.slice(6) : state[k] === 'clear'; });
    ['beacon', 'service'].forEach(function (k) { if (!halo[k]) return; halo[k].material.opacity = light[k]; halo[k].scale.setScalar(state[k] === 'clear' ? .75 : 1.5); });
    lampArt.forEach(function (m) { m.emissiveIntensity = .2 + 1.6 * light.beacon; });
  }
  show();

  /* n, heading: the docked ship's own (unit vectors). altitude: meters above the ground below it, as in session.state(). */
  function place(n, heading, altitude, sunNow) {
    if (dead) return false;
    if (!vec(n) || !vec(heading) || !Number.isFinite(altitude)) { fail('place', 'bad ship position'); return false; }
    if (vec(sunNow)) sun = unit(sunNow);
    var next = n.concat(heading, altitude, sun).join(); if (next === key) return true;
    var f; try { f = core.shipFrame(world, n, heading, altitude, false); } catch (e) { fail('place', e); return false; }
    key = next; frame = f; placedAt = { n: n.slice(), h: heading.slice(), altitude: altitude };
    /* The scene's sun is fixed to the planet, so where it stands in the ship's frame depends on the orbit. The pier turns its
       long open side toward it, by 20 degrees at most, so the same side is lit as on the ship. */
    var s = [dot(sun, f.right), dot(sun, f.up), -dot(sun, f.forward)], best = -2;
    PIER_TURNS.forEach(function (a) { var k = dot(spun([0, 0, 1], a * RAD), s); if (k > best + 1e-9) { best = k; turn = a; } });
    lit = { front: best, deck: s[1], side: s[0] < 0 ? 'left' : 'right' }; at = layout(turn);
    if (object) {
      node.pier.position.fromArray(at.pier.at); node.pier.rotation.y = at.pier.yaw;
      object.matrix.set(f.right[0], f.up[0], -f.forward[0], f.origin[0], f.right[1], f.up[1], -f.forward[1], f.origin[1], f.right[2], f.up[2], -f.forward[2], f.origin[2], 0, 0, 0, 1);
      object.matrixWorldNeedsUpdate = true; object.visible = true;
    }
    return true;
  }
  function pitchOffset(altitude) { return PITCH - resting(R, altitude === undefined ? (placedAt ? placedAt.altitude : 360) : altitude); }
  /* The world position of a point given in the ship's frame. */
  function worldAt(p) { return frame ? mad(mad(mad(frame.origin, frame.right, p[0]), frame.up, p[1]), frame.forward, -p[2]) : null; }
  function clearance() {
    var out = { ship: Infinity, ground: null }, lowest = Infinity;
    ['pier', 'beacon', 'tender'].forEach(function (k) { corners(at[k], BOX[k]).forEach(function (p) { out.ship = Math.min(out.ship, -6.71 - p[2]); if (frame) lowest = Math.min(lowest, len(worldAt(p))); }); });
    if (frame) out.ground = lowest - R; return out;
  }
  /* { pitch (rad, default the dock pitch), viewports } -> for each viewport, where both lamps, the paint and the whole craft fall. */
  function visibleFromPilot(q) {
    q = q || {}; var pitch = Number.isFinite(q.pitch) ? q.pitch : PITCH, a = sub(at.lamps.beacon, EYE), b = sub(at.lamps.service, EYE), glass = true;
    var views = (q.viewports || VIEWPORTS).map(function (v) {
      var points = { beacon: seen(at.lamps.beacon, pitch, v), service: seen(at.lamps.service, pitch, v), paint: seen(at.paint, pitch, v) }, hull = corners(at.tender, BOX.tender).map(function (p) { return seen(p, pitch, v); });
      var all = hull.concat(points.beacon, points.service, points.paint), most = 0; all.forEach(function (p) { most = Math.max(most, p.deep > 1 ? Math.max(Math.abs(p.x), Math.abs(p.y)) : Infinity); }); glass = glass && all.every(glazed);
      return { width: v.width, height: v.height, ok: all.every(inside), beacon: inside(points.beacon), service: inside(points.service), tender: hull.every(inside), points: points, margin: 1 - most };
    });
    return { ok: glass && views.every(function (v) { return v.ok; }), throughGlass: glass, pitch: pitch, views: views, separation: Math.acos(Math.min(1, dot(unit(a), unit(b)))) / RAD, clearance: clearance() };
  }
  return {
    object: object, place: place, visibleFromPilot: visibleFromPilot, worldAt: worldAt, pitchOffset: pitchOffset,
    /* focus: the lamp just asked for ('beacon', 'service'), when the host knows it; otherwise the last one in flags.lamps. */
    setMission: function (mission, focus) { if (dead) return state; state = read(mission, focus); ['beacon', 'service'].forEach(function (k) { light[k] = glow(k, state[k], 0, true); }); show(); return Object.assign({}, state); },
    /* f: { time (s, a clock that keeps running in the dock), reducedMotion } */
    update: function (f) { if (dead) return; f = f || {}; reduced = !!f.reducedMotion; ['beacon', 'service'].forEach(function (k) { light[k] = glow(k, state[k], f.time, reduced); }); show(); },
    describe: function () { return words(state, reduced); },
    /* A close look for a camera that can zoom: turn (rad, + right), pitch from level (rad) and vertical field of view (degrees). */
    aim: function (what) { var p = what === 'paint' ? at.paint : at.lamps[what]; if (!p) return null; var d = sub(p, EYE); return { yaw: Math.atan2(d[0], -d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])), fov: what === 'paint' ? 6 : 16 }; },
    info: function () {
      var meshes = 0, triangles = 0;
      (function walk(x, on) { if (!x || !(on = on && x.visible !== false)) return; if (x.isMesh) { meshes++; triangles += (x.geometry.index ? x.geometry.index.count : x.geometry.attributes.position.count) / 3; } (x.children || []).forEach(function (c) { walk(c, on); }); })(object, !dead);
      return { state: Object.assign({}, state), light: Object.assign({}, light), reducedMotion: reduced, parts: Object.assign({}, mounted), placed: placedAt, turn: turn, sun: lit, lamps: at.lamps, meshes: meshes, triangles: triangles, disposed: dead, errors: errors.slice() };
    },
    dispose: function () { if (dead) return; dead = true; if (object) object.visible = false; clear(); }
  };
}
var api = { create: create, read: read, glow: glow, layout: layout, PITCH: PITCH, EYE: EYE, FILES: FILES, PIER_TURNS: PIER_TURNS, BOX: BOX, LAMP: LAMP, PAINT: PAINT, TIMING: { beacon: BEACON_S, slot: SLOT_S, slots: SLOTS } };
root.GenesisLook = root.GenesisLook || {};
root.GenesisLook.dock = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
