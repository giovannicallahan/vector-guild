/* Genesis host: what the mission panel offers at each step of The First Expedition. No DOM, so it runs in Node.

     Story.view(ctx) -> { beat, title, text, left, sections: [{ id, heading, note, controls: [...] }] }
       ctx = { mission, Machine, ui, scene, route, landed, wet, free }   ui is the panel's own unsaved choices
     Story.feedback(action, result, mission) -> one or two plain sentences for the status line (mission: as it is after the action)
     Story.brief(action, result, mission) -> the same outcome in a line or two, for beside the button that was pressed

   Controls are plain data for buttons only (no typing, no timing):
     { kind: 'do', label, action }                     one expedition operation
     { kind: 'do', label, host: 'sample', which }      something only the host can do (sample, free, travel)
     { kind: 'pick', key, label, options: [{ value, label }], multi }   a choice kept in ui[key]
     { kind: 'step', key, label, min, max, step, unit }                 a number moved by - and +
     { kind: 'send', label, build(ui) -> action or { error } }          an operation made from the choices
     { kind: 'text', text }
   Every refusal comes from the expedition code itself; nothing here decides what is right. */
(function (root) {
'use strict';
function has(list, x) { return (list || []).indexOf(x) >= 0; }
/* What the player reads is never an internal id: known ones have a name, the rest are split into plain words. */
var WORDS = { 'cannot-tell': 'Cannot tell from this', 'not-used': 'Not used', rootAir: 'root air', startWater: 'starting water', leafCount: 'leaf count', 'first-run': 'the first run', 'last-run': 'the last run',
  filter: 'Filter', stand: 'Let it stand', desalinate: 'Take the salt out', conductivity: 'Conductivity', moisture: 'Root-zone moisture', light: 'Light', reservoir: 'Tank level', appearance: 'Appearance',
  eye: 'by eye', magnifier: 'under the magnifier', direction: 'direction scan', reference: 'isolated sensor', loudness: 'loudness', archive: 'The archive', reply: 'The reply' };
var GROUPS = { X: 'Sample X', Y: 'Sample Y', before: 'Before treatment', after: 'After treatment', concentrate: 'The concentrate', check: 'Check', trace: 'Record', P: 'Signal P', Q: 'Signal Q' };
var GRANTS = { 'station-kit': 'the field station kit', 'nursery-pear': 'a pear seedling for the nursery', 'station-expansion': 'a station module', explorer: 'Career Explorer', 'second-module': 'the second station module', 'telescope-compare': 'the comparison view on the ship telescope' };
function cap(t) { t = String(t); return t.charAt(0).toUpperCase() + t.slice(1); }
function words(v) { var t = String(v); return WORDS[t] || t.replace(/([a-z])([A-Z])/g, function (x, a, b) { return a + ' ' + b.toLowerCase(); }).replace(/-/g, ' '); }
function instrument(id) { id = String(id); var at = id.indexOf('.'); return at < 0 ? cap(words(id)) : (GROUPS[id.slice(0, at)] || cap(words(id.slice(0, at)))) + ', ' + words(id.slice(at + 1)); }
function readLabel(id) { return 'Read: ' + instrument(id); }
function opt(values, labels) { return values.map(function (v) { return { value: v, label: (labels && labels[v]) || (typeof v === 'string' ? words(v) : String(v)) }; }); }
var LOADS = { radio: 'Radio, 200 W', droneBay: 'Drone bay, 300 W', telescope: 'Telescope, 400 W' };
var QUESTIONS = {
  better: 'Which panel recovers more water?', confound: 'What differed between the trays in the first comparison?', favoured: 'Which tray did that favour?', power: 'Which panel uses more power?',
  tightest: 'Which store comes closest to running out?', gained: 'Against the earlier plan, your plan gained', gave: 'Against the earlier plan, your plan gave up',
  gap: 'The sudden gap in the ship’s record is',
  dips: 'The repeated dips show',
  'half-radius': 'A planet half as wide would block',
  respires: 'The plant gives off carbon dioxide',
  viable: 'To judge the bay you need',
  crew: 'Could this one plant supply the crew’s air?',
  'X.grit': 'Sample X has grit', 'X.dissolved': 'Sample X has something dissolved', 'Y.grit': 'Sample Y has grit', 'Y.dissolved': 'Sample Y has something dissolved',
  saltier: 'The saltier sample is', 'which-salt': 'The dissolved salt is',
  P: 'Signal P comes from', Q: 'Signal Q comes from', slot: 'The quiet slot for a reply is', 'reply-shows': 'An answer in that slot would show',
  worked: 'Did the treatment meet the goal?', 'filter-took': 'The filter took out', 'salt-is': 'The salt is now'
};
var EVIDENCE = { ship: 'Ship telescope record', vale: 'Vale’s recorder', dropout: 'The gap record', silhouette: 'The silhouette model', day: 'Day reading', night: 'Night reading', full: 'Day and night reading', scale: 'Crew supply gauge' };
/* The three records of the dimming star, by the names their buttons use, and how many are read (CX-07 finding 7). */
var RECORDS = { ship: 'the ship telescope record', vale: 'Vale’s recorder', dropout: 'the gap record' };
function recordsLeft(m) { return Object.keys(RECORDS).filter(function (x) { return !has(m.flags.sky, x); }); }
function recordsRead(m) {
  var all = Object.keys(RECORDS).length, left = recordsLeft(m); if (!left.length) return 'All ' + all + ' records are read.';
  return (all - left.length) + ' of ' + all + ' read. Still to read: ' + left.map(function (x) { return RECORDS[x]; }).join(' and ') + '.';
}
/* The value keeps the unit the chart gives it: a share in %, and its uncertainty in percentage points. */
function recordWords(action, r) {
  var g = r.reading, name = cap(RECORDS[action.record]); if (g.value === null || g.value === undefined) return [name + ': ' + String(g.appearance).split(';')[0] + '.', cap(String(g.appearance).split('; ')[1] || '') , cap(g.missing || '')];
  return [name + ': dips of ' + g.value + ' % ± ' + r.uncertainty + ' percentage points.', cap(g.appearance)];
}
function claimControls(prefix, spec, evidence, labels) {
  var out = [];
  Object.keys(spec).forEach(function (k) {
    out.push({ kind: 'pick', key: prefix + '.a.' + k, label: QUESTIONS[k] || cap(words(k)), options: opt(spec[k]) });
    out.push({ kind: 'pick', key: prefix + '.e.' + k, label: 'Evidence for: ' + (QUESTIONS[k] || cap(words(k))), options: opt(evidence, labels), multi: true });
  });
  return out;
}
function claimsFrom(ui, prefix, spec, allowed) {
  var claims = {}, keys = Object.keys(spec);
  for (var i = 0; i < keys.length; i++) {
    var a = ui[prefix + '.a.' + keys[i]], e = (ui[prefix + '.e.' + keys[i]] || []).filter(function (x) { return !allowed || has(allowed, x); });
    if (a !== undefined && !has(spec[keys[i]], a)) a = undefined;
    if (a === undefined) return { error: 'Answer “' + (QUESTIONS[keys[i]] || cap(words(keys[i]))) + '” first.' };
    if (!e.length) return { error: 'Pick the evidence for “' + (QUESTIONS[keys[i]] || cap(words(keys[i]))) + '”.' };
    claims[keys[i]] = { answer: a, evidence: e.slice() };
  }
  return claims;
}
var go = { kind: 'do', label: 'Go on', action: { op: 'beat.complete' }, main: true };
function power(m) {
  return [{ kind: 'pick', key: 'power', label: 'Switch on (600 W in all)', options: opt(Object.keys(LOADS), LOADS), multi: true, initial: m.power.on.slice() },
    { kind: 'send', label: 'Set the switches', build: function (ui) { return { op: 'power.apply', on: (ui.power || m.power.on).slice() }; } }];
}

/* ---- the open investigation, whatever the beat ---- */
function caseSections(c, ctx) {
  var M = ctx.Machine, v = M.caseView(c.mission), view = v.view, read = v.readings.map(function (r) { return r.id; }), out = [];
  var labels = {}; v.readings.forEach(function (r) { labels[r.id] = named(r); });
  out.push({ heading: view.question, note: v.guided ? 'This case is guided: it will not count toward a rank.' : null, controls:
    v.instruments.filter(function (i) { return !has(read, i); }).map(function (i) { return { kind: 'do', label: readLabel(i), action: { op: 'case.observe', id: i, record: true } }; })
      .concat(v.readings.map(function (r) { return { kind: 'text', text: named(r) + ': ' + (r.values ? paired(r) : r.value === null || r.value === undefined ? (r.appearance || 'no number') : r.value + ' ' + (r.unit || '') + (r.uncertainty ? ' ± ' + r.uncertainty : '') + warm(r)) + (!r.values && r.appearance && r.value !== null && r.value !== undefined ? ', ' + r.appearance : '') }; })) });
  var rules = counts(v); if (rules) out.push(rules);
  if (v.topic === 'technician') out.push({ heading: 'Treat a sample', controls: [
    { kind: 'pick', key: 'case.steps', label: 'Steps, in this order', options: opt(view.steps), multi: true },
    { kind: 'pick', key: 'case.temp', label: 'Meter temperature', options: opt(view.temperatures, { 25: '25 °C', 35: '35 °C' }) },
    { kind: 'send', label: 'Run the treatment', build: function (ui) { return (ui['case.steps'] || []).length && ui['case.temp'] !== undefined ? { op: 'case.run', setup: { steps: ui['case.steps'].slice(), tempC: ui['case.temp'] } } : { error: 'Choose at least one step and the temperature.' }; } },
    { kind: 'do', label: 'Clear the bench display', action: { op: 'case.clearRuns' } }] });
  if (v.topic === 'investigator') out.push({ heading: 'Try one change', note: 'At most ' + view.maxChanges + ' different changes count as an investigation. Tried so far: ' + (v.tried.length ? v.tried.map(function (k) { return changeWords(v, k); }).join('; ') : 'none') + '.', controls: [
    { kind: 'pick', key: 'case.change', label: 'Change', options: Object.keys(view.changes).map(function (k) { return { value: k, label: view.changes[k] }; }) },
    { kind: 'pick', key: 'case.control', label: 'Keep an unchanged tray beside it', options: [{ value: true, label: 'Yes' }, { value: false, label: 'No' }] },
    { kind: 'send', label: 'Run three days', build: function (ui) { return ui['case.change'] !== undefined && ui['case.control'] !== undefined ? { op: 'case.run', setup: { change: ui['case.change'], control: ui['case.control'] } } : { error: 'Choose the change and whether to keep an unchanged tray.' }; } },
    { kind: 'do', label: 'Clear the bench display', action: { op: 'case.clearRuns' } }] });
  var trial = lastTrial(v); if (trial) out.push(trial);
  /* Rank 4: a fair comparison. The player chooses what to match and whether the trays trade places; every run is listed. */
  if (v.topic === 'researcher') out.push({ heading: 'Run your own comparison', note: 'Tray A has the ribbed panel, tray B the smooth one. ' + view.fixed.draft, controls: [
    { kind: 'pick', key: 'case.equal', label: 'Make the same in both trays', options: opt(view.matchable, MATCH), multi: true },
    { kind: 'pick', key: 'case.swap', label: 'Run twice with the trays’ places traded, and average', options: [{ value: true, label: 'Yes' }, { value: false, label: 'No' }] },
    { kind: 'send', label: 'Run the comparison', build: function (ui) { return ui['case.swap'] !== undefined ? { op: 'case.run', setup: { equal: (ui['case.equal'] || []).slice(), swap: ui['case.swap'] } } : { error: 'Choose whether the trays trade places.' }; } }]
    .concat(runLines(v)).concat([{ kind: 'do', label: 'Clear the bench display', action: { op: 'case.clearRuns' } }]) });
  /* Rank 5: a plan for the second habitat. The last run is the plan; an earlier run is chosen to compare it with. */
  if (v.topic === 'steward') out.push({ heading: 'Plan the days ahead', note: 'Goal: at least ' + view.growthGoal + ' mmol of carbon gained, with water and battery never empty. The last plan you run is your plan.', controls: [
    { kind: 'pick', key: 'case.lamp', label: 'Lamp hours a day', options: view.lampHours.map(function (h) { return { value: h, label: h + ' h' }; }) },
    { kind: 'pick', key: 'case.drip', label: 'Drip', options: opt(view.drip) },
    { kind: 'pick', key: 'case.shade', label: 'Shade cloth', options: [{ value: true, label: 'On' }, { value: false, label: 'Off' }] },
    { kind: 'send', label: 'Run the plan', build: function (ui) { return ui['case.lamp'] !== undefined && ui['case.drip'] !== undefined && ui['case.shade'] !== undefined ? { op: 'case.run', setup: { lampHours: ui['case.lamp'], drip: ui['case.drip'], shade: ui['case.shade'] } } : { error: 'Choose the lamp hours, the drip and the shade.' }; } }]
    .concat(runLines(v)).concat([{ kind: 'do', label: 'Clear the bench display', action: { op: 'case.clearRuns' } }]) });
  if (view.claims) {
    var before = v.topic === 'steward' ? v.runs.slice(0, -1).map(function (r, i) { return { value: i, label: 'Plan ' + (i + 1) + ': ' + planWords(r.setup) }; }) : [];
    out.push({ heading: 'Your conclusion', note: v.topic === 'steward' ? (before.length ? 'Your plan is plan ' + v.runs.length + '. Say what it gained and gave up against an earlier one.' : 'Run two plans first: your plan, and an earlier one to compare it with.') : null,
      controls: (before.length ? [{ kind: 'pick', key: 'case.compare', label: 'Compare your plan with', options: before }] : []).concat(claimControls('case', view.claims, read, labels)).concat([{ kind: 'send', label: 'Submit', main: true, build: function (ui) {
        var cl = claimsFrom(ui, 'case', view.claims, read); if (cl.error) return cl; var a = { claims: cl };
        if (v.topic === 'steward') { if (ui['case.compare'] === undefined || !(ui['case.compare'] >= 0 && ui['case.compare'] < v.runs.length - 1)) return { error: 'Run a second plan and choose the earlier one to compare with.' }; a.compare = ui['case.compare']; }
        return { op: 'case.submit', answer: a }; } }]) });
  }
  else if (v.topic === 'investigator') {
    var ruled = view.causes.filter(function (k) { return !has(ctx.ui['case.cand'] || [], k); }), ctl = [{ kind: 'pick', key: 'case.cand', label: 'Causes still possible', options: opt(view.causes), multi: true }];
    ruled.forEach(function (k) { ctl.push({ kind: 'pick', key: 'case.against.' + k, label: 'Reading that rules out ' + k, options: opt(read, labels) }); });
    ctl.push({ kind: 'pick', key: 'case.next', label: 'Next reading to take', options: opt(view.missing.concat(['none'])) });
    ctl.push({ kind: 'send', label: 'Submit', main: true, build: function (ui) {
      var cand = (ui['case.cand'] || []).filter(function (k) { return has(view.causes, k); }), against = {}; if (!cand.length) return { error: 'Choose at least one cause that is still possible.' };
      for (var i = 0; i < view.causes.length; i++) { var k = view.causes[i]; if (has(cand, k)) continue; if (ui['case.against.' + k] === undefined || !has(read, ui['case.against.' + k])) return { error: 'Link a reading that rules out ' + k + '.' }; against[k] = ui['case.against.' + k]; }
      var a = { candidates: cand.slice(), against: against }; if (ui['case.next'] !== undefined && ui['case.next'] !== 'none' && has(view.missing, ui['case.next'])) a.next = ui['case.next']; return { op: 'case.submit', answer: a }; } });
    out.push({ heading: 'Your conclusion', controls: ctl });
  } else out.push({ heading: 'Your conclusion', controls: [{ kind: 'text', text: 'This investigation has no answer form on this screen yet.' }] });
  out.push({ heading: 'Help', note: 'A hint makes this case guided. The story still goes on.', controls: [
    { kind: 'do', label: 'Hint', action: { op: 'case.help', level: 1 } }, { kind: 'do', label: 'Stronger hint', action: { op: 'case.help', level: 2 } },
    { kind: 'do', label: 'Show a worked example', action: { op: 'case.help', level: 3 } }, { kind: 'do', label: 'Set this case aside', action: { op: 'case.setAside' } }] });
  return out;
}
/* A reading's name always says which sample or moment it belongs to: "X · Water meter", "after · Water meter". */
function named(r) { var at = String(r.id).indexOf('.'), g = at > 0 ? r.id.slice(0, at) : ''; return at > 0 ? (GROUPS[g] || cap(words(g))) + ' · ' + (r.label || words(r.id.slice(at + 1))) : (r.label || cap(words(r.id))); }
/* A meter reading depends on how warm the water was, so the temperature is shown with it (CX coast-run-11). */
function warm(r) { return typeof r.tempC === 'number' && r.quantity === 'conductivity' ? ', water at ' + r.tempC + ' °C' : ''; }
/* Rank 4 and 5 readings and runs come as pairs or small tables; these put them in words. Nothing here judges anything. */
var MATCH = { light: 'Light on the tray', startWater: 'Water at the start', leafCount: 'Number of leaves' };
function num(x) { return typeof x === 'number' && isFinite(x) ? String(Math.round(x * 100) / 100) : 'not known'; }
function paired(r) {
  var w = r.values || {}, u = r.unit ? ' ' + r.unit : '', pm = r.uncertainty ? ' ± ' + r.uncertainty : '';
  if (w.A !== undefined && w.B !== undefined) return 'tray A ' + num(w.A) + pm + u + ', tray B ' + num(w.B) + pm + u;
  if (Array.isArray(w.days)) return w.days.map(function (d, i) { return 'day ' + (i + 1) + ' ' + words(d); }).join(', ');
  if (w.water !== undefined) return 'water ' + num(w.water) + ' ' + (w.waterUnit || 'L') + ', battery ' + num(w.battery) + ' ' + (w.batteryUnit || 'Wh');
  return 'recorded';
}
function planWords(p) { return p && typeof p === 'object' ? 'lamp ' + num(p.lampHours) + ' h, drip ' + words(p.drip) + ', shade ' + (p.shade ? 'on' : 'off') : 'not known'; }
var CHECKS = { leaves: 'leaves', growth: 'growth', water: 'water', battery: 'battery', salt: 'salt' }, UNITS = { growth: 'mmol', water: 'L', battery: 'Wh', salt: 'mmol/L' };
function runWords(topic, run) {
  var r = run && run.result, p = run && run.setup; if (!r || !p) return 'no result';
  if (r.ok === false) return 'did not run' + (r.reason ? ': ' + r.reason : '');
  if (topic === 'researcher') return 'matched ' + (p.equal && p.equal.length ? p.equal.map(function (k) { return (MATCH[k] || words(k)).toLowerCase(); }).join(', ') : 'nothing') + ', places ' + (p.swap ? 'traded' : 'not traded') + ': tray A ' + num(r.A) + ' ± ' + num(r.uncertainty) + ' ' + (r.unit || 'mL') + ', tray B ' + num(r.B) + ' ± ' + num(r.uncertainty) + ' ' + (r.unit || 'mL');
  var ind = r.indicators || {}, parts = Object.keys(UNITS).filter(function (k) { return typeof ind[k] === 'number'; }).map(function (k) { return (k === 'growth' ? 'carbon gained ' : k === 'salt' ? 'salt at the end ' : 'lowest ' + k + ' ') + num(ind[k]) + ' ' + UNITS[k]; });
  var failed = r.checks && typeof r.checks === 'object' && !Array.isArray(r.checks) ? Object.keys(CHECKS).filter(function (k) { return r.checks[k] === false; }) : [];
  return planWords(p) + ': ' + (r.stable === true ? 'stable' : r.stable === false ? 'not stable' : 'ran') + (parts.length ? '; ' + parts.join(', ') : '') + (failed.length ? '; not met: ' + failed.join(', ') : '');
}
function runLines(v) { return v.runs.map(function (r, i) { return { kind: 'text', text: (v.topic === 'steward' ? 'Plan ' : 'Run ') + (i + 1) + ': ' + runWords(v.topic, r) + '.' }; }); }
/* Rank 3: the last trial still on the bench, both trays, and the earlier ones in a line each. It is worked out from the saved
   setups, so it reads the same after a reload (CC-07 r01 review). Only what a look at the trays shows: salt, moisture and the
   tank are left out, because a fresh case may lack the instrument for them on purpose. */
var DAYS = ['no days', 'one day', 'two days', 'three days', 'four days', 'five days'];
function daysWords(hours) { var d = hours / 24; return DAYS[d] || num(d) + ' days'; }
function changeWords(v, k) { return (v.view.changes && v.view.changes[k]) || cap(words(k)); }
function trayWords(t) { return ' tray is ' + t.appearance + ', leaf firmness ' + num(t.turgor) + ' %. ' + (t.recovered ? 'It recovered.' : 'It has not recovered.'); }
function lastTrial(v) {
  if (v.topic !== 'investigator' || !v.runs.length) return null;
  var at = v.runs.length - 1, run = v.runs[at], r = run.result; if (!r || !r.changed) return null;
  var lines = ['Change: ' + changeWords(v, run.setup.change) + '. Time: ' + daysWords(r.hours) + '.', 'The changed' + trayWords(r.changed),
    r.unchanged ? 'The unchanged' + trayWords(r.unchanged) : 'No unchanged tray was kept, so there is nothing to compare with.', r.feedback];
  v.runs.slice(0, at).forEach(function (x, i) { lines.push('Earlier trial ' + (i + 1) + ': ' + changeWords(v, x.setup.change) + '. ' + (x.result.fixed ? 'The changed tray recovered.' : 'The changed tray did not recover.')); });
  return { id: 'gx-mission-trial', heading: 'Your last trial', controls: lines.map(function (t) { return { kind: 'text', text: t }; }) };
}
function range(x, unit) { return x[0] !== null && x[1] !== null ? x[0] + ' to ' + x[1] + unit : x[0] !== null ? 'at least ' + x[0] + unit : 'at most ' + x[1] + unit; }
var RANGE_NAMES = { light: ['Light', ' %'], moisture: ['Root-zone moisture', ' %'], conductivity: ['Conductivity', ' µS/cm'], rootAir: ['Root air', ' %'], reservoir: ['Tank level change', ' L a day'] };
/* The rules a conclusion is judged by, shown before any answer is asked for. */
function counts(v) {
  var w = v.view, out = [];
  if (w.clearBelow !== undefined) out.push('Pure water reads about ' + w.blank.value + ' ' + w.blank.unit + ' on this meter. Above ' + w.clearBelow + ' ' + w.blank.unit + ' means something is dissolved.');
  if (w.limits) out.push('Goal: grit at most ' + w.limits.grit + ' ' + w.limits.gritUnit + ', conductivity at most ' + w.limits.conductivity + ' ' + w.limits.conductivityUnit + '.');
  if (w.ranges) Object.keys(w.ranges).forEach(function (k) { var n = RANGE_NAMES[k] || [k, '']; var span = range(w.ranges[k], n[1]); out.push(n[0] + (/^at /.test(span) ? ' should be ' : ' is normal at ') + span + '.'); });
  if (w.signs) Object.keys(w.signs).forEach(function (c) { var g = w.signs[c], odd = Object.keys(g).filter(function (k) { return g[k] !== 'ok' && g[k] !== 'steady'; }).map(function (k) { return k === 'appearance' ? 'plant looks ' + g[k] : ((RANGE_NAMES[k] || [k])[0].toLowerCase() + ' ' + g[k]); }); out.push('Signs of ' + c + ': ' + (odd.join(', ') || 'none') + '.'); });
  return out.length ? { heading: 'What counts', controls: out.map(function (t) { return { kind: 'text', text: t }; }) } : null;
}
function storyCase(topic, label) { return [{ kind: 'do', label: label, action: { op: 'case.open', topic: topic, story: true }, main: true }]; }

function stripes(m, M) { return { heading: 'The Kestrel’s stripe', controls: opt(M.STRIPES).map(function (o) { return { kind: 'do', label: o.label.charAt(0).toUpperCase() + o.label.slice(1), action: { op: 'stripe.choose', stripe: o.value }, pressed: m.flags.stripe === o.value }; }) }; }
/* A name is chosen, never typed. */
function names(m) { return { heading: 'Name the planet', note: m.flags.planetName ? 'It is called ' + m.flags.planetName + '.' : null, controls: ['Pelara', 'Verdance', 'Haven', 'Mira’s Rest'].map(function (n) { return { kind: 'do', label: n, action: { op: 'planet.name', name: n }, pressed: m.flags.planetName === n }; }) }; }
/* ---- one step of one beat ---- */
function stepSections(step, ctx) {
  var m = ctx.mission, M = ctx.Machine, f = m.flags, r = ctx.route, k = m.sims.rescue;
  switch (step) {
    case 'breaker': return [{ controls: [{ kind: 'do', label: 'Close the breaker', action: { op: 'breaker.on' }, main: true }] }];
    case 'rescue-power': return [{ heading: 'Power', note: 'Vale’s call needs the radio. Kite needs the drone bay.', controls: power(m) },
      stripes(m, M)];
    case 'rehearse': case 'reach-vale':
      var two = k.stage !== 'axis';
      return [{ heading: two ? 'Kite’s velocity, both directions' : 'Kite’s speed along the line', note: 'Kite flies straight for 4 seconds. Vale keeps drifting.' + (k.last ? ' Last try: ' + k.last.join(', ') + ' m/s.' : ''), controls: [
        { kind: 'step', key: 'ux', label: 'Along', min: -3, max: 3, step: 0.5, unit: 'm/s', initial: 0 }].concat(two ? [{ kind: 'step', key: 'uy', label: 'Across', min: -3, max: 3, step: 0.5, unit: 'm/s', initial: 0 }] : [], [
        { kind: 'send', label: 'Send Kite', main: true, build: function (ui) { return { op: 'rescue.fire', u: [ui.ux || 0, two ? ui.uy || 0 : 0] }; } }]) }];
    case 'recorder': return [{ controls: [{ kind: 'do', label: 'Clip Vale’s recorder to the mount beside her seat', action: { op: 'recorder.clip' }, main: true }] }];
    case 'recall': return [{ controls: [{ kind: 'do', label: 'Recall Kite', action: { op: 'kite.recall' }, main: m.power.kite !== 'docked' }] }, { heading: 'Power', note: 'The telescope needs 400 W.', controls: power(m) }];
    case 'two-records': return [{ heading: 'Records of the dimming star: ' + (3 - recordsLeft(m).length) + ' of 3 read', controls: Object.keys(RECORDS).map(function (x) { return { kind: 'do', label: 'Read ' + RECORDS[x], action: { op: 'sky.observe', record: x }, pressed: has(f.sky, x) }; }) }];
    case 'explain-dips': return [{ heading: 'Try the silhouette', note: 'Planet width as a share of the star’s width.', controls: [{ kind: 'step', key: 'sil', label: 'Width', min: 0.05, max: 0.5, step: 0.05, unit: 'of the star', initial: 0.2 }, { kind: 'send', label: 'Cross the star', build: function (ui) { return { op: 'sky.silhouette', k: ui.sil === undefined ? 0.2 : ui.sil }; } }] },
      { heading: 'What the records show', controls: claimControls('sky', M.claims.sky, f.sky.concat(f.silhouette ? ['silhouette'] : []), EVIDENCE).concat([{ kind: 'send', label: 'Explain', main: true, build: function (ui) { var c = claimsFrom(ui, 'sky', M.claims.sky); return c.error ? c : { op: 'sky.explain', claims: c }; } }]) }];
    case 'fit-first': case 'fit-second':
      var which = step === 'fit-first' ? 'first' : 'second', d = M.dips[which];
      return [{ heading: 'Fit a planet to the ' + which + ' dip', note: 'The star dims by ' + (d.dip * 100) + ' % (± ' + (d.uncertainty * 100) + ').', controls: [{ kind: 'step', key: 'fit', label: 'Planet width', min: 0.05, max: 0.5, step: 0.05, unit: 'of the star', initial: 0.1 },
        { kind: 'send', label: 'Compare with the record', main: true, build: function (ui) { return { op: 'sky.fit', which: which, k: ui.fit === undefined ? 0.1 : ui.fit }; } }] }];
    case 'claim': return [{ heading: 'How far does this evidence go?', controls: [['candidate', 'A candidate planet'], ['need-more', 'We need another observation'], ['confirmed', 'A confirmed planet']].map(function (x) { return { kind: 'do', label: x[1], action: { op: 'sky.claim', claim: x[0] } }; }) }];
    case 'recon': return [{ controls: [{ kind: 'do', label: 'Fly the close pass', action: { op: 'recon.pass' }, main: true }] }];
    case 'site': return [{ heading: 'Where will the field station stand?', controls: [{ kind: 'do', label: 'The ridge bench', action: { op: 'site.choose', site: 'ridge' }, pressed: m.branch.site === 'ridge' }, { kind: 'do', label: 'The sheltered basin', action: { op: 'site.choose', site: 'basin' }, pressed: m.branch.site === 'basin' }] }];
    case 'land': return [{ note: ctx.scene === 'bridge' || ctx.scene === 'orbit' ? 'Go to orbit, start the descent, and land wherever the panel says “Clear to land”.' : 'Land wherever the panel says “Clear to land”.', controls: [] }];
    case 'arrive': return [{ note: r ? 'The ' + m.branch.site + ' site is ' + Math.round(r.station) + ' m from here. Walk or fly there; the survey pin marks it.' : null, controls: [{ kind: 'do', label: 'Use assisted travel instead', action: { op: 'station.skip' } }] }];
    case 'shelter': var dp = ctx.deploy, clear = !dp || dp.ok; return [{ note: clear ? 'You are clear of the case. The ramp opens toward the front.' : dp.reason + (dp.standAt && ctx.way && ctx.way(dp.standAt.n) ? ' The clear spot in front of the case: ' + ctx.way(dp.standAt.n) + '.' : ''), controls: (!clear && dp.standAt && ctx.scene === 'surface' ? [{ kind: 'do', label: 'Step back to a clear spot', host: 'stepback', main: true }] : []).concat([{ kind: 'do', label: 'Deploy the shelter', action: { op: 'shelter.deploy' }, main: clear }]) }];
    case 'hose': return [{ controls: [{ kind: 'do', label: 'Connect the loose hose to the return line', action: { op: 'hose.set', connected: true }, main: true }] }];
    case 'samples': return [{ note: ctx.wet ? 'You are standing in water.' : 'There is no water here. The channel is dry.' + (r ? ' The coast is ' + Math.round(r.coast) + ' m away.' : ''), controls: ['clear', 'cloudy'].map(function (x) { return { kind: 'do', label: 'Take the ' + x + ' sample', host: 'sample', which: x, pressed: has(f.samples, x) }; }) }];
    case 'observe-water': return [{ controls: storyCase('observer', 'Compare the two samples at the bench') }];
    case 'treat-water': return [{ controls: storyCase('technician', 'Treat the water at the bench') }];
    case 'diagnose': return [{ controls: storyCase('investigator', 'Find what is holding the plant back') }];
    case 'air': return [{ heading: 'Bay air', controls: [['day', 'Read by day'], ['night', 'Read by night'], ['full', 'Read over day and night'], ['scale', 'Look at the crew supply gauge']].map(function (x) { return { kind: 'do', label: x[1], action: { op: 'air.observe', span: x[0] }, pressed: has(f.air, x[0]) }; }) },
      { heading: 'What the readings show', controls: claimControls('air', M.claims.air, f.air, EVIDENCE).concat([{ kind: 'send', label: 'Explain', main: true, build: function (ui) { var c = claimsFrom(ui, 'air', M.claims.air); return c.error ? c : { op: 'air.explain', claims: c }; } }]) }];
    case 'two-cycles':
      var bay = m.sims.bay, set = function (key, label, values, names) { return values.map(function (v) { return { kind: 'do', label: label + ': ' + ((names && names[v]) || v), action: { op: 'bay.set', key: key, value: v }, pressed: bay[key] === v }; }); };
      return [{ heading: 'The grow bay', note: 'Installed now: water ' + (bay.water || 'none') + ', drain ' + bay.drain + ', hose ' + (bay.connected ? 'connected' : 'loose') + ', lamp ' + bay.lampHours + ' h.', controls:
        set('water', 'Water', ['cloudy', 'filtered', 'treated']).concat(set('drain', 'Drain', ['open', 'closed']), set('lampHours', 'Lamp', [0, 4, 8, 12], { 0: 'off', 4: '4 h', 8: '8 h', 12: '12 h' }),
          [{ kind: 'do', label: bay.connected ? 'Disconnect the hose' : 'Connect the hose', action: { op: 'hose.set', connected: !bay.connected } }, { kind: 'do', label: 'Run two days and nights', action: { op: 'bay.run' }, main: !bay.ran }, { kind: 'do', label: 'Inspect', action: { op: 'bay.inspect' }, main: bay.ran }]) }];
    case 'module': var bd = ctx.build, open = !bd || bd.ok; return [{ heading: 'One module now, the other can be earned later', note: open ? '' : bd.reason, controls: (!open && bd.standAt && ctx.scene === 'surface' ? [{ kind: 'do', label: 'Step clear of the station', host: 'stepclear', main: true }] : []).concat([{ kind: 'do', label: 'Build the observatory', action: { op: 'module.choose', module: 'observatory' } }, { kind: 'do', label: 'Build the larger greenhouse', action: { op: 'module.choose', module: 'greenhouse' } }]) }];
    case 'isolate': return [{ heading: 'A rhythm on the relay. What separates the call from interference?', note: m.branch.module === 'greenhouse' ? 'Channels: wired probe and isolated probe. What changes if we switch off the receiver?' : null, controls: [['direction', 'Scan for its direction'], ['reference', 'Compare with an isolated sensor'], ['louder', 'Turn it up']].map(function (x) { return { kind: 'do', label: x[1], action: { op: 'signal.isolate', method: x[0] } }; }) }];
    case 'archive': return [{ controls: [{ kind: 'do', label: 'Read the archived exchanges', action: { op: 'signal.archive' }, main: true }] }];
    case 'reply': return [{ heading: 'Where does the reply go?', note: 'Archive: three relay calls, then one reply. The new row has three relay calls and an empty space.', controls: [1, 2, 3, 4].map(function (n) { return { kind: 'do', label: 'Slot ' + n, action: { op: 'signal.reply', slot: n } }; }) }];
    case 'contact': return [{ heading: 'Send a new pattern', controls: [{ kind: 'pick', key: 'pattern', label: 'Marks in the four slots', options: [0, 1, 2, 3].map(function (i) { return { value: i, label: 'Slot ' + (i + 1) }; }), multi: true },
      { kind: 'send', label: 'Send', main: true, build: function (ui) { var on = ui.pattern || []; return on.length ? { op: 'signal.test', pattern: [0, 1, 2, 3].map(function (i) { return has(on, i) ? 1 : 0; }) } : { error: 'Mark at least one slot.' }; } }] }];
    case 'safe-arrival': return [{ controls: [{ kind: 'do', label: 'Check the safe-arrival signal', action: { op: 'arrival.check' }, main: true }] }];
    case 'cross': return [{ note: 'Board the Kestrel, climb to orbit, and choose Dock with the station.', controls: [] }];
    case 'lamps': return [{ heading: 'Two lights at the outpost', controls: [['beacon', 'Focus on the first lamp'], ['service', 'Focus on the second lamp']].map(function (x) { return { kind: 'do', label: x[1], action: { op: 'dock.focus', lamp: x[0] }, pressed: has(f.lamps, x[0]) }; }) }];
    case 'pear': return [{ controls: [{ kind: 'do', label: 'Inspect the service craft', action: { op: 'dock.inspect' }, main: true }] }];
    case 'home': return [{ note: 'Undock, descend, land near the field station and walk to it.' + (r ? ' It is ' + Math.round(r.station) + ' m from here.' : ''), controls: [] }];
  }
  return [{ controls: [] }];
}
function view(ctx) {
  var m = ctx.mission, M = ctx.Machine, o = M.objective(m), sections;
  if (m.ranks && m.ranks.active) sections = caseSections({ mission: m }, ctx);
  else if (o.beat === 'open') sections = [{ heading: 'Free flight', note: 'The expedition is complete. Fly anywhere, or study a fresh case for a rank.' + (m.ranks.earned && m.ranks.earned.length ? ' Ranks earned: ' + m.ranks.earned.map(function (k) { return cap(words(k)); }).join(', ') + '.' : '') + (m.flags.blueprint ? ' Saved plan: ' + planWords(m.flags.blueprint) + '.' : ''), controls: ['observer', 'technician', 'investigator', 'signal', 'researcher', 'steward'].map(function (t) { var stuck = m.ranks.topics && m.ranks.topics[t] && m.ranks.topics[t].wrongRun >= 3; return stuck ? { kind: 'do', label: 'Look at a worked ' + t + ' example', action: { op: 'case.example', topic: t } } : { kind: 'do', label: 'Open a fresh ' + t + ' case', action: { op: 'case.open', topic: t } }; }) }];
  else if (o.step === null) sections = (o.beat === 'kestrel' ? [stripes(m, M)] : o.beat === 'transit' ? [names(m)] : []).concat([{ controls: [go] }]);
  else sections = stepSections(o.step, ctx);
  if (!ctx.free && (o.beat === 'kestrel' || o.beat === 'rescue' || o.beat === 'transit' || o.beat === 'survey')) sections.push({ heading: 'Or explore first', note: 'Free exploration lets you descend and land now. The story waits where it is.', controls: [{ kind: 'do', label: 'Explore freely', host: 'free', on: true }] });
  else if (ctx.free && o.beat !== 'open') sections.push({ controls: [{ kind: 'do', label: 'Back to the story’s route', host: 'free', on: false }] });
  var rank = M.rank(m);
  return { beat: o.beat, title: o.title, text: m.ranks && m.ranks.active ? 'An investigation is open.' : o.step === 'two-records' ? 'Compare three records: the ship telescope, Vale’s recorder and the gap record.' : o.text,
    invite: o.step === 'breaker' ? 'Open Mission to find the breaker. It wakes the ship.' : '', left: o.left, step: o.step, rank: rank.name || null, sections: sections };
}
/* A worked example in words: the idea, what was read, what was concluded. It is a different case from the open one. */
function example(x) {
  var parts = ['Worked example, a different case'];
  if (x.concept) parts.push('The idea: ' + x.concept);
  if (x.readings && x.readings.length) parts.push('Read: ' + x.readings.map(function (r) { return named(r) + ' ' + (r.value === null || r.value === undefined ? (r.appearance || r.qualitative || '') : r.value + ' ' + (r.unit || '') + warm(r)); }).join('; '));
  var a = x.answer || {};
  if (a.claims) parts.push('Concluded: ' + Object.keys(a.claims).map(function (k) { return (QUESTIONS[k] || k) + ' ' + a.claims[k].answer; }).join('; '));
  else if (a.candidates) parts.push('Concluded: still possible: ' + a.candidates.join(', ') + (a.next ? '. Next reading: ' + a.next : ''));
  return parts.join('. ');
}
/* Plain words from whatever the expedition answered. */
function feedback(action, r, mission) {
  if (!r) return '';
  if (r.error) return r.error;
  if (!r.ok) return r.reason || 'That did not work.';
  var said = [], seen = {};
  function add(x) { if (typeof x === 'string' && x && !seen[x]) { seen[x] = true; said.push(/[.!?]$/.test(x) ? x : x + '.'); } }
  function reading(g) { if (!g || typeof g !== 'object') return; if (g.values) { add((g.label || 'Reading') + ': ' + paired(g)); return; } var v = g.value === null || g.value === undefined ? null : g.value + (g.unit ? ' ' + g.unit : '') + (g.uncertainty ? ' ± ' + g.uncertainty : ''); add([g.instrument || g.label, v, g.appearance, g.missing].filter(Boolean).join(': ').replace(/: ([^:]*)$/, ', $1').replace(/^([^,:]*), /, '$1: ')); }
  if (action && action.op === 'sky.observe' && r.reading) { recordWords(action, r).forEach(add); if (r.already) add('Already read'); if (mission) add(recordsRead(mission)); return said.join(' '); }
  add(r.feedback); add(r.why); add(r.sees); add(r.note); add(r.hint); add(r.departure && 'Ready to cross: ' + r.departure); add(r.reading && r.reading.values ? null : r.appearance); add(r.reading && r.reading.values ? 'It stays on the bench list for this case' : r.notRecorded);
  if (r.reading) reading(r.reading);
  if (r.value !== undefined && r.unit) add(r.value + ' ' + r.unit + (r.label ? ' (' + r.label.toLowerCase() + ')' : ''));
  if (r.usedW !== undefined) add('Using ' + r.usedW + ' W, ' + r.spareW + ' W spare');
  if (r.freedW) add('Kite is docked. ' + r.freedW + ' W is free again');
  if (r.blocked !== undefined) add('That silhouette blocks ' + (Math.round(r.blocked * 1000) / 10) + ' % of the starlight');
  if (r.result && action && action.op === 'case.run' && action.setup && (action.setup.equal || action.setup.lampHours !== undefined)) add(cap(runWords(action.setup.equal ? 'researcher' : 'steward', { setup: action.setup, result: r.result })));
  else if (r.result) { add(r.result.feedback); if (Array.isArray(r.result.checks)) add((r.result.viable ? 'The bay holds over two days and nights' : 'Not yet') + ': ' + r.result.checks.map(function (c) { return c.label + ' ' + c.value + ' ' + (c.unit || '') + (c.ok ? '' : ' (not ok)'); }).join('; '));
    /* A steward plan answers with named checks, not a list (CX bench-ramp-12). */
    else if (r.result.checks && typeof r.result.checks === 'object') add('Checks: ' + Object.keys(r.result.checks).map(function (k) { var c = r.result.checks[k]; return words(k) + ' ' + (c === true || c && c.ok === true ? 'ok' : c === false || c && c.ok === false ? 'not ok' : typeof c === 'object' && c ? (c.value !== undefined ? c.value + ' ' + (c.unit || '') : 'recorded') : String(c)); }).join('; ')); add(r.result.appearance && 'The plant looks ' + r.result.appearance); add(r.result.text); add(r.result.verdictText); }
  if (r.fits !== undefined) add(r.fits ? 'That width fits the dip' : 'That width does not fit the dip');
  if (r.verdict) { add(r.verdict === 'correct' ? 'That holds up' : r.verdict === 'more-evidence' ? 'More evidence is needed' : 'Not yet'); if (r.notes) Object.keys(r.notes).forEach(function (k) { add(typeof r.notes[k] === 'string' ? r.notes[k] : r.notes[k] && (r.notes[k].hint || r.notes[k].text)); }); add(r.text); }
  if (r.placed === true) add('The reply sits in slot 4');
  if (r.samples) add('Samples aboard: ' + r.samples.join(' and '));
  if (r.example) add(typeof r.example === 'string' ? r.example : r.example.text || example(r.example));
  if (r.resolved) add('Case closed' + (r.unaided ? ', unaided' : ', with help') + (r.remaining ? '. ' + r.remaining + ' more unaided for the rank' : ''));
  if (r.earned) add('Rank earned: ' + cap(words(r.earned)));
  if (r.beat) add(r.beat === 'open' ? 'The expedition is complete' : 'That part is done');
  if (r.already) add('Already done');
  (r.events || []).forEach(function (e) { if (/^grant:/.test(e)) add('New: ' + (GRANTS[e.slice(6)] || words(e.slice(6)))); if (e === 'vale:secured') add('Vale is aboard'); if (e === 'glimpse:dimming-star') add('On the telescope display a star dims, then recovers'); });
  return said.join(' ') || (action && action.op === 'stripe.choose' ? 'The stripe is painted.' : action && action.op === 'planet.name' ? 'Named.' : 'Done.');
}
/* The same outcome, short enough to sit beside the button. It only leaves words out; the full sentences stay in the status line. */
var BRIEF = 90;
function brief(action, r, mission) {
  var full = feedback(action, r, mission), res = r && r.ok && r.result, out = '', parts, i;
  if (action && action.op === 'sky.observe' && r && r.ok && r.reading) return recordWords(action, r)[0] + (mission ? ' ' + recordsRead(mission) : '');
  if (res && Array.isArray(res.checks)) {
    var bad = res.checks.filter(function (c) { return !c.ok; }).map(function (c) { return String(c.label).toLowerCase() + ' ' + c.value + (c.unit ? ' ' + c.unit : ''); });
    return res.viable ? 'The bay holds over two days and nights.' : 'Not yet.' + (bad.length ? ' Not ok: ' + bad.slice(0, 2).join(', ') + (bad.length > 2 ? ', and ' + (bad.length - 2) + ' more' : '') + '.' : '');
  }
  if (full.length <= BRIEF) return full;
  /* A pair of readings comes before the note about where it is kept. */
  parts = full.replace('It stays on the bench list for this case. ', '').replace(/([.!?]) (?=[A-Z“])/g, '$1\n').split('\n');
  for (i = 0; i < parts.length && (!i || (out + ' ' + parts[i]).length <= BRIEF); i++) out += (i ? ' ' : '') + parts[i];
  return out.length > BRIEF && out.indexOf('; ') > 0 ? out.slice(0, out.indexOf('; ')) + '.' : out;
}
root.GenesisHost = root.GenesisHost || {};
root.GenesisHost.Story = { view: view, feedback: feedback, brief: brief, QUESTIONS: QUESTIONS, readLabel: readLabel, words: words };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisHost.Story;
})(typeof globalThis !== 'undefined' ? globalThis : this);
