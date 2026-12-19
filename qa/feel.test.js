/* Tests for the game feel: the combo (VGCollection.onCombo in game/collection/core.js) and game/feel.js.
   Plain Node, no dependencies. Usage: node qa/feel.test.js */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const game = path.resolve(__dirname, '../game'), read = f => fs.readFileSync(path.join(game, f), 'utf8');
let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
function page(storage = new Map(), files = ['save-store.js', 'realms/registry.js', 'collection/achievements.js', 'collection/core.js', 'feel.js']) {
  const localStorage = { getItem: k => storage.has(k) ? storage.get(k) : null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) };
  const window = { localStorage, VG_FIGURES: [] }; window.window = window;
  const box = vm.createContext({ window, localStorage, console, Math, Date, JSON });
  for (const f of files) vm.runInContext(read(f), box, { filename: f });
  return { window, storage, C: window.VGCollection, F: window.VGFeel, meta: () => window.VGSave.meta() };
}
const DAY = 20000;
test('hits count up, help holds the combo, a miss ends it, the best is kept', () => {
  const p = page();
  assert.equal(p.C.onCombo('hit', DAY).n, 1); assert.equal(p.C.onCombo('hit', DAY).n, 2); assert.equal(p.C.onCombo('hold', DAY).n, 2);
  const m = p.C.onCombo('miss', DAY); assert.equal(m.n, 0); assert.equal(m.was, 2); assert.equal(m.best, 2);
  assert.equal(p.C.onCombo('hit', DAY).n, 1); assert.equal(p.meta().combo.best, 2);
});
test('every fifth hit pays 10, 20, then 25, into dust and earned alike', () => {
  const p = page(), got = []; for (let i = 0; i < 15; i++) got.push(p.C.onCombo('hit', DAY).dust);
  assert.deepEqual(got, [0, 0, 0, 0, 10, 0, 0, 0, 0, 20, 0, 0, 0, 0, 25]); assert.equal(p.meta().dust, 55); assert.equal(p.meta().earned, 55);
});
test('a day pays at most the cap, and the next day pays again', () => {
  const p = page(); let sum = 0; for (let i = 0; i < 100; i++) sum += p.C.onCombo('hit', DAY).dust;
  assert.equal(sum, p.C.COMBO.cap); assert.equal(p.meta().dust, p.C.COMBO.cap);
  let next = 0; for (let i = 0; i < 5; i++) next += p.C.onCombo('hit', DAY + 1).dust; assert.equal(next, 25);
});
test('the combo survives a new page, and a damaged one starts again from 0', () => {
  const s = new Map(), p = page(s); for (let i = 0; i < 3; i++) p.C.onCombo('hit', DAY); assert.equal(page(s).C.onCombo('hit', DAY).n, 4);
  const q = page(); const m = q.meta(); m.combo = { n: -4, best: 'x', day: null, paid: 1e9 }; q.window.VGSave.putMeta(m);
  const r = q.C.onCombo('hit', DAY); assert.equal(r.n, 1); assert.equal(r.best, 1);
});
test('the combo changes nothing else in the collection', () => {
  const p = page(); const m = p.meta(); Object.assign(m, { dust: 7, earned: 9, pulls: 2 }); p.window.VGSave.putMeta(m); p.C.onCombo('hit', DAY);
  const n = p.meta(); assert.equal(n.dust, 7); assert.equal(n.earned, 9); assert.equal(n.pulls, 2);
});
test('the notes climb with the combo and stop climbing', () => {
  const { F } = page(); let last = 0; for (let n = 1; n <= 11; n++) { const f = F.notes(n)[0]; assert.ok(f > last); last = f; }
  assert.equal(F.notes(40)[0], F.notes(11)[0]); assert.ok(F.notes(99)[1] < 4000); assert.equal(F.notes(1)[0], 523.25);
});
test('feel.js does nothing without a page', () => { const { F } = page(); assert.equal(F.hit(null, {}), 0); assert.equal(F.play('right'), 0); assert.equal(F.settingsHTML(), ''); });
test('vibration: the app bridge first, then the browser, and the switch stops both', () => {
  const run = (extra, prefs) => {
    const said = [], localStorage = { getItem: () => prefs || null, setItem: (k, v) => said.push(v) };
    const document = { createElement() {}, addEventListener() {}, readyState: 'loading', documentElement: { style: {} } };
    const window = { localStorage, ...extra(said) }; vm.runInNewContext(read('feel.js'), { window, document, Math, JSON }); return { F: window.VGFeel, said };
  };
  const app = run(said => ({ AndroidFeel: { buzz: n => said.push(n) }, navigator: { vibrate: () => said.push('browser'), maxTouchPoints: 5 } }));
  app.F.buzz('miss'); app.F.buzz('nonsense'); assert.deepEqual(app.said, ['miss']); assert.match(app.F.settingsHTML(), /Vibration/);
  const web = run(said => ({ navigator: { vibrate: p => said.push(p.length), maxTouchPoints: 5 } })); web.F.buzz('combo'); assert.deepEqual(web.said, [5]);
  const desk = run(said => ({ navigator: { vibrate: () => said.push('x'), maxTouchPoints: 0 } })); desk.F.buzz('right'); assert.deepEqual(desk.said, []); assert.doesNotMatch(desk.F.settingsHTML(), /Vibration/);
  const off = run(said => ({ AndroidFeel: { buzz: n => said.push(n) } }), '{"buzz":false}'); off.F.buzz('right'); assert.deepEqual(off.said, []);
  off.F.set({ buzz: true }); off.F.buzz('right'); assert.equal(off.said.pop(), 'right');
  const java = fs.readFileSync(path.resolve(__dirname, '../app/src/main/java/com/vectorguild/app/MainActivity.java'), 'utf8'), manifest = fs.readFileSync(path.resolve(__dirname, '../app/src/main/AndroidManifest.xml'), 'utf8');
  assert.match(java, /addJavascriptInterface\(new FeelBridge\(\), "AndroidFeel"\)/); assert.doesNotMatch(manifest, /uses-permission/);
});
test('phones keep one way around a realm: the bottom tabs, without the Menu button', () => {
  const css = read('feel.css'), block = css.slice(css.indexOf('Phones use the tab bar'));
  assert.match(block, /max-width:650px/); assert.match(block, /#realm-menu\{display:none\}/); assert.match(block, /#realm-nav\.menu-ready:not\(\.menu-expanded\)\{display:flex/);
});
test('both pages load feel.js and feel.css, and it needs no file or network', () => {
  for (const f of ['index.html', 'realm.html']) { const h = read(f); assert.match(h, /src="feel\.js"/); assert.match(h, /href="feel\.css"/); }
  assert.doesNotMatch(read('feel.js'), /fetch\(|XMLHttpRequest|new Audio\(|https?:/); assert.match(read('feel.css'), /prefers-reduced-motion/);
});
test('a boss hit: hurt ends the combo like a miss, and the app gets the nearest of its own buzzes', () => {
  const p = page(); assert.equal(typeof p.F.hurt, 'function');
  const said = [], document = { createElement() {}, addEventListener() {}, readyState: 'loading', documentElement: { style: {} } };
  const window = { localStorage: { getItem: () => null, setItem() {} }, AndroidFeel: { buzz: n => said.push(n) } };
  vm.runInNewContext(read('feel.js'), { window, document, Math, JSON });
  for (const n of ['hurt', 'shield', 'victory', 'reveal']) { assert.ok(Array.isArray(window.VGFeel.BUZZ[n]), n); window.VGFeel.buzz(n); }
  assert.deepEqual(said, ['miss', 'right', 'level', 'combo'], 'MainActivity.FeelBridge only knows its five names');
  assert.match(read('feel.js'), /api\.hurt = function[\s\S]{0,120}combo\('miss'\)/);
});
test('the combo is not read as part of the button name, and color-mix() has a plain colour first', () => {
  const css = read('feel.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /@supports \(content:"x" \/ ""\)\{#submit-answer:not\(:disabled\)::after,\.feel-check::after\{content:var\(--combo,none\) \/ ""\}\}/);
  /* Every color-mix() sits inside an @supports (color:color-mix(...)) block, after a plain rule for the same selector. */
  const start = css.indexOf('@supports (color:color-mix('); assert.ok(start > 0);
  let depth = 0, end = -1; for (let i = css.indexOf('{', start); i < css.length; i++) { if (css[i] === '{') depth++; else if (css[i] === '}' && --depth === 0) { end = i; break; } }
  const inside = css.slice(start, end), outside = css.slice(0, start) + css.slice(end + 1);
  assert.doesNotMatch(outside, /color-mix\(/, 'no color-mix() outside the @supports block');
  for (const sel of inside.match(/[^{}]+(?=\{[^{}]*color-mix)/g).map(x => x.trim())) assert.ok(outside.includes(sel + '{'), 'a plain rule first for ' + sel);
});
console.log(`feel: ${count} tests passed`);
