/* Genesis expedition: Kestrel power. Power in watts, energy in watt-hours.
   The brief gives whole units: six after life support, radio 2, drone bay 3, telescope 4. One unit is 100 W here, an
   illustrative size. Life support is outside this budget and cannot be switched. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'));
  else root.GenesisExpedition.Power = factory(root.GenesisExpedition.Base);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B) {
'use strict';
var UNIT_W = 100, KESTREL = { capacityW: 600, loads: { radio: 200, droneBay: 300, telescope: 400 }, goal: ['radio', 'droneBay'] };

function badSpec(spec) {
  if (!B.isObject(spec) || !Number.isFinite(spec.capacityW) || spec.capacityW < 0) return 'capacityW';
  var bad = B.badAmount(spec.loads); return bad ? 'loads.' + bad.key : null;
}
/* What a setting would do. Nothing changes. Exactly the full capacity is allowed. */
function preview(spec, on) {
  var wrong = badSpec(spec); if (wrong) return B.fail('invalid', 'The power specification has a bad ' + wrong + '.');
  if (!Array.isArray(on)) return B.fail('invalid', 'List the equipment to switch on.');
  if (on.indexOf('lifeSupport') >= 0) return B.fail('life-support', 'Life support has its own supply and always stays on.');
  for (var i = 0; i < on.length; i++) {
    if (!B.has(spec.loads, on[i])) return B.fail('unknown-load', 'There is no equipment called ' + String(on[i]) + '.');
    if (on.indexOf(on[i]) !== i) return B.fail('duplicate-load', String(on[i]) + ' is listed twice.');
  }
  var names = Object.keys(spec.loads).filter(function (k) { return on.indexOf(k) >= 0; });
  var used = names.reduce(function (n, k) { return n + spec.loads[k]; }, 0), spare = spec.capacityW - used;
  if (spare < -B.EPS) return B.fail('overload', 'That needs ' + used + ' W and ' + spec.capacityW + ' W is available. It is ' + -spare + ' W too much.',
    { on: names, usedW: used, spareW: spare, fixes: names.filter(function (k) { return used - spec.loads[k] <= spec.capacityW + B.EPS; }) });
  return B.done({ on: names, usedW: used, spareW: spare });
}
/* Every setting that fits. */
function settings(spec) {
  var names = Object.keys(spec.loads), out = [];
  for (var m = 0; m < 1 << names.length; m++) {
    var p = preview(spec, names.filter(function (_, i) { return m >> i & 1; })); if (p.ok) out.push(p);
  }
  return out;
}
/* Any setting that fits and runs the goal equipment is right, whatever else is on. */
function judge(spec, on) {
  var p = preview(spec, on); if (!p.ok) return p;
  var missing = (spec.goal || []).filter(function (k) { return p.on.indexOf(k) < 0; });
  return missing.length ? B.fail('goal-unpowered', 'It fits, and ' + missing.join(' and ') + ' still has no power.', { missing: missing, usedW: p.usedW, spareW: p.spareW }) : p;
}
/* Energy over a time. A battery that cannot cover it is reported as a shortfall, never as a negative store. */
function energy(spec, on, hours, batteryWh) {
  var p = preview(spec, on); if (!p.ok) return p;
  if (!Number.isFinite(hours) || hours < 0) return B.fail('invalid', 'Hours must be zero or more.');
  if (!Number.isFinite(batteryWh) || batteryWh < 0) return B.fail('invalid', 'Stored energy must be zero or more.');
  var asked = p.usedW * hours, given = Math.min(asked, batteryWh);
  return B.done({ askedWh: asked, usedWh: given, leftWh: batteryWh - given, shortfallWh: asked - given, hoursCovered: p.usedW ? given / p.usedW : hours });
}
/* A solvable case by construction. Capacity covers the goal plus the smallest other load, and every load alone, and is
   below the total. So at least two settings are right and switching everything on is not one of them. */
function draw(seed) {
  var r = B.stream(seed, 'power'), names = r.shuffle(['radio', 'droneBay', 'telescope', 'scanner', 'heater']).slice(0, r.int(3, 5)), loads = {};
  names.forEach(function (k) { loads[k] = r.int(1, 5) * UNIT_W; });
  var goal = names.slice(0, r.int(1, names.length - 2)), rest = names.slice(goal.length), w = function (k) { return loads[k]; }, sum = function (l) { return l.reduce(function (n, k) { return n + loads[k]; }, 0); };
  var low = Math.max(sum(goal) + Math.min.apply(null, rest.map(w)), Math.max.apply(null, names.map(w))), high = sum(names) - UNIT_W;
  return { seed: seed, capacityW: r.int(low / UNIT_W, high / UNIT_W) * UNIT_W, loads: loads, goal: goal };
}
return { UNIT_W: UNIT_W, KESTREL: KESTREL, preview: preview, settings: settings, judge: judge, energy: energy, draw: draw };
});
