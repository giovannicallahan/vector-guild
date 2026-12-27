/* The mission panel's figures, checked over a whole played mission. No browser. Usage: node qa/genesis-figures.test.js */
'use strict';
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'), X = require(game + '/expedition'), Figures = require(game + '/host/figures.js');
const { walk, context } = require('./look/figures/build.js'), { Machine } = X;
let count = 0; const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };

/* Balanced tags, quoted attributes, escaped text. Returns every element with its attributes and text. */
function parse(svg) {
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>|([^<]+)/g, stack = [], all = [];
  let at = 0, m, roots = 0;
  while ((m = re.exec(svg))) {
    assert.equal(m.index, at, 'unreadable markup near ' + svg.slice(at, at + 60)); at = re.lastIndex;
    if (m[5] !== undefined) { assert.ok(stack.length, 'text outside the root'); assert.ok(!/>|&(?!amp;|lt;|gt;|quot;)/.test(m[5]), 'raw character in ' + m[5]); stack[stack.length - 1].text += m[5]; continue; }
    if (m[1]) { assert.equal(stack.pop().name, m[2], 'wrong closing tag'); continue; }
    const attrs = {}; m[3].replace(/([\w:-]+)="([^"]*)"/g, (_, k, v) => { assert.ok(!(k in attrs), 'attribute twice: ' + k); attrs[k] = v; });
    const node = { name: m[2], attrs, text: '' }; all.push(node); if (!stack.length) roots++; if (!m[4]) stack.push(node);
  }
  assert.equal(at, svg.length); assert.equal(stack.length, 0); assert.equal(roots, 1);
  return all;
}
const plain = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const texts = f => parse(f.svg).filter(n => n.name === 'text').map(n => plain(n.text));
const words = f => texts(f).join(' ');
function wellFormed(f, name) {
  const all = parse(f.svg), root = all[0], box = root.attrs.viewBox.split(' ').map(Number);
  assert.equal(root.name, 'svg'); assert.equal(root.attrs.role, 'img'); assert.equal(box[2], 300); assert.ok(box[3] > 0);
  assert.ok(all.some(n => n.name === 'title' && n.text), 'title');
  assert.ok(f.alt.length > 20); assert.equal(plain(root.attrs['aria-label']), f.alt);
  assert.ok(!/undefined|NaN|Infinity|\[object|null/.test(f.svg + f.alt), name + ': bad value in ' + f.alt);
  for (const n of all) for (const k of ['width', 'height', 'r']) if (n.attrs[k] !== undefined && n.name !== 'svg') assert.ok(Number(n.attrs[k]) >= 0, name + ': negative ' + k);
  /* Estimated text boxes: 14 px at viewBox width 300 is 12.7 px in the narrowest panel (about 272 px). No browser measures them here. */
  const boxes = all.filter(n => n.name === 'text').map(n => {
    assert.ok(Number(n.attrs['font-size']) * 272 / 300 >= 12, name + ': small text');
    const w = plain(n.text).length * 7, x = Number(n.attrs.x), anchor = n.attrs['text-anchor'], x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x, y = Number(n.attrs.y);
    return { t: n.text, x0, x1: x0 + w, y0: y - 11, y1: y + 3 };
  });
  for (const b of boxes) assert.ok(b.x0 >= -2 && b.x1 <= 302 && b.y0 >= 0 && b.y1 <= box[3], name + ': text outside the figure: ' + b.t);
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => assert.ok(!(a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1), name + ': text overlaps: "' + a.t + '" and "' + b.t + '"')));
}
const states = [];
for (const o of [{ site: 'basin', module: 'observatory' }, { site: 'ridge', module: 'greenhouse' }]) walk((name, m, ui) => {
  const ctx = context(m, ui), before = JSON.stringify([m, ui]), f = Figures.forStep(ctx);
  assert.equal(JSON.stringify([m, ui]), before, name + ': the figure changed its input');
  assert.deepEqual(Figures.forStep(ctx), f, name + ': not deterministic');
  states.push({ name: o.site + ' ' + name, m, ui, f, step: ctx.step });
}, o);
const at = name => { const s = states.find(x => x.name === 'basin ' + name); assert.ok(s, 'no state ' + name); return s; };

test('every state of two whole missions gives no figure or a well-formed one, with no overlapping labels', () => {
  for (const s of states) if (s.f) wellFormed(s.f, s.name);
  assert.ok(states.filter(s => s.f).length >= 50);
});
test('a figure appears where there is something earned to draw, and not otherwise', () => {
  for (const name of ['breaker', 'go on', 'records: none read', 'recon', 'bay: not run', 'signal: archive unread', 'dock', 'observer: no readings']) assert.equal(at(name).f, null, name);
  for (const name of ['power: nothing on', 'recall power', 'rescue line: miss', 'rescue plane: contact', 'records: ship', 'explain: crossed', 'fit first: close', 'fit second', 'claim', 'bay: a run', 'signal: reply', 'signal: returned', 'observer: readings', 'technician: readings', 'investigator: readings']) assert.ok(at(name).f, name);
});
test('power numbers equal the power model, and overload is said in words and hatched', () => {
  const s = at('power: over the limit'), p = X.Power.preview(X.Power.KESTREL, s.ui.power);
  assert.equal(p.code, 'overload'); assert.match(words(s.f), new RegExp(p.usedW + ' W of 600 W')); assert.match(words(s.f), /over by 300 W/);
  assert.ok(parse(s.f.svg).filter(n => n.name === 'line' && n.attrs.stroke === Figures.PALETTE.alert).length > 4, 'hatching');
  assert.match(words(at('power: chosen, not set').f), /500 W of 600 W.*100 W spare/);
});
test('the rescue figure says where Vale was only after a try, and never the velocity that would meet her', () => {
  for (const name of ['rescue line: before a try', 'rescue plane: before a try']) {
    const s = at(name), c = s.m.sims.rescue.stage === 'axis' ? X.Rescue.AXIS : X.Rescue.FIXTURE, u = X.Rescue.required(c), later = [c.vale[0] + c.drift[0] * c.t, c.vale[1] + c.drift[1] * c.t];
    const all = words(s.f) + ' ' + s.f.alt;
    assert.ok(!/at 4 s|4 seconds|last try was/.test(all), name); assert.ok(!all.includes('(' + later[0] + ', ' + later[1] + ')'), name); assert.ok(!all.includes(u[0] + ' along, ' + u[1] + ' across'), name);
    /* The metre grid is labelled. */
    assert.equal(texts(s.f).filter(t => /^-?\d+$/.test(t)).length > 3, true);
  }
  for (const s of states.filter(x => /rescue (line|plane): (miss|flew)/.test(x.name))) {
    const c = /line/.test(s.name) ? X.Rescue.AXIS : X.Rescue.FIXTURE, u = X.Rescue.required(c), r = X.Rescue.evaluate(c, s.m.sims.rescue.last), all = words(s.f) + ' ' + s.f.alt;
    assert.ok(words(s.f).includes(r.missText), s.name + ': ' + r.missText); assert.ok(s.f.alt.includes(r.missText));
    assert.ok(!all.includes(u[0] + ' along, ' + u[1] + ' across'), s.name); if (/line/.test(s.name)) assert.ok(!new RegExp('try[^.]*\\b' + u[0] + ' m/s').test(s.f.alt), s.name);
  }
  /* The practice hit is not drawn as a try in the plane unless it was fired there. */
  const carried = at('rescue plane: before a try'); assert.deepEqual(carried.m.sims.rescue.last, [2, 0]); assert.match(words(carried.f), /No try/);
  assert.match(at('rescue plane: miss with the practice speed').f.alt, /Your last try was 2 along, 0 across/);
});
test('light records show only what was read, with the reading’s numbers; the dropout is a gap', () => {
  assert.ok(!/Vale’s recorder|Gap record/.test(words(at('records: ship').f)));
  const f = at('explain: crossed').f; assert.match(words(f), /dips of 4% ± 0\.2%/); assert.match(words(f), /no data/); assert.match(f.alt, /No value is drawn in the gap/);
  assert.ok(words(f).includes('blocks ' + Math.round(X.Transit.blocked(0.1, 0) * 1000) / 10 + '%'));
  assert.ok(!/blocks \d/.test(words(at('explain: not crossed').f)), 'no share before the silhouette has crossed');
});
test('the fit figure differs between silhouettes only in the model line and its label', () => {
  const strip = f => parse(f.svg).slice(1).filter(n => !n.attrs['data-model']).map(n => n.name + JSON.stringify(n.attrs) + n.text);
  const a = at('fit first: too small'), b = at('fit first: too big'), c = at('fit first: close');
  assert.deepEqual(strip(a.f), strip(b.f)); assert.deepEqual(strip(a.f), strip(c.f));
  for (const s of [a, b, c]) {
    assert.ok(words(s.f).includes(Math.round(X.Transit.blocked(s.ui.fit, 0) * 10000) / 100 + '%'));
    assert.ok(words(s.f).includes('measured ' + Machine.dips.first.dip * 100 + '% ± ' + Machine.dips.first.uncertainty * 100 + '%'));
    assert.ok(!/fits|correct|answer|too (small|big)/i.test(words(s.f) + s.f.alt));
  }
  assert.ok(words(at('fit second').f).includes('measured 9% ± 0.2%'));
});
test('signal rows come from the archive; the pattern is the player’s own', () => {
  assert.match(at('signal: reply').f.alt, /New row: slot 1 call, slot 2 call, slot 3 call, slot 4 empty/);
  assert.match(at('signal: contact, marked').f.alt, /not sent yet: slot 1 mark, slot 2 blank, slot 3 mark, slot 4 blank/);
  assert.match(at('signal: returned').f.alt, /came back: slot 1 mark, slot 2 blank, slot 3 mark, slot 4 mark/);
});
test('the bay figure carries the run’s own checks', () => {
  for (const name of ['bay: a run that fails', 'bay: a run']) {
    const s = at(name), r = Machine.act(s.m, { op: 'bay.run' }).result;
    for (const c of r.checks) assert.ok(s.f.alt.includes(c.value + ' ' + c.unit), name + ' ' + c.id + ' ' + c.value);
    assert.equal(/NOT OK/.test(words(s.f)), !r.viable, name);
  }
});
test('case strips show each numeric reading with its value and uncertainty', () => {
  for (const s of states.filter(x => /: readings$/.test(x.name) && x.f)) {
    for (const g of Machine.caseView(s.m).readings) if (typeof g.value === 'number') assert.ok(words(s.f).includes(String(Math.round(g.value * 1000) / 1000)) && (!g.uncertainty || words(s.f).includes('± ' + g.uncertainty)), s.name + ' ' + g.id);
  }
});
test('a palette can be passed in; the default marks keep 3:1 contrast on the panel', () => {
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  for (const k of Object.keys(Figures.PALETTE)) if (k !== 'bg') assert.ok((lum(Figures.PALETTE[k]) + 0.05) / (lum('#0b1418') + 0.05) >= 3, k);
  const s = at('fit second'), f = Figures.forStep(Object.assign(context(s.m, s.ui), { palette: { data: '#123456' } })); assert.ok(f.svg.includes('#123456'));
  assert.equal(Figures.forStep(null), null);
});
test('the module stays within Chrome 80 and uses no DOM, clock or chance', () => {
  const src = fs.readFileSync(game + '/host/figures.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/\?\.|\?\?|flatMap|replaceAll|Math\.random|Date\b|document\.|window\.|=>|\blet\b|\bconst\b|`/.test(src));
  assert.ok(!/Rescue\.(required|solutions)|\.answer\b/.test(src));
});
console.log('PASS: ' + count + ' genesis figure tests.');
