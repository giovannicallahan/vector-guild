/* Genesis expedition: vector interception. Metres and seconds in the ship's frame, constant velocities, no gravity.
   Kite k(t) = kite + u t. Vale v(t) = vale + drift t. Contact is judged only at the chosen time, where Kite's automatic
   braking and capture take over. A centre-to-centre distance of 0.5 m or less is contact. The 1e-9 m allowance is for
   floating-point rounding only: true 0.5 m contacts would otherwise fail (CC-03 finding S11). */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'));
  else root.GenesisExpedition.Rescue = factory(root.GenesisExpedition.Base);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B) {
'use strict';
var TOLERANCE = 0.5, KINDS = ['one-axis', 'two-axis', 'stationary', 'reversed', 'fractional', 'moving-start'], FIELD = 24;
var FIXTURE = { kind: 'two-axis', kite: [0, 0], vale: [6, 2], drift: [1, 0.5], t: 4, step: 0.5, max: 3 };
var AXIS = { kind: 'one-axis', kite: [0, 0], vale: [6, 0], drift: [0.5, 0], t: 4, step: 0.5, max: 3 };

function pair(p) { return Array.isArray(p) && p.length === 2 && p.every(Number.isFinite); }
function badCase(c) {
  if (!B.isObject(c)) return 'case';
  if (!pair(c.kite)) return 'kite'; if (!pair(c.vale)) return 'vale'; if (!pair(c.drift)) return 'drift';
  if (!Number.isFinite(c.t) || c.t <= 0) return 't';
  if (!Number.isFinite(c.max) || c.max <= 0) return 'max';
  return Number.isFinite(c.step) && c.step > 0 ? null : 'step';
}
function at(start, velocity, t) { return [start[0] + velocity[0] * t, start[1] + velocity[1] * t]; }
function required(c) { return [0, 1].map(function (i) { return (c.vale[i] + c.drift[i] * c.t - c.kite[i]) / c.t; }); }
/* The two-decimal text never says 0.50 for a miss that is just outside. */
function metres(d, hit) { return !hit && d < TOLERANCE + 0.005 ? 'just over 0.50 m' : d.toFixed(2) + ' m'; }

function evaluate(c, u) {
  var wrong = badCase(c); if (wrong) return B.fail('invalid', 'The rescue case has a bad ' + wrong + '.');
  if (!pair(u)) return B.fail('invalid', 'Set both parts of Kite\'s velocity.');
  if (Math.hypot(u[0], u[1]) > c.max + B.EPS) return B.fail('too-fast', 'Kite can fly at up to ' + c.max + ' m/s.');
  var kite = at(c.kite, u, c.t), vale = at(c.vale, c.drift, c.t), gap = [vale[0] - kite[0], vale[1] - kite[1]], miss = Math.hypot(gap[0], gap[1]);
  var hit = miss <= TOLERANCE + B.EPS, moved = Math.hypot(c.drift[0], c.drift[1]) * c.t;
  var old = !hit && Math.hypot(c.vale[0] - kite[0], c.vale[1] - kite[1]) <= TOLERANCE + B.EPS;
  return B.done({ hit: hit, miss: miss, missText: metres(miss, hit), kite: kite, vale: vale, gap: gap, aimedAtOldPosition: old,
    feedback: hit ? 'Contact at ' + c.t + ' s. Kite brakes and holds.' :
      old ? 'Kite reached her old position. Watch how far she moved in ' + c.t + ' seconds: ' + moved.toFixed(2) + ' m.' :
        'Kite was ' + metres(miss, hit) + ' away at ' + c.t + ' s. The line between the two end points shows the correction.' });
}
/* Every velocity on the control grid that earns contact. */
function solutions(c) {
  var u = required(c), reach = Math.ceil(TOLERANCE / c.t / c.step) + 1, out = [], i, j;
  for (i = -reach; i <= reach; i++) for (j = -reach; j <= reach; j++) {
    var g = [B.round((Math.round(u[0] / c.step) + i) * c.step, 6), B.round((Math.round(u[1] / c.step) + j) * c.step, 6)], e = evaluate(c, g);
    if (e.ok && e.hit) out.push(g);
  }
  return out;
}
/* The answer is chosen first and Vale's start is worked back from it, so every case has an exact hit on the grid.
   Rejected draws: a start closer than 3 m or outside the field, an answer of zero, and (unless she is stationary) a
   drift so small that aiming at her old position would also work. */
function draw(seed, kind) {
  var r = B.stream(seed, 'rescue/' + (kind || 'any')), k = kind || r.pick(KINDS), max = 3, step = k === 'fractional' ? 0.25 : 0.5;
  if (KINDS.indexOf(k) < 0) throw new RangeError('unknown rescue kind ' + k);
  for (var tries = 1; tries <= 500; tries++) {
    var n = Math.round(max / step), flat = k === 'one-axis', t = k === 'fractional' ? 4 : r.int(3, 6);
    var u = [r.int(-n, n) * step, flat ? 0 : r.int(-n, n) * step], d = k === 'fractional' ? 0.125 : 0.25, m = Math.round(1.5 / d);
    var w = k === 'stationary' ? [0, 0] : [r.int(-m, m) * d, flat ? 0 : r.int(-m, m) * d];
    var kite = k === 'moving-start' ? [r.int(-4, 4), r.int(-4, 4)] : [0, 0], vale = [kite[0] + (u[0] - w[0]) * t, kite[1] + (u[1] - w[1]) * t];
    if (Math.hypot(u[0], u[1]) > max || !(Math.hypot(u[0], u[1]) > 0)) continue;
    if (Math.hypot(vale[0] - kite[0], vale[1] - kite[1]) < 3 || Math.max(Math.abs(vale[0]), Math.abs(vale[1])) > FIELD) continue;
    if (k !== 'stationary' && Math.hypot(w[0], w[1]) * t <= 2 * TOLERANCE) continue;
    if (k === 'reversed' && !(u[0] * w[0] + u[1] * w[1] < 0)) continue;
    if (k === 'moving-start' && !kite[0] && !kite[1]) continue;
    if (k === 'fractional' && Number.isInteger(w[0] * 4) && Number.isInteger(w[1] * 4)) continue;
    return { seed: seed, kind: k, kite: kite, vale: vale, drift: w, t: t, step: step, max: max };
  }
  throw new Error('no rescue case for seed ' + seed);
}
return { TOLERANCE: TOLERANCE, KINDS: KINDS, FIELD: FIELD, FIXTURE: FIXTURE, AXIS: AXIS, required: required, evaluate: evaluate, solutions: solutions, draw: draw };
});
