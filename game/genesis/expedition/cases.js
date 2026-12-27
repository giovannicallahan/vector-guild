/* Genesis expedition: investigation cases. Each topic draws a case from a seed and offers the same calls:
     create(seed, avoid, story)   a case; its key never equals `avoid`, so one memorised answer cannot pass twice running
     view(c)                      what the player may see
     observe(c, id, runs)         a reading, always the same for the same case and runs; repeating it adds nothing
     run(c, setup)                try a setup and get its consequences; untimed and repeatable
     judge(c, attempt, answer)    attempt = { observed: [ids], runs: [setups] }
     solve(c)                     one full worked solution, for Mira's parallel example
   Readings are simulation values with bounded noise. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'), require('./water.js'), require('./habitat.js'), require('./season.js'), require('./evidence.js'));
  else { var G = root.GenesisExpedition; G.Cases = factory(G.Base, G.Water, G.Habitat, G.Season, G.Evidence); }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B, W, H, S, E) {
'use strict';
var TOPICS = {};
function noise(r, u) { return u * 0.9 * (2 * r.next() - 1); }
function reading(id, label, quantity, value, unit, uncertainty, more) { return B.done({ reading: Object.assign({ id: id, label: label, quantity: quantity, value: value, unit: unit, uncertainty: uncertainty, tempC: W.SAMPLE_TEMP_C, appearance: null }, more) }); }
function unknown(id) { return B.fail('invalid', 'There is no reading called ' + String(id) + '.'); }
function redraw(topic, seed, avoid, make) {
  for (var i = 0; i < 200; i++) { var c = make(B.stream(seed, 'case/' + topic + '/' + i)); if (c && c.key !== avoid) { c.topic = topic; c.seed = seed; return c; } }
  throw new Error('no ' + topic + ' case for seed ' + seed);
}
function last(a) { return a[a.length - 1]; }

/* ---- Rank 1 · Observer: two samples that both look usable ---- */
var CLEAR_EC = 150, EC_U = 10;
TOPICS.observer = {
  rank: 1, concept: 'clear is not the same as salt-free',
  create: function (seed, avoid, story) {
    return redraw('observer', seed, avoid, function (r) {
      var bits = story ? [1, 0, 0, 1] : [0, 1, 2, 3].map(function () { return r.int(0, 1); });       // X grit, X salt, Y grit, Y salt
      if (!(bits[0] || bits[2]) || !(bits[1] || bits[3])) return null;
      var close = r.chance(0.5), base = r.range(3, 9), c = { samples: {} };
      ['X', 'Y'].forEach(function (id, i) {
        var salt = bits[2 * i + 1] ? (bits[1] && bits[3] && i ? (close ? base + r.range(-0.03, 0.03) : base + r.range(0.7, 2) * (base > 5.5 ? -1 : 1)) : base) : r.range(0.3, 0.7);
        var grit = bits[2 * i] ? r.int(40, 300) : 0;
        c.samples[id] = { grit: grit, salt: salt, cloudy: grit >= 120, ec: Math.round(W.conductivity(salt) + noise(r, EC_U - 1)) };
      });
      var m = B.compareReadings(c.samples.X.ec, EC_U, c.samples.Y.ec, EC_U); c.saltier = m.resolved ? (m.larger === 'b' ? 'Y' : 'X') : 'cannot-tell';
      c.key = bits.join('') + c.saltier; return c;
    });
  },
  instruments: function () { return ['X', 'Y'].reduce(function (l, s) { return l.concat([s + '.eye', s + '.magnifier', s + '.meter', s + '.thermometer']); }, []); },
  view: function (c) { return { question: 'Both samples were labelled clean. What is in each one?', blank: { value: W.BLANK_EC, unit: 'µS/cm' }, clearBelow: CLEAR_EC, claims: options(claimsObserver(c)) }; },
  observe: function (c, id) {
    var p = String(id).split('.'), s = B.has(c.samples, p[0]) ? c.samples[p[0]] : null; if (!s || p.length !== 2) return unknown(id);
    var src = { source: 'sample ' + p[0] };
    if (p[1] === 'eye') return reading(id, 'By eye', 'appearance', null, null, null, Object.assign(src, { appearance: s.cloudy ? 'cloudy' : 'clear' }));
    if (p[1] === 'magnifier') return reading(id, 'Magnifier', 'appearance', null, null, null, Object.assign(src, { appearance: s.grit ? 'grains drifting in the water' : 'no grains visible' }));
    if (p[1] === 'meter') return reading(id, 'Water meter', 'conductivity', s.ec, 'µS/cm', EC_U, src);
    return p[1] === 'thermometer' ? reading(id, 'Thermometer', 'temperature', W.SAMPLE_TEMP_C, '°C', 0.5, src) : unknown(id);
  },
  run: function () { return B.fail('no-run', 'This one needs only observation.'); },
  judge: function (c, attempt, answer) { return E.judgeClaims(claimsObserver(c), answer && answer.claims, attempt.observed); },
  solve: function (c) { return solved(claimsObserver(c), this.instruments(c), []); }
};
function claimsObserver(c) {
  var spec = {};
  ['X', 'Y'].forEach(function (id) {
    var s = c.samples[id];
    spec[id + '.grit'] = { options: ['yes', 'no', 'cannot-tell'], right: [s.grit ? 'yes' : 'no'], needs: s.cloudy ? [[id + '.magnifier'], [id + '.eye']] : [[id + '.magnifier']], also: [id + '.eye'], hint: 'Fine grains can be too small to see by eye. The magnifier shows them.' };
    spec[id + '.dissolved'] = { options: ['yes', 'no', 'cannot-tell'], right: [s.ec > CLEAR_EC ? 'yes' : 'no'], needs: [[id + '.meter']], also: [id + '.thermometer'], hint: 'Dissolved ions cannot be seen. The meter responds to them.' };
  });
  spec.saltier = { options: ['X', 'Y', 'cannot-tell'], right: [c.saltier], needs: [['X.meter', 'Y.meter']], also: ['X.thermometer', 'Y.thermometer'], hint: 'Compare the two meter ranges, each with its uncertainty, at the same temperature.' };
  spec['which-salt'] = { options: ['table salt', 'another salt', 'cannot-tell'], right: ['cannot-tell'], needs: [['X.meter'], ['Y.meter']], hint: 'Different salts can give the same meter reading.' };
  return spec;
}
function options(spec) { var o = {}; Object.keys(spec).forEach(function (k) { o[k] = spec[k].options.slice(); }); return o; }
function solved(spec, observed, runs) { var claims = {}; Object.keys(spec).forEach(function (k) { claims[k] = { answer: spec[k].right[0], evidence: spec[k].needs[0].slice() }; }); return { observed: observed, runs: runs, answer: { claims: claims } }; }

/* ---- Rank 2 · Technician: take grit from salt and check the result ---- */
var GOALS = { 'clear-grit': 'Remove the grit for a drip line that clogs.', 'lower-salt': 'Lower the dissolved salt to a level the test plant tolerates.', both: 'Remove the grit and lower the dissolved salt.' };
var GRIT_MAX = 10, EC_MAX = 1000, TECH_U = 30;
TOPICS.technician = {
  rank: 2, concept: 'a particle filter leaves dissolved salt in the water',
  create: function (seed, avoid, story) {
    return redraw('technician', seed, avoid, function (r) {
      var goal = story ? 'both' : r.pick(Object.keys(GOALS)), grit = goal === 'lower-salt' ? 0 : r.int(80, 300), salt = goal === 'clear-grit' ? r.range(3, 8) : r.range(20, 45);
      return { goal: goal, key: goal, sample: { litres: 2, grit: grit * 2, salt: salt * 2 }, jitter: [0, 1, 2, 3].map(function () { return noise(r, TECH_U - 1); }) };
    });
  },
  instruments: function (c, runs) {
    var ids = ['before.magnifier', 'before.meter']; if (!runs || !runs.length) return ids;
    ids.push('after.magnifier', 'after.meter', 'aliquot.meter'); if (last(runs).steps.indexOf('desalinate') >= 0) ids.push('concentrate.meter'); return ids;
  },
  view: function (c) { return { question: GOALS[c.goal], goal: c.goal, limits: { grit: GRIT_MAX, gritUnit: 'mg/L', conductivity: EC_MAX, conductivityUnit: 'µS/cm' }, steps: ['filter', 'desalinate', 'stand'], temperatures: [25, 35], claims: { worked: ['yes', 'no', 'cannot-tell'], 'filter-took': ['grit', 'salt', 'both', 'nothing', 'not-used'], 'salt-is': ['still in the water', 'in the concentrate', 'in the filter', 'gone'] } }; },
  /* setup: { steps: [1 to 3 of filter, desalinate, stand], tempC: 25 | 35 for the second reading } */
  run: function (c, setup) {
    if (!B.isObject(setup) || !Array.isArray(setup.steps) || !setup.steps.length || setup.steps.length > 3 || setup.steps.some(function (x) { return ['filter', 'desalinate', 'stand'].indexOf(x) < 0; }) || [25, 35].indexOf(setup.tempC) < 0) return B.fail('invalid', 'Choose one to three bench steps and the temperature for the second reading.');
    var s = c.sample, extra = { litres: 0, grit: 0, salt: 0 }, held = 0, r;
    for (var i = 0; i < setup.steps.length; i++) {
      if (setup.steps[i] === 'stand') continue;                                                       // fine grit stays suspended and salt stays dissolved
      r = setup.steps[i] === 'filter' ? W.filter(s) : W.desalinate(s); if (!r.ok) return r;
      s = r.product; if (r.captured) held += r.captured.grit; else { extra.litres += r.concentrate.litres; extra.grit += r.concentrate.grit; extra.salt += r.concentrate.salt; }
    }
    var grit = s.grit / s.litres, level = W.conductivity(W.concentration(s)), ok = { grit: grit <= GRIT_MAX, salt: level <= EC_MAX };
    return B.done({ product: s, concentrate: extra.litres ? extra : null, filterGrit: held, meets: c.goal === 'clear-grit' ? ok.grit : c.goal === 'lower-salt' ? ok.salt : ok.grit && ok.salt,
      balance: { salt: s.salt + extra.salt - c.sample.salt, litres: s.litres + extra.litres - c.sample.litres, grit: s.grit + extra.grit + held - c.sample.grit } });
  },
  observe: function (c, id, runs) {
    if (this.instruments(c, runs).indexOf(id) < 0) return String(id).indexOf('before') === 0 || !/^(after|aliquot|concentrate)\./.test(id) ? unknown(id) : B.fail('no-reading', 'There is nothing to measure there yet.');
    var p = id.split('.'), end = p[0] === 'before' || p[0] === 'aliquot' ? null : this.run(c, last(runs)), s = !end ? c.sample : p[0] === 'after' ? end.product : end.concentrate, t = p[0] === 'after' ? last(runs).tempC : W.SAMPLE_TEMP_C;
    var src = { source: p[0] === 'aliquot' ? 'untreated part of the sample' : p[0] === 'concentrate' ? 'concentrate' : 'bench sample', tempC: t }, grit = s.grit / s.litres;
    if (p[1] === 'magnifier') return reading(id, 'Magnifier', 'appearance', null, null, null, Object.assign(src, { appearance: grit > GRIT_MAX ? 'many grains' : 'few or no grains' }));
    return reading(id, 'Water meter', 'conductivity', Math.round(W.conductivity(W.concentration(s), t) + c.jitter[{ before: 0, after: 1, aliquot: 2, concentrate: 3 }[p[0]]]), 'µS/cm', TECH_U, src);
  },
  spec: function (c, runs) {
    var setup = last(runs), end = this.run(c, setup), used = setup.steps, filtered = used.indexOf('filter') >= 0, split = used.indexOf('desalinate') >= 0;
    var pairs = { 'clear-grit': [['before.magnifier', 'after.magnifier']], 'lower-salt': [['before.meter', 'after.meter'], ['aliquot.meter', 'after.meter']], both: [['before.magnifier', 'after.magnifier', 'before.meter', 'after.meter'], ['before.magnifier', 'after.magnifier', 'aliquot.meter', 'after.meter']] }[c.goal];
    return {
      worked: { options: ['yes', 'no', 'cannot-tell'], right: [end.meets ? 'yes' : 'no'], needs: pairs, also: ['aliquot.meter', 'before.meter'], hint: 'Compare the same property before and after, at the same temperature.' },
      'filter-took': { options: ['grit', 'salt', 'both', 'nothing', 'not-used'], right: [!filtered ? 'not-used' : c.sample.grit > 0 ? 'grit' : 'nothing'], needs: filtered ? [['before.magnifier', 'after.magnifier']] : [['before.meter'], ['before.magnifier'], ['after.meter'], ['after.magnifier']], also: ['before.meter', 'after.meter', 'aliquot.meter', 'before.magnifier', 'after.magnifier'], hint: 'Look at what changed under the magnifier.' },
      'salt-is': { options: ['still in the water', 'in the concentrate', 'in the filter', 'gone'], right: [split ? 'in the concentrate' : 'still in the water'], needs: split ? [['concentrate.meter']] : [['after.meter']], also: ['before.meter', 'after.meter', 'aliquot.meter'], hint: 'Salt is not destroyed. Measure each stream the bench produced.' }
    };
  },
  judge: function (c, attempt, answer) {
    if (!attempt.runs.length) return B.fail('no-run', 'Treat the sample first.');
    var setup = last(attempt.runs), v = E.judgeClaims(this.spec(c, attempt.runs), answer && answer.claims, attempt.observed); if (!v.ok || v.verdict !== 'correct') return v;
    if (setup.tempC !== W.SAMPLE_TEMP_C && c.goal !== 'clear-grit') return E.verdict('incorrect', 'The two meter readings were taken at different temperatures. Warm water reads higher, so this pair cannot show the change.', { code: 'temperature-mismatch' });
    return this.run(c, setup).meets ? v : E.verdict('more-evidence', 'You read the result correctly: this treatment is not enough yet. Try a different step.', { code: 'not-treated' });
  },
  solve: function (c) {
    var runs = [{ steps: c.goal === 'clear-grit' ? ['filter'] : c.goal === 'lower-salt' ? ['desalinate'] : ['filter', 'desalinate'], tempC: 25 }];
    return solved(this.spec(c, runs), this.instruments(c, runs), runs);
  }
};

/* ---- Rank 3 · Investigator: a plant that is not growing ---- */
var CAUSES = ['low light', 'excess salts', 'poor root aeration', 'open return line'];
var NAMES = { appearance: 'leaf', light: 'light', moisture: 'moisture', conductivity: 'conductivity', rootAir: 'root-air', reservoir: 'reservoir' };
/* Low light does not wilt a plant here: shoots turn pale and stretch (CC-03 finding S6). */
var SIGNS = {
  'low light': { appearance: 'pale', light: 'low', moisture: 'ok', conductivity: 'ok', rootAir: 'ok', reservoir: 'steady' },
  'excess salts': { appearance: 'wilted', light: 'ok', moisture: 'ok', conductivity: 'high', rootAir: 'ok', reservoir: 'steady' },
  'poor root aeration': { appearance: 'wilted', light: 'ok', moisture: 'high', conductivity: 'ok', rootAir: 'low', reservoir: 'steady' },
  'open return line': { appearance: 'wilted', light: 'ok', moisture: 'low', conductivity: 'high', rootAir: 'ok', reservoir: 'falling' }
};
var EDGES = { light: [35, null], moisture: [30, 85], conductivity: [null, 1500], rootAir: [10, null], reservoir: [-0.3, null] };
var GAUGE = { light: ['% of the reference tray', 5], moisture: ['% of pore space', 3], conductivity: ['µS/cm', 60], rootAir: ['% of pore space', 3], reservoir: ['L in the last day', 0.05] };
var CHANGES = { 'reconnect-return': 'Reconnect the return hose and refill the tank', 'refill-only': 'Refill the tank', 'flush-salt': 'Flush the root zone and tank with treated water', 'open-drain': 'Open the drain', 'uncover-light': 'Restore full light', 'more-water': 'Double the drip', none: 'Change nothing' }, MAX_CHANGES = 2;
function category(id, v) { var e = EDGES[id]; return e[0] !== null && v < e[0] ? (id === 'reservoir' ? 'falling' : 'low') : e[1] !== null && v > e[1] ? 'high' : id === 'reservoir' ? 'steady' : 'ok'; }
function wilts(cause) { return cause !== 'low light'; }
TOPICS.investigator = {
  rank: 3, concept: 'one symptom can have several causes',
  /* Which distinct changes were tried decides credit, so the ranks record keeps them apart from the visible runs. */
  interventions: Object.keys(CHANGES), intervention: function (setup) { return setup.change; },
  create: function (seed, avoid, story) {
    return redraw('investigator', seed, avoid, function (r) {
      var cause = story ? r.pick(CAUSES.filter(wilts)) : r.pick(CAUSES), sun = r.range(0.8, 1), c = { cause: cause, sun: cause === 'low light' ? r.range(0.04, 0.12) : sun, fullSun: sun, hours: 96, tank: r.range(9, 11), mmol: cause === 'excess salts' ? r.range(36, 42) : 2,
        params: cause === 'open return line' ? { connected: false } : cause === 'poor root aeration' ? { drainage: 0 } : {} };
      if (cause === 'open return line') { c.hours = 72; while (c.hours < 160 && H.run(H.start(c.tank, 2), c.params, { sun: c.sun }, c.hours).state.turgor > 0.42) c.hours += 6; }
      var before = H.run(H.start(c.tank, c.mmol), c.params, { sun: c.sun }, c.hours - 24).state, now = H.run(before, c.params, { sun: c.sun }, 24, { from: c.hours - 24 }).state; c.state = now;
      var truth = { light: 100 * c.sun, moisture: 100 * now.soil / H.DEFAULTS.soilCapacity, conductivity: W.conductivity(now.soilSalt / now.soil), reservoir: now.tank - before.tank }; truth.rootAir = 100 - truth.moisture;
      c.values = {}; c.readings = { appearance: H.appearance(now) === 'wilted' ? 'wilted' : H.appearance(now) === 'pale and stretched' ? 'pale' : 'firm' };
      Object.keys(truth).forEach(function (k) { var v = truth[k] + noise(r, GAUGE[k][1]); if (k === 'moisture' || k === 'rootAir') v = B.clamp(v, 0, 100); c.values[k] = B.round(v, k === 'reservoir' ? 2 : 0); c.readings[k] = category(k, c.values[k]); });
      c.available = r.shuffle(Object.keys(NAMES)); c.causes = r.shuffle(CAUSES); c.signs = SIGNS; c.names = NAMES;
      /* One fresh case in four lacks the instrument that would settle it. */
      if (!story && r.chance(0.25)) {
        var sets = []; for (var m = 1; m < 64; m++) { var use = Object.keys(NAMES).filter(function (_, i) { return m >> i & 1; }); if (use.length >= 2 && use.length <= 4 && E.consistent(c, use).length === 2) sets.push(use); }
        if (sets.length) { c.available = r.pick(sets); c.open = true; }
      }
      c.key = c.open ? 'open ' + E.consistent(c, c.available).slice().sort().join(' or ') : cause; return c;
    });
  },
  instruments: function (c) { return c.available.slice(); },
  view: function (c) { return { question: 'This plant is not growing. What is holding it back?', causes: c.causes.slice(), available: c.available.slice(), missing: Object.keys(NAMES).filter(function (n) { return c.available.indexOf(n) < 0; }), changes: CHANGES, ranges: EDGES, signs: SIGNS, maxChanges: MAX_CHANGES }; },
  observe: function (c, id) {
    if (!B.has(NAMES, id)) return unknown(id); if (c.available.indexOf(id) < 0) return B.fail('no-reading', 'That instrument is not at this site.');
    if (id === 'appearance') return reading(id, 'Leaves', 'appearance', null, null, null, { source: 'struggling tray', appearance: c.readings.appearance === 'pale' ? 'pale, stretched shoots, still upright' : 'limp, wilted leaves', category: c.readings.appearance });
    return reading(id, NAMES[id], id, c.values[id], GAUGE[id][0], GAUGE[id][1], { source: 'struggling tray', category: c.readings[id] });
  },
  /* setup: { change, control } The unchanged tray is the comparison. */
  run: function (c, setup) {
    if (!B.isObject(setup) || !B.has(CHANGES, setup.change) || typeof setup.control !== 'boolean') return B.fail('invalid', 'Choose one change, and whether to keep an unchanged tray.');
    var s = B.clone(c.state), p = Object.assign({}, c.params), sun = c.sun, flows = { waterIn: 0, waterOut: 0, saltIn: 0, saltOut: 0 }, k = setup.change, q;
    if (k === 'reconnect-return') p.connected = true;
    if (k === 'reconnect-return' || k === 'refill-only') { q = Math.max(0, 10 - s.tank); s.tank += q; s.tankSalt += 2 * q; flows.waterIn = q; flows.saltIn = 2 * q; }
    if (k === 'flush-salt') {
      /* Five root volumes of treated water pass through and leave; the tank is emptied and filled again. */
      var kept = Math.exp(-5), soil = s.soilSalt * kept + 2 * s.soil * (1 - kept), t = s.tank + 5 * s.soil;
      flows.waterIn = t; flows.waterOut = t; flows.saltIn = 2 * t; flows.saltOut = s.soilSalt + s.tankSalt + 2 * t - soil - 2 * s.tank; s.soilSalt = soil; s.tankSalt = 2 * s.tank;
    }
    if (k === 'open-drain') p.drainage = H.DEFAULTS.drainage;
    if (k === 'uncover-light') sun = c.fullSun;
    if (k === 'more-water') p.irrigation = 2 * H.DEFAULTS.irrigation;
    var b = W.balance(c.state, s, flows); if (!b.ok) return b;
    function after(state, params, light) {
      var a = H.run(state, params, { sun: light }, 72, { from: c.hours }), d = last(a.daily), wet = a.state.soil / H.DEFAULTS.soilCapacity, x = { appearance: H.appearance(a.state), turgor: B.round(100 * a.state.turgor, 0), growth: B.round(1000 * d.carbonChange, 2), reservoir: B.round(d.tankChange, 2), rootSalt: B.round(a.state.soil > 0 ? a.state.soilSalt / a.state.soil : 0, 1), moisture: B.round(100 * wet, 0) };
      x.recovered = a.state.turgor >= H.FIRM && a.state.leafLight >= H.PALE && d.carbonChange > 0 && d.tankChange >= EDGES.reservoir[0] && x.rootSalt <= H.SALT_LIMIT; return x;
    }
    var changed = after(s, p, sun), same = setup.control ? after(c.state, c.params, c.sun) : null;
    return B.done({ hours: 72, changed: changed, unchanged: same, flows: flows, fixed: changed.recovered, relieved: !changed.recovered && changed.turgor >= 60 && (!same || same.turgor < 60),
      feedback: changed.recovered ? 'The changed tray is firm and growing after three days.' : changed.reservoir < EDGES.reservoir[0] ? 'The reservoir is still falling, so the cause is still there.' : 'After three days the changed tray has not recovered.' });
  },
  judge: function (c, attempt, answer) {
    var v = E.judgeDiagnosis(c, answer, attempt.observed); if (!v.ok || v.verdict !== 'correct' || v.open) return v;
    if (!attempt.runs.length) return E.verdict('more-evidence', 'The readings support that cause. Now make one change and check it against an unchanged tray.', { code: 'not-verified' });
    var setup = last(attempt.runs), end = this.run(c, setup);
    if (!end.fixed) return E.verdict('more-evidence', 'The cause fits. ' + end.feedback + ' Choose a change that acts on that cause.', { code: 'not-fixed' });
    if (!setup.control) return E.verdict('more-evidence', 'The tray recovered. Without an unchanged tray you cannot say the change did it. Run it again with one.', { code: 'no-control' });
    /* Trying every change until one works is recovery, not diagnosis. `tried` also holds changes since cleared from the bench. */
    if (B.unique((attempt.tried || []).concat(attempt.runs.map(function (x) { return x.change; }))).length > MAX_CHANGES) return Object.assign(v, { credit: false, note: 'Solved after trying several changes. A fresh case will show the diagnosis on its own.' });
    return v;
  },
  solve: function (c) {
    var fix = { 'low light': 'uncover-light', 'excess salts': 'flush-salt', 'poor root aeration': 'open-drain', 'open return line': 'reconnect-return' }[c.cause], left = E.consistent(c, c.available), against = {};
    c.causes.forEach(function (x) { if (left.indexOf(x) < 0) against[x] = c.available.filter(function (i) { return SIGNS[x][i] !== c.readings[i]; })[0]; });
    var next = c.open ? Object.keys(NAMES).filter(function (n) { return c.available.indexOf(n) < 0 && SIGNS[left[0]][n] !== SIGNS[left[1]][n]; })[0] : null;
    return { observed: c.available.slice(), runs: c.open ? [] : [{ change: fix, control: true }], answer: { candidates: left, against: against, next: next } };
  }
};

/* ---- Rank 4 · Researcher: a fair comparison of two condenser panels ---- */
var VARS = { light: ['Light on the tray', '%', 2], startWater: ['Water at the start', 'mL', 20], leafCount: ['Leaves', '', 0], draft: ['Air speed at the tray', 'cm/s', 1] }, YIELD_U = 15;
TOPICS.researcher = {
  rank: 4, concept: 'a comparison is fair when one thing differs',
  create: function (seed, avoid) {
    return redraw('researcher', seed, avoid, function (r) {
      var close = r.chance(1 / 3), better = close ? 'cannot-tell' : r.pick(['A', 'B']), gap = close ? r.range(-2, 2) : r.range(80, 160) * (better === 'A' ? 1 : -1), odd = r.pick(Object.keys(VARS)), favoured = r.pick(['A', 'B']);
      var base = { light: r.int(55, 70), startWater: r.int(18, 24) * 100, leafCount: r.int(8, 12), draft: 6 }, more = { light: 22, startWater: 500, leafCount: 5, draft: -5 }[odd], c = { better: better, gap: gap, confound: odd, favoured: favoured, effect: r.range(190, 280), base: r.range(700, 900), trays: { A: B.clone(base), B: B.clone(base) }, noise: [], power: { A: r.int(8, 12), B: 0 } };
      /* A stronger draft carries vapour away from the panel, so the favoured tray has less of it. */
      if (odd === 'draft') { c.trays[favoured].draft = 6 + more; c.trays[favoured === 'A' ? 'B' : 'A'].draft = 14; } else c.trays[favoured][odd] += more;
      c.power.B = c.power.A + r.pick([-4, 4]); for (var i = 0; i < 6; i++) c.noise.push(noise(r, YIELD_U - 1));
      c.key = better + '|' + odd; return c;
    });
  },
  instruments: function (c, runs) { return Object.keys(VARS).map(function (k) { return 'check.' + k; }).concat(['first-run', 'power'], runs && runs.length ? ['last-run'] : []); },
  view: function () { return { question: 'Which condenser panel recovers more water?', panels: { A: 'Ribbed panel', B: 'Smooth panel' }, matchable: ['light', 'startWater', 'leafCount'], fixed: { draft: 'The hatch is at one end of the bench. You cannot stop its draft, but the trays can trade places.' }, claims: { better: ['A', 'B', 'cannot-tell'], confound: Object.keys(VARS), favoured: ['A', 'B', 'neither'], power: ['A', 'B', 'same'] } }; },
  /* setup: { equal: [variables made the same], swap: run again with the trays' places exchanged and average } */
  run: function (c, setup) {
    if (!B.isObject(setup) || !Array.isArray(setup.equal) || typeof setup.swap !== 'boolean' || B.unique(setup.equal).length !== setup.equal.length || setup.equal.some(function (k) { return ['light', 'startWater', 'leafCount'].indexOf(k) < 0; }))
      return B.fail('invalid', setup && Array.isArray(setup.equal) && setup.equal.indexOf('draft') >= 0 ? 'The draft cannot be stopped. Trade the trays\' places instead.' : 'Choose what to match, and whether the trays trade places.');
    return trial(c, setup);
  },
  observe: function (c, id, runs) {
    if (id === 'power') return reading(id, 'Panel power', 'power', null, 'W', 0.5, { source: 'both panels', values: B.clone(c.power) });
    if (id === 'first-run' || (id === 'last-run' && runs && runs.length)) { var t = trial(c, id === 'first-run' ? { equal: [], swap: false } : last(runs)); return reading(id, id === 'first-run' ? 'The first comparison' : 'Your comparison', 'water recovered in two days', null, 'mL', YIELD_U, { source: 'both trays', values: { A: t.A, B: t.B } }); }
    var k = String(id).slice(6); if (String(id).slice(0, 6) !== 'check.' || !B.has(VARS, k)) return id === 'last-run' ? B.fail('no-reading', 'Run a comparison first.') : unknown(id);
    return reading(id, VARS[k][0], k, null, VARS[k][1], VARS[k][2], { source: 'both trays', values: { A: c.trays.A[k], B: c.trays.B[k] } });
  },
  judge: function (c, attempt, answer) {
    if (!attempt.runs.length) return B.fail('no-run', 'Run your own comparison first.');
    var fair = isFair(c, last(attempt.runs)), v = E.judgeClaims(claimsResearcher(c), answer && answer.claims, attempt.observed);
    return v.ok && !fair ? E.verdict('incorrect', 'Your two trays still differed in more than the panel. Check each condition, then match it or trade places.', { code: 'unfair' }) : v;
  },
  solve: function (c) { var runs = [{ equal: c.confound === 'draft' ? [] : [c.confound], swap: c.confound === 'draft' }]; return solved(claimsResearcher(c), this.instruments(c, runs), runs); }
};
function isFair(c, setup) { return setup.swap || setup.equal.indexOf(c.confound) >= 0; }
function trial(c, setup) {
  var i = setup.swap ? 4 : isFair(c, setup) ? 2 : 0, push = isFair(c, setup) ? 0 : c.effect, both = setup.swap ? c.effect / 2 : 0;
  return B.done({ A: Math.round(c.base + c.gap / 2 + both + (c.favoured === 'A' ? push : 0) + c.noise[i]), B: Math.round(c.base - c.gap / 2 + both + (c.favoured === 'B' ? push : 0) + c.noise[i + 1]), uncertainty: YIELD_U, unit: 'mL' });
}
function claimsResearcher(c) {
  var check = 'check.' + c.confound;
  return {
    better: { options: ['A', 'B', 'cannot-tell'], right: [c.better], needs: [['last-run']], hint: 'Compare the two ranges from the fair run. Overlapping ranges leave it open.' },
    confound: { options: Object.keys(VARS), right: [c.confound], needs: [[check]], hint: 'One condition differed between the trays in the first comparison.' },
    favoured: { options: ['A', 'B', 'neither'], right: [c.favoured], needs: [[check]], also: ['first-run', 'last-run'], hint: 'Ask which tray that condition gave more water to recover.' },
    power: { options: ['A', 'B', 'same'], right: [c.power.A > c.power.B ? 'A' : 'B'], needs: [['power']], hint: 'Read the panel power.' }
  };
}

/* ---- Rank 5 · Steward: a second habitat through a dry spell and a cloudy interval ---- */
TOPICS.steward = {
  rank: 5, concept: 'protecting one reserve spends another',
  create: function (seed, avoid) { return redraw('steward', seed, avoid, function (r) { var kind = r.pick(S.KINDS); return Object.assign(S.build(r, seed, kind), { key: kind }); }); },
  instruments: function (c, runs) { return ['forecast', 'stores'].concat(runs && runs.length ? ['trace.water', 'trace.battery', 'trace.growth', 'trace.salt'] : []); },
  view: function (c) { return { question: 'Keep this habitat stable through the forecast.', lampHours: S.LAMP, drip: Object.keys(S.DRIP), shade: [false, true], growthGoal: c.growthGoal, indicators: S.INDICATORS, claims: { tightest: ['water', 'battery'], gained: Object.keys(S.INDICATORS), gave: Object.keys(S.INDICATORS) } }; },
  run: function (c, plan) { return S.run(c, plan); },
  observe: function (c, id, runs) {
    if (id === 'forecast') return reading(id, 'Forecast', 'weather', null, null, null, { source: 'survey record', values: { days: c.days.map(function (d) { return d.kind; }) }, appearance: 'forecast' });
    if (id === 'stores') return reading(id, 'Stores', 'stores', null, null, null, { source: 'second habitat', values: { water: c.tank, waterUnit: 'L', battery: c.batteryWh, batteryUnit: 'Wh' }, appearance: 'stores' });
    var k = String(id).slice(6); if (String(id).slice(0, 6) !== 'trace.' || !B.has(S.INDICATORS, k)) return unknown(id);
    if (!runs || !runs.length) return B.fail('no-reading', 'Run a plan first.');
    return reading(id, S.INDICATORS[k], k, S.run(c, last(runs)).indicators[k], { growth: 'mmol', water: 'L', battery: 'Wh', salt: 'mmol/L' }[k], 0, { source: 'second habitat' });
  },
  /* The last run is the plan. `compare` is the index of an earlier run. The claims say what the plan gained and gave up against it. */
  judge: function (c, attempt, answer) {
    if (!attempt.runs.length) return B.fail('no-run', 'Run a plan first.');
    var plan = S.run(c, last(attempt.runs)), at = answer && answer.compare;
    if (!plan.stable) return E.verdict('more-evidence', 'This plan does not stay stable. Look for the first store or reading that fails.', { code: 'not-stable', checks: plan.checks });
    if (!Number.isInteger(at) || at < 0 || at >= attempt.runs.length - 1) return B.fail('incomplete', 'Run a second plan and choose it for comparison.');
    var t = S.tradeoff(S.run(c, attempt.runs[at]), plan);
    if (!t.gain.length || !t.loss.length) return B.fail('no-tradeoff', 'Those two plans do not trade one thing for another. Compare with a different plan.');
    return E.judgeClaims(claimsSteward(plan, t), answer.claims, attempt.observed);
  },
  solve: function (c) {
    var good = S.plans().filter(function (p) { return S.run(c, p).stable; });
    for (var i = 0; i < good.length; i++) for (var j = 0; j < S.plans().length; j++) {
      var plan = S.run(c, good[i]), t = S.tradeoff(S.run(c, S.plans()[j]), plan);
      if (t.gain.length && t.loss.length) { var runs = [S.plans()[j], good[i]], out = solved(claimsSteward(plan, t), this.instruments(c, runs), runs); out.answer.compare = 0; return out; }
    }
    return null;
  }
};
function claimsSteward(plan, t) {
  function needs(l) { return l.map(function (k) { return ['trace.' + k]; }); }
  return {
    tightest: { options: ['water', 'battery'], right: [plan.tightest], needs: [['trace.water', 'trace.battery']], also: ['stores'], hint: 'Compare each lowest level with the store it started from.' },
    gained: { options: Object.keys(S.INDICATORS), right: t.gain, needs: needs(t.gain), hint: 'Set the two runs side by side and find what improved.' },
    gave: { options: Object.keys(S.INDICATORS), right: t.loss, needs: needs(t.loss), hint: 'Set the two runs side by side and find what got worse.' }
  };
}

/* ---- Follow-up · Signals: a nearby fault and a distant call ---- */
TOPICS.signal = {
  rank: null, concept: 'a reply shows that a terminal works',
  create: function (seed, avoid) {
    return redraw('signal', seed, avoid, function (r) {
      var kinds = [r.pick(['local', 'distant', 'cannot-tell']), r.pick(['local', 'distant', 'cannot-tell'])], n = r.int(3, 5); if (kinds[0] === kinds[1]) return null;
      var c = { kinds: { P: kinds[0], Q: kinds[1] }, pulses: n, key: kinds.join('|') + '|' + n };
      return c;
    });
  },
  instruments: function () { return ['P.direction', 'P.reference', 'P.loudness', 'Q.direction', 'Q.reference', 'Q.loudness', 'archive', 'reply']; },
  view: function (c) { return { question: 'Which pattern comes from far away, and where does a reply belong?', slots: c.pulses + 2, claims: { P: ['local', 'distant', 'cannot-tell'], Q: ['local', 'distant', 'cannot-tell'], slot: slots(c), 'reply-shows': ['a terminal works', 'it is safe to arrive', 'a person answered'] } }; },
  run: function () { return B.fail('no-run', 'This one needs only observation.'); },
  observe: function (c, id) {
    var p = String(id).split('.');
    if (id === 'archive') return reading(id, 'Archived exchange', 'pattern', null, null, null, { source: 'relay archive', appearance: 'outbound marks, then one inbound mark', values: { marks: slots(c).slice(0, c.pulses).map(function () { return 'out'; }).concat(['in']) } });
    if (id === 'reply') return reading(id, 'Automatic reply', 'pattern', null, null, null, { source: 'far terminal', appearance: 'your new test pattern, returned with no arrival signal' });
    if (!B.has(c.kinds, p[0])) return unknown(id); var k = c.kinds[p[0]], src = { source: 'pattern ' + p[0] };
    if (p[1] === 'direction') return reading(id, 'Direction scan', 'direction', null, null, null, Object.assign(src, { appearance: k === 'local' ? 'turns with the station' : k === 'distant' ? 'stays fixed on the sky' : 'too faint for a direction' }));
    if (p[1] === 'reference') return reading(id, 'Isolated reference sensor', 'reference', null, null, null, Object.assign(src, { appearance: k === 'local' ? 'missing: only the wired sensor shows it' : k === 'distant' ? 'present on both sensors' : 'reference sensor was off' }));
    return p[1] === 'loudness' ? reading(id, 'Strength', 'strength', null, null, null, Object.assign(src, { appearance: 'similar to the other pattern' })) : unknown(id);
  },
  judge: function (c, attempt, answer) { return E.judgeClaims(claimsSignal(c), answer && answer.claims, attempt.observed); },
  solve: function (c) { return solved(claimsSignal(c), this.instruments(c), []); }
};
function slots(c) { var o = []; for (var i = 1; i <= c.pulses + 2; i++) o.push(String(i)); return o; }
function claimsSignal(c) {
  var spec = {};
  ['P', 'Q'].forEach(function (k) { var both = [k + '.direction', k + '.reference']; spec[k] = { options: ['local', 'distant', 'cannot-tell'], right: [c.kinds[k]], needs: c.kinds[k] === 'cannot-tell' ? [both] : [[both[0]], [both[1]]], also: both, hint: 'A nearby fault turns with the station and is missing from an isolated sensor. Strength does not tell you distance.' }; });
  spec.slot = { options: slots(c), right: [String(c.pulses + 1)], needs: [['archive']], hint: 'Find the inbound mark in the archived exchange.' };
  spec['reply-shows'] = { options: ['a terminal works', 'it is safe to arrive', 'a person answered'], right: ['a terminal works'], needs: [['reply']], hint: 'An automatic reply needs only a working terminal. Safe arrival has its own signal.' };
  return spec;
}
return { TOPICS: TOPICS, CAUSES: CAUSES, SIGNS: SIGNS, EDGES: EDGES, GAUGE: GAUGE, CHANGES: CHANGES, GOALS: GOALS, LIMITS: { clearEc: CLEAR_EC, gritMax: GRIT_MAX, ecMax: EC_MAX } };
});
