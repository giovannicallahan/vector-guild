/* A scripted expedition leg on the real session, shared by the Node test and the demo: walk out, board, take off, climb to
   orbit, look up and go back to the bridge there, descend, slow, land, walk out and round the ship. next() advances one
   frame and returns { input, name } for camera.pose(), or null at the end. The pitch rules are launch.js's. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.GenesisRoute = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return function route(o) {
    var dt = o.dt || 1 / 60, pitch = 0, leveling = false, s = o.Session.create(Object.assign({
      core: o.core, onEvent: function (name, d) { if (name === 'scene' && (d.via === 'go' || d.via === 'restore')) { if (d.to === 'surface' || d.to === 'bridge') pitch = 0; leveling = d.to === 'descent'; } }
    }, o.session));
    if (!s.start().ok) throw new Error('route: the session did not start');
    var scene = function () { return s.scenes.scene(); };
    function hold(seconds, name, each) { var i = 0, n = Math.round(seconds / dt); return { name: name, done: function () { return i++ >= n; }, each: each }; }
    function until(cond, name, each, most) { var i = 0; return { name: name, done: function () { if (cond()) return true; if (++i > (most || 90) / dt) throw new Error('route: stuck at ' + name + ' in ' + scene()); return false; }, each: each }; }
    function once(name, fn) { var ran = false; return { name: name, done: function () { if (ran) return true; ran = true; fn(); return false; } }; }
    var forward = function () { s.input.pulse('moveForward', dt); }, turn = function () { s.input.pulse('turnRight', dt); };
    var steps = [
      hold(.5, 'bridge'), once('door out', function () { s.go('surface'); }), hold(.5, 'at the ramp'), hold(.8, 'walk away', forward), hold(1, 'look round', turn), hold(.8, 'stand'),
      once('door in', function () { s.go('bridge'); }), hold(.5, 'aboard'), once('take off', function () { s.go('ascent'); }), hold(4, 'lift'),
      once('climb', function () { s.climb(); }), until(function () { return scene() === 'orbit'; }, 'ascent'), hold(3, 'orbit'),
      hold(1, 'look up', function () { pitch = Math.min(1, pitch + dt); }), once('to bridge', function () { s.go('bridge'); }), hold(2, 'bridge in flight'),
      once('to orbit', function () { s.go('orbit'); }), hold(.5, 'orbit again'), once('descend', function () { s.go('descent'); }), until(function () { return s.goal() === null; }, 'sink'),
      hold(3.5, 'slow: look down'), once('land', function () { s.land(); }), until(function () { return scene() === 'bridge'; }, 'landing'), hold(2, 'landed'),
      once('door out 2', function () { s.go('surface'); }), hold(.3, 'out'), hold(2.5, 'walk out', forward), hold(1.9, 'face the ship', turn), hold(2, 'stand by the ship')
    ];
    var at = 0;
    return {
      session: s,
      setPitch: function (p) { pitch = p; },
      next: function () {
        while (at < steps.length && steps[at].done()) at++;
        if (at >= steps.length) return null;
        var step = steps[at]; if (step.each) step.each();
        s.tick(dt);
        if (leveling) { pitch *= Math.exp(-2 * dt); if (Math.abs(pitch) < .002) { pitch = 0; leveling = false; } }
        return { name: step.name, input: { state: s.state(), scene: scene(), ship: s.ship(), pitch: pitch, dt: dt, reducedMotion: !!o.reducedMotion, landing: s.landing() } };
      }
    };
  };
});
