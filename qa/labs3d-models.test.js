/* The 3D bench in use: the picture, the readout and the "What to notice" line agree at awkward settings (where a
   reviewer found them disagreeing), and a mounted bench can be shut down. Run: node qa/labs3d-models.test.js
     - mech: carts never pass through each other and stay on the rail; a landed ball has no velocity; a block that
       reaches the bottom of the ramp says so; a sum with no floor part has no floor direction
     - em: at a point charge the potential is shown as undefined and the sheet is capped
     - waves: the ripple readout uses the sheet's own amplitudes; an off-screen bright band is not drawn at the edge;
       a head-on ray is not said to meet two equal materials
     - calc3: a sheet that only touches a summit or a pit marks the point; level ground has no uphill direction
     - calc2: slices, washers, shells and planks close in on the exact value; a dry layer has no work; "level" is
       said only when the support is at the centre of mass
     - topo: Euler characteristic is not said to tell every surface apart; cutting the end of a bar keeps two pieces
     - la: "lies in the sheet", "only stretched" and "sent to zero" are said only when the readout shows exactly 0
     - Scene3D.destroy cancels queued paints, animations and a pending whenVisible; a mounted bench's disposer stops
       its sweep, and a bench without a 2D canvas hides the canvas and the view buttons */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const game = path.resolve(__dirname, '../game'), read = f => fs.readFileSync(path.join(game, f), 'utf8');
let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }

function bench(realm, extra) {
  const w = Object.assign({}, extra || {});
  for (const f of ['scene3d.js', 'labs3d.js', 'labs3d/' + realm + '.js']) vm.runInNewContext(read(f), { window: w, Math });
  const L = w.Labs3D, model = id => L.models(realm).find(m => m.id === id);
  return { w, L, S: w.Scene3D, model };
}
/* Build a model into a scene that also records each call (kind, points, style). */
function record(S, model, params) {
  const sc = S.create(null, { view: model.view }), calls = [];
  for (const k of ['line', 'arrow', 'point', 'box', 'label']) { const f = sc[k]; sc[k] = (a, b, c) => { calls.push({ kind: k, a, b, style: k === 'point' || k === 'label' ? b : c }); return f(a, b, c); }; }
  model.build(sc, Object.freeze(Object.assign(L0.defaults(model), params)));
  return calls;
}
const L0 = bench('mech').L;
const rows = (L, m, p) => Object.fromEntries(L.readRows(m, Object.assign(L.defaults(m), p)).map(r => [r[0], r[1]]));
const notice = (L, m, p) => L.noticeOf(m, Object.assign(L.defaults(m), p));
const steps = c => { const out = []; for (let i = 0; c.min + i * c.step <= c.max + 1e-9; i++) out.push(Number((c.min + i * c.step).toFixed(10))); return out; };

test('mech: carts never pass through each other and stay on the rail', () => {
  const { L, S, model } = bench('mech'), m = model('collision'), ctl = id => m.controls.find(c => c.id === id);
  for (const kind of ['bounce', 'stick']) for (const u1 of steps(ctl('u1'))) for (const u2 of [-4, -1.5, 0, 2.5, 6]) for (const m1 of [1, 10]) for (const t of [-1.5, -0.4, 0, 0.7, 1.5]) {
    const p = { kind, u1, u2, m1, m2: 11 - m1, t }, gap = rows(L, m, p)['Gap between the carts now'];
    assert.ok(gap >= -1e-9, `the carts do not overlap at ${JSON.stringify(p)} (gap ${gap})`);
    if (u1 <= u2) assert.ok(gap > 0.5, 'carts that never meet keep apart');
    for (const b of record(S, m, p).filter(c => c.kind === 'box')) assert.ok(b.a[0] >= -6 - 1e-9 && b.b[0] <= 6 + 1e-9, `a cart stays on the rail at ${JSON.stringify(p)}`);
  }
  assert.match(notice(L, m, { u1: -4, u2: 6, t: -1.5 }), /never meet/);
  assert.doesNotMatch(notice(L, m, { u1: -4, u2: 6, t: -1.5 }), /before and after the bump/);
});

test('mech: a landed ball has no velocity; a block at the bottom of the ramp says so; a straight-up sum has no floor direction', () => {
  const { L, S, model } = bench('mech'), pj = model('projectile'), p = { v: 5, theta: 5, t: 6.5 }, r = rows(L, pj, p);
  assert.equal(r['Sideways speed now (0 once landed)'], 0); assert.equal(r['Upward speed now (negative: falling; 0 once landed)'], 0);
  assert.equal(record(S, pj, p).filter(c => c.kind === 'arrow').length, 0, 'no velocity arrows once landed');
  assert.match(notice(L, pj, p), /landed after 0\.08\d+ s/);
  assert.ok(record(S, pj, {}).filter(c => c.kind === 'arrow').length === 3 && !/landed/.test(notice(L, pj, {})), 'in flight: three arrows');
  const rp = model('ramp'), q = { th: 60, mu: 0, t: 3 };
  assert.match(notice(L, rp, q), /stopped at the bottom/); assert.ok(rows(L, rp, q)['Distance slid so far'] > 3);
  assert.doesNotMatch(notice(L, rp, { th: 60, mu: 0, t: 0.3 }), /bottom/);
  const va = model('vector-add'), up = { a: 3, alpha: 0, b: 3, beta: 180 };
  assert.equal(rows(L, va, up)['Direction of the sum on the floor'], null); assert.match(notice(L, va, up), /no direction on the floor/);
});

test('em: at a point charge the potential is undefined and the sheet is capped', () => {
  const { L, S, model } = bench('em'), m = model('potential-surface'), p = { px: -0.8, py: 0 };
  const out = L.readRows(m, Object.assign(L.defaults(m), p));
  assert.equal(out[0][1], null); assert.equal(out[2][1], null); assert.ok(Number.isFinite(out[1][1]), 'the other charge still has its value');
  assert.match(out[0][3], /undefined/); assert.match(notice(L, m, p), /no value/);
  const marker = record(S, m, p).find(c => c.kind === 'point' && /marker/.test(c.style.label));
  assert.ok(Math.abs(marker.a[2] - 1.4) < 1e-9, 'the marker sits on the capped peak, not on the floor');
  assert.ok(Number.isFinite(rows(L, m, { px: -0.7, py: 0 })['Total potential at the marker']));
  const f = model('field-two-charges'); assert.equal(rows(L, f, { q1: 0, q2: 0 })['Field direction at the probe (from the x axis)'], null);
});

test('waves: ripple readout uses the sheet\'s amplitudes; off-screen bands are not drawn at the edge; head-on rays', () => {
  const { L, S, model } = bench('waves'), m = model('two-source-ripples'), p = { d: 3, px: 1.1, lam: 1.45 };
  const a = r => 1 / Math.sqrt(r + 0.25), r1 = Math.hypot(2.6, 4.2), r2 = Math.hypot(0.4, 4.2), ph = 2 * Math.PI * Math.abs(r1 - r2) / 1.45;
  const amp = Math.sqrt(a(r1) ** 2 + a(r2) ** 2 + 2 * a(r1) * a(r2) * Math.cos(ph)) / ((a(r1) + a(r2)) / 2);
  const got = L.readRows(m, Object.assign(L.defaults(m), p)).find(r => /combined wave/.test(r[0]))[1];
  assert.ok(Math.abs(got - amp) < 1e-9 && got > 0.05, `the readout (${got}) is the sheet's leftover wave (${amp})`);
  assert.match(notice(L, m, p), /do not cancel completely/);
  const ds = model('double-slit'), far = { lam: 700, d: 20, D: 4 };
  assert.equal(record(S, ds, far).filter(c => c.kind === 'line' && c.style && c.style.color === S.COLORS.pink).length, 0, 'no lines to an off-screen band');
  assert.match(notice(L, ds, far), /beyond the edge/);
  assert.equal(record(S, ds, {}).filter(c => c.kind === 'line' && c.style && c.style.color === S.COLORS.pink).length, 2);
  const rb = model('ray-boundary');
  assert.match(notice(L, rb, { th: 0 }), /head-on/); assert.equal(rows(L, rb, { th: 80, n1: 1.5, n2: 1 })['Angle of the bent ray'], null);
});

test('calc3: a sheet that only touches a summit or pit marks it; level ground has no uphill direction', () => {
  const { L, S, model } = bench('calc3'), m = model('level-slice');
  for (const p of [{ shape: 'hill', h: 2.4 }, { shape: 'trough', h: -0.4 }]) {
    assert.match(notice(L, m, p), /only just touches/, JSON.stringify(p));
    assert.ok(record(S, m, p).some(c => c.kind === 'point' && Math.abs(c.a[0]) < 1e-9 && Math.abs(c.a[1]) < 1e-9 && Math.abs(c.a[2] - p.h) < 1e-9), 'the touching point is drawn');
  }
  assert.match(notice(L, m, { shape: 'trough', h: -0.8 }), /does not touch/);
  assert.match(notice(L, m, { shape: 'hill', h: 2.3 }), /Every point on the lime curve/);
  const tp = model('tangent-plane');
  assert.equal(rows(L, tp, { x: 0, y: 0 })['Uphill direction, measured from the x axis'], null); assert.match(notice(L, tp, { x: 0, y: 0 }), /level/);
  const lp = model('line-plane');
  for (const t of steps(lp.controls[0])) { const d = rows(L, lp, { t })['Distance from the dot to the plane']; assert.equal(/The dot is on the plane/.test(notice(L, lp, { t })), Math.abs(d) < 1e-9, `t = ${t}`); }
});

test('calc2: slices close in on the exact value; a dry layer has no work; the bar is level only at its centre of mass', () => {
  const { L, S, model } = bench('calc2'), near = (a, b, tol, why) => assert.ok(Math.abs(a - b) <= tol, `${why}: ${a} and ${b}`);
  const totals = [['stacked-slices', 'plan', 'All slices together', 'Exact volume'], ['discs-washers', 'curve', 'All slices together, whole solid', 'Exact volume, whole solid'],
    ['nested-shells', 'curve', 'All shells together, whole solid', 'Exact volume, whole solid'], ['bent-ramp', 'shape', 'Planks laid end to end', 'True length of the curve']];
  for (const [id, sel, sum, exact] of totals) {
    const m = model(id), n = m.controls.find(c => c.id === 'n');
    for (const o of m.controls.find(c => c.id === sel).options) { const r = rows(L, m, { [sel]: o.value, n: n.max }); near(r[sum], r[exact], 0.02 * r[exact], `${id} ${o.value}`); }
  }
  /* Closed forms, worked by hand. */
  near(rows(L, model('stacked-slices'), {})['Exact volume'], 5.25, 1e-9, 'wedge of squares');
  near(rows(L, model('discs-washers'), { hole: 0 })['Exact volume, whole solid'], 5.6 * Math.PI, 1e-9, 'bell');
  near(rows(L, model('nested-shells'), { c: 0 })['Exact volume, whole solid'], 2 * Math.PI * (3.2 - 4 / 3), 1e-9, 'slope about its own edge');
  near(rows(L, model('spin-a-plate'), { plate: 'swap' })['Area of the flat plate'], 1.125, 1e-9, 'bow tie: two triangles');
  near(rows(L, model('pump-tank'), { tank: 'drum', d: 2, s: 0 })['Work to empty the whole tank'], 9.8 * Math.PI * 1.21 * 2, 1e-9, 'drum');
  const sp = model('spin-a-plate'); near(rows(L, sp, { turn: 180 })['Volume swept so far'] * 2, rows(L, sp, { turn: 360 })['Volume swept so far'], 1e-9, 'half a turn, half the volume');
  const pt = model('pump-tank'), ctl = (m, id) => m.controls.find(c => c.id === id);
  for (const d of steps(ctl(pt, 'd'))) for (const y of steps(ctl(pt, 'y'))) {
    const p = { d, y }, dry = rows(L, pt, p)['Work to lift this layer'] === null, at = JSON.stringify(p);
    assert.equal(dry, y + 0.1 > d + 1e-9, at); assert.equal(/no water at this height/.test(notice(L, pt, p)), dry, at);
    assert.equal(record(S, pt, p).some(c => c.kind === 'arrow'), !dry, at + ': an arrow only for a layer that is lifted');
  }
  const bb = model('balance-bar'); let level = 0;
  for (const s of steps(ctl(bb, 's'))) for (const a of steps(ctl(bb, 'a'))) for (const b of steps(ctl(bb, 'b'))) {
    const p = { s, a, b }, zero = rows(L, bb, p)['Support is off by (negative: too far right)'] === 0; if (zero) level++;
    assert.equal(/lies level/.test(notice(L, bb, p)), zero, JSON.stringify(p));
    assert.equal(record(S, bb, p).some(c => c.kind === 'point'), zero, JSON.stringify(p));
  }
  assert.ok(level > 5, 'the slider can reach the balance point');
});

test('topo: Euler characteristic and cut pieces are described as they are', () => {
  const { L, model } = bench('topo'), mc = model('mesh-count');
  assert.match(notice(L, mc, { shape: 'tube' }), /does not prove/); assert.doesNotMatch(notice(L, mc, {}), /tells different surfaces apart/);
  const cp = model('cut-pieces'), bars = { fig: 'bars', pos: 0 }, r = rows(L, cp, bars);
  assert.equal(r['Pieces before the cut'], 2); assert.equal(r['Pieces after the cut'], 2);
  assert.match(notice(L, cp, bars), /two pieces/); assert.doesNotMatch(notice(L, cp, bars), /in one piece/);
  assert.match(notice(L, cp, { fig: 'tee', pos: 0 }), /still in one piece/);
  assert.match(notice(L, cp, { fig: 'bars', pos: 0.2 }), /3 pieces are left/);
});

test('la: the notice says exactly 0 only when the readout shows 0', () => {
  const { L, model } = bench('la'), grid = (a, b, s) => { const o = []; for (let i = Math.round(a / s); i <= Math.round(b / s); i++) o.push(Number((i * s).toFixed(10))); return o; };
  const sp = model('span-plane');
  for (const wx of grid(-2, 2, 0.2)) for (const wy of grid(-2, 2, 0.1)) for (const wz of grid(-2, 2, 0.1)) {
    const p = { wx, wy, wz }; assert.equal(/lies in the sheet/.test(notice(L, sp, p)), rows(L, sp, p)['Distance of the third vector from the sheet'] === 0, JSON.stringify(p));
  }
  const et = model('eigen-turn');
  for (const mm of ['sym', 'shear', 'spin']) for (const az of grid(0, 360, 5)) for (const el of grid(-90, 90, 5)) {
    const p = { m: mm, az, el }; assert.equal(/only stretched/.test(notice(L, et, p)), rows(L, et, p)['Angle between v and Av'] === 0, JSON.stringify(p));
  }
  const tp = model('three-planes');
  for (const push of grid(-2, 2.5, 0.1)) { const p = { kind: 'parallel', push }; assert.equal(/endless answers/.test(notice(L, tp, p)), rows(L, tp, p)['Gap between the third sheet and the line'] === 0, String(push)); }
});

/* ---------- shutting down ---------- */
const ctxStub = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? s => ({ width: String(s).length * 7 }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
function fakeCanvas(noContext) {
  const attrs = {}, on = {};
  return { clientWidth: 360, style: {}, width: 0, height: 0, isConnected: true, hidden: false, attrs, on, getContext: () => noContext ? null : ctxStub(),
    setAttribute: (k, v) => { attrs[k] = String(v); }, getAttribute: k => attrs[k] ?? null, hasAttribute: k => k in attrs,
    addEventListener: (t, f) => { (on[t] = on[t] || new Set()).add(f); }, removeEventListener: (t, f) => { if (on[t]) on[t].delete(f); }, setPointerCapture() {}, closest: () => null };
}
function fakeEl(extra) {
  const on = {};
  return Object.assign({ hidden: false, dataset: {}, value: '', textContent: '', innerHTML: '', on,
    addEventListener(t, f) { (on[t] = on[t] || new Set()).add(f); }, removeEventListener(t, f) { if (on[t]) on[t].delete(f); },
    fire(t) { Array.from(on[t] || []).forEach(f => f({})); }, insertAdjacentHTML(_, h) { this.innerHTML = h + this.innerHTML; }, querySelector: () => null, querySelectorAll: () => [] }, extra);
}
/* The elements of one bench panel (labs3d.js panelHTML) as stand-ins, looked up by the selectors mountPanel uses. */
function fakePanel(model, noContext) {
  const canvas = fakeCanvas(noContext), out = fakeEl(), notice = fakeEl(), viewGroup = fakeEl(), play = fakeEl(), row = fakeEl({ hidden: true, querySelector: s => s === '[data-l3-play]' ? play : null });
  const inputs = model.controls.map(c => fakeEl({ dataset: { l3Control: c.id }, value: String(c.value) })), badges = new Map(model.controls.map(c => [c.id, fakeEl()]));
  const views = ['left', 'right', 'up', 'down', 'in', 'out', 'reset'].map(k => fakeEl({ dataset: { l3View: k } }));
  canvas.attrs['aria-label'] = model.title + ': a 3D view.';
  const el = fakeEl({ dataset: { l3Realm: model.realm, l3Model: model.id }, querySelector: s => s === '.l3-readout' ? out : s === '[data-l3-notice]' ? notice : s === 'canvas' ? canvas : s === '.l3-view' ? viewGroup : s === '.l3-play-row' ? (model.animate ? row : null) : (/^\[data-l3-value="(\w+)"\]$/.exec(s) || [])[1] ? badges.get(/"(\w+)"/.exec(s)[1]) : null,
    querySelectorAll: s => s === '[data-l3-control]' ? inputs : s === '[data-l3-view]' ? views : [] });
  return { el, canvas, out, notice, viewGroup, row, play, inputs, views };
}
function fakeHost(realm, first, models, noContext) {
  let panel = fakePanel(first, noContext); const panels = [panel];
  const chooser = fakeEl({ value: first.id }), stage = {};
  Object.defineProperty(stage, 'innerHTML', { set(h) { const id = /data-l3-model="([^"]+)"/.exec(h)[1]; panel = fakePanel(models.find(m => m.id === id), noContext); panels.push(panel); } });
  const host = fakeEl({ dataset: { l3Realm: realm }, querySelector: s => s === '[data-l3-chooser]' ? chooser : s === '.l3-stage' ? stage : null, querySelectorAll: s => s === '.labs3d' ? [panel.el] : [] });
  return { root: { querySelectorAll: s => s === '.labs3d-host' ? [host] : [] }, host, chooser, panels };
}

test('Scene3D.destroy cancels queued paints, animations and a pending whenVisible', () => {
  const queue = new Map(); let next = 1;
  const w = { requestAnimationFrame: f => { queue.set(next, f); return next++; }, cancelAnimationFrame: id => queue.delete(id), matchMedia: () => ({ matches: false }) };
  vm.runInNewContext(read('scene3d.js'), { window: w, Math });
  const canvas = fakeCanvas(), sc = w.Scene3D.create(canvas);
  let frames = 0, seen = false;
  sc.whenVisible(() => { seen = true; });
  sc.play(2, () => frames++);
  sc.point([0, 0, 0]).render();
  assert.ok(queue.size >= 2, 'a paint and an animation frame are queued');
  sc.destroy();
  assert.equal(queue.size, 0, 'nothing is left queued'); assert.equal(frames, 0); assert.equal(seen, false);
  assert.ok(Object.values(canvas.on).every(set => set.size === 0), 'every listener is removed');
  sc.render(); assert.equal(sc.play(1, () => frames++), null); assert.equal(queue.size, 0, 'a destroyed scene queues nothing');
  assert.equal(sc.destroyed(), true);
});

test('a mounted bench stops its sweep when disposed; the chooser disposes the old model; no canvas hides the view controls', () => {
  const queue = new Map(); let next = 1;
  const { L, model } = bench('calc3', { requestAnimationFrame: f => { queue.set(next, f); return next++; }, cancelAnimationFrame: id => queue.delete(id), matchMedia: () => ({ matches: false }) });
  const all = L.models('calc3'), first = model('columns-volume'), page = fakeHost('calc3', first, all);
  let now = 0; const flush = n => { for (let i = 0; i < n && queue.size; i++) { const [id, f] = queue.entries().next().value; queue.delete(id); f(now += 400); } };
  const off = L.mount(page.root, null), p0 = page.panels[0];
  assert.equal(typeof off, 'function', 'mount returns a disposer');
  assert.equal(p0.row.hidden, false, 'the Play row shows when motion is allowed');
  flush(4); const midway = p0.inputs.find(i => i.dataset.l3Control === 'n').value;
  assert.ok(Number(midway) > 1, 'the sweep has started (n = ' + midway + ')');
  /* Switch model mid-sweep: the old panel stops for good. */
  page.chooser.value = 'line-plane'; page.chooser.fire('change');
  const frozen = p0.out.innerHTML, frozenN = p0.inputs.find(i => i.dataset.l3Control === 'n').value;
  flush(40);
  assert.equal(p0.out.innerHTML, frozen, 'the replaced panel\'s readout is not rewritten'); assert.equal(p0.inputs.find(i => i.dataset.l3Control === 'n').value, frozenN);
  assert.ok(Object.values(p0.canvas.on).every(set => set.size === 0), 'the replaced canvas has no listeners left');
  /* Close the dialog: the new panel stops too, and nothing stays queued. */
  const p1 = page.panels[1]; off(); const after = p1.out.innerHTML; flush(40);
  assert.equal(p1.out.innerHTML, after); assert.equal(queue.size, 0, 'nothing is left queued after the disposer');
  /* No 2D context: no blank canvas, no dead view buttons; the numbers still follow the controls. */
  const dead = fakeHost('calc3', first, all, true); L.mount(dead.root, null); const d = dead.panels[0];
  assert.equal(d.canvas.hidden, true); assert.equal(d.viewGroup.hidden, true); assert.equal(d.row.hidden, true, 'no Play button');
  assert.match(d.out.innerHTML, /cannot be drawn on this device/);
  const n = d.inputs.find(i => i.dataset.l3Control === 'n'); n.value = '5'; n.fire('input');
  assert.match(d.out.innerHTML, /<span>Columns<\/span><span>25<\/span>/, 'the readout follows the slider');
});

test('reduced motion: the Play row stays hidden, and the bench\'s CSS really hides [hidden]', () => {
  const { L, model } = bench('calc3', { requestAnimationFrame: () => 1, matchMedia: () => ({ matches: true }) });
  const page = fakeHost('calc3', model('columns-volume'), L.models('calc3')); L.mount(page.root, null);
  assert.equal(page.panels[0].row.hidden, true);
  const html = L.html({ id: 'q24' }, 'calc3');
  assert.ok(html.includes('.labs3d [hidden]{display:none!important}'), 'a hidden row is not shown by .lab-controls{display:flex}');
  assert.ok(html.includes('touch-action:pan-y') && /aria-label="[^"]*Drag sideways/.test(html), 'the canvas lets a vertical swipe scroll and says how to turn it');
});

console.log(`PASS: ${count} 3D bench model and lifecycle checks.`);
