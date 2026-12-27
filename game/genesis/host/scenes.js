/* Genesis host: the scene state machine. window.GenesisHost.Scenes, or require() in Node. No DOM, no clock.
   One logical scene at a time: boot, bridge, orbit, descent, surface, ascent, dock.
   Pause and fallback are layers over the scene, not scenes: the player pauses "in descent" and keeps playing "on the
   surface" in the accessible view when WebGL is gone. status() reports the layer first ('pause', 'fallback', else the scene). */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.GenesisHost = root.GenesisHost || {}; root.GenesisHost.Scenes = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
'use strict';
var EDGES = {
  boot: ['bridge'],
  bridge: ['orbit', 'surface', 'ascent', 'dock'], /* surface: down the ramp when landed; ascent: take off; dock: through the hatch */
  orbit: ['bridge', 'descent', 'dock'],
  descent: ['bridge', 'ascent', 'orbit'],         /* bridge: touchdown, still aboard; ascent: the go-around; orbit: climbed back out */
  surface: ['bridge'],
  ascent: ['orbit', 'descent'],
  dock: ['bridge', 'orbit']
};
var SCENES = Object.keys(EDGES);
/* Where a saved scene opens again. A flight cut short reopens where it was: the ship holds its height by itself. */
var SAFE = { boot: 'bridge', bridge: 'bridge', orbit: 'orbit', descent: 'descent', surface: 'surface', ascent: 'ascent', dock: 'dock' };
function has(scene) { return Object.prototype.hasOwnProperty.call(EDGES, scene); }
function safeScene(scene) { return has(scene) ? SAFE[scene] : 'bridge'; }
function dispose(x) { if (typeof x === 'function') x(); else if (x && typeof x.dispose === 'function') x.dispose(); }

function create(options) {
  var o = options || {}, hooks = o.hooks || {}, guards = o.guards || {}, scene = 'boot', paused = false, fallback = null;
  var busy = false, owned = [], errors = [], dead = false;

  function note(where, e) { errors.push({ where: where, message: String((e && e.message) || e) }); if (errors.length > 20) errors.shift(); }
  function call(name, arg) { if (typeof hooks[name] === 'function') hooks[name](arg, api); }
  /* Last made, first freed. One failing disposal never keeps the others alive. */
  function free() { var list = owned; owned = []; while (list.length) try { dispose(list.pop()); } catch (e) { note('dispose', e); } }
  function changed(from, via) { if (typeof o.onChange === 'function') try { o.onChange({ from: from, to: scene, via: via, status: status() }); } catch (e) { note('onChange', e); } }

  function allowed(to, context) {
    if (dead) return { ok: false, code: 'destroyed' };
    if (busy) return { ok: false, code: 'busy' };
    if (!has(to)) return { ok: false, code: 'unknown-scene' };
    if (paused) return { ok: false, code: 'paused' };
    if (EDGES[scene].indexOf(to) < 0) return { ok: false, code: 'no-route', reason: scene + ' does not lead to ' + to };
    var guard = guards[scene + '>' + to];
    if (guard) {
      var r; try { r = guard(context, api); } catch (e) { note('guard', e); return { ok: false, code: 'guard-error', reason: String(e.message || e) }; }
      if (r !== true && !(r && r.ok === true)) return { ok: false, code: 'guard', reason: (r && r.reason) || 'not allowed yet' };
    }
    return { ok: true };
  }
  /* Leaves the old scene, frees what it owned, enters the new one. If the new scene cannot be built, its half-made
     resources are freed and the old scene is entered again, so the player is never left between two places. */
  function change(to, context, via) {
    var from = scene, failed = null;
    busy = true;
    try { call('exit:' + from, { to: to, context: context }); } catch (e) { note('exit:' + from, e); }
    free(); scene = to;
    try { call('enter:' + to, { from: from, context: context, via: via }); } catch (e) { note('enter:' + to, e); failed = e; }
    if (failed) {
      free(); scene = from;
      try { call('enter:' + from, { from: to, context: context, via: 'rollback' }); } catch (e2) { note('enter:' + from, e2); }
    }
    busy = false;
    if (failed) return { ok: false, code: 'enter-failed', reason: String(failed.message || failed), scene: scene };
    changed(from, via);
    return { ok: true, scene: scene };
  }
  function status() { return paused ? 'pause' : fallback ? 'fallback' : scene; }

  var api = {
    can: allowed,
    go: function (to, context) { var a = allowed(to, context); return a.ok ? change(to, context, 'go') : a; },
    /* Opens a saved scene. Only from boot, and always at the safe scene for what was saved. */
    restore: function (saved, context) {
      if (scene !== 'boot' || busy || dead) return { ok: false, code: 'already-started' };
      var target = safeScene(saved && saved.scene);
      return change(target, context, 'restore');
    },
    pause: function (why) { if (paused || dead) return false; paused = true; try { call('pause', { scene: scene, why: why || 'player' }); } catch (e) { note('pause', e); } changed(scene, 'pause'); return true; },
    resume: function () { if (!paused || dead) return false; paused = false; try { call('resume', { scene: scene }); } catch (e) { note('resume', e); } changed(scene, 'resume'); return true; },
    enterFallback: function (reason) { if (fallback || dead) return false; fallback = String(reason || 'graphics unavailable'); try { call('fallback', { scene: scene, reason: fallback }); } catch (e) { note('fallback', e); } changed(scene, 'fallback'); return true; },
    leaveFallback: function () { if (!fallback || dead) return false; fallback = null; try { call('graphics', { scene: scene }); } catch (e) { note('graphics', e); } changed(scene, 'graphics'); return true; },
    /* A resource of the current scene: a function, or an object with dispose(). Freed when the scene is left. */
    own: function (x) { if (dead) { dispose(x); return x; } owned.push(x); return x; },
    scene: function () { return scene; }, status: status, paused: function () { return paused; }, fallback: function () { return fallback; },
    routes: function () { return EDGES[scene].slice(); },
    serialize: function () { return { v: 1, scene: scene, resume: safeScene(scene) }; },
    errors: function () { return errors.slice(); },
    destroy: function () { if (dead) return; busy = true; try { call('exit:' + scene, { to: null }); } catch (e) { note('exit:' + scene, e); } free(); dead = true; }
  };
  return api;
}
return { create: create, SCENES: SCENES, EDGES: EDGES, safeScene: safeScene };
});
