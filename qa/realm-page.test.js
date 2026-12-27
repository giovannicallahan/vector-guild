/* The realm page's progress system (4.4): levels, skill points and landmarks, plain words, the settings button, the
   export's object URL and the realm loader's load-failure hook. The campaign layout itself is checked in qa/harness.js
   ("The realm page (4.4 ...)"), the adaptive path in qa/next-up.test.js and the medals in qa/mastery.test.js.
   Run: node qa/realm-page.test.js */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const game = path.resolve(__dirname, '../game');
let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
function harness(realm) {
  const file = path.resolve(__dirname, 'harness.js'), argv = process.argv, log = console.log;
  delete require.cache[file];
  process.argv = [argv[0], file, '--realm', realm]; console.log = () => {};
  try { return require(file); } finally { process.argv = argv; console.log = log; }
}
const KEY = 'vector-guild-save-v2';
const saveOf = (realm, slice) => new Map([[KEY, JSON.stringify({ v: 2, seed: 0, intro: true, realms: { [realm]: { tools: [], ...slice } } })]]);
const appSource = fs.readFileSync(path.join(game, 'app.js'), 'utf8'), realmHtml = fs.readFileSync(path.join(game, 'realm.html'), 'utf8');

test('levels grow slower: level L needs 150 x L x (L - 1) XP in all, and the strip counts the XP to the next one', () => {
  const H = harness('found'), p = H.boot(new Map());
  const at = xp => { p.qa.setState({ xp }); return p.qa.level(); };
  for (const [xp, L] of [[0, 1], [299, 1], [300, 2], [899, 2], [900, 3], [1799, 3], [1800, 4], [13500, 10], [23400, 13], [23399, 12]]) assert.equal(at(xp), L, xp + ' XP is level ' + L);
  for (let L = 1; L <= 40; L++) { assert.equal(at(150 * L * (L - 1)), L); if (L > 1) assert.equal(at(150 * L * (L - 1) - 1), L - 1); }
  const total = H.quests.reduce((n, q) => n + (Number(q.xp) || 0), 0), top = at(total);
  assert.ok(top >= 8 && top <= 16, `a whole realm (${total} XP) is about a dozen levels, not ${Math.floor(total / 300) + 1}: ${top}`);
  const mid = H.boot(saveOf('found', { solved: H.quests.filter(q => !q.parent).slice(0, 9).map(q => q.id) }));
  const xp = mid.qa.getState().xp, L = mid.qa.level(), html = mid.qa.show('campaign');
  assert.ok(html.includes(`<strong>LV ${String(L).padStart(2, '0')}</strong>`), 'the strip shows the level');
  assert.ok(html.includes(` · ${150 * (L + 1) * L - xp} XP TO NEXT LEVEL</small>`), 'and the XP still needed for the next one');
  assert.match(html, /<span class="rm-meta">Level \d+ · \d+ of \d+ missions<\/span>/, 'the fold\'s summary line names the level');
});

test('outside linear algebra: no skill points on screen, and a finished chapter builds its landmark by itself', () => {
  const H = harness('found'), ch = H.chapters[0], learn = H.quests.filter(q => !q.parent);
  const done = H.boot(saveOf('found', { solved: ch.ids.slice(), points: 7, landmarks: [] }));
  assert.deepEqual(Array.from(done.qa.getState().landmarks), [0], 'a save with chapter 1 complete has its landmark, without spending points');
  assert.equal(done.qa.getState().points, ch.ids.length, 'the stored points field is kept (one per solve), only not shown');
  const html = done.qa.show('campaign');
  assert.doesNotMatch(html, /SKILL POINTS|skill point/i, 'no skill points on the campaign page');
  assert.match(html, /<span aria-hidden="true">✦<\/span> [^<]+ built\./, 'the chapter says its landmark is built');
  assert.match(html, /to build its landmark in the (outpost|camp)/, 'the chapter note says landmarks build themselves');
  assert.equal(done.el('.sp-stat').hidden, true, 'the SP counter in the top bar is hidden');
  const skills = done.qa.show('skills');
  assert.doesNotMatch(skills, /build-landmark|\d+ SP</, 'no landmark to buy');
  assert.match(skills, /Each chapter you finish builds its landmark in your outpost\./);
  assert.match(skills, /Built when chapter 2 is complete\./);
  /* Solving the chapter's last lesson builds it at once, so the collection's Builder achievement sees it in the same save. */
  const last = ch.ids[ch.ids.length - 1], before = H.boot(saveOf('found', { solved: ch.ids.slice(0, -1) }));
  assert.deepEqual(Array.from(before.qa.getState().landmarks), []);
  before.qa.mission(last);
  const m = before.qa.current(), boxes = before.qa.getMain();
  assert.equal(boxes.length, m.answer.length);
  boxes.forEach((b, i) => { b.value = String(m.answer[i]); });
  before.el('#submit-answer').onclick();
  assert.ok(before.qa.getState().solved.includes(last), 'solved');
  assert.deepEqual(Array.from(before.qa.getState().landmarks), [0], 'the landmark is built on the solve');
  assert.deepEqual(JSON.parse(before.storage.get(KEY)).realms.found.landmarks, [0], 'and saved with it');
  assert.match(before.el('.feedback').textContent, /Chapter 1 complete: the [^.]+ now stands on the ridge\./);
  assert.doesNotMatch(before.el('.feedback').textContent, /skill point/);
  assert.ok(learn.length > ch.ids.length);
});

test('linear algebra keeps its skill points, workshop and landmark blueprints exactly as before', () => {
  const H = harness('la'), ch = H.chapters[0];
  const p = H.boot(new Map([['vector-guild-save-v1', JSON.stringify({ solved: ch.ids.slice(), tools: [], landmarks: [] })]]));
  assert.deepEqual(Array.from(p.qa.getState().landmarks), [], 'no landmark is built without spending points');
  assert.equal(p.qa.getState().points, ch.ids.length);
  assert.equal(p.el('.sp-stat').hidden, false, 'the SP counter shows');
  const html = p.qa.show('campaign');
  assert.match(html, /SKILL POINTS AVAILABLE/);
  assert.match(html, /blueprint is available in the skill tree/);
  assert.match(p.qa.show('skills'), /class="secondary build-landmark"/);
});

test('plain words: no ids, console words or numbered menus on the realm page', () => {
  const H = harness('found'), learn = H.quests.filter(q => !q.parent);
  const p = H.boot(saveOf('found', { solved: learn.slice(0, 3).map(q => q.id) }));
  for (const view of ['campaign', 'skills', 'artifacts', 'guide']) {
    const html = p.qa.show(view).replace(/data-[a-z-]+="[^"]*"|id="[^"]*"|aria-controls="[^"]*"|for="[^"]*"|href="[^"]*"/g, '');
    assert.doesNotMatch(html, /\bQ\d{2}[B-D]?\b|OPERATION|CONSOLE|SYSTEM ONLINE|ENGINEERING ACADEMY|UNDISCOVERED/, view + ': no mission ids or console words');
  }
  assert.doesNotMatch(realmHtml, /YOUR CONSOLE|SYSTEM ONLINE|ENGINEERING ACADEMY|class="nav-label"|<b>0\d<\/b>/, 'realm.html: no console header, no numbered menu');
  assert.match(realmHtml, /<a class="brand"[^>]*><span class="brandmark" aria-hidden="true"><img src="icons\/logo.svg"[^>]*><\/span><span class="brand-word">MIRA’S COSMOS<\/span><\/a>/, 'the horizontal logo lock-up of the home page');
  assert.match(appSource, /collUI\(\)\.chip\(el,\{label:'Collection',name:'Collection'\}\)/, 'the stardust chip is called Collection, as on the home page');
  assert.match(realmHtml, /data-view="visual" class="nav"><span aria-hidden="true">[^<]*<\/span> Visual lab<\/button>/);
  assert.match(p.qa.show('visual'), /<h1>Visual lab<\/h1>/, 'the visual lab tab and its heading have one name');
});

test('the settings button is a real 20 px gear, on every screen size, with a spoken name', () => {
  const m = realmHtml.match(/<button type="button" id="settings-mobile" class="help-btn settings-btn" aria-label="([^"]+)"[^>]*><svg class="gear" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path [^>]+\/><\/svg><\/button>/);
  assert.ok(m, 'an SVG gear inside the button'); assert.match(m[1], /^Settings/);
  const css = fs.readFileSync(path.join(game, 'styles.css'), 'utf8') + fs.readFileSync(path.join(game, 'update.css'), 'utf8');
  assert.doesNotMatch(css, /#settings-mobile\{display:none\}/, 'not hidden on a wide screen');
  assert.match(css, /\.settings-btn \.gear\{[^}]*width:20px;height:20px/);
});

test('export keeps its object URL for a minute (the Android app reads it after click() returns) and stamps the backup', () => {
  const m = appSource.match(/\$\('#export'\)\.onclick=(\(\)=>\{[\s\S]*?\});\$\('#import'\)/);
  assert.ok(m, 'the export handler');
  const calls = [], timers = [], meta = {}, fb = { textContent: '' };
  const env = {
    document: { createElement: () => ({ click() { calls.push('click'); } }) },
    URL: { createObjectURL: () => { calls.push('create'); return 'blob:1'; }, revokeObjectURL: u => calls.push('revoke ' + u) },
    Blob: class { constructor(parts) { this.parts = parts; } }, setTimeout: (f, ms) => timers.push([f, ms]),
    store: { meta: () => ({ ...meta }), putMeta: x => Object.assign(meta, x) }, exportAll: () => ({ v: 2 }), lastSkipped: null /* 5.2: set when the expedition could not go in the file */, dc: { querySelector: () => fb }, JSON, Date,
  };
  const handler = vm.runInNewContext('(' + m[1] + ')', env);
  handler();
  assert.deepEqual(calls, ['create', 'click'], 'not revoked straight after click()');
  assert.equal(timers.length, 1); assert.equal(timers[0][1], 60000, 'revoked after 60 s');
  timers[0][0](); assert.deepEqual(calls, ['create', 'click', 'revoke blob:1']);
  assert.equal(meta.backup.solvesSince, 0); assert.ok(Math.abs(meta.backup.last - Date.now()) < 5000, 'meta.backup.last is now');
  assert.match(fb.textContent, /Saved as mathcosmos-save\.json/);
});

test('the realm loader writes every script with onerror, so a file that fails to load is listed in VG_LOAD_FAILED', () => {
  const inline = [...realmHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]);
  const written = [], win = { VG_PACKS: { found: { scripts: ['realms/found/missions-a.js', 'realms/found/pack.js'], styles: ['rivet.css'], status: 'ready' } }, VG_REALM_SHARED: { before: ['collection/core.js'], after: ['collection/ui.js'], styles: [] }, REALM: { features: { labs: ['scene3d'] } } };
  const doc = { write: h => written.push(h) };
  const ctx = { window: win, document: doc, location: { search: '?realm=found', replace() {} }, URLSearchParams };
  ctx.window.window = win;
  for (const code of inline) vm.runInNewContext(code, ctx);
  vm.runInNewContext('window.VG_LABS3D()', ctx);
  const tags = written.join('').match(/<script src="[^"]+"[^>]*>/g) || [];
  assert.ok(tags.length >= 8, tags.length + ' scripts written');
  for (const t of tags) assert.ok(t.includes(' onerror="(window.VG_LOAD_FAILED=window.VG_LOAD_FAILED||[]).push(this.src)"'), 'onerror on ' + t);
  /* The hook itself, run as the browser runs an onerror attribute (this = the script element): it lists the src. */
  const hook = win.VG_ONERR.match(/^onerror="([^"]+)"$/)[1], w = {};
  const fire = new Function('window', 'return function(){' + hook + '}')(w);
  fire.call({ src: 'realms/found/missions-a.js' }); fire.call({ src: 'pictures/found.js' });
  assert.deepEqual(w.VG_LOAD_FAILED, ['realms/found/missions-a.js', 'pictures/found.js']);
  assert.ok(written.some(h => h.includes('src="app.js"')) && written.some(h => h.includes('src="methods/found.js"')) && written.some(h => h.includes('src="pictures/found.js"')), 'the pack, app.js, its methods and pictures all go through the loader');
});

console.log(`realm page: ${count} checks passed`);
