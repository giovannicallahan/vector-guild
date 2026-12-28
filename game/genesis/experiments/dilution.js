/* Mira's closed-drain experiment. The dye unit denotes a fixed amount of
   dissolved material. The concentration scale is dye units per 100 mL.
   Rendering, storage, rewards and the decision to show hints live outside. */
(function (root, make) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = make();
  else root.GenesisDilution = make();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const isRecord = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const prediction = v => v === 'yes' || v === 'no' || v === 'unsure';
  const fresh = p => ({ stage: 'start', pin: null, prediction: p, compared: false });
  const create = () => fresh(null);

  function measure(volume, dye) {
    if (!Number.isFinite(volume) || volume <= 0 || !Number.isFinite(dye) || dye < 0) return null;
    const concentration = (100 * dye) / volume;
    if (!Number.isFinite(concentration)) return null;
    return { volume, dye, concentration };
  }

  const start = measure(100, 12);
  const diluted = measure(start.volume + 100, start.dye);
  // A representative portion of a uniform solution carries the same fraction
  // of the dissolved dye as of the solution volume.
  const removed = measure(diluted.volume / 2, diluted.dye / 2);

  function validPin(pin) {
    return isRecord(pin) && pin.volume === diluted.volume && pin.dye === diluted.dye &&
      pin.concentration === diluted.concentration;
  }

  // Reconstruct from one of the reachable checkpoints only. Never trust a
  // modified measurement, skip the prediction, or restore a stale comparison.
  function restore(value) {
    if (!isRecord(value) || !prediction(value.prediction)) return create();
    const p = value.prediction;
    if (value.stage === 'start') return fresh(p);
    if (value.stage === 'diluted') {
      return { stage: 'diluted', prediction: p, pin: validPin(value.pin) ? { ...diluted } : null, compared: false };
    }
    if (value.stage === 'removed' && validPin(value.pin)) {
      return { stage: 'removed', prediction: p, pin: { ...diluted }, compared: value.compared === true };
    }
    return create();
  }

  function observe(state) {
    const stage = restore(state).stage;
    return { ...(stage === 'removed' ? removed : stage === 'diluted' ? diluted : start) };
  }

  function act(state, action) {
    if (!isRecord(state) || !isRecord(action)) return state;
    const s = restore(state);
    switch (action.type) {
      case 'predict':
        if (s.prediction === null && prediction(action.value)) return fresh(action.value);
        break;
      case 'add':
        if (s.prediction && s.stage === 'start') return { ...s, stage: 'diluted' };
        break;
      case 'pin':
        if (s.stage === 'diluted' && s.pin === null) return { ...s, pin: { ...diluted } };
        break;
      case 'remove':
        if (s.stage === 'diluted' && s.pin) return { ...s, stage: 'removed' };
        break;
      case 'compare':
        if (s.stage === 'removed' && !s.compared) return { ...s, compared: true };
        break;
      case 'reset':
        if (s.stage !== 'start') return fresh(s.prediction);
        break;
    }
    return state;
  }

  // A deterministic bank of distinct pairs with no mirror duplicates. Each
  // side can be illustrated with at most 18 whole symbols. The first pair
  // anchors the lesson. Later cases vary both volume and concentration.
  const pairs = [];
  const strengths = [6, 4, 8, 2, 10, 12, 14, 16, 18];
  const volumes = [[100, 300], [50, 150], [100, 200], [50, 100], [150, 300],
    [50, 200], [100, 150], [150, 250], [50, 300], [200, 250], [100, 250],
    [50, 250], [150, 200], [200, 300], [250, 300]];
  for (const [small, large] of volumes) {
    for (const c of strengths) {
      if (large * c <= 1800) pairs.push([small, large, c]);
    }
  }
  function transfer(index) {
    if (!Number.isInteger(index) || index < 0 || index >= pairs.length) return null;
    // Seven is coprime to the bank size, so this stride visits every pair
    // once while changing the sample volumes even on the first retry.
    const [small, large, c] = pairs[(index * 7) % pairs.length];
    const a = measure(small, small * c / 100);
    const b = measure(large, large * c / 100);
    const reverse = ((index * 7) % 13) >= 6;
    return { caseId: 'transfer-' + index, A: reverse ? b : a, B: reverse ? a : b };
  }

  // Answers are checked against the model's own evidence. Predictions
  // have no score. The caller separately records assistance and first tries.
  function grade(state, answer) {
    const s = restore(state);
    const id = isRecord(answer) ? answer.caseId : null;
    const result = (code, feedback, caseId = null) => ({ ok: code === 'correct', code, feedback, caseId });
    if (!s.compared) return result('pending', 'Compare your pinned sample with what remains first.');
    if (id === 'explain') {
      if (answer.observation === 'spread') {
        return result('correct', 'All 12 dye units stayed while the volume doubled. Each 100 mL now contains half as much dye.', id);
      }
      if (answer.observation === 'lost') {
        return result('lost', 'Check the closed drain. Trace the 12 symbols before and after adding water. When did dye actually leave?', id);
      }
      if (answer.observation === 'same-volume') {
        return result('volume', 'Compare the starting volume with the volume just after adding water. Look before the drain opens.', id);
      }
      return result('incomplete', 'Choose the observation that explains the lighter color.', id);
    }
    const index = typeof id === 'string' && /^transfer-(0|[1-9][0-9]?)$/.test(id) ? Number(id.slice(9)) : -1;
    const pair = transfer(index);
    if (!pair) return result('unknown', 'Use a comparison from this investigation.');
    if (!['A', 'B', 'same'].includes(answer.more) || !['ratio', 'total', 'color'].includes(answer.reason)) {
      return result('incomplete', 'Choose both a sample and a reason.', id);
    }
    const more = pair.A.dye > pair.B.dye ? 'A' : 'B';
    if (answer.more !== more) return result('amount', 'Count every dye unit in each whole sample. Then compare equal volumes.', id);
    if (answer.reason !== 'ratio') {
      return result('ratio', 'You found the larger amount. What happens if you compare the same volume from each sample?', id);
    }
    return result('correct', 'Sample ' + more + ' holds more dye in total. Both have ' + pair.A.concentration +
      ' dye units per 100 mL, so equal volumes hold equal amounts of dye.', id);
  }

  return Object.freeze({ create, act, observe, measure, restore, grade, transfer, transferCount: pairs.length });
});
