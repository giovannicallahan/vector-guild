/* Feedback for a wrong answer. The active mission and realm allow advice about the operation at hand.
   The numeric checks still work alone for every pack. Kept free of the page for qa/slips.test.js.
   app.js calls it after a wrong check and shows each field's sentence next to that field; nothing here touches
   the page or the save. A sentence never gives the answer: it names the kind of check to make, never how the typed
   number relates to the wanted one (twice, the opposite sign, upside down), since that would give the answer away.

   VGSlips.check(typed, wanted, tolerance, mission?, realmId?) -> one entry per field:
     { ok: true }                                 the field is right
     { ok: false, kind, text }                    kind is 'concept', a numeric slip below or 'general'
   VGSlips.summary(results) -> one sentence for the whole answer ('' when every field is right)

   A field is right when it is within `tolerance` of the wanted value (the same rule as the mission check).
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
    round: 'Check the rounding: keep every digit until the last step, then round as the question asks.'
  };
  const num = x => typeof x === 'number' && Number.isFinite(x);
  const whole = x => num(x) && Math.abs(x - Math.round(x)) < 1e-9;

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
    return ts.map((t, i) => {
      if (ok[i]) return { ok: true };
      const x = xs[i];
      /* Another box that is also wrong and holds this box's number: the two were swapped. */
      const swapped = ts.some((u, j) => j !== i && !ok[j] && near(x, u) && near(xs[j], t) && !near(u, t));
      if (swapped) return { ok: false, kind: 'swap', text: TEXT.swap };
      /* A repeated number alone is weak evidence of a misplaced answer: two axes can both be zero. */
      const tip = conceptTip(realmId, mission, i, xs, ts, near);
      if (tip) return { ok: false, kind: 'concept', text: tip };
      if (ts.some((u, j) => j !== i && near(x, u) && !near(u, t))) return { ok: false, kind: 'box', text: TEXT.box };
      const k = alone(x, t, tol);
      return k ? { ok: false, kind: k, text: textFor(k, x, t, mission) } : { ok: false, kind: 'general', text: GENERAL };
    });
  }

  /* One sentence for the feedback line: the slip, when one field names one, else ''. Two different slips: the first. */
  function summary(results) {
    const named = (results || []).filter(r => r && !r.ok && r.kind !== 'general');
    if (!named.length) return '';
    return named[0].text;
  }

  const api = { check, summary, GENERAL, TEXT };
  root.VGSlips = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
