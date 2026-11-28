/* The 3D bench (game/labs3d.js) and every model file in game/labs3d/ (found automatically: a new <realm>.js is covered
   as soon as it exists). Run: node qa/labs3d.test.js
     - each file registers models only for its own realm, whose pack exists and has labs: ['concept', 'scene3d'];
       every pack with 'scene3d' has a file
     - every model's missions are learn missions of that realm, no mission is claimed by two models, and every practice
       mission (qNNb, c, d) of a listed mission resolves to the same model
     - build runs on a scene with no canvas, without throwing or skipping a point, for the default values, each slider
       at its ends and every choice of every drop-down; readouts are finite numbers and the "What to notice" line is text
     - a model never opens on its mission's own answer: no default readout value equals one of the mission's answers
     - the page: a mission shows its model (or nothing), the Visual lab tab lists every model; app.js and realm.html
       wire the lab as 'scene3d'; register refuses a malformed model with a message */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const game = path.resolve(__dirname, '../game'), read = f => fs.readFileSync(path.join(game, f), 'utf8');
let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }

/* A fresh window with the bench loaded, then the given model files. */
function bench(files) {
  const w = {};
  vm.runInNewContext(read('scene3d.js'), { window: w, Math });
  vm.runInNewContext(read('labs3d.js'), { window: w, Math });
  for (const f of files || []) vm.runInNewContext(read(f), { window: w, Math });
  return w;
}
const packsWindow = {}; vm.runInNewContext(read('realms/packs.js'), { window: packsWindow });
const PACKS = packsWindow.VG_PACKS;
const PAGE_ONLY = new Set(['lab3d.js', 'graph-lab.js', 'docking.js', 'handson.js', 'contracts.js', 'board.js', 'concept-lab.js', 'experiment-low.js', 'experiment-high.js']);
function realmWindow(id) {
  const w = { VG_SEED: 0 };
  for (const f of PACKS[id].scripts) if (!PAGE_ONLY.has(f)) vm.runInNewContext(read(f), { window: w, Math });
  return w;
}
const realmOfPack = id => { const w = {}; vm.runInNewContext(read(PACKS[id].scripts[0]), { window: w }); return w.REALM; };
const files = fs.existsSync(path.join(game, 'labs3d')) ? fs.readdirSync(path.join(game, 'labs3d')).filter(f => f.endsWith('.js')).sort() : [];

test('model files and packs match', () => {
  assert.ok(files.length >= 1, 'at least one model file');
  for (const f of files) {
    const realm = f.replace(/\.js$/, ''), w = bench(['labs3d/' + f]);
    assert.ok(Object.prototype.hasOwnProperty.call(PACKS, realm), `${f}: the file is named after a pack in game/realms/packs.js`);
    assert.deepEqual(Array.from(w.Labs3D.realms()), [realm], `${f} registers models for ${realm} only`);
    assert.ok(w.Labs3D.models(realm).length >= 1, `${f} registers a model`);
    assert.ok(realmOfPack(realm).features.labs.includes('scene3d'), `${realm}: features.labs includes 'scene3d', or realm.html never loads ${f}`);
    assert.doesNotThrow(() => new vm.Script(read('labs3d/' + f)), 'a classic script');
    assert.ok(!/\bimport\s|\bexport\s|\bfetch\(|\brequire\(/.test(read('labs3d/' + f)), `${f}: no modules, fetch or require`);
  }
  for (const id of Object.keys(PACKS)) if (realmOfPack(id).features.labs.includes('scene3d')) assert.ok(files.includes(id + '.js'), `${id} has labs 'scene3d', so it needs game/labs3d/${id}.js`);
});

for (const f of files) {
  const realm = f.replace(/\.js$/, ''), w = bench(['labs3d/' + f]), L = w.Labs3D, S = w.Scene3D, all = L.models(realm);
  const R = realmWindow(realm), quests = R.QUESTS, byId = new Map(quests.map(q => [q.id, q]));

  test(`${realm}: mission mapping`, () => {
    const claimed = new Map();
    for (const m of all) for (const id of m.missions) {
      assert.ok(byId.has(id), `${m.id}: ${id} is a mission of ${realm}`);
      assert.ok(!byId.get(id).parent, `${m.id}: ${id} is a learn mission (practice missions use their parent's model)`);
      assert.ok(!claimed.has(id), `${id} is listed by both ${claimed.get(id)} and ${m.id}`); claimed.set(id, m.id);
      assert.equal(L.modelFor(realm, byId.get(id)).id, m.id);
      for (const p of quests.filter(q => q.parent === id)) { assert.equal(L.modelFor(realm, p).id, m.id, `${p.id} resolves to ${m.id}`); assert.equal(L.modelFor(realm, { id: p.id }).id, m.id, `${p.id} by its id alone`); }
    }
    for (const q of quests) if (!claimed.has(L.conceptId(q))) { assert.equal(L.modelFor(realm, q), null); assert.equal(L.html(q, realm), '', `${q.id}: no model, no bench`); }
  });

  for (const m of all) test(`${realm}/${m.id}: builds and reads out for every setting`, () => {
    const base = L.defaults(m), ranges = m.controls.filter(c => c.type === 'range'), selects = m.controls.filter(c => c.type === 'select');
    const settings = [base];
    for (const c of ranges) for (const v of [c.min, c.max]) settings.push(Object.assign({}, base, { [c.id]: v }));
    const ends = v => Object.fromEntries(ranges.map(c => [c.id, c[v]]));
    for (const c of selects) for (const o of c.options) for (const extra of [{}, ends('min'), ends('max')]) settings.push(Object.assign({}, base, extra, { [c.id]: o.value }));
    for (const p of settings) {
      const where = `${m.id} at ${JSON.stringify(p)}`, scene = S.create(null, { view: m.view });
      assert.doesNotThrow(() => m.build(scene, Object.freeze(Object.assign({}, p))), where + ': build');
      const st = scene.stats();
      assert.ok(st.items > 0, where + ': draws something'); assert.equal(st.skipped, 0, where + ': every point is finite');
      assert.ok(scene.drawOrder().length === st.items, where + ': sorts');
      const rows = L.readRows(m, p);
      assert.ok(rows.every(r => r[0].trim() && (Number.isFinite(r[1]) || r[1] === null) && (r[2] === undefined || typeof r[2] === 'string') && (r[3] === undefined || typeof r[3] === 'string')), where + ': readout rows are [label, finite number or null, unit, text for null]');
      const notice = L.noticeOf(m, p);
      assert.ok(typeof notice === 'string' && notice.trim().length > 20 && !/undefined|NaN/.test(notice), where + ': a "What to notice" line');
    }
  });

  for (const m of all) test(`${realm}/${m.id}: opens on its own numbers, not a mission's answer`, () => {
    const values = L.readRows(m, L.defaults(m)).map(r => r[1]).filter(Number.isFinite);
    for (const id of m.missions) for (const q of [byId.get(id), ...quests.filter(x => x.parent === id)]) for (const a of (q.answer || []).filter(Number.isFinite)) assert.ok(!values.some(v => Math.abs(v - a) <= 1e-6 * Math.max(1, Math.abs(a))), `${m.id}: a default readout equals ${q.id}'s answer ${a}; open on other numbers`);
  });

  test(`${realm}: the page`, () => {
    for (const m of all) {
      const q = byId.get(m.missions[0]), html = L.html(q, realm);
      assert.ok(html.includes(`data-l3-model="${m.id}"`) && html.includes('What to notice') && html.includes('practice numbers'), `${q.id}: the mission shows ${m.id}`);
      assert.ok(/<canvas[^>]+tabindex="0"[^>]+role="img"[^>]+aria-label="[^"]{20,}"/.test(html), 'a focusable canvas with a text label');
      assert.ok(html.includes('data-l3-view="reset"') && html.includes('Reset view'), 'a Reset view button');
      for (const c of m.controls) assert.ok(html.includes(`data-l3-control="${c.id}"`), `control ${c.id} is drawn`);
      assert.equal((html.match(/<label/g) || []).length, m.controls.length, 'every control has a label');
    }
    const tab = L.html(undefined, realm);
    for (const m of all) assert.ok(tab.includes(all.length > 1 ? `<option value="${m.id}">` : `data-l3-model="${m.id}"`), `the Visual lab tab offers ${m.id}`);
    assert.equal(L.html(undefined, 'nosuchrealm'), '');
  });
}

test('app.js and realm.html wire the lab as scene3d', () => {
  const app = read('app.js');
  assert.ok(app.includes("scene3d:typeof Labs3D!=='undefined'?Labs3D:null") && app.includes("['concept','vector3d','graph2d','scene3d']") && app.includes("['vector3d','graph2d','scene3d','concept']"));
  const page = read('realm.html');
  assert.ok(page.includes("['scene3d.js','labs3d.js','labs3d/'+window.VG_PACK_ID+'.js']") && page.includes("l.indexOf('scene3d')<0"), 'realm.html loads the bench and the pack\'s models only when labs has scene3d');
  for (const p of Object.values(PACKS)) assert.ok(!p.scripts.some(f => /^(scene3d|labs3d)/.test(f)), 'no pack lists the 3D bench files itself');
});

test('register refuses a malformed model', () => {
  const L = bench().Labs3D, good = () => ({ title: 'T', intro: 'I', notice: 'N', missions: ['q01'], controls: [{ id: 'a', label: 'A', type: 'range', min: 0, max: 1, step: 0.1, value: 0.5 }], build() {}, readout: () => [['a', 1]] });
  L.register('demo', 'ok', good());
  const bad = [['demo', 'ok', good(), /already registered/], ['Demo', 'x', good(), /realmId/], ['demo', 'q01b', good(), /modelId/],
    ['demo', 'x', Object.assign(good(), { missions: ['q1'] }), /missions/], ['demo', 'x', Object.assign(good(), { notice: '' }), /notice/],
    ['demo', 'x', Object.assign(good(), { controls: [{ id: 'a', label: 'A', type: 'range', min: 0, max: 1, step: 0.1, value: 3 }] }), /min ≤ value ≤ max/],
    ['demo', 'x', Object.assign(good(), { controls: [{ id: 'a', label: 'A', type: 'select', options: [{ value: 'p', label: 'P' }], value: 'q' }] }), /one of the options/],
    ['demo', 'x', Object.assign(good(), { build: null }), /build/], ['demo', 'x', Object.assign(good(), { animate: { control: 'b', seconds: 2 } }), /animate/]];
  for (const [r, id, m, why] of bad) assert.throws(() => L.register(r, id, m), why);
  assert.throws(() => L.readRows(Object.assign(good(), { readout: () => [['a', NaN]] }), {}), /finite/);
  assert.equal(L.readRows(Object.assign(good(), { readout: () => [['a', null, 'V', 'undefined at the charge']] }), {})[0][1], null, 'null: no value at this setting');
  assert.equal(L.conceptId({ id: 'q07c' }), 'q07'); assert.equal(L.conceptId({ id: 'q07' }), 'q07'); assert.equal(L.conceptId({ id: 'x', parent: 'q03' }), 'q03');
  assert.equal(L.format(-2.5), '−2.5'); assert.equal(L.format(1234567), '1235000'); assert.equal(L.format(1e-12), '0');
});

console.log(`PASS: ${count} 3D bench checks over ${files.length} model file(s): ${files.join(', ')}.`);
