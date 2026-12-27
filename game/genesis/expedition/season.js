/* Genesis expedition: a second habitat through a dry spell and a cloudy interval, on a limited water reserve and a
   battery. The bay is habitat.js, stepped every 2 h. Power is a ledger in watt-hours. All values are illustrative. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'), require('./habitat.js'));
  else root.GenesisExpedition.Season = factory(root.GenesisExpedition.Base, root.GenesisExpedition.Habitat);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B, H) {
'use strict';
var DT = 2, LAMP_W = 30, LAMP_LIGHT = 0.5, BASE_W = 5, FLOOR_L = 1, FLOOR_SHARE = 0.1, SHADE_LIGHT = 0.6, SHADE_HEAT = 0.55;
var DRIP = { low: 0.05, medium: 0.15, full: 0.25 }, LAMP = [0, 2, 4, 8, 12], KINDS = ['water-short', 'power-short'];
var INDICATORS = { growth: 'Carbon gained', water: 'Lowest water reserve', battery: 'Lowest battery', salt: 'Root-water salt at the end' };

function badPlan(p) {
  return !B.isObject(p) || LAMP.indexOf(p.lampHours) < 0 || !B.has(DRIP, p.drip) || typeof p.shade !== 'boolean' ? B.fail('invalid', 'Set the lamp hours, the drip and the shade.') : null;
}
/* Weather days: { sun, heat, topUp (L), kind }. Solar energy follows the sun and is not affected by the shade cloth. */
function run(c, plan, history) {
  var wrong = badPlan(plan); if (wrong) return wrong;
  var s = H.start(c.tank, 2), p = Object.assign({}, H.DEFAULTS, { irrigation: DRIP[plan.drip], returned: c.returned, demand: c.demand }), out = {};
  var wh = c.batteryWh, low = { battery: wh, tank: s.tank, turgor: s.turgor }, total = { waterIn: 0, waterOut: 0 }, unmet = 0, curtailed = 0, used = 0, solar = 0, trace = [], steps = history ? [{ state: B.clone(s), flows: {} }] : null, first = s.carbon;
  for (var d = 0; d < c.days.length; d++) {
    var w = c.days[d]; p.heat = w.heat * (plan.shade ? SHADE_HEAT : 1);
    for (var h = 0; h < 24; h += DT) {
      var up = h < H.DAY_HOURS, sun = up ? w.sun * (plan.shade ? SHADE_LIGHT : 1) : 0, lamp = h < plan.lampHours, gain = up ? c.solarW * w.sun * DT : 0;
      solar += gain; wh += gain; if (wh > c.batteryWh) { curtailed += wh - c.batteryWh; wh = c.batteryWh; }
      var need = BASE_W * DT, got = Math.min(need, wh); wh -= got; used += got; unmet += need - got;
      if (lamp) { need = LAMP_W * DT; got = Math.min(need, wh); wh -= got; used += got; unmet += need - got; lamp = got / need; } else lamp = 0;
      H._tick(s, p, Math.min(1, sun + LAMP_LIGHT * lamp), DT, w.topUp ? { waterIn: w.topUp * DT / 24 } : null, out, null);
      total.waterIn += out.waterIn; total.waterOut += out.waterOut;
      if (wh < low.battery) low.battery = wh; if (s.tank < low.tank) low.tank = s.tank; if (s.turgor < low.turgor) low.turgor = s.turgor;
      if (steps) steps.push({ state: B.clone(s), flows: Object.assign({}, out) });
    }
    trace.push({ day: d + 1, weather: w.kind, batteryWh: wh, tank: s.tank, turgor: s.turgor, carbon: s.carbon });
  }
  var i = { growth: B.round(1000 * (s.carbon - first), 2), water: B.round(low.tank, 2), battery: B.round(low.battery, 1), salt: B.round(s.soil > 0 ? s.soilSalt / s.soil : 0, 2) };
  var checks = { leaves: low.turgor >= H.FIRM, growth: i.growth >= c.growthGoal, water: low.tank >= FLOOR_L, battery: low.battery >= FLOOR_SHARE * c.batteryWh && unmet <= 1e-9, salt: i.salt <= H.SALT_LIMIT };
  return B.done({ stable: Object.keys(checks).every(function (k) { return checks[k]; }), checks: checks, indicators: i, lowestTurgor: low.turgor, trace: trace, history: steps,
    energy: { startWh: c.batteryWh, solarWh: solar, usedWh: used, curtailedWh: curtailed, unmetWh: unmet, endWh: wh }, water: total,
    tightest: low.tank / c.tank < low.battery / c.batteryWh ? 'water' : 'battery' });
}
function plans() { var out = []; LAMP.forEach(function (l) { Object.keys(DRIP).forEach(function (d) { [false, true].forEach(function (s) { out.push({ lampHours: l, drip: d, shade: s }); }); }); }); return out; }
/* Better or worse on each indicator. More growth, water and battery are better. Less salt is better. */
function tradeoff(a, b) {
  var gain = [], loss = [], size = { growth: 0.5, water: 0.1, battery: 5, salt: 0.2 };
  Object.keys(INDICATORS).forEach(function (k) { var d = (b.indicators[k] - a.indicators[k]) * (k === 'salt' ? -1 : 1); if (d > size[k]) gain.push(k); else if (d < -size[k]) loss.push(k); });
  return { gain: gain, loss: loss };
}
function build(r, seed, kind) {
  var water = kind === 'water-short', dry = r.int(water ? 4 : 2, water ? 5 : 3), cloud = r.int(water ? 2 : 4, water ? 3 : 5), days = [], i;
  function day(k) { return k === 'dry' ? { kind: 'dry', sun: 1, heat: water ? 1.8 : 1.3, topUp: 0 } : k === 'cloudy' ? { kind: 'cloudy', sun: water ? 0.35 : 0.2, heat: 0.8, topUp: water ? 0 : 0.6 } : { kind: 'clear', sun: 0.8, heat: 1, topUp: 0.4 }; }
  days.push(day('clear'));
  var order = [['dry', dry], ['cloudy', cloud]]; if (r.chance(0.5)) order.reverse();
  order.forEach(function (o) { for (i = 0; i < o[1]; i++) days.push(day(o[0])); }); days.push(day('clear'));
  var c = { seed: seed, kind: kind, days: days, tank: B.round(water ? r.range(4.6, 5.4) : r.range(8, 10), 1), returned: water ? 0.7 : 0.9, demand: 0.2, batteryWh: water ? r.int(90, 110) * 10 : r.int(80, 95) * 10, solarW: water ? 45 : 40, growthGoal: 0 };
  /* The goal sits between no lamp and two hours of lamp, so doing nothing is never enough. */
  var g = [0, 2].map(function (l) { return run(c, { lampHours: l, drip: 'medium', shade: water }).indicators.growth; });
  c.growthGoal = B.round((g[0] + g[1]) / 2, 1); return c;
}
return { DRIP: DRIP, LAMP: LAMP, KINDS: KINDS, INDICATORS: INDICATORS, run: run, plans: plans, tradeoff: tradeoff, build: build, badPlan: badPlan,
  CONSTANTS: { DT: DT, LAMP_W: LAMP_W, LAMP_LIGHT: LAMP_LIGHT, BASE_W: BASE_W, FLOOR_L: FLOOR_L, FLOOR_SHARE: FLOOR_SHARE, SHADE_LIGHT: SHADE_LIGHT, SHADE_HEAT: SHADE_HEAT } };
});
