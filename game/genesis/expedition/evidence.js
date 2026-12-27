/* Genesis expedition: evidence evaluators. These judge reasons, not numbers typed in, and are separate from the
   numeric practice in game/voyages.js.

   A claim is { answer, evidence: [reading ids] }. It counts only when the answer is right, the cited readings are
   enough to show it, and none of them is beside the point. Citing everything is not evidence. A diagnosis names the
   causes still possible, and for each cause ruled out, the reading that rules it out. "I need more evidence" is a proper answer while the readings leave it open, and the
   final answer when no available instrument can settle it.

   Verdicts: correct, incorrect, more-evidence (sound so far, not finished: never a miss). A call that is incomplete or
   cites something the player has not looked at returns ok: false and is not an attempt. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./base.js'));
  else root.GenesisExpedition.Evidence = factory(root.GenesisExpedition.Base);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (B) {
'use strict';
function verdict(v, feedback, extra) { return B.done(Object.assign({ verdict: v, feedback: feedback }, extra)); }

/* spec: { id: { options, right: [answers], needs: [[ids]...], also: [ids], hint } } */
function judgeClaims(spec, claims, seen) {
  var ids = Object.keys(spec), i, notes = {}, wrong = null;
  if (!B.isObject(claims)) return B.fail('incomplete', 'Answer each question and pick a reading for it.');
  for (var k in claims) if (!B.has(spec, k)) return B.fail('invalid', 'There is no question called ' + k + '.');
  for (i = 0; i < ids.length; i++) {
    var c = claims[ids[i]], s = spec[ids[i]];
    if (!B.isObject(c) || s.options.indexOf(c.answer) < 0) return B.fail('incomplete', 'One question still needs an answer.', { claim: ids[i] });
    if (!Array.isArray(c.evidence) || !c.evidence.length || B.unique(c.evidence).length !== c.evidence.length) return B.fail('incomplete', 'Link at least one reading to each answer.', { claim: ids[i] });
    var blind = c.evidence.filter(function (e) { return seen.indexOf(e) < 0; });
    if (blind.length) return B.fail('not-observed', 'Take that reading before you use it as evidence.', { claim: ids[i], missing: blind });
  }
  ids.forEach(function (id) {
    var c = claims[id], s = spec[id], right = s.right.indexOf(c.answer) >= 0, about = [].concat.apply(s.also || [], s.needs);
    var enough = s.needs.some(function (set) { return set.every(function (e) { return c.evidence.indexOf(e) >= 0; }); }), stray = c.evidence.filter(function (e) { return about.indexOf(e) < 0; });
    var code = !right ? 'wrong-answer' : !enough ? 'not-enough' : stray.length ? 'beside-the-point' : 'supported';
    notes[id] = code; if (code !== 'supported' && !wrong) wrong = { id: id, code: code, s: s };
  });
  if (!wrong) return verdict('correct', 'Your readings support every answer.', { claims: notes });
  return verdict('incorrect', wrong.code === 'wrong-answer' ? 'One answer does not match the readings. ' + wrong.s.hint : wrong.code === 'not-enough' ? 'That answer may be right, and the reading you linked does not show it. ' + wrong.s.hint :
    'One of the linked readings says nothing about that question. Keep only what bears on it.', { claims: notes, claim: wrong.id, code: wrong.code });
}

/* c: { causes, signs: { cause: { instrument: category } }, readings: { instrument: category }, available: [ids], names } */
function consistent(c, using) { return c.causes.filter(function (x) { return using.every(function (i) { return c.signs[x][i] === c.readings[i]; }); }); }
function judgeDiagnosis(c, answer, seen) {
  if (!B.isObject(answer) || !Array.isArray(answer.candidates) || !answer.candidates.length || B.unique(answer.candidates).length !== answer.candidates.length) return B.fail('incomplete', 'Choose every cause that is still possible.');
  if (answer.candidates.some(function (x) { return c.causes.indexOf(x) < 0; })) return B.fail('invalid', 'That is not one of the causes.');
  var against = B.isObject(answer.against) ? answer.against : {}, ruled = c.causes.filter(function (x) { return answer.candidates.indexOf(x) < 0; }), i;
  if (!seen.length) return B.fail('not-observed', 'Take a reading first.');
  if (!B.sameSet(Object.keys(against), ruled)) return B.fail('incomplete', 'For each cause you rule out, link the reading that rules it out.');
  for (i = 0; i < ruled.length; i++) if (seen.indexOf(against[ruled[i]]) < 0) return B.fail('not-observed', 'Take that reading before you use it as evidence.', { cause: ruled[i] });
  for (i = 0; i < ruled.length; i++) if (c.signs[ruled[i]][against[ruled[i]]] === c.readings[against[ruled[i]]])
    return verdict('incorrect', 'The ' + c.names[against[ruled[i]]] + ' reading is just what ' + ruled[i] + ' would show, so it cannot rule it out.', { code: 'does-not-exclude', cause: ruled[i] });
  var now = consistent(c, seen), best = consistent(c, c.available);
  if (answer.candidates.length > now.length) {
    var extra = answer.candidates.filter(function (x) { return now.indexOf(x) < 0; })[0];
    return verdict('incorrect', 'You already have a reading that speaks against ' + extra + '. Check it against each cause.', { code: 'overlooked', cause: extra });
  }
  if (now.length > best.length) return verdict('more-evidence', 'Sound so far. These readings still allow ' + now.join(' or ') + '. Another instrument here can narrow it down.', { left: now });
  if (best.length > 1) {
    var useful = Object.keys(c.names).filter(function (n) { return c.available.indexOf(n) < 0 && B.unique(best.map(function (x) { return c.signs[x][n]; })).length > 1; });
    if (!answer.next) return B.fail('incomplete', 'Nothing here can separate those causes. Name the instrument you would send for.');
    return useful.indexOf(answer.next) >= 0 ? verdict('correct', 'That is as far as these instruments can go, and the ' + c.names[answer.next] + ' would settle it.', { open: true, left: best }) :
      verdict('incorrect', 'Those causes would give the same reading on that instrument. Look for one where they differ.', { code: 'wrong-next', left: best });
  }
  return verdict('correct', 'Each other cause is ruled out by a reading.', { open: false, left: best });
}
return { judgeClaims: judgeClaims, judgeDiagnosis: judgeDiagnosis, consistent: consistent, verdict: verdict };
});
