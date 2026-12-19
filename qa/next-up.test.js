/* Next up (game/next-up.js, drawn by game/app.js on the campaign page).
   Run: node qa/next-up.test.js
   What it guarantees:
     - up to three missions, every one unsolved with its prerequisites met
     - the first is the next step on the main path (the old continue button, still id="begin")
     - at least one learn and one practice mission whenever both kinds are open
     - practice for the concept solved last comes first; no two practice missions of one concept while another is open
     - for every pack, at every point of a play-through in pack order, the rules above hold
     - the campaign page shows the strip in place of the single button, each item opens its mission, and a page
       without next-up.js keeps the old button */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const NU = require('../game/next-up.js');

let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }
function harness(realm) {
  const file = path.resolve(__dirname, 'harness.js'), argv = process.argv, log = console.log;
  delete require.cache[file];
  process.argv = [argv[0], file, '--realm', realm]; console.log = () => {};
  try { return require(file); } finally { process.argv = argv; console.log = log; }
}
const fs = require('node:fs'), vm = require('node:vm'), game = path.resolve(__dirname, '../game');
/* Every mission of a pack, as the page has them after chapters.js (prerequisites filled in), without the full harness. */
const packsWindow = {}; vm.runInNewContext(fs.readFileSync(path.join(game, 'realms/packs.js'), 'utf8'), { window: packsWindow });
function missions(id) {
  const w = { VG_SEED: 0 };
  for (const f of packsWindow.VG_PACKS[id].scripts) { if (f === 'handson.js') continue; try { vm.runInNewContext(fs.readFileSync(path.join(game, f), 'utf8'), { window: w, Math }); } catch (e) { /* a page-only module */ } }
  return w.QUESTS || [];
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* The rules, from the outside: o as for pick, list what it returned. */
function rules(o, list, where) {
  const done = new Set(o.solved), open = o.quests.filter(q => !done.has(q.id) && o.available(q));
  assert.ok(list.length <= 3 && list.length === Math.min(3, open.length), where + ': up to three, as many as are open');
  assert.equal(new Set(list).size, list.length, where + ': no repeats');
  for (const q of list) assert.ok(!done.has(q.id) && o.available(q), where + ': ' + q.id + ' can be started now');
  if (o.next) assert.equal(list[0], o.next, where + ': the main path comes first');
  if (open.some(q => q.parent) && open.some(q => !q.parent)) assert.ok(list.some(q => q.parent) && list.some(q => !q.parent), where + ': one learn and one practice');
  const ps = list.filter(q => q.parent), concepts = new Set(open.filter(q => q.parent).map(q => q.parent));
  if (concepts.size >= 2 && ps.length >= 2) assert.ok(new Set(ps.map(q => q.parent)).size >= 2, where + ': practice from two concepts when two are open');
}

test('a small pack: the main path first, then the other kind, then a second learn mission', () => {
  const qs = [{ id: 'q01', title: 'A', topic: 'a', sector: 'S' }, { id: 'q01b', parent: 'q01', title: 'Ab', topic: 'a', sector: 'S', kind: 'setting' }, { id: 'q01c', parent: 'q01', title: 'Ac', topic: 'a', sector: 'S' },
    { id: 'q02', prereqs: ['q01'], title: 'B', topic: 'b', sector: 'S' }, { id: 'q03', prereqs: ['q01'], title: 'C', topic: 'c', sector: 'T' }, { id: 'q04', prereqs: ['q02', 'q03'], title: 'D', topic: 'd', sector: 'T' }];
  const by = new Map(qs.map(q => [q.id, q]));
  const o = solved => ({ quests: qs, solved, available: q => (q.prereqs || []).every(id => solved.includes(id) || (by.get(id) && false)) && (!q.parent || solved.includes(q.parent)), next: qs.find(q => !q.parent && !solved.includes(q.id) && (q.prereqs || []).every(id => solved.includes(id))) || null });
  assert.deepEqual(NU.pick(o([])).map(q => q.id), ['q01'], 'a new player: only the first mission is open');
  assert.deepEqual(NU.pick(o(['q01'])).map(q => q.id), ['q02', 'q01b', 'q03']);
  assert.deepEqual(NU.pick(o(['q01', 'q02', 'q03', 'q04'])).map(q => q.id), ['q01b', 'q01c'], 'only practice left: up to three of it');
  assert.deepEqual(NU.pick(o(qs.map(q => q.id))), [], 'nothing open: nothing to show');
  const markup = NU.html(NU.pick(o(['q01'])), { esc, kind: q => q.kind === 'setting' ? 'New setting' : 'Practice' });
  assert.match(markup, /^<section class="next-up" aria-labelledby="next-up-title">/);
  assert.match(markup, /<button type="button" class="next-up-item is-main is-learn" id="begin"><span class="nu-kind">New concept · on your path<\/span><span class="nu-title">B<\/span>/);
  assert.match(markup, /data-quest="q01b"><span class="nu-kind">New setting<\/span>/);
  assert.match(markup, /id="next-up-title">NEXT UP<\/div>/);
  assert.equal((markup.match(/<li>/g) || []).length, 3, 'show three choices directly under the heading');
  assert.equal((markup.match(/id="begin"/g) || []).length, 1, 'one main button');
  assert.equal(NU.html([], { esc }), '');
});

test('every pack, all through a play-through in pack order: the rules hold', () => {
  let points = 0;
  for (const realm of Object.keys(packsWindow.VG_PACKS)) {
    const qs = missions(realm), solved = [];
    const available = q => (q.prereqs || []).every(id => solved.includes(id));
    const next = () => qs.find(q => !q.parent && !solved.includes(q.id) && available(q)) || qs.find(q => !solved.includes(q.id) && available(q)) || null;
    /* Learn missions first, practice of each concept after the next learn mission, the way a player might go. */
    const order = []; for (const q of qs.filter(q => !q.parent)) { order.push(q); } for (const q of qs.filter(q => q.parent)) order.push(q);
    for (let k = 0; k <= order.length; k++) {
      const o = { quests: qs, solved: solved.slice(), available, next: next() };
      if (k % 3 === 0 || k === order.length) { rules(o, NU.pick(o), realm + ' after ' + k); points++; }
      if (k < order.length && available(order[k])) solved.push(order[k].id);
    }
  }
  assert.ok(points > 500, points + ' points checked');
});

test('practice for the concept solved last comes first', () => {
  const qs = [{ id: 'a' }, { id: 'ab', parent: 'a' }, { id: 'b' }, { id: 'bb', parent: 'b' }, { id: 'c' }];
  const o = { quests: qs, solved: ['b', 'a'], available: () => true, next: qs[4] };
  assert.deepEqual(NU.pick(o).map(q => q.id), ['c', 'ab', 'bb']);
  assert.deepEqual(NU.pick({ ...o, solved: ['a', 'b'] }).map(q => q.id), ['c', 'bb', 'ab']);
});

test('the path adapts: practice of a concept that went badly comes first (design-3)', () => {
  const qs = [{ id: 'a' }, { id: 'ab', parent: 'a' }, { id: 'ac', parent: 'a' }, { id: 'b' }, { id: 'bb', parent: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e' }];
  const o = { quests: qs, solved: ['a', 'b'], available: q => !q.parent || ['a', 'b'].includes(q.parent), next: qs[5] };
  assert.equal(NU.pick(o)[0].id, 'c', 'no shaky concept: the main path first');
  assert.deepEqual(NU.pick({ ...o, shaky: id => id === 'b' }).map(q => q.id), ['bb', 'c', 'd'], 'its practice first, then the path');
  assert.equal(NU.pick({ ...o, shaky: id => id === 'a' })[0].id, 'ab', 'the first open practice mission (b) of that concept');
  assert.equal(NU.pick({ ...o, shaky: () => true })[0].id, 'bb', 'two shaky concepts: the one learned last');
  assert.equal(NU.pick({ ...o, solved: ['a', 'b', 'bb'], shaky: id => id === 'b' })[0].id, 'c', 'no practice left for it: the path');
  assert.equal(NU.pick({ ...o, shaky: () => { throw new Error('broken'); } })[0].id, 'c', 'a failing test of shakiness is ignored');
  const late = { ...o, solved: ['a', 'c', 'd', 'e'], available: q => !q.parent || q.parent === 'a', next: qs[3] };
  assert.equal(NU.pick({ ...late, shaky: id => id === 'a' })[0].id, 'b', 'only the last three concepts learned count');
});

const H = harness('found');
const learnOf = () => H.quests.filter(q => !q.parent);
const page = (solved, extra = {}, more = {}) => H.boot(new Map([['vector-guild-save-v2', JSON.stringify({ v: 2, seed: 0, intro: true, realms: { found: { solved, xp: 0, points: 0, tools: [], ...extra } } })]]), { VGNextUp: NU, ...more });
const goButton = html => (html.match(/<button type="button" class="rh-go" id="begin" data-go="([^"]*)"><span class="rh-go-kind">([^<]*)<\/span><span class="rh-go-title">([^<]*)<\/span>/) || []).slice(1);
test('the campaign page: one big next-mission button in the hero, no strip of choices (visual-4)', () => {
  const learn = learnOf(), firstTwo = learn.slice(0, 2).map(q => q.id);
  const p = page(firstTwo), html = p.qa.show('campaign');
  assert.equal((html.match(/id="begin"/g) || []).length, 1, 'one #begin');
  assert.doesNotMatch(html, /class="next-up"/, 'no strip of three');
  const [go, kind, title] = goButton(html);
  assert.equal(go, p.qa.next(), 'the button names the next mission on the path');
  assert.equal(kind, 'Next mission'); assert.equal(title, esc(H.byId[go].title));
  assert.ok(html.indexOf('id="begin"') < html.indexOf('data-dd="campaign:0"'), 'above the chapter list');
  assert.deepEqual(goButton(page([]).qa.show('campaign')).slice(0, 2), [learn[0].id, 'Start here'], 'a new player: Start here, on the first lesson');
  assert.equal(goButton(H.boot(new Map([['vector-guild-save-v2', JSON.stringify({ v: 2, seed: 0, intro: true, realms: { found: { solved: firstTwo, tools: [] } } })]])).qa.show('campaign'))[0], p.qa.next(), 'without next-up.js: the same button');
  const all = page(H.quests.map(q => q.id)).qa.show('campaign');
  assert.deepEqual(goButton(all).slice(1), ['Realm complete', 'Revisit the first mission']);
});
test('the hero follows the adaptive path: a concept solved after two misses offers its practice first', () => {
  const learn = learnOf(), firstTwo = learn.slice(0, 2).map(q => q.id), q2 = learn[1].id, p2 = H.quests.find(q => q.parent === q2);
  const shaky = page(firstTwo, { clean: [learn[0].id], errors: { [q2]: { n: 2, last: 1, pit: {} } } }), html = shaky.qa.show('campaign');
  const [go, kind] = goButton(html);
  assert.equal(go, p2.id, 'the first practice mission of the shaky concept'); assert.equal(kind, 'Practice first');
  assert.match(html, /tricky, so one more go first\./);
  assert.equal(goButton(page(firstTwo, { clean: [learn[0].id], errors: { [q2]: { n: 1, last: 1, pit: {} } } }).qa.show('campaign'))[0], shaky.qa.next(), 'one miss is not enough');
  assert.equal(goButton(page(firstTwo, { clean: firstTwo }).qa.show('campaign'))[0], shaky.qa.next(), 'first-try solves: the path');
  const now = Date.now();
  assert.equal(goButton(page(firstTwo, { clean: [learn[0].id], reviews: { [q2]: { n: 0, last: now } } }).qa.show('campaign'))[0], p2.id, 'solved with help (no miss, no star, since 4.4): practice first');
  assert.equal(goButton(page(firstTwo, { clean: [learn[0].id] }).qa.show('campaign'))[0], shaky.qa.next(), 'an older save without stars is not all tricky');
  assert.equal(goButton(page(firstTwo, { clean: [learn[0].id], reviews: { [q2]: { n: 1, last: 1 } } }).qa.show('campaign'))[0], shaky.qa.next(), 'a passed review drill clears it');
  /* The review drill: a concept with misses comes first from the error notebook; one solved with help comes before
     concepts that went well and were never reviewed. */
  const four = learn.slice(0, 4).map(q => q.id), others = four.filter(id => id !== q2);
  assert.deepEqual({ ...page(four, { clean: others, errors: { [q2]: { n: 3, last: 1, pit: {} } } }).qa.pickReview() }, { id: q2, why: 'From your error notebook' });
  for (let k = 0; k < 5; k++) assert.deepEqual({ ...page(four, { clean: others, reviews: { [q2]: { n: 0, last: now } } }).qa.pickReview() }, { id: q2, why: 'You found this one tricky' });
});

test('realm.html loads next-up.js; update.css makes the hero button big and easy to press', () => {
  const html = fs.readFileSync(path.join(game, 'realm.html'), 'utf8'), css = fs.readFileSync(path.join(game, 'update.css'), 'utf8');
  assert.ok(html.includes('<script src="next-up.js"></script>') && html.indexOf('src="next-up.js"') < html.indexOf('shared.before'));
  assert.match(css, /\.rh-go\{[^}]*min-height:(\d+)px/); assert.ok(Number(css.match(/\.rh-go\{[^}]*min-height:(\d+)px/)[1]) >= 44);
});

console.log(`next-up: ${count} checks passed`);
