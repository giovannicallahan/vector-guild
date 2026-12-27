/* Genesis host: one action map for keyboard, pointer drag, dual-zone touch, gamepad and on-screen step buttons.
   Loads as a classic script (window.GenesisHost.Input) and in Node (module.exports). It reads no globals: the page
   passes its event targets in, so qa/genesis-host.test.js can drive it with plain objects.

   frame(dt) returns { input, pitch, actions, reducedMotion }.
     input    exactly what GenesisCore.step(world, state, input, dt) reads: { forward, strafe, turn, lift, run, hover, yaw }.
              Axes are -1..1 and held; yaw is a one-shot angle in radians collected since the last frame.
              forward + ahead, strafe + right, turn and yaw + to the player's right, lift + up. hover is always true: letting
              go of every control holds the ship still. lift on foot means take off to the core, so session.js clears it there.
     pitch    one-shot look angle, + up. The core has no pitch; the view owns it.
     actions  names pressed since the last frame, once per press: interact sample notebook mode recover pin pause hold around */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.GenesisHost = root.GenesisHost || {}; root.GenesisHost.Input = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
'use strict';
var AXES = {
  moveForward: ['forward', 1], moveBack: ['forward', -1], turnLeft: ['turn', -1], turnRight: ['turn', 1],
  strafeLeft: ['strafe', -1], strafeRight: ['strafe', 1], rise: ['lift', 1], fall: ['lift', -1],
  lookUp: ['look', 1], lookDown: ['look', -1]
};
var EDGES = ['interact', 'sample', 'notebook', 'mode', 'recover', 'pin', 'pause', 'hold', 'around'];
var ACTIONS = Object.keys(AXES).concat(['run'], EDGES);
/* KeyboardEvent.code, so the layout of the keys stays the same on every keyboard language. */
var DEFAULTS = {
  moveForward: ['KeyW', 'ArrowUp'], moveBack: ['KeyS', 'ArrowDown'],
  turnLeft: ['KeyA', 'ArrowLeft'], turnRight: ['KeyD', 'ArrowRight'],
  strafeLeft: ['Comma'], strafeRight: ['Period'], rise: ['KeyR'], fall: ['KeyF'],
  lookUp: ['PageUp'], lookDown: ['PageDown'], run: ['ShiftLeft', 'ShiftRight'],
  interact: ['KeyE'], sample: ['KeyT'], notebook: ['KeyL'], mode: ['KeyM'], recover: ['KeyH'],
  pin: ['KeyP'], pause: ['Escape'], hold: ['KeyX'], around: ['KeyG']
};
/* Standard gamepad mapping: button index -> action. The sticks are read as axes 0-3. */
var PAD = { 0: 'interact', 1: 'pause', 2: 'sample', 3: 'notebook', 4: 'fall', 5: 'rise', 8: 'recover', 9: 'pause', 10: 'run', 11: 'mode', 12: 'pin', 13: 'hold', 14: 'around' };
var DEAD = 0.16, STICK_PX = 64, TOUCH_SPLIT = 0.45, LOOK_RATE = 1.2;
var STEP_TURN = Math.PI / 12; /* 15 degrees, the step-mode turn in the CX-03 design */

function clamp(x) { return x < -1 ? -1 : x > 1 ? 1 : x; }
function copyBindings(b) { var out = {}; ACTIONS.forEach(function (a) { out[a] = (b[a] || []).slice(); }); return out; }
/* A stored table is kept only where it is well formed. Pause can never be left without a key. */
function cleanBindings(raw) {
  var out = copyBindings(DEFAULTS), used = {};
  if (raw && typeof raw === 'object') ACTIONS.forEach(function (a) {
    if (Array.isArray(raw[a])) out[a] = raw[a].filter(function (c) { return typeof c === 'string' && /^[A-Za-z0-9]{1,24}$/.test(c); }).slice(0, 4);
  });
  if (!out.pause.length) out.pause = DEFAULTS.pause.slice();
  /* One key, one action. Pause is settled first so that no other action can take its key. */
  ['pause'].concat(ACTIONS.filter(function (a) { return a !== 'pause'; })).forEach(function (a) {
    out[a] = out[a].filter(function (c) { if (used[c]) return false; used[c] = a; return true; });
  });
  return out;
}
function typing(t) {
  return !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '') || t.isContentEditable === true);
}

function create(options) {
  var o = options || {}, win = o.window || null, doc = o.document || null, surface = o.surface || null;
  var bindings = cleanBindings(o.bindings), sensitivity = o.sensitivity > 0 ? o.sensitivity : 0.005;
  var mirrored = !!o.mirrored, enabled = true, dead = false, off = [];
  var held = {}, queue = [], yaw = 0, pitch = 0, pulses = [], stick = null, look = null, padDown = {}, motionOverride = null;
  var mq = null;
  try { mq = win && win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null; } catch (e) { mq = null; }

  function on(target, name, fn, opts) {
    if (!target || !target.addEventListener) return;
    target.addEventListener(name, fn, opts); off.push(function () { target.removeEventListener(name, fn, opts); });
  }
  function actionOf(code) { for (var a in bindings) if (bindings[a].indexOf(code) >= 0) return a; return null; }
  function press(action) {
    if (EDGES.indexOf(action) < 0) return false;
    if (!enabled && action !== 'pause') return false;
    if (queue.indexOf(action) < 0) queue.push(action);
    return true;
  }
  /* Everything held is let go: a key released while the page had no focus never sends its keyup. */
  function release() { held = {}; pulses = []; stick = look = null; padDown = {}; yaw = pitch = 0; }

  function keydown(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
    var action = actionOf(e.code);
    if (!action) return;
    if (!enabled && action !== 'pause') return;
    if (e.preventDefault) e.preventDefault();
    if (EDGES.indexOf(action) >= 0) { if (!e.repeat) press(action); } else held[e.code] = action;
  }
  function keyup(e) { delete held[e.code]; }
  function sideX(e) {
    var r = surface && surface.getBoundingClientRect ? surface.getBoundingClientRect() : { left: 0, width: (win && win.innerWidth) || 1 };
    var x = (e.clientX - r.left) / (r.width || 1);
    return mirrored ? 1 - x : x;
  }
  function pointerdown(e) {
    if (!enabled || (e.pointerType === 'mouse' && e.button)) return;
    var p = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    if (e.pointerType === 'touch' && sideX(e) < TOUCH_SPLIT) { if (stick) return; stick = p; }
    else { if (look) return; look = p; }
    try { if (surface.setPointerCapture) surface.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
  }
  function pointermove(e) {
    if (stick && e.pointerId === stick.id) {
      stick.dx = clamp((e.clientX - stick.x) / STICK_PX); stick.dy = clamp((stick.y - e.clientY) / STICK_PX);
    } else if (look && e.pointerId === look.id) {
      yaw += (e.clientX - look.x) * sensitivity; pitch -= (e.clientY - look.y) * sensitivity;
      look.x = e.clientX; look.y = e.clientY;
    }
  }
  function pointerup(e) {
    if (stick && e.pointerId === stick.id) stick = null;
    if (look && e.pointerId === look.id) look = null;
  }
  on(win, 'keydown', keydown); on(win, 'keyup', keyup); on(win, 'blur', release);
  on(doc, 'visibilitychange', function () { if (doc.hidden) release(); });
  on(surface, 'pointerdown', pointerdown); on(surface, 'pointermove', pointermove);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { on(surface, n, pointerup); });

  function pad() {
    var nav = win && win.navigator, list = null;
    try { list = nav && nav.getGamepads ? nav.getGamepads() : null; } catch (e) { list = null; }
    if (list) for (var i = 0; i < list.length; i++) if (list[i] && list[i].connected !== false && list[i].mapping === 'standard') return list[i];
    return null;
  }
  function dead1(x) { x = Number(x) || 0; return Math.abs(x) < DEAD ? 0 : clamp((x - (x < 0 ? -DEAD : DEAD)) / (1 - DEAD)); }

  function frame(dt) {
    dt = dt > 0 ? dt : 0;
    var axis = { forward: 0, strafe: 0, turn: 0, lift: 0, look: 0 }, run = false;
    function add(action, k) { if (action === 'run') run = true; else if (AXES[action]) axis[AXES[action][0]] += AXES[action][1] * k; }
    if (enabled) {
      var seen = {};
      for (var code in held) if (!seen[held[code]]) { seen[held[code]] = true; add(held[code], 1); }
      if (stick) { axis.forward += stick.dy; axis.turn += stick.dx; }
      /* A pulse that ends inside this frame counts for its share of the frame, so a step is the same length at any frame rate. */
      pulses = pulses.filter(function (p) { var used = Math.min(dt, p.left); if (dt > 0) add(p.action, used / dt); p.left -= used; return p.left > 1e-9; });
    }
    var g = pad();
    if (g) {
      var now = {}, name;
      for (var b in PAD) {
        if (!(g.buttons && g.buttons[b] && g.buttons[b].pressed)) continue;
        name = PAD[b]; now[b] = true;
        if (EDGES.indexOf(name) >= 0) { if (!padDown[b]) press(name); } else if (enabled) add(name, 1);
      }
      padDown = now;
      if (enabled && g.axes) {
        axis.strafe += dead1(g.axes[0]); axis.forward -= dead1(g.axes[1]);
        axis.turn += dead1(g.axes[2]); axis.look -= dead1(g.axes[3]);
      }
    }
    var out = {
      input: { forward: clamp(axis.forward), strafe: clamp(axis.strafe), turn: clamp(axis.turn), lift: clamp(axis.lift), run: run,
        hover: true, yaw: enabled ? yaw : 0 },
      pitch: enabled ? pitch + clamp(axis.look) * LOOK_RATE * dt : 0,
      actions: queue, reducedMotion: reducedMotion()
    };
    queue = []; yaw = pitch = 0;
    return out;
  }
  function reducedMotion() { return motionOverride === null ? !!(mq && mq.matches) : motionOverride; }

  return {
    frame: frame, press: press, release: release, reducedMotion: reducedMotion,
    /* An on-screen step: hold one action for a fixed simulated time, or turn a fixed angle. No hold or drag needed. */
    pulse: function (action, seconds) { if (!enabled || !(seconds > 0) || !(AXES[action] || action === 'run')) return false; pulses.push({ action: action, left: seconds }); return true; },
    turnStep: function (direction, angle) { if (!enabled) return false; yaw += (direction < 0 ? -1 : 1) * (angle > 0 ? angle : STEP_TURN); return true; },
    setEnabled: function (v) { enabled = !!v; release(); queue = queue.filter(function (a) { return a === 'pause'; }); },
    setReducedMotion: function (v) { motionOverride = v === null || v === undefined ? null : !!v; },
    setMirrored: function (v) { mirrored = !!v; release(); },
    bindings: function () { return copyBindings(bindings); },
    /* Gives an action a new key. A key that already does something else moves, unless it is the only pause key. */
    rebind: function (action, codes) {
      if (ACTIONS.indexOf(action) < 0) return { ok: false, code: 'unknown-action' };
      var list = [].concat(codes || []).filter(function (c) { return typeof c === 'string' && /^[A-Za-z0-9]{1,24}$/.test(c); });
      if (action === 'pause' && !list.length) return { ok: false, code: 'pause-needs-a-key' };
      var pauseLeft = bindings.pause.filter(function (c) { return list.indexOf(c) < 0; });
      if (action !== 'pause' && !pauseLeft.length) return { ok: false, code: 'pause-needs-a-key' };
      ACTIONS.forEach(function (a) { if (a !== action) bindings[a] = bindings[a].filter(function (c) { return list.indexOf(c) < 0; }); });
      bindings[action] = list; release();
      return { ok: true };
    },
    resetBindings: function () { bindings = copyBindings(DEFAULTS); release(); },
    destroy: function () { if (dead) return; dead = true; off.forEach(function (f) { f(); }); off = []; release(); queue = []; }
  };
}
return { create: create, cleanBindings: cleanBindings, ACTIONS: ACTIONS, DEFAULTS: DEFAULTS, STEP_TURN: STEP_TURN };
});
