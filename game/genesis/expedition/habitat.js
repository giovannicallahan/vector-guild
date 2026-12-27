/* Genesis expedition: one sealed grow bay. Water, dissolved salt, leaf firmness, carbon and light, stepped in hours.
   All rates are illustrative teaching values. See docs/genesis/CC-05-MODELS.md for the equations and limits.
   Every move is limited by what its store holds, so no store is clamped afterwards. A move that asked for more than
   was there is written to `limits`. Outside air never reaches the bay: a site changes it only through light and heat. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'), require('./water.js'));
  else root.GenesisExpedition.Habitat = factory(root.GenesisExpedition.Base, root.GenesisExpedition.Water);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B, W) {
'use strict';
var DAY_HOURS = 14, FIRM = 0.6, WILTED = 0.5, SALT_LIMIT = 15, PALE = 0.2, AREA = 0.01, GROSS = 10, DARK = 1;
var STATE = W.WATER.concat(W.SALT, ['turgor', 'carbon', 'leafLight']);
/* L/h, L, 1/h. `returned` is the share of condensate the pipe brings back when connected. */
var DEFAULTS = { irrigation: 0.25, head: 8, tankCapacity: 20, soilCapacity: 5, fieldCapacity: 3, drainage: 0.5, evaporation: 0.01, demand: 0.2, heat: 1, leafRate: 0.5, condense: 0.5, connected: true, returned: 1 };
var SITES = {
  ridge: { light: 1, heat: 1.2, condense: 0.35, why: 'More light and heat enter through the bay wall, and the condenser runs warmer. The dry air outside stays outside.' },
  basin: { light: 0.65, heat: 0.95, condense: 0.5, why: 'The walls of the basin shade the bay for part of the day, so less light and heat enter.' }
};

/* Share of normal water uptake, 0 to 1. Roots need moisture, air and a tolerable salt level, all at once.
   moisture is the filled share of the pore space, salt is mmol/L in the root water. */
function uptake(o) {
  var m = o.moisture, wet = B.ramp(m, 0.1, 0.35), air = B.ramp(1 - m, 0.05, 0.3), clear = 1 - B.ramp(o.salt || 0, SALT_LIMIT, 45);
  return wet * air * clear;
}
function checkParams(p) {
  if (!B.isObject(p)) return B.fail('invalid', 'The bay settings are missing.');
  var q = Object.assign({}, DEFAULTS, p), k;
  for (k in q) { if (!B.has(DEFAULTS, k)) return B.fail('invalid', 'Unknown bay setting ' + k + '.'); if (k !== 'connected' && (typeof q[k] !== 'number' || !Number.isFinite(q[k]) || q[k] < 0)) return B.fail('invalid', 'Bay setting ' + k + ' must be a finite number of zero or more.', { key: k }); }
  if (typeof q.connected !== 'boolean') return B.fail('invalid', 'connected must be true or false.');
  if (q.returned > 1) return B.fail('invalid', 'returned is a share from 0 to 1.');
  if (!(q.soilCapacity > 0) || q.fieldCapacity > q.soilCapacity || !(q.head > 0)) return B.fail('invalid', 'The soil and tank sizes do not fit together.');
  return B.done({ params: q });
}
function checkState(s) {
  var wrong = W.checkStores(s); if (wrong) return wrong;
  for (var i = 0; i < STATE.length; i++) if (typeof s[STATE[i]] !== 'number' || !Number.isFinite(s[STATE[i]]) || s[STATE[i]] < 0) return B.fail('invalid-store', 'Bay state ' + STATE[i] + ' is not a finite amount of zero or more.', { key: STATE[i] });
  return s.turgor > 1 || s.leafLight > 1 ? B.fail('invalid-store', 'Shares cannot be above 1.') : null;
}
/* tankMmol is the dissolved salt level of the water supplied. */
function start(tank, tankMmol, soil) {
  var s = soil === undefined ? 3 : soil;
  return { tank: tank, soil: s, plant: 0.1, vapor: 0, condensate: 0, concentrate: 0, tankSalt: tank * tankMmol, soilSalt: s * tankMmol, concentrateSalt: 0, capturedSalt: 0, turgor: 0.85, carbon: 0.02, leafLight: 0.5 };
}
/* One ordered update of `s` in place: in, irrigate, drain, evaporate, drink, transpire, condense, return, leaves. */
function tick(s, p, light, dt, add, out, limits) {
  var q, k, asked;
  function short(flow, want, got) { if (limits && want - got > 1e-12) limits.push({ flow: flow, asked: want, moved: got }); }
  out.waterIn = 0; out.waterOut = 0; out.saltIn = 0; out.saltOut = 0;
  if (add) {
    asked = add.waterIn || 0; q = Math.min(asked, Math.max(0, p.tankCapacity - s.tank)); short('waterIn', asked, q);
    s.tank += q; out.waterIn = q; k = asked > 0 ? (add.saltIn || 0) * q / asked : (add.saltIn || 0); s.tankSalt += k; out.saltIn = k;
    asked = add.waterOut || 0; q = Math.min(asked, s.tank); short('waterOut', asked, q);
    if (q > 0) { k = s.tankSalt * q / s.tank; s.tankSalt -= k; s.tank -= q; out.waterOut += q; out.saltOut += k; }
  }
  /* Gravity feed: full flow above `head`, weaker as the tank empties. */
  if (!(s.tank > 0)) short('irrigation', p.irrigation * dt, 0);
  asked = p.irrigation * Math.min(1, s.tank / p.head) * dt; q = Math.min(asked, s.tank, Math.max(0, p.soilCapacity - s.soil));
  if (q > 0) { k = s.tankSalt * q / s.tank; s.tank -= q; s.tankSalt -= k; s.soil += q; s.soilSalt += k; }
  short('irrigation', asked, q);
  q = Math.max(0, s.soil - p.fieldCapacity) * (1 - Math.exp(-p.drainage * dt));
  if (q > 0) { k = s.soilSalt * q / s.soil; s.soil -= q; s.soilSalt -= k; s.tank += q; s.tankSalt += k; }
  asked = p.evaporation * p.heat * dt; q = Math.min(asked, s.soil); short('evaporation', asked, q); s.soil -= q; s.vapor += q;
  var factor = uptake({ moisture: Math.min(1, s.soil / p.soilCapacity), salt: s.soil > 0 ? s.soilSalt / s.soil : 0 });
  asked = p.demand * p.heat * (0.1 + 0.9 * light) * factor * dt; q = Math.min(asked, s.soil); short('uptake', asked, q); s.soil -= q; s.plant += q;
  q = s.plant * (1 - Math.exp(-p.leafRate * dt)); s.plant -= q; s.vapor += q;
  q = s.vapor * (1 - Math.exp(-p.condense * dt)); s.vapor -= q; s.condensate += q;
  if (p.connected) {
    k = s.condensate * (1 - p.returned); s.condensate -= k; out.waterOut += k;
    q = Math.min(s.condensate, Math.max(0, p.tankCapacity - s.tank)); short('return', s.condensate, q); s.condensate -= q; s.tank += q;
  } else { out.waterOut += s.condensate; s.condensate = 0; }
  s.turgor += (Math.min(1, factor / FIRM) - s.turgor) * (1 - Math.exp(-dt / 12));
  s.leafLight += (light - s.leafLight) * (1 - Math.exp(-dt / 24));
  asked = carbonFlow(light, Math.min(1, s.turgor / FIRM)) * dt;
  if (asked < -s.carbon) { short('respiration', -asked, s.carbon); asked = -s.carbon; }
  s.carbon += asked;
}
/* Net carbon gain, mol per hour. Respiration never stops. Photosynthesis follows light and slows in a wilted leaf. */
function carbonFlow(light, vigour) { return AREA * (GROSS * light * vigour - DARK) * 3600e-6; }

/* One checked step, for callers that hold their own state. Returns new objects. */
function step(state, params, light, dt, flows) {
  var p = checkParams(params || {}); if (!p.ok) return p;
  var wrong = checkState(state) || W.checkFlows(flows); if (wrong) return wrong;
  if (flows && flows.saltOut) return B.fail('invalid-flow', 'Salt leaves only with water. Set waterOut instead.', { key: 'saltOut' });
  if (!Number.isFinite(light) || light < 0 || light > 1) return B.fail('invalid', 'Light is a share from 0 to 1.');
  if (!Number.isFinite(dt) || dt <= 0 || dt > 3) return B.fail('invalid', 'A step is more than 0 and at most 3 hours.');
  var next = B.clone(state), out = {}, limits = []; tick(next, p.params, light, dt, flows, out, limits);
  return B.done({ state: next, flows: out, limits: limits });
}
/* env: { sun (share of full light by day), lampHours, lamp (share), days: [{ sun, waterIn }...] }.
   The lamp runs from the start of the day for lampHours, and adds to the sun. */
function lightAt(env, hour) {
  var h = hour % 24, d = env.days ? env.days[Math.min(env.days.length - 1, Math.floor(hour / 24))] : null, sun = h < DAY_HOURS ? env.sun * (d ? d.sun : 1) : 0;
  return Math.min(1, sun + (h < (env.lampHours || 0) ? (env.lamp === undefined ? 0.5 : env.lamp) : 0));
}
/* Run a bay. `history` holds every step only when asked. Always returns the balance over the whole run. */
function run(state, params, env, hours, o) {
  var p = checkParams(params || {}), opt = o || {}, dt = opt.dt || 1; if (!p.ok) return p;
  var wrong = checkState(state); if (wrong) return wrong;
  if (!B.isObject(env) || !Number.isFinite(env.sun) || env.sun < 0 || env.sun > 1) return B.fail('invalid', 'Sunlight is a share from 0 to 1.');
  if (env.lampHours !== undefined && !(env.lampHours >= 0 && env.lampHours <= 24)) return B.fail('invalid', 'Lamp time is 0 to 24 hours a day.');
  if (!Number.isFinite(hours) || hours < 0 || hours > 2000 || !(dt > 0 && dt <= 3)) return B.fail('invalid', 'That run length is not supported.');
  // Every supplied day is checked before any step runs, so a bad day can never hide behind a good one or count as "no water".
  if (Math.abs(hours / dt - Math.round(hours / dt)) > 1e-9) return B.fail('invalid', 'The run length must be a whole number of steps.');
  if (env.days !== undefined) {
    if (!Array.isArray(env.days) || !env.days.length) return B.fail('invalid', 'Days must be a list with at least one day.');
    for (var di = 0; di < env.days.length; di++) {
      var dd = env.days[di];
      if (!B.isObject(dd)) return B.fail('invalid', 'Day ' + (di + 1) + ' is not a record.');
      if (dd.sun !== undefined && !(Number.isFinite(dd.sun) && dd.sun >= 0 && dd.sun <= 1)) return B.fail('invalid', 'Day ' + (di + 1) + ' sunlight is a share from 0 to 1.');
      if ('waterIn' in dd && !Number.isFinite(dd.waterIn)) return Object.assign(B.fail('invalid-flow', 'Boundary flow waterIn on day ' + (di + 1) + ' is not a finite number.'), { key: 'waterIn' });
      if ('waterIn' in dd && dd.waterIn < 0) return Object.assign(B.fail('invalid-flow', 'Boundary flow waterIn on day ' + (di + 1) + ' is negative.'), { key: 'waterIn' });
    }
  }
  var s = B.clone(state), out = {}, total = { waterIn: 0, waterOut: 0, saltIn: 0, saltOut: 0 }, limits = [], from = opt.from || 0, history = opt.history ? [{ state: B.clone(s), flows: {} }] : null;
  var daily = [], low = { turgor: s.turgor, tank: s.tank }, n = Math.round(hours / dt), gate = opt.gate, mark = B.clone(s);
  for (var i = 0; i < n; i++) {
    var hour = from + i * dt, light = lightAt(env, hour), day = env.days ? env.days[Math.min(env.days.length - 1, Math.floor(hour / 24))] : null, l = [];
    if (gate) light = gate(hour, light, dt);
    var win = 0, t0 = hour, t1 = hour + dt, dj, dEnd; /* a step that crosses midnight takes each day's share */
    if (env.days) { while (t0 < t1 - 1e-12) { dj = Math.floor(t0 / 24 + 1e-12); dEnd = Math.min(t1, (dj + 1) * 24); win += (env.days[Math.min(env.days.length - 1, dj)].waterIn || 0) * (dEnd - t0) / 24; t0 = dEnd; } }
    tick(s, p.params, light, dt, win > 0 ? { waterIn: win } : null, out, l);
    for (var f in total) total[f] += out[f];
    if (l.length && limits.length < 40) limits.push({ hour: hour, limited: l });
    if (s.turgor < low.turgor) low.turgor = s.turgor; if (s.tank < low.tank) low.tank = s.tank;
    if (history) history.push({ state: B.clone(s), flows: Object.assign({}, out), light: light });
    if ((i + 1) % Math.round(24 / dt) === 0 || i === n - 1) { daily.push({ hour: hour + dt, tank: s.tank, tankChange: s.tank - mark.tank, carbonChange: s.carbon - mark.carbon, turgor: s.turgor, rootSalt: s.soil > 0 ? s.soilSalt / s.soil : null, moisture: s.soil / p.params.soilCapacity }); mark = B.clone(s); }
  }
  var b = W.balance(state, s, total); if (!b.ok) return b;
  return B.done({ state: s, flows: total, limits: limits, daily: daily, lowest: low, history: history });
}
function appearance(s) { return s.turgor < WILTED ? 'wilted' : s.leafLight < PALE ? 'pale and stretched' : 'firm and green'; }

/* The story's bay. water: treated | filtered | cloudy. drain: open | closed. */
var WATER_KINDS = { treated: 2, filtered: 40, cloudy: 2 };
function checkConfig(c) {
  if (!B.isObject(c) || !B.has(SITES, c.site)) return B.fail('invalid', 'Choose the ridge or the basin.');
  if (!B.has(WATER_KINDS, c.water)) return B.fail('no-water', 'Fill the tank before a run.');
  if (['open', 'closed'].indexOf(c.drain) < 0 || typeof c.connected !== 'boolean') return B.fail('invalid', 'The drain or the hose setting is not usable.');
  return Number.isInteger(c.lampHours) && c.lampHours >= 0 && c.lampHours <= 14 ? null : B.fail('invalid', 'Lamp time is 0 to 14 whole hours a day.');
}
/* Two day/night cycles, then each check with the reading behind it. */
function preview(c) {
  var wrong = checkConfig(c); if (wrong) return wrong;
  var site = SITES[c.site], p = { heat: site.heat, condense: site.condense, connected: c.connected, drainage: c.drain === 'open' ? DEFAULTS.drainage : 0, irrigation: DEFAULTS.irrigation * (c.water === 'cloudy' ? 0.1 : 1) };
  var r = run(start(10, WATER_KINDS[c.water]), p, { sun: site.light, lampHours: c.lampHours }, 48); if (!r.ok) return r;
  var last = r.daily[1], checks = [
    { id: 'leaves', label: 'Leaf firmness', value: B.round(100 * last.turgor, 0), unit: '%', ok: last.turgor >= FIRM, look: 'root moisture, root air and root-water salt' },
    { id: 'carbon', label: 'Carbon gained in the second day and night', value: B.round(1000 * last.carbonChange, 2), unit: 'mmol', ok: last.carbonChange > 0, look: 'light over the full cycle and leaf firmness' },
    { id: 'salt', label: 'Salt in the root water', value: B.round(last.rootSalt || 0, 1), unit: 'mmol/L', ok: last.rootSalt !== null && last.rootSalt <= SALT_LIMIT, look: 'the water record' },
    { id: 'moisture', label: 'Root-zone moisture', value: B.round(100 * last.moisture, 0), unit: '%', ok: last.moisture >= 0.3 && last.moisture <= 0.85, look: last.moisture > 0.85 ? 'the drain' : 'the drip line' },
    { id: 'loss', label: 'Water that left the bay', value: B.round(r.flows.waterOut, 2), unit: 'L', ok: r.flows.waterOut <= 1e-9, look: 'the return hose' }];
  return B.done({ viable: checks.every(function (x) { return x.ok; }), checks: checks, appearance: appearance(r.state), daily: r.daily, flows: r.flows, state: r.state, limits: r.limits,
    note: 'A short test under these conditions. It does not promise a permanent balance: even with every drop returned, salt keeps moving from the tank to the root zone.' });
}

/* Gas exchange of a seedling over a day, mol CO2 taken up (positive) or released (negative). One O2 per CO2. */
function gasDay(o) {
  var bad = B.badAmount(o, ['light', 'area', 'gross', 'dark', 'dayHours']); if (bad) return B.fail('invalid', 'Gas input ' + bad.key + ' ' + bad.why + '.', { key: bad.key });
  if (o.light === undefined || o.light > 1) return B.fail('invalid', 'Light is a share from 0 to 1.');
  var area = o.area === undefined ? AREA : o.area, gross = o.gross === undefined ? GROSS : o.gross, dark = o.dark === undefined ? DARK : o.dark, h = o.dayHours === undefined ? DAY_HOURS : o.dayHours;
  if (h > 24) return B.fail('invalid', 'A day has at most 24 hours of light here.');
  var day = area * (gross * o.light - dark) * h * 3600e-6, night = -area * dark * (24 - h) * 3600e-6;
  return B.done({ day: day, night: night, full: day + night, oxygen: day + night, positive: day + night > 0, breakEvenLight: gross > 0 && h > 0 ? dark * 24 / (gross * h) : null });
}
/* Sealed air: every mole of CO2 taken up is a mole of O2 released and a mole of carbon in the plant. */
function airStep(air, light, hours) {
  var bad = B.badAmount(air, ['co2', 'o2', 'plantCarbon']); if (bad || air.co2 === undefined || air.o2 === undefined || air.plantCarbon === undefined) return B.fail('invalid', 'The air record is not usable.');
  if (!Number.isFinite(light) || light < 0 || light > 1 || !Number.isFinite(hours) || hours < 0) return B.fail('invalid', 'Light is a share from 0 to 1 and time is zero or more.');
  var asked = carbonFlow(light, 1) * hours, moved = asked >= 0 ? Math.min(asked, air.co2) : -Math.min(-asked, air.o2, air.plantCarbon);
  return B.done({ air: { co2: air.co2 - moved, o2: air.o2 + moved, plantCarbon: air.plantCarbon + moved }, limited: Math.abs(asked - moved) > 1e-15 ? { asked: asked, moved: moved } : null });
}
return { DAY_HOURS: DAY_HOURS, FIRM: FIRM, WILTED: WILTED, SALT_LIMIT: SALT_LIMIT, PALE: PALE, DEFAULTS: DEFAULTS, SITES: SITES, WATER_KINDS: WATER_KINDS, STATE: STATE,
  uptake: uptake, start: start, step: step, run: run, lightAt: lightAt, appearance: appearance, checkConfig: checkConfig, preview: preview, gasDay: gasDay, airStep: airStep, carbonFlow: carbonFlow, _tick: tick };
});
