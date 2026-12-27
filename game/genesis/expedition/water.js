/* Genesis expedition: water samples, treatment and mass balance.
   Water in litres, dissolved salt in millimoles, suspended grit in milligrams, temperature in degrees C,
   conductivity in microsiemens per centimetre. Concentration is always amount / volume, never stored. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'));
  else root.GenesisExpedition.Water = factory(root.GenesisExpedition.Base);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B) {
'use strict';
var WATER = ['tank', 'soil', 'plant', 'vapor', 'condensate', 'concentrate'], SALT = ['tankSalt', 'soilSalt', 'concentrateSalt', 'capturedSalt'];
var FLOWS = ['waterIn', 'waterOut', 'saltIn', 'saltOut'], SAMPLE = ['litres', 'grit', 'salt'];
var SAMPLE_TEMP_C = 25, EC_PER_MMOL = 100, EC_PER_DEGREE = 0.02, BLANK_EC = 50;       // illustrative meter constants
var FILTER_PASS = 0.02, MEMBRANE_GRIT = 20, RECOVERY = 0.6, REJECTION = 0.95;          // illustrative bench

function sum(s, keys) { return keys.reduce(function (n, k) { return n + (s[k] || 0); }, 0); }
/* Boundary flows are checked before anything is moved or balanced: NaN, negative and unknown entries are refused.
   A missing flow means zero. A present but invalid one is an error, even when two errors would cancel. */
function checkFlows(flows) {
  if (flows === undefined) return null;
  var bad = B.badAmount(flows, FLOWS);
  return bad ? B.fail('invalid-flow', 'Boundary flow ' + bad.key + ' ' + bad.why + '.', { key: bad.key }) : null;
}
function checkStores(state) {
  if (!B.isObject(state)) return B.fail('invalid-store', 'There is no store record.');
  for (var i = 0; i < WATER.length + SALT.length; i++) {
    var k = i < WATER.length ? WATER[i] : SALT[i - WATER.length];
    if (state[k] !== undefined && (typeof state[k] !== 'number' || !Number.isFinite(state[k]) || state[k] < 0)) return B.fail('invalid-store', 'Store ' + k + ' is not a finite amount of zero or more.', { key: k });
  }
  return null;
}
/* change in stores = in - out, for water and for salt, within `tol` of the amount present (at least 1 unit). */
function balance(before, after, flows, tol) {
  var wrong = checkFlows(flows) || checkStores(before) || checkStores(after); if (wrong) return wrong;
  var f = flows || {}, t = tol === undefined ? 1e-9 : tol, w0 = sum(before, WATER), w1 = sum(after, WATER), s0 = sum(before, SALT), s1 = sum(after, SALT);
  var water = w1 - w0 - (f.waterIn || 0) + (f.waterOut || 0), salt = s1 - s0 - (f.saltIn || 0) + (f.saltOut || 0);
  if (Math.abs(water) > t * Math.max(1, w0, w1)) return B.fail('water-unaccounted', 'Water is not accounted for: ' + water + ' L.', { water: water, salt: salt });
  if (Math.abs(salt) > t * Math.max(1, s0, s1)) return B.fail('salt-unaccounted', 'Salt is not accounted for: ' + salt + ' mmol.', { water: water, salt: salt });
  return B.done({ water: water, salt: salt });
}
/* A whole history of { state, flows }, as the CC-03 audit reads it. */
function checkHistory(history, tol) {
  if (!Array.isArray(history) || !history.length) return B.fail('invalid', 'There is no history to check.');
  for (var i = 0; i < history.length; i++) {
    var r = i ? balance(history[i - 1].state, history[i].state, history[i].flows, tol) : checkFlows(history[0].flows) || checkStores(history[0].state) || B.done();
    if (!r.ok) return Object.assign(r, { step: i });
  }
  return B.done({ steps: history.length });
}

function badSample(s) {
  var bad = B.isObject(s) ? B.badAmount({ litres: s.litres, grit: s.grit, salt: s.salt }, SAMPLE) : { key: 'sample', why: 'is missing' };
  if (!bad && s.litres === 0) bad = { key: 'litres', why: 'is zero' };
  return bad ? B.fail('invalid-sample', 'Sample ' + bad.key + ' ' + bad.why + '.', { key: bad.key }) : null;
}
/* Particles stay in the filter. Dissolved salt passes with the water. */
function filter(s) { return badSample(s) || B.done({ product: { litres: s.litres, grit: s.grit * FILTER_PASS, salt: s.salt }, captured: { grit: s.grit * (1 - FILTER_PASS), salt: 0 } }); }
/* Fractions of volume and of concentration. The salt held back is in the concentrate. */
function desalinate(s, recovery, rejection) {
  var wrong = badSample(s), a = recovery === undefined ? RECOVERY : recovery, j = rejection === undefined ? REJECTION : rejection; if (wrong) return wrong;
  if (!(a > 0 && a < 1) || !(j >= 0 && j <= 1)) return B.fail('invalid', 'Recovery must be between 0 and 1, and rejection from 0 to 1.');
  if (s.grit / s.litres > MEMBRANE_GRIT) return B.fail('grit-blocks-membrane', 'Grit would block the membrane. Take the particles out first.');
  var litres = s.litres * a, salt = s.salt * a * (1 - j);
  return B.done({ product: { litres: litres, grit: 0, salt: salt }, concentrate: { litres: s.litres - litres, grit: s.grit, salt: s.salt - salt } });
}
/* Evaporating pure water leaves every millimole behind in less water. */
function evaporate(s, litres) {
  var wrong = badSample(s); if (wrong) return wrong;
  if (!Number.isFinite(litres) || litres < 0) return B.fail('invalid', 'The amount to evaporate must be zero or more.');
  if (litres >= s.litres) return B.fail('dry', 'That would take all of the water. The salt would be left as a solid, which this model does not follow.');
  return B.done({ product: { litres: s.litres - litres, grit: s.grit, salt: s.salt }, vapor: { litres: litres, grit: 0, salt: 0 } });
}
function mix(a, b) { return badSample(a) || badSample(b) || B.done({ product: { litres: a.litres + b.litres, grit: a.grit + b.grit, salt: a.salt + b.salt } }); }
/* Adding pure water: the amount of salt is unchanged, the concentration falls. */
function dilute(s, litres) {
  var wrong = badSample(s); if (wrong) return wrong;
  if (!Number.isFinite(litres) || litres < 0) return B.fail('invalid', 'The water to add must be zero or more.');
  return B.done({ product: { litres: s.litres + litres, grit: s.grit, salt: s.salt } });
}
function concentration(s) { return s.salt / s.litres; }
/* What the meter would show without noise. It responds to dissolved ions in general, so it cannot name a salt. */
function conductivity(mmolPerLitre, tempC, perMmol) { return (mmolPerLitre * (perMmol || EC_PER_MMOL)) * (1 + EC_PER_DEGREE * ((tempC === undefined ? SAMPLE_TEMP_C : tempC) - 25)); }

return { WATER: WATER, SALT: SALT, FLOWS: FLOWS, SAMPLE_TEMP_C: SAMPLE_TEMP_C, EC_PER_MMOL: EC_PER_MMOL, EC_PER_DEGREE: EC_PER_DEGREE, BLANK_EC: BLANK_EC,
  FILTER_PASS: FILTER_PASS, MEMBRANE_GRIT: MEMBRANE_GRIT, RECOVERY: RECOVERY, REJECTION: REJECTION,
  checkFlows: checkFlows, checkStores: checkStores, balance: balance, checkHistory: checkHistory, filter: filter, desalinate: desalinate, evaporate: evaporate,
  mix: mix, dilute: dilute, concentration: concentration, conductivity: conductivity };
});
