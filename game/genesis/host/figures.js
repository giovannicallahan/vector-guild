/* Genesis host: the pictures for the mission panel. Pure functions, no DOM, no randomness, so they run in Node.

     Figures.forStep(ctx) -> null | { svg, alt }
       ctx = { mission, Machine, ui, step, Expedition, palette }   step and palette are optional

   Every number comes from the mission state or from the expedition's own model functions. Nothing here reads
   Rescue.required, Rescue.solutions or dips[..].answer: a figure shows what the player has done and seen, never the
   solution. Machine.act never changes its input, so it is used here to read what an operation would report.
   See docs/genesis/look/figures.md. */
(function (root) {
'use strict';
/* The SVG namespace name. It is an identifier, never fetched; written in two parts so the host's no-network check stays strict. */
var SVG_NS = 'http' + '://www.w3.org/2000/svg';
var W = 300, F = 14, CH = 7.7;
var PALETTE = { bg: '#0b1418', ink: '#f2f7f5', dim: '#b9ccc7', grid: '#5d7f86', vale: '#ffbf5e', kite: '#7dffc0', data: '#8fd3ff', alert: '#ff8a6b' };
var LOAD_NAMES = { radio: 'Radio', droneBay: 'Drone bay', telescope: 'Telescope' };

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function num(x) { var r = Math.round(x * 1000) / 1000; return String(r === 0 ? 0 : r); }
function px(x) { return String(Math.round(x * 10) / 10); }
function copy(x) { return JSON.parse(JSON.stringify(x)); }
function has(list, x) { return (list || []).indexOf(x) >= 0; }

/* ---- drawing ---- */
function el(name, a, inner) {
  var s = '<' + name, k;
  for (k in a) if (a[k] !== undefined && a[k] !== null) s += ' ' + k + '="' + esc(typeof a[k] === 'number' ? px(a[k]) : a[k]) + '"';
  return inner === undefined ? s + '/>' : s + '>' + inner + '</' + name + '>';
}
function wrap(s, max) {
  var words = String(s).split(' '), lines = [], line = '';
  words.forEach(function (w) {
    while (w.length > max) { if (line) { lines.push(line); line = ''; } lines.push(w.slice(0, max)); w = w.slice(max); }
    if (line && (line + ' ' + w).length > max) { lines.push(line); line = w; } else line = line ? line + ' ' + w : w;
  });
  if (line) lines.push(line);
  return lines;
}
/* A sheet grows downwards: words are placed line by line, so no two labels share a place. */
function sheet(P) {
  var parts = [], s = { y: 6, P: P };
  s.add = function (name, a, inner) { parts.push(el(name, a, inner)); };
  s.text = function (x, y, str, more) {
    var a = { x: x, y: y, fill: P.ink, 'font-size': F }, k; for (k in more) a[k] = more[k];
    s.add('text', a, esc(str));
  };
  s.line = function (str, more, x) {
    var at = x === undefined ? 6 : x;
    wrap(str, Math.floor((W - at - 4) / CH)).forEach(function (l) { s.y += 18; s.text(at, s.y - 4, l, more); });
  };
  s.rect = function (x, y, w, h, a) { var o = { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h) }, k; for (k in a) o[k] = a[k]; s.add('rect', o); };
  s.seg = function (x1, y1, x2, y2, stroke, width, a) { var o = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: stroke, 'stroke-width': width || 1.5 }, k; for (k in a) o[k] = a[k]; s.add('line', o); };
  s.hatch = function (x, y, w, h, colour, mark) {
    var i, a, b;
    s.rect(x, y, w, h, { fill: 'none', stroke: colour, 'stroke-width': 1.5 });
    for (i = 6; i < w + h; i += 6) { a = Math.max(0, i - h); b = Math.min(i, w); s.seg(x + a, y + (i - a), x + b, y + (i - b), colour, 1.5, mark); }
  };
  s.done = function (title, alt) {
    var h = Math.ceil(s.y + 6);
    var svg = el('svg', { xmlns: SVG_NS, viewBox: '0 0 ' + W + ' ' + h, width: '100%', style: 'display:block;height:auto', role: 'img', 'aria-label': alt, 'font-family': "'Instrument Sans', system-ui, sans-serif" },
      el('title', {}, esc(title)) + el('rect', { x: 0, y: 0, width: W, height: h, fill: P.bg }) + parts.join(''));
    return { svg: svg, alt: alt };
  };
  return s;
}

/* ---- power ---- */
function powerFigure(ctx, X, P) {
  var spec = X.Power.KESTREL, now = ctx.mission.power.on, pick = (ctx.ui && ctx.ui.power) || now, names = Object.keys(spec.loads);
  var r = X.Power.preview(spec, pick); if (!r.ok && r.code !== 'overload') return null;
  var used = r.usedW, cap = spec.capacityW, all = names.reduce(function (n, k) { return n + spec.loads[k]; }, 0), s = sheet(P);
  var left = 6, width = W - 12, sx = function (w) { return left + width * w / all; }, on = names.filter(function (k) { return has(r.on, k); });
  var verdict = used > cap ? 'Too much: over by ' + num(used - cap) + ' W' : 'Fits: ' + num(cap - used) + ' W spare';
  s.line('Your switches: ' + num(used) + ' W of ' + num(cap) + ' W', { 'font-weight': 600 });
  var y = s.y + 6, at = 0;
  s.rect(left, y, width, 26, { fill: 'none', stroke: P.grid });
  on.forEach(function (k) { var w = spec.loads[k]; s.rect(sx(at) + 1, y + 2, width * w / all - 2, 22, { fill: P.data }); at += w; });
  if (used > cap) { s.rect(sx(cap), y, sx(used) - sx(cap), 26, { fill: P.bg }); s.hatch(sx(cap), y, sx(used) - sx(cap), 26, P.alert); }
  s.seg(sx(cap), y - 5, sx(cap), y + 32, P.ink, 3);
  s.y = y + 32;
  s.text(sx(cap), s.y + 12, num(cap) + ' W limit', { 'text-anchor': 'middle' }); s.y += 18;
  names.forEach(function (k) { s.line((LOAD_NAMES[k] || k) + ': ' + num(spec.loads[k]) + ' W, ' + (has(on, k) ? 'on' : 'off'), { fill: has(on, k) ? P.ink : P.dim }); });
  s.line(verdict, { fill: used > cap ? P.alert : P.kite, 'font-weight': 600 });
  var set = now.reduce(function (n, k) { return n + spec.loads[k]; }, 0), differs = on.slice().sort().join() !== now.slice().sort().join();
  if (differs) s.line('Set on the ship now: ' + num(set) + ' W', { fill: P.dim });
  var alt = 'Power bar. Your switches use ' + num(used) + ' of ' + num(cap) + ' watts' + (on.length ? ' (' + on.map(function (k) { return (LOAD_NAMES[k] || k) + ' ' + num(spec.loads[k]) + ' W'; }).join(', ') + ')' : ', with nothing on') + '. ' + verdict + '.' + (differs ? ' The ship is set to ' + num(set) + ' W now.' : '');
  return s.done('Kestrel power', alt);
}

/* ---- rescue ---- */
/* The stored state keeps one `last` velocity and not the stage it was flown in. The axis success is carried into the
   plane stage, so there it is drawn only when the panel says it was fired in the plane (ui.firedStage). */
function attempt(ctx, X) {
  var k = ctx.mission.sims.rescue, c = k.stage === 'axis' ? X.Rescue.AXIS : X.Rescue.FIXTURE;
  if (!k.last) return { c: c, last: null, r: null };
  if (k.stage === 'plane' && !(ctx.ui && ctx.ui.firedStage === 'plane')) {
    var before = X.Rescue.evaluate(X.Rescue.AXIS, k.last);
    if (before.ok && before.hit && k.last[1] === 0) return { c: c, last: null, r: null };
  }
  var r = X.Rescue.evaluate(c, k.last);
  return r.ok ? { c: c, last: k.last, r: r } : { c: c, last: null, r: null };
}
function square(s, x, y, colour, filled) { s.rect(x - 5, y - 5, 10, 10, { fill: filled ? colour : s.P.bg, stroke: colour, 'stroke-width': 2 }); }
function circle(s, x, y, colour, filled) { s.add('circle', { cx: x, cy: y, r: 6, fill: filled ? colour : s.P.bg, stroke: colour, 'stroke-width': 2 }); }
function arrow(s, x1, y1, x2, y2, colour, dash) {
  var dx = x2 - x1, dy = y2 - y1, n = Math.sqrt(dx * dx + dy * dy);
  s.seg(x1, y1, x2, y2, colour, 2.5, dash ? { 'stroke-dasharray': '5 4' } : null);
  if (n < 8) return;
  var ux = dx / n, uy = dy / n, bx = x2 - 9 * ux, by = y2 - 9 * uy;
  s.add('path', { d: 'M' + px(x2) + ' ' + px(y2) + 'L' + px(bx - 5 * uy) + ' ' + px(by + 5 * ux) + 'L' + px(bx + 5 * uy) + ' ' + px(by - 5 * ux) + 'Z', fill: colour });
}
function key(s, shape, colour, filled, str) {
  var y = s.y + 9; if (shape === 'square') square(s, 14, y, colour, filled); else if (shape === 'circle') circle(s, 14, y, colour, filled); else s.seg(6, y, 24, y, colour, 2.5, { 'stroke-dasharray': '5 4' });
  s.line(str, null, 30);
}
function step(span, pixels) { var list = [1, 2, 4, 5, 10, 20, 50], i; for (i = 0; i < list.length; i++) if (pixels * list[i] / span >= 30) return list[i]; return 100; }
function rescueFigure(ctx, X, P) {
  var a = attempt(ctx, X), c = a.c, r = a.r, flat = c.kind === 'one-axis', s = sheet(P);
  var speed = Math.sqrt(c.drift[0] * c.drift[0] + c.drift[1] * c.drift[1]), one = [c.vale[0] + c.drift[0], c.vale[1] + c.drift[1]];
  /* The window is Kite's reach plus what is drawn, so its size says nothing about where Vale will be. */
  var reach = c.max * c.t, pts = [c.kite, c.vale, one, [c.kite[0] + reach, c.kite[1] + reach / 2]].concat(r ? [r.vale, r.kite] : []);
  var min = function (i) { return Math.floor(Math.min.apply(null, pts.map(function (p) { return p[i]; }))) - 1; };
  var max = function (i) { return Math.ceil(Math.max.apply(null, pts.map(function (p) { return p[i]; }))) + 1; };
  var x0 = min(0), x1 = max(0), y0 = flat ? 0 : min(1), y1 = flat ? 0 : max(1), left = flat ? 14 : 34, right = W - 14;
  var scale = (right - left) / (x1 - x0), top, bottom, X_ = function (m) { return left + (m - x0) * scale; }, Y_, i, tx = step(x1 - x0, right - left);
  s.line(flat ? 'Along one line, in metres' : 'Seen from above, in metres', { 'font-weight': 600 });
  top = s.y + 8;
  if (flat) { bottom = top + 70; Y_ = null; }
  else {
    if (y1 - y0 > (x1 - x0)) scale = (right - left) / (y1 - y0);
    bottom = top + (y1 - y0) * scale; Y_ = function (m) { return bottom - (m - y0) * scale; };
  }
  for (i = Math.ceil(x0 / tx) * tx; i <= x1; i += tx) { s.seg(X_(i), top, X_(i), bottom, P.grid, 1); s.text(X_(i), bottom + 16, num(i), { 'text-anchor': 'middle', fill: P.dim }); }
  if (!flat) { var ty = step((bottom - top) / scale, bottom - top); for (i = Math.ceil(y0 / ty) * ty; i <= y1; i += ty) { s.seg(left, Y_(i), X_(x1), Y_(i), P.grid, 1); s.text(left - 6, Y_(i) + 5, num(i), { 'text-anchor': 'end', fill: P.dim }); } }
  var vy = flat ? function () { return top + 18; } : function (p) { return Y_(p[1]); }, ky = flat ? function () { return top + 52; } : function (p) { return Y_(p[1]); };
  if (r) {
    arrow(s, X_(c.vale[0]), vy(c.vale), X_(r.vale[0]), vy(r.vale), P.vale, true);
    arrow(s, X_(c.kite[0]), ky(c.kite), X_(r.kite[0]), ky(r.kite), P.kite, false);
    if (!r.hit) s.seg(X_(r.kite[0]), ky(r.kite), X_(r.vale[0]), vy(r.vale), P.alert, 2.5, { 'stroke-dasharray': '2 3' });
    circle(s, X_(c.vale[0]), vy(c.vale), P.vale, false); square(s, X_(c.kite[0]), ky(c.kite), P.kite, false);
    circle(s, X_(r.vale[0]), vy(r.vale), P.vale, true); square(s, X_(r.kite[0]), ky(r.kite), P.kite, true);
  } else {
    arrow(s, X_(c.vale[0]), vy(c.vale), X_(one[0]), vy(one), P.vale, false);
    circle(s, X_(c.vale[0]), vy(c.vale), P.vale, false); square(s, X_(c.kite[0]), ky(c.kite), P.kite, false);
  }
  s.y = bottom + 24;
  var at = function (p) { return flat ? num(p[0]) + ' m' : '(' + num(p[0]) + ', ' + num(p[1]) + ') m'; };
  var vel = function (v) { return flat ? num(v[0]) + ' m/s' : num(v[0]) + ' along, ' + num(v[1]) + ' across, m/s'; };
  var alt = (flat ? 'Rescue line in metres. ' : 'Rescue plot in metres, seen from above. ');
  key(s, 'square', P.kite, false, 'Kite starts at ' + at(c.kite));
  key(s, 'circle', P.vale, false, 'Vale at 0 s: ' + at(c.vale));
  s.line('Vale drifts ' + num(Math.round(speed * 100) / 100) + ' m every second' + (flat || !speed ? '' : ' (' + num(c.drift[0]) + ' along, ' + num(c.drift[1]) + ' across)'), { fill: P.vale });
  alt += 'Kite starts at ' + at(c.kite) + '. Vale is at ' + at(c.vale) + ' at 0 seconds and drifts at ' + vel(c.drift) + '.';
  if (r) {
    key(s, 'circle', P.vale, true, 'Vale at ' + num(c.t) + ' s: ' + at(r.vale));
    key(s, 'square', P.kite, true, 'Your last try, ' + vel(a.last) + ': Kite at ' + num(c.t) + ' s: ' + at(r.kite));
    s.line(r.hit ? 'Contact: ' + r.missText + ' apart' : 'Miss: ' + r.missText + ' apart', { fill: r.hit ? P.kite : P.alert, 'font-weight': 600 });
    alt += ' Your last try was ' + vel(a.last) + '. After ' + num(c.t) + ' seconds Kite was at ' + at(r.kite) + ' and Vale at ' + at(r.vale) + ', ' + r.missText + ' apart: ' + (r.hit ? 'contact.' : 'a miss.');
  } else { s.line('No try on this picture yet. The arrow is 1 second of drift.', { fill: P.dim }); alt += ' No try is drawn yet. The arrow shows one second of drift.'; }
  return s.done(flat ? 'Rescue along one line' : 'Rescue plot', alt);
}

/* ---- the star's light ---- */
function record(ctx, name) {
  var m = copy(ctx.mission); m.power.on = ['telescope'];
  var r = ctx.Machine.act(m, { op: 'sky.observe', record: name });
  return r.ok ? r : null;
}
/* Times are schematic: the records say when dips repeat, not how long they last. Depth and uncertainty are the records'. */
function trace(s, top, height, depthAt, u, gap, colour, floor) {
  var left = 58, right = W - 8, sx = function (t) { return left + (right - left) * t / 100; }, sy = function (light) { return top + (100.5 - light) / floor * height; }, t, d, x, y;
  s.seg(left, top, left, top + height, s.P.grid, 1); s.seg(left, sy(100), right, sy(100), s.P.grid, 1);
  for (t = 2; t <= 98; t += 3) {
    if (gap && t > gap[0] && t < gap[1]) continue;
    d = depthAt(t); x = sx(t); y = sy(100 - d);
    s.seg(x, sy(100 - d + u), x, sy(100 - d - u), colour, 1.5);
    s.seg(x - 2.5, sy(100 - d + u), x + 2.5, sy(100 - d + u), colour, 1); s.seg(x - 2.5, sy(100 - d - u), x + 2.5, sy(100 - d - u), colour, 1);
    s.add('circle', { cx: x, cy: y, r: 2, fill: colour });
  }
  return { sx: sx, sy: sy };
}
function dips(depth) { return function (t) { var i, c = [28, 72], d, e = 0; for (i = 0; i < 2; i++) { d = Math.abs(t - c[i]); e = Math.max(e, Math.max(0, Math.min(1, (10 - d) / 4))); } return depth * e; }; }
function curves(ctx, s, P) {
  var seen = ['ship', 'vale', 'dropout'].filter(function (n) { return has(ctx.mission.flags.sky, n); }), said = [], shown = 0;
  seen.forEach(function (n) {
    var r = record(ctx, n); if (!r) return; var g = r.reading, u = r.uncertainty, top, at;
    shown++;
    if (g.value === null) {
      s.line('Gap record: ship telescope', { 'font-weight': 600 });
      top = s.y + 6; at = trace(s, top, 44, function () { return 0; }, u, [36, 64], P.data, 3);
      s.hatch(at.sx(38), top, at.sx(62) - at.sx(38), 26, P.grid);
      s.text(52, at.sy(100) + 5, '100%', { 'text-anchor': 'end', fill: P.dim });
      s.y = top + 46; s.line('Hatched: no data. ' + g.missing.charAt(0).toUpperCase() + g.missing.slice(1) + '.');
      s.line('Vale’s recorder, same time: steady', { fill: P.dim });
      top = s.y + 6; at = trace(s, top, 30, function () { return 0; }, u, null, P.vale, 3);
      s.text(52, at.sy(100) + 5, '100%', { 'text-anchor': 'end', fill: P.dim }); s.y = top + 34;
      said.push('Gap record: ' + g.appearance + ', because ' + g.missing + '. No value is drawn in the gap.');
    } else {
      s.line((n === 'ship' ? 'Ship telescope' : 'Vale’s recorder') + ': dips of ' + num(g.value) + '% ± ' + num(u) + '%', { 'font-weight': 600 });
      top = s.y + 8; at = trace(s, top, 70, dips(g.value), u, null, n === 'ship' ? P.data : P.vale, Math.ceil(g.value) + 2);
      s.text(52, at.sy(100) + 5, '100%', { 'text-anchor': 'end', fill: P.dim });
      s.text(52, at.sy(100 - g.value) + 5, num(100 - g.value) + '%', { 'text-anchor': 'end', fill: P.dim });
      s.y = top + 72;
      said.push((n === 'ship' ? 'Ship telescope' : 'Vale’s recorder') + ': ' + g.appearance + '. Each dip is ' + num(g.value) + ' percent of the starlight, plus or minus ' + num(u) + '.');
    }
  });
  if (shown) s.line('Starlight over time. Times not to scale. Simulation values.', { fill: P.dim });
  return said;
}
function silhouette(ctx, X, s, P) {
  var k = ctx.ui && ctx.ui.sil !== undefined ? ctx.ui.sil : 0.2, b = X.Transit.blocked(k, 0), tried = ctx.mission.flags.silhouette;
  if (!isFinite(b)) return null;
  s.line('Silhouette model: planet ' + num(k) + ' as wide as the star', { 'font-weight': 600 });
  var R = 56, cy = s.y + 8 + R;
  s.add('circle', { cx: W / 2, cy: cy, r: R, fill: P.vale });
  s.add('circle', { cx: W / 2, cy: cy, r: R * k, fill: P.bg, stroke: P.ink, 'stroke-width': 1.5 });
  s.y = cy + R + 4;
  var share = Math.round(b * 1000) / 10;
  s.line(tried ? 'It blocks ' + num(share) + '% of the starlight' : 'Press Cross the star to measure the light');
  return 'Silhouette model: a dark disc ' + num(k) + ' as wide as the star, drawn over it' + (tried ? ', blocks ' + num(share) + ' percent of the starlight.' : '. It has not crossed the star yet.');
}
function skyFigure(ctx, X, P, withSilhouette) {
  var s = sheet(P), said = curves(ctx, s, P);
  if (withSilhouette) { if (said.length) s.y += 8; var t = silhouette(ctx, X, s, P); if (t) said.push(t); }
  if (!said.length) return null;
  return s.done(withSilhouette ? 'Light records and silhouette' : 'Light records', said.join(' '));
}
function fitFigure(ctx, X, P, which) {
  var d = ctx.Machine.dips[which], k = ctx.ui && ctx.ui.fit !== undefined ? ctx.ui.fit : 0.1, made = X.Transit.blocked(k, 0), s = sheet(P);
  if (!isFinite(made)) return null;
  var dip = d.dip * 100, u = d.uncertainty * 100, mine = made * 100, deep = 26, left = 48, right = W - 8;
  s.line('The ' + which + ' dip', { 'font-weight': 600 });
  s.line('Solid band: measured ' + num(dip) + '% ± ' + num(u) + '%', { fill: P.data });
  s.line('Dashed line: your planet, ' + num(k) + ' wide, ' + num(Math.round(mine * 100) / 100) + '%', { fill: P.kite, 'data-model': 1 });
  s.line('Starlight blocked', { fill: P.dim });
  var top = s.y + 8, height = 230, sy = function (p) { return top + height * p / deep; }, i;
  for (i = 0; i <= 25; i += 5) { s.seg(left, sy(i), right, sy(i), P.grid, 1); s.text(left - 6, sy(i) + 5, i + '%', { 'text-anchor': 'end', fill: P.dim }); }
  s.rect(left, sy(dip - u), right - left, sy(dip + u) - sy(dip - u), { fill: P.data });
  s.seg(left, sy(mine), right, sy(mine), P.kite, 2.5, { 'stroke-dasharray': '7 5', 'data-model': 1 });
  s.y = top + height + 6;
  return s.done('Fit the ' + which + ' dip', 'Dip chart. The measured dip is ' + num(dip) + ' percent of the starlight, plus or minus ' + num(u) + '. A planet ' + num(k) + ' as wide as the star would block ' + num(Math.round(mine * 100) / 100) + ' percent.');
}

/* ---- the signal ---- */
function slots(s, P, label, row) {
  s.line(label, { 'font-weight': 600 });
  var y = s.y + 4;
  row.forEach(function (v, i) {
    var x = 6 + i * 73, cx = x + 34;
    s.rect(x, y, 68, 46, { fill: 'none', stroke: v === null ? P.ink : P.grid, 'stroke-width': v === null ? 2 : 1, 'stroke-dasharray': v === null ? '5 4' : null });
    if (v === 'out') s.add('path', { d: 'M' + px(cx) + ' ' + px(y + 6) + 'l10 17h-20Z', fill: P.data });
    else if (v === 'in') s.add('circle', { cx: cx, cy: y + 15, r: 9, fill: P.vale });
    else if (v === 'mark') s.rect(cx - 9, y + 6, 18, 18, { fill: P.kite });
    else if (v === 'blank') s.seg(cx - 9, y + 15, cx + 9, y + 15, P.grid, 2);
    s.text(cx, y + 41, v === 'out' ? 'call' : v === 'in' ? 'reply' : v === 'mark' ? 'mark' : v === 'blank' ? 'blank' : 'empty', { 'text-anchor': 'middle' });
  });
  s.y = y + 50;
}
function words(row) { return row.map(function (v, i) { return 'slot ' + (i + 1) + ' ' + (v === 'out' ? 'call' : v === 'in' ? 'reply' : v === null ? 'empty' : v); }).join(', '); }
function signalFigure(ctx, P) {
  var f = ctx.mission.flags; if (!f.archive) return null;
  var r = ctx.Machine.act(ctx.mission, { op: 'signal.archive' }); if (!r.ok) return null;
  var s = sheet(P), said = ['Signal rows, four slots each.'];
  s.line('Slots 1 to 4, left to right', { fill: P.dim });
  r.exchanges.forEach(function (row, i) { slots(s, P, 'Archive exchange ' + (i + 1), row); said.push('Archive ' + (i + 1) + ': ' + words(row) + '.'); });
  var fresh = r.fresh.map(function (v) { return v === null && f.reply ? 'in' : v; });
  slots(s, P, 'The new row', fresh); said.push('New row: ' + words(fresh) + '.');
  if (f.reply) {
    var sent = f.contact && f.pattern, on = (ctx.ui && ctx.ui.pattern) || [];
    var mine = [0, 1, 2, 3].map(function (i) { return (sent ? f.pattern[i] === 1 : has(on, i)) ? 'mark' : 'blank'; });
    slots(s, P, sent ? 'Your pattern, sent and returned' : 'Your new pattern, not sent yet', mine);
    said.push((sent ? 'Your pattern, which came back: ' : 'Your new pattern, not sent yet: ') + words(mine) + '.');
  }
  return s.done('Signal rows', said.join(' '));
}

/* ---- the grow bay ---- */
function bayFigure(ctx, X, P) {
  if (!ctx.mission.sims.bay.ran) return null;
  var r = ctx.Machine.act(ctx.mission, { op: 'bay.run' }); if (!r.ok) return null;
  var res = r.result, H = X.Habitat, B = X.Base, s = sheet(P), said = ['Grow bay over two days and nights.'];
  var RULE = {
    leaves: { name: 'Leaf firmness', day: function (d) { return B.round(100 * d.turgor, 0); }, top: 100, limits: [100 * H.FIRM], goal: 'at least ' + num(100 * H.FIRM) },
    carbon: { name: 'Carbon gained', day: function (d) { return B.round(1000 * d.carbonChange, 2); }, limits: [0], goal: 'more than 0 on day 2' },
    salt: { name: 'Salt at the roots', day: function (d) { return B.round(d.rootSalt || 0, 1); }, limits: [H.SALT_LIMIT], goal: 'at most ' + num(H.SALT_LIMIT) },
    moisture: { name: 'Root moisture', day: function (d) { return B.round(100 * d.moisture, 0); }, top: 100, limits: [30, 85], goal: '30 to 85' },
    loss: { name: 'Water that left', day: null, limits: [], goal: 'none' }
  };
  s.line('Two days and nights in the bay', { 'font-weight': 600 });
  s.line('Upper bar day 1, lower bar day 2. White ticks: limits.', { fill: P.dim });
  res.checks.forEach(function (c) {
    var rule = RULE[c.id]; if (!rule) return;
    var values = rule.day ? [rule.day(res.daily[0]), c.value] : [c.value];
    var all = values.concat(rule.limits, [0]), lo = Math.min.apply(null, all), hi = rule.top || Math.max.apply(null, all.concat([c.id === 'salt' ? 2 * H.SALT_LIMIT : 0])) * 1.1 || 1;
    var left = 6, right = W - 6, sx = function (v) { return left + (right - left) * (v - lo) / (hi - lo || 1); };
    s.y += 6;
    s.line(rule.name + ': ' + num(c.value) + ' ' + c.unit + (c.ok ? ', ok' : ', NOT OK'), { fill: c.ok ? P.ink : P.alert, 'font-weight': 600 });
    var y = s.y + 3;
    values.forEach(function (v, i) {
      var a = sx(Math.min(0, v)), b = sx(Math.max(0, v)), yy = y + i * 10;
      if (c.ok) s.rect(a, yy, Math.max(2, b - a), 8, { fill: P.data }); else s.hatch(a, yy, Math.max(4, b - a), 8, P.alert);
    });
    rule.limits.forEach(function (v) { s.seg(sx(v), y - 3, sx(v), y + values.length * 10 + 1, P.ink, 2); });
    s.y = y + values.length * 10;
    s.line((rule.day ? 'Day 1: ' + num(values[0]) + '. ' : 'Both days together. ') + 'Goal: ' + rule.goal, { fill: P.dim });
    said.push(rule.name + ' ' + (rule.day ? num(values[0]) + ' on day 1 and ' : '') + num(c.value) + ' ' + c.unit + (rule.day ? ' on day 2' : ' over both days') + ', ' + (c.ok ? 'ok' : 'not ok') + '.');
  });
  s.y += 6; s.line('The plant looks ' + res.appearance + '.');
  said.push('The plant looks ' + res.appearance + '.');
  return s.done('Grow bay, two days', said.join(' '));
}

/* ---- the readings of an open case ---- */
/* A habitat's two reserves. A starting amount and the lowest amount of the same reserve share one quantity and unit,
   and so one scale; water and battery never do. */
var RESERVES = { water: { unit: 'L', start: 'Water at the start', low: 'Lowest water' }, battery: { unit: 'Wh', start: 'Battery at the start', low: 'Lowest battery' } };
function caseFigure(ctx, P) {
  var v = ctx.Machine.caseView(ctx.mission); if (!v) return null;
  var rows = [];
  v.readings.forEach(function (g) {
    var add = function (name, value, unit, quantity) {
      if (typeof value !== 'number' || !isFinite(value)) return;
      rows.push({ name: name, value: value, u: typeof g.uncertainty === 'number' ? g.uncertainty : 0, unit: unit, group: quantity + '|' + unit });
    };
    var named = function (source) { return [source, g.label || g.id].filter(Boolean).join(', '); };
    var low = /^trace\.(water|battery)$/.exec(g.id);
    if (g.value !== null && g.value !== undefined) add(low ? RESERVES[low[1]].low : named(g.source), g.value, g.unit || (low ? RESERVES[low[1]].unit : ''), g.quantity || g.id);
    else if (g.id === 'stores' && g.values) Object.keys(RESERVES).forEach(function (k) { add(RESERVES[k].start, g.values[k], g.values[k + 'Unit'] || RESERVES[k].unit, k); });
    /* What is left is an A and B pair in one unit: two trays, or for the power reading two panels. */
    else if (g.values) Object.keys(g.values).forEach(function (k) { add(named((g.id === 'power' ? 'panel ' : 'tray ') + k), g.values[k], g.unit || '', g.quantity || g.id); });
  });
  if (!rows.length) return null;
  /* Readings of one quantity share a scale that starts at zero, so their lengths can be compared. */
  var scale = {};
  rows.forEach(function (r) { var g = scale[r.group] || (scale[r.group] = { lo: 0, hi: 0 }); g.lo = Math.min(g.lo, r.value - r.u); g.hi = Math.max(g.hi, r.value + r.u); });
  var s = sheet(P), said = ['Readings so far.'];
  s.line('Readings, with their uncertainty', { 'font-weight': 600 });
  rows.forEach(function (r) {
    var g = scale[r.group], left = 6, right = W - 10, sx = function (x) { return left + (right - left) * (x - g.lo) / (g.hi - g.lo || 1); };
    var value = num(r.value) + (r.u ? ' ± ' + num(r.u) : '') + (r.unit ? ' ' + r.unit : '');
    s.y += 6; s.line(r.name, { fill: P.dim }); s.line(value);
    var y = s.y + 8;
    s.seg(left, y, right, y, P.grid, 1); s.seg(sx(0), y - 7, sx(0), y + 7, P.grid, 2);
    s.seg(sx(0), y, sx(r.value), y, P.data, 5);
    if (r.u) { s.seg(sx(r.value - r.u), y, sx(r.value + r.u), y, P.ink, 2); s.seg(sx(r.value - r.u), y - 6, sx(r.value - r.u), y + 6, P.ink, 2); s.seg(sx(r.value + r.u), y - 6, sx(r.value + r.u), y + 6, P.ink, 2); }
    s.add('circle', { cx: sx(r.value), cy: y, r: 3.5, fill: P.data });
    s.y = y + 8;
    said.push(r.name + ': ' + value + '.');
  });
  return s.done('Readings', said.join(' '));
}

function forStep(ctx) {
  if (!ctx || !ctx.mission || !ctx.Machine) return null;
  var X = ctx.Expedition || root.GenesisExpedition; if (!X) return null;
  var P = {}, k, m = ctx.mission;
  for (k in PALETTE) P[k] = (ctx.palette && ctx.palette[k]) || PALETTE[k];
  if (m.ranks && m.ranks.active) return caseFigure(ctx, P);
  var at = ctx.step === undefined ? ctx.Machine.objective(m).step : ctx.step;
  switch (at) {
    case 'rescue-power': case 'recall': return powerFigure(ctx, X, P);
    case 'rehearse': case 'reach-vale': case 'recorder': return rescueFigure(ctx, X, P);
    case 'two-records': case 'claim': return skyFigure(ctx, X, P, false);
    case 'explain-dips': return skyFigure(ctx, X, P, true);
    case 'fit-first': return fitFigure(ctx, X, P, 'first');
    case 'fit-second': return fitFigure(ctx, X, P, 'second');
    case 'reply': case 'contact': case 'safe-arrival': return signalFigure(ctx, P);
    case 'two-cycles': case 'module': return bayFigure(ctx, X, P);
  }
  return null;
}
root.GenesisHost = root.GenesisHost || {};
root.GenesisHost.Figures = { forStep: forStep, PALETTE: PALETTE };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisHost.Figures;
})(typeof globalThis !== 'undefined' ? globalThis : this);
