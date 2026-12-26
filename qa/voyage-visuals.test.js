/* The pictures and 3D models beside the voyage questions (game/voyage-visual.js, docs/PICTURES.md, docs/LABS3D.md).
   Run: node qa/voyage-visuals.test.js [--realm geometry]
   For every voyage, lesson and stage, 40 rolls and the lowest and highest numbers each: at most one of pic and model; a pic draws with no NaN, inside the
   frame, with no text on another; a model builds with no skipped point, within the item budget and with room for every
   label on a phone; there is one short sentence; and nothing written on it gives the answer away. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const game = path.resolve(__dirname, '../game');
const at = process.argv.indexOf('--realm'), only = at < 0 ? null : process.argv[at + 1];
const window = {}, ctx = vm.createContext({ window });
for (const f of ['gen-core', ...fs.readdirSync(path.join(game, 'voyages')).filter(f=>f.endsWith('.js')).map(f=>'voyages/'+f.slice(0,-3)), 'voyages', 'pictures', 'scene3d', 'voyage-visual']) vm.runInContext(fs.readFileSync(path.join(game, f + '.js'), 'utf8'), ctx, { filename: f });
const { MCVoyages: routes, MCVoyage: V, VGPics, Scene3D, VoyageVisual } = window;
const ROLLS = 40, BUDGET = 1500, SAY = { pic: 85, model: 60 }, // characters: two lines of caption on a phone
  store = { seed: () => 1 };
/* A canvas as wide as the voyage panel leaves it on a 375 px phone. */
const PHONE = 257, brush = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? s => ({ width: s.length * 7 }) : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
const phoneCanvas = () => ({ style: {}, clientWidth: PHONE, isConnected: true, getContext: brush, setAttribute() {}, hasAttribute: () => true, addEventListener() {}, removeEventListener() {} });
window.innerWidth = 375; window.innerHeight = 812;

/* Every number written in a text: 1,000 · −3 · 0.5 · 3/10 (as 3, 10 and 0.3). A digit inside a name (x2) is not one. */
const value = s => Number(s.replace(/,/g, '').replace('−', '-'));
const NUM = '(?:(?<![\\w.)])[−-])?(?<![\\w.])(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?';
function numbers(s) {
  const out = (String(s).match(new RegExp(NUM, 'g')) || []).map(value);
  for (const m of String(s).matchAll(new RegExp(`(${NUM})\\s*/\\s*(\\d+)`, 'g'))) out.push(value(m[1]) / Number(m[2]));
  return out;
}
const same = (a, b) => Math.abs(a - b) < 1e-9;
/* A label leaks when it is the answer, alone, with a unit or after "=" ("12", "12 m", "x = 12"). An answer of two or
   more characters may not stand anywhere in a text; a single digit in a sentence is usually a count of something else. */
const ALONE = new RegExp(`^(?:.*[=≈:]\\s*)?(${NUM}(?:\\s*/\\s*\\d+)?)\\s*[^\\d\\s=]*(?:\\s?[^\\d\\s=]+)?$`);
function leaks(text, answer, known) {
  if (known.some(k => same(k, answer)) || !numbers(text).some(x => same(x, answer))) return false;
  if (String(answer).replace(/^-/, '').length > 1) return true;
  const m = ALONE.exec(String(text).trim());
  return !!m && numbers(m[1]).some(x => same(x, answer));
}

/* Does a shape leave its panel? (A draw or plot without x: [a, b] gets the sheet 0 to 1, and everything lands outside.)
   Clipped shapes and curved paths are left out. */
function outside(P, width) {
  const far = (x, y, r = 0) => x - r < -2 || x + r > width + 2 || y - r < -2 || y + r > P.h + 2;
  const num = (s, k) => Number((new RegExp(`\\s${k}="([^"]*)"`).exec(s) || [])[1]);
  return P.out.some(s => {
    if (/clip-path|<clipPath|<g|<mask/.test(s)) return false;
    if (s.startsWith('<line')) return far(num(s, 'x1'), num(s, 'y1')) || far(num(s, 'x2'), num(s, 'y2'));
    if (s.startsWith('<circle')) return far(num(s, 'cx'), num(s, 'cy'), num(s, 'r'));
    if (s.startsWith('<rect')) return far(num(s, 'x'), num(s, 'y')) || far(num(s, 'x') + num(s, 'width'), num(s, 'y') + num(s, 'height'));
    const m = /\s(?:points|d)="([^"]*)"/.exec(s);
    if (!m || m[1].includes('Q')) return false;
    const v = (m[1].match(/-?[\d.]+/g) || []).map(Number);
    return v.some((x, i) => i % 2 === 0 && far(x, v[i + 1]));
  });
}
/* The checks of qa/pictures.test.js on one drawing: NaN, frame and overlap. */
function frameProblems(d) {
  const out = [];
  if (/NaN|Infinity|undefined|\[object/.test(d.svg)) out.push('NaN, Infinity or undefined in the drawing');
  for (const { P } of d.info) {
    if (outside(P, d.width)) out.push('a shape runs out of the frame (set x, and y, to cover it)');
    const texts = P.blocks.filter(b => b.s !== undefined);
    for (const b of texts) if (b.x < -1 || b.x + b.w > d.width + 1 || b.y < -2 || b.y + b.h > P.h + 2) out.push(`"${b.s}" runs out of the frame`);
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j]; if (a.cell && b.cell) continue;
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 4 && oy > 4) out.push(`"${a.s}" covers "${b.s}"`);
    }
  }
  return out;
}
/* Everything written in a drawing, less the scale numbers that plot and line put on their axes by themselves. */
const plain = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
function written(spec, d) {
  const texts = Array.from(d.svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g), m => plain(m[1]));
  for (const { P } of d.info) for (const b of P.blocks) if (b.tick) { const i = texts.indexOf(b.s); if (i >= 0) texts.splice(i, 1); }
  for (const s of spec.stack || [spec]) for (const t of s.xticks || []) texts.push(String(t[1]));
  return texts;
}
function check(task, givens = '') {
  const out = [], { pic, model } = task;
  for (const s of pic ? pic.stack || [pic] : []) if ((s.type === 'draw' || s.type === 'plot') && !s.x) out.push(`a ${s.type} needs x: [from, to]`);
  if (pic && model) out.push('both a pic and a model');
  if (!pic && !model) return out;
  const say = (pic || model).say, texts = [];
  if (typeof say !== 'string' || !say.trim()) out.push('no say'); else { texts.push(say); const most = pic ? SAY.pic : SAY.model; if (say.length > most || !/[.?!]$/.test(say)) out.push(`say needs one sentence of at most ${most} characters (${say.length})`); }
  if (pic) {
    const d = VGPics.render(pic);
    if (!d) out.push('the pic does not render'); else { out.push(...frameProblems(d)); texts.push(...written(pic, d)); }
  }
  if (model) {
    if (model.title) texts.push(model.title);
    try {
      const scene = Scene3D.create(phoneCanvas(), { view: model.view, aspect: 0.1, minHeight: VoyageVisual.height() }), label = scene.label;
      scene.label = (p, text, style) => { texts.push(String(text)); return label(p, text, style); }; // lines, arrows and points label through it too
      // A perfectly shaped diagram can still teach the wrong color if a
      // missing palette key silently turns all of its parts off-white.
      const isColor=v=>typeof v==='string'&&(/^#?[a-f0-9]{6}$/i.test(v)||Object.hasOwn(scene.colors,v));
      for(const method of ['box','point','line','arrow','label','surface','polygon']){
        const original=scene[method];
        scene[method]=(...args)=>{
          const style=args[args.length-1];
          if(style&&typeof style==='object')for(const k of ['color','stroke']){
            if(Object.hasOwn(style,k)&&!(k==='stroke'&&style[k]===false)&&!isColor(style[k]))
              throw Error(method+' invalid '+k+' '+style[k]);
          }
          return original(...args);
        };
      }
      model.build(scene); scene.drawOrder();
      const s = scene.stats();
      if (s.skipped) out.push(`the model has ${s.skipped} skipped points`);
      if (!s.items) out.push('the model draws nothing');
      const shown = scene.labelLayout();
      if (shown.length !== s.labels) { const left = texts.slice(-s.labels); shown.forEach(l => left.splice(left.indexOf(l.text), 1)); out.push(`no room at ${PHONE} x ${VoyageVisual.height()} px for the model label ${left.map(t => `"${t}"`).join(', ')}`); }
      scene.destroy();
      if (s.items > BUDGET) out.push(`the model has ${s.items} items, over ${BUDGET}`);
    } catch (e) { out.push('model.build throws: ' + e.message); }
  }
  const known = numbers(task.prompt + ' ' + givens);
  for (const t of texts) {
    if (/NaN|Infinity|undefined|\[object/.test(t)) out.push(`"${t}" is not a real label`);
    if (leaks(t, task.answer, known)) out.push(`"${t}" shows the answer ${task.answer}`);
  }
  return out;
}

/* The checks catch what they should. */
{
  const q = (more, answer = 24) => Object.assign({ prompt: 'A 6 m by 4 m pad.', answer }, more);
  const pad = label => ({ type: 'draw', say: 'A pad seen from above.', x: [-1, 7], y: [-1, 5], items: [{ poly: [[0, 0], [6, 0], [6, 4], [0, 4]] }, { text: [3, 2], label }] });
  const box = (label, say = 'A tank with its sides.') => ({ say, build(s) { s.box([0, 0, 0], [6, 4, 2], { color: s.colors.cyan }); s.point([0, 0, 0], { label }); } });
  const hit = (task, re) => assert.match(check(task).join('; '), re);
  assert.deepEqual(check(q({})), []);
  assert.deepEqual(check(q({ pic: pad('?') })), []); assert.deepEqual(check(q({ model: box('?') })), []);
  assert.deepEqual(check(q({ pic: pad('6 m') }, 6)), [], 'a number of the question is no leak');
  for (const s of ['24', '24 m²', 'area = 24 m²']) { hit(q({ pic: pad(s) }), /shows the answer/); hit(q({ model: box(s) }), /shows the answer/); }
  hit(q({ pic: pad('−3/10') }, -0.3), /shows the answer/); hit(q({ pic: pad('1,200 L') }, 1200), /shows the answer/); hit(q({ pic: pad('3 packs') }, 3), /shows the answer/);
  assert.deepEqual(check(q({ pic: pad('x2') }, 2)), []);
  hit(q({ pic: { type: 'net', say: 'Two stops.', nodes: { A: [0, 0, '24'], B: [1, 0] }, edges: [['A', 'B']] } }), /shows the answer/);
  hit(q({ pic: { type: 'plot', say: 'A line.', x: [0, 30], xticks: [[24, '24']], items: [{ fn: x => x }] } }), /shows the answer/);
  assert.deepEqual(check(q({ pic: { type: 'plot', say: 'A line.', x: [0, 60], items: [{ fn: x => x }] } }, 20)), [], 'an automatic axis number is no leak');
  hit(q({ pic: pad('?'), model: box('?') }), /both/); hit(q({ pic: { type: 'nope', say: 'No.' } }), /does not render/); hit(q({ pic: { type: 'draw', items: [] } }), /no say/);
  hit(q({ pic: { ...pad('?'), x: [0, 1] } }), /shape runs out/); hit(q({ pic: { ...pad('?'), x: undefined } }), /needs x/);
  hit(q({ pic: pad('a label far too long to fit inside the frame of a small picture') }), /out of the frame/);
  hit(q({ model: box('?', 'x'.repeat(60) + '.') }), /at most 60/); hit(q({ pic: { ...pad('?'), say: 'x'.repeat(85) + '.' } }), /at most 85/); hit(q({ model: { say: 'Bad.', build(s) { s.point([NaN, 0, 0]); } } }), /skipped/);
}

/* VoyageVisual.mount on a small stand-in for the page. */
{
  const node = tag => ({
    tag, children: [], attrs: {}, style: {}, on: {}, clientWidth: 0, isConnected: false,
    append(...n) { this.children.push(...n); }, setAttribute(k, v) { this.attrs[k] = v; }, hasAttribute(k) { return k in this.attrs; },
    addEventListener(k, f) { (this.on[k] ||= new Set()).add(f); }, removeEventListener(k, f) { this.on[k].delete(f); },
    getContext() { return node.blank ? null : this.brush ||= Object.assign(brush(), { fillRect: () => { this.painted = [this.width, this.height]; } }); },
    walk() { return [this, ...this.children.flatMap(c => c.walk())]; }, find(t) { return this.walk().filter(n => n.tag === t); },
  });
  const queue = new Map(); let id = 0;
  Object.assign(window, { document: { createElement: node }, innerHeight: 812, requestAnimationFrame(f) { queue.set(++id, f); return id; }, cancelAnimationFrame(i) { queue.delete(i); }, addEventListener() {}, removeEventListener() {} });
  const flush = () => { for (const [k, f] of [...queue]) { queue.delete(k); f(0); } };
  const pic = { type: 'draw', say: 'A round pad.', x: [-3, 3], items: [{ circle: [0, 0, 2], label: '?' }] };
  const model = { title: 'Tank', say: 'A tank with its sides.', build(s) { s.box([0, 0, 0], [3, 2, 1]); } };
  const a = VoyageVisual.mount({ pic });
  assert.equal(a.node.tag, 'figure'); assert.match(a.node.children[0].innerHTML, /^<svg/); assert.equal(a.node.children[0].attrs['aria-hidden'], 'true');
  assert.equal(a.node.find('figcaption')[0].textContent, pic.say); a.dispose(); a.dispose();
  const b = VoyageVisual.mount({ model }), canvas = b.node.find('canvas')[0], buttons = b.node.find('button');
  assert.equal(canvas.attrs.tabindex, '0'); assert.equal(canvas.style.touchAction, 'pan-y'); assert.match(canvas.attrs['aria-label'], /^Tank\. /);
  assert.equal(canvas.attrs['aria-describedby'], b.node.find('figcaption')[0].id); assert.equal(canvas.style.height, '136px');
  assert.deepEqual(buttons.map(x => x.attrs['aria-label']), ['Turn left', 'Turn right', 'Reset view']); assert.ok(buttons.every(x => x.type === 'button'));
  /* The page takes the node after mount and before the next frame: nothing may be painted at any other size. */
  assert.equal(canvas.painted, undefined); canvas.clientWidth = PHONE; canvas.isConnected = true;
  flush(); assert.equal(canvas.painted, undefined, 'the first frame sets the size'); assert.deepEqual([canvas.width, canvas.height], [PHONE, 136]);
  flush(); assert.deepEqual(canvas.painted, [PHONE, 136]); assert.equal(queue.size, 0);
  buttons[0].on.click.forEach(f => f()); assert.equal(queue.size, 1, 'a turn asks for one paint');
  b.dispose(); b.dispose(); assert.equal(queue.size, 0, 'dispose cancels the paint');
  assert.ok([canvas, ...buttons].every(n => Object.values(n.on).every(s => s.size === 0)), 'dispose removes the listeners');
  const early = VoyageVisual.mount({ model }); early.dispose(); assert.equal(queue.size, 0);
  for (const bad of [null, {}, { pic: {} }, { pic: { type: 'nope', say: 'No.' } }, { pic: { type: 'draw', items: [] } }, { pic: { type: 'draw', say: 'Bad.', items: [{ circle: [NaN, 0, 1] }] } },
    { pic: { ...pic, items: [{ text: [0, 0], label: 'NaN' }] } }, { pic: { ...pic, items: [{ text: [0, 0], label: 'undefined' }] } }, { pic: { ...pic, items: [{ text: [0, 0], label: String({}) }] } }, { pic: { ...pic, items: [] } },
    { model: {} }, { model: { say: 'No build.' } }, { model: { say: 'Throws.', build() { throw Error('x'); } } }, { model: { say: 'Bad.', build(s) { s.point([NaN, 0, 0]); } } }]) assert.equal(VoyageVisual.mount(bad), null);
  node.blank = true; assert.equal(VoyageVisual.mount({ model }), null, 'no 2D canvas: no model');
  assert.equal(queue.size, 0, 'a refused model leaves nothing running');
}

/* The corners of the number ranges: all lowest, all highest, and the two alternations. */
const ENDS = { 'all lowest': () => false, 'all highest': () => true, 'low then high': k => k % 2 === 0, 'high then low': k => k % 2 === 1 };
const problems = new Map(); let draws = 0;
for (const id of Object.keys(routes)) {
  if (only && id !== only) continue;
  const total = { pic: 0, model: 0, none: 0 };
  for (let n = 0; n < routes[id].lessons.length * 3; n++) {
    const kinds = new Set();
    const rolls = Array.from({ length: ROLLS }, (_, roll) => [roll, () => V.draw(id, n, roll, store)]);
    for (const [name, pick] of Object.entries(ENDS)) rolls.push([name, () => { let k = 0; return routes[id].lessons[Math.floor(n / 3)].draw((lo, hi) => { if (++k > 1000) throw Error('draw never ends on ' + name); return pick(k) ? hi : lo; }, n % 3); }]);
    for (const [roll, draw] of rolls) {
      const where = `${id} lesson ${Math.floor(n / 3) + 1} ${V.stages[n % 3]}`, task = draw(); draws++;
      kinds.add(task.pic ? 'pic' : task.model ? 'model' : 'none');
      for (const p of check(task, V.givens(id, n))) { const k = where + ': ' + p.replace(/−?[\d.,]+/g, '#'); if (!problems.has(k)) problems.set(k, `${where}, roll ${roll}: ${p}`); }
    }
    total[kinds.has('none') ? 'none' : kinds.has('model') ? 'model' : 'pic']++; // "none" when any roll has nothing to show
  }
  console.log(`${id}: ${total.pic} with pic, ${total.model} with model, ${total.none} with none`);
}
for (const p of problems.values()) console.error('FAIL ' + p);
if (problems.size) { console.error(`${problems.size} problems`); process.exit(1); }
assert.ok(draws, 'no such voyage');
console.log(`PASS voyage visuals: ${draws} draws, ${ROLLS} rolls and ${Object.keys(ENDS).length} corners a question`);
