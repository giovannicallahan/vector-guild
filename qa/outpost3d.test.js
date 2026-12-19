/* The 3D outpost (game/outpost3d.js), on every pack in the registry.
   Run: node qa/outpost3d.test.js
   What it guarantees:
     - the layout is built from the pack's own data with no, some and every mission solved: one plot per sector
       (REALM.sectors), each plot's "x of y missions" counts that sector's learn missions, and a stage that never goes
       down as missions are solved (0 with none, 4 = online with all)
     - the model builds into a Scene3D scene with nothing skipped and within the item budget, for every stage
     - each realm's shapes are fixed (the same every time) and its first six sectors have six different shapes
     - the card: a "3D view / Flat view" toggle, 3D by default, the flat picture kept whole behind it; the choice is a
       per-device preference outside the save, and a storage that throws is harmless
     - without Scene3D nothing throws and the page keeps the flat view; mounting on a stand-in page wires the toggle,
       the plot list (the keyboard path) and the info line, and under reduced motion nothing animates */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const game = path.resolve(__dirname, '../game');
const read = f => fs.readFileSync(path.join(game, f), 'utf8');
const { ids } = require('./pack-list.js');
let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }

const packsWindow = {}; vm.runInNewContext(read('realms/packs.js'), { window: packsWindow });
const registryWindow = {}; vm.runInNewContext(read('realms/registry.js'), { window: registryWindow });
function loadPack(id) {
  const w = { VG_SEED: 0 };
  for (const f of packsWindow.VG_PACKS[id].scripts) { if (f === 'handson.js') continue; try { vm.runInNewContext(read(f), { window: w, Math }); } catch (e) { /* a page-only module */ } }
  return { REALM: w.REALM, quests: w.QUESTS || [] };
}
/* Outpost3D in a window of its own, with or without Scene3D (and with the registry, for the realm's colour). */
function load(withScene, extra) {
  const w = Object.assign({ VG_REALMS: registryWindow.VG_REALMS }, extra || {});
  if (withScene) vm.runInNewContext(read('scene3d.js'), { window: w, Math });
  vm.runInNewContext(read('outpost3d.js'), { window: w, Math, Date });
  return w;
}
const W = load(true), O = W.Outpost3D, S = W.Scene3D;
const packs = ids().filter(id => packsWindow.VG_PACKS[id]);
const layoutFor = (P, solved, built) => O.layout({ sectors: P.REALM.sectors, quests: P.quests, solved, built: built || [], landmarks: P.REALM.landmarks, realmId: P.REALM.id });

const loaded = new Map(packs.map(id => [id, loadPack(id)]));

test('every pack: one plot per sector with no, some and every mission solved; stages never go down', () => {
  for (const [id, P] of loaded) {
    const learn = P.quests.filter(q => !q.parent), sectors = P.REALM.sectors;
    assert.ok(sectors.length > 0, id + ': sectors');
    const none = layoutFor(P, []), half = layoutFor(P, learn.slice(0, Math.floor(learn.length / 2)).map(q => q.id)), all = layoutFor(P, P.quests.map(q => q.id), sectors.map((_, i) => i));
    for (const L of [none, half, all]) {
      assert.equal(L.plots.length, sectors.length, id + ': plot count equals sector count');
      L.plots.forEach((p, i) => {
        assert.equal(p.name, sectors[i].name); assert.equal(p.purpose, sectors[i].purpose);
        assert.equal(p.total, learn.filter(q => q.sector === p.name).length, id + ': a plot counts its sector\'s learn missions');
        assert.ok(O.SHAPES.includes(p.shape) && Number.isFinite(p.x) && Number.isFinite(p.y));
        assert.ok(!/undefined|NaN/.test(O.plotText(p)), id + ': the info line reads well');
        assert.match(O.plotText(p), new RegExp(`${p.n} of ${p.total} missions`));
      });
      assert.ok(L.view.radius > 0 && L.view.center.every(Number.isFinite));
    }
    assert.ok(none.plots.every(p => p.stage === 0 && p.n === 0), id + ': nothing solved, nothing built');
    assert.ok(all.plots.every(p => p.total === 0 ? p.stage === 0 : p.stage === 4 && p.online), id + ': everything solved, every sector online');
    assert.ok(all.plots.every((p, i) => p.landmark === (P.REALM.landmarks[i] ? P.REALM.landmarks[i].name : null)), id + ': bought landmarks stand on their plots');
    /* Solve the learn missions one by one, in order: no plot's stage ever drops, and a stage changes only on its own sector. */
    let prev = none.plots.map(p => p.stage); const done = [];
    for (const q of learn) {
      done.push(q.id); const st = layoutFor(P, done).plots.map(p => p.stage);
      st.forEach((s, i) => { assert.ok(s >= prev[i], `${id}: stage of ${sectors[i].name} never goes down`); if (s !== prev[i]) assert.equal(sectors[i].name, q.sector); });
      prev = st;
    }
    /* Practice missions build nothing (as in the flat outpost). */
    assert.deepEqual(layoutFor(P, P.quests.filter(q => q.parent).map(q => q.id)).plots.map(p => p.stage), none.plots.map(p => p.stage));
  }
});

test('stage rule', () => {
  assert.equal(O.stageOf(0, 5), 0); assert.equal(O.stageOf(0, 0), 0); assert.equal(O.stageOf(3, 0), 0); assert.equal(O.stageOf(5, 5), 4);
  for (let t = 1; t <= 12; t++) { let last = 0; for (let n = 0; n <= t; n++) { const s = O.stageOf(n, t); assert.ok(s >= last && s <= 4); if (n > 0 && n < t) assert.ok(s >= 1 && s <= 3); last = s; } }
  assert.deepEqual(O.RISE.slice().sort((a, b) => a - b), O.RISE, 'heights rise with the stage');
});

test('the model builds for every pack and stage, nothing skipped, within budget', () => {
  for (const [id, P] of loaded) {
    const sectors = P.REALM.sectors.map((_, i) => i);
    for (const solved of [[], P.quests.filter(q => !q.parent).filter((_, i) => i % 3 === 0).map(q => q.id), P.quests.map(q => q.id)]) {
      const L = layoutFor(P, solved, sectors);
      for (const fracs of [undefined, L.plots.map(() => 0.5)]) {
        const sc = S.create(null, { view: L.view }); O.build(sc, L, { fracs, selected: 1 });
        const st = sc.stats(); assert.equal(st.skipped, 0, id + ': nothing skipped'); assert.ok(st.items <= 1500, `${id}: ${st.items} items within the 1500 budget`);
        assert.ok(st.labels === L.plots.length, id + ': one number label per plot');
        const lay = sc.labelLayout(); assert.ok(lay.length >= 1);
      }
    }
  }
});

test('shapes: fixed per realm, six different ones for the first six sectors, realms differ', () => {
  const seen = new Set();
  for (const [id, P] of loaded) {
    const a = layoutFor(P, []).plots.map(p => p.shape), b = layoutFor(P, P.quests.map(q => q.id)).plots.map(p => p.shape);
    assert.deepEqual(a, b, id + ': shapes do not depend on progress');
    assert.equal(new Set(a.slice(0, 6)).size, Math.min(6, a.length), id + ': neighbours differ');
    seen.add(a.slice(0, 6).join());
  }
  assert.ok(seen.size >= Math.min(6, loaded.size) - 1, 'realms get different arrangements');
});

const card = '<section class="outpost"><div class="mentor-card"><button class="primary" id="begin">Go</button></div><p>Text</p><svg class="outpost-scene" viewBox="0 0 720 430"></svg><ul class="outpost-status"><li>x</li></ul><div class="construction-key"><span>◇</span></div></section>';
test('the card: toggle, 3D first, the flat picture kept whole behind it', () => {
  const P = loaded.get(packs[0]), L = layoutFor(P, []);
  const h = O.wrap(card, L, '3d');
  assert.ok(h.startsWith('<section class="outpost"><div class="mentor-card"><button class="primary" id="begin">Go</button></div><p>Text</p>'), 'everything above the picture is unchanged');
  assert.ok(h.includes('<div class="op3-flat" data-op3-flat hidden><svg class="outpost-scene" viewBox="0 0 720 430"></svg><ul class="outpost-status"><li>x</li></ul><div class="construction-key"><span>◇</span></div></div></section>'), 'the flat picture, status list and key, whole');
  assert.equal((h.match(/data-op3-plot="/g) || []).length, L.plots.length);
  assert.ok(/data-op3-view="3d" aria-pressed="true"/.test(h) && /data-op3-view="flat" aria-pressed="false"/.test(h));
  assert.ok(h.includes('<div class="op3" data-op3>') && h.includes('aria-live="polite"') && h.includes('<ul class="op3-list"'));
  const f = O.wrap(card, L, 'flat');
  assert.ok(f.includes('<div class="op3" data-op3 hidden>') && f.includes('<div class="op3-flat" data-op3-flat><svg'), 'Flat view: the picture shows, the model waits');
  assert.equal(O.wrap('<section>no picture</section>', L), '<section>no picture</section>', 'a card of another shape is left alone');
  assert.ok(!/<script|style=/.test(h), 'no inline script or style');
  const evil = O.layout({ sectors: [{ name: '<b>x</b>', purpose: '"q"' }], quests: [], solved: [], realmId: 'x' });
  assert.ok(!O.wrap(card, evil).includes('<b>x</b>'), 'sector names are escaped');
});

test('preference: per device, outside the save; a storage that throws is harmless', () => {
  const m = new Map(), st = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)) };
  assert.equal(O.pref(st), '3d', 'default 3D');
  assert.ok(O.setPref('flat', st)); assert.equal(O.pref(st), 'flat'); assert.deepEqual([...m.keys()], [O.KEY]);
  assert.ok(!/vector-guild-save|mathcosmos-save/.test(O.KEY), 'not a save key');
  O.setPref('3d', st); assert.equal(O.pref(st), '3d');
  const bad = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.equal(O.pref(bad), '3d'); assert.equal(O.setPref('flat', bad), false);
  const nw = load(true); Object.defineProperty(nw, 'localStorage', { get() { throw new Error('denied'); } }); const noStore = nw.Outpost3D;
  assert.equal(noStore.pref(), '3d'); assert.equal(noStore.setPref('flat'), false);
});

test('without Scene3D: nothing throws, the flat view stays', () => {
  const N = load(false).Outpost3D, P = loaded.get(packs[0]);
  assert.equal(N.available(), false);
  const L = N.layout({ sectors: P.REALM.sectors, quests: P.quests, solved: [], realmId: P.REALM.id });
  assert.equal(L.plots.length, P.REALM.sectors.length);
  assert.equal(N.wrap(card, L), card, 'the card is the flat one, unchanged');
  assert.equal(N.mount(null, L), null); assert.equal(N.mount({}, L), null);
  /* A page that was drawn with the 3D panel (Scene3D failed after): mounting falls back to the flat view. */
  const page = fakePage('', P.REALM.sectors.length);
  assert.doesNotThrow(() => N.mount(page.root, L));
  assert.equal(page.host.hidden, true); assert.equal(page.flat.hidden, false);
});

/* A stand-in page for mount(): the elements it looks up, each recording its listeners. */
function fakePage(_html, plots, opts) {
  opts = opts || {};
  const el = extra => Object.assign({ hidden: false, dataset: {}, attrs: {}, on: {}, disabled: false, textContent: '',
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] ?? null; }, hasAttribute(k) { return k in this.attrs; },
    addEventListener(t, f) { (this.on[t] = this.on[t] || []).push(f); }, removeEventListener(t) { delete this.on[t]; },
    fire(t, e) { (this.on[t] || []).forEach(f => f(e || {})); }, classList: { set: new Set(), toggle(c, on) { on ? this.set.add(c) : this.set.delete(c); } } }, extra);
  const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? s => ({ width: String(s).length * 7 }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
  const canvas = el({ clientWidth: 360, style: {}, width: 0, height: 0, isConnected: true, getContext: () => opts.noContext ? null : ctx, setPointerCapture() {}, closest: () => null, getBoundingClientRect: () => ({ left: 0, top: 0 }) });
  canvas.attrs['aria-label'] = 'Your outpost in 3D';
  const info = el(), plotButtons = Array.from({ length: plots }, (_, i) => el({ dataset: { op3Plot: String(i) } }));
  const views = ['3d', 'flat'].map(v => el({ dataset: { op3View: v } }));
  const host = el({ querySelector: s => s === '[data-op3-info]' ? info : s === 'canvas' ? canvas : null, querySelectorAll: s => s === '[data-op3-plot]' ? plotButtons : [] });
  const flat = el({ hidden: true });
  const root = { querySelector: s => s === '[data-op3]' ? host : s === '[data-op3-flat]' ? flat : null, querySelectorAll: s => s === '[data-op3-view]' ? views : [] };
  return { root, host, flat, info, canvas, plotButtons, views };
}

test('mount on a stand-in page: toggle remembered, plot list and info line, tap to pick', () => {
  const queue = []; const w = load(true, { requestAnimationFrame: f => queue.push(f), matchMedia: () => ({ matches: false }) }), M = w.Outpost3D;
  const P = loaded.get(packs[0]), m = new Map(), storage = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)) };
  const L = M.layout({ sectors: P.REALM.sectors, quests: P.quests, solved: [P.quests[0].id], realmId: P.REALM.id });
  const page = fakePage('', L.plots.length), c = M.mount(page.root, L, { storage });
  assert.ok(c && c.scene(), 'the scene is drawn'); assert.equal(page.host.hidden, false); assert.equal(page.flat.hidden, true);
  assert.equal(page.views[0].attrs['aria-pressed'], 'true');
  page.plotButtons[0].fire('focus');
  assert.match(page.info.textContent, new RegExp(`^${L.plots[0].name}: .*1 of ${L.plots[0].total} missions`), 'focusing a plot button names the sector, its purpose and its count');
  page.views[1].fire('click'); assert.equal(page.host.hidden, true); assert.equal(page.flat.hidden, false); assert.equal(m.get(M.KEY), 'flat', 'Flat view is remembered');
  assert.equal(page.views[1].attrs['aria-pressed'], 'true');
  page.views[0].fire('click'); assert.equal(page.host.hidden, false); assert.equal(m.get(M.KEY), '3d');
  /* A tap on the canvas over plot 2's centre picks it; a drag does not. */
  const sc = c.scene(), target = L.plots[2] || L.plots[0], pt = sc.project([target.x, target.y, 0.6 * M.RISE[target.stage]]);
  page.canvas.fire('pointerdown', { clientX: pt[0], clientY: pt[1] }); page.canvas.fire('pointerup', { clientX: pt[0] + 2, clientY: pt[1] + 1 });
  assert.ok(page.info.textContent.startsWith(target.name + ':'), 'a tap picks the plot under it');
  page.canvas.fire('pointerdown', { clientX: 5, clientY: 5 }); page.canvas.fire('pointerup', { clientX: 120, clientY: 40 });
  assert.ok(page.info.textContent.startsWith(target.name + ':'), 'a drag picks nothing');
  /* Remembered Flat view: the next page opens flat. */
  M.setPref('flat', storage); const again = fakePage('', L.plots.length); M.mount(again.root, L, { storage });
  assert.equal(again.host.hidden, true); assert.equal(again.flat.hidden, false);
  /* No 2D context: the flat view, and the 3D button is disabled. */
  M.setPref('3d', storage); const dead = fakePage('', L.plots.length, { noContext: true }); M.mount(dead.root, L, { storage });
  assert.equal(dead.host.hidden, true); assert.equal(dead.flat.hidden, false); assert.equal(dead.views[0].disabled, true);
});

test('a new stage rises once after a solve; never under reduced motion; never on the first drawing', () => {
  const P = loaded.get(packs[0]), learn = P.quests.filter(q => !q.parent), first = learn[0];
  const sector = P.REALM.sectors.findIndex(s => s.name === first.sector);
  const run = reduce => {
    const queue = []; const w = load(true, { requestAnimationFrame: f => queue.push(f), matchMedia: () => ({ matches: reduce }) }), M = w.Outpost3D;
    const mk = solved => M.layout({ sectors: P.REALM.sectors, quests: P.quests, solved, realmId: P.REALM.id });
    const flush = () => { let n = 0; for (let t = 0; queue.length && n < 400; n++) queue.shift()(t += 120); return n; };
    const p1 = fakePage('', P.REALM.sectors.length); M.mount(p1.root, mk([]), {}); const firstFrames = flush();
    const L2 = mk(learn.filter(q => q.sector === first.sector).map(q => q.id));
    const p2 = fakePage('', P.REALM.sectors.length); const c2 = M.mount(p2.root, L2, {});
    const frames = flush();
    const p3 = fakePage('', P.REALM.sectors.length); M.mount(p3.root, L2, {}); const later = flush();
    return { firstFrames, frames, later, stage: L2.plots[sector].stage, c2 };
  };
  const moving = run(false), still = run(true);
  assert.equal(moving.stage, 4);
  assert.ok(moving.frames > still.frames + 3, `the rise plays a few frames (${moving.frames} against ${still.frames})`);
  assert.ok(moving.later <= still.frames + 1 && moving.firstFrames <= still.frames + 1, 'only once, and not on the first drawing');
});

/* 4.4 (visual-4, visual-7): the realm page shows the model in its hero (picture) and folds the toggle, customising and
   the sector list into "Outpost and progress" (controls). Plots not started are dim silhouettes of the finished building. */
test('the hero picture and the folded controls; a new player sees a preview of the finished outpost', () => {
  const P = loaded.get(packs[0]), flat = '<figure class="op-preview">FLAT</figure>';
  const L0 = layoutFor(P, []), pic = O.picture(L0, '3d', flat);
  assert.match(pic, /^<div class="op3 op3-hero" data-op3><canvas class="op3-canvas" tabindex="0" role="img" aria-label="A preview of your finished outpost[^"]*">/, 'the canvas, labelled as a preview');
  assert.match(pic, /<p class="op3-caption" aria-hidden="true">Preview · your finished outpost<\/p>/);
  assert.ok(pic.includes('<div class="op3-flat" data-op3-flat hidden>' + flat + '</div>'), 'the flat picture kept whole behind the toggle');
  assert.match(pic, /<div id="op3-blueprint" class="op3-blueprint" hidden>/, 'customising waits, hidden, under the model');
  assert.ok(!/data-op3-view|data-op3-plot|data-op3-edit/.test(pic), 'no controls in the hero');
  const flatFirst = O.picture(L0, 'flat', flat);
  assert.ok(flatFirst.startsWith('<div class="op3 op3-hero" data-op3 hidden>') && flatFirst.includes('<div class="op3-flat" data-op3-flat>' + flat), 'a remembered Flat view opens flat');
  const some = layoutFor(P, [P.quests[0].id]);
  assert.match(O.picture(some, '3d', flat), /aria-label="Your outpost in 3D: \d+ of \d+ sectors online, 1 of \d+ missions\./); assert.ok(!O.picture(some, '3d', flat).includes('op3-caption'));
  const ctl = O.controls(L0, '3d');
  assert.match(ctl, /^<div class="op3-controls"><div class="op3-toggle" role="group" aria-label="Outpost view">/);
  assert.match(ctl, /<button class="op3-design" type="button" data-op3-edit aria-controls="op3-blueprint" aria-expanded="false">Customise outpost<\/button>/);
  assert.equal((ctl.match(/data-op3-plot="/g) || []).length, L0.plots.length, 'one button per sector');
  assert.match(ctl, /<p class="op3-info" data-op3-info aria-live="polite">/);
  const N = load(false).Outpost3D;
  assert.equal(N.picture(N.layout({ sectors: P.REALM.sectors, quests: P.quests, solved: [], realmId: P.REALM.id }), '3d', flat), flat, 'without Scene3D: the flat picture alone');
  assert.equal(N.controls(N.layout({ sectors: P.REALM.sectors, quests: P.quests, solved: [], realmId: P.REALM.id })), '', 'and no controls');
});
test('the next mission\'s plot is marked, and plots not started are drawn as silhouettes, not empty boxes', () => {
  for (const [id, P] of loaded) {
    const base = { sectors: P.REALM.sectors, quests: P.quests, solved: [], built: [], landmarks: P.REALM.landmarks, realmId: P.REALM.id };
    assert.equal(O.layout({ ...base, focus: 2 }).focus, 2, id + ': focus kept'); assert.equal(O.layout({ ...base, focus: 99 }).focus, -1); assert.equal(O.layout(base).focus, -1);
    const L = O.layout({ ...base, focus: 0 });
    const items = fracs => { const sc = S.create(null, { view: L.view }); O.build(sc, L, { fracs }); return sc.stats(); };
    const ghost = items(undefined), bare = items(L.plots.map(() => 0));
    assert.equal(ghost.skipped, 0, id + ': nothing skipped'); assert.ok(ghost.items <= 1500, id + ': within budget');
    assert.ok(ghost.items >= bare.items + 6 * L.plots.length, `${id}: every plot shows a silhouette (${ghost.items} items against ${bare.items} for footprints alone)`);
  }
});

console.log(`PASS: ${count} 3D outpost checks over ${loaded.size} packs: ${[...loaded.keys()].join(', ')}.`);
