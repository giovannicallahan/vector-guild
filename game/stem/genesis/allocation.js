/* One controller reading, then a visit to each bed. No clock, storage or
   rewards. The recorded rule is a label, never executable source. */
(function (root) {
  'use strict';
  const version = 1;
  const maxBeds = 4096; // Bound work and event memory when reading a saved run.

  function liters(value, name) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(name + ' must be a finite, nonnegative number of liters.');
    }
    return value === 0 ? 0 : value; // Normalize -0 for JSON replay.
  }

  function readings(water, beds) {
    if (!Number.isSafeInteger(beds) || beds < 0 || beds > maxBeds) {
      throw new RangeError('Beds must be a whole number from 0 to ' + maxBeds + '.');
    }
    return { water: liters(water, 'Water'), beds: beds || 0 };
  }

  function evaluate(controller, water, beds) {
    const values = readings(water, beds);
    if (!controller || typeof controller !== 'object') throw new RangeError('Choose a controller.');
    const { op, left, right, value } = controller;
    if (op === 'fixed') return liters(value, 'Dose');
    function read(key) {
      if (key === 'water' || key === 'beds') return values[key];
      throw new RangeError('Choose water or beds for each input.');
    }
    const a = read(left), b = read(right);
    switch (op) {
      case '+': return liters(a + b, 'Dose');
      case '-': return liters(a - b, 'Dose');
      case '*': return liters(a * b, 'Dose');
      case '/':
        if (b === 0) throw new RangeError('Cannot divide by zero. Check the ' + right + ' reading.');
        return liters(a / b, 'Dose');
      default: throw new RangeError('Choose an operation.');
    }
  }

  function run(input) {
    if (!input || typeof input !== 'object') throw new RangeError('Missing allocation inputs.');
    const { rule, assistance } = input;
    const { water, beds } = readings(input.water, input.beds);
    const dose = liters(input.dose, 'Dose');
    if (typeof rule !== 'string' || typeof assistance !== 'string') {
      throw new RangeError('Record the rule and assistance as text.');
    }

    const deliveries = [], events = [];
    const error = 4 * Number.EPSILON * water;
    let remaining = water;
    for (let index = 0; index < beds; index++) {
      const before = remaining;
      const amount = Math.min(dose, before);
      // Measure from the original tank to avoid compounding subtraction
      // error. Ignore only machine noise at the scale of this tank.
      const rest = water - (index + 1) * dose;
      remaining = amount === before || rest <= error ? 0 : rest;
      deliveries.push(amount);
      events.push({ index, amount, before, after: remaining });
    }

    const eligible = water > 0 && beds > 0;
    const target = beds ? water / beds : null;
    const equal = beds > 0 && deliveries.every(x => Math.abs(x - deliveries[0]) <= error);
    const empty = remaining === 0;
    const matched = eligible && target > 0 && Math.abs(dose - target) <= 4 * Number.EPSILON * target;
    const assessment = { eligible, target, equal, empty, matched };
    const success = eligible && equal && empty && matched;
    return { version, water, beds, dose, rule, assistance,
      deliveries, remaining, success, events, assessment };
  }

  // Rebuild from validated inputs. Ignore saved events, scores and other derived fields.
  function replay(record) {
    if (!record || record.version !== version) throw new RangeError('Unsupported allocation version.');
    return run(record);
  }

  const api = Object.freeze({ version, evaluate, run, replay, restore: replay });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GenesisAllocation = api;
})(typeof window !== 'undefined' ? window : globalThis);
