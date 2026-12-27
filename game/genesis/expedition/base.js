/* Genesis expedition: shared helpers. Global GenesisExpedition.Base, or require() in Node.
   Every model in this folder is pure: no DOM, network, clock or Math.random. Seeds and times are arguments.
   A call that cannot be honoured returns { ok: false, code, reason }. It never repairs its input. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else { root.GenesisExpedition = root.GenesisExpedition || {}; root.GenesisExpedition.Base = factory(); }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
'use strict';
var EPS = 1e-9;

function isObject(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function clone(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
function fail(code, reason, extra) { return Object.assign({ ok: false, code: code, reason: reason }, extra); }
function done(extra) { return Object.assign({ ok: true }, extra); }
function clamp(x, lo, hi) { return x < lo ? lo : x > hi ? hi : x; }
function ramp(x, lo, hi) { return clamp((x - lo) / (hi - lo), 0, 1); }
function round(x, d) { var p = Math.pow(10, d === undefined ? 2 : d), r = Math.round(x * p) / p; return r === 0 ? 0 : r; }
function unique(list) { return list.filter(function (x, i) { return list.indexOf(x) === i; }); }
function sameSet(a, b) { return a.length === b.length && a.every(function (x) { return b.indexOf(x) >= 0; }); }

/* The first entry of `o` that is not a finite number of at least zero, or is not in `allowed`; null when all are fine. */
function badAmount(o, allowed) {
  if (!isObject(o)) return { key: '', why: 'is not a set of named amounts' };
  for (var k in o) {
    if (allowed && allowed.indexOf(k) < 0) return { key: k, why: 'is not a known amount' };
    if (typeof o[k] !== 'number' || !Number.isFinite(o[k])) return { key: k, why: 'is not a finite number' };
    if (o[k] < 0) return { key: k, why: 'is negative' };
  }
  return null;
}
function unitVector(n) { return Array.isArray(n) && n.length === 3 && n.every(Number.isFinite) && Math.abs(Math.hypot(n[0], n[1], n[2]) - 1) < 1e-6; }
/* Every number in a value is finite, and only JSON types are present. */
function plain(x, depth) {
  if (x === null || typeof x === 'string' || typeof x === 'boolean') return true;
  if (typeof x === 'number') return Number.isFinite(x);
  if (typeof x !== 'object' || (depth || 0) > 20) return false;
  if (!Array.isArray(x) && Object.getPrototypeOf(x) !== null && Object.prototype.toString.call(x) !== '[object Object]') return false;
  for (var k in x) if (!plain(x[k], (depth || 0) + 1)) return false;
  return true;
}

/* Named random streams. The name is mixed with an 'expedition' prefix, so no stream here can match or advance a
   terrain stream even when both start from the same planet seed. sfc32, seeded by a 32-bit string hash. */
function stream(seed, name) {
  if (!Number.isInteger(seed)) throw new TypeError('a stream needs an integer seed');
  var text = 'expedition/' + name + '/' + seed, h = 1779033703 ^ text.length, i;
  for (i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  function word() { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; }
  var a = word(), b = word(), c = word(), d = word();
  function next() {
    a |= 0; b |= 0; c |= 0; d |= 0;
    var t = (a + b | 0) + d | 0;
    d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = c << 21 | c >>> 11; c = c + t | 0;
    return (t >>> 0) / 4294967296;
  }
  for (i = 0; i < 12; i++) next();
  var api = {
    next: next,
    range: function (lo, hi) { return lo + (hi - lo) * next(); },
    int: function (lo, hi) { return lo + Math.floor((hi - lo + 1) * next()); },
    pick: function (list) { return list[Math.floor(next() * list.length)]; },
    chance: function (p) { return next() < p; },
    shuffle: function (list) { var out = list.slice(); for (var k = out.length - 1; k > 0; k--) { var j = Math.floor(next() * (k + 1)), x = out[k]; out[k] = out[j]; out[j] = x; } return out; }
  };
  return api;
}

/* Two readings with stated bounds. A difference is resolved only when the two ranges do not overlap. */
function compareReadings(a, ua, b, ub) {
  var difference = b - a, combined = ua + ub, resolved = Math.abs(difference) > combined + EPS;
  return { difference: difference, combined: combined, resolved: resolved, larger: resolved ? (difference > 0 ? 'b' : 'a') : null };
}

return { EPS: EPS, isObject: isObject, has: has, clone: clone, fail: fail, done: done, clamp: clamp, ramp: ramp, round: round, unique: unique,
  sameSet: sameSet, badAmount: badAmount, unitVector: unitVector, plain: plain, stream: stream, compareReadings: compareReadings };
});
