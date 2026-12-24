/* Concept pictures (2.12): one small flat drawing per learn mission, for the realms without a 3D bench.
   concept-lab.js shows it above the slider and app.js shows one in the lesson. docs/PICTURES.md is the author's guide.

   VGPics.register(realmId, { q01: (t, v, on) => spec, ... })
     t    the bench slider, -10 to 10 (the same t as EXPERIMENTS[id](t), so the picture shows the same numbers)
     v    the numbers of the model's values, in order; v[0] is the one the player predicts
     on   false before the player checks (never write v[0] as text then), true afterwards
   VGPics.has(realmId, id) · VGPics.draw(realmId, id, t, values, on) -> { svg, say } or null
   VGPics.registerProblem(realmId, { q01: (p, q) => spec or null, ... }): the picture on the question card, with the question's own numbers
     p    the generator's params of the question on screen (what MISSION_GEN[id].build received)
     q    the built mission ({ prompt, answer, ... }); never print an answer
   VGPics.problem(realmId, id, params, mission) -> { svg, say } or null (none registered, null, an error, a broken drawing)
   VGPics.render(spec) -> { svg, say } or null: a bare spec with nothing registered (the pictures of the voyages)

   A spec is plain data (types: plot, draw, line, cols, bars, table, net, venn, dots, or { stack: [...] }), plus
   say: one plain sentence about what is on screen. Every function here is pure: text in, SVG text out. No page access. */
(function (root) {
  'use strict';
  const W = 340, BG = '#10232b', INK = '#e6eede', SOFT = '#9fb6b2', GRID = '#22393f', AXIS = '#5d7a7e';
  const COLORS = { lime: '#c9ee74', cyan: '#66d7d0', amber: '#ffbf5e', violet: '#b69cff', red: '#ff9a8a', muted: '#7f9a98', ink: INK, grid: '#36535a' };
  const CYCLE = ['lime', 'cyan', 'amber', 'violet', 'red'];
  const col = (c, d) => COLORS[c] || (/^#[0-9a-f]{6}$/i.test(c || '') ? c : COLORS[d || 'lime']);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ok = n => typeof n === 'number' && Number.isFinite(n);
  const r1 = n => String(Math.round(n * 10) / 10);
  const num = n => { const x = Number(Number(n).toPrecision(6)); return String(Object.is(x, -0) ? 0 : x).replace('-', '−'); };
  /* A safe guess of a text's width: the page font is not known here. */
  const wide = (s, size) => { let w = 0; for (const ch of String(s)) w += /[ilj.,'|:;!() ]/.test(ch) ? .32 : /[mwMW—]/.test(ch) ? .86 : /[A-Z]/.test(ch) ? .68 : .55; return w * size; };
  /* The middle of a tick name, moved in just enough to keep the whole name inside the picture. */
  const fit = (x, s, size) => { const w = wide(s, size) / 2; return Math.max(2 + w, Math.min(W - 2 - w, x)); };

  function ticks(a, b, want) {
    const raw = (b - a) / Math.max(1, want), p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(k => k * p).find(s => s >= raw * .999) || 10 * p;
    const out = []; for (let x = Math.ceil(a / step - 1e-9) * step; x <= b + step * 1e-9; x += step) out.push(Math.abs(x) < step * 1e-6 ? 0 : Number(x.toPrecision(10)));
    return out;
  }

  /* One panel: shapes go into `out`, text waits in `labels` and is placed last, where it covers the least. */
  function panel(h) { return { h, out: [], labels: [], blocks: [] }; }
  const text = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${o.size || 13}" fill="${col(o.color, 'ink')}" text-anchor="${o.anchor || 'start'}"${o.bold ? ' font-weight="700"' : ''}${o.halo === false ? '' : ` stroke="${BG}" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round"`}>${esc(s)}</text>`;
  function fixed(P, x, y, s, o = {}) {
    const size = o.size || 13, w = wide(s, size), left = o.anchor === 'middle' ? x - w / 2 : o.anchor === 'end' ? x - w : x;
    P.out.push(text(x, y, s, o)); P.blocks.push({ x: left, y: y - size * .85, w, h: size * 1.1, s: String(s), tick: !!o.tick, cell: !!o.cell });
  }
  const label = (P, x, y, s, o = {}) => { if (s !== undefined && s !== null && s !== '') P.labels.push({ x, y, s: String(s), o }); };
  const over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  function place(P) {
    for (const l of P.labels) {
      const size = l.o.size || 13, w = wide(l.s, size), h = size * 1.1, gap = l.o.gap ?? 8; let best = null;
      const spots = l.o.center ? [[-w / 2, -h / 2], [-w / 2, -h - 4], [-w / 2, 4]] : [[gap, -h - 2], [-w - gap, -h - 2], [gap, 3], [-w - gap, 3], [-w / 2, -h - gap], [-w / 2, gap], [gap, -h / 2], [-w - gap, -h / 2], [gap, -2 * h - 6], [-w - gap, -2 * h - 6], [gap, h + 6], [-w - gap, h + 6], [-w / 2, -2.3 * h - gap], [-w / 2, 1.3 * h + gap]];
      spots.forEach(([dx, dy], i) => {
        const b = { x: Math.min(W - w - 3, Math.max(3, l.x + dx)), y: Math.min(P.h - h - 1, Math.max(1, l.y + dy)), w, h };
        let cost = i * .6 + (Math.abs(b.x - l.x - dx) + Math.abs(b.y - l.y - dy)) * 1.5;
        for (const o of P.blocks) cost += over(b, o) * (o.soft ? .35 : 4);
        if (!best || cost < best.cost) best = { ...b, cost };
      });
      P.out.push(text(best.x, best.y + size * .88, l.s, { ...l.o, anchor: 'start' }));
      P.blocks.push({ x: best.x, y: best.y, w, h, s: l.s });
    }
    P.labels = [];
  }
  const dash = o => o.dash ? ` stroke-dasharray="${o.dash === true ? '5 4' : esc(o.dash)}"` : '';
  function arrowHead(x1, y1, x2, y2, c) {
    if (Math.hypot(x2 - x1, y2 - y1) < .5) return '';   // no movement, no arrowhead
    const a = Math.atan2(y2 - y1, x2 - x1), s = 9, p = k => `${r1(x2 - s * Math.cos(a + k))},${r1(y2 - s * Math.sin(a + k))}`;
    return `<polygon points="${r1(x2)},${r1(y2)} ${p(.42)} ${p(-.42)}" fill="${c}"/>`;
  }
  const soften = (P, x1, y1, x2, y2) => { const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 14)); for (let i = 0; i <= n; i++) P.blocks.push({ x: x1 + (x2 - x1) * i / n - 5, y: y1 + (y2 - y1) * i / n - 5, w: 10, h: 10, soft: true }); };

  let clips = 0;
  /* plot: axes, ticks, functions. draw: the same items on an empty sheet with equal scales (shapes, angles, plans). */
  function plot(s) {
    const axes = s.type !== 'draw', items = s.items || [], N = 160;
    let [x0, x1] = s.x || [0, 1], y0, y1;
    const xsOf = it => [it.from ?? x0, it.to ?? x1];
    if (s.y) [y0, y1] = s.y; else {
      const ys = axes ? [0] : [], add = y => { if (ok(y)) ys.push(y); };
      for (const it of items) {
        if (typeof it.fn === 'function' || typeof it.area === 'function') { const f = it.fn || it.area, [a, b] = xsOf(it); for (let i = 0; i <= N; i++) add(f(a + (b - a) * i / N)); }
        if (it.pt) add(it.pt[1]); if (it.seg) { add(it.seg[1]); add(it.seg[3]); } if (it.poly) it.poly.forEach(p => add(p[1])); if (it.rects) it.rects.forEach(r => { add(r[2]); add(r[3]); });
        if (it.text) add(it.text[1]); if (it.circle) { add(it.circle[1] + it.circle[2]); add(it.circle[1] - it.circle[2]); } if (ok(it.hline)) add(it.hline);
      }
      y0 = Math.min(...ys); y1 = Math.max(...ys); if (!(y1 > y0)) { y0 -= 1; y1 += 1; } const pad = (y1 - y0) * .08; if (y0 < 0 || !axes) y0 -= pad; y1 += pad;
    }
    const yT = axes ? s.yticks || ticks(y0, y1, 4).map(t => [t, num(t)]) : [], L = axes ? Math.max(26, 10 + Math.max(0, ...yT.map(t => wide(t[1], 11)))) : 8, R = axes ? 12 : 8, T = axes && s.ylabel ? 22 : 10, B = axes ? (s.xlabel ? 36 : 22) : 8;
    const iw = W - L - R, ih = s.h ? s.h - T - B : axes ? 170 : Math.min(250, Math.max(90, iw * (y1 - y0) / (x1 - x0))), P = panel(T + ih + B);
    let kx = iw / (x1 - x0), ky = ih / (y1 - y0), ox = L, oy = T;
    if (!axes || s.equal) { const k = Math.min(kx, ky); ox = L + (iw - k * (x1 - x0)) / 2; oy = T + (ih - k * (y1 - y0)) / 2; kx = ky = k; }
    const X = x => ox + (x - x0) * kx, Y = y => oy + (y1 - y) * ky, id = 'vgp' + (++clips);
    if (axes) {
      for (const [t, name] of yT) { P.out.push(`<line x1="${L}" x2="${W - R}" y1="${r1(Y(t))}" y2="${r1(Y(t))}" stroke="${GRID}"/>`); fixed(P, L - 5, Y(t) + 4, name, { size: 11, anchor: 'end', color: 'muted', halo: false, tick: true }); }
      const xT = s.xticks || ticks(x0, x1, 6).map(t => [t, num(t)]);
      for (const [t, name] of xT) { P.out.push(`<line y1="${T}" y2="${T + ih}" x1="${r1(X(t))}" x2="${r1(X(t))}" stroke="${GRID}"/>`); fixed(P, fit(X(t), name, 11), T + ih + 14, name, { size: 11, anchor: 'middle', color: 'muted', halo: false, tick: true }); }
      if (y0 <= 0 && y1 >= 0) P.out.push(`<line x1="${L}" x2="${W - R}" y1="${r1(Y(0))}" y2="${r1(Y(0))}" stroke="${AXIS}" stroke-width="1.5"/>`);
      if (x0 <= 0 && x1 >= 0) P.out.push(`<line y1="${T}" y2="${T + ih}" x1="${r1(X(0))}" x2="${r1(X(0))}" stroke="${AXIS}" stroke-width="1.5"/>`);
      if (s.xlabel) fixed(P, W - R, T + ih + 30, s.xlabel, { size: 12, anchor: 'end', color: 'muted', halo: false });
      if (s.ylabel) fixed(P, 4, 13, s.ylabel, { size: 12, color: 'muted', halo: false });
      P.out.push(`<clipPath id="${id}"><rect x="${L}" y="${T}" width="${r1(iw)}" height="${r1(ih)}"/></clipPath>`);
    }
    const clip = axes ? ` clip-path="url(#${id})"` : '', inside = (x, y) => !axes || (x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9);
    const trace = (f, a, b) => { let d = '', pen = false; for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N, y = f(x); if (!ok(y) || (axes && (y > y1 + (y1 - y0) * 3 || y < y0 - (y1 - y0) * 3))) { pen = false; continue; } d += (pen ? 'L' : 'M') + r1(X(x)) + ' ' + r1(Y(y)); pen = true; } return d; };
    items.forEach((it, i) => {
      const c = col(it.color, CYCLE[i % CYCLE.length]), w = it.width || 2.5;
      if (typeof it.area === 'function') {
        const [a, b] = xsOf(it), g = typeof it.base === 'function' ? it.base : () => it.base || 0, up = [], dn = [];
        for (let k = 0; k <= N; k++) { const x = a + (b - a) * k / N, y = it.area(x), z = g(x); if (ok(y) && ok(z)) { up.push(r1(X(x)) + ',' + r1(Y(y))); dn.unshift(r1(X(x)) + ',' + r1(Y(z))); } }
        P.out.push(`<polygon points="${up.concat(dn).join(' ')}" fill="${c}" fill-opacity=".28"${clip}/>`); const m = (a + b) / 2; label(P, X(m), Y((it.area(m) + g(m)) / 2), it.label, { color: it.ink || 'ink', center: true });
      }
      if (it.rects) it.rects.forEach(([a, b, h, z = 0]) => P.out.push(`<rect x="${r1(X(a))}" y="${r1(Y(Math.max(h, z)))}" width="${r1(Math.abs(X(b) - X(a)))}" height="${r1(Math.abs(Y(h) - Y(z)))}" fill="${c}" fill-opacity="${it.fill ?? .28}" stroke="${c}"${clip}/>`));
      if (it.poly) P.out.push(`<polygon points="${it.poly.map(p => r1(X(p[0])) + ',' + r1(Y(p[1]))).join(' ')}" fill="${c}" fill-opacity="${it.fill === false ? 0 : it.fill ?? .25}" stroke="${c}" stroke-width="${it.width || 2}"${dash(it)}${clip}/>`);
      if (typeof it.fn === 'function') {
        const [a, b] = xsOf(it); P.out.push(`<path d="${trace(it.fn, a, b)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash(it)}${clip}/>`);
        for (let k = 0; k <= 24; k++) { const x = a + (b - a) * k / 24, y = it.fn(x); if (ok(y) && inside(x, y)) P.blocks.push({ x: X(x) - 5, y: Y(y) - 5, w: 10, h: 10, soft: true }); }
        if (it.label) { let x = it.at ?? a + (b - a) * .8; for (let k = 0; k < 20 && !(ok(it.fn(x)) && inside(x, it.fn(x))); k++) x = a + (b - a) * ((k * 7) % 20) / 20; const y = it.fn(x); label(P, X(x), Y(ok(y) ? Math.min(y1, Math.max(y0, y)) : y1), it.label, { color: it.color || CYCLE[i % 5] }); }
      }
      if (it.circle) { const [x, y, r] = it.circle; P.out.push(`<circle cx="${r1(X(x))}" cy="${r1(Y(y))}" r="${r1(r * kx)}" fill="${c}" fill-opacity="${it.fill ?? .15}" stroke="${c}" stroke-width="${it.width || 2}"${dash(it)}/>`); label(P, X(x), Y(y), it.label, { color: it.ink || 'ink', center: true }); }
      if (it.seg) { const [a, b, p, q] = [X(it.seg[0]), Y(it.seg[1]), X(it.seg[2]), Y(it.seg[3])]; P.out.push(`<line x1="${r1(a)}" y1="${r1(b)}" x2="${r1(p)}" y2="${r1(q)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash(it)}${it.arrow ? '' : clip}/>`); if (it.arrow) P.out.push(arrowHead(a, b, p, q, c)); if (it.arrow === 'both') P.out.push(arrowHead(p, q, a, b, c)); soften(P, a, b, p, q); label(P, (a + p) / 2, (b + q) / 2, it.label, { color: it.color || CYCLE[i % 5] }); }
      if (ok(it.vline)) { P.out.push(`<line x1="${r1(X(it.vline))}" x2="${r1(X(it.vline))}" y1="${T}" y2="${r1(T + ih)}" stroke="${c}" stroke-width="${it.width || 1.8}" stroke-dasharray="${it.dash === false ? 'none' : '5 4'}"/>`); label(P, X(it.vline), T + 14, it.label, { color: it.color || CYCLE[i % 5] }); }
      if (ok(it.hline)) { P.out.push(`<line x1="${L}" x2="${W - R}" y1="${r1(Y(it.hline))}" y2="${r1(Y(it.hline))}" stroke="${c}" stroke-width="${it.width || 1.8}" stroke-dasharray="${it.dash === false ? 'none' : '5 4'}"/>`); label(P, W - R - 6, Y(it.hline), it.label, { color: it.color || CYCLE[i % 5] }); }
      if (it.pt) { const x = X(it.pt[0]), y = Y(it.pt[1]); if (inside(it.pt[0], it.pt[1])) { P.out.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${it.r || 5}" fill="${it.open ? BG : c}" stroke="${c}" stroke-width="2"/>`); P.blocks.push({ x: x - 7, y: y - 7, w: 14, h: 14 }); label(P, x, y, it.label, { color: it.color || CYCLE[i % 5] }); } }
      if (it.text) label(P, X(it.text[0]), Y(it.text[1]), it.label, { color: it.color || 'ink', size: it.size, center: true });
    });
    return P;
  }

  /* line: a number line with marks, hops above it and spans on it. */
  function line(s) {
    const P = panel(s.hops && s.hops.length ? 118 : 76), y = P.h - 30, a = s.from, b = s.to, X = x => 18 + (x - a) / (b - a) * (W - 36);
    P.out.push(`<line x1="8" x2="${W - 8}" y1="${y}" y2="${y}" stroke="${AXIS}" stroke-width="2"/>`);
    const named = (s.ticks || []).map(t => Array.isArray(t) ? t : [t, num(t)]);   // ticks: only these places are marked
    named.forEach(([x, name]) => { P.out.push(`<line x1="${r1(X(x))}" x2="${r1(X(x))}" y1="${y - 5}" y2="${y + 5}" stroke="${AXIS}"/>`); if (name !== '') fixed(P, fit(X(x), name, 11), y + 19, name, { size: 11, anchor: 'middle', color: 'muted', halo: false, tick: true }); });
    if (!s.ticks) {
      const step = s.step || ticks(a, b, 8).reduce((m, t, i, A) => i ? Math.min(m, t - A[i - 1]) : m, b - a), list = []; for (let x = Math.ceil(a / step - 1e-9) * step; x <= b + step * 1e-6; x += step) list.push(Number(x.toPrecision(10)));
      const every = Math.max(1, Math.ceil(list.length * (Math.max(...list.map(x => wide(num(x), 11))) + 6) / (W - 36)));
      const zero = Math.max(0, list.findIndex(x => Math.abs(x) < step * 1e-6));
      list.forEach((x, i) => { P.out.push(`<line x1="${r1(X(x))}" x2="${r1(X(x))}" y1="${y - 5}" y2="${y + 5}" stroke="${AXIS}"/>`); if ((i - zero) % every === 0) fixed(P, X(x), y + 19, num(x), { size: 11, anchor: 'middle', color: 'muted', halo: false, tick: true }); });
    }
    (s.spans || []).forEach((sp, i) => { const c = col(sp.color, CYCLE[i % 5]), p = X(Math.max(a, sp.from ?? a)), q = X(Math.min(b, sp.to ?? b)); P.out.push(`<line x1="${r1(p)}" x2="${r1(q)}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="7" stroke-opacity=".6" stroke-linecap="round"/>`); label(P, (p + q) / 2, y - 12, sp.label, { color: sp.color || CYCLE[i % 5], center: true }); });
    (s.hops || []).forEach((h, i) => { const c = col(h.color, CYCLE[i % 5]), p = X(h.from), q = X(h.to), up = Math.min(46, 16 + Math.abs(q - p) * .35); P.out.push(`<path d="M${r1(p)} ${y - 7}Q${r1((p + q) / 2)} ${r1(y - 7 - 2 * up)} ${r1(q)} ${y - 7}" fill="none" stroke="${c}" stroke-width="2.2"/>`); P.out.push(arrowHead((p + q) / 2, y - 7 - 2 * up, q, y - 7, c)); label(P, (p + q) / 2, y - 14 - up, h.label, { color: h.color || CYCLE[i % 5], center: true }); });
    (s.marks || []).forEach((m, i) => { const c = col(m.color, CYCLE[i % 5]), x = X(m.at); P.out.push(`<circle cx="${r1(x)}" cy="${y}" r="5.5" fill="${m.open ? BG : c}" stroke="${c}" stroke-width="2"/>`); P.blocks.push({ x: x - 7, y: y - 7, w: 14, h: 14 }); label(P, x, y, m.label, { color: m.color || CYCLE[i % 5] }); });
    return P;
  }

  /* cols: upright columns. bars: lying bars, for long names. rows: [name, value, color, text shown instead of the value ('' for none)] */
  const shown = r => r[3] !== undefined ? String(r[3]) : num(r[1]);
  function cols(s) {
    const rows = s.rows, n = rows.length, P = panel(s.h || 190), T = 22, B = rows.some(r => r[1] < 0) ? 40 : 24, ih = P.h - T - B, hi = Math.max(s.max || 0, ...rows.map(r => r[1]), 0), lo = Math.min(0, ...rows.map(r => r[1])), k = ih / ((hi - lo) || 1), y0 = T + hi * k, cw = (W - 16) / n, size = Math.max(9, Math.min(12, ...rows.map(r => 12 * (cw - 3) / Math.max(1, wide(r[0], 12)))));
    const big = Math.max(8, Math.min(13, ...rows.map(r => 13 * (cw - 1) / Math.max(1, wide(shown(r), 13)))));
    rows.forEach((r, i) => { const c = col(r[2], 'cyan'), x = 8 + i * cw, h = Math.abs(r[1]) * k, y = r[1] >= 0 ? y0 - h : y0; P.out.push(`<rect x="${r1(x + cw * .12)}" y="${r1(y)}" width="${r1(cw * .76)}" height="${r1(Math.max(h, 1))}" rx="2" fill="${c}" fill-opacity=".75"/>`); if (shown(r)) fixed(P, x + cw / 2, r[1] >= 0 ? y - 5 : Math.min(P.h - 26, y + h + 13), shown(r), { size: big, anchor: 'middle', halo: false }); fixed(P, x + cw / 2, P.h - 7, r[0], { size, anchor: 'middle', color: 'muted', halo: false }); });
    P.out.push(`<line x1="8" x2="${W - 8}" y1="${r1(y0)}" y2="${r1(y0)}" stroke="${AXIS}" stroke-width="1.5"/>`);
    if (ok(s.mark)) { const y = y0 - s.mark * k; P.out.push(`<line x1="8" x2="${W - 8}" y1="${r1(y)}" y2="${r1(y)}" stroke="${COLORS.amber}" stroke-width="1.8" stroke-dasharray="5 4"/>`); label(P, W - 14, y, s.markLabel, { color: 'amber' }); }
    return P;
  }
  function bars(s) {
    const rows = s.rows, P = panel(rows.length * 44 + 6), hi = Math.max(s.max || 0, ...rows.map(r => Math.abs(r[1])), 1e-9), neg = rows.some(r => r[1] < 0), room = Math.max(...rows.map(r => wide(shown(r), 13))) + 10, full = (W - 16 - room) / (neg ? 2 : 1), z = neg ? 8 + room / 2 + full : 8;
    rows.forEach((r, i) => { const c = col(r[2], CYCLE[i % 5]), y = i * 44 + 4, w = Math.max(1.5, Math.abs(r[1]) / hi * full); fixed(P, 8, y + 12, r[0], { size: 12, color: 'muted', halo: false }); P.out.push(`<rect x="${r1(r[1] < 0 ? z - w : z)}" y="${y + 18}" width="${r1(w)}" height="18" rx="3" fill="${c}" fill-opacity=".8"/>`); if (shown(r)) fixed(P, r[1] < 0 ? z - w - 5 : z + w + 5, y + 32, shown(r), { size: 13, anchor: r[1] < 0 ? 'end' : 'start', halo: false }); });
    if (neg) P.out.push(`<line x1="${r1(z)}" x2="${r1(z)}" y1="18" y2="${P.h - 4}" stroke="${AXIS}"/>`);
    return P;
  }

  /* table: truth tables, matrices, layouts. A cell is text or { s, color, fill }. */
  function table(s) {
    const cell = c => c !== null && typeof c === 'object' ? c : { s: c }, all = (s.head ? [s.head] : []).concat(s.rows).map(r => r.map(cell)), n = Math.max(...all.map(r => r.length));
    let size = s.size || 14; const need = z => Array.from({ length: n }, (_, j) => Math.max(z * 1.5, ...all.map(r => wide(r[j]?.s ?? '', z) + z * .9)));
    while (size > 8 && need(size).reduce((a, b) => a + b, 0) > W - 12) size -= .5;
    const ws = need(size), sum = ws.reduce((a, b) => a + b, 0), k = s.fit === false ? 1 : Math.min(1.8, (W - 12) / sum), cw = ws.map(w => w * k), rh = Math.round(size * 1.9), P = panel(all.length * rh + 12), x0 = (W - cw.reduce((a, b) => a + b, 0)) / 2;
    all.forEach((r, i) => { let x = x0; r.forEach((c, j) => { const head = !!s.head && i === 0, y = 6 + i * rh; P.out.push(`<rect x="${r1(x)}" y="${y}" width="${r1(cw[j])}" height="${rh}" fill="${c.fill ? col(c.fill) : head ? '#1b343c' : BG}" fill-opacity="${c.fill ? .26 : 1}" stroke="#36535a"/>`); if (c.s !== undefined && c.s !== null && c.s !== '') fixed(P, x + cw[j] / 2, y + rh / 2 + size * .36, c.s, { size, anchor: 'middle', color: c.color || (head ? 'muted' : 'ink'), halo: false, bold: !!c.fill, cell: true }); x += cw[j]; }); });
    return P;
  }

  /* net: nodes { name: [x, y, text?, color?] } and edges [a, b, { label, color, arrow, width, dash, bend }]; any units, y up. */
  function net(s) {
    const ids = Object.keys(s.nodes), xs = ids.map(i => s.nodes[i][0]), ys = ids.map(i => s.nodes[i][1]), ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys), pad = 28, iw = W - 2 * pad, h = s.h || Math.min(250, Math.max(80, 2 * pad + iw * ((by - ay) || .3) / ((bx - ax) || 1))), k = Math.min(iw / ((bx - ax) || 1), (h - 2 * pad) / ((by - ay) || 1)), P = panel(h), ox = (W - k * (bx - ax)) / 2, oy = (h - k * (by - ay)) / 2;
    const at = i => { if (!s.nodes[i]) throw Error('net: no node ' + i); return [ox + (s.nodes[i][0] - ax) * k, oy + (by - s.nodes[i][1]) * k]; }, name = i => String(s.nodes[i][2] ?? i), R = i => name(i) === '' ? 5 : wide(name(i), 13) <= 24 ? 13 : 6;
    const tags = [];
    for (const [a, b, o = {}] of s.edges || []) {
      const c = col(o.color, 'muted'), w = o.width || 2, [x1, y1] = at(a), [x2, y2] = at(b);
      if (a === b) { P.out.push(`<circle cx="${r1(x1)}" cy="${r1(y1 - 20)}" r="11" fill="none" stroke="${c}" stroke-width="${w}"/>`); tags.push([x1, y1 - 34, o]); continue; }
      const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d, bend = (o.bend || 0) * d, mx = (x1 + x2) / 2 - uy * bend, my = (y1 + y2) / 2 + ux * bend, e = R(b) + 2, dx = x2 - mx, dy = y2 - my, q = Math.hypot(dx, dy) || 1, ex = o.arrow ? x2 - dx / q * e : x2, ey = o.arrow ? y2 - dy / q * e : y2;
      P.out.push(`<path d="M${r1(x1)} ${r1(y1)}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}" fill="none" stroke="${c}" stroke-width="${w}"${dash(o)}/>`); if (o.arrow) P.out.push(arrowHead(mx, my, ex, ey, c));
      const cx = (x1 + 2 * mx + x2) / 4, cy = (y1 + 2 * my + y2) / 4; soften(P, x1, y1, cx, cy); soften(P, cx, cy, x2, y2); tags.push([cx, cy, o]);
    }
    for (const i of ids) { const [x, y] = at(i), r = R(i), c = col(s.nodes[i][3], 'cyan'); P.out.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${r === 13 ? '#1b3a42' : c}" stroke="${c}" stroke-width="2"/>`); P.blocks.push({ x: x - r - 1, y: y - r - 1, w: 2 * r + 2, h: 2 * r + 2 }); if (r === 13) P.out.push(text(x, y + 4.5, name(i), { anchor: 'middle', halo: false })); }
    for (const i of ids) if (R(i) === 6) { const [x, y] = at(i); label(P, x, y, name(i), {}); }
    for (const [x, y, o] of tags) label(P, x, y, o.label, { color: o.ink || o.color || 'ink', gap: 4, size: 12 });
    return P;
  }

  /* venn: two or three overlapping circles in a box. in: { a, b, c, ab, ac, bc, abc, none } texts; shade: keys to fill. */
  function venn(s) {
    const three = s.sets.length > 2, P = panel(three ? 236 : 176), id = 'vgv' + (++clips), r = three ? 62 : 58, C = three ? [[132, 88], [208, 88], [170, 150]] : [[130, 92], [210, 92]], keys = three ? ['a', 'b', 'c'] : ['a', 'b'], shade = new Set(s.shade || []);
    P.out.push(`<rect x="5" y="5" width="${W - 10}" height="${P.h - 10}" rx="6" fill="${shade.has('none') ? COLORS.lime : 'none'}" fill-opacity=".25" stroke="${AXIS}"/>`);
    const circ = (i, extra) => `<circle cx="${C[i][0]}" cy="${C[i][1]}" r="${r}" ${extra}/>`;
    keys.forEach((_, i) => P.out.push(`<clipPath id="${id}${i}">${circ(i, '')}</clipPath>`));
    if (shade.has('none')) keys.forEach((_, i) => P.out.push(circ(i, `fill="${BG}"`)));
    for (const key of shade) if (key !== 'none') { const ins = keys.map((k, i) => key.includes(k) ? i : -1).filter(i => i >= 0), outs = keys.map((k, i) => key.includes(k) ? -1 : i).filter(i => i >= 0), m = id + 'm' + key;
      P.out.push(`<mask id="${m}"><rect width="${W}" height="${P.h}" fill="#fff"/>${outs.map(i => circ(i, 'fill="#000"')).join('')}</mask>`);
      let g = `<rect width="${W}" height="${P.h}" fill="${COLORS.lime}" fill-opacity=".38" mask="url(#${m})"/>`; for (const i of ins) g = `<g clip-path="url(#${id}${i})">${g}</g>`; P.out.push(g); }
    keys.forEach((_, i) => P.out.push(circ(i, `fill="none" stroke="${COLORS[CYCLE[i + 1]]}" stroke-width="2"`)));
    const spot = three ? { a: [104, 80], b: [236, 80], c: [170, 182], ab: [170, 68], ac: [134, 126], bc: [206, 126], abc: [170, 108], none: [34, 216] } : { a: [104, 92], b: [236, 92], ab: [170, 92], none: [34, 158] };
    for (const [k, t] of Object.entries(s.in || {})) if (spot[k] && t !== '') fixed(P, spot[k][0], spot[k][1] + 5, t, { anchor: 'middle', size: 14, halo: false });
    const names = three ? [[88, 22], [252, 22], [246, 206]] : [[100, 24], [240, 24]]; s.sets.forEach((t, i) => { const w = wide(t, 12) / 2; fixed(P, Math.min(W - 10 - w, Math.max(10 + w, names[i][0])), names[i][1], t, { anchor: 'middle', size: 12, color: CYCLE[i + 1], halo: false }); });
    return P;
  }

  /* dots: counted things in rows of `cols`; groups: [count, color, name]. open: hollow dots. */
  function dots(s) {
    const g = s.groups.map(x => [Math.max(0, Math.min(400, Math.round(x[0]))), x[1], x[2], x[3]]), n = g.reduce((a, x) => a + x[0], 0), c = s.cols || Math.ceil(Math.sqrt(n * 1.8)) || 1, d = Math.min(26, (W - 16) / c), rows = s.split ? g.reduce((a, x) => a + Math.ceil(x[0] / c), 0) : Math.ceil(n / c), names = g.filter(x => x[2]), P = panel(Math.max(d, rows * d) + 10 + names.length * 18 + (s.split ? (g.length - 1) * 6 : 0)), x0 = (W - Math.min(c, s.split ? c : Math.max(1, n)) * d) / 2;
    let i = 0, top = 5; g.forEach((x, j) => { const k = col(x[1], CYCLE[j % 5]); for (let q = 0; q < x[0]; q++, i++) { const m = s.split ? q : i; P.out.push(`<circle cx="${r1(x0 + (m % c + .5) * d)}" cy="${r1(top + (Math.floor(m / c) + .5) * d)}" r="${r1(d * .36)}" fill="${x[3] ? BG : k}" stroke="${k}" stroke-width="1.5"/>`); } if (s.split) top += Math.ceil(x[0] / c) * d + 6; });
    let y = P.h - names.length * 18 + 8; names.forEach(x => { const k = col(x[1], CYCLE[g.indexOf(x) % 5]); P.out.push(`<circle cx="14" cy="${r1(y - 4)}" r="5" fill="${x[3] ? BG : k}" stroke="${k}" stroke-width="1.5"/>`); fixed(P, 26, y, x[2], { size: 12, halo: false }); y += 18; });
    return P;
  }

  const TYPES = { plot, draw: plot, line, cols, bars, table, net, venn, dots };
  function build(spec) {
    const list = spec.stack || [spec], out = [], info = []; let h = 0;
    list.forEach(s => {
      const f = TYPES[s.type]; if (!f) throw Error('unknown picture type: ' + s.type);
      if (s.title) { const P = panel(20); fixed(P, 8, 15, s.title, { size: 12, color: 'muted', halo: false }); out.push(`<g transform="translate(0 ${r1(h)})">${P.out.join('')}</g>`); info.push({ P, h }); h += 20; }
      const P = f(s); place(P); out.push(`<g transform="translate(0 ${r1(h)})">${P.out.join('')}</g>`); info.push({ P, h }); h += P.h + 4;
    });
    return { svg: `<svg class="vgp" viewBox="0 0 ${W} ${r1(h)}" role="img" aria-label="${esc(spec.say)}" font-family="inherit"><rect width="${W}" height="${r1(h)}" rx="8" fill="${BG}"/>${out.join('')}</svg>`, say: String(spec.say || ''), info, width: W };
  }

  /* What is wrong with a finished drawing, or null. NaN, Infinity (authors write ∞) and [object ...] are always a mistake.
     "undefined" is a mistake in the shapes, and in words where a number belongs ("v = undefined", "undefined m/s",
     "(undefined, 2)"); as a plain word it is mathematics ("the slope is undefined at x = 2"). */
  const SLOT = /[=≈<>≤≥+−×÷·\/\d$-]\s*undefined|undefined([\w²³°%]|\s*[=≈<>≤≥+−×÷·\/]|\s+(m|s|kg|N|J|W|V|A|C|Hz|K|Pa|Ω|T|cm|mm|km|h|g)(?![\w]))|[([,]\s*undefined\s*,|,\s*undefined\s*[)\]]/;
  function broken(svg) {
    if (/NaN|Infinity|\[object/.test(svg)) return 'NaN, Infinity or [object] in the drawing';
    const words = [], keep = s => { words.push(s.replace(/&lt;/g, '<').replace(/&gt;/g, '>')); return ''; };
    const shapes = svg.replace(/ aria-label="([^"]*)"/g, (_, s) => keep(s)).replace(/(<text\b[^>]*>)([^<]*)/g, (_, tag, s) => tag + keep(s));
    if (/undefined/.test(shapes)) return 'undefined in the shapes';
    return words.some(s => SLOT.test(s)) ? 'undefined in place of a number' : null;
  }

  const REALMS = {}, PROBLEMS = {};
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const api = {
    register(realm, map) { REALMS[realm] = Object.assign(REALMS[realm] || {}, map); },
    has: (realm, id) => own(REALMS, realm) && own(REALMS[realm], id),
    /* Raises on a broken picture; the page goes through draw(), which then shows none. */
    make(realm, id, t, values, on) { return build(REALMS[realm][id](t, (values || []).map(x => Number(x[1])), !!on)); },
    draw(realm, id, t, values, on) { if (!api.has(realm, id)) return null; try { return api.make(realm, id, t, values, on); } catch (e) { return null; } },
    registerProblem(realm, map) { PROBLEMS[realm] = Object.assign(PROBLEMS[realm] || {}, map); },
    hasProblem: (realm, id) => own(PROBLEMS, realm) && own(PROBLEMS[realm], id),
    problemIds: realm => own(PROBLEMS, realm) ? Object.keys(PROBLEMS[realm]) : [],
    /* Raises on a broken picture, null when the author returns null; the page goes through problem(). */
    makeProblem(realm, id, params, mission) {
      const spec = PROBLEMS[realm][id](params, mission); if (!spec) return null;
      const d = build(spec); if (!d.say.trim()) throw Error('no say');
      const bad = broken(d.svg); if (bad) throw Error(bad);
      return d;
    },
    problem(realm, id, params, mission) { if (!params || !api.hasProblem(realm, id)) return null; try { return api.makeProblem(realm, id, params, mission); } catch (e) { return null; } },
    render(spec) { try { return build(spec); } catch (e) { return null; } },
    broken, num, colors: Object.keys(COLORS), types: Object.keys(TYPES),
  };
  root.VGPics = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
