/* Foundations, the first hour (4.4 fix round, package H). Run: node qa/found-onramp.test.js
   What it guarantees:
     - onramp-3: the q06 lesson teaches subtracting a negative number and the sign rules for × and ÷ in its steps,
       example and pitfalls, while its narrated intuition (Mira's recorded clip) is unchanged; the old pitfalls keep
       their places, so a pitfall marked in an old save still names the same mistake; q06d practises the rules on
       every draw, and slips.js names each sign slip in q06d from the number it gives
     - onramp-2: q02 and q09 each keep four missions; their practice splits the two skills: q02b only adds and q02c
       only subtracts, q09b only adds fractions and q09c only multiplies them; each opens with the gentle case (no
       carrying, no borrowing, the same denominator, a product already in lowest terms) and then the full one
     - the new practice never borrows from a 0 and never repeats the q09 lesson's own product */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const game = path.resolve(__dirname, '../game');
const S = require('../game/slips.js');

const packs = {}; vm.runInNewContext(fs.readFileSync(path.join(game, 'realms/packs.js'), 'utf8'), { window: packs });
const W = { VG_SEED: 0 };
for (const f of packs.VG_PACKS.found.scripts) if (!/handson/.test(f)) vm.runInNewContext(fs.readFileSync(path.join(game, f), 'utf8'), { window: W, Math, console });
const byId = id => W.QUESTS.find(q => q.id === id);
const draw = (id, roll) => W.Gen.instance(byId(id), 4242, roll);
const DRAWS = 300;
/* The pack runs in its own context, so its arrays are copied before a deep comparison. */
const eq = (a, b, msg) => assert.deepEqual(Array.from(a), b, msg);

let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
const digit = (x, place) => Math.floor(x / place) % 10;
const carries = (a, b) => { let c = 0, n = 0; for (let k = 1; k <= Math.max(a, b); k *= 10) { c = digit(a, k) + digit(b, k) + c >= 10 ? 1 : 0; n += c; } return n; };
const borrowsFromZero = (top, bottom) => { let lent = 0; for (let k = 1; k <= top; k *= 10) { const need = digit(top, k) - lent < digit(bottom, k); if (need && digit(top, 10 * k) === 0) return true; lent = need ? 1 : 0; } return false; };
const borrows = (top, bottom) => { let lent = 0, n = 0; for (let k = 1; k <= top; k *= 10) { lent = digit(top, k) - lent < digit(bottom, k) ? 1 : 0; n += lent; } return n; };
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const texts = m => [m.prompt, ...m.hints, m.solution, ...m.guidance.flatMap(g => [g.prompt, g.explanation])].join(' ');

test('q06 teaches subtracting a negative and the sign rules, and its narrated intuition is unchanged (onramp-3)', () => {
  const t = byId('q06').teaching, body = [...t.steps, ...t.example.steps, t.example.answer, ...t.pitfalls].join(' ');
  assert.match(body, /− \(−\d\) = \d \+ \d = \d/, 'subtracting a negative is adding its opposite');
  assert.match(body, /two negative numbers give a positive/);
  assert.match(body, /\(−3\) × \(−4\) = 12/);
  assert.match(body, /−12 ÷ \(−3\) = 4/, 'division follows the same rule');
  /* The intuition is part of Mira's recorded briefing (tools/voice-lines.js --check): it stays as recorded. */
  const head = '\'Picture a long ruler with 0 in the middle: the number line. The counting numbers 1, 2, 3 go to the right of 0. To the left are numbers below zero, written with a minus sign: −1, −2, −3, read "minus one" or "negative one". A thermometer is a number line standing up: −5 °C is 5 degrees colder than 0. Getting warmer, or adding, moves you right; getting colder, or subtracting, moves you left, and you can go straight past 0.\'';
  assert.equal(JSON.stringify(t.intuition), JSON.stringify(head.slice(1, -1)));
  /* Pitfalls marked in an old save are stored by position: the first three keep theirs. */
  assert.match(t.pitfalls[0], /^Dropping the minus sign/);
  assert.match(t.pitfalls[1], /^Moving the wrong way/);
  assert.match(t.pitfalls[2], /^Stopping at 0/);
  assert.equal(t.pitfalls.length, 5);
});

test('q06d practises a negative product, taking away a negative and a negative quotient on every draw', () => {
  const q = byId('q06d');
  assert.equal(q.kind, 'challenge'); assert.equal(q.parent, 'q06');
  for (let roll = 0; roll <= DRAWS; roll++) {
    const m = roll ? draw('q06d', roll) : W.Gen.instance(q, 0, 0), p = m.params, [ana, after, ben] = m.answer;
    assert.equal(ana, p.k * -p.w); assert.ok(ana < 0);
    assert.equal(after, ana - (-p.c * p.w)); assert.ok(after > ana && after < 0, 'taking away a negative raises the score');
    assert.equal(ben * -p.w, -p.m * p.w); assert.ok(ben > 0, 'a negative divided by a negative is positive');
    assert.notEqual(-p.c * p.w, after, 'the cancelled points never equal the answer');
    assert.match(m.prompt, /− \(−\d+\)/); assert.match(m.prompt, /÷ \(−\d+\)/);
  }
});

test('slips.js names each sign slip of q06d from the number it gives', () => {
  for (let roll = 0; roll <= 40; roll++) {
    const m = draw('q06d', roll), [ana, after, ben] = m.answer, p = m.params;
    const tip = typed => S.check(typed, m.answer, m.tolerance, m, 'found');
    assert.match(tip([-ana, after, ben])[0].text, /product is negative/);
    assert.match(tip([ana, ana - p.c * p.w, ben])[1].text, /adding its opposite/);
    assert.match(tip([ana, -after, ben])[1].text, /minus sign/);
    assert.match(tip([ana, after, -ben])[2].text, /answer is positive/);
    assert.ok(tip(m.answer).every(r => r.ok));
  }
});

test('q02 and q09 keep four missions each, and their practice teaches one skill per mission (onramp-2)', () => {
  for (const parent of ['q02', 'q09']) eq(W.QUESTS.filter(q => q.id === parent || q.parent === parent).map(q => q.id), [parent, parent + 'b', parent + 'c', parent + 'd']);
  for (let roll = 0; roll <= DRAWS; roll++) {
    const b = roll ? draw('q02b', roll) : W.Gen.instance(byId('q02b'), 0, 0), c = roll ? draw('q02c', roll) : W.Gen.instance(byId('q02c'), 0, 0);
    /* q02b adds only: the first sum carries nothing, the second carries. */
    assert.doesNotMatch(texts(b), /−|subtract|borrow|take .* away/i, 'q02b never subtracts');
    const { x, y, z } = b.params;
    assert.equal(carries(x, y), 0, 'the first sum is the gentle one'); assert.ok(carries(x + y, z) >= 1, 'the second sum carries');
    eq(b.answer, [x + y, x + y + z]);
    /* q02c subtracts only: the first difference borrows nothing, the second borrows, never from a 0. */
    assert.doesNotMatch(texts(c).replace(/Check: \d+ \+ \d+ = \d+\.?|Adding back checks it: \d+ \+ \d+ = \d+\.?/g, ''), /\+|carry/i, 'q02c never adds (apart from the check)');
    const { t, k, s } = c.params;
    assert.equal(borrows(t, k), 0, 'the first difference is the gentle one'); assert.ok(borrows(t - k, s) >= 1, 'the second borrows');
    assert.ok(!borrowsFromZero(t - k, s), 'never borrows from a 0');
    eq(c.answer, [t - k, t - k - s]);
  }
});

test('q09b adds fractions only, same denominator first; q09c multiplies only, lowest terms first', () => {
  for (let roll = 0; roll <= DRAWS; roll++) {
    const b = roll ? draw('q09b', roll) : W.Gen.instance(byId('q09b'), 0, 0), c = roll ? draw('q09c', roll) : W.Gen.instance(byId('q09c'), 0, 0);
    const { a, c: c2, d, e, f } = b.params;
    assert.doesNotMatch(b.prompt, /×|multiply/i, 'q09b never multiplies fractions');
    eq(b.answer.slice(0, 2), [a + c2, d], 'Saturday: the same denominator, counted in pieces');
    assert.equal(gcd(a + c2, d), 1, 'and already in lowest terms');
    assert.notEqual(f, d, 'Sunday needs a common denominator');
    const [N, D] = b.answer.slice(2);
    assert.equal(gcd(N, D), 1); assert.ok(N < D);
    assert.equal(N * d * f, D * ((a + c2) * f + e * d), 'the weekend total is right');
    const { e: e2, f: f2, g, h, u, v } = c.params;
    assert.doesNotMatch(c.prompt, /\+|add /i, 'q09c never adds fractions');
    assert.equal(gcd(e2 * g, f2 * h), 1, 'the milk product needs no simplifying');
    assert.ok(gcd(e2 * u, f2 * v) > 1, 'the flour product does');
    eq(c.answer, [e2 * g, f2 * h, e2 * u / gcd(e2 * u, f2 * v), f2 * v / gcd(e2 * u, f2 * v)]);
    const pairs = [[e2, f2, g, h], [e2, f2, u, v]].map(r => r.join('/'));
    assert.ok(!pairs.includes('3/4/2/3') && !pairs.includes('2/3/3/4'), 'never the q09 lesson\'s own 3/4 × 2/3');
  }
});

console.log(`found-onramp: ${count} checks passed`);
