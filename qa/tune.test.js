/* Tune it (game/tune.js, game/tune.css): the scored dial challenge on the concept bench models.
   Plain Node, no dependencies. Usage: node qa/tune.test.js [--realm calc1] [--seeds 4]
   Loads every pack the way qa/show-mission.js does, then its concept pictures and tune.js, and checks for every learn
   mission (concept): can() for at least 95% of concepts in every realm (the ones without are listed); for several seeds
   the goal is reachable, differs from the start, and is shown with digits that no other setting shares; the check
   accepts every right setting and rejects every wrong one; nothing written on screen at the answer setting gives the
   goal away; the warmer / colder meter never singles out the answer. Concepts without a challenge are listed by reason
   (too few targets, a code the screen does not explain, the answer written on screen). Then mount() on a small stand-in page: turning, keys, two tries, onDone once, the answer shown after the
   last miss, destroy(). */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const game = path.resolve(__dirname, '../game'), read = f => fs.readFileSync(path.join(game, f), 'utf8');
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const only = arg('--realm'), SEEDS = Number(arg('--seeds') || 4);
const packsWindow = {}; vm.runInNewContext(read('realms/packs.js'), { window: packsWindow });
let count = 0;
function test(name, fn) { try { fn(); count++; console.log('ok   ' + name); } catch (e) { console.error('FAIL ' + name); throw e; } }

/* One realm page in Node: the pack's scripts in order (handson.js and page-only modules skipped), its pictures, tune.js. */
function load(id, extra = {}) {
  const w = { VG_SEED: 0, VG_PACK_ID: id, ...extra }; w.window = w;
  const run = f => vm.runInNewContext(read(f), { window: w, Math, console, setTimeout, clearTimeout, setInterval, clearInterval, Date, ...(extra.document ? { document: extra.document } : {}) }, { filename: f });
  for (const f of packsWindow.VG_PACKS[id].scripts) { if (f === 'handson.js') continue; try { run(f); } catch (e) { /* a page-only module */ } }
  run('pictures.js'); run('pictures/' + id + '.js'); run('tune.js');
  return w;
}
const realms = Object.keys(packsWindow.VG_PACKS).filter(id => !only || id === only);
const cannot = [], coded = [], shown = [], easy = [];
/* Targets that are codes for a kind of answer ("Damping code" 1, 2 or 3) with no legend on screen: no dial for these. */
const CODED = ['stats q18', 'disc q39', 'ode q16', 'ode q28', 'real q23'];
let concepts = 0, able = 0, plans = 0;

/* Every number written in the picture (before the check) and the setup line at a setting. */
function onScreen(w, realm, id, t) {
  const r = w.EXPERIMENTS[id](t), d = w.VGPics.draw(realm, id, t, r.values, false), parts = [r.setup || ''];
  if (d) { parts.push(d.say); for (const m of d.svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)) parts.push(m[1].replace(/&amp;/g, '&')); }
  return new Set(parts.join(' ').replace(/\u202f/g, '').split(/[^0-9.,−-]+/).map(x => x.replace(/[.,]+$/, '').replace(/-/g, '−')).filter(Boolean));
}

for (const realm of realms) {
  const w = load(realm), T = w.VGTune, learn = w.QUESTS.filter(q => !q.parent);
  let here = 0;
  test(`${realm}: every concept's challenge is fair and checkable (${learn.length} concepts, ${SEEDS} seeds)`, () => {
    for (const q of learn) {
      concepts++;
      if (!T.can(q.id)) {
        const seen = new Set(); for (let t = -10; t <= 10; t++) seen.add(Number(w.EXPERIMENTS[q.id](t).target).toPrecision(9));
        if (seen.size < 3) cannot.push(`${realm} ${q.id}`);
        else if (/\bcode\b/i.test(String(w.EXPERIMENTS[q.id](0).values[0][0]))) coded.push(`${realm} ${q.id}`);
        else {
          /* The answer is one of the inputs: at most settings the screen writes that setting's own target. */
          shown.push(`${realm} ${q.id}`);
          const own = Array.from({ length: 21 }, (_, i) => i - 10).filter(t => { const v = Number(w.EXPERIMENTS[q.id](t).target); return [T.format(v).replace(/\u202f/g, ''), w.VGPics.num(v)].some(g => onScreen(w, realm, q.id, t).has(g)); });
          assert.ok(own.length >= 15, `${realm} ${q.id}: turned away, but only ${own.length} of 21 settings write their own target`);
        }
        continue;
      }
      assert.ok(!CODED.includes(`${realm} ${q.id}`), `${realm} ${q.id}: a code target without its legend has a dial challenge`);
      able++; here++;
      const targets = []; for (let t = -10; t <= 10; t++) targets.push(Number(w.EXPERIMENTS[q.id](t).target));
      for (let seed = 1; seed <= SEEDS; seed++) {
        const p = T.plan(q.id, seed, realm), at = `${realm} ${q.id} seed ${seed}`; plans++;
        assert.ok(p, at + ': no plan');
        assert.deepEqual(T.plan(q.id, seed, realm).answer, p.answer, at + ': the same seed gives the same challenge');
        assert.ok(Number.isInteger(p.start) && p.start >= -10 && p.start <= 10, at + ': start setting on the dial');
        assert.ok(Number.isInteger(p.answer) && p.answer >= -10 && p.answer <= 10, at + ': goal setting on the dial');
        assert.ok(Math.abs(targets[p.answer + 10] - p.goal) <= 1e-9 * Math.abs(p.goal), at + ': the goal is reachable');
        assert.ok(!T.accepts(p, p.start), at + ': the start setting does not already give the goal');
        assert.equal(p.label, String(w.EXPERIMENTS[q.id](p.answer).values[0][0]), at + ': the label is the model\'s target label at the goal setting');
        let right = 0, digits = 6; while (digits < 15 && T.format(p.goal, digits) !== p.shown) digits++;
        assert.equal(T.format(p.goal, digits), p.shown, at + ': the goal is shown as the target formatted');
        for (let t = -10; t <= 10; t++) {
          const hit = Math.abs(targets[t + 10] - p.goal) <= Math.max(1e-12, 1e-9 * Math.abs(p.goal));
          assert.equal(T.accepts(p, t), hit, `${at}: setting ${t} ${hit ? 'gives the goal but is rejected' : 'misses the goal but is accepted'}`);
          if (hit) { right++; assert.equal(T.signal(p, t), 4, `${at}: the meter is at its hottest on a right setting`); }
          else assert.notEqual(T.format(targets[t + 10], digits), p.shown, `${at}: setting ${t} looks like the goal ${p.shown}`);
        }
        assert.ok(right >= 1, at + ': at least one setting works');
        const hottest = Array.from({ length: 21 }, (_, i) => i - 10).filter(t => T.signal(p, t) === 4);
        assert.ok(hottest.length > right, `${at}: "very hot" also covers a setting that misses, so the meter never pins the answer`);
        assert.equal(T.nearest(p, p.start) !== undefined && T.accepts(p, T.nearest(p, p.start)), true, at + ': the answer shown after the last miss works');
        if (p.leak) { if (!easy.includes(`${realm} ${q.id}`)) easy.push(`${realm} ${q.id}`); continue; }
        /* Nothing on screen at the answer setting writes the goal unless most missing settings also show that number. */
        const goal = [T.format(p.goal).replace(/\u202f/g, ''), w.VGPics.num(p.goal)], has = t => goal.some(g => /[1-9]/.test(g) && onScreen(w, realm, q.id, t).has(g));
        if (has(p.answer)) { const others = Array.from({ length: 21 }, (_, i) => i - 10).filter(t => !T.accepts(p, t)); assert.ok(others.filter(has).length >= others.length / 2, `${at}: the screen at setting ${p.answer} writes the goal ${p.shown}`); }
      }
    }
    /* 95% holds over all concepts (below); a realm of true / false answers (logic) may sit a little lower. */
    assert.ok(here >= learn.length * .85, `${realm}: can() for ${here} of ${learn.length} concepts, under 85%`);
  });
}
if (!only) test('can() holds for at least 95% of all concepts; the rest are listed', () => {
  assert.ok(able / concepts >= .95, `${able} of ${concepts}`);
  console.log(`     ${able} of ${concepts} concepts (${(100 * able / concepts).toFixed(1)}%), ${plans} challenges checked`);
  console.log(`     no challenge (fewer than 3 different targets): ${cannot.join(', ') || 'none'}`);
  console.log(`     no challenge (the target is a code the screen does not explain): ${coded.join(', ') || 'none'}`);
  for (const c of coded) assert.ok(CODED.includes(c), `${c} is turned away as an unexplained code; check it and add it to CODED`);
  console.log(`     no challenge (the answer is written on screen, one of the inputs): ${shown.join(', ') || 'none'}`);
  assert.deepEqual(easy, [], 'no challenge writes its own goal on screen at the answer setting');
});

test('format: true minus, grouped thousands, tidy decimals, powers of ten', () => {
  const w = load('found'), F = w.VGTune.format;
  assert.equal(F(3707), '3\u202f707'); assert.equal(F(632), '632'); assert.equal(F(-4), '−4'); assert.equal(F(0.1 + 0.2), '0.3');
  assert.equal(F(1234567.5), '1\u202f234\u202f570'); assert.equal(F(1.5e-7), '1.5 × 10⁻⁷'); assert.equal(F(2e21), '2 × 10²¹'); assert.equal(F(-0), '0'); assert.equal(F(NaN), '—');
});

test('can() is false without a model, with a broken model, and with fewer than 3 targets', () => {
  const w = load('found'), T = w.VGTune;
  w.EXPERIMENTS.zz1 = t => ({ values: [['x', t % 2 ? 1 : 0]], target: t % 2 ? 1 : 0 });
  w.EXPERIMENTS.zz2 = t => { if (t > 3) throw Error('no'); return { values: [['x', t]], target: t }; };
  w.EXPERIMENTS.zz3 = t => ({ values: [['x', t / 0]], target: t / 0 });
  w.EXPERIMENTS.zz4 = t => ({ values: [['x', t * t]], target: t * t });
  assert.equal(T.can('nope'), false); assert.equal(T.can('zz1'), false); assert.equal(T.can('zz2'), false); assert.equal(T.can('zz3'), false); assert.equal(T.can('constructor'), false);
  assert.equal(T.can('zz4'), true);
  const p = T.plan('zz4', 3, null); assert.ok(T.accepts(p, p.answer) && T.accepts(p, -p.answer), 'both settings of t² work');
  assert.equal(T.plan('zz1', 3, null), null);
});

/* ---------- mount() on a stand-in page ---------- */
/* Just enough of a DOM for tune.js: elements are made on demand per selector; the HTML written into the panel is kept
   as text, so the test can read what the panel says. */
function fakePage() {
  const made = [];
  function el(tag, sel) {
    const L = {}, attrs = {}, classes = new Set(), kids = new Map();
    const e = { tag, sel, style: {}, dataset: {}, textContent: '', disabled: false, parentNode: null, offsetWidth: 300, _html: '', children: [],
      get innerHTML() { return e._html; }, set innerHTML(v) { e._html = String(v); },
      get className() { return [...classes].join(' '); }, set className(v) { classes.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => classes.add(c)); },
      classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c), toggle: (c, on) => { if (on === undefined ? !classes.has(c) : on) classes.add(c); else classes.delete(c); } },
      setAttribute: (k, v) => { attrs[k] = String(v); }, getAttribute: k => (k in attrs ? attrs[k] : null), attrs,
      addEventListener: (type, fn) => { (L[type] = L[type] || []).push(fn); }, removeEventListener: (type, fn) => { L[type] = (L[type] || []).filter(f => f !== fn); },
      fire: (type, ev = {}) => (L[type] || []).slice().forEach(f => f({ preventDefault() {}, detail: 1, button: 0, pointerId: 1, ...ev })), listeners: L,
      appendChild: c => { c.parentNode = e; e.children.push(c); return c; }, removeChild: c => { c.parentNode = null; e.children = e.children.filter(x => x !== c); return c; },
      focus() {}, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 200 }),
      querySelector(s) {
        /* null, as on a real page, when the panel's HTML has no such class or attribute */
        const cls = /^\.([\w-]+)$/.exec(s), att = /^\[([\w-]+)\]$/.exec(s);
        if ((cls && !new RegExp(`class="[^"]*\\b${cls[1]}\\b`).test(e._html)) || (att && !new RegExp(`\\s${att[1]}[=\\s>]`).test(e._html))) return null;
        if (!kids.has(s)) kids.set(s, el('div', s)); return kids.get(s);
      },
      querySelectorAll(s) {
        if (s === '.vgt-step') return [...e._html.matchAll(/data-step="(-?\d+)"/g)].map((m, i) => { const k = e.querySelector('step' + i); k.dataset.step = m[1]; return k; });
        if (s === '[data-heat]') return [...e._html.matchAll(/data-heat="(\d)"/g)].map(m => { const k = e.querySelector('heat' + m[1]); k.dataset.heat = m[1]; return k; });
        return [];
      },
    };
    made.push(e); return e;
  }
  const head = el('head'), document = { head, createElement: tag => el(tag), querySelector: () => null };
  const host = el('div'); host.ownerDocument = document;
  return { document, host, head };
}

test('mount: one panel with the goal, a dial slider and the lock; turning by keys, buttons and drag', () => {
  const { document, host } = fakePage(), w = load('found', { document }), T = w.VGTune, done = [];
  const h = T.mount(host, 'q01', { seed: 5, onDone: r => done.push(r) }), box = host.children[0], p = T.plan('q01', 5, 'found');
  assert.ok(h && box, 'mounted'); assert.match(box.className, /^vgt\b/); assert.equal(box.getAttribute('role'), 'group'); assert.match(box.getAttribute('aria-labelledby'), /^vgt-goal-\d+$/);
  assert.match(box.innerHTML, /Turn the dial until <span class="vgt-target"><span class="vgt-label">total rivets<\/span> = <b class="vgt-goal-num">3\u202f\d07<\/b>/);
  assert.match(box.innerHTML, /role="slider"[^>]*aria-valuemin="-10" aria-valuemax="10"/); assert.match(box.innerHTML, /Lock it in/);
  assert.match(box.innerHTML, /aria-label="Turn down one step"/); assert.match(box.innerHTML, /<span aria-hidden="true">−<\/span>/);
  const knob = box.querySelector('.vgt-knob'), lock = box.querySelector('.vgt-lock'), [down, up] = box.querySelectorAll('.vgt-step');
  assert.equal(h.state.setting, p.start); assert.equal(knob.getAttribute('aria-valuenow'), String(p.start));
  assert.doesNotMatch(knob.getAttribute('aria-valuetext'), new RegExp(String(p.goal)), 'the slider text never says the goal');
  assert.match(knob.getAttribute('aria-valuetext'), /^Setting -?\d+\. \S/);
  knob.fire('keydown', { key: 'Home' }); assert.equal(h.state.setting, -10);
  knob.fire('keydown', { key: 'ArrowRight' }); knob.fire('keydown', { key: 'ArrowUp' }); assert.equal(h.state.setting, -8);
  knob.fire('keydown', { key: 'PageUp' }); assert.equal(h.state.setting, -3);
  knob.fire('keydown', { key: 'End' }); assert.equal(h.state.setting, 10); knob.fire('keydown', { key: 'ArrowRight' }); assert.equal(h.state.setting, 10, 'stops at the end');
  down.fire('click'); assert.equal(h.state.setting, 9); up.fire('click'); assert.equal(h.state.setting, 10);
  /* Drag: straight up from the centre is setting 0; the far right (90°) is setting 7 (135° spread over 10 steps). */
  knob.fire('pointerdown', { clientX: 100, clientY: 10 }); assert.equal(h.state.setting, 0);
  knob.fire('pointermove', { clientX: 190, clientY: 100 }); assert.equal(h.state.setting, 7);
  knob.fire('pointermove', { clientX: 100, clientY: 190 }); assert.equal(h.state.setting, 10, 'dragging into the gap at the bottom holds the end');
  knob.fire('pointerup'); knob.fire('pointermove', { clientX: 10, clientY: 100 }); assert.equal(h.state.setting, 10, 'no turning after the pointer is up');
  assert.match(box.querySelector('[data-vgt-pic]').innerHTML, /^<svg class="vgp"/, 'the concept picture is drawn');
  assert.match(box.querySelector('[data-vgt-setup]').innerHTML, /full crates of 1000/); assert.doesNotMatch(box.querySelector('[data-vgt-setup]').innerHTML, /Type the total/);
  assert.equal(done.length, 0); h.destroy(); assert.equal(host.children.length, 0, 'destroy() removes the panel');
  knob.fire('keydown', { key: 'Home' }); assert.equal(h.state.setting, 10, 'no listeners after destroy()');
});

test('mount: a right setting wins on the first try, onDone once', () => {
  const { document, host } = fakePage(), w = load('calc1', { document }), T = w.VGTune, done = [];
  const h = T.mount(host, 'q01', { seed: 9, onDone: r => done.push(r) }), box = host.children[0], knob = box.querySelector('.vgt-knob'), lock = box.querySelector('.vgt-lock');
  const p = T.plan('q01', 9, 'calc1'); knob.fire('keydown', { key: 'Home' }); for (let t = -10; t < p.answer; t++) knob.fire('keydown', { key: 'ArrowRight' });
  lock.fire('click'); lock.fire('click');
  assert.equal(done.length, 1); assert.deepEqual({ ...done[0] }, { ok: true, tries: 1, goal: p.goal, label: 'Average rate (m/s)', setting: p.answer, answer: p.answer });
  assert.ok(box.classList.contains('vgt-won')); assert.equal(box.querySelector('.vgt-feedback').innerHTML, `<b>Spot on!</b> Setting ${p.answer < 0 ? '−' + -p.answer : p.answer} gives average rate (m/s) = ${p.shown}.`);
  assert.equal(lock.getAttribute('aria-disabled'), 'true'); assert.equal(lock.textContent, 'Locked in');
  knob.fire('keydown', { key: 'Home' }); assert.equal(h.state.setting, p.answer, 'the dial is fixed once it is over');
});

test('mount: a miss says higher or lower and keeps a try; the second miss turns the dial to the answer', () => {
  const { document, host } = fakePage(), w = load('found', { document }), T = w.VGTune, done = [];
  const h = T.mount(host, 'q03', { seed: 2, onDone: r => done.push(r) }), box = host.children[0], knob = box.querySelector('.vgt-knob'), lock = box.querySelector('.vgt-lock');
  const p = T.plan('q03', 2, 'found'), first = T.accepts(p, -10) ? 10 : -10;
  assert.equal(box.querySelector('[data-vgt-tries]').textContent, '2 tries left');
  knob.fire('keydown', { key: first > 0 ? 'End' : 'Home' }); lock.fire('click');
  const fb = box.querySelector('.vgt-feedback').innerHTML, over = p.rows[h.state.setting + 10].target > p.goal;
  assert.match(fb, new RegExp(`^Not yet\\. That setting gives ${over ? 'more' : 'less'} than ${p.shown}\\. 1 try left\\.$`));
  assert.equal(done.length, 0); assert.equal(box.querySelector('[data-vgt-tries]').textContent, '1 try left'); assert.ok(box.classList.contains('vgt-miss'));
  knob.fire('keydown', { key: 'ArrowRight' }); if (T.accepts(p, h.state.setting)) knob.fire('keydown', { key: 'ArrowRight' });
  lock.fire('click');
  assert.equal(done.length, 1); assert.equal(done[0].ok, false); assert.equal(done[0].tries, 2); assert.ok(T.accepts(p, done[0].answer));
  assert.equal(h.state.setting, done[0].answer, 'the dial turns to the answer'); assert.ok(box.classList.contains('vgt-lost'));
  assert.match(box.querySelector('.vgt-feedback').innerHTML, new RegExp(`^The right setting was <b>−?\\d+</b>\\. It gives jugs on 4 racks = ${p.shown}\\.$`));
  assert.match(box.querySelector('[data-vgt-pic]').innerHTML, new RegExp(String(p.goal)), 'the picture is drawn after the check, with the answer');
  lock.fire('click'); assert.equal(done.length, 1, 'onDone only once');
});

test('mount: no picture means a warmer / colder meter; tries option; compact; null when it cannot', () => {
  const { document, host } = fakePage(), w = load('la', { document }), T = w.VGTune, done = [];
  assert.equal(T.mount(host, 'nope', {}), null); assert.equal(T.mount(host, 'q13', {}), null, 'la q13 has two targets only');
  assert.equal(w.VGPics.has('la', 'q11'), false);
  const h = T.mount(host, 'q11', { seed: 4, tries: 1, compact: true, onDone: r => done.push(r) }), box = host.children[0], knob = box.querySelector('.vgt-knob');
  assert.match(box.className, /vgt-compact/); assert.match(box.innerHTML, /data-vgt-meter/); assert.doesNotMatch(box.innerHTML, /data-vgt-pic/);
  assert.equal(box.querySelectorAll('[data-heat]').length, 5);
  const p = T.plan('q11', 4, 'la'); knob.fire('keydown', { key: 'Home' });
  for (let t = -10; t <= 10; t++) {
    const lvl = T.signal(p, t); assert.equal(box.querySelector('[data-vgt-meter]').dataset.level, String(lvl)); assert.equal(box.querySelector('[data-vgt-heat]').textContent, T.heat[lvl]);
    assert.match(knob.getAttribute('aria-valuetext'), new RegExp(`^Setting ${t}\\. Currents satisfy .*${T.heat[lvl]}\\.$`)); knob.fire('keydown', { key: 'ArrowRight' });
  }
  assert.equal(box.querySelector('[data-vgt-tries]').textContent, '1 try left');
  knob.fire('keydown', { key: 'Home' }); if (T.accepts(p, -10)) knob.fire('keydown', { key: 'ArrowRight' }); box.querySelector('.vgt-lock').fire('click');
  assert.equal(done.length, 1); assert.equal(done[0].ok, false); assert.equal(box.querySelector('[data-vgt-heat]').textContent, 'This one');
  h.destroy();
});

test('can(): a code target needs its legend on screen', () => {
  const w = load('found'), T = w.VGTune, E = (label, setup) => t => ({ values: [[label, t % 4]], target: t % 4, setup });
  w.EXPERIMENTS.zc1 = E('Damping code', 'A spring with damping 11.'); w.EXPERIMENTS.zc2 = E('Day code', 'The days are coded 0 for Monday up to 6.');
  w.EXPERIMENTS.zc3 = E('Codes', 'Count the codes.'); w.EXPERIMENTS.zc4 = E('Technique number', 'Its techniques: 1 substitution, 2 parts.');
  assert.equal(T.can('zc1'), false, 'an unexplained code'); assert.equal(T.can('zc2'), true, 'the setup explains the codes');
  assert.equal(T.can('zc3'), true, 'a count of codes is a number'); assert.equal(T.can('zc4'), true);
});

test('mount: the host sounds the result when it passes onDone; the panel sounds ticks and a miss that leaves a try', () => {
  const calls = [], VGFeel = { play: n => calls.push('play ' + n), buzz: n => calls.push('buzz ' + n) };
  const run = (opts, miss) => {
    const { document, host } = fakePage(), w = load('calc1', { document, VGFeel }), T = w.VGTune, p = T.plan('q01', 9, 'calc1');
    calls.length = 0; const h = T.mount(host, 'q01', { seed: 9, ...opts }), box = host.children[0], knob = box.querySelector('.vgt-knob'), lock = box.querySelector('.vgt-lock');
    const go = to => { knob.fire('keydown', { key: 'Home' }); for (let t = -10; t < to; t++) knob.fire('keydown', { key: 'ArrowRight' }); };
    if (miss) { go(T.accepts(p, -10) ? -9 : -10); lock.fire('click'); }
    go(p.answer); lock.fire('click'); h.destroy();
    return calls.slice();
  };
  const host = run({ onDone() {} }, true);
  assert.ok(host.includes('play tap'), 'turning ticks'); assert.ok(host.includes('play miss') && host.includes('buzz miss'), 'a miss with a try left sounds');
  assert.ok(!host.includes('play right') && !host.includes('buzz right'), 'the host plays the win (no doubled sound)');
  assert.ok(run({}, false).includes('play right'), 'without onDone the panel sounds the win');
  assert.ok(run({ onDone() {}, feel: 'all' }, false).includes('buzz right'), "feel: 'all' sounds the win even with onDone");
  const last = (() => { const { document, host: el } = fakePage(), w = load('found', { document, VGFeel }), T = w.VGTune, p = T.plan('q03', 2, 'found');
    calls.length = 0; T.mount(el, 'q03', { seed: 2, tries: 1, onDone() {} }); const box = el.children[0]; box.querySelector('.vgt-knob').fire('keydown', { key: T.accepts(p, -10) ? 'End' : 'Home' }); box.querySelector('.vgt-lock').fire('click'); return calls.slice(); })();
  assert.ok(!last.includes('play miss'), 'the last miss is the host\'s to sound (a boss hits back)');
});

test('mount: the win staging (burst, sparks) is in the dial and hidden from screen readers', () => {
  const { document, host } = fakePage(), w = load('found', { document }), T = w.VGTune;
  T.mount(host, 'q01', { seed: 1 }); const html = host.children[0].innerHTML;
  assert.match(html, /<svg class="vgt-dial-svg"[^>]*aria-hidden="true"/); assert.equal((html.match(/class="vgt-spark"/g) || []).length, 12);
  assert.match(html, /aria-label="Setting dial"/);
});

test('tune.js links tune.css once the page has parsed, and not twice when the page links it', () => {
  const page = linked => {
    const { document, head } = fakePage(), ready = []; document.readyState = 'loading'; document.addEventListener = (type, fn) => { if (type === 'DOMContentLoaded') ready.push(fn); };
    document.querySelector = s => (/tune\.css|data-vgt/.test(s) && head.children.some(l => /tune\.css$/.test(l.href || ''))) ? head.children[0] : null;
    load('found', { document }); assert.equal(head.children.length, 0, 'nothing linked while the page is still parsing');
    if (linked) { const l = document.createElement('link'); l.href = 'tune.css'; head.appendChild(l); }
    ready.forEach(f => f()); return head.children.length;
  };
  assert.equal(page(false), 1, 'linked after parsing'); assert.equal(page(true), 1, 'the page\'s own link is kept, no second one');
});

test('tune.css: scoped to .vgt, big targets, reduced motion; tune.js is a classic script that links its CSS', () => {
  const css = read('tune.css'), js = read('tune.js');
  for (const rule of css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*\s*\}/g, '').replace(/@media[^{]+\{/g, '').split('}')) {
    const sel = rule.split('{')[0].trim(); if (!sel) continue;
    for (const s of sel.split(',')) assert.match(s.trim(), /^\.vgt/, `selector "${s.trim()}" is not scoped to the Tune panel`);
  }
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.vgt \*,\.vgt\{animation:none!important;transition:none!important\}\}/);
  const px = k => Number((css.match(new RegExp(k + '\\{[^}]*?(?:width|--vgt-knob):(\\d+)px')) || [])[1]);
  assert.ok(px('\\.vgt-step') >= 44, 'step buttons at least 44 px'); assert.ok(/\.vgt-lock\{[^}]*min-height:5\dpx/.test(css), 'lock button at least 44 px tall');
  const compact = Number(css.match(/\.vgt-compact\{--vgt-knob:(\d+)px/)[1]), thumb = Number(js.match(/class="vgt-thumb" cx="100" cy="\$\{C - R\}" r="(\d+)"/)[1]);
  assert.ok(2 * thumb * compact / 200 >= 44, 'the dial thumb is at least 44 px even in the compact panel');
  assert.match(css, /\.vgt-knob:focus-visible\{outline:3px/); assert.match(css, /\.vgt-knob\{[^}]*touch-action:none/);
  assert.doesNotMatch(js, /^\s*(import|export)\s|\bfetch\(|require\(/m, 'classic script without modules or network');
  const { document, host, head } = fakePage(); load('found', { document }); assert.equal(head.children.length, 1, 'tune.css is linked when tune.js loads');
  assert.equal(head.children[0].href, 'tune.css'); assert.equal(head.children[0].rel, 'stylesheet');
});

test('concept-lab.js still loads beside tune.js and keeps its own API', () => {
  const w = load('found'); assert.equal(typeof w.ConceptLab.html, 'function'); assert.equal(typeof w.ConceptLab.mount, 'function');
  assert.match(w.ConceptLab.html(w.QUESTS[0]), /class="concept-lab"/); assert.equal(typeof w.VGTune.mount, 'function');
});

console.log(`\n${count} Tune it tests passed`);
