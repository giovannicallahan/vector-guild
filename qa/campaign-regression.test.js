/* All campaign packs. Run with --deep for 630,400 adjacent replay comparisons. */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const run = (file, window) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../game', file), 'utf8'), { window, Math }, { filename: file });
const registry = {};
run('realms/packs.js', registry);
let submissions = 0, pairs = 0, drills = 0;
const comparisons = process.argv.includes('--deep') ? 200 : 2;

function bench(w, id) {
  // Drive the same slider, check button and feedback that a player uses.
  const fields = {};
  const field = key => fields[key] ??= { value: '2', style: {}, addEventListener(event, fn) { this[event] = fn; } };
  const node = { dataset: { conceptId: id }, querySelector: s => s === '.cl-chooser' ? null : field(s) };
  assert.match(w.ConceptLab.html({ id }), /min="-10" max="10" step="1"/);
  w.ConceptLab.mount({ querySelectorAll: () => [node] });
  const submit = value => {
    field('.cl-prediction').value = String(value);
    field('.cl-check').click();
    return field('.cl-feedback').textContent;
  };
  for (let t = -10; t <= 10; t++) {
    field('.cl-slider').value = String(t);
    field('.cl-slider').input();
    const model = w.EXPERIMENTS[id](t), target = model.target;
    const label = w.REALM.id + '/' + id + '@' + t;
    const miss = submit(target + 1.1 * w.Variants.tolerance(target, model));
    assert.match(miss, /^Not quite/, label);
    const shown = miss.slice(miss.lastIndexOf(' = ') + 3).split('. Read')[0];
    assert.match(submit(shown), /^Correct/, label + ' displays ' + shown);
    assert.match(submit(target), /^Correct/, label + ' target');
    submissions++;
  }
  const make = () => { const v = w.Variants.make(id, () => 0); return [v.setup, v.prompt]; };
  assert.notDeepEqual(make(), make(), id + ' repeated a visible drill');
  drills++;
}

for (const realm of require('./pack-list.js').ids()) {
  const w = {};
  for (const file of registry.VG_PACKS[realm].scripts) if (file !== 'handson.js') run(file, w);
  assert.doesNotMatch(w.REALM.help, /without commas/i);
  for (const q of w.QUESTS) {
    if (!q.parent) bench(w, q.id);
    assert.doesNotMatch(q.prompt, /without commas/i);
    let previous = w.Gen.instance(q, 13, 1001).prompt;
    for (let j = 0; j < comparisons; j++) {
      const candidate = 1002 + j, { mission, roll } = w.Gen.replay(q, 13, candidate, previous);
      assert.ok(roll >= candidate && roll < candidate + 24);
      assert.notEqual(mission.prompt, previous, realm + '/' + q.id + ' repeat at ' + candidate);
      previous = mission.prompt;
      pairs++;
    }
  }
  const get = (id, seed) => w.Gen.instance(w.QUESTS.find(q => q.id === id), seed);
  if (realm === 'la') {
    const m = w.EXPERIMENTS.q53(-6);
    assert.equal(m.target, 1 / 37);
    assert.equal(w.Variants.check({ target: m.target, tolerance: w.Variants.tolerance(m.target, m) }, .01), false);
  }
  if (realm === 'real') {
    for (const id of ['q28', 'q28b', 'q28d']) for (let seed = 0; seed < 100; seed++) {
      const { answer: [, d, y], tolerance } = get(id, seed);
      const exact = 1 / d, rounded = Number(exact.toFixed(5));
      for (const value of [exact, rounded]) assert.ok(Math.abs(y - value) <= tolerance);
      for (const value of [rounded - .00001, rounded + .00001]) assert.ok(Math.abs(y - value) > tolerance);
    }
  }
  if (realm === 'prob') {
    const q = get('q19d', 13);
    assert.deepEqual(Array.from(q.answer), [36, 512, 9, 128]);
    for (const text of [q.prompt, q.hints[0], q.solution]) assert.match(text, /independent/i);
    assert.deepEqual(Array.from(q.guidance[0].answer), [1]);
    assert.match(q.guidance[0].explanation, /0 or 9 sprouts/);
  }
  if (realm === 'stats') {
    const q = get('q21', 13);
    assert.deepEqual(Array.from(q.guidance.at(-1).answer), [1, 0, 0]);
    for (const [a, reject] of [[.0308, 1], [.0307, 0], [.0306, 0]]) {
      const result = w.MISSION_GEN.q21.build({ tail: 1, z: -1.87, a });
      assert.deepEqual(Array.from(result.answer), [.0307, reject]);
    }
  }
}
console.log('PASS', submissions, 'bench settings,', drills, 'drill models,', pairs, 'replay pairs and campaign boundary cases');
