/* Feedback for a wrong answer. The active mission and realm allow advice about the operation at hand.
   The numeric checks still work alone for every pack. Kept free of the page for qa/slips.test.js.
   app.js calls it after a wrong check and shows each field's sentence next to that field; nothing here touches
   the page or the save. A sentence never gives the answer: it names the kind of check to make, never how the typed
   number relates to the wanted one (twice, the opposite sign, upside down), since that would give the answer away.

   VGSlips.check(typed, wanted, tolerance, mission?, realmId?) -> one entry per field:
     { ok: true }                                 the field is right
     { ok: false, kind, text, label?, ask? }      kind is 'concept', 'yesno', 'choice', a numeric slip below or 'general';
                                                  label is the field's label (missions with two or more fields), ask
                                                  the guided-step question to start from when nothing more specific fits
   VGSlips.summary(results) -> one sentence for the whole answer ('' when every field is right). It speaks about the
                               first wrong field and names it by its label.
   VGSlips.categorical(mission, i) -> 'yesno' (a 1 or 0 answer), 'choice' (the number of an option) or ''.

   A field is right when it is within `tolerance` of the wanted value (the same rule as the mission check).
   A categorical field (a choice number or a 1/0 answer, in any realm) never gets arithmetic slip text: it is not
   "counted twice" or "rounded", it is the wrong option. Its sentence asks the player to test the options again.
   When no slip fits, the field's sentence quotes the guided-step question for that field (the first step of the
   working that leads to it), unless that question would show the answer of a field that is still wrong.
   Without a more specific teaching prompt the slips are tried in this order:
     swap      two answers typed in each other's boxes
     box       the right number, but for a different box
     sign      the right size with the opposite sign
     off1      one too many or one too few (whole numbers only)
     flip      a fraction turned upside down
     scale10 / scale100   ten or a hundred times too big or too small. The sentence fits the numbers: whole numbers are
                          about what a digit stands for, decimals about the decimal point, and percentages are only
                          mentioned when the question has one
     double / half
     round     rounded too early, or to the wrong number of places */
(function (root) {
  'use strict';
  const GENERAL = 'Not this one yet. Have another look at this step.';
  const TEXT = {
    swap: 'Check which box each answer goes in.',
    box: 'Check which box this number belongs in.',
    sign: 'Check the sign: plus or minus.',
    off1: 'Check each step of the working, and anything you counted, once more.',
    flip: 'Check which way up the fraction goes.',
    place: 'Check what each digit stands for: ones, tens, hundreds or more.',
    point: 'Check where the decimal point sits.',
    percent: 'Check where the decimal point sits, and how the percentage was written.',
    double: 'Check whether a step was counted twice or only half done.',
    half: 'Check whether a step was counted twice or only half done.',
    round: 'Check the rounding: keep every digit until the last step, then round as the question asks.',
    yesno: 'Check the rule in the question once more, then decide again whether it holds here.',
    choice: 'Check each option against the question again, one at a time.'
  };
  const num = x => typeof x === 'number' && Number.isFinite(x);
  const whole = x => num(x) && Math.abs(x - Math.round(x)) < 1e-9;

  /* Categorical fields, found in the labels of every pack: "(1 yes, 0 no)", "(1 or 0)", "valid (1) or not (0)",
     "(1 knight, 0 knave)", "(1 = knight)", "truth value" ask for a yes/no code; "(1, 2 or 3)", "(0, 1 or 2)",
     "number of the rewrite", "rule number", "row number of the case", "choice", "statement proved" ask for an option.
     A label without the code is still a yes/no field when the prompt says "1 if <label> ... 0". */
  const YESNO = /\(\s*1\s*(?:yes\b|=|[a-z]+\s*,\s*0\b)|\b1 or 0\b|\b0 or 1\b|\(1\)\s*or\b|\btruth value\b/i;
  const CHOICE = /\((?:\d+\s*,\s*)*\d+,?\s+or\s+\d+\)|^number of the\b|\brule number\b|\brow number\b|\bchoice\b|\boption\b|\b(?:statement|direction) proved\b/i;
  const plainLabel = label => String(label || '').toLowerCase().replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+/g, ' ').trim();
  function categorical(mission, i) {
    if (!mission || typeof mission !== 'object') return '';
    const label = String(mission.labels?.[i] || ''), t = Number(mission.answer?.[i]);
    if (!whole(t) || t < 0) return '';
    if (YESNO.test(label)) return t <= 1 ? 'yesno' : '';
    if (CHOICE.test(label)) return t <= 99 ? 'choice' : '';
    const name = plainLabel(label), prompt = String(mission.prompt || '').toLowerCase();
    if (t <= 1 && name.length >= 4) {
      for (let k = prompt.indexOf('1 if'); k >= 0; k = prompt.indexOf('1 if', k + 1)) {
        const part = prompt.slice(k, k + 160), at = part.indexOf(name);
        if (at >= 0 && /\b0\b/.test(part.slice(at))) return 'yesno';
      }
    }
    return '';
  }

  /* The guided step to start from for field i: the step that asks for this field (by label, else by its answer),
     moved back over the in-between steps that lead to it. '' when there is none or it would show a wrong field's answer. */
  const numbersIn = text => Array.from(String(text).matchAll(/[−-]?\d+(?:\.\d+)?/g), m => Number(m[0].replace('−', '-')));
  function guidedAsk(mission, i, wrong, ts, tol) {
    const steps = Array.isArray(mission?.guidance) ? mission.guidance : [];
    if (!steps.length) return '';
    const main = (mission.labels || []).map(plainLabel), own = main[i];
    const asks = (s, l) => (s?.labels || []).some(x => plainLabel(x) === l);
    let at = own ? steps.findIndex(s => asks(s, own)) : -1;
    if (at < 0) at = steps.findIndex(s => (s.answer || []).some(a => Math.abs(Number(a) - ts[i]) <= tol));
    if (at < 0) return '';
    while (at > 0 && !main.some(l => l && asks(steps[at - 1], l))) at--;
    const ask = String(steps[at].prompt || '').trim();
    if (!ask || ask.length > 260) return '';
    /* Any number in the question equal to the answer of a field that is still wrong (even one the prompt also lists). */
    return numbersIn(ask).some(v => wrong.some(j => Math.abs(v - ts[j]) <= tol)) ? '' : ask;
  }

  /* The slip for one wrong field, looked at on its own (no other box), or null. */
  function alone(x, t, tol) {
    const near = (a, b) => Math.abs(a - b) <= tol;
    if (!num(x) || !num(t) || near(x, t)) return null;
    /* What the typed number would be after each slip. A slip is named only when the typed number matches it and it can be
       told apart from the wanted value and from 0 (a wanted 0 has no sign and no size to compare with). */
    const is = c => num(c) && Math.abs(c) > 2 * tol && !near(c, t) && near(x, c);
    if (is(-t)) return 'sign';
    if (whole(t) && whole(x) && Math.abs(x - t) === 1) return 'off1';
    if (t !== 0 && Math.abs(Math.abs(t) - 1) > tol && is(1 / t)) return 'flip';
    for (const [k, big, small] of [[100, 'scale100', 'scale100'], [10, 'scale10', 'scale10'], [2, 'double', 'half']]) {
      if (is(t * k)) return big;
      if (is(t / k)) return small;
    }
    /* Rounded to fewer places than needed (3.1 for 3.14159 when 3.142 is wanted), or close enough to be a rounding slip. */
    for (let d = 0; d <= 4; d++) { const p = 10 ** d, r = Math.round(t * p) / p, down = Math.trunc(t * p) / p; if ((Math.abs(x - r) < 1e-9 || Math.abs(x - down) < 1e-9) && !whole(t)) return 'round'; }
    if (Math.abs(t) > tol && Math.abs(x - t) <= Math.max(3 * tol, 0.02 * Math.abs(t)) && !(whole(t) && whole(x))) return 'round';
    return null;
  }

  /* Field order follows the learn missions in realms/found/gen-a.js. Use exact mission IDs:
     a practice problem can reverse the operation, change the units or ask for a different place. */
  const FOUND = {
    q01: ['Write the crates, boxes, bags and loose rivets in that order, one digit each.',
          'The hundreds digit counts boxes. Multiply the number of boxes by the rivets in each box.'],
    q01b: ['Write the sacks, trays, packets and loose seeds in that order, one digit each.',
           'The tens digit counts packets. Each packet contributes ten seeds.'],
    q01c: ['Read the thousands digit to count bundles.', 'Read the hundreds digit to count notes.', 'Read the tens digit to count notes.'],
    q01d: ['Trade ten stacks of a hundred tiles for one more pallet before writing the total.',
           'After regrouping, count a thousand tiles for every full pallet.'],
    q02: ['Add the delivery to the morning stock. Carry each group of ten into the next column.',
          'Start with the stock after landing. Subtract the packs sent to the survey team.'],
    q03: ['Multiply the number of shelves on one rack by the jugs on each shelf.',
          'Multiply the jugs on one rack by the number of racks.'],
    q04: ['Count only the boxes you can fill completely.',
          'Subtract the packs in all the full boxes from the number that arrived.'],
    q05: ['Work out the brackets, then multiply before adding the first term.',
          'Do both the division and the multiplication before subtracting.'],
    q06: ['Start below zero and move right by the warming amount. Count the steps past zero.',
          'Start at noon and move left by the temperature drop. Use a minus sign below zero.'],
    q07: ['The numerator counts the pieces eaten.', 'The denominator counts all the pieces in the whole bar.',
          'Divide the bar’s mass by the number of equal pieces, then multiply by the pieces eaten.'],
    q08: ['Start with the number served. Divide it by the same factor as the total.',
          'Start with the total number of trays. Divide it by the same factor as the number served.'],
    q10: ['Line up the decimal points before adding the three amounts.',
          'Subtract the litres poured in from the capacity. Keep the decimal points lined up.'],
    q11: ['Find one percent by dividing the capacity by a hundred. Multiply that amount by the gauge reading.',
          'Subtract the litres already in the tank from its full capacity.'],
    q12: ['To find litres per minute, divide the litres delivered by the minutes taken.',
          'Multiply the rate per minute by the new number of minutes.']
  };

  /* Foundations q13–q40: one tip for each pitfall in the lesson that gives a number of its own, worked out from the
     mission's parameters (the learn mission, including its fresh rolls). Each entry is
     (typed, field, params, wanted list, typed list, near) -> sentence or ''. A sentence never contains a digit. */
  const sum = list => list.reduce((a, b) => a + b, 0);
  const PITFALLS = {
    /* q06d practises the sign rules q06 teaches: a product with one negative number, taking away a negative number,
       and a negative number divided by a negative number. */
    q06d: (x, i, p, ts, xs, near) => {
      if (i === 0 && near(x, p.k * p.w)) return 'One of the two numbers is negative, so the product is negative.';
      if (i === 1 && near(x, ts[0] - p.c * p.w)) return 'Taking away a negative number is adding its opposite, so the score goes up, towards zero.';
      if (i === 1 && near(x, -ts[1])) return 'The score is still below zero, so it needs a minus sign.';
      if (i === 2 && near(x, -ts[2])) return 'Both numbers are negative, so the answer is positive: a count of wrong answers is never below zero.';
      return ''; },
    q13: (x, i, p, ts, xs, near) => i === 0
      ? near(x, p.a + p.b + p.d) ? 'The open drum’s litres are already known: only sealed cans go in front of c.'
        : near(x, p.a) ? 'Count the cans Mira loads too: every sealed can on the pallet goes in front of c.' : ''
      : near(x, ts[0] + p.d) ? 'Only the drum’s litres stand on their own. The cans stay with the letter c.' : '',
    q14: (x, i, p, ts, xs, near) => { const h = i ? p.h2 : p.h1;
      if (near(x, (p.S - p.r) * h)) return 'Multiply before you subtract: work out the litres burned in those hours first.';
      if (near(x, p.S - Number(`${p.r}${h}`))) return 'A number written next to a letter means multiply: the hours times the litres burned each hour.';
      if (near(x, p.S + p.r * h)) return 'The generator burns fuel, so the tank goes down: take the litres burned away.';
      return ''; },
    q15: (x, i, p, ts, xs, near) => i === 1
      ? near(x, p.s) ? 'Multiply everything inside the brackets: every kit has its own spare bottle.' : ''
      : near(x, p.k + p.m + p.k * p.s) ? 'The litres on their own are not cans: keep them out of the number in front of c.'
        : near(x, 1 + p.m) ? 'Each kit has its own can: multiply the c in the brackets by the number of kits too.'
        : near(x, p.k) ? 'Add the loose cans to the cans in the kits.' : '',
    q16: (x, i, p, ts, xs, near) => i === 0
      ? near(x, p.x - 2 * p.a) ? 'Undo taking away by adding: add the leak back on both sides.' : ''
      : near(x, 1 / p.y) ? 'Divide the total litres by the number of cans, not the other way round.'
        : near(x, p.k * p.k * p.y) ? 'Undo multiplying by dividing both sides by the number of cans.' : '',
    q17: (x, i, p, ts, xs, near) => { const T = p.k * (p.x + p.s) + p.b;
      if (i === 0 && near(x, T - p.b - p.s)) return 'Opening the brackets multiplies the top-up by the number of cans too.';
      if (i === 0 && near(x, T - p.b)) return 'The top-ups are in the total as well: take them away too, not only what the tank already held.';
      if (i === 0 && near(x, T - p.k * p.s)) return 'Take away the litres the tank already held as well.';
      if (i === 1 && near(x, ts[0])) return 'That is what all the cans got from the pump. Divide by the number of cans.';
      if (i === 1 && near(x, (T - p.b - p.s) / p.k)) return 'Opening the brackets multiplies the top-up by the number of cans too.';
      if (i === 1 && near(x, T / p.k - p.b - p.s)) return 'Take the extra litres away before you divide: the number of cans multiplies only the brackets.';
      return ''; },
    q18: (x, i, p, ts, xs, near) => { const L = ts[0] + p.base;
      if (i === 0 && near(x, L + p.base)) return 'The empty sled uses up part of the limit: take its weight away.';
      if (i === 1 && near(x, ts[1] + 1)) return 'One more can would break the limit. Take the largest whole number that still fits.';
      if (i === 1 && near(x, Math.floor(L / p.w))) return 'Take the empty sled off first, then see how many cans fit in what is left.';
      if (i === 1 && num(x) && !whole(x) && x > ts[1] && x < ts[1] + 1) return 'Only whole cans go on the sled: take the largest whole number that still fits.';
      return ''; },
    q19: (x, i, p, ts, xs, near) => !near(x, -ts[i]) ? ''
      : i < 2 ? 'West and south are negative; east and north are positive.' : 'Give these two as distances: positive numbers of kilometres.',
    q20: (x, i, p, ts, xs, near) => {
      if (i === 2 && near(x, ts[0] + ts[1])) return 'Adding the gaps gives the route along the grid. The straight line is shorter: square the gaps, add, then take the root.';
      if (i === 2 && near(x, ts[0] * ts[0] + ts[1] * ts[1])) return 'That is the distance times itself. Take its square root.';
      if (i < 2) { const a = i ? p.y1 : p.x1, b = a + (i ? p.sy * p.dy : p.sx * p.dx);
        if (a * b < 0 && near(x, Math.abs(Math.abs(b) - Math.abs(a)))) return 'One end is below zero, so the gap runs through zero: count to zero, then past it.'; }
      return ''; },
    q21: (x, i, p, ts, xs, near) => {
      if (i === 2 && near(x, ts[1] / ts[0])) return 'Slope is rise divided by run: the change up over the change across.';
      if (i === 0 && near(x, -ts[0])) return 'Subtract in time order: the later reading minus the earlier one. A level that falls gives a negative rise.';
      if (i === 1 && near(x, -ts[1])) return 'Take the hours in the same order as the readings: later minus earlier.';
      if (i === 2 && near(x, -ts[2])) return 'A falling level gives a negative slope, and a rising level a positive one.';
      return ''; },
    q22: (x, i, p, ts, xs, near) => {
      if (i === 0 && near(x, -ts[0])) return 'The slope keeps the sign written in front of x.';
      if ((i === 0 && near(x, ts[1])) || (i === 1 && near(x, ts[0]))) return 'The slope is the number multiplying x; the starting amount stands alone.';
      if (i === 2 && near(x, p.m * (p.x1 + p.b))) return 'Multiply the hours by the slope first, then add the starting amount.';
      if (i === 2 && near(x, p.b - p.m * p.x1)) return 'Keep the sign of the slope when you multiply.';
      return ''; },
    q23: (x, i, p, ts, xs, near) => { const x2 = p.x1 + p.run, y1 = p.m * p.x1 + p.b, y2 = p.m * x2 + p.b;
      if (i === 0 && near(x, -p.m)) return 'Take the rise and the run in the same order, both starting from the same point.';
      if (i === 0 && near(x, p.run / (y2 - y1))) return 'Slope is rise over run: the change in y divided by the change in x.';
      if (i === 1 && (near(x, y1 - p.m * x2) || near(x, y2 - p.m * p.x1))) return 'Use the x and the y of the same point when you solve for b.';
      return ''; },
    q24: (x, i, p, ts, xs, near) => { const all = [p.s, p.d1, p.d2];
      if (!all.every(v => Array.isArray(v) && v.length === 3)) return '';
      const total = sum(all.map(sum));
      if (near(x, total) && !near(total, ts[i])) return 'Keep the three directions apart: add only the numbers in the same position.';
      if (near(x, p.s[i] + Math.abs(p.d1[i]) + Math.abs(p.d2[i]))) return 'Adding a negative number is the same as taking that much away.';
      if ([0, 1, 2].some(j => j !== i && near(x, ts[j]) && !near(ts[j], ts[i]))) return 'Each position is its own direction: first numbers with first numbers, second with second, third with third.';
      return ''; },
    q25: (x, i, p, ts, xs, near) => {
      if (i === 0 && (near(x, (p.b2 - p.b1) / (p.m1 + p.m2)) || near(x, (p.b2 + p.b1) / (p.m1 - p.m2)))) return 'Take the same amount away from both sides: the rates subtract, and so do the starting amounts.';
      if (i === 1 && near(x, ts[0])) return 'That is the hour. Put it into either tank’s rule to find the litres.';
      if (i === 1 && (near(x, p.m1 * ts[0]) || near(x, p.m2 * ts[0]))) return 'Use the whole rule: the hours times the rate, plus the starting amount.';
      if (i === 1 && num(xs[0]) && !near(xs[0], ts[0]) && (near(x, p.m1 * xs[0] + p.b1) || near(x, p.m2 * xs[0] + p.b2))) return 'Check your hour in both rules: at the crossing they must give the same litres.';
      return ''; },
    q26: (x, i, P, ts, xs, near) => { const W = P.p * P.x + P.q * (P.x + P.d);
      if (i === 0 && near(x, (W - P.d) / (P.p + P.q))) return 'Multiply every part of the bracket: the extra sacks are multiplied by their weight too.';
      if (i === 1 && near(x, ts[0])) return 'That is the number of grain sacks. Use the first equation to find the bean sacks.';
      if (i === 1 && near(x, P.d)) return 'The extra sacks are only the difference: add them to the grain sacks.';
      return ''; },
    q27: (x, i, p, ts, xs, near) => { const T1 = p.a1 * p.x + p.b * p.y, T2 = p.a2 * p.x + p.b * p.y;
      if (i === 0 && p.a2 - p.a1 > 1 && near(x, T2 - T1)) return 'The difference of the totals is the weight of the extra filter packs: divide by how many extra there are.';
      if (i === 1 && p.b > 1 && near(x, T1 - p.a1 * ts[0])) return 'That is the weight of all the valve packs together: divide by how many there are.';
      return ''; },
    q28: (x, i, P, ts, xs, near) => {
      if (i === 0 && P.p > 2 && near(x, (P.p - 1) * ts[0])) return 'The difference of the loads is the weight of the extra ration boxes: divide by how many extra there are.';
      if (i === 2 && P.r > 2 && near(x, (P.r - 1) * ts[2])) return 'The difference of the loads is the weight of the extra tool kits: divide by how many extra there are.';
      return ''; },
    q29: (x, i, p, ts, xs, near) => { const g = p.g;
      if (!Array.isArray(g) || g.length !== 2 || !g.every(r => Array.isArray(r) && r.length === 3)) return '';
      const row1 = sum(g[0]);
      if (i === 2 && [row1 + ts[0] + ts[1], ts[0] + ts[1], row1 + ts[1]].some(v => near(x, v))) return 'Adding a row sum and a column sum counts their shared number twice. Add the two row sums instead.';
      if (i === 0 && near(x, g[0][1] + g[1][1])) return 'The first number in a(i, j) is the row. Add along the row the sum asks for.';
      if (i === 1 && near(x, ts[0])) return 'When i is the counter, move down a column, not along a row.';
      return ''; },
    q30: (x, i, p, ts, xs, near) => {
      if (i === 0 && near(x, p.m * p.k)) return 'Multiplying powers of the same base adds the exponents: count all the twos.';
      if (i === 1 && near(x, 2 * ts[0])) return 'An exponent counts how many twos are multiplied together. It is not a multiplier.';
      if (i === 2 && near(x, p.p + ts[2] / p.p)) return 'A power of a power multiplies the exponents: the inner power is written out three times.';
      return ''; },
    q31: (x, i, p, ts, xs, near) => {
      if (i === 0 && near(x, ts[0] * ts[0] / 2)) return 'A square root is the number that times itself gives the area, not half of it.';
      if (i === 1 && near(x, ts[1] * ts[1])) return 'Outside the root goes the root of the perfect square, not the square itself.';
      if (i > 0 && whole(xs[1]) && whole(xs[2]) && xs[2] > 1 && near(xs[1] * xs[1] * xs[2], ts[1] * ts[1] * ts[2])) return 'Not finished yet: the number under the root still holds a perfect square. Take it out too.';
      return ''; },
    q32: (x, i, P, ts, xs, near) => {
      if (i === 0 && near(x, P.p)) return 'The first panel’s x² counts as one x². Add it to the second panel’s.';
      if (i === 1 && near(x, P.q)) return 'Multiplying out the brackets gives two x strips too. Add both to the second panel’s x term.';
      if (i === 1 && near(x, P.a * P.b + P.q)) return 'From the brackets, the x term is the two numbers added; the constant is them multiplied.';
      if (i === 2 && near(x, P.a + P.b + P.r)) return 'The constant from the brackets is the two numbers multiplied, not added.';
      return ''; },
    q33: (x, i, P, ts, xs) => { const [u, v] = xs;
      if (!whole(u) || !whole(v)) return '';
      if (u * v === ts[0] * ts[1] && u + v !== ts[0] + ts[1]) return 'Those multiply to the constant but do not add to the x coefficient. Try another pair.';
      if (u + v === ts[0] * ts[1] || (u * v === ts[0] + ts[1] && u + v !== ts[0] + ts[1])) return 'The pair must multiply to the constant and add to the x coefficient, not the other way round.';
      return ''; },
    q34: (x, i, P, ts, xs, near) => {
      if (i < 2 && near(x, -ts[i])) return 'A bracket (x − a) is zero when x is a, not minus a.';
      if (i === 2 && near(x, ts[0] + ts[1])) return 'The vertex is halfway between the roots: half of the middle number, not all of it.';
      if (i === 3 && near(x, ts[2])) return 'That is where the vertex is across. Put it back into the rule to find its height.';
      return ''; },
    q35: (x, i, P, ts, xs, near) => {
      if (i === 2 && near(x, -ts[2])) return 'The width is zero when x is the opposite of the number added to it.';
      if (i === 2 && near(x, -ts[0])) return 'The ruled-out value comes from the original bottom, not from the simplified answer.';
      if (i === 1 && near(x, P.x0 + P.a)) return 'Use the simplified length: x plus the number from the other factor.';
      return ''; },
    q36: (x, i, P, ts, xs, near) => {
      if ((i === 0 && near(x, P.m * P.a)) || (i === 2 && near(x, P.m * P.H))) return 'The rule still adds the starting length at the end.';
      if (i === 1 && near(x, 0)) return 'Before the winch runs, the starting length already hangs from the mast: the smallest length is not zero.';
      if (i === 2 && near(x, P.H)) return 'The range is lengths, not minutes: put the last minute into the rule.';
      return ''; },
    q37: (x, i, P, ts, xs, near) => {
      if (i === 0 && near(x, P.m * (P.a + P.h) + P.c)) return 'The new rule takes the shift away inside the bracket: use the dial mark minus the shift, not plus.';
      if (i === 0 && near(x, P.m * P.a + P.c - P.h)) return 'The shift inside the bracket changes the input, not the output: find the new mark first, then use the old rule.';
      if (i === 0 && near(x, P.m * P.a + P.c)) return 'Remember the refit: shift the dial mark before you use the old rule.';
      if (i === 1 && near(x, ts[0])) return 'Those are motor steps. Feed them into the second rule to get degrees.';
      return ''; },
    q38: (x, i, P, ts, xs, near) => {
      if (i === 2 && near(x, P.y / P.m - P.c)) return 'Undo in reverse order: take away first, then divide.';
      if (i === 2 && near(x, 1 / P.y)) return 'The raised minus one on a function name means inverse, not one over.';
      if (i === 2 && near(x, P.m * P.y + P.c)) return 'The inverse runs the rule backwards, from watts to the setting.';
      return ''; },
    q39: (x, i, P, ts, xs, near) => {
      if (i === 0 && near(x, P.S * P.b * P.n)) return 'Each stage multiplies by the base again: multiply once per stage, not by the number of stages.';
      if (i === 0 && near(x, P.S + P.b * P.n)) return 'Each stage multiplies the strength; it does not add to it.';
      if (i === 1 && near(x, Math.log(P.T) / Math.log(P.b))) return 'Divide by the starting strength before you count the stages.';
      if (i === 1 && near(x, P.T / P.S / P.b)) return 'Count how many times you multiply by the base to reach the growth needed.';
      return ''; },
    q40: (x, i, P, ts, xs, near) => { const s = P.o / P.h, c = P.d / P.h;
      if ((i === 0 && near(x, c)) || (i === 1 && near(x, s))) return 'Opposite is the side across from θ; adjacent is the side touching θ.';
      if (i < 2 && [P.o / P.d, P.d / P.o, P.h / P.o, P.h / P.d].some(v => near(x, v))) return 'Sine and cosine divide by the longest side, so they are never bigger than one.';
      if (i === 2 && near(x, P.arm * c)) return 'Height goes with sine. The across distance goes with cosine.';
      return ''; }
  };

  function conceptTip(realmId, mission, i, xs, ts, near) {
    if (!mission || !num(xs[i]) || !num(ts[i])) return '';
    const id = mission.id;
    if (realmId === 'la') {
      if (id === 'q01') {
        const axis = ['X', 'Y', 'Z'][i];
        return `Add just the two ${axis} components. Keep the sign of each impulse.`;
      }
      if (id === 'q07') return i === 0 ? 'For the new X, change the sign of the original Y.' : 'The original X becomes the new Y with its sign unchanged.';
      if (id === 'q48') return ['Change the sign of the original Y, then add the X translation.',
                                'Start with the original X, then add the Y translation.',
                                'The last coordinate of a point stays unchanged when you translate it.'][i];
      return '';
    }
    if (realmId !== 'found') return '';
    const x = xs[i], t = ts[i], p = mission.params;
    if (id === 'q01' || id === 'q01b') {
      if (i === 0) {
        const digits = String(t);
        if (digits.includes('0') && near(x, Number(digits.replace(/0/g, '')))) {
          return 'An empty place still needs a zero to keep the other digits in their places.';
        }
      } else if (id === 'q01' && near(x, t / 100)) {
        return 'That counts boxes. Each box holds a hundred rivets. How many rivets do the boxes hold together?';
      } else if (id === 'q01' && near(x, t / 10)) {
        return 'That counts one row per box. How many rows of ten fill each box?';
      }
    }
    if (id === 'q02' && i === 1) {
      if (near(x, ts[0])) return 'That is the stock after landing. Now take away the packs sent out.';
      if (near(x, ts[0] + p?.c)) return 'The survey team takes packs away. Check the sign of that change.';
    }
    if (id === 'q03' && i === 0 && near(x, p?.k + p?.m)) return 'Each shelf holds a full group of jugs. Multiply shelves by jugs per shelf.';
    if (id === 'q04' && i === 1 && x >= p?.d) return 'If the leftover packs can fill another box, count that box first.';
    /* q06: the pitfalls of the lesson, told apart by the number they give. */
    if (id === 'q06' && p) {
      const noon = ts[0];
      if (i === 0 && near(x, p.s - p.u)) return 'Getting warmer moves right on the number line, towards zero and past it.';
      if (i === 0 && near(x, -noon) && noon) return 'Keep counting past zero: the steps left over after zero go above it.';
      if (i === 1 && near(x, -t) && t) return 'A reading below zero needs a minus sign.';
      if (i === 1 && near(x, (whole(xs[0]) ? xs[0] : noon) + p.w)) return 'Falling means moving left on the number line: take the drop away.';
      if (i === 1 && near(x, 0)) return 'Do not stop at zero: when the drop is bigger than the distance to zero, keep counting below it.';
    }
    const pit = PITFALLS[id]?.(x, i, p || {}, ts, xs, near);
    if (pit) return pit;
    if (id === 'q08' || id === 'q09') {
      const top = i - i % 2, bottom = top + 1;
      if (xs[bottom] > ts[bottom] && whole(xs[top]) && whole(xs[bottom]) && xs[top] * ts[bottom] === ts[top] * xs[bottom]) {
        return 'The fraction has the right value. Divide both parts by a common factor to reach lowest terms.';
      }
      if (id === 'q09') return i < 2 ? 'Give both fractions a common denominator before adding the numerators.'
                                      : 'Multiply the numerators together and the denominators together, then simplify.';
    }
    return FOUND[id]?.[i] || '';
  }

  /* The sentence for a slip. A size slip is worded by what is on the page, so a first lesson on whole numbers is never
     told to look at a decimal point or a percentage. */
  function textFor(kind, x, t, mission) {
    if (kind !== 'scale10' && kind !== 'scale100') return TEXT[kind];
    const question = typeof mission === 'string' ? mission : [mission?.prompt].concat(mission?.labels || []).join(' ');
    if (kind === 'scale100' && /%|\bper ?cent/i.test(question)) return TEXT.percent;
    return whole(x) && whole(t) ? TEXT.place : TEXT.point;
  }

  function check(typed, wanted, tolerance, mission, realmId) {
    const tol = num(tolerance) && tolerance >= 0 ? tolerance : 0.01;
    const xs = Array.from(typed || [], Number), ts = Array.from(wanted || [], Number);
    const near = (a, b) => num(a) && num(b) && Math.abs(a - b) <= tol;
    const ok = ts.map((t, i) => near(xs[i], t));
    const wrong = ts.map((_, i) => i).filter(i => !ok[i]);
    const task = mission && typeof mission === 'object' ? mission : null;
    const labelOf = i => ts.length > 1 && task?.labels?.[i] ? String(task.labels[i]) : '';
    const result = (i, kind, text) => { const r = { ok: false, kind, text }, label = labelOf(i); if (label) r.label = label; return r; };
    return ts.map((t, i) => {
      if (ok[i]) return { ok: true };
      const x = xs[i];
      /* A choice number or a 1/0 code: the wrong option, never an arithmetic slip, never "the other box". */
      const cat = categorical(task, i);
      if (cat) return result(i, cat, TEXT[cat]);
      /* Another box that is also wrong and holds this box's number: the two were swapped. */
      const swapped = ts.some((u, j) => j !== i && !ok[j] && near(x, u) && near(xs[j], t) && !near(u, t) && !categorical(task, j));
      if (swapped) return result(i, 'swap', TEXT.swap);
      /* A repeated number alone is weak evidence of a misplaced answer: two axes can both be zero. */
      const tip = conceptTip(realmId, task, i, xs, ts, near);
      if (tip) return result(i, 'concept', tip);
      if (ts.some((u, j) => j !== i && near(x, u) && !near(u, t) && !categorical(task, j))) return result(i, 'box', TEXT.box);
      const k = alone(x, t, tol);
      if (k) return result(i, k, textFor(k, x, t, mission));
      /* Nothing fits: start the player on the guided step for this field. */
      const ask = task ? guidedAsk(task, i, wrong, ts, tol) : '';
      const r = result(i, 'general', ask ? 'Start with this question: ' + ask : GENERAL);
      if (ask) r.ask = ask;
      return r;
    });
  }

  /* One sentence for the feedback line, about the first wrong field, named by its label when there are several.
     A single unlabelled field with nothing to say: the first named slip of a later field, else ''. */
  function summary(results) {
    const list = results || [];
    const lead = r => r.label ? `For “${r.label}”: ` : '';
    const first = list.find(r => r && !r.ok);
    if (!first) return '';
    if (first.kind !== 'general' || first.ask || first.label) return lead(first) + first.text;
    const named = list.find(r => r && !r.ok && r.kind !== 'general');
    return named ? lead(named) + named.text : '';
  }

  const api = { check, summary, categorical, GENERAL, TEXT };
  root.VGSlips = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
