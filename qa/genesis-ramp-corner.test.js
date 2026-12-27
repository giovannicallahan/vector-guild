/* CC-06: the ramp-corner case CX local reported (cx-work/flight-art/ramp-10), replayed on the core's own landing rule.
   At 7.8518 N 25.8715 W heading 105 the landing passes, but the ground under the ramp's outer edge falls 0.53 m from one
   corner to the other, so the rigid ramp rests on one corner. The rule is not changed (safe free landings stay open):
   the pilot is told before committing. Usage: node qa/genesis-ramp-corner.test.js */
const path = require('node:path'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'), core = require(game + '/core'), Session = require(game + '/host/session.js');
const world = core.createWorld({ planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01', radius: 480 });
let count = 0; const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };
const pose = (lat, lon, compass) => { const n = core.fromLatLon(lat, lon); return { n, h: core.turnHeading(n, core.tangent(n, [0, 1, 0]), compass * core.DEG) }; };
const CASES = { outlier: pose(7.851751726408001, -25.871475899762075, 105), fitA: pose(8.5364274012, -24.6946441063, 105), fitB: pose(8.3869639003, -24.6045983473, 105), B260: pose(15.390625, 5.015625, 260), R93: pose(15.6953125, 13.8125, 93) };
const spread = p => { const r = core.landingCheck(world, p.n, p.h); assert.equal(r.ok, true, r.reason); return r.details.rampHigh - r.details.rampLow; };

test('every CX pose passes the landing rule, and the rule itself measures the uneven ramp edge', () => {
  assert.ok(Math.abs(spread(CASES.outlier) - 0.532) < 0.01, 'outlier ' + spread(CASES.outlier));
  for (const k of ['fitA', 'fitB']) assert.ok(spread(CASES[k]) < 0.15, k + ' ' + spread(CASES[k]));
  for (const k of ['B260', 'R93']) assert.ok(spread(CASES[k]) < 0.05, k + ' ' + spread(CASES[k]));
});

test('the pilot is told about a ramp that would rest on one corner, and only there; nothing is refused', () => {
  assert.equal(typeof Session.rampNote, 'function', 'session.js exports rampNote');
  const note = k => Session.rampNote(core.landingCheck(world, CASES[k].n, CASES[k].h));
  assert.match(note('outlier'), /one corner/); assert.match(note('outlier'), /0\.5 m/);
  for (const k of ['fitA', 'fitB', 'B260', 'R93']) assert.equal(note(k), '', k);
  assert.equal(Session.rampNote({ ok: false, details: { rampHigh: .3, rampLow: -.5 } }), '', 'a refused spot has its own reason');
  assert.equal(Session.rampNote(null), ''); assert.equal(Session.rampNote({ ok: true, details: {} }), '');
});
console.log('PASS: ' + count + ' ramp corner tests.');
