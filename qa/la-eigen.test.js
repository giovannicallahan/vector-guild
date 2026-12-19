/* Linear algebra's eigen chapter makes the player solve a characteristic equation (review finding depth-2).
   q23b, q23d and q25d draw full 2 × 2 matrices (no 0 off the diagonal) with whole-number eigenvalues and ask for the
   trace, the determinant, then the eigenvalues; q25c gives the eigenvectors of a full matrix but not their
   eigenvalues. The q23 learn mission stays the triangular shortcut. Once the new teaching blocks are written into
   game/curriculum.js, q23's teaching teaches λ² − (trace)λ + det = 0 with a full matrix.
   Run: node qa/la-eigen.test.js */
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const game = path.resolve(__dirname, '../game');
const window = {}, packs = {};
vm.runInNewContext(fs.readFileSync(path.join(game, 'realms/packs.js'), 'utf8'), { window: packs });
for (const file of packs.VG_PACKS.la.scripts) if (file !== 'handson.js') vm.runInNewContext(fs.readFileSync(path.join(game, file), 'utf8'), { window, Math, console });
const { Gen, MISSION_GEN, QUESTS } = window, byId = Object.fromEntries(QUESTS.map(q => [q.id, q]));
const DRAWS = 400;
const near = (a, b) => Math.abs(a - b) < 1e-9;
const mul = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
/* [a, b, c, d] → trace, determinant and the two roots of λ² − (trace)λ + det = 0, found by trying whole numbers. */
const roots = ([a, b, c, d]) => { const tr = (a + d) || 0, det = (a * d - b * c) || 0, hits = []; /* || 0 turns −0 into 0 */ for (let l = -200; l <= 200; l++) if (l * l - tr * l + det === 0) hits.push(l); return { tr, det, hits }; };
/* Plain copies: arrays made inside the vm have another Array prototype, which assert's deepStrictEqual rejects. */
const plain = x => JSON.parse(JSON.stringify(x));
/* Every draw of a mission, with its parameters and the mission it builds. */
const draws = id => { const g = MISSION_GEN[id], out = []; for (let roll = 1; roll <= DRAWS; roll++) { const p = g.draw(Gen.rng(4242, id, roll)), m = Gen.instance(byId[id], 4242, roll); assert.notEqual(m, byId[id], `${id} draw ${roll} builds`); out.push({ p: plain(p), m: plain(m) }); } return out; };
let checks = 0;
const fullWithWholeRoots = (id, m4, answer, from) => {
  assert.ok(m4[1] !== 0 && m4[2] !== 0, `${id}: the matrix [${m4}] is full, not triangular`);
  const { tr, det, hits } = roots(m4);
  assert.equal(hits.length, 2, `${id}: [${m4}] has two different whole-number eigenvalues`);
  assert.deepEqual(answer.slice(from, from + 4), [tr, det, hits[0], hits[1]], `${id}: answers trace, determinant, smaller and larger eigenvalue`);
  assert.ok(!(near(m4[0], hits[0]) && near(m4[3], hits[1])) && !(near(m4[3], hits[0]) && near(m4[0], hits[1])), `${id}: [${m4}]: the diagonal entries are not the eigenvalues`);
  checks++;
};

/* q23b: the matrix comes from a rule in words; every entry is positive. */
for (const { p, m } of draws('q23b')) { fullWithWholeRoots('q23b', p.m, m.answer, 0); assert.match(m.solution, /λ² /, 'q23b: the solution writes out the characteristic equation'); }
/* q23d: the product AB of two gear maps; its determinant is det A × det B, and its eigenvalues are not the products of
   the diagonal entries (the shortcut that only works for triangular maps). */
for (const { p, m } of draws('q23d')) {
  const P = mul(p.A, p.B), m4 = [P[0][0], P[0][1], P[1][0], P[1][1]], d = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  fullWithWholeRoots('q23d', m4, m.answer, 0);
  assert.equal(m.answer[1], d(p.A) * d(p.B), 'q23d: det AB = det A × det B');
  assert.notDeepEqual([p.A[0][0] * p.B[0][0], p.A[1][1] * p.B[1][1]].sort((x, y) => x - y), m.answer.slice(2), 'q23d: multiplying diagonal entries gives a wrong answer');
}
/* q25d: nothing but A is given; the state after the cycles matches multiplying by A cycle by cycle. */
for (const { p, m } of draws('q25d')) {
  fullWithWholeRoots('q25d', p.m, m.answer, 0);
  let x = p.x0.slice(); for (let i = 0; i < p.steps; i++) x = [p.m[0] * x[0] + p.m[1] * x[1], p.m[2] * x[0] + p.m[3] * x[1]];
  assert.deepEqual(m.answer.slice(4), x, 'q25d: the state after the cycles');
  assert.doesNotMatch(m.prompt, /eigenvalues are|eigenvector for the eigenvalue/, 'q25d: the prompt hands over no eigenvalue');
}
/* q25c: the eigenvectors (1, 1) and (1, −1) are given, their eigenvalues are asked (and are not in the prompt). */
for (const { p, m } of draws('q25c')) {
  const [a, b, c, d] = p.m, { hits } = roots(p.m);
  assert.ok(b !== 0 && b === c && a === d, 'q25c: a full symmetric matrix [[a, b], [b, a]]');
  assert.deepEqual(m.answer.slice(0, 2), [a + b, a - b], 'q25c: the eigenvalue for (1, 1), then for (1, −1)');
  assert.deepEqual([...m.answer.slice(0, 2)].sort((x, y) => x - y), hits, 'q25c: both are roots of the characteristic equation');
  assert.doesNotMatch(m.prompt, /with eigenvalue/, 'q25c: the prompt hands over no eigenvalue');
  checks++;
}
/* Guided steps walk through the trace, the determinant and the characteristic equation. */
for (const id of ['q23b', 'q23d', 'q25d']) {
  const m = Gen.instance(byId[id], 0, 0), text = m.guidance.map(g => g.prompt).join(' ');
  assert.match(text, /trace/, `${id}: a guided step asks for the trace`); assert.match(text, /λ² /, `${id}: a guided step writes the characteristic equation`);
  assert.deepEqual(plain(byId[id].labels).slice(0, 2).map(l => l.replace(/ of AB$/, '')), ['trace', 'determinant'], `${id}: the first two answer boxes are the trace and the determinant`);
}
/* The triangular shortcut stays as the q23 learn mission (unchanged since 1.4.1). */
assert.match(byId.q23.prompt, /\[\[3,1\],\[0,2\]\]/, 'q23 keeps its triangular matrix');
/* q23's teaching block (written into game/curriculum.js by the integrator from the I1 fix round) teaches the
   characteristic equation with a full matrix; until then this is a note, so the test can run before the merge. */
const t = byId.q23.teaching, teaches = /λ² − \(trace\)λ \+ det = 0/.test(t.intuition) && t.example.steps.some(s => /Trace/.test(s));
if (teaches) { assert.ok(!/\[\[\d+, 0\]|, 0\]\]/.test(t.example.prompt), 'q23 worked example uses a full matrix'); checks++; }
else console.log('NOTE: q23 teaching does not yet teach λ² − (trace)λ + det = 0 (the I1 teaching blocks are not merged).');
console.log(`la-eigen: ${checks} checks passed over ${DRAWS} draws each of q23b, q23d, q25c and q25d`);
