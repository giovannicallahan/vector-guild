/* 4.4.1 fixes from the 4.4.0 re-score.
   1. Daily review: the realms to load are chosen from the save alone, at most one per problem (not all 19).
   2. Linear algebra review drills q13 and q27 no longer always have the same answer.
   3. Spoken maths: bars round one capital letter follow the realm (a set's size, a vector's magnitude).
   4. Bench missions: with the real tune.js, every realm has at least one per chapter that can have one.
   Run: node qa/fixes-441.test.js */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const game = path.resolve(__dirname, '../game');
const read = f => fs.readFileSync(path.join(game, f), 'utf8');
let count = 0;
function test(name, fn) { fn(); count++; console.log('ok   ' + name); }

test('daily review loads at most one realm per problem, and every realm when there are few', () => {
  const window = {}; vm.runInNewContext(read('daily.js'), { window, Math, Date, console });
  const L = window.VGDaily.logic, ids = 'abcdefghijklmnopqrs'.split('');
  const pairs = ids.map((id, i) => [id, { solved: ['q01', 'q02', 'q0' + (3 + i % 5)], reviews: {} }]);
  let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 200; k++) {
    const plan = L.choose(pairs, 3, null, 20000 + k, rng);
    assert.ok(plan.now.length >= 1 && plan.now.length <= 3, 'one to three realms are loaded, got ' + plan.now.length);
    assert.equal(plan.now.length + plan.later.length, pairs.length, 'the rest are kept as the fallback');
  }
  const few = L.choose(pairs.slice(0, 2), 3, null, 20000, rng);
  assert.equal(few.now.length, 2); assert.equal(few.later.length, 0);
  assert.match(read('daily.js'), /if \(!items\.length && later\.length\) \{ load\(later, \[\]\); return; \}/, 'the realms left out are tried when the first ones give no problem');
});

test('linear algebra review drills q13 and q27 have more than one answer', () => {
  const packs = {}; vm.runInNewContext(read('realms/packs.js'), { window: packs });
  const window = {};
  for (const file of packs.VG_PACKS.la.scripts) if (file !== 'handson.js') vm.runInNewContext(read(file), { window, Math, console });
  for (const id of ['q13', 'q27']) {
    const seen = new Set();
    for (let i = 0; i < 80; i++) { const v = window.Variants.make(id); assert.ok(window.Variants.check(v, v.target), id + ': its own answer passes'); seen.add(v.target); }
    assert.ok(seen.size >= 2, `${id}: ${seen.size} different answers over 80 draws`);
  }
});

test('bars round one capital letter are spoken by realm; other bars stay absolute values', () => {
  const say = (realm, text) => { const window = realm ? { REALM: { id: realm } } : {}; vm.runInNewContext(read('mathtext.js'), { window }); return window.VGMath.speak(text); };
  assert.match(say('disc', '|A| = 5'), /^the size of A equals 5/);
  assert.match(say('abstract', '|G| = 12'), /^the size of G/);
  assert.match(say('mech', '|F| = 5'), /^the magnitude of F/);
  assert.match(say('disc', '|x − 2| < 3'), /^the absolute value of x minus 2/);
  assert.match(say('calc1', '|A| = 5'), /^the absolute value of A/);
  /* The home page's daily review names the problem's realm. */
  const window = {}; vm.runInNewContext(read('mathtext.js'), { window });
  window.VGMath.realm('disc'); assert.match(window.VGMath.speak('|A|'), /^the size of A/);
  window.VGMath.realm(null); assert.match(window.VGMath.speak('|A|'), /^the absolute value of A/);
  assert.match(read('daily.js'), /root\.VGMath\.realm\(item\.realm\)/); assert.match(read('run.js'), /root\.VGMath\.realm\(item\.realm\)/);
  /* The typeset cache does not carry one realm's reading into another. */
  window.VGMath.realm('disc'); const a = window.VGMath.html('|B|'); window.VGMath.realm('calc3'); const b = window.VGMath.html('|B|');
  assert.match(a, /the size of B/); assert.match(b, /the absolute value of B/);
});

test('every realm has bench missions: one "new setting" mission per chapter with a dial model', () => {
  const packs = {}; vm.runInNewContext(read('realms/packs.js'), { window: packs });
  let total = 0, chaptersAll = 0;
  for (const realm of Object.keys(packs.VG_PACKS)) {
    const window = { VG_PACK_ID: realm };
    for (const file of packs.VG_PACKS[realm].scripts) if (file !== 'handson.js') vm.runInNewContext(read(file), { window, Math, console });
    if (!window.VGTune) vm.runInNewContext(read('tune.js'), { window, Math, console });
    const quests = window.QUESTS, chapters = window.CHAPTERS || [];
    let n = 0;
    for (const c of chapters) { chaptersAll++; if (c.ids.some(id => { const q = quests.find(x => x.id === id); return q && !q.parent && quests.some(p => p.parent === id && p.kind === 'setting') && window.VGTune.can(id, realm); })) n++; }
    assert.ok(n >= Math.max(1, chapters.length - 1), `${realm}: ${n} of ${chapters.length} chapters have a bench mission`);
    total += n;
  }
  console.log(`     ${total} bench missions in ${chaptersAll} chapters`);
});
console.log(`fixes-441: ${count} checks passed`);
