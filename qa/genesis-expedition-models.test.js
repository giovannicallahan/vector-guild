/* CC-05 models: power, rescue, transit, water, habitat, season. Each generator is re-solved here by a separate solver,
   and by the CC-03 oracles where one exists. Usage: node qa/genesis-expedition-models.test.js [--draws=N] */
'use strict';
const path = require('node:path'), assert = require('node:assert/strict');
const G = require('../game/genesis/expedition'), ref = n => require(path.join(__dirname, 'genesis-reference/science-' + n + '.js'));
const oracle = { rescue: ref('rescue'), transit: ref('transit'), water: ref('water'), plants: ref('plants'), power: ref('power') };
const brief = require('./fixtures/genesis-expedition/brief.json'), flowsFile = require('./fixtures/genesis-expedition/bad-flows.json');
const DRAWS = Number((process.argv.find(a => a.startsWith('--draws=')) || '--draws=10000').slice(8));
const { Power, Rescue, Transit, Water, Habitat, Season, Base } = G;
let count = 0; const test = (name, fn) => { const say = fn(); count++; console.log('ok   ' + name + (say ? ': ' + say : '')); };
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what || ''} got ${a}, want ${b} ± ${tol}`);
const each = f => { for (let i = 0; i < DRAWS; i++) f(i * 7 + 1, i); };

/* ---- brief fixtures ---- */
test('brief power fixture: six units, 2 + 3 + 4, recall frees three', () => {
  const K = Power.KESTREL, u = brief.power.units, W = Power.UNIT_W;
  assert.deepEqual([K.capacityW, K.loads.radio, K.loads.droneBay, K.loads.telescope].map(x => x / W), [u.available, u.radio, u.droneBay, u.telescope]);
  assert.equal(Power.judge(K, brief.power.opensRescue).spareW, W);
  assert.equal(Power.preview(K, ['radio', 'telescope']).spareW, 0, 'exactly full is allowed');
  for (const row of oracle.power.table()) { const p = Power.preview(K, row.on); assert.equal(p.ok, row.valid); assert.equal(p.usedW, row.used * W); if (!row.valid) { assert.equal(p.code, 'overload'); assert.ok(p.fixes.length); } }
  assert.equal(Power.settings(K).length, 6);
  assert.equal(Power.preview(K, ['radio', 'lifeSupport']).code, 'life-support');
  assert.equal(Power.preview(K, ['radio', 'radio']).code, 'duplicate-load'); assert.equal(Power.preview(K, ['constructor']).code, 'unknown-load');
});
test('brief rescue fixture: (10, 4) m, (2.5, 1) m/s, 4.47 m', () => {
  const F = Rescue.FIXTURE, b = brief.rescue; assert.deepEqual([F.kite, F.vale, F.drift, F.t], [b.kite, b.vale, b.drift, b.seconds]);
  const hit = Rescue.evaluate(F, b.velocity), stale = Rescue.evaluate(F, [1.5, 0.5]);
  assert.deepEqual(hit.vale, b.valeThen); assert.ok(hit.hit && hit.miss === 0); assert.deepEqual(Rescue.required(F), b.velocity);
  assert.ok(!stale.hit && stale.aimedAtOldPosition); assert.equal(stale.missText, b.staleAimMissMetres + ' m'); near(stale.miss, Math.sqrt(20), 1e-12);
  assert.equal(Rescue.TOLERANCE, b.toleranceMetres);
});
test('brief transit fixtures: 20%, 10% and 30% radius give 4%, 1% and 9% dips', () => {
  for (const [r, dip] of Object.entries(brief.transit.radiusPercentToDipPercent)) { near(100 * Transit.blocked(r / 100, 0), dip, 1e-12); assert.ok(Transit.judgeFit({ dip: dip / 100, uncertainty: 0.0005 }, r / 100).fits); }
  near(Transit.blocked(0.1, 0.4) / Transit.blocked(0.2, 0.4), 0.25, 1e-12, 'half the radius blocks a quarter');
});

/* ---- power ---- */
test('power generator', () => {
  let least = 9; each(seed => {
    const c = Power.draw(seed), names = Object.keys(c.loads); let right = [];
    for (let m = 0; m < 1 << names.length; m++) { const on = names.filter((_, i) => m >> i & 1), w = on.reduce((n, k) => n + c.loads[k], 0), fits = w <= c.capacityW, good = fits && c.goal.every(k => on.includes(k)); assert.equal(Power.judge(c, on).ok, good); if (good) right.push(on); }
    assert.ok(right.length >= 2 && !right.some(on => on.length === names.length) && names.every(k => c.loads[k] <= c.capacityW)); least = Math.min(least, right.length);
    assert.deepEqual(Power.draw(seed), c);
  });
  return `${DRAWS} draws, every setting enumerated, at least ${least} right settings each`;
});
test('power energy reports a shortfall and never a negative store', () => {
  const e = Power.energy(Power.KESTREL, ['radio', 'droneBay'], 3, 1000); assert.deepEqual([e.askedWh, e.usedWh, e.leftWh, e.shortfallWh, e.hoursCovered], [1500, 1000, 0, 500, 2]);
  for (const bad of [NaN, -1, Infinity]) { assert.equal(Power.energy(Power.KESTREL, [], bad, 1).ok, false); assert.equal(Power.energy(Power.KESTREL, [], 1, bad).ok, false); }
});

/* ---- rescue ---- */
test('rescue generator: every kind, exactly solvable, all answers enumerated', () => {
  const kinds = {}; let settings = 0;
  each((seed, i) => {
    const c = Rescue.draw(seed, i % 2 ? undefined : Rescue.KINDS[i / 2 % 6]); kinds[c.kind] = (kinds[c.kind] || 0) + 1;
    const own = [], n = Math.round(c.max / c.step);
    for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) {
      const u = [a * c.step, b * c.step]; if (Math.hypot(...u) > c.max + 1e-9) continue; settings++;
      const gap = Math.hypot(c.vale[0] - c.kite[0] + (c.drift[0] - u[0]) * c.t, c.vale[1] - c.kite[1] + (c.drift[1] - u[1]) * c.t);
      if (gap <= 0.5 + 1e-9) own.push(u);
      if (i < 500) assert.equal(Rescue.evaluate(c, u).hit, oracle.rescue.caught(c.kite, u, c.vale, c.drift, c.t));
    }
    const mine = Rescue.solutions(c).map(String).sort(), ref = oracle.rescue.solutions(c.kite, c.vale, c.drift, c.t, { step: c.step, max: c.max }).map(u => u.map(x => Base.round(x, 6))).map(String).sort();
    assert.deepEqual(mine, own.map(u => u.map(x => Base.round(x, 6))).map(String).sort()); assert.deepEqual(mine, ref); assert.equal(own.length, 1, 'one grid answer');
    assert.equal(Rescue.evaluate(c, own[0]).miss < 1e-9, true); assert.ok(own[0].some(x => x !== 0));
    if (c.kind === 'stationary') assert.deepEqual(c.drift, [0, 0]); else assert.ok(oracle.rescue.miss(c.kite, c.vale.map((x, j) => (x - c.kite[j]) / c.t), c.vale, c.drift, c.t) > 0.5, 'aiming at her old position misses');
    if (c.kind === 'one-axis') assert.ok(c.vale[1] === 0 && c.drift[1] === 0); if (c.kind === 'reversed') assert.ok(own[0][0] * c.drift[0] + own[0][1] * c.drift[1] < 0); if (c.kind === 'fractional') assert.ok(c.drift.some(x => x * 4 % 1 !== 0));
  });
  assert.equal(Object.keys(kinds).length, 6); return `${DRAWS} draws, ${settings} settings, ${JSON.stringify(kinds)}`;
});
test('rescue boundary: 0.5 m counts, rounding never rejects it, 0.504 m is not shown as 0.50 (S11)', () => {
  let bare = 0, n = 0; for (let x = 0; x <= 200; x++) for (let y = 0; y <= 200; y++) { const c = { kite: [0, 0], vale: [(x + 3) / 10, (y + 4) / 10], drift: [0, 0], t: 1, max: 40, step: 0.1 }, r = Rescue.evaluate(c, [x / 10, y / 10]); n++; assert.ok(r.hit); if (r.miss > 0.5) bare++; }
  assert.ok(bare > 0); const r = Rescue.evaluate({ kite: [0, 0], vale: [0.504, 0], drift: [0, 0], t: 1, max: 3, step: 0.5 }, [0, 0]); assert.ok(!r.hit); assert.equal(r.missText, 'just over 0.50 m');
  for (const u of [[NaN, 1], [1], null, ['1', 2], [Infinity, 0]]) assert.equal(Rescue.evaluate(Rescue.FIXTURE, u).ok, false); assert.equal(Rescue.evaluate(Rescue.FIXTURE, [3, 1]).code, 'too-fast');
  return `${n} exact contacts accepted; a bare <= 0.5 would reject ${bare}`;
});

/* ---- transit ---- */
test('transit depth matches the CC-03 strip integral', () => {
  let worst = 0; const r = Base.stream(5, 'qa'); for (let i = 0; i < 3000; i++) { const k = r.range(0.03, 0.6), d = r.range(0, 1.7); worst = Math.max(worst, Math.abs(Transit.blocked(k, d) - oracle.transit.blocked(k, d))); }
  assert.ok(worst < 2e-6); for (const k of [0.05, 0.2, 0.5]) for (const e of [1 - k, 1 + k]) near(Transit.blocked(k, e - 1e-9), Transit.blocked(k, e + 1e-9), 1e-4); return 'worst difference ' + worst.toExponential(1);
});
test('contact times, with both tangent cases', () => {
  const r = Base.stream(6, 'qa'); for (let i = 0; i < DRAWS; i++) {
    const k = r.range(0.02, 0.6), b = r.range(0, 1.7), v = r.range(0.2, 3), mine = Transit.contacts(k, b, v), ref = oracle.transit.contacts(k, b, v);
    for (const x of ['first', 'second', 'third', 'fourth']) if (ref[x] === null) assert.equal(mine[x], null); else near(mine[x], ref[x], 1e-9); assert.equal(mine.everFull, ref.full); assert.equal(mine.kind === 'none', ref.none);
  }
  for (const [k, b] of [[0.2, 0.8], [0.1, 0.9], [0.3, 0.7], [0.25, 0.75], [0.35, 0.65]]) { const c = Transit.contacts(k, b); assert.equal(c.kind, 'inner-touch'); assert.deepEqual([c.second, c.third, c.fullDuration, c.everFull], [0, 0, 0, true]); near(c.maxBlocked, k * k, 1e-12); assert.ok(c.first < 0 && c.fourth > 0); }
  const p = Transit.contacts(0.2, 0.81); assert.deepEqual([p.kind, p.second, p.third, p.fullDuration, p.everFull], ['partial', null, null, null, false]); assert.ok(p.maxBlocked < 0.04);
  const o = Transit.contacts(0.2, 1.2); assert.deepEqual([o.kind, o.first, o.fourth, o.maxBlocked, o.second], ['outer-touch', 0, 0, 0, null]); assert.equal(Transit.contacts(0.2, 1.3).kind, 'none');
  near(Transit.contacts(0.2, 0).first, -1.2, 1e-12); near(Transit.contacts(0.2, 0).second, -0.8, 1e-12); for (const bad of [[0, 0], [1, 0], [NaN, 0], [0.2, -1], [0.2, NaN], [0.2, 0, 0]]) assert.equal(Transit.contacts(...bad).ok, false);
});
test('transit generator: readings honour their uncertainty, unclear cases are answered "cannot resolve"', () => {
  const seen = {}; each(seed => {
    const c = Transit.draw(seed), truth = c.truth || [c.truthPercent / 100]; assert.deepEqual(Transit.draw(seed), c); assert.equal(c.label, 'Simulation values');
    c.readings.forEach((x, i) => assert.ok(Math.abs(x.dip - truth[i] ** 2) <= x.uncertainty + 1e-12, 'noise bound'));
    let want; if (c.kind === 'fit') { const x = c.readings[0]; want = []; for (let p = 1; p <= 50; p++) if (Math.abs(p * p / 1e4 - x.dip) <= x.uncertainty + 1e-9) want.push(p); assert.deepEqual(c.answers, want); assert.ok(want.includes(c.truthPercent)); for (let p = 1; p <= 50; p++) assert.equal(Transit.judge(c, p / 100).fits, want.includes(p)); want = 'fit'; }
    else { const [a, b] = c.readings; if (c.kind === 'compare') want = a.dip - a.uncertainty > b.dip + b.uncertainty + 1e-9 ? 'first' : b.dip - b.uncertainty > a.dip + a.uncertainty + 1e-9 ? 'second' : 'cannot-resolve'; else want = a.dip > a.uncertainty + 1e-9 ? 'dip' : 'cannot-resolve';
      for (const x of ['first', 'second', 'dip', 'cannot-resolve']) assert.equal(Transit.judge(c, x).fits, x === want); if (want === 'first') assert.ok(truth[0] > truth[1]); if (want === 'second') assert.ok(truth[1] > truth[0]); if (want === 'dip') assert.ok(truth[0] > 0); }
    seen[c.kind + ' ' + want] = (seen[c.kind + ' ' + want] || 0) + 1;
  }); assert.equal(Object.keys(seen).length, 6); return `${DRAWS} draws ${JSON.stringify(seen)}`;
});
test('radius range and light curve', () => {
  const r = Transit.radiusRange(0.04, 0.01); near(r.low, Math.sqrt(0.03), 1e-12); near(r.high, Math.sqrt(0.05), 1e-12); assert.ok(r.resolved && !Transit.radiusRange(0.002, 0.003).resolved);
  const c = Transit.curve({ k: 0.2, b: 0.3, seed: 4, uncertainty: 0.003, count: 60 }), d = Transit.curve({ k: 0.2, b: 0.3, seed: 4, uncertainty: 0.003, count: 60, instrument: 'vale' }); assert.ok(c.points.every(p => Math.abs(1 - p.light - oracle.transit.blocked(0.2, Math.hypot(p.x, 0.3))) <= 0.003 + 1e-6)); assert.notDeepEqual(c.points, d.points);
});

/* ---- water ---- */
test('boundary flows from the CC-03 review are validated at entry', () => {
  const live = x => x === 'NaN' ? NaN : x === 'Infinity' ? Infinity : x;
  for (const c of flowsFile.cases) {
    const flows = Object.fromEntries(Object.entries(c.flows).map(([k, v]) => [k, live(v)])); assert.equal(Water.balance(c.before, c.after, flows).ok, c.ok, c.name);
    assert.equal(Water.checkHistory([{ state: c.before }, { state: c.after, flows }]).ok, c.ok, c.name);
    if (!c.ok && c.name !== 'an undeclared leak') { assert.equal(Water.balance(c.before, c.after, flows).code, 'invalid-flow'); assert.equal(Habitat.step(Habitat.start(10, 2), {}, 1, 1, flows).code, 'invalid-flow'); }
  }
  assert.equal(oracle.water.audit([{ state: { tank: 1 } }, { state: { tank: 1 }, flows: { waterOut: NaN } }]).length, 0, 'the reference audit alone misses this one'); return flowsFile.cases.length + ' cases';
});
test('treatment: particles stop at the filter, salt goes with the water, everything is accounted for', () => {
  const r = Base.stream(9, 'qa'); for (let i = 0; i < DRAWS; i++) {
    const s = { litres: r.range(0.1, 20), grit: r.range(0, 5000), salt: r.range(0, 900) }, f = Water.filter(s), tot = (k, ...a) => a.reduce((n, x) => n + x[k], 0); assert.equal(f.product.salt, s.salt); near(tot('grit', f.product, f.captured), s.grit, 1e-9 * Math.max(1, s.grit));
    const a = r.range(0.05, 0.95), j = r.next(), clean = { ...s, grit: 0 }, d = Water.desalinate(clean, a, j), o = oracle.water.desalinate(s.litres, s.salt / s.litres, a, j); near(d.product.salt / d.product.litres, o.productConc, 1e-9 * Math.max(1, o.productConc)); near(d.concentrate.salt / d.concentrate.litres, o.concentrateConc, 1e-9 * Math.max(1, o.concentrateConc)); near(tot('salt', d.product, d.concentrate), s.salt, 1e-9 * Math.max(1, s.salt)); near(tot('litres', d.product, d.concentrate), s.litres, 1e-9 * Math.max(1, s.litres));
    const e = Water.evaporate(s, s.litres * r.range(0, 0.9)), w = Water.dilute(e.product, e.vapor.litres); assert.equal(e.product.salt, s.salt); assert.ok(Water.concentration(e.product) >= Water.concentration(s) - 1e-12); near(Water.concentration(w.product), Water.concentration(s), 1e-9 * Math.max(1, Water.concentration(s)));
  }
  const d = Water.desalinate({ litres: 10, grit: 0, salt: 400 }); near(d.product.litres, 6, 1e-12); near(Water.concentration(d.product), 2, 1e-9); near(Water.concentration(d.concentrate), 97, 1e-9);
  assert.equal(Water.desalinate({ litres: 1, grit: 100, salt: 1 }).code, 'grit-blocks-membrane'); assert.equal(Water.evaporate({ litres: 1, grit: 0, salt: 1 }, 1).code, 'dry'); near(Water.concentration(Water.mix({ litres: 2, grit: 0, salt: 20 }, { litres: 3, grit: 0, salt: 60 }).product), 16, 1e-12); near(Water.conductivity(10, 35) / Water.conductivity(10, 15), 1.5, 1e-12);
  for (const bad of [{ litres: 0, grit: 0, salt: 0 }, { litres: 1, grit: -1, salt: 0 }, { litres: NaN, grit: 0, salt: 0 }, null, { litres: 1 }]) for (const f of [Water.filter, Water.desalinate, x => Water.dilute(x, 1), x => Water.mix(x, x)]) assert.equal(f(bad).ok, false);
});

/* ---- habitat: a second implementation written from CC-05-MODELS.md ---- */
function reference(s0, p0, light, hours, dt, env) {
  const p = { ...Habitat.DEFAULTS, ...p0 }, x = { ...s0 }, low = { tank: x.tank, turgor: x.turgor }, lin = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a))), flow = [0, 0], shift = (a, b, q, salty) => { const c = salty && x[a] > 0 ? x[a + 'Salt'] / x[a] : 0; x[a] -= q; x[b] += q; if (salty) { x[a + 'Salt'] -= c * q; x[b + 'Salt'] += c * q; } };
  for (let h = 0; h < hours - 1e-9; h += dt) {
    if (env) { const e = env(h); p.heat = e.heat; x.tank += e.topUp; } const L = light(h); shift('tank', 'soil', Math.min(p.irrigation * Math.min(1, x.tank / p.head) * dt, x.tank, Math.max(0, p.soilCapacity - x.soil)), true);
    if (x.soil > p.fieldCapacity) shift('soil', 'tank', (x.soil - p.fieldCapacity) * (1 - Math.exp(-p.drainage * dt)), true);
    shift('soil', 'vapor', Math.min(x.soil, p.evaporation * p.heat * dt)); const m = Math.min(1, x.soil / p.soilCapacity), u = lin(m, 0.1, 0.35) * lin(1 - m, 0.05, 0.3) * (1 - lin(x.soil > 0 ? x.soilSalt / x.soil : 0, 15, 45));
    shift('soil', 'plant', Math.min(x.soil, p.demand * p.heat * (0.1 + 0.9 * L) * u * dt)); shift('plant', 'vapor', x.plant * (1 - Math.exp(-p.leafRate * dt))); shift('vapor', 'condensate', x.vapor * (1 - Math.exp(-p.condense * dt)));
    if (p.connected) { const lost = x.condensate * (1 - p.returned); flow[1] += lost; x.condensate -= lost; shift('condensate', 'tank', Math.min(x.condensate, Math.max(0, p.tankCapacity - x.tank))); } else { flow[1] += x.condensate; x.condensate = 0; }
    x.turgor = Math.min(1, u / 0.6) + (x.turgor - Math.min(1, u / 0.6)) * Math.exp(-dt / 12); x.leafLight = L + (x.leafLight - L) * Math.exp(-dt / 24); x.carbon = Math.max(0, x.carbon + 0.01 * (10 * L * Math.min(1, x.turgor / 0.6) - 1) * 0.0036 * dt); low.tank = Math.min(low.tank, x.tank); low.turgor = Math.min(low.turgor, x.turgor);
  }
  return { x, out: flow[1], low };
}
const draws = n => { const r = Base.stream(n, 'qa-bay'); return { p: { irrigation: r.range(0, 1), head: r.range(1, 12), drainage: r.chance(0.3) ? 0 : r.range(0, 1), demand: r.range(0, 1.5), heat: r.range(0.3, 2), condense: r.range(0.05, 1), connected: r.chance(0.6), returned: r.range(0.4, 1), evaporation: r.range(0, 0.1) }, s: Habitat.start(r.range(0, 18), r.range(0, 60), r.range(0, 5)), sun: r.next(), lamp: r.int(0, 14), dt: r.pick([0.5, 1, 2]) }; };
test('habitat run: a step that crosses midnight gives each day its own share of water (CX r02 note)', () => {
  const s = Habitat.start(0, 0, 3), days = [{ sun: 1, waterIn: 2.4 }, { sun: 1, waterIn: 0 }, { sun: 1, waterIn: 0 }];
  for (const dt of [1, 2.5, 0.5]) { const r = Habitat.run(s, {}, { sun: 1, days }, 50, { dt }); assert.equal(r.ok, true); near(r.flows.waterIn, 2.4, 1e-9, 'dt ' + dt); }
});
test('habitat run: every daily amount is checked first (CX draft note), and partial steps are refused', () => {
  const s = Habitat.start(10, 0, 3);
  for (const days of [[{ sun: 1, waterIn: NaN }], [{ sun: 1, waterIn: null }], [{ sun: 1, waterIn: Infinity }], [{ sun: 1, waterIn: 1 }, { sun: 1, waterIn: -1 }], [{ sun: 1, waterIn: 1 }, { sun: 1, waterIn: NaN }], [{ sun: 2 }], [null], [], 'x']) assert.equal(Habitat.run(s, {}, { sun: 1, days }, 48).ok, false, JSON.stringify(days));
  assert.equal(Habitat.run(s, {}, { sun: 1, days: [{ sun: 1, waterIn: 1 }, { sun: 1, waterIn: NaN }] }, 24).ok, false, 'a bad later day is refused even when the run ends before it');
  assert.equal(Habitat.run(s, {}, { sun: 1 }, 1.5).ok, false); assert.equal(Habitat.run(s, {}, { sun: 1 }, 1.5, { dt: 0.5 }).ok, true);
  assert.equal(Habitat.run(s, {}, { sun: 1, days: [{ sun: 1 }, { sun: 0.5, waterIn: 0 }] }, 48).ok, true);
});
test('habitat: 1e-9 balance, no negative or NaN store, CC-03 audit clean, second implementation agrees', () => {
  const n = Math.max(500, DRAWS / 10); let limited = 0, steps = 0;
  for (let i = 0; i < n; i++) {
    const d = draws(i), r = Habitat.run(d.s, d.p, { sun: d.sun, lampHours: d.lamp }, 72, { dt: d.dt, history: true }); assert.ok(r.ok, r.reason); steps += r.history.length - 1;
    assert.deepEqual(oracle.water.audit(r.history), []); assert.ok(Water.checkHistory(r.history).ok); for (const h of r.history) for (const k of Habitat.STATE) assert.ok(Number.isFinite(h.state[k]) && h.state[k] >= 0, k);
    const again = reference(d.s, d.p, h => Math.min(1, (h % 24 < 14 ? d.sun : 0) + (h % 24 < d.lamp ? 0.5 : 0)), 72, d.dt); for (const k of Habitat.STATE) near(r.state[k], again.x[k] === undefined ? 0 : again.x[k], 1e-6 * Math.max(1, Math.abs(again.x[k] || 0)), k); near(r.flows.waterOut, again.out, 1e-6); if (r.limits.length) limited++;
  }
  assert.ok(limited > 0); return `${n} random bays, ${steps} steps, ${limited} reported a limited flow`;
});
test('habitat: limited flows are reported with what was asked and what moved', () => {
  const r = Habitat.step(Habitat.start(0.05, 2), { irrigation: 1, head: 0.01 }, 1, 1, { waterOut: 0.5 }); assert.deepEqual(r.limits.map(l => l.flow).slice(0, 2), ['waterOut', 'irrigation']); near(r.limits[0].moved, 0.05, 1e-12); assert.equal(r.limits[0].asked, 0.5); near(r.flows.saltOut, 0.1, 1e-12);
  const over = Habitat.step(Habitat.start(19.9, 2), {}, 1, 1, { waterIn: 5, saltIn: 10 }); assert.ok(over.limits.some(l => l.flow === 'waterIn' && Math.abs(l.moved - 0.1) < 1e-9)); near(over.flows.saltIn, 0.2, 1e-9);
  for (const [s, p, l, dt] of [[{ ...Habitat.start(1, 1), soil: NaN }, {}, 1, 1], [{ ...Habitat.start(1, 1), tankSalt: -1 }, {}, 1, 1], [Habitat.start(1, 1), { demand: NaN }, 1, 1], [Habitat.start(1, 1), { demand: -1 }, 1, 1], [Habitat.start(1, 1), { typo: 1 }, 1, 1], [Habitat.start(1, 1), {}, NaN, 1], [Habitat.start(1, 1), {}, 1.1, 1], [Habitat.start(1, 1), {}, 1, NaN], [Habitat.start(1, 1), {}, 1, 0]]) assert.equal(Habitat.step(s, p, l, dt).ok, false);
});
test('uptake passes the CC-03 direction checks; drought and waterlogging look alike and read apart', () => {
  assert.deepEqual(oracle.plants.judgeUptake(Habitat.uptake), []);
  const dry = Habitat.run(Habitat.start(0, 2, 0.8), { evaporation: 0.01 }, { sun: 0.9 }, 72), wet = Habitat.run(Habitat.start(10, 2), { drainage: 0 }, { sun: 0.9 }, 72); assert.equal(Habitat.appearance(dry.state), 'wilted'); assert.equal(Habitat.appearance(wet.state), 'wilted'); assert.ok(dry.state.soil < 1 && wet.state.soil > 4.9);
  const more = (s, p) => Habitat.run(s, p, { sun: 0.9 }, 48).state.turgor; assert.ok(more({ ...dry.state, tank: 8, tankSalt: 16 }, {}) > 0.6, 'water revives the dry one'); assert.ok(more(wet.state, { drainage: 0, irrigation: 0.5 }) < 0.1, 'more water does not revive the wet one'); assert.ok(more(wet.state, {}) > 0.6, 'drainage does');
});
test('S6: low light stops growth and stretches shoots without wilting', () => { const r = Habitat.run(Habitat.start(10, 2), {}, { sun: 0.08 }, 96); assert.equal(Habitat.appearance(r.state), 'pale and stretched'); assert.ok(r.state.turgor > 0.9 && r.daily[3].carbonChange < 0); });
test('S7: a site changes the bay only through light and heat', () => { assert.deepEqual(Object.keys(Habitat.SITES.ridge).sort(), ['condense', 'heat', 'light', 'why']); assert.match(Habitat.SITES.ridge.why, /outside stays outside/); });
test('S10: a closed water loop still moves salt to the root zone, and an open one concentrates it', () => {
  const p = c => Habitat.run(Habitat.start(10, 4), { connected: c }, { sun: 0.9 }, 48), shut = p(true), open = p(false), conc = s => (s.tankSalt + s.soilSalt) / (s.tank + s.soil); assert.equal(shut.flows.waterOut, 0); assert.ok(shut.state.soilSalt > 12 && shut.state.tankSalt < 40); near(shut.state.soilSalt + shut.state.tankSalt, 52, 1e-9); assert.ok(open.flows.waterOut > 1 && open.flows.saltOut === 0 && conc(open.state) > 52 / 13);
  assert.match(Habitat.preview({ site: 'ridge', water: 'treated', drain: 'open', connected: true, lampHours: 0 }).note, /salt keeps moving/); return `root-zone salt 12 -> ${shut.state.soilSalt.toFixed(1)} of 52 mmol in two days`;
});
test('gas exchange over a full day, and conserved gas in sealed air', () => {
  const g = Habitat.gasDay({ light: 1 }); near(g.full, oracle.plants.net(0.01, 10, 1, 14), 1e-15); near(g.breakEvenLight, oracle.plants.breakEven(10, 1, 14), 1e-12); assert.ok(g.night < 0 && Habitat.gasDay({ light: 0.15 }).day > 0 && !Habitat.gasDay({ light: 0.15 }).positive, 'good by day, losing over the cycle');
  for (const bad of [{}, { light: NaN }, { light: -1 }, { light: 2 }, { light: 1, dayHours: 25 }, { light: 1, area: Infinity }]) assert.equal(Habitat.gasDay(bad).ok, false);
  let a = { co2: 0.002, o2: 0.4, plantCarbon: 0.001 }, hit = 0; for (let i = 0; i < 500; i++) { const r = Habitat.airStep(a, i % 24 < 14 ? 1 : 0, 1); if (r.limited) hit++; near(r.air.co2 + r.air.o2, 0.402, 1e-12); near(r.air.co2 + r.air.plantCarbon, 0.003, 1e-12); assert.ok(Object.values(r.air).every(x => x >= 0)); a = r.air; } assert.ok(hit > 0);
});
test('both story sites have several simple viable settings, and every fault is traced to a reading', () => {
  const out = []; for (const site of brief.habitat.sites) { let ok = 0; for (const water of ['treated', 'filtered', 'cloudy']) for (const drain of ['open', 'closed']) for (const connected of [true, false]) for (const lampHours of [0, 2, 4, 6, 8, 10, 12, 14]) { const r = Habitat.preview({ site, water, drain, connected, lampHours }), good = water === 'treated' && drain === 'open' && connected; if (r.viable) ok++; assert.ok(!r.viable || good); assert.ok(!good || r.viable); if (!r.viable) assert.ok(r.checks.some(c => !c.ok && c.look)); } out.push(site + ' ' + ok); } return out.join(', ');
});

/* ---- season ---- */
/* The battery first, then the bay with the light the battery could pay for. */
function seasonAgain(c, p) {
  const K = Season.CONSTANTS, cap = c.batteryWh, light = []; let wh = cap, lowWh = cap, short = 0;
  for (let h = 0; h < c.days.length * 24; h += 2) {
    const d = c.days[Math.floor(h / 24)], up = h % 24 < 14; if (up) wh = Math.min(cap, wh + c.solarW * d.sun * 2); let want = K.BASE_W * 2, got = Math.min(want, wh); wh -= got; short += want - got; let lamp = 0;
    if (h % 24 < p.lampHours) { want = K.LAMP_W * 2; got = Math.min(want, wh); wh -= got; short += want - got; lamp = got / want; } lowWh = Math.min(lowWh, wh); light.push(Math.min(1, (up ? d.sun * (p.shade ? 0.6 : 1) : 0) + 0.5 * lamp));
  }
  const s = Habitat.start(c.tank, 2), r = reference(s, { irrigation: { low: 0.05, medium: 0.15, full: 0.25 }[p.drip], returned: c.returned, demand: c.demand }, h => light[h / 2], c.days.length * 24, 2, h => { const d = c.days[Math.floor(h / 24)]; return { heat: d.heat * (p.shade ? 0.55 : 1), topUp: d.topUp / 12 }; });
  return { growth: 1000 * (r.x.carbon - s.carbon), stable: r.low.turgor >= 0.6 && Math.round(1e5 * (r.x.carbon - s.carbon)) / 100 >= c.growthGoal && r.low.tank >= 1 && lowWh >= 0.1 * cap && short <= 1e-9 && r.x.soilSalt / r.x.soil <= 15 };
}
test('season generator: at least two valid plans, doing nothing fails, the two kinds share no valid plan', () => {
  const n = DRAWS, valid = { 'water-short': new Set(), 'power-short': new Set() }; let least = 99;
  for (let i = 0; i < n; i++) {
    const kind = Season.KINDS[i % 2], c = Season.build(Base.stream(i, 'qa-season'), i, kind); let ok = 0;
    for (const p of Season.plans()) { const r = Season.run(c, p); if (r.stable) { ok++; valid[kind].add(JSON.stringify(p)); assert.ok(p.lampHours > 0); } const e = r.energy; near(e.startWh + e.solarWh, e.usedWh + e.curtailedWh + e.endWh, 1e-6); assert.ok(e.endWh >= 0 && e.unmetWh >= 0); }
    assert.ok(ok >= 2, 'seed ' + i); least = Math.min(least, ok);
    for (const p of i < 500 ? Season.plans() : [0, 11, 19].map(k => Season.plans()[(i + k) % 30])) { const a = Season.run(c, p), b = seasonAgain(c, p); near(a.indicators.growth, b.growth, 0.006); assert.equal(a.stable, b.stable, JSON.stringify([i, p])); }
    if (i < 300) { const r = Season.run(c, Season.plans()[i % 30], true); assert.deepEqual(oracle.water.audit(r.history), []); }
  }
  assert.ok(![...valid['water-short']].some(p => valid['power-short'].has(p))); return `${n} draws x 30 plans, fewest valid ${least}, distinct valid plans ${valid['water-short'].size} and ${valid['power-short'].size}`;
});
console.log(`${count} model tests passed`);
