/* Tune it (4.4): a scored hands-on challenge on a concept bench model (docs/PACK-FORMAT.md, "Experiment").
   The player turns a big dial (the model's integer setting t, -10 to 10) until the model's target equals a goal, then
   locks it in. Two tries. While turning, nothing on screen gives the answer away: the concept picture is drawn in its
   "before the check" form (VGPics.draw(..., false)), and where a concept has no flat picture a warmer / colder meter
   says how close the current setting is, without the number. Classic script, no network; at load it only links
   tune.css (once, unless the page links it).

   VGTune.can(conceptId[, realm])        true when window.EXPERIMENTS[conceptId] gives at least 3 different targets, a
                                         target that is a code (like "Damping code") has its codes explained in the setup,
                                         and the screen does not write the goal (the answer is not simply an input)
   VGTune.mount(host, conceptId, opts)   -> { destroy() } or null
     opts { seed, tries = 2, compact = false, realm = window.VG_PACK_ID, focus = true (the dial takes the focus), onDone(result),
            feel = 'turn' with onDone, else 'all' (whether the panel itself sounds the final right / miss through VGFeel),
            prompt = false (also show the model's own question under the setup), onMiss({ tries, left }) on a miss that leaves a try }
     result { ok, tries (tries used), goal, label, setting (the setting locked last), answer (a setting that works) }
     onDone is called once: on the right setting, or after the last miss.
   Pure helpers for qa/tune.test.js: plan(conceptId, seed, realm), accepts(plan, t), signal(plan, t), format(n). */
(function (root) {
  'use strict';
  const W = root, LO = -10, HI = 10, SWEEP = 135, STEP = 2 * SWEEP / (HI - LO);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const unesc = s => String(s).replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[k]));
  const math = s => { try { if (W.VGMath && typeof W.VGMath.html === 'function') return String(W.VGMath.html(String(s ?? ''))); } catch (e) { /* plain text below */ } return esc(s); };
  const spoken = s => { try { return (W.VGMath && typeof W.VGMath.speak === 'function') ? String(W.VGMath.speak(String(s ?? ''))) : String(s ?? ''); } catch (e) { return String(s ?? ''); } };
  const clamp = t => Math.max(LO, Math.min(HI, Math.round(Number(t) || 0)));
  /* Two targets are the same when they agree to a relative 1e-9 (float noise from the model's arithmetic). */
  const same = (a, b) => Math.abs(a - b) <= Math.max(1e-12, 1e-9 * Math.max(Math.abs(a), Math.abs(b)));

  /* ---------- numbers ---------- */
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  /* A target as the player reads it: a true minus sign, thousands grouped with a narrow space, at most `digits`
     significant digits, and powers of ten for very large or small numbers. */
  function format(n, digits = 6) {
    n = Number(n); if (!Number.isFinite(n)) return '—'; if (Math.abs(n) < 1e-12) return '0';
    const s = String(Number(n.toPrecision(digits)));
    if (/e/.test(s)) { const [m, e] = s.split('e'); return format(Number(m), digits) + ' × 10' + String(Number(e)).split('').map(c => SUP[c] || c).join(''); }
    const neg = s[0] === '-', [int, dec] = (neg ? s.slice(1) : s).split('.');
    const grouped = int.length > 3 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') : int;
    return (neg ? '−' : '') + grouped + (dec ? '.' + dec : '');
  }

  /* ---------- the model at every setting ---------- */
  const samples = new WeakMap();
  function sample(id) {
    const model = W.EXPERIMENTS && Object.prototype.hasOwnProperty.call(W.EXPERIMENTS, id) ? W.EXPERIMENTS[id] : null;
    if (typeof model !== 'function') return null;
    if (samples.has(model)) return samples.get(model);
    let rows = [];
    try {
      for (let t = LO; t <= HI; t++) {
        const r = model(t), target = Number(r && r.target);
        if (!r || !Array.isArray(r.values) || !r.values.length || !Array.isArray(r.values[0]) || !Number.isFinite(target)) { rows = null; break; }
        rows.push({ t, r, target });
      }
    } catch (e) { rows = null; }
    samples.set(model, rows);
    return rows;
  }
  function distinct(list) { const out = []; for (const x of list) if (!out.some(y => same(x, y))) out.push(x); return out; }
  /* A target that is a code for a kind of answer ("Damping code" 1, 2 or 3) means nothing on a dial unless the setup
     line says what the codes stand for (disc q36: "the days coded 0 for Monday up to 6 for Sunday"). */
  const unexplained = rows => rows.some(x => /\bcode\b/i.test(String(x.r.values[0][0]))) && !rows.some(x => /\bcoded?\b/i.test(String(x.r.setup || '')));
  /* can: the model gives at least 3 different targets, a code target is explained, and at least 2 settings with
     different targets would make a fair goal (their target is not written on screen there; see leaks below). */
  function can(id, realm) {
    const rows = sample(id); if (!rows || distinct(rows.map(x => x.target)).length < 3 || unexplained(rows)) return false;
    const safe = fair(id, rows, realm === undefined ? (W.VG_PACK_ID || null) : realm), found = [];
    for (let i = 0; i < rows.length && found.length < 2; i++) if (!found.some(x => same(x, rows[i].target)) && safe(i)) found.push(rows[i].target);
    return found.length >= 2;
  }

  /* ---------- seeded choices ---------- */
  function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- what the player sees at a setting ---------- */
  const pics = () => (W.VGPics && typeof W.VGPics.draw === 'function') ? W.VGPics : null;
  function picture(realm, id, row, on) { const P = pics(); if (!P || !realm) return null; try { return P.draw(realm, id, row.t, row.r.values, !!on) || null; } catch (e) { return null; } }
  /* Every number written on screen at a setting before the check: the picture's labels and sentence, and the setup line. */
  function shownText(realm, id, row) {
    const d = picture(realm, id, row, false), parts = [String(row.r.setup || '')];
    if (d) { parts.push(d.say || ''); String(d.svg).replace(/<text[^>]*>([^<]*)<\/text>/g, (m, s) => { parts.push(unesc(s)); return m; }); }
    return parts.join(' \n ');
  }
  const tokens = s => String(s).replace(/\u202f/g, '').split(/[^0-9.,−-]+/).map(x => x.replace(/[.,]+$/, '').replace(/-/g, '−')).filter(Boolean);
  const plain = n => { const P = pics(); try { return P && P.num ? String(P.num(n)) : format(n).replace(/\u202f/g, ''); } catch (e) { return format(n).replace(/\u202f/g, ''); } };
  /* A setting gives the goal away when its picture or setup line writes the goal number and most settings that miss the
     goal do not (a number that is always on screen, like an axis tick or a fixed input, gives nothing away).
     look(i) is the set of numbers on screen at setting LO + i. */
  function leaks(rows, look, t, goal) {
    const forms = [format(goal).replace(/\u202f/g, ''), plain(goal)].filter(x => /[1-9]/.test(x)), has = i => forms.some(x => look(i).has(x));
    if (!has(t - LO)) return false;
    const others = rows.map((x, i) => i).filter(i => !same(rows[i].target, goal));
    return others.filter(has).length < others.length / 2;
  }
  /* fair(...)(i): setting LO + i would make a goal that the screen does not give away. Lazy and cached per model and
     realm: a setting whose own target is not on its screen is fair at once, so can() mostly draws two or three pictures. */
  const fairs = new WeakMap();
  function fair(id, rows, realm) {
    const model = W.EXPERIMENTS[id], key = String(realm || '') + (pics() ? '|pics' : '');
    let byRealm = fairs.get(model); if (!byRealm) fairs.set(model, byRealm = new Map());
    if (!byRealm.has(key)) {
      const seen = [], safe = [], look = i => seen[i] || (seen[i] = new Set(tokens(shownText(realm, id, rows[i]))));
      byRealm.set(key, i => (safe[i] === undefined ? (safe[i] = !leaks(rows, look, rows[i].t, rows[i].target)) : safe[i]));
    }
    return byRealm.get(key);
  }

  /* ---------- the challenge ---------- */
  /* plan: the start setting, the goal setting t* (target different from the start's), and the goal as shown. */
  function plan(id, seed, realm) {
    if (!can(id, realm || null)) return null;
    const rows = sample(id), next = rng(hash(id + '|' + (seed === undefined || seed === null ? Math.random() : seed)));
    const start = LO + Math.floor(next() * (HI - LO + 1)), s0 = rows[start - LO].target;
    const pool = W.VARIANT_POOL && Array.isArray(W.VARIANT_POOL[id]) ? W.VARIANT_POOL[id].map(clamp) : null;
    const safe = fair(id, rows, realm || null);
    const all = rows.map(x => x.t), differs = t => !same(rows[t - LO].target, s0);
    const tiers = [
      t => (!pool || pool.includes(t)) && Math.abs(t - start) >= 3 && safe(t - LO),
      t => Math.abs(t - start) >= 3 && safe(t - LO),
      t => safe(t - LO),
      () => true,
    ];
    let pick = [];
    for (const ok of tiers) { pick = all.filter(t => differs(t) && ok(t)); if (pick.length) break; }
    const answer = pick[Math.floor(next() * pick.length) % pick.length], goal = rows[answer - LO].target;
    /* Show enough digits that no other setting's target looks the same as the goal. */
    let digits = 6; while (digits < 15 && rows.some(x => !same(x.target, goal) && format(x.target, digits) === format(goal, digits))) digits++;
    /* The label at the goal setting (a few models name the target after the setting, like S₅₉). */
    const label = String(rows[answer - LO].r.values[0][0] ?? 'the answer');
    return { id, realm: realm || null, rows, start, answer, goal, shown: format(goal, digits), label, leak: !safe(answer - LO) };
  }
  const accepts = (p, t) => !!p && same(p.rows[clamp(t) - LO].target, p.goal);
  /* The setting that works closest to t (several settings can give the goal). */
  const nearest = (p, t) => p.rows.filter(x => same(x.target, p.goal)).map(x => x.t).sort((a, b) => Math.abs(a - t) - Math.abs(b - t) || a - b)[0];
  /* Warmer / colder, 0 (cold) to 4 (very hot), by how the setting's distance from the goal ranks among the distinct
     distances. The top band holds the two closest distances, so "very hot" never pins the answer by itself. */
  function signal(p, t) {
    const d = x => Math.abs(x - p.goal), ranks = distinct(p.rows.map(x => d(x.target))).sort((a, b) => a - b);
    const mine = d(p.rows[clamp(t) - LO].target), r = ranks.findIndex(x => same(x, mine));
    return r <= 1 ? 4 : r <= 3 ? 3 : r <= 6 ? 2 : r <= 10 ? 1 : 0;
  }
  const HEAT = ['Cold', 'Cool', 'Warm', 'Hot', 'Very hot'];
  /* "Total rivets" reads "total rivets" inside the sentence; a label that starts with a symbol or a capital name stays. */
  /* The setup line says what the numbers are at this setting; a drill's typing advice ("Type the total without commas.") does not apply to a dial. */
  const words = s => String(s || '').replace(/\s*\bType\b[^.]*\.\s*$/, '').trim();
  const inLine = label => /^[A-Z][a-z]+(\s|$)/.test(label) ? label[0].toLowerCase() + label.slice(1) : label;

  /* ---------- the dial (SVG, 200 x 200 units; the CSS sets its size) ---------- */
  const C = 100, R = 70, polar = (deg, r) => [C + r * Math.sin(deg * Math.PI / 180), C - r * Math.cos(deg * Math.PI / 180)].map(v => Math.round(v * 10) / 10);
  const angle = t => -SWEEP + (clamp(t) - LO) * STEP;
  function dialSVG(uid) {
    const [ax, ay] = polar(-SWEEP, R), [bx, by] = polar(SWEEP, R), arc = `M${ax} ${ay}A${R} ${R} 0 1 1 ${bx} ${by}`;
    let ticks = ''; for (let t = LO; t <= HI; t++) { const big = t === LO || t === 0 || t === HI, [x1, y1] = polar(angle(t), big ? 84 : 87), [x2, y2] = polar(angle(t), 95); ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${big ? 'vgt-tick vgt-tick-big' : 'vgt-tick'}"/>`; }
    /* Sparks that fly out of the dial when the right setting locks in (tune.css; none with reduced motion). */
    let sparks = ''; for (let i = 0; i < 12; i++) sparks += `<g transform="rotate(${i * 30 + 15} 100 100)"><circle class="vgt-spark" cx="100" cy="100" r="${i % 3 ? 3.5 : 5.5}"/></g>`;
    return `<svg class="vgt-dial-svg" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><defs><linearGradient id="vgtg${uid}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#66e3d6"/><stop offset=".55" stop-color="#d4f36a"/><stop offset="1" stop-color="#ffbf5e"/></linearGradient><radialGradient id="vgtk${uid}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#3d5f66"/><stop offset=".6" stop-color="#1c343b"/><stop offset="1" stop-color="#0f2026"/></radialGradient></defs><circle class="vgt-burst" cx="100" cy="100" r="96"/><g class="vgt-sparks">${sparks}</g><g>${ticks}</g><path class="vgt-track" d="${arc}"/><path class="vgt-fill" d="${arc}" pathLength="100" stroke="url(#vgtg${uid})"/><circle class="vgt-body" cx="100" cy="100" r="49" fill="url(#vgtk${uid})"/><circle class="vgt-rim" cx="100" cy="100" r="49"/><g class="vgt-rot"><line class="vgt-needle" x1="100" y1="65" x2="100" y2="54"/><circle class="vgt-thumb" cx="100" cy="${C - R}" r="25"/><circle class="vgt-thumb-dot" cx="100" cy="${C - R}" r="7"/></g><text class="vgt-num" x="100" y="108" text-anchor="middle">0</text><text class="vgt-cap" x="100" y="126" text-anchor="middle">setting</text></svg>`;
  }

  /* ---------- the styles, linked once next to this script ---------- */
  const SRC = (() => { try { const s = root.document && root.document.currentScript; return s && s.src ? s.src : ''; } catch (e) { return ''; } })();
  function linkStyles(doc) {
    if (!doc || !doc.head || doc.querySelector('link[data-vgt], link[href$="tune.css"]')) return;
    const l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = SRC ? SRC.replace(/tune\.js(\?.*)?$/, 'tune.css') : 'tune.css'; l.setAttribute('data-vgt', ''); doc.head.appendChild(l);
  }

  /* Linked once the page has parsed, so a page that links tune.css itself after this script does not get it twice. */
  try {
    const d = root.document;
    if (d && d.readyState === 'loading' && typeof d.addEventListener === 'function') d.addEventListener('DOMContentLoaded', () => linkStyles(d), { once: true });
    else if (d && d.head) linkStyles(d);
  } catch (e) { /* linked on mount */ }

  let uids = 0;
  function mount(host, id, opts = {}) {
    const doc = host && host.ownerDocument, realm = opts.realm !== undefined ? opts.realm : (W.VG_PACK_ID || null);
    if (!doc || !can(id, realm)) return null;
    const p = plan(id, opts.seed === undefined ? Date.now() : opts.seed, realm); if (!p) return null;
    linkStyles(doc);
    const uid = ++uids, total = Math.max(1, Math.round(Number(opts.tries) || 2)), hasPic = !!picture(realm, id, p.rows[p.start - LO], false);
    const label = inLine(p.label), goalHTML = `<span class="vgt-target"><span class="vgt-label">${math(label)}</span> = <b class="vgt-goal-num">${esc(p.shown)}</b></span>`;
    const box = doc.createElement('section');
    box.className = 'vgt' + (opts.compact ? ' vgt-compact' : '');
    box.setAttribute('role', 'group'); box.setAttribute('aria-labelledby', 'vgt-goal-' + uid);
    box.innerHTML = `<div class="vgt-top"><span class="vgt-tag"><span class="vgt-tag-icon" aria-hidden="true"></span>Tune it</span><span class="vgt-tries" data-vgt-tries></span></div>`
      + `<p class="vgt-goal" id="vgt-goal-${uid}">Turn the dial until ${goalHTML}</p>`
      + `<div class="vgt-play"><div class="vgt-stage">`
      + (hasPic ? `<figure class="vgt-pic" data-vgt-pic></figure>` : `<div class="vgt-meter" data-vgt-meter><span class="vgt-meter-name">Warmer or colder</span><span class="vgt-heat" aria-hidden="true">${HEAT.map((_, i) => `<i data-heat="${i}"></i>`).join('')}</span><b class="vgt-heat-word" data-vgt-heat></b></div>`)
      + `<p class="vgt-setup" data-vgt-setup></p></div>`
      + `<div class="vgt-controls"><div class="vgt-dial"><button type="button" class="vgt-step" data-step="-1" aria-label="Turn down one step"><span aria-hidden="true">−</span></button>`
      + `<div class="vgt-knob" role="slider" tabindex="0" aria-label="Setting dial" aria-valuemin="${LO}" aria-valuemax="${HI}" aria-describedby="vgt-goal-${uid}">${dialSVG(uid)}</div>`
      + `<button type="button" class="vgt-step" data-step="1" aria-label="Turn up one step"><span aria-hidden="true">+</span></button></div>`
      + `<button type="button" class="vgt-lock">Lock it in</button></div></div>`
      + `<p class="vgt-feedback" role="status" aria-live="polite"></p>`;
    host.appendChild(box);
    const $ = s => box.querySelector(s), knob = $('.vgt-knob'), lock = $('.vgt-lock'), feedback = $('.vgt-feedback'), steps = [...box.querySelectorAll('.vgt-step')];
    const rot = $('.vgt-rot'), fill = $('.vgt-fill'), num = $('.vgt-num'), picBox = $('[data-vgt-pic]'), setupBox = $('[data-vgt-setup]'), triesBox = $('[data-vgt-tries]');
    let t = p.start, used = 0, done = false, gone = false, lastTap = 0, hold = 0, holdRun = 0, skipClick = false;
    const timers = new Set(), later = (fn, ms) => { const h = setTimeout(() => { timers.delete(h); fn(); }, ms); timers.add(h); return h; };
    const feel = (sound, buzz) => { try { if (W.VGFeel) { if (sound) W.VGFeel.play(sound); if (buzz) W.VGFeel.buzz(buzz); } } catch (e) { /* silence is fine */ } };
    /* Who sounds the result: a host that passes onDone plays its own (VGFeel.hit, a boss's hurt), so by default the
       panel then plays only the dial ticks and a miss that leaves a try; feel: 'all' or 'turn' says so outright. */
    const ownResult = opts.feel === 'all' || (opts.feel !== 'turn' && typeof opts.onDone !== 'function');
    const at = n => n < 0 ? '−' + Math.abs(n) : String(n);

    function draw(reveal) {
      const row = p.rows[t - LO], a = angle(t);
      rot.style.transform = `rotate(${a}deg)`; fill.style.strokeDashoffset = String(100 - (t - LO) / (HI - LO) * 100);
      num.textContent = at(t);
      knob.setAttribute('aria-valuenow', String(t));
      const setup = [words(row.r.setup), opts.prompt ? words(row.r.prompt) : ''].filter(Boolean).join(' '); setupBox.innerHTML = setup ? math(setup) : '';
      let say = '';
      if (picBox) { const d = picture(realm, id, row, reveal); picBox.innerHTML = d ? d.svg : ''; say = d ? d.say : ''; }
      else { const h = reveal ? 4 : signal(p, t); box.querySelectorAll('[data-heat]').forEach(i => i.classList.toggle('on', Number(i.dataset.heat) <= h)); box.querySelector('[data-vgt-meter]').dataset.level = String(h); $('[data-vgt-heat]').textContent = reveal ? (box.classList.contains('vgt-won') ? 'Found it' : 'This one') : HEAT[h]; say = (setup ? setup + ' ' : '') + (reveal ? '' : HEAT[h] + '.'); }
      knob.setAttribute('aria-valuetext', `Setting ${t}. ${spoken(say)}`.trim());
      const left = total - used; triesBox.textContent = done ? '' : `${left} ${left === 1 ? 'try' : 'tries'} left`;
    }
    function turn(to, quiet) {
      if (done) return; const n = clamp(to); if (n === t) return; t = n; draw(false);
      const now = Date.now(); if (!quiet && now - lastTap > 70) { lastTap = now; feel('tap'); }
    }
    function finish(ok) {
      done = true; box.classList.add(ok ? 'vgt-won' : 'vgt-lost'); knob.setAttribute('aria-disabled', 'true'); steps.forEach(b => { b.disabled = true; });
      /* The lock button keeps focus (a disabled button would drop it to the page) and says how it ended. */
      lock.setAttribute('aria-disabled', 'true'); lock.textContent = ok ? 'Locked in' : 'Answer shown';
      draw(true);
      if (typeof opts.onDone === 'function') { try { opts.onDone({ ok, tries: used, goal: p.goal, label: p.label, setting: t, answer: ok ? t : p.answer }); } catch (e) { /* the host's own error */ } }
    }
    function lockIn() {
      if (done) return; used++;
      if (accepts(p, t)) { feedback.innerHTML = `<b>Spot on!</b> Setting ${at(t)} gives ${math(label)} = ${esc(p.shown)}.`; if (ownResult) feel('right', 'right'); finish(true); return; }
      const over = p.rows[t - LO].target > p.goal, left = total - used;
      if (left > 0 || ownResult) feel('miss', 'miss');
      box.classList.remove('vgt-miss'); void box.offsetWidth; box.classList.add('vgt-miss'); later(() => box.classList.remove('vgt-miss'), 500);
      if (left > 0 && typeof opts.onMiss === 'function') { try { opts.onMiss({ tries: used, left }); } catch (e) { /* the host's own error */ } }
      if (left > 0) { feedback.innerHTML = `Not yet. That setting gives ${over ? 'more' : 'less'} than ${esc(p.shown)}. ${left} ${left === 1 ? 'try' : 'tries'} left.`; draw(false); return; }
      const right = nearest(p, t); t = right;
      feedback.innerHTML = `The right setting was <b>${at(right)}</b>. It gives ${math(label)} = ${esc(p.shown)}.`;
      finish(false);
    }

    /* Turning: drag anywhere on the dial (the angle picks the setting), the − / + buttons (hold to repeat), the keys. */
    let dragging = false;
    function fromPointer(e, first) {
      const r = knob.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < r.width * .16) return;
      const deg = Math.atan2(dx, -dy) * 180 / Math.PI;
      if (Math.abs(deg) > SWEEP) { if (first) return; turn(t < 0 ? LO : HI); return; }
      turn(LO + Math.round((deg + SWEEP) / STEP));
    }
    const on = (el, type, fn, o) => { el.addEventListener(type, fn, o); return () => el.removeEventListener(type, fn, o); };
    const offs = [
      on(knob, 'pointerdown', e => { if (done || (e.button !== undefined && e.button !== 0)) return; dragging = true; try { knob.setPointerCapture(e.pointerId); } catch (x) { /* older engines */ } knob.focus({ preventScroll: true }); fromPointer(e, true); e.preventDefault(); }),
      on(knob, 'pointermove', e => { if (dragging) fromPointer(e, false); }),
      on(knob, 'pointerup', () => { dragging = false; }),
      on(knob, 'pointercancel', () => { dragging = false; }),
      on(knob, 'keydown', e => {
        if (done) return; const k = e.key, move = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[k];
        if (move) turn(t + move); else if (k === 'Home') turn(LO); else if (k === 'End') turn(HI); else return;
        e.preventDefault();
      }),
      on(lock, 'click', lockIn),
    ];
    const stopHold = () => { clearTimeout(hold); clearInterval(holdRun); hold = holdRun = 0; };
    steps.forEach(b => {
      const d = Number(b.dataset.step);
      offs.push(on(b, 'click', e => { if (skipClick && e.detail !== 0) { skipClick = false; return; } skipClick = false; turn(t + d); }));
      offs.push(on(b, 'pointerdown', () => { stopHold(); skipClick = false; hold = setTimeout(() => { skipClick = true; holdRun = setInterval(() => { if (done || t + d < LO || t + d > HI) return stopHold(); turn(t + d); }, 110); turn(t + d); }, 420); }));
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(type => offs.push(on(b, type, stopHold)));
    });
    draw(false);
    /* The panel opens because the player asked for it (a bonus button, a boss shield), so the dial takes the focus. */
    if (opts.focus !== false) { try { if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' }); knob.focus({ preventScroll: true }); } catch (e) { /* no focus on this page */ } }
    feedback.textContent = hasPic ? 'Watch the picture as you turn. Lock it in when you are sure.' : 'Turn and watch the meter, then work out the exact setting.';
    return {
      destroy() { if (gone) return; gone = true; done = true; stopHold(); timers.forEach(clearTimeout); timers.clear(); offs.forEach(f => f()); if (box.parentNode) box.parentNode.removeChild(box); },
      get state() { return { setting: t, used, done, goal: p.goal, answer: p.answer }; },
    };
  }

  root.VGTune = { can, mount, plan, accepts, signal, nearest, format, heat: HEAT.slice() };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.VGTune;
})(typeof window !== 'undefined' ? window : globalThis);
