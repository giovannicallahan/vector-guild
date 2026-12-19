/* Higher realms (abstract, logic, disc, number, graph, topo, mech, em, waves): challenges make the player choose the method.
   1. No challenge (d) prompt, at its canonical numbers or over many draws, names the method or walks its steps with one of
      the cues this round removed (depth-4 in the 4.3.0 review).
   2. Contrast cases. abstract q28d is the normality case: some draws use a subgroup of S₃ that is not normal (the cosets do not
      form a group, answer 0) and some use the normal subgroup of turns (answer 1), and the explanation says why. graph q28c
      draws graphs whose chromatic number is above the largest clique (an odd loop with no triangle).
   3. The applied (c) missions reworked for depth-6 ask for a second use of the idea, not a cost, fee or credit total.
   Run: node qa/higher-realms-method.test.js */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const game = path.resolve(__dirname, '../game');
const packs = {}; vm.runInNewContext(fs.readFileSync(path.join(game, 'realms/packs.js'), 'utf8'), { window: packs });
const loadRealm = realm => {
  const window = {};
  for (const file of packs.VG_PACKS[realm].scripts) if (file !== 'handson.js') vm.runInNewContext(fs.readFileSync(path.join(game, file), 'utf8'), { window, Math, console });
  return window;
};
const REALMS = ['abstract', 'logic', 'disc', 'number', 'graph', 'topo', 'mech', 'em', 'waves'];
const DRAWS = 40;

/* Cues that name the method or hand over its formula in a challenge prompt. Hints, guided steps and solutions may keep them. */
const CUES = [
  /first multiply by the old prefix/i, /average velocity is the (displacement|change in position) divided by/i,
  /velocity is the derivative of its (height|position)/i, /use this together with conservation of momentum/i,
  /treating the climb as a mirror image/i, /has speed √\(2gh\)/, /change in momentum equals the impulse on it, so/i,
  /by Ohm's law the current/i, /using τ = L\/R/, /found from the peak voltage divided by the reactance/i,
  /two capacitors in series carry the same charge/i, /\(P = εI/, /\(power = force × speed\)/,
  /the count is the charge divided by e/i, /I = dQ\/dt, so the charge/, /so all its kinetic energy has become/i,
  /combine like the sides of a right-angled triangle/i, /repulsion on each metre of it equals the weight/i,
  /m = k ÷ ω²/, /using k = mω²/, /using v = fλ/, /its greatest speed is Aω/, /ahead by a phase difference φ = k ×/,
  /dividing by 1000 gives a speed/i, /its wavelength there is the vacuum wavelength divided by the index/i,
  /so use the small-angle approximation/i, /so do not use the small-angle approximation/i, /use sin θ ≈ θ = y ÷ D/,
  /using the small-angle rule/i, /using Bragg’s law/i, /so use tan θ = y ÷ D/, /order m lands on dark fringe j when/i,
  /ω = √\(k\/m\) in rad\/s, which is a frequency/, /The intensity at a distance r is I = P ÷/, /index of refraction is n = c ÷ v/i,
  /light travels at c ÷ n and its wavelength/i, /path changes by twice the mirror’s move/i, /which for such a small angle is θ = λ ÷ a/,
  /a dark fringe of a double slit lies where the path difference is/i
];

let checkedPrompts = 0;
const byRealm = {};
for (const realm of REALMS) {
  const w = loadRealm(realm);
  byRealm[realm] = w;
  const { Gen, QUESTS } = w;
  assert.ok(Gen && QUESTS, `${realm}: pack loads with its generators`);
  for (const q of QUESTS.filter(q => q.kind === 'challenge')) {
    const prompts = [q.prompt];
    for (let roll = 1; roll <= DRAWS; roll++) { const m = Gen.instance(q, 777, roll); if (m && m !== q) prompts.push(m.prompt); }
    for (const text of prompts) {
      checkedPrompts++;
      for (const cue of CUES) assert.ok(!cue.test(text), `${realm} ${q.id}: the challenge prompt names the method (${cue}): ${text.slice(0, 160)}`);
    }
  }
}
console.log(`ok   no challenge prompt in ${REALMS.length} realms names its method (${checkedPrompts} prompts checked)`);

/* 2. The normality contrast case. */
{
  const { Gen, QUESTS } = byRealm.abstract;
  const q = QUESTS.find(x => x.id === 'q28d');
  assert.ok(q, 'abstract q28d exists');
  assert.deepEqual(Array.from(q.labels), ['cosets of H', 'same coset (1 or 0)', 'quotient group (1 or 0)'], 'q28d asks whether the cosets form a group');
  assert.match(q.prompt, /S₃/, 'q28d works in S₃, not in Zₙ where every subgroup is normal');
  const seen = new Set(); let explained = 0;
  for (let roll = 0; roll <= 120; roll++) {
    const m = roll === 0 ? q : Gen.instance(q, 4242, roll);
    seen.add(m.answer[2]);
    if (m.answer[2] === 0 && /normal/i.test(m.solution)) explained++;
  }
  assert.ok(seen.has(0) && seen.has(1), 'q28d draws both a subgroup that is not normal (0) and a normal one (1)');
  assert.ok(explained > 0, 'when the quotient fails, the solution says the subgroup is not normal');
  console.log('ok   abstract q28d meets a subgroup of S₃ that is not normal, and explains why its cosets do not form a group');
}

/* 2b. graph q28c meets the colouring contrast: no three solvents all react, yet an odd loop forces a third cabinet. */
{
  const { Gen, QUESTS } = byRealm.graph;
  const q = QUESTS.find(x => x.id === 'q28c');
  let gap = 0;
  for (let roll = 1; roll <= 120; roll++) {
    const m = Gen.instance(q, 2828, roll);
    if (m.answer[0] < m.answer[1]) { gap++; assert.match(m.solution, /loop .* cannot alternate|puts two reacting solvents together/, 'graph q28c: the contrast case says why the largest group is not enough'); }
  }
  assert.ok(gap >= 10, `graph q28c: the largest reacting group is smaller than the fewest cabinets in some draws (${gap} of 120)`);
  console.log(`ok   graph q28c: ${gap} of 120 draws need more cabinets than the largest reacting group, and say why`);
}

/* 3. Applied missions that used to end in a cost, fee or credit total. */
const REWORKED = {
  topo: ['q03c', 'q05c', 'q14c', 'q17c', 'q18c', 'q19c', 'q20c'],
  logic: ['q14c', 'q15c', 'q22c', 'q26c'],
  disc: ['q03c', 'q11c', 'q16c', 'q20c', 'q26c', 'q28c', 'q37c', 'q38c'],
  graph: ['q14c', 'q19c', 'q23c', 'q25c', 'q27c'],
  mech: ['q12c'],
  em: ['q16c']
};
let reworked = 0;
for (const [realm, ids] of Object.entries(REWORKED)) {
  const { Gen, QUESTS } = byRealm[realm];
  for (const id of ids) {
    const q = QUESTS.find(x => x.id === id);
    assert.ok(q && q.kind === 'applied', `${realm} ${id} is an applied practice mission`);
    for (const label of q.labels) assert.ok(!/credit|cost|budget|fee|fine|litre|margin|spare potential/i.test(label), `${realm} ${id}: answer "${label}" is bolted-on arithmetic`);
    for (let roll = 0; roll <= DRAWS; roll++) {
      const m = roll === 0 ? q : Gen.instance(q, 99, roll);
      assert.ok(!/\bcredits?\b/i.test(m.prompt), `${realm} ${id}: the prompt still prices the answer in credits`);
      assert.equal(m.answer.length, q.labels.length, `${realm} ${id}: one answer per box`);
      assert.ok(m.answer.every(Number.isFinite), `${realm} ${id}: every answer is a number`);
    }
    reworked++;
  }
}
console.log(`ok   ${reworked} applied missions ask for a second use of the idea instead of a cost or credit total`);
console.log('PASS higher realms: challenges name no method, the normality and colouring contrasts are met, applied missions use the idea twice');
