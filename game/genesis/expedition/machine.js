/* Genesis expedition: The First Expedition as a state machine.

     var s = Machine.create({ seed: 847291 });
     var r = Machine.act(s, { op: 'breaker.on' });        r = { ok, state, events, ... } or { ok: false, code, reason }

   act() never changes its input. A refused operation changes nothing and says why. Operations may be repeated or sent
   twice: each reward is granted once. The state is plain JSON { v, seed, beat, branch, power, notebook, ranks, sims,
   flags } for the checkpoint record's `mission` field. restore() accepts it whole or refuses it with the reason. Cases
   and habitat results are not stored. They are rebuilt from the seed and the player's choices, so a stored result can
   never disagree with its cause.

   The host owns movement, time and position. It may add `t` (simulation seconds) and `n` (unit position) to any
   operation. Nothing here measures how long a player takes. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'), require('./power.js'), require('./rescue.js'), require('./transit.js'), require('./habitat.js'), require('./notebook.js'), require('./evidence.js'), require('./cases.js'), require('./ranks.js'));
  else { var G = root.GenesisExpedition; G.Machine = factory(G.Base, G.Power, G.Rescue, G.Transit, G.Habitat, G.Notebook, G.Evidence, G.Cases, G.Ranks); }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B, Power, Rescue, Transit, Habitat, Notebook, Evidence, Cases, Ranks) {
'use strict';
var V = 2, RADIUS = 480, REACH = 15;
/* Unit vectors from deliveries/CX-01 r01 anchors.json: ridge bench R, basin bench B, salt mouth M. */
var STATIONS = { ridge: { id: 'R', n: [0.19934983226588174, 0.28401534470392265, 0.9378672231975467] }, basin: { id: 'B', n: [0.08428360707715117, 0.2546019482055276, 0.9633660371572241] } };
var COAST = { id: 'M', n: [0.07194094730482707, 0.18738131458572463, 0.9796492959447324] };
var STRIPES = ['teal', 'amber', 'rose'], MODULES = ['observatory', 'greenhouse'], GRANTS = ['station-kit', 'nursery-pear', 'station-expansion', 'explorer', 'second-module', 'telescope-compare'];
var OUT = 'out', IN = 'in';

/* The story's transit record. Fractions of starlight. Simulation values. */
var DIPS = { first: { dip: 0.04, uncertainty: 0.002, answer: 20 }, second: { dip: 0.09, uncertainty: 0.002, answer: 30 } };
var SKY = {
  ship: { instrument: 'ship telescope', value: 4, appearance: 'one dip, then the same dip again at the next expected time' },
  vale: { instrument: "Vale's recorder", value: 4, appearance: 'the same dips at the same times' },
  dropout: { instrument: 'ship telescope', value: null, appearance: 'one sudden gap; the other recorder shows steady light', missing: 'the ship sensor dropped out' }
};
var SKY_CLAIMS = {
  gap: { options: ['sensor fault', 'something crossed the star', 'cannot-tell'], right: ['sensor fault'], needs: [['dropout', 'vale'], ['dropout']], hint: 'Ask whether both instruments saw it.' },
  dips: { options: ['sensor fault', 'something crosses the star', 'a confirmed planet'], right: ['something crosses the star'], needs: [['ship', 'vale']], hint: 'Two independent instruments saw the same repeated dip. That weakens the sensor-fault idea. It does not say what crossed.' },
  'half-radius': { options: ['half the missing light', 'a quarter of the missing light', 'the same missing light'], right: ['a quarter of the missing light'], needs: [['silhouette']], hint: 'Halve the silhouette and watch how much of the disk it covers.' }
};
var AIR_CLAIMS = {
  respires: { options: ['only at night', 'only by day', 'day and night'], right: ['day and night'], needs: [['night', 'full']], also: ['day'], hint: 'The night reading is a release. Compare the day alone with the full cycle.' },
  viable: { options: ['one midday reading', 'a full day and night'], right: ['a full day and night'], needs: [['full']], also: ['day', 'night'], hint: 'Midday can look good while the whole cycle loses.' },
  crew: { options: ['yes', 'no'], right: ['no'], needs: [['scale']], hint: 'Compare the size of the plant\'s flow with the crew supply gauge.' }
};
function rate(name, light) { var g = Habitat.gasDay({ light: light }); return B.round(1e6 * (name === 'day' ? g.day : name === 'night' ? g.night : g.full), 0); }

function create(o) {
  var opt = o || {}; if (!Number.isInteger(opt.seed)) throw new TypeError('the expedition needs an integer seed');
  return { v: V, seed: opt.seed, beat: 'kestrel', branch: { site: null, module: null }, power: { breaker: false, on: [], kite: 'docked' }, notebook: Notebook.create(), ranks: Ranks.create(),
    sims: { rescue: { stage: 'axis', misses: 0, last: null }, bay: { water: null, drain: 'open', connected: false, lampHours: 0, ran: false, checked: null } },
    flags: { stripe: null, glimpse: false, rescuePower: false, recorder: false, priorTrail: opt.priorTrail === true, sky: [], skyDone: false, silhouette: false, fits: [], claim: null, recon: false, planetName: null, landing: null, landings: 0, arrived: null,
      shelter: false, hose: false, samples: [], air: [], airDone: false, leaf: false, story: [], isolated: false, archive: false, reply: false, pattern: null, contact: false, safeArrival: false, crossed: false, lamps: [], pear: false, home: false, careerExplorer: false, followups: [], blueprint: null, grants: [] } };
}

/* Beats in order. A step's `done` reads the state only. */
function resolved(topic) { return function (s) { return s.flags.story.indexOf(topic) >= 0; }; }
var BEATS = [
  { id: 'kestrel', title: 'Wake the Kestrel', steps: [
    ['breaker', 'Close the glowing breaker.', function (s) { return s.power.breaker; }],
    ['rescue-power', 'Give the radio and the drone bay power.', function (s) { return s.flags.rescuePower; }]] },
  { id: 'rescue', title: 'One step ahead', steps: [
    ['rehearse', 'Send Kite to where Vale will be, along one line.', function (s) { return s.sims.rescue.stage !== 'axis'; }],
    ['reach-vale', 'Send Kite to meet Vale after four seconds.', function (s) { return s.sims.rescue.stage === 'done'; }],
    ['recorder', 'Clip Vale\'s recorder to the mount beside her seat.', function (s) { return s.flags.recorder; }]] },
  { id: 'transit', title: 'The star that blinked', steps: [
    ['recall', 'Recall Kite and give the telescope power.', function (s) { return s.power.kite === 'docked' && (s.power.on.indexOf('telescope') >= 0 || s.flags.sky.length > 0 || s.flags.fits.length > 0); }],
    ['two-records', 'Read three records: the ship\'s, Vale\'s and the gap.', function (s) { return s.flags.priorTrail || ['ship', 'vale', 'dropout'].every(function (k) { return s.flags.sky.indexOf(k) >= 0; }); }],
    ['explain-dips', 'Say what each record shows.', function (s) { return s.flags.priorTrail || s.flags.skyDone; }],
    ['fit-first', 'Fit a planet to the first dip.', function (s) { return s.flags.fits.indexOf('first') >= 0; }],
    ['fit-second', 'Fit a planet to the deeper dip.', function (s) { return s.flags.fits.indexOf('second') >= 0; }],
    ['claim', 'Say how far this evidence goes.', function (s) { return s.flags.claim !== null; }],
    ['recon', 'Fly a close pass to check the candidate.', function (s) { return s.flags.recon; }]] },
  { id: 'survey', title: 'Two sites', steps: [['site', 'Choose the ridge or the basin.', function (s) { return s.branch.site !== null; }]] },
  { id: 'landing', title: 'First ground', steps: [['land', 'Set the ship down anywhere safe.', function (s) { return s.flags.landing !== null; }]] },
  { id: 'habitat', title: 'First leaf', steps: [
    ['arrive', 'Reach the station site on foot, by air or by assisted travel.', function (s) { return s.flags.arrived !== null; }],
    ['shelter', 'Deploy the shelter.', function (s) { return s.flags.shelter; }],
    ['hose', 'Find where the loose hose belongs.', function (s) { return s.flags.hose; }],
    ['samples', 'Collect both water samples at the coast.', function (s) { return s.flags.samples.length === 2; }],
    ['observe-water', 'Compare the two samples.', resolved('observer')],
    ['treat-water', 'Treat the water and check it.', resolved('technician')],
    ['diagnose', 'Find what is holding the plant back.', resolved('investigator')],
    ['air', 'Compare the bay air by day, by night and over both.', function (s) { return s.flags.airDone; }],
    ['two-cycles', 'Run two days and nights, then inspect.', function (s) { return s.flags.leaf; }],
    ['module', 'Choose the observatory or the larger greenhouse.', function (s) { return s.branch.module !== null; }]] },
  { id: 'signal', title: 'The missing pulse', steps: [
    ['isolate', 'Separate the call from the interference.', function (s) { return s.flags.isolated; }],
    ['archive', 'Read the archived exchanges.', function (s) { return s.flags.archive; }],
    ['reply', 'Put a reply in its slot.', function (s) { return s.flags.reply; }],
    ['contact', 'Send a new pattern and wait for it to return.', function (s) { return s.flags.contact; }],
    ['safe-arrival', 'Check the separate safe-arrival signal.', function (s) { return s.flags.safeArrival; }]] },
  { id: 'dock', title: 'Two lights', steps: [
    ['cross', 'Cross to the Telescope outpost.', function (s) { return s.flags.crossed; }],
    ['lamps', 'Focus on both lamps.', function (s) { return s.flags.lamps.length === 2; }],
    ['pear', 'Inspect the service craft.', function (s) { return s.flags.pear; }]] },
  { id: 'return', title: 'The way home', steps: [['home', 'Return to the field station.', function (s) { return s.flags.home; }]] },
  { id: 'open', title: 'Free flight', steps: [] }];
var ORDER = BEATS.map(function (b) { return b.id; });
function beatOf(s) { return BEATS[ORDER.indexOf(s.beat)]; }
function reached(s, id) { return ORDER.indexOf(s.beat) >= ORDER.indexOf(id); }
function missing(s, beat) { return beat.steps.filter(function (x) { return !x[2](s); }).map(function (x) { return { step: x[0], text: x[1] }; }); }
function objective(s) { var b = beatOf(s), m = missing(s, b); return { beat: b.id, title: b.title, step: m.length ? m[0].step : null, text: m.length ? m[0].text : b.id === 'open' ? 'Investigate another signal, compare water loops, or fly anywhere.' : 'This part is complete. Go on when you are ready.', left: m.length }; }

function distance(a, b) { return RADIUS * Math.atan2(Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]), a[0] * b[0] + a[1] * b[1] + a[2] * b[2]); }
/* Straight over-the-surface distances. Neither can be more than half the way around the planet. */
function route(s, from) { if (!s.branch.site || !B.unitVector(from)) return null; return { station: distance(from, STATIONS[s.branch.site].n), coast: distance(from, COAST.n), stationId: STATIONS[s.branch.site].id, coastId: COAST.id }; }

/* ---- operations. Each gets a private copy of the state and may change it. ---- */
function grant(s, id, events) { if (s.flags.grants.indexOf(id) < 0) { s.flags.grants.push(id); events.push('grant:' + id); } }
function put(list, x) { if (list.indexOf(x) < 0) list.push(x); }
/* A story reading is written down when there is room. A full notebook never blocks the story. */
function note(s, op, fields) {
  var r = Notebook.add(s.notebook, Object.assign({ t: op.t === undefined ? 0 : op.t, tempC: null, calibration: 'field standard', n: op.n === undefined ? null : op.n }, fields));
  if (r.ok) s.notebook = r.book; return r.ok ? { entry: r.entry.id } : { notRecorded: r.reason };
}
function fromRank(s, r) { if (r.ranks) s.ranks = r.ranks; return r; }
function strip(r, extra) { var out = Object.assign({}, r, extra); delete out.ranks; delete out.ok; delete out.book; for (var k in out) if (out[k] === undefined) delete out[k]; return out; }
function siteName(s) { return s.flags.shelter ? s.branch.site + ' station' : s.flags.landing ? 'landing' : 'Kestrel'; }
var EVERY = null, OPS = {};
function op(name, from, fields, run, until) { OPS[name] = { from: from, fields: fields, run: run, until: until || EVERY }; }

op('breaker.on', 'kestrel', [], function (s) { s.power.breaker = true; return { feedback: 'The window clears and a strip of cabin light comes on.' }; });
op('power.apply', 'kestrel', ['on'], function (s, o, ev) {
  if (!s.power.breaker) return B.fail('no-power', 'Close the breaker first.');
  var p = Power.preview(Power.KESTREL, o.on); if (!p.ok) return p;
  if (s.power.kite === 'out' && p.on.indexOf('droneBay') < 0) return B.fail('kite-out', 'Kite is still outside. Recall it before you cut the drone bay.');
  s.power.on = p.on; if (p.on.indexOf('radio') >= 0 && p.on.indexOf('droneBay') >= 0) s.flags.rescuePower = true;
  if (s.beat === 'kestrel' && p.on.indexOf('telescope') >= 0 && !s.flags.glimpse) { s.flags.glimpse = true; ev.push('glimpse:dimming-star'); }
  return { usedW: p.usedW, spareW: p.spareW };
});
op('stripe.choose', 'kestrel', ['stripe'], function (s, o) { if (STRIPES.indexOf(o.stripe) < 0) return B.fail('invalid', 'Choose one of the three stripes.'); s.flags.stripe = o.stripe; return {}; });
op('rescue.fire', 'rescue', ['u'], function (s, o, ev) {
  var k = s.sims.rescue; if (k.stage === 'done') return B.fail('already-done', 'Vale is aboard.');
  if (s.power.on.indexOf('radio') < 0 || s.power.on.indexOf('droneBay') < 0) return B.fail('no-power', 'The radio and the drone bay both need power.');
  var c = k.stage === 'axis' ? Rescue.AXIS : Rescue.FIXTURE, r = Rescue.evaluate(c, o.u); if (!r.ok) return r;
  k.last = o.u.slice(); if (!r.hit) k.misses = Math.min(1e6, k.misses + 1); else if (k.stage === 'axis') k.stage = 'plane'; else { k.stage = 'done'; s.power.kite = 'out'; ev.push('vale:secured'); }
  return { result: strip(r), stage: k.stage };
});
op('recorder.clip', 'rescue', [], function (s) { if (s.sims.rescue.stage !== 'done') return B.fail('not-yet', 'Bring Vale aboard first.'); s.flags.recorder = true; return {}; });
op('kite.recall', 'transit', [], function (s) { if (s.power.kite === 'docked') return { already: true }; s.power.kite = 'docked'; s.power.on = s.power.on.filter(function (x) { return x !== 'droneBay'; }); return { freedW: Power.KESTREL.loads.droneBay }; });
function scope(s) { return s.power.on.indexOf('telescope') < 0 ? B.fail('no-power', 'The telescope needs 400 W. Recall Kite to free 300 W.') : null; }
op('sky.observe', 'transit', ['record'], function (s, o) {
  if (!B.has(SKY, o.record)) return B.fail('invalid', 'There is no such record.'); var no = scope(s); if (no) return no;
  var k = SKY[o.record], first = s.flags.sky.indexOf(o.record) < 0; put(s.flags.sky, o.record);
  return Object.assign({ reading: B.clone(k), uncertainty: 0.2, unit: '% of starlight', label: 'Simulation values' }, first ? note(s, o, { source: 'the dimming star', site: 'Kestrel', instrument: k.instrument, quantity: 'dip', value: k.value, unit: k.value === null ? null : '% of starlight', uncertainty: k.value === null ? null : 0.2, appearance: k.appearance, missing: k.missing || null }) : { already: true });
});
/* The silhouette is a model to play with. Trying it is what makes it usable as evidence. */
op('sky.silhouette', 'transit', ['k'], function (s, o) { var p = Transit.contacts(o.k, 0); if (!p.ok) return p; s.flags.silhouette = true; return { blocked: Transit.blocked(o.k, 0), contacts: strip(p) }; });
op('sky.explain', 'transit', ['claims'], function (s, o) {
  var v = Evidence.judgeClaims(SKY_CLAIMS, o.claims, s.flags.sky.concat(s.flags.silhouette ? ['silhouette'] : [])); if (!v.ok) return v; if (v.verdict === 'correct') s.flags.skyDone = true; return strip(v);
});
op('sky.fit', 'transit', ['which', 'k'], function (s, o) {
  if (!B.has(DIPS, o.which)) return B.fail('invalid', 'Choose the first or the second dip.'); var no = scope(s); if (no) return no;
  if (o.which === 'second' && s.flags.fits.indexOf('first') < 0) return B.fail('not-yet', 'Fit the first dip before the deeper one.');
  var r = Transit.judgeFit(DIPS[o.which], o.k); if (!r.ok) return r; s.flags.silhouette = true; if (r.fits) put(s.flags.fits, o.which); return strip(r, { reading: B.clone(DIPS[o.which]) });
});
op('sky.claim', 'transit', ['claim'], function (s, o) {
  if (['candidate', 'need-more', 'confirmed'].indexOf(o.claim) < 0) return B.fail('invalid', 'Choose candidate, need more evidence, or confirmed.');
  if (s.flags.fits.length < 2) return B.fail('not-yet', 'Fit both dips first.');
  if (o.claim === 'confirmed') return { accepted: false, feedback: 'A repeated dip fits a planet. A pair of stars that eclipse each other can fit it too. Which observation would tell them apart?' };
  if (s.flags.claim === null) s.flags.claim = o.claim; return { accepted: true, feedback: o.claim === 'candidate' ? 'A candidate. A close pass can confirm it.' : 'Fair. A close pass is that next observation.' };
});
op('recon.pass', 'transit', [], function (s, o, ev) { if (s.flags.claim === null) return B.fail('not-yet', 'Say what the dips show before you fly the pass.'); if (s.flags.recon) return { already: true }; s.flags.recon = true; grant(s, 'telescope-compare', ev); return Object.assign({ confirmed: true }, note(s, o, { source: 'the candidate', site: 'close pass', instrument: 'survey camera', quantity: 'appearance', appearance: 'a world with a ridge bench and a sheltered basin' })); });
op('planet.name', 'transit', ['name'], function (s, o) { if (!okName(o.name)) return B.fail('invalid', 'Use 1 to 24 characters on one line.'); s.flags.planetName = o.name; return {}; });
function okName(x) { return typeof x === 'string' && x.trim() === x && x.length >= 1 && x.length <= 24 && !/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/.test(x); }
op('site.choose', 'survey', ['site'], function (s, o) {
  if (!B.has(STATIONS, o.site)) return B.fail('invalid', 'Choose the ridge or the basin.'); if (s.flags.shelter) return B.fail('built', 'The station already stands at the ' + s.branch.site + '.');
  if (s.branch.site !== o.site) s.flags.arrived = null; s.branch.site = o.site; return { why: Habitat.SITES[o.site].why };
});
/* The host calls this only after the flight model accepted the touchdown. Any safe place on the planet is fine. */
op('landing.report', 'landing', ['n', 'safe'], function (s, o, ev) {
  if (o.safe !== true) return B.fail('unsafe', 'That touchdown was not accepted. Hold or go around.'); if (!B.unitVector(o.n)) return B.fail('invalid', 'The landing needs a position on the planet.');
  if (!s.flags.landing) s.flags.landing = o.n.slice(); s.flags.landings = Math.min(1e6, s.flags.landings + 1); grant(s, 'station-kit', ev); return { route: route(s, o.n) };
});
op('station.arrive', 'habitat', ['n'], function (s, o) {
  if (!B.unitVector(o.n)) return B.fail('invalid', 'Arrival needs a position.'); if (s.flags.shelter) return { already: true };
  var d = distance(o.n, STATIONS[s.branch.site].n); if (d > REACH) return B.fail('too-far', 'The ' + s.branch.site + ' site is ' + Math.round(d) + ' m away.', { metres: d, landmark: STATIONS[s.branch.site].id });
  s.flags.arrived = 'travelled'; return {};
});
op('station.skip', 'habitat', [], function (s) { if (s.flags.arrived === null) s.flags.arrived = 'skipped'; return { countsAsCircuit: false }; });
op('shelter.deploy', 'habitat', [], function (s) { if (s.flags.arrived === null) return B.fail('not-yet', 'Go to the station site first.'); s.flags.shelter = true; return {}; });
op('hose.set', 'habitat', ['connected'], function (s, o) {
  if (!s.flags.shelter) return B.fail('not-yet', 'Deploy the shelter first.'); if (typeof o.connected !== 'boolean') return B.fail('invalid', 'The hose is connected or it is not.');
  s.sims.bay.connected = o.connected; s.sims.bay.ran = false; if (o.connected) s.flags.hose = true; return {};
});
op('sample.take', 'habitat', ['which', 'wet'], function (s, o) {
  if (['cloudy', 'clear'].indexOf(o.which) < 0) return B.fail('invalid', 'Choose the cloudy or the clear sample.');
  if (o.wet !== true) return B.fail('no-water-contact', 'There is no water here. The channel is dry. Follow it down to the coast.', { landmark: COAST.id, metres: B.unitVector(o.n) ? distance(o.n, COAST.n) : null });
  put(s.flags.samples, o.which); return { samples: s.flags.samples.slice() };
});
/* The bay. Untreated kinds can be tried at any time; treated water needs the bench. */
op('bay.set', 'habitat', ['key', 'value'], function (s, o) {
  if (!s.flags.shelter) return B.fail('not-yet', 'Deploy the shelter first.');
  var bay = s.sims.bay, allowed = { water: Object.keys(Habitat.WATER_KINDS), drain: ['open', 'closed'], lampHours: [0, 2, 4, 6, 8, 10, 12, 14] }[o.key]; if (!allowed || allowed.indexOf(o.value) < 0) return B.fail('invalid', 'That setting is not on the bay.');
  if (o.key === 'water' && s.flags.samples.length < 2) return B.fail('not-yet', 'Collect both samples first.');
  if (o.key === 'water' && o.value === 'treated' && !resolved('technician')(s)) return B.fail('not-yet', 'Treat a sample at the bench first.');
  bay[o.key] = o.value; bay.ran = false; return {};
});
op('bay.run', 'habitat', [], function (s) { var r = Habitat.preview(bayConfig(s)); if (!r.ok) return r; s.sims.bay.ran = true; return { result: strip(r, { limits: undefined }) }; });
op('bay.inspect', 'habitat', [], function (s, o, ev) {
  if (!s.sims.bay.ran) return B.fail('not-yet', 'Run two days and nights first.'); var r = Habitat.preview(bayConfig(s)), bad = r.checks.filter(function (c) { return !c.ok; });
  if (!r.viable) return B.fail('not-viable', bad[0].label + ' is ' + bad[0].value + ' ' + bad[0].unit + '. Look at ' + bad[0].look + '.', { failing: bad });
  if (s.flags.leaf) return { already: true };
  s.flags.leaf = true; s.sims.bay.checked = bayConfig(s); grant(s, 'nursery-pear', ev); return Object.assign({ note: r.note }, note(s, o, { source: 'grow bay', site: siteName(s), instrument: 'bay record', quantity: 'appearance', appearance: 'the first leaf is open; two cycles inspected' }));
});
function bayConfig(s) { var b = s.sims.bay; return { site: s.branch.site, water: b.water, drain: b.drain, connected: b.connected, lampHours: b.lampHours }; }
op('air.observe', 'habitat', ['span'], function (s, o) {
  if (!s.flags.shelter) return B.fail('not-yet', 'Deploy the shelter first.'); if (['day', 'night', 'full', 'scale'].indexOf(o.span) < 0) return B.fail('invalid', 'Choose day, night, both or the crew gauge.');
  put(s.flags.air, o.span); if (o.span === 'scale') return { appearance: 'The crew supply gauge does not move when the plant is covered.' };
  return { value: rate(o.span, Habitat.SITES[s.branch.site].light), unit: 'µmol CO₂ taken up', label: 'Simulation values' };
});
op('air.explain', 'habitat', ['claims'], function (s, o) { var v = Evidence.judgeClaims(AIR_CLAIMS, o.claims, s.flags.air); if (!v.ok) return v; if (v.verdict === 'correct') s.flags.airDone = true; return strip(v); });
op('module.choose', 'habitat', ['module'], function (s, o, ev) {
  if (MODULES.indexOf(o.module) < 0) return B.fail('invalid', 'Choose the observatory or the greenhouse.'); if (!s.flags.leaf) return B.fail('not-yet', 'Finish the two-cycle inspection first.');
  if (s.branch.module && s.branch.module !== o.module) return B.fail('built', 'The ' + s.branch.module + ' is built. The other module can be earned later.'); s.branch.module = o.module; grant(s, 'station-expansion', ev); return {};
});
op('signal.isolate', 'signal', ['method'], function (s, o) {
  if (['direction', 'reference', 'louder'].indexOf(o.method) < 0) return B.fail('invalid', 'Choose a way to separate the signals.');
  if (o.method === 'louder') return { isolated: false, feedback: 'Turning it up makes both louder. Strength does not say where a signal starts.' };
  var has = o.method === 'direction' ? 'observatory' : 'greenhouse'; if (s.branch.module !== has && s.flags.grants.indexOf('second-module') < 0) return B.fail('no-instrument', o.method === 'direction' ? 'A direction scan needs the observatory.' : 'An isolated reference sensor needs the greenhouse.');
  s.flags.isolated = true; return { isolated: true, feedback: o.method === 'direction' ? 'One pattern stays fixed on the sky. The other turns with the station.' : 'The rhythm is on the wired sensor and missing from the isolated one. It stops when the receiver is off.' };
});
op('signal.archive', 'signal', [], function (s) { if (!s.flags.isolated) return B.fail('not-yet', 'Separate the call from the interference first.'); s.flags.archive = true; return { exchanges: [[OUT, OUT, OUT, IN], [OUT, OUT, OUT, IN]], fresh: [OUT, OUT, OUT, null] }; });
op('signal.reply', 'signal', ['slot'], function (s, o) {
  if (!s.flags.archive) return B.fail('not-yet', 'Compare the archived exchanges first.'); if ([1, 2, 3, 4].indexOf(o.slot) < 0) return B.fail('invalid', 'Choose one of the four slots.');
  if (o.slot !== 4) return { placed: false, feedback: 'The relay is still calling in slot ' + o.slot + '. Look for the inbound mark in the archive.' }; s.flags.reply = true; return { placed: true };
});
/* A new pattern matters: an old confirmation could still be on the display. */
op('signal.test', 'signal', ['pattern'], function (s, o) {
  if (!s.flags.reply) return B.fail('not-yet', 'Place the reply first.'); var p = o.pattern; if (!Array.isArray(p) || p.length !== 4 || p.some(function (x) { return x !== 0 && x !== 1; }) || p.indexOf(1) < 0) return B.fail('invalid', 'Set four slots, with at least one mark.');
  if (p.join('') === '1110' || p.join('') === '1111') return { contact: false, feedback: 'That pattern is already in the archive, so its return could be an old recording. Try a new one.' };
  s.flags.pattern = p.slice(); s.flags.contact = true; return { contact: true, returned: p.slice(), feedback: 'The new pattern came back. A terminal works. That does not yet say it is safe to arrive.' };
});
op('arrival.check', 'signal', [], function (s) { if (!s.flags.contact) return B.fail('not-yet', 'Make contact first.'); s.flags.safeArrival = true; return { feedback: 'The safe-arrival mark is lit now. It is separate from the reply.' }; });
op('cross', 'dock', [], function (s) { s.flags.crossed = true; return { departure: 'nursery inspected, contact made, safe arrival lit' }; });
op('dock.focus', 'dock', ['lamp'], function (s, o) { if (!s.flags.crossed) return B.fail('not-yet', 'Cross first.'); if (['beacon', 'service'].indexOf(o.lamp) < 0) return B.fail('invalid', 'There are two lamps.'); put(s.flags.lamps, o.lamp); return { sees: o.lamp === 'beacon' ? 'an automatic dock beacon' : 'a small craft calling, with no answer' }; });
op('dock.inspect', 'dock', [], function (s) { if (s.flags.lamps.indexOf('service') < 0) return B.fail('not-yet', 'Focus on the second lamp first.'); s.flags.pear = true; return { sees: 'a painted pear on the hull' }; });
op('home', 'return', [], function (s, o, ev) { s.flags.home = true; s.flags.careerExplorer = true; grant(s, 'explorer', ev); return {}; });
op('beat.complete', 'kestrel', [], function (s, o, ev) {
  if (s.beat === 'open') return B.fail('finished', 'The expedition is complete.'); var m = missing(s, beatOf(s)); if (m.length) return B.fail('steps-left', m[0].text, { missing: m });
  s.beat = ORDER[ORDER.indexOf(s.beat) + 1]; ev.push('beat:' + s.beat); return { beat: s.beat };
});

/* Notebook. */
function book(s, r) { if (!r.ok) return r; s.notebook = r.book; return strip(r); }
op('note.add', 'kestrel', ['entry'], function (s, o) { return book(s, Notebook.add(s.notebook, B.isObject(o.entry) ? Object.assign({ t: o.t === undefined ? 0 : o.t, n: o.n === undefined ? null : o.n, site: siteName(s) }, o.entry) : o.entry)); });
op('note.pin', 'kestrel', ['id'], function (s, o) { return book(s, Notebook.pin(s.notebook, o.id)); });
op('note.pair', 'kestrel', ['id', 'prediction'], function (s, o) { return book(s, Notebook.pair(s.notebook, o.id, o.prediction)); });
op('note.conclude', 'kestrel', ['trial', 'conclusion'], function (s, o) { return book(s, Notebook.conclude(s.notebook, o.trial, o.conclusion)); });
op('note.remove', 'kestrel', ['id'], function (s, o) { return book(s, Notebook.remove(s.notebook, o.id)); });

/* Investigations. Ranks 1 to 3 can be opened from any beat: independent study never needs, or implies, the story. */
op('case.open', 'kestrel', ['topic', 'story'], function (s, o) {
  if (o.story !== undefined && typeof o.story !== 'boolean') return B.fail('invalid', 'story is true or false.');
  if (o.story) {
    var need = { observer: 'samples', technician: 'observe-water', investigator: 'treat-water' }[o.topic]; if (!need) return B.fail('invalid', 'That investigation is not part of the main story.');
    if (!reached(s, 'habitat')) return B.fail('not-yet', 'This belongs to the field station. You can still try it on its own.');
    if (s.flags.story.indexOf(o.topic) >= 0) return B.fail('already-done', 'The station already has this result. Open a fresh case instead.');
    var step = BEATS[ORDER.indexOf('habitat')].steps.filter(function (x) { return x[0] === need; })[0]; if (!step[2](s)) return B.fail('not-yet', step[1]);
  }
  return strip(checked(s, Ranks.open(s.ranks, s.seed, o.topic, { story: !!o.story, crossed: s.flags.crossed })));
});
/* Failures pass through with ok: false; successes take over the new ranks record. */
function checked(s, r) { if (!r.ok) throw r; return fromRank(s, r); }
op('case.observe', 'kestrel', ['id', 'record'], function (s, o) {
  var a = s.ranks.active, r = checked(s, Ranks.observe(s.ranks, s.seed, o.id)), g = r.reading, extra = {};
  if (o.record === true) extra = g.value === null && g.appearance === null ? { notRecorded: 'This reading compares two trays. Reopen the case to see it.' } : note(s, o, { source: a.topic + ' ' + (a.n + 1) + ', ' + g.source, site: siteName(s), tempC: g.tempC, instrument: g.label, quantity: g.quantity, value: g.value, unit: g.value === null ? null : g.unit, uncertainty: g.value === null ? null : g.uncertainty, appearance: g.appearance, treatment: a.runs.length && /^after/.test(o.id) ? a.runs[a.runs.length - 1].steps.join(', then ') : null });
  return strip(r, extra);
});
op('case.run', 'kestrel', ['setup'], function (s, o) { var r = checked(s, Ranks.run(s.ranks, s.seed, o.setup)); return { result: strip(r.result, { history: undefined }) }; });
op('case.clearRuns', 'kestrel', [], function (s) { return strip(checked(s, Ranks.clearRuns(s.ranks))); });
op('case.help', 'kestrel', ['level'], function (s, o) { return strip(checked(s, Ranks.help(s.ranks, s.seed, o.level))); });
op('case.example', 'kestrel', ['topic'], function (s, o) { return strip(checked(s, Ranks.demo(s.ranks, s.seed, o.topic))); });
op('case.setAside', 'kestrel', [], function (s) { return strip(checked(s, Ranks.close(s.ranks))); });
op('case.submit', 'kestrel', ['answer'], function (s, o, ev) {
  var a = s.ranks.active, r = checked(s, Ranks.submit(s.ranks, s.seed, o.answer));
  if (r.resolved) {
    ev.push('case:' + r.resolved); if (a.story) put(s.flags.story, r.resolved); if (r.earned) ev.push('rank:' + r.earned);
    if (r.resolved === 'steward' && r.earned) s.flags.blueprint = B.clone(a.runs[a.runs.length - 1]);
    if (s.beat === 'open' && !a.story && ['signal', 'researcher'].indexOf(r.resolved) >= 0) { put(s.flags.followups, r.resolved); grant(s, 'second-module', ev); }
  }
  return strip(r);
});
op('coaching.reset', 'kestrel', [], function (s) { return strip(checked(s, Ranks.resetCoaching(s.ranks))); });

function act(state, action) {
  if (!B.isObject(action) || !B.has(OPS, action.op)) return B.fail('unknown-op', 'There is no operation called ' + String(action && action.op) + '.');
  var o = OPS[action.op]; for (var k in action) if (k !== 'op' && k !== 't' && k !== 'n' && o.fields.indexOf(k) < 0) return B.fail('invalid', action.op + ' does not take ' + k + '.');
  if (!B.plain(action)) return B.fail('invalid', 'Every value must be plain and finite.');
  if (action.t !== undefined && (!Number.isFinite(action.t) || action.t < 0)) return B.fail('invalid', 'Time must be zero or more.');
  if (action.n !== undefined && !B.unitVector(action.n)) return B.fail('invalid', 'Position must be a unit vector.');
  if (!reached(state, o.from)) return B.fail('not-yet', 'This comes later. Now: ' + objective(state).text, { opensAt: o.from });
  var next = B.clone(state), events = [], r;
  try { r = o.run(next, action, events); } catch (e) { if (B.isObject(e) && e.ok === false) return e; throw e; }
  if (r && r.ok === false) return r;
  return Object.assign({}, r, { ok: true, state: next, events: events });
}
/* Which operations this beat has reached. Those still closed say when they open. */
function available(s) { return Object.keys(OPS).map(function (k) { var open = reached(s, OPS[k].from); return { op: k, fields: OPS[k].fields.slice(), enabled: open, reason: open ? null : 'Opens at ' + BEATS[ORDER.indexOf(OPS[k].from)].title + '.' }; }); }

/* ---- stored state ---- */
function keysAre(o, like) { return B.isObject(o) && B.sameSet(Object.keys(o), Object.keys(like)); }
function subset(list, of) { return Array.isArray(list) && B.unique(list).length === list.length && list.every(function (x) { return of.indexOf(x) >= 0; }); }
function count(x) { return Number.isSafeInteger(x) && x >= 0 && x <= 1e6; }
/* The first thing wrong with a stored state of this version, or null. */
function problem(s) {
  if (!B.isObject(s) || !B.plain(s)) return 'not a plain record'; if (s.v !== V) return 'version'; if (!Number.isInteger(s.seed)) return 'seed';
  var like = create({ seed: 0 }), f = s.flags, i; if (!keysAre(s, like)) return 'fields'; if (ORDER.indexOf(s.beat) < 0) return 'beat';
  if (!keysAre(s.branch, like.branch) || [null, 'ridge', 'basin'].indexOf(s.branch.site) < 0 || [null].concat(MODULES).indexOf(s.branch.module) < 0) return 'branch';
  var p = s.power; if (!keysAre(p, like.power) || typeof p.breaker !== 'boolean' || ['docked', 'out'].indexOf(p.kite) < 0 || !Power.preview(Power.KESTREL, p.on).ok || (!p.breaker && p.on.length) || (p.kite === 'out' && p.on.indexOf('droneBay') < 0)) return 'power';
  var book = Notebook.problem(s.notebook); if (book) return book;
  if (!keysAre(s.sims, like.sims) || !keysAre(s.sims.rescue, like.sims.rescue) || !keysAre(s.sims.bay, like.sims.bay) || !keysAre(f, like.flags)) return 'fields';
  var k = s.sims.rescue; if (['axis', 'plane', 'done'].indexOf(k.stage) < 0 || !count(k.misses) || (k.last !== null && !Rescue.evaluate(Rescue.FIXTURE, k.last).ok) || (k.stage !== 'axis' && k.last === null) || (k.stage === 'done' && !Rescue.evaluate(Rescue.FIXTURE, k.last).hit)) return 'rescue';
  for (i in like.flags) if (typeof like.flags[i] === 'boolean' && typeof f[i] !== 'boolean') return i;
  var bad = Ranks.problem(s.ranks, s.seed, f.crossed); if (bad) return bad;
  if (!subset(f.grants, GRANTS)) return 'rewards';
  if (!subset(f.samples, ['cloudy', 'clear']) || !subset(f.air, ['day', 'night', 'full', 'scale']) || !subset(f.lamps, ['beacon', 'service']) || !subset(f.story, ['observer', 'technician', 'investigator']) || !subset(f.followups, ['signal', 'researcher'])) return 'progress lists';
  if (f.stripe !== null && STRIPES.indexOf(f.stripe) < 0) return 'stripe'; if (f.planetName !== null && !okName(f.planetName)) return 'planetName';
  if (!subset(f.sky, Object.keys(SKY)) || !subset(f.fits, Object.keys(DIPS)) || [null, 'candidate', 'need-more'].indexOf(f.claim) < 0 || (f.fits.length && !f.silhouette) || (f.fits.indexOf('second') >= 0 && f.fits.length < 2) || (f.claim !== null && f.fits.length < 2) || (f.recon && f.claim === null)) return 'transit';
  if ((f.landing !== null && !B.unitVector(f.landing)) || !count(f.landings) || (f.landing !== null) !== (f.landings > 0)) return 'landing';
  if ([null, 'travelled', 'skipped'].indexOf(f.arrived) < 0 || (f.arrived !== null && !f.landing) || (f.shelter && (f.arrived === null || s.branch.site === null))) return 'arrival';
  var bay = s.sims.bay; if ([null].concat(Object.keys(Habitat.WATER_KINDS)).indexOf(bay.water) < 0 || ['open', 'closed'].indexOf(bay.drain) < 0 || typeof bay.connected !== 'boolean' || typeof bay.ran !== 'boolean' || !Number.isInteger(bay.lampHours) || bay.lampHours < 0 || bay.lampHours > 14 || bay.lampHours % 2) return 'bay';
  if ((bay.connected && !f.hose) || (f.hose && !f.shelter) || (bay.ran && bay.water === null) || (bay.water === 'treated' && f.story.indexOf('technician') < 0)) return 'bay';
  if (f.leaf !== (bay.checked !== null)) return 'inspection'; if (f.leaf) { var r = Habitat.checkConfig(bay.checked) || (bay.checked.site !== s.branch.site ? {} : Habitat.preview(bay.checked)); if (!r.viable) return 'inspection'; }
  if (f.story.some(function (t) { return s.ranks.topics[t].opened < 1; })) return 'story results';
  if (s.branch.module && !f.leaf) return 'module';
  if (f.pattern !== null && !(Array.isArray(f.pattern) && f.pattern.length === 4 && f.pattern.every(function (x) { return x === 0 || x === 1; }) && f.pattern.indexOf(1) >= 0)) return 'pattern'; if ((f.pattern !== null) !== f.contact) return 'pattern';
  if ((f.archive && !f.isolated) || (f.reply && !f.archive) || (f.contact && !f.reply) || (f.safeArrival && !f.contact) || (f.pear && f.lamps.indexOf('service') < 0) || (f.lamps.length && !f.crossed)) return 'signal order';
  if (f.blueprint !== null && s.ranks.earned.indexOf('steward') < 0) return 'blueprint';
  if (f.home !== f.careerExplorer) return 'career';
  /* Every reward goes with the event that earns it, both ways. */
  var due = { 'station-kit': f.landing !== null, 'nursery-pear': f.leaf, 'station-expansion': s.branch.module !== null, explorer: f.home, 'second-module': f.followups.length > 0, 'telescope-compare': f.recon };
  if (GRANTS.some(function (g) { return due[g] !== (f.grants.indexOf(g) >= 0); })) return 'rewards';
  if (s.ranks.active && s.ranks.active.story && (!reached(s, 'habitat') || ['observer', 'technician', 'investigator'].indexOf(s.ranks.active.topic) < 0 || f.story.indexOf(s.ranks.active.topic) >= 0)) return 'open case';
  /* All earlier beats are finished, and nothing from a later beat has happened. */
  var at = ORDER.indexOf(s.beat); for (i = 0; i < at; i++) if (missing(s, BEATS[i]).length) return 'progress before ' + s.beat;
  var early = { rescue: k.stage !== 'axis' || k.last !== null || f.recorder, transit: f.sky.length > 0 || f.silhouette || f.skyDone || f.planetName !== null || (f.recon), survey: s.branch.site !== null, landing: f.landing !== null, habitat: f.arrived !== null || f.samples.length > 0 || f.air.length > 0 || f.story.length > 0, signal: f.isolated, dock: f.crossed, 'return': f.home, open: f.followups.length > 0 };
  for (i in early) if (early[i] && ORDER.indexOf(i) > at) return 'progress after ' + s.beat;
  return null;
}
function serialize(s) { var bad = problem(s); if (bad) throw new Error('expedition state is not valid: ' + bad); return B.clone(s); }
/* MIGRATIONS[n] turns a version n record into version n + 1. Tests can add steps of their own.
   A migrated record is checked as strictly as any other.
   1 to 2: an open case lists the distinct changes tried. Version 1 kept only the visible runs, so the list starts from
   those. Changes cleared from the bench before the version 1 save were never stored and cannot be recovered. */
var MIGRATIONS = { 1: function (s) {
  var a = B.isObject(s.ranks) ? s.ranks.active : null; s.v = 2;
  if (B.isObject(a) && !B.has(a, 'tried') && B.has(Cases.TOPICS, a.topic) && Array.isArray(a.runs) && a.runs.every(B.isObject)) a.tried = Ranks.interventions(a.topic, a.runs);
  return s;
} };
function restore(data, o) {
  if (!B.isObject(data) || !Number.isInteger(data.v)) return B.fail('not-an-expedition', 'There is no expedition in this record.');
  if (!B.plain(data)) return B.fail('damaged', 'The expedition contains a value that cannot be stored.', { problem: 'not a plain record' });
  if (data.v > V) return B.fail('newer-version', 'This expedition was saved by a newer version of the game.');
  var s = B.clone(data), table = Object.assign({}, MIGRATIONS, o && o.migrations), from = data.v;
  while (s.v < V) { var step = table[s.v], was = s.v; if (typeof step !== 'function') return B.fail('no-migration', 'This expedition is from a version that can no longer be opened.'); s = step(s); if (!B.isObject(s) || s.v !== was + 1) return B.fail('damaged', 'The expedition could not be brought up to date.'); }
  var bad = problem(s); return bad ? B.fail('damaged', 'The expedition record does not fit together, so it was not opened.', { problem: bad }) : B.done({ state: s, migratedFrom: from === V ? null : from });
}
/* A fresh rescue for practice. No reward and no change to the story. */
function practice(seed, n) { return Rescue.draw(Math.floor(B.stream(seed, 'practice/' + n).next() * 4294967296)); }

return { V: V, BEATS: ORDER.slice(), STATIONS: STATIONS, COAST: COAST, REACH: REACH, STRIPES: STRIPES, MODULES: MODULES, GRANTS: GRANTS, OPS: Object.keys(OPS), create: create, act: act, objective: objective, available: available, missing: function (s) { return missing(s, beatOf(s)); },
  route: route, distance: distance, caseView: function (s) { return Ranks.view(s.ranks, s.seed); }, rank: function (s) { return Ranks.current(s.ranks); }, claims: { sky: options(SKY_CLAIMS), air: options(AIR_CLAIMS) }, serialize: serialize, restore: restore, problem: problem, practice: practice, dips: DIPS };
function options(spec) { var o = {}; Object.keys(spec).forEach(function (k) { o[k] = spec[k].options.slice(); }); return o; }
});
