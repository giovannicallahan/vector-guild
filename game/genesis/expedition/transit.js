/* Genesis expedition: transit of a dark round planet across a uniformly bright star seen from far away.
   Lengths are in stellar radii: k = planet radius / star radius, b = impact parameter, d = centre distance on the sky.
   Dips are fractions of the starlight. All values are simulation values. Limb darkening, spots and orbital shape are
   left out. Noise is bounded: a reading is never further from the truth than its stated uncertainty. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'));
  else root.GenesisExpedition.Transit = factory(root.GenesisExpedition.Base);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B) {
'use strict';
function badK(k) { return !Number.isFinite(k) || k <= 0 || k >= 1; }
function badB(b) { return !Number.isFinite(b) || b < 0; }

/* Blocked share of the starlight at centre distance d. */
function blocked(k, d) {
  if (badK(k) || badB(d)) return NaN;
  if (d >= 1 + k) return 0;
  if (d <= 1 - k) return k * k;
  var p = Math.acos(B.clamp((d * d + k * k - 1) / (2 * d * k), -1, 1)), s = Math.acos(B.clamp((d * d + 1 - k * k) / (2 * d), -1, 1));
  return B.clamp((k * k * p + s - 0.5 * Math.sqrt(Math.max(0, (1 + k - d) * (d + k - 1) * (d - k + 1) * (d + k + 1)))) / Math.PI, 0, k * k);
}
/* Contact times from mid-transit, in stellar radii / speed.
   none         the disks never touch
   outer-touch  b = 1 + k: they touch at one point; first = fourth = 0 and nothing is blocked
   partial      the planet is never wholly in front, so there is no second or third contact
   inner-touch  b = 1 - k: wholly in front for one instant; second = third = 0 and fullDuration = 0
   full         wholly in front from second to third contact */
function contacts(k, b, speed) {
  var v = speed === undefined ? 1 : speed;
  if (badK(k) || badB(b) || !Number.isFinite(v) || v <= 0) return B.fail('invalid', 'Contacts need 0 < k < 1, b of at least 0 and a positive speed.');
  var out = b - (1 + k), inn = b - (1 - k), none = { first: null, second: null, third: null, fourth: null, fullDuration: null, everFull: false, maxBlocked: blocked(k, b) };
  if (out > B.EPS) return B.done(Object.assign(none, { kind: 'none', maxBlocked: 0 }));
  if (out >= -B.EPS) return B.done(Object.assign(none, { kind: 'outer-touch', first: 0, fourth: 0, maxBlocked: 0 }));
  var outer = Math.sqrt((1 + k) * (1 + k) - b * b) / v;
  if (inn > B.EPS) return B.done(Object.assign(none, { kind: 'partial', first: -outer, fourth: outer }));
  var touch = inn >= -B.EPS, inner = touch ? 0 : Math.sqrt((1 - k) * (1 - k) - b * b) / v;
  return B.done({ kind: touch ? 'inner-touch' : 'full', first: -outer, second: touch ? 0 : -inner, third: inner, fourth: outer, fullDuration: 2 * inner, everFull: true, maxBlocked: k * k });
}
/* The radius ratios a dip can support during full overlap. `resolved` is false when no dip at all also fits. */
function radiusRange(dip, uncertainty) {
  if (!Number.isFinite(dip) || !Number.isFinite(uncertainty) || uncertainty < 0) return B.fail('invalid', 'A dip and an uncertainty of zero or more are needed.');
  if (dip + uncertainty < 0) return B.fail('invalid', 'That reading is brighter than its own uncertainty allows.');
  return B.done({ low: Math.sqrt(Math.max(0, dip - uncertainty)), best: Math.sqrt(Math.max(0, dip)), high: Math.sqrt(dip + uncertainty), resolved: dip - uncertainty > B.EPS });
}
/* A silhouette fits when the dip it would make is within the stated uncertainty of the reading. */
function judgeFit(reading, k) {
  if (badK(k)) return B.fail('invalid', 'Choose a planet radius between 0 and 100% of the star.');
  if (!B.isObject(reading) || !Number.isFinite(reading.dip) || !Number.isFinite(reading.uncertainty) || reading.uncertainty < 0) return B.fail('invalid', 'There is no usable dip reading.');
  var made = k * k, off = made - reading.dip, fits = Math.abs(off) <= reading.uncertainty + B.EPS, pct = function (x) { return B.round(100 * x, 2) + '%'; };
  return B.done({ fits: fits, made: made, off: off, usedRadiusAsArea: !fits && Math.abs(k - reading.dip) <= reading.uncertainty + 0.005,
    feedback: fits ? 'A planet ' + pct(k) + ' as wide as the star blocks ' + pct(made) + ' of its light. That fits the reading.' :
      'A planet ' + pct(k) + ' as wide as the star blocks ' + pct(made) + '. The reading is ' + pct(reading.dip) + ' ± ' + pct(reading.uncertainty) + '. Try a ' + (off > 0 ? 'smaller' : 'larger') + ' planet.' });
}
function dial(reading) { var out = []; for (var p = 1; p <= 50; p++) if (judgeFit(reading, p / 100).fits) out.push(p); return out; }

/* A light curve for display. x runs along the chord in stellar radii. Two instruments get separate noise. */
function curve(o) {
  if (badK(o.k) || badB(o.b || 0) || !Number.isFinite(o.uncertainty) || o.uncertainty < 0 || !Number.isInteger(o.count) || o.count < 2) return B.fail('invalid', 'The curve settings are not usable.');
  var r = B.stream(o.seed, 'curve/' + (o.instrument || 'ship')), points = [], span = 1.5;
  for (var i = 0; i < o.count; i++) {
    var x = -span + 2 * span * i / (o.count - 1), gone = o.dropout ? (Math.abs(x - o.dropout.at) < o.dropout.width / 2 ? o.dropout.depth : 0) : blocked(o.k, Math.hypot(x, o.b || 0));
    points.push({ x: x, light: 1 - gone + o.uncertainty * (2 * r.next() - 1) });
  }
  return B.done({ points: points, uncertainty: o.uncertainty, label: 'Simulation values' });
}
/* Reading = truth + bounded noise, rounded to 0.01 percentage points inside the bound. */
function reading(r, dip, uncertainty) { return { dip: B.round(dip + uncertainty * 0.9 * (2 * r.next() - 1), 4), uncertainty: uncertainty }; }

/* fit      one dip; which radius ratios fit?
   compare  two planets of one star; which is larger, or can the data not tell?
   detect   is there a dip at all, or is it lost in the noise? */
function draw(seed, kind) {
  var r = B.stream(seed, 'transit/' + (kind || 'any')), type = kind || r.pick(['fit', 'compare', 'detect']), u, k, c;
  if (type === 'fit') {
    k = r.int(8, 35); u = r.pick([0.001, 0.002, 0.003]);
    c = { truthPercent: k, readings: [reading(r, k * k / 1e4, u)] }; c.answers = dial(c.readings[0]);
  } else if (type === 'compare') {
    u = r.pick([0.002, 0.003]); k = r.int(12, 28);
    /* Close pairs differ by at most 0.2 u in depth, far pairs by at least 4 u. Nothing sits on the edge. */
    var close = r.chance(0.4), k1 = k / 100, k2 = close ? Math.sqrt(k1 * k1 + u * 0.2 * (2 * r.next() - 1)) : Math.sqrt(k1 * k1 + u * r.range(4, 8) * (r.chance(0.5) || k1 * k1 < 8 * u ? 1 : -1));
    c = { truth: [k1, k2], readings: [reading(r, k1 * k1, u), reading(r, k2 * k2, u)] };
    if (close) { var mid = k1 * k1; c.readings = c.readings.map(function (x) { return { dip: B.round(mid + (x.dip - mid) * 0.8, 4), uncertainty: u }; }); }
    var m = B.compareReadings(c.readings[0].dip, u, c.readings[1].dip, u); c.answer = m.resolved ? (m.larger === 'b' ? 'second' : 'first') : 'cannot-resolve';
  } else if (type === 'detect') {
    u = r.pick([0.002, 0.003]); var real = r.chance(0.5); k1 = real ? Math.sqrt(u * r.range(3, 10)) : (r.chance(0.5) ? 0 : Math.sqrt(u * 0.05));
    c = { truth: [k1], readings: [reading(r, k1 * k1, u)] }; c.answer = c.readings[0].dip - u > B.EPS ? 'dip' : 'cannot-resolve';
  } else throw new RangeError('unknown transit kind ' + type);
  return Object.assign({ seed: seed, kind: type, label: 'Simulation values' }, c);
}
function judge(c, answer) {
  if (c.kind === 'fit') return judgeFit(c.readings[0], answer);
  var right = answer === c.answer, open = c.answer === 'cannot-resolve';
  return B.done({ fits: right, feedback: right ? (open ? 'Right. The ranges overlap, so another observation is needed.' : 'The difference is larger than the uncertainty.') :
    open ? 'Those ranges overlap. The data cannot settle it yet.' : answer === 'cannot-resolve' ? 'Compare the ranges again. They do not overlap.' : 'Check which reading is deeper.' });
}
return { blocked: blocked, contacts: contacts, radiusRange: radiusRange, judgeFit: judgeFit, dial: dial, curve: curve, draw: draw, judge: judge };
});
