/* Outpost3D: the realm's outpost as a small 3D model on the campaign page, beside the flat picture (gameplay.js).
   One template for every realm, built only from what the pack already has: one plot per sector (REALM.sectors), the
   learn missions of each sector (quests with no parent), the solved ids and the landmarks bought (REALM.landmarks).
   No new pack data, no save change. Drawn with Scene3D (scene3d.js, CPU projection, no WebGL); without it the page
   keeps the flat view. The choice "3D view / Flat view" is a per-device preference in localStorage (KEY below), read
   and written in try/catch; it is not part of the save.
     layout(o)        plots, stages and the camera frame (no DOM; qa/outpost3d.test.js)
     build(scene, L)  the model into a Scene3D scene
     wrap(html, L)    the outpost card from Outpost.home with the toggle, the 3D panel and the flat picture
     mount(root, L)   draws it, wires the toggle, the plot list and tapping; a new stage rises once after a solve
   It also loads in Node (module.exports). */
(function (root) {
'use strict';
const KEY = 'mathcosmos-outpost-view';
const SHAPES = ['dome', 'tower', 'hall', 'dish', 'tank', 'pylon'];
const STAGES = ['Not started', 'Foundation', 'Frame rising', 'Nearly built', 'Online'];
/* Heights by stage: 0 is the surveyed outline, 4 the finished building. */
const RISE = [0, 0.38, 0.62, 0.84, 1];
/* The outpost palette (docs/PACK-SPEC.md §5) and the page's custom properties (styles.css :root). */
const PAL = {
  plate: '#203a3d', pad: '#3f6a5a', padEmpty: '#29444b', body: '#496866', body2: '#607669', trim: '#93b6a0',
  light: '#b4cead', glass: '#82b8b2', water: '#73c6d2', lit: '#d4f36a', warm: '#f3c37b', outline: '#91a99a',
  cyan: '#8cddd4', dark: '#203a3d', text: '#edf0dd', muted: '#91a29f'
};
/* The realm's colour on the star map (realms/registry.js, node.color) tints its landmarks. */
const NODE_COLORS = { amber: '#f3c37b', cyan: '#8cddd4', violet: '#b69cff' };
const SPACING = 2.6, PLOT = 1.05; // plot centres apart, half the side of a plot
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function hash(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
/* The shape of sector i: a fixed shuffle of the six shapes per realm, so neighbours differ and a realm always looks the same. */
function shapeOf(realmId, i) {
  const order = SHAPES.slice(); let h = hash(realmId || 'realm');
  for (let k = order.length - 1; k > 0; k--) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; const j = h % (k + 1); const t = order[k]; order[k] = order[j]; order[j] = t; }
  return order[((i % SHAPES.length) + SHAPES.length) % SHAPES.length];
}
/* Stage from the learn missions of a sector: 0 none solved, 1 to 3 rising with the share solved, 4 all (online). */
function stageOf(n, total) {
  if (!(total > 0) || !(n > 0)) return 0;
  if (n >= total) return 4;
  return Math.max(1, Math.min(3, 1 + Math.floor(3 * n / total)));
}
function accentOf(realmId) {
  try { const list = root && root.VG_REALMS || []; for (const node of list) if ((node.parts || []).some(p => p.id === realmId)) return NODE_COLORS[node.color] || PAL.warm; } catch (e) { /* no registry */ }
  return PAL.warm;
}

/* o: { sectors: REALM.sectors, quests, solved: ids, built: landmark indices, landmarks: REALM.landmarks, realmId } */
function layout(o) {
  o = o || {};
  const sectors = Array.from(o.sectors || []), quests = Array.from(o.quests || []).filter(q => q && !q.parent);
  const done = new Set(Array.from(o.solved || [])), built = new Set(Array.from(o.built || []).filter(Number.isInteger));
  const marks = Array.from(o.landmarks || []), realmId = o.realmId || (root && root.REALM && root.REALM.id) || 'realm';
  const n = sectors.length, cols = n <= 4 ? Math.max(1, n) : Math.ceil(n / 2), rows = n <= 4 ? 1 : 2;
  const plots = sectors.map((s, i) => {
    const name = s && s.name || 'Sector ' + (i + 1), qs = quests.filter(q => q.sector === name), k = qs.filter(q => done.has(q.id)).length;
    const r = Math.floor(i / cols), c = i % cols, inRow = r === rows - 1 ? n - cols * (rows - 1) : cols;
    const x = (c - (inRow - 1) / 2) * SPACING, y = ((rows - 1) / 2 - r) * SPACING;
    const stage = stageOf(k, qs.length);
    return { index: i, name, purpose: s && s.purpose || '', n: k, total: qs.length, share: qs.length ? k / qs.length : 0, stage, online: stage === 4,
      stageName: STAGES[stage], shape: shapeOf(realmId, i), x, y, landmark: built.has(i) && marks[i] ? String(marks[i].name || 'Landmark') : null };
  });
  const halfW = cols * SPACING / 2, halfD = rows * SPACING / 2, top = 2.9;
  return {
    realm: realmId, plots, cols, rows, accent: accentOf(realmId),
    online: plots.filter(p => p.online).length, solved: plots.reduce((a, p) => a + p.n, 0), total: plots.reduce((a, p) => a + p.total, 0),
    plate: [halfW, halfD],
    view: { yaw: 0.72, pitch: 0.62, zoom: 1, center: [0, 0, 0.7], radius: Math.max(2.4, Math.hypot(halfW, halfD, top) * 0.92) }
  };
}
const stages = L => L.plots.map(p => p.stage);

/* ---------- the model ---------- */
/* A ring of k points of radius r at height z around (cx, cy). */
const ring = (cx, cy, r, z, k, turn) => Array.from({ length: k }, (_, i) => { const a = (turn || 0) + i * 2 * Math.PI / k; return [cx + r * Math.cos(a), cy + r * Math.sin(a), z]; });
/* A closed band between two rings (sides only), and a cap. */
function band(scene, a, b, style) { for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; scene.polygon([a[i], a[j], b[j], b[i]], style); } }
function frustum(scene, cx, cy, r0, r1, z0, z1, k, style, cap, turn) {
  if (!(z1 - z0 > 1e-3)) return;
  const a = ring(cx, cy, r0, z0, k, turn), b = ring(cx, cy, r1, z1, k, turn); band(scene, a, b, style);
  if (cap && r1 > 1e-3) scene.polygon(b, cap === true ? style : cap);
}
function block(scene, cx, cy, hx, hy, z0, z1, style) { if (z1 - z0 > 1e-3) scene.box([cx - hx, cy - hy, z0], [cx + hx, cy + hy, z1], style); }

/* Each shape is drawn at its share f of full height (0 < f <= 1); lit: the sector is online. */
const DRAW = {
  dome(s, x, y, f, lit) {
    const base = 0.32 * f; frustum(s, x, y, 0.78, 0.78, 0, base, 12, { color: PAL.body });
    const rings = 5, shown = Math.max(1, Math.round(rings * Math.min(1, f)));
    for (let k = 0; k < Math.min(shown, rings); k++) {
      const a0 = k / rings * Math.PI / 2, a1 = (k + 1) / rings * Math.PI / 2;
      frustum(s, x, y, 0.78 * Math.cos(a0), 0.78 * Math.cos(a1), base + 0.78 * Math.sin(a0) * f, base + 0.78 * Math.sin(a1) * f, 12, { color: k % 2 ? PAL.glass : PAL.light, stroke: PAL.dark, strokeAlpha: 0.35 }, k === shown - 1 && shown < rings ? { color: PAL.body2 } : false);
    }
    if (lit) s.point([x, y, base + 0.8 * f + 0.06], { color: PAL.lit, size: 5 });
  },
  tower(s, x, y, f, lit) {
    const h = 2.3 * f; frustum(s, x, y, 0.5, 0.3, 0, h, 4, { color: PAL.body, stroke: PAL.trim, strokeAlpha: 0.4 }, { color: PAL.body2 }, Math.PI / 4);
    for (let z = 0.5; z < h - 0.2; z += 0.55) s.line([x - 0.42 + z * 0.08, y - 0.43 + z * 0.08, z], [x + 0.42 - z * 0.08, y - 0.43 + z * 0.08, z], { color: PAL.trim, width: 1, segments: 1 });
    if (f >= 0.99) { block(s, x, y, 0.42, 0.42, h, h + 0.28, { color: lit ? PAL.lit : PAL.glass }); }
  },
  hall(s, x, y, f, lit) {
    const h = 0.75 * f; block(s, x, y, 0.85, 0.5, 0, h, { color: PAL.body, stroke: PAL.trim, strokeAlpha: 0.35 });
    if (f >= 0.6) {
      const r = h + 0.42 * f, e = 0.9, d = 0.55;
      s.polygon([[x - e, y - d, h], [x + e, y - d, h], [x + e, y, r], [x - e, y, r]], { color: PAL.body2 });
      s.polygon([[x - e, y + d, h], [x + e, y + d, h], [x + e, y, r], [x - e, y, r]], { color: PAL.body2 });
      s.polygon([[x - e, y - d, h], [x - e, y + d, h], [x - e, y, r]], { color: PAL.trim });
      s.polygon([[x + e, y - d, h], [x + e, y + d, h], [x + e, y, r]], { color: PAL.trim });
    }
    s.polygon([[x - 0.5, y - 0.505, 0.18 * f], [x + 0.5, y - 0.505, 0.18 * f], [x + 0.5, y - 0.505, 0.5 * f], [x - 0.5, y - 0.505, 0.5 * f]], { color: lit ? PAL.lit : PAL.glass, shade: false, bias: 0.01 });
  },
  dish(s, x, y, f, lit) {
    const h = 1.1 * f; frustum(s, x, y, 0.42, 0.18, 0, h, 8, { color: PAL.body }, false);
    if (f >= 0.6) {
      /* The bowl: two rings in a plane tilted by `tilt` about the y axis, the rim raised above the middle. */
      const c = [x + 0.12, y + 0.12, h + 0.15], tilt = 0.55, rim = ring(0, 0, 0.82, 0, 12), mid = ring(0, 0, 0.42, 0, 12);
      const place = (p, lift) => [c[0] + p[0] * Math.cos(tilt), c[1] + p[1], c[2] + p[0] * Math.sin(tilt) + lift];
      const R = rim.map(p => place(p, 0.25)), M = mid.map(p => place(p, 0.08));
      band(s, M, R, { color: PAL.light, stroke: PAL.dark, strokeAlpha: 0.3 }); s.polygon(M, { color: PAL.glass });
      s.line(c, [c[0] - 0.35, c[1], c[2] + 0.75], { color: PAL.trim, width: 2, segments: 2 });
      if (lit) s.point([c[0] - 0.35, c[1], c[2] + 0.78], { color: PAL.lit, size: 5 });
    }
  },
  tank(s, x, y, f, lit) {
    const h = 1.25 * f; frustum(s, x, y, 0.66, 0.66, 0, h, 12, { color: PAL.body2, stroke: PAL.dark, strokeAlpha: 0.3 }, false);
    frustum(s, x, y, 0.66, 0.12, h, h + 0.35 * f, 12, { color: PAL.trim }, true);
    for (const z of [0.3, 0.75].filter(z => z < h)) frustum(s, x, y, 0.675, 0.675, z * f, z * f + 0.07, 12, { color: lit ? PAL.lit : PAL.glass, shade: false, bias: 0.01 }, false);
  },
  pylon(s, x, y, f, lit) {
    const h = 2.6 * f, w0 = 0.55, w1 = 0.12;
    const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    corners.forEach(([a, b]) => frustum(s, x + a * w0 * 0.9, y + b * w0 * 0.9, 0.07, 0.07, 0, 0.12, 4, { color: PAL.body }, true));
    corners.forEach(([a, b]) => { const p = [x + a * w0, y + b * w0, 0], q = [x + a * (w0 + (w1 - w0) * f), y + b * (w0 + (w1 - w0) * f), h]; s.line(p, q, { color: PAL.light, width: 2.2, segments: 4 }); });
    for (let k = 1; k <= 4; k++) { const t = k / 5, z = h * t, w = w0 + (w1 - w0) * t * f; s.line([x - w, y - w, z], [x + w, y + w, z], { color: PAL.trim, width: 1, segments: 1 }); s.line([x - w, y + w, z], [x + w, y - w, z], { color: PAL.trim, width: 1, segments: 1 }); }
    if (f >= 0.99) { block(s, x, y, 0.62, 0.06, h - 0.05, h + 0.05, { color: PAL.body2 }); s.point([x, y, h + 0.12], { color: lit ? PAL.lit : PAL.glass, size: 5 }); }
  }
};
/* opts: { fracs: [height share per plot] (an animation frame), selected: plot index or -1 } */
function build(scene, L, opts) {
  opts = opts || {};
  const [hw, hd] = L.plate, m = 0.5;
  /* Ground first (a big negative bias keeps it behind everything), then the plots on it, then the buildings. */
  scene.surface((u, v) => [u, v, 0], { u: [-hw - m, hw + m], v: [-hd - m, hd + m], nu: Math.max(2, L.cols * 2), nv: Math.max(2, L.rows * 2), color: PAL.plate, stroke: '#29444b', strokeAlpha: 0.5, bias: -6 });
  for (const p of L.plots) {
    const f = opts.fracs && Number.isFinite(opts.fracs[p.index]) ? opts.fracs[p.index] : RISE[p.stage], x = p.x, y = p.y, P = PLOT;
    const pad = [[x - P, y - P, 0.02], [x + P, y - P, 0.02], [x + P, y + P, 0.02], [x - P, y + P, 0.02]];
    scene.polygon(pad, { color: p.stage ? PAL.pad : PAL.padEmpty, shade: false, bias: -4 });
    const sel = opts.selected === p.index;
    if (sel || p.online) for (let k = 0; k < 4; k++) scene.line(pad[k], pad[(k + 1) % 4], { color: sel ? PAL.cyan : PAL.lit, width: sel ? 2.5 : 1.2, segments: 3, alpha: sel ? 1 : 0.7 });
    if (f <= 0.001) {
      /* Surveyed: a dashed footprint and four stakes. */
      const q = 0.62, fp = [[x - q, y - q, 0.03], [x + q, y - q, 0.03], [x + q, y + q, 0.03], [x - q, y + q, 0.03]];
      for (let k = 0; k < 4; k++) { scene.line(fp[k], fp[(k + 1) % 4], { color: PAL.outline, dash: [4, 4], width: 1.2, segments: 2 }); scene.line(fp[k], [fp[k][0], fp[k][1], 0.32], { color: PAL.outline, width: 1.2, segments: 1 }); }
    } else DRAW[p.shape](scene, x, y, Math.min(1, f), p.online && f >= 0.99);
    /* A bought landmark: a tall spire at the back corner of its plot, in the realm's colour. */
    if (p.landmark) {
      const lx = x - P * 0.72, ly = y + P * 0.72;
      frustum(scene, lx, ly, 0.15, 0.04, 0, 2.3, 4, { color: L.accent, stroke: PAL.dark, strokeAlpha: 0.4 }, true, Math.PI / 4);
      scene.point([lx, ly, 2.38], { color: PAL.lit, size: 4 });
    }
    scene.label([x + P * 0.8, y - P * 0.8, 0.05], String(p.index + 1), { color: p.online ? PAL.lit : sel ? PAL.cyan : PAL.text, size: 12, dx: 2, dy: 0, priority: sel ? 3 : 1 });
  }
  return scene;
}

/* ---------- preference ---------- */
function pref(storage) {
  try { const s = storage || root.localStorage; const v = s && s.getItem(KEY); return v === 'flat' ? 'flat' : '3d'; } catch (e) { return '3d'; }
}
function setPref(mode, storage) {
  try { const s = storage || root.localStorage; if (s) s.setItem(KEY, mode === 'flat' ? 'flat' : '3d'); return true; } catch (e) { return false; }
}
const available = () => !!(root && root.Scene3D && typeof root.Scene3D.create === 'function');

/* ---------- page ---------- */
const plotText = p => `${p.name}: ${p.purpose ? p.purpose + '. ' : ''}${p.n} of ${p.total} missions · ${p.stageName}${p.landmark ? ' · ' + p.landmark + ' built' : ''}`;
const plotLabel = p => `Sector ${p.index + 1}, ${p.name}. ${p.n} of ${p.total} missions. ${p.stageName}.`;
function panel(L, mode) {
  const show = mode !== 'flat';
  return `<div class="op3" data-op3${show ? '' : ' hidden'}>`
    + `<canvas class="op3-canvas" tabindex="0" role="img" aria-label="Your outpost in 3D: ${L.online} of ${L.plots.length} sectors online, ${L.solved} of ${L.total} missions. Drag sideways or use the arrow keys to turn it; up and down arrows tilt it, plus and minus zoom. The sector list below gives the same information."></canvas>`
    + `<p class="op3-info" data-op3-info aria-live="polite">Tap a sector, or choose one in the list, to see what it does.</p>`
    + `<ul class="op3-list" aria-label="Sectors of the outpost">${L.plots.map(p => `<li><button type="button" class="op3-plot${p.online ? ' online' : p.n ? ' building' : ''}" data-op3-plot="${p.index}" aria-label="${esc(plotLabel(p))}"><b>${p.index + 1}</b><span>${esc(p.name)}</span><small>${p.n}/${p.total}</small></button></li>`).join('')}</ul></div>`;
}
const toggle = mode => `<div class="op3-toggle" role="group" aria-label="Outpost view"><button type="button" class="secondary" data-op3-view="3d" aria-pressed="${mode !== 'flat'}">3D view</button><button type="button" class="secondary" data-op3-view="flat" aria-pressed="${mode === 'flat'}">Flat view</button></div>`;
/* html: Outpost.home(...). The flat picture, its status list and key go into a wrapper that the toggle hides; nothing
   in them changes. Without Scene3D, or a card of another shape, the card is returned as it was. */
function wrap(html, L, mode) {
  html = String(html == null ? '' : html);
  if (!available() || !L || !L.plots || !L.plots.length) return html;
  const i = html.indexOf('<svg class="outpost-scene"'), j = html.lastIndexOf('</section>');
  if (i < 0 || j < i) return html;
  mode = mode || pref();
  return html.slice(0, i) + toggle(mode) + panel(L, mode) + `<div class="op3-flat" data-op3-flat${mode === 'flat' ? '' : ' hidden'}>` + html.slice(i, j) + '</div>' + html.slice(j);
}

/* Last stages drawn per realm on this page, so a stage that went up since rises once; the first drawing does not. */
const lastStages = new Map();
let current = null;
function mount(rootEl, L, opts) {
  opts = opts || {};
  if (current) { try { current.destroy(); } catch (e) { /* gone */ } current = null; }
  if (!rootEl || typeof rootEl.querySelector !== 'function' || !L) return null;
  const host = rootEl.querySelector('[data-op3]'), flat = rootEl.querySelector('[data-op3-flat]');
  if (!host || !flat) return null;
  const buttons = Array.from(rootEl.querySelectorAll('[data-op3-view]')), info = host.querySelector('[data-op3-info]'), canvas = host.querySelector('canvas');
  const prev = lastStages.get(L.realm), now = stages(L); lastStages.set(L.realm, now);
  let scene = null, selected = -1, stop = null, fracs = null;
  const setMode = (mode, remember) => {
    const flatOn = mode === 'flat' || !available();
    host.hidden = flatOn; flat.hidden = !flatOn;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.op3View === (flatOn ? 'flat' : '3d'))));
    if (remember) setPref(flatOn ? 'flat' : '3d', opts.storage);
    if (!flatOn) draw();
  };
  const redraw = () => { if (!scene) return; scene.clear(); build(scene, L, { fracs, selected }); scene.render(); };
  function draw() {
    if (scene) { if (scene.resize) scene.resize(); redraw(); return; }
    try {
      scene = root.Scene3D.create(canvas, { view: L.view, pitch: [0.18, 1.3], aspect: canvas && canvas.clientWidth >= 560 ? 0.56 : 0.86, label: canvas && canvas.getAttribute('aria-label') });
    } catch (e) { scene = null; }
    if (!scene || !scene.ok) { scene = null; setMode('flat', false); buttons.forEach(b => { b.disabled = b.dataset.op3View === '3d'; }); return; }
    /* A stage that went up since the last drawing rises once, briefly; with reduced motion play() runs nothing. */
    const grew = prev && prev.length === now.length ? L.plots.filter(p => now[p.index] > prev[p.index]) : [];
    const still = !root.Scene3D.reducedMotion || root.Scene3D.reducedMotion();
    if (grew.length && scene.play && !still) {
      const from = L.plots.map(p => RISE[prev[p.index]]), to = L.plots.map(p => RISE[p.stage]);
      fracs = from.slice(); // the first frame shows the old height, so nothing jumps
      scene.whenVisible(() => {
        stop = scene.play(0.9, t => { const e = 1 - Math.pow(1 - t, 3); fracs = from.map((a, i) => a + (to[i] - a) * e); redraw(); }, () => { fracs = null; stop = null; redraw(); });
        if (!stop) { fracs = null; redraw(); }
      });
    }
    redraw();
  }
  const pick = i => {
    const p = L.plots[i]; if (!p) return;
    selected = i; if (info) info.textContent = plotText(p);
    host.querySelectorAll('[data-op3-plot]').forEach(b => b.classList.toggle('selected', Number(b.dataset.op3Plot) === i));
    redraw();
  };
  buttons.forEach(b => b.addEventListener('click', () => setMode(b.dataset.op3View, true)));
  host.querySelectorAll('[data-op3-plot]').forEach(b => { const i = Number(b.dataset.op3Plot); b.addEventListener('click', () => pick(i)); b.addEventListener('focus', () => pick(i)); });
  /* A tap (not a drag) on the canvas picks the plot under it, or the nearest plot centre close by. */
  let down = null;
  const onDown = e => { down = { x: e.clientX, y: e.clientY, t: Date.now() }; };
  const onUp = e => {
    const d = down; down = null; if (!d || !scene || !canvas.getBoundingClientRect) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || Date.now() - d.t > 600) return;
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const i = hit(scene, L, x, y); if (i >= 0) pick(i);
  };
  if (canvas && canvas.addEventListener) { canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp); }
  setMode(available() ? pref(opts.storage) : 'flat', false);
  current = { destroy() { if (stop) stop(); if (canvas && canvas.removeEventListener) { canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp); } if (scene) scene.destroy(); scene = null; }, pick, setMode, scene: () => scene };
  return current;
}
/* Stop the outpost drawn last (its scene, animation and listeners): called when the Campaign view is re-rendered or left. */
function unmount() { if (current) { try { current.destroy(); } catch (e) { /* gone */ } current = null; } }
/* The plot under screen point (x, y): inside a plot's projected square, the nearest; else a plot centre within 36 px. */
function hit(scene, L, x, y) {
  let best = -1, bestD = Infinity;
  for (const p of L.plots) {
    const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => scene.project([p.x + a * PLOT, p.y + b * PLOT, 0]));
    let inside = false;
    for (let i = 0, j = 3; i < 4; j = i++) { const a = sq[i], b = sq[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; }
    const c = scene.project([p.x, p.y, 0.6 * RISE[p.stage]]), d = Math.hypot(c[0] - x, c[1] - y) - (inside ? 1e6 : 0);
    if (d < bestD) { bestD = d; best = p.index; }
  }
  return bestD < 36 ? best : -1;
}

const Outpost3D = { layout, build, wrap, panel, mount, unmount, hit, pref, setPref, stageOf, shapeOf, plotText, available, KEY, SHAPES, STAGES, RISE, PAL };
if (typeof module !== 'undefined' && module.exports) module.exports = Outpost3D;
if (root) root.Outpost3D = Outpost3D;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
