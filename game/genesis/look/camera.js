/* Genesis look: the player's eye. window.GenesisLook.camera, or require() in Node. No DOM, no Three.
   The target pose is the one host/view.js builds today, formula for formula, so a camera at rest is unchanged. On top of
   it sits one correction (eye offset, turn of the ship frame, pitch) that takes up a step in the target and lets it go as
   a critically damped spring. Nothing here is saved: after reset() the first pose is the resting pose.

     var cam = GenesisLook.camera.create({ core, world });
     cam.pose({ state, scene, ship, pitch, dt, reducedMotion, landing })
       -> { eye, forward, up, fov, tilt, cut }      cut: null, or why this frame was allowed to jump

   Cuts: 'first' (new or reset), 'door' (surface <-> aboard), 'teleport' (restore, recover: the traveller's point moved
   further than flight can), 'reduced-motion' (a scene or landing change with reduced motion). Frame: +Y of the ship or
   the ground normal is "n", the heading "f", right r = f x n. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GenesisLook = root.GenesisLook || {};
  root.GenesisLook.camera = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var FOV = 66, SEAT_UP = 1.62, SEAT_AHEAD = 3.06, DOWN = -1.46, TILT_S = 1.8, TILT_BELOW = 110;
  var LIMITS = Object.freeze({
    spring: 6,          /* 1/s: a step of x is 98 % gone after 1 s */
    turnPerFrame: .06,  /* rad: the most the turn and pitch corrections change in one frame */
    eyePerFrame: .25,   /* m: the most the eye correction changes in one frame */
    maxDt: .1,          /* s */
    floor: .3,          /* m: the eye never comes closer to ground or sea than this */
    lean: .06,          /* m: the most the eye drops while walking a slope */
    teleport: 5, teleportSpeed: 250, teleportFoot: 1, footSpeed: 30
  });
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mad(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function len(a) { return Math.hypot(a[0], a[1], a[2]); }
  function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function smooth(x) { return x * x * (3 - 2 * x); }

  /* Rotation vector <-> 3x3 (array of rows). The corrections are small (a ship settling, at most about 10 degrees). */
  function rotation(w) {
    var a = len(w), k = unit(w), c = Math.cos(a), s = Math.sin(a), v = 1 - c, x = k[0], y = k[1], z = k[2];
    return [[c + x * x * v, x * y * v - z * s, x * z * v + y * s], [y * x * v + z * s, c + y * y * v, y * z * v - x * s], [z * x * v - y * s, z * y * v + x * s, c + z * z * v]];
  }
  function vectorOf(m) {
    var c = clamp((m[0][0] + m[1][1] + m[2][2] - 1) / 2, -1, 1), a = Math.acos(c), v = [m[2][1] - m[1][2], m[0][2] - m[2][0], m[1][0] - m[0][1]], s = len(v);
    return s < 1e-12 ? [0, 0, 0] : [v[0] * a / s, v[1] * a / s, v[2] * a / s];
  }
  /* A frame is its three columns [r, n, f]. local() writes a world vector in it; world() reads it back. */
  function local(F, v) { return [dot(F[0], v), dot(F[1], v), dot(F[2], v)]; }
  function world_(F, v) { return [F[0][0] * v[0] + F[1][0] * v[1] + F[2][0] * v[2], F[0][1] * v[0] + F[1][1] * v[1] + F[2][1] * v[2], F[0][2] * v[0] + F[1][2] * v[1] + F[2][2] * v[2]]; }
  function turned(F, w) {
    if (len(w) < 1e-12) return F;
    var R = rotation(w);
    return [0, 1, 2].map(function (j) { return world_(F, [R[0][j], R[1][j], R[2][j]]); });
  }

  /* One critically damped channel: value x and speed v. The exact solution over dt, with the change capped. */
  function channel(n) { var x = [], v = []; for (var i = 0; i < n; i++) x[i] = v[i] = 0; return { x: x, v: v }; }
  function still(c) { c.x.fill(0); c.v.fill(0); }
  function decay(c, dt, cap) {
    if (!(dt > 0)) return;
    var w = LIMITS.spring, e = Math.exp(-w * dt), next = [], speed = [], moved = 0, big = 0, i;
    for (i = 0; i < c.x.length; i++) {
      var t = (c.v[i] + w * c.x[i]) * dt;
      next[i] = (c.x[i] + t) * e; speed[i] = (c.v[i] - w * t) * e; moved += (next[i] - c.x[i]) * (next[i] - c.x[i]);
    }
    var k = Math.min(1, cap / (Math.sqrt(moved) || 1));
    for (i = 0; i < c.x.length; i++) { c.x[i] += (next[i] - c.x[i]) * k; c.v[i] = speed[i] * k; big = Math.max(big, Math.abs(c.x[i]), Math.abs(c.v[i]) * .1); }
    if (big < 1e-5) still(c);
  }

  function create(o) {
    var core = o.core, world = o.world, R = world.radius;
    var eyeFix = channel(3), turnFix = channel(3), pitchFix = channel(1), lean = channel(1);
    var last = null, down01 = null, lookDown = false, waited = 0;

    function resting(altitude) { return -1.25 * Math.acos(R / (R + Math.max(0, altitude))); }

    /* host/view.js approach(): after 1.5 s slow on a descent the seat looks down at the landing marks. */
    function approach(state, scene, dt, reduced) {
      var v = state.vel, speed = v ? Math.hypot(v[0], v[1], v[2]) : 0, on = scene === 'descent' && state.altitude < TILT_BELOW;
      waited = lookDown === (speed < 2) ? 0 : waited + dt;
      if (!on) { lookDown = false; waited = 0; } else if (down01 === null) lookDown = speed < 2; else if (waited > (lookDown ? 1.5 : .4)) { lookDown = !lookDown; waited = 0; }
      down01 = down01 === null || reduced ? +lookDown : clamp(down01 + (lookDown ? dt : -dt) / TILT_S, 0, 1);
      return smooth(down01);
    }

    /* The pose view.js builds: eye, frame [right, up, forward] and pitch. Pure. */
    function target(state, m) {
      var altitude = state.altitude, eye, n, h;
      if (m.aboard) {
        var f = core.shipFrame(world, state.n, state.h, altitude, m.landed);
        n = f.up; h = f.forward; eye = mad(mad(f.origin, n, SEAT_UP), h, SEAT_AHEAD);
      } else { n = state.n; h = state.h; eye = core.eye(world, state); }
      var pitch = clamp((m.aboard ? resting(altitude) + (DOWN - resting(altitude)) * m.tilt : 0) + m.pitch, -1.5, 1.5);
      return { eye: eye, F: [unit(cross(h, n)), n.slice(), h.slice()], pitch: pitch };
    }

    /* The traveller's own point, for spotting a teleport. */
    function feet(state) { return core.feet(world, state); }

    /* A step from mode a to mode b at the same instant: take it into the correction so the output does not move. */
    function absorb(state, a, b) {
      var A = target(state, a), B = target(state, b);
      var from = turned(A.F, turnFix.x), rel = [local(B.F, from[0]), local(B.F, from[1]), local(B.F, from[2])];
      var w = vectorOf([[rel[0][0], rel[1][0], rel[2][0]], [rel[0][1], rel[1][1], rel[2][1]], [rel[0][2], rel[1][2], rel[2][2]]]);
      var e = local(B.F, mad(mad(A.eye, world_(A.F, eyeFix.x), 1), B.eye, -1));
      for (var i = 0; i < 3; i++) { turnFix.x[i] = w[i]; eyeFix.x[i] = e[i]; }
      pitchFix.x[0] += A.pitch - B.pitch;
    }

    function rest() { still(eyeFix); still(turnFix); still(pitchFix); still(lean); }

    /* While walking, the head drops a little on a slope. Zero when standing, so the resting pose is untouched. */
    function slopeLean(state) {
      var v = state.vel, speed = v ? Math.hypot(v[0], v[1], v[2]) : 0;
      if (state.mode !== 'walk' || speed < .05 || state.altitude > 0) return 0;
      var d = .6 / R, t = unit(v), ahead = unit(mad(state.n, t, d)), back = unit(mad(state.n, t, -d));
      return -Math.min(LIMITS.lean, .12 * Math.abs(world.surface(ahead) - world.surface(back)) / 1.2) * Math.min(1, speed / 4.7);
    }

    function pose(input) {
      var state = input.state, scene = input.scene, reduced = !!input.reducedMotion;
      var raw = input.dt > 0 ? input.dt : 0, dt = Math.min(LIMITS.maxDt, raw);
      var aboard = scene !== 'surface', landed = aboard && !!input.ship && input.ship.state === 'landed';
      var here = feet(state), cut = null;
      if (!last) cut = 'first';
      else if (last.aboard !== aboard) cut = 'door';
      else {
        var jump = len(mad(here, last.feet, -1)), most = aboard ? LIMITS.teleport + LIMITS.teleportSpeed * raw : LIMITS.teleportFoot + LIMITS.footSpeed * raw;
        if (jump > most) cut = 'teleport';
      }
      if (cut) { rest(); down01 = null; lookDown = false; waited = 0; }
      var tilt = approach(state, scene, dt, reduced);
      var mode = { aboard: aboard, landed: landed, pitch: input.pitch || 0, tilt: aboard ? tilt : 0 };
      if (!cut && (last.scene !== scene || last.landed !== landed)) {
        if (reduced) { cut = 'reduced-motion'; rest(); }
        /* The approach tilt is already a gradual move of its own, so both sides of the step use the present one. */
        else absorb(state, { aboard: aboard, landed: last.landed, pitch: last.pitch, tilt: mode.tilt }, mode);
      }
      if (reduced) rest();
      else if (!cut) {
        decay(eyeFix, dt, LIMITS.eyePerFrame); decay(turnFix, dt, LIMITS.turnPerFrame); decay(pitchFix, dt, LIMITS.turnPerFrame);
        var want = aboard ? 0 : slopeLean(state), off = channel(1); off.x[0] = lean.x[0] - want; off.v[0] = lean.v[0];
        decay(off, dt, .02); lean.x[0] = want + off.x[0]; lean.v[0] = off.v[0];
      }
      last = { aboard: aboard, landed: landed, scene: scene, pitch: mode.pitch, feet: here };

      var T = target(state, mode), F = turned(T.F, turnFix.x);
      var p = clamp(T.pitch + pitchFix.x[0], -1.5, 1.5), c = Math.cos(p), s = Math.sin(p);
      var eye = mad(T.eye, world_(T.F, eyeFix.x), 1);
      if (lean.x[0]) eye = mad(eye, state.n, lean.x[0]);
      var forward = unit([F[2][0] * c + F[1][0] * s, F[2][1] * c + F[1][1] * s, F[2][2] * c + F[1][2] * s]);
      var right = unit(cross(F[2], F[1]));
      var r = len(eye), floor = R + world.surface(unit(eye)) + LIMITS.floor;
      if (r < floor) eye = [eye[0] * floor / r, eye[1] * floor / r, eye[2] * floor / r];
      return { eye: eye, forward: forward, up: cross(right, forward), fov: FOV, tilt: mode.tilt, cut: cut };
    }

    return {
      pose: pose,
      reset: function () { last = null; rest(); down01 = null; lookDown = false; waited = 0; },
      /* How much correction is left: metres, radians. 0 at rest. */
      pending: function () { return { eye: len(eyeFix.x), turn: len(turnFix.x), pitch: Math.abs(pitchFix.x[0]), lean: Math.abs(lean.x[0]) }; }
    };
  }
  return { create: create, LIMITS: LIMITS };
});
