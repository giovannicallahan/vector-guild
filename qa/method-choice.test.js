/* Calculus, analysis, probability and statistics realms (calc1, calc2, calc3, ode, real, complex, prob, stats): challenges
   make the player choose the method.
   1. No challenge (d) prompt, at its canonical numbers or over many draws, names the method or hands over its formula with
      one of the cues this round removed (depth-4 in the 4.3.0 review). Hints, guided steps and solutions may keep them.
   2. Contrast cases (depth-5). real q36d asks whether a second model converges uniformly, with xⁿ on [0, 1] among the draws
      (answer 0) next to uniform cases (answer 1), and the solution says why. calc1 q33d mixes a limit where L’Hôpital’s rule
      does not apply (not 0 ÷ 0) with one that needs the rule twice.
   3. The applied (c) missions reworked for depth-6 ask for a second use of the idea, not a cost, margin or overshoot.
   Run: node qa/method-choice.test.js */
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
const REALMS = ['calc1', 'calc2', 'calc3', 'ode', 'real', 'complex', 'prob', 'stats'];
const DRAWS = 40;
/* The authored mission, then DRAWS fresh rolls of it. */
const versions = (Gen, q, seed, draws = DRAWS) => { const out = [q]; for (let roll = 1; roll <= draws; roll++) { const m = Gen.instance(q, seed, roll); if (m && m !== q) out.push(m); } return out; };

/* Cues that name the method, walk its steps or hand over its formula in a challenge prompt. */
const CUES = [
  // calculus and differential equations
  /use L’Hôpital’s rule/i, /L’Hôpital’s rule still gives/i, /enter the derivative of the top/i, /The top factors as/i,
  /by separating the variables/i, /separate the variables/i, /use (integration by parts|substitution|partial fractions)\b/i,
  /adds half of the velocity to the current position/i, /Its volume is the size, without its sign/i,
  /the moment its three coordinates satisfy the plane’s equation/i, /has normal vector ⟨h_x, h_y, −1⟩/,
  /use the linear approximation on the slope/i, /so x is changing at .* and y at/, /use a Lagrange multiplier/i,
  /Use cylindrical coordinates/i, /Multiplied by ρ² sin φ, the mass integrand/, /which means it is the gradient ∇φ/,
  /use Green’s theorem/i, /Its length changes with u, so it has to be integrated/, /the greatest rate of increase is its length/i,
  // complex analysis
  /it does not matter which two you multiply first/i, /a whole extra turn of 2π leaves the arm/i, /A logarithm of z is a number w with/,
  /A complex power is z\^w = e\^/, /which is \|z\|\^/, /found by putting z₀ in for z/, /so u and v must satisfy both Cauchy–Riemann/,
  /f′ = ∂u\/∂x \+ i ∂v\/∂x/, /cos z = cos x cosh y/, /Cauchy–Riemann equation says/, /Parametrise it as/i, /parametrised as γ\(t\)/,
  /The integral of a sum is the sum of the integrals/i, /Cauchy’s integral formula becomes/, /Cauchy’s formula for derivatives needs/,
  /The formula for derivatives says/, /Cauchy’s inequality says that if/, /Cauchy’s integral formula, with z = a \+ r/,
  /an integral along the whole cable is .* times the integral round one turn/, /Apply the ratio test/i, /use the ratio test/i,
  /e\^\(pz\) × e\^\(qz\) = e\^/, /Use the Taylor series of e\^/, /At each of these points f has either a simple pole/,
  /So f has a pole of order/, /each residue inside counts once for every turn/, /the large semicircle in the upper half-plane adds nothing/,
  /whose two roots multiply to 1/, /A point x \+ yi is inside when its modulus/,
  // probability and statistics
  /Put them in order first/, /mean of n = .* readings taken at random, σ ÷ √n/, /standard error of the mean, s ÷ √n/,
  /the standard error depends on √n/, /t\* × s ÷ √n/, /so the normal curve can be used/, /the test can make only one kind of error/i,
  /z = \(x̄ − μ₀\) ÷ \(σ ÷ √n\)/, /z\* × √\(p̂\(1 − p̂\) ÷ n\)/, /chance of a false alarm to be exactly α/, /The degrees-of-freedom formula/i,
  /x̄₁ ± t\* × s₁/, /so H₀ is rejected when/, /work out x − x̄ for every test/, /r = top ÷ √\(A × B\)/, /Squaring gives r²/,
  /so the grand mean is the mean of all/, /the margin of error is z\* × σ ÷ √n/, /double the smaller tail area/, /Enter the total Σx/
];

let checkedPrompts = 0;
const byRealm = {};
for (const realm of REALMS) {
  const w = loadRealm(realm);
  byRealm[realm] = w;
  const { Gen, QUESTS } = w;
  assert.ok(Gen && QUESTS, `${realm}: pack loads with its generators`);
  for (const q of QUESTS.filter(q => q.kind === 'challenge')) {
    for (const m of versions(Gen, q, 777)) {
      checkedPrompts++;
      for (const cue of CUES) assert.ok(!cue.test(m.prompt), `${realm} ${q.id}: the challenge prompt names the method (${cue}): ${m.prompt.slice(0, 160)}`);
      assert.equal(m.answer.length, q.labels.length, `${realm} ${q.id}: one label per answer box`);
    }
  }
}
console.log(`ok   no challenge prompt in ${REALMS.length} realms names its method (${checkedPrompts} prompts checked)`);

/* Boxes that gave the method away are gone: these challenges ask only for the quantity. */
{
  const only = { calc1: { q33d: ['limit'], q34d: ['tilt angle (radians, 3 decimal places)'] }, complex: { q25d: ['k'], q39d: ['k'] }, stats: { q02d: ['missing reading (hours)'] } };
  for (const [realm, ids] of Object.entries(only)) for (const [id, labels] of Object.entries(ids)) {
    const q = byRealm[realm].QUESTS.find(x => x.id === id);
    assert.deepEqual(Array.from(q.labels), labels, `${realm} ${id} asks only for the quantity`);
  }
  console.log('ok   calc1 q33d and q34d, complex q25d and q39d and stats q02d ask for the quantity without method boxes');
}

/* 2a. real q36d: is the second model's convergence uniform? xⁿ on [0, 1] is among the draws. */
{
  const { Gen, QUESTS } = byRealm.real;
  const q = QUESTS.find(x => x.id === 'q36d');
  assert.equal(q.labels[3], 'second model: 1 uniform, 0 not', 'real q36d asks whether the second model converges uniformly');
  const seen = new Set(); let classic = 0, why = 0;
  for (const m of versions(Gen, q, 3636, 150)) {
    seen.add(m.answer[3]);
    if (/gₙ\(x\) = xⁿ for 0 ≤ x ≤ 1\./.test(m.prompt)) { classic++; assert.equal(m.answer[3], 0, 'xⁿ on [0, 1] does not converge uniformly'); }
    if (m.answer[3] === 0 && /uniform limit of continuous functions is continuous|largest gap is 1 for every n/.test(m.solution)) why++;
  }
  assert.ok(seen.has(0) && seen.has(1), 'real q36d draws both a uniform (1) and a non-uniform (0) second model');
  assert.ok(classic > 0, 'xⁿ on [0, 1] is among the draws');
  assert.ok(why > 0, 'the solution says why the convergence is not uniform');
  console.log('ok   real q36d meets xⁿ on [0, 1], which converges pointwise but not uniformly, and explains why');
}

/* 2b. calc1 q33d: one limit where the rule does not apply, one that needs it twice. */
{
  const { Gen, QUESTS } = byRealm.calc1;
  const q = QUESTS.find(x => x.id === 'q33d');
  let notZero = 0, twice = 0;
  for (const m of versions(Gen, q, 3333, 120)) {
    assert.ok(!/L’Hôpital/.test(m.prompt), 'calc1 q33d does not name the rule in its prompt');
    if (/does not apply/.test(m.solution)) notZero++;
    if (/used again/.test(m.solution)) twice++;
  }
  assert.ok(notZero > 0 && twice > 0, 'calc1 q33d draws both a limit that is not 0 ÷ 0 and one that needs the rule twice');
  console.log('ok   calc1 q33d mixes a limit where L’Hôpital’s rule does not apply with one that needs it twice');
}

/* 3. depth-6: reworked applied missions ask for a second use of the idea, not a bolted-on cost or margin. */
{
  const REWORKED = { calc1: ['q02c', 'q05c', 'q16c', 'q21c', 'q30c', 'q31c', 'q33c', 'q40c'], real: ['q01c', 'q03c', 'q16c'], prob: ['q15c'], calc3: ['q24c', 'q36c'] };
  const BOLTED = /credit|cost|budget|price|penalt|margin|spare room|overshoot|below the (rating|limit|spill)|short of the barrier|total minutes|room below/i;
  let n = 0;
  for (const [realm, ids] of Object.entries(REWORKED)) for (const id of ids) {
    const { Gen, QUESTS } = byRealm[realm];
    const q = QUESTS.find(x => x.id === id);
    assert.ok(q && q.kind === 'applied', `${realm} ${id} is an applied mission`);
    for (const label of q.labels) assert.ok(!BOLTED.test(label), `${realm} ${id}: label "${label}" is a bolted-on slot`);
    for (const m of versions(Gen, q, 6060, 20)) {
      assert.ok(!BOLTED.test(m.prompt), `${realm} ${id}: prompt still asks for a bolted-on slot: ${m.prompt.slice(0, 160)}`);
      assert.equal(m.answer.length, q.labels.length, `${realm} ${id}: one label per answer box`);
      /* The second use must be a new number, not the first answer again (calc1 q33c: the old spindle's torque). */
      if (realm === 'calc1' && id === 'q33c') assert.notEqual(m.answer[2], m.answer[1], 'calc1 q33c: the old spindle starts at a different torque');
    }
    n++;
  }
  console.log(`ok   ${n} applied missions ask for a second use of their idea instead of a cost, margin or overshoot`);
}
