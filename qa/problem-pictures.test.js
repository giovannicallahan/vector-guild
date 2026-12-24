/* Problem pictures: the picture on a question card, drawn from the question's own numbers (VGPics.registerProblem;
   docs/PICTURES.md, "Problem pictures").
   Run: node qa/problem-pictures.test.js [--realm calc1]
        node qa/problem-pictures.test.js --realm calc1 --sheet out.svg --from 0 --roll 0   (8 missions; roll 0 = the authored numbers)
   For every mission with a registered problem picture, with its canonical params and 40 drawn ones:
   it draws without an error; no NaN, Infinity or "undefined" (as a word only when the question has it); every text is inside the frame; texts do not cover each
   other; a plain sentence of at most 110 characters; no answer of the question is written in it (unless the prompt
   itself has that number); it does not change the params; and the pictures follow the params.
   One coverage line per realm. Missing pictures are listed there and do not fail the test. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const game = path.resolve(__dirname, '../game'), read = f => fs.readFileSync(path.join(game, f), 'utf8');
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const SEED = 20261223, ROLLS = 40, only = arg('--realm'), packs = {};
vm.runInNewContext(read('realms/packs.js'), { window: packs });
if (only && !Object.keys(packs.VG_PACKS).includes(only)) { console.error(`unknown realm "${only}"`); process.exit(1); }
if (arg('--sheet') && !only) { console.error('--sheet needs --realm <id>'); process.exit(1); }

function load(id) {
  const w = { VG_SEED: 0 }; w.window = w;
  const run = f => vm.runInNewContext(read(f), { window: w, Math, console });
  for (const f of packs.VG_PACKS[id].scripts) { if (f === 'handson.js') continue; try { run(f); } catch (e) { /* a page-only module */ } }
  run('pictures.js'); run('pictures/' + id + '.js');
  return w;
}

/* ---------- the answer leak ---------- */
const plain = s => String(s).replace(/[\u202f\u00a0\u2009]/g, ' ').replace(/(\d)[ ,](?=\d{3}(?!\d))/g, '$1').replace(/-/g, '−');
/* The number `s` as a whole token of `text`: 12 is not in 312, 12.5 or −12 (but it is in "20−12"). */
function hasNumber(text, s) {
  for (let i = text.indexOf(s); i >= 0; i = text.indexOf(s, i + 1)) {
    const before = text.slice(0, i), after = text.slice(i + s.length);
    if (/^(\d|\.\d)/.test(after) || /\d\.?$/.test(before) && !s.startsWith('−')) continue;
    if (!s.startsWith('−') && /(^|[^\w)²³])−$/.test(before)) continue;
    return true;
  }
  return false;
}
/* How the game may write an answer: Gen.n, VGPics.num, and long decimals rounded to 2 or 3 places. */
function forms(w, a) {
  const out = [w.Gen.n(a), w.VGPics.num(a)];
  for (const k of [2, 3]) { const r = Number(a.toFixed(k)); if (!Number.isInteger(r) && Math.abs(r) >= .1) out.push(w.Gen.n(r)); }
  return [...new Set(out.map(plain))];
}
const UNIT = /^\s*(%|°|[A-Za-zµΩ°%][A-Za-zµΩ°%²³⁻¹/·]{0,6}(\s?(per|\/)\s?[a-z]+)?)?$/;
/* The text is nothing but this number, perhaps after "=" or before a unit; or it ends in "= number". */
function isNumber(text, s) {
  const eq = text.lastIndexOf('='), tail = (eq < 0 ? text : text.slice(eq + 1)).replace(/^\s*[≈=]?\s*/, '');
  return tail.startsWith(s) && UNIT.test(tail.slice(s.length));
}
function leak(w, mission, texts, say) {
  const prompt = plain(mission.prompt);
  for (const a of mission.answer) for (const s of forms(w, a)) {
    if (hasNumber(prompt, s)) continue;
    for (const raw of [...texts, say]) { const text = plain(raw).trim(); if (isNumber(text, s) || (s.length > 1 && hasNumber(text, s))) return `"${raw}" shows the answer ${s}`; }
  }
  return null;
}
/* The test's own checks. */
assert.ok(hasNumber('t = 12 s', '12') && hasNumber('20−12', '12') && hasNumber('at 12.', '12') && !hasNumber('312', '12') && !hasNumber('12.5', '12') && !hasNumber('0.12', '12') && !hasNumber('is −12', '12') && hasNumber('is −12', '−12'));
assert.ok(isNumber('= 5', '5') && isNumber('5 m/s', '5') && isNumber('x = 5', '5') && isNumber('5', '5') && !isNumber('5t² + 3t', '5') && !isNumber('t = 15', '5') && !isNumber('5 × 3', '5'));

const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
/* Every text in the drawing, read from the SVG itself (names inside net nodes are in no block list). */
const textsOf = d => [...d.svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m => unescape(m[1]));
const bare = d => d.svg.replace(/vg[pv]\d+/g, '').replace(/ aria-label="[^"]*"/, '');

/* The engine's own checks: "undefined" as a word is fine, in place of a number it is not; named ticks stay in the frame
   and need no automatic ones. */
{
  const w = {}; w.window = w; vm.runInNewContext(read('pictures.js'), { window: w }); const P = w.VGPics, plot = o => ({ type: 'plot', x: [0, 10], y: [0, 10], yticks: [], items: [], say: 'A line.', ...o });
  const draws = spec => { P.registerProblem('test', { q01: () => spec }); return P.problem('test', 'q01', {}, {}); };
  for (const say of ['The slope is undefined at x = 2.', 'A vertical line (undefined slope).']) assert.ok(draws(plot({ say, items: [{ pt: [2, 3], label: 'slope undefined' }] })), say);
  for (const label of ['v = undefined', 'undefined m/s', '3 + undefined', 'undefinedt', '(undefined, 2)', '(2, undefined)', 'x < undefined', 'NaN', '−Infinity']) assert.equal(draws(plot({ items: [{ pt: [2, 3], label }] })), null, label);
  assert.equal(draws({ type: 'draw', x: [0, 1], y: [0, 1], items: [{ circle: [undefined, 1, 1] }], say: 'A circle.' }), null);
  const inside = d => d.info.every(({ P: p }) => p.blocks.every(b => b.s === undefined || b.x >= 0 && b.x + b.w <= d.width));
  assert.ok(inside(P.render({ type: 'line', from: 0, to: 10, ticks: [[0, 'start = 0'], [10, 'target = 10']], say: 'A line.' })) && inside(P.render(plot({ xticks: [[0, 'initial = 0'], [10, 'final = 10']] }))));
  assert.ok(P.render({ type: 'line', from: 0, to: 150000, step: 1, ticks: [0, [150000, 'end']], say: 'A long line.' }));
}

const problems = []; let pictures = 0, drawings = 0;
for (const id of Object.keys(packs.VG_PACKS)) {
  if (only && id !== only) continue;
  const w = load(id), P = w.VGPics, learn = w.QUESTS.filter(q => !q.parent), byId = new Map(w.QUESTS.map(q => [q.id, q]));
  for (const qid of P.problemIds(id)) {
    const at = id + ' ' + qid, said = new Set(), note = (k, what) => { if (!said.has(k)) { said.add(k); problems.push(at + ': ' + what); } };
    const base = byId.get(qid), g = w.MISSION_GEN[qid];
    if (!base) { note('id', 'no such mission'); continue; } if (!g) { note('gen', 'the mission has no generator'); continue; }
    const prompts = new Set(), seen = new Set(); pictures++;
    for (let roll = 0; roll <= ROLLS; roll++) {
      const where = roll ? `roll ${roll}` : 'canonical', mission = w.Gen.instance(base, roll ? SEED : 0, roll), params = mission.params;
      if (!params) { note('instance', `${where}: the generator fails`); continue; }
      const before = JSON.stringify(params), show = `${where} ${before}`;
      let d; try { d = P.makeProblem(id, qid, params, mission); } catch (e) { note('throw', `${show} throws: ${e.message}`); continue; }
      if (JSON.stringify(params) !== before) note('params', `${where}: the picture changes the params`);
      if (!d) { note('null', `${show}: no picture (null)`); continue; }
      drawings++; if (roll) { prompts.add(mission.prompt); seen.add(bare(d)); }
      if (/undefined/.test(d.svg) && !/undefined/.test(mission.prompt)) note('nan', `${show}: the word "undefined" in the drawing, but not in the question`);
      if (d.say.length > 110 || !/[.?!]$/.test(d.say)) note('say', `${show}: say needs a sentence of at most 110 characters (${d.say.length})`);
      const shown = leak(w, mission, textsOf(d), d.say); if (shown) note('leak', `${show}: ${shown}`);
      for (const { P: panel } of d.info) {
        const texts = panel.blocks.filter(b => b.s !== undefined);
        for (const b of texts) if (b.x < -1 || b.x + b.w > d.width + 1 || b.y < -2 || b.y + b.h > panel.h + 2) note('out', `${show}: "${b.s}" runs out of the frame`);
        for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i], b = texts[j]; if (a.cell && b.cell) continue; const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (ox > 4 && oy > 4) note('overlap', `${show}: "${a.s}" covers "${b.s}"`); }
      }
    }
    if (prompts.size > 1 && seen.size === 1) note('still', `${prompts.size} different questions, one and the same picture`);
  }
  const flat = learn.filter(q => P.has(id, q.id)), without = flat.filter(q => !P.hasProblem(id, q.id)).map(q => q.id);
  console.log(`${id}: ${flat.length} learn missions with a flat concept picture, ${learn.filter(q => P.hasProblem(id, q.id)).length} with a problem picture, ${without.length} without${without.length ? ': ' + without.join(' ') : ''}`);
  if (arg('--sheet')) sheet(id, w, learn.filter(q => P.has(id, q.id) || P.hasProblem(id, q.id)));
}

/* A contact sheet: the question, its answers and its picture, to check one against the other. */
function sheet(id, w, all) {
  const from = Number(arg('--from') || 0), roll = Number(arg('--roll') || 0), cols = 4, CW = 370, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const wrap = (s, n) => { const out = ['']; for (const x of s.split(' ')) { if ((out[out.length - 1] + ' ' + x).length > n && out[out.length - 1]) out.push(x); else out[out.length - 1] = (out[out.length - 1] + ' ' + x).trim(); } return out; };
  const cards = all.slice(from, from + 8).map(q => {
    const mission = w.Gen.instance(q, roll ? SEED : 0, roll), d = w.VGPics.problem(id, q.id, mission.params, mission), H = d ? Number(d.svg.match(/viewBox="0 0 340 ([\d.]+)"/)[1]) : 0;
    const lines = [[`${q.id}  roll ${roll}`, '#fff', 14], ...wrap(mission.prompt.slice(0, 160), 52).map(s => [s, '#c4d3cd', 12]), ...wrap('answers: ' + mission.answer.map((a, i) => `${mission.labels?.[i] || i + 1} = ${w.Gen.n(a)}`).join('; '), 52).map(s => [s, '#c9ee74', 12])], tail = d ? wrap(d.say, 52) : ['no problem picture'];
    return { lines, d, H, tail, h: lines.length * 17 + H + tail.length * 17 + 24 };
  });
  let body = '', y = 0;
  for (let i = 0; i < cards.length; i += cols) {
    const row = cards.slice(i, i + cols);
    row.forEach((c, j) => { const x = j * CW + 12; let z = y + 20; const put = (s, color, size) => { body += `<text x="${x}" y="${z}" fill="${color}" font-size="${size}">${esc(s)}</text>`; z += 17; }; c.lines.forEach(l => put(...l)); if (c.d) { body += c.d.svg.replace('<svg ', `<svg x="${x}" y="${z - 8}" width="340" height="${c.H}" `); z += c.H + 10; } c.tail.forEach(s => put(s, c.d ? '#e6eede' : '#ff9a8a', 12)); });
    y += Math.max(...row.map(c => c.h)) + 16;
  }
  fs.writeFileSync(arg('--sheet'), `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * CW}" height="${Math.max(y, 40)}" font-family="Helvetica"><rect width="100%" height="100%" fill="#0b171b"/>${body}</svg>`);
  console.log(`sheet: ${arg('--sheet')} (${cards.length} of ${all.length} missions, from ${from}, roll ${roll})`);
}
for (const p of problems) console.error('FAIL ' + p);
if (problems.length) { console.error(`${problems.length} problems`); process.exit(1); }
console.log(`problem pictures: ${pictures} missions, ${drawings} drawings, all checks passed`);
