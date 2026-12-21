/* Outpost3D: the realm's outpost as a small 3D model on the campaign page, beside the flat picture (gameplay.js).
   One template for every realm, built only from what the pack already has: one plot per sector (REALM.sectors), the
   learn missions of each sector (quests with no parent), the solved ids and the landmarks bought (REALM.landmarks).
   The optional expedition slice stores only per-plot blueprints and paint plus earned boss badges. All upgrades
   derive from learned concepts, gold mastery and these badges. Drawn with Scene3D (CPU projection, no WebGL); without it the page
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
  plate: '#1d3550', pad: '#36736e', padEmpty: '#2b4964', body: '#55b8a8', body2: '#87debd', trim: '#b0ffe2',
  light: '#e0ffe6', glass: '#42dedb', water: '#73c6d2', lit: '#e1ff70', warm: '#ffd084', outline: '#80cce8',
  cyan: '#91fcff', dark: '#112845', text: '#f2f9ff', muted: '#91a29f'
};
/* Plots not started are drawn as dim silhouettes of the finished building, so the first view shows what is being built (visual-7). */
const GHOST = {...PAL, body: '#547baf', body2: '#737ac9', trim: '#91bbfa', light: '#84aadd', glass: '#48bddc', lit: '#769fc9'};
const PAINTS = {
  jade: {name:'Jade', price:'', palette:PAL},
  ember: {name:'Ember', price:'', palette:{...PAL, body:'#d57147', body2:'#f59a56', trim:'#ffe5a7', light:'#ffc67d', glass:'#a74442', pad:'#754e42'}},
  ocean: {name:'Ocean', price:'Learn 3', palette:{...PAL, body:'#3683c4', body2:'#63a7ee', trim:'#def7fc', light:'#a1e9ff', glass:'#268fa8', pad:'#224e7c'}},
  solar: {name:'Solar', price:'1 gold', palette:{...PAL, body:'#e8aa27', body2:'#ffc848', trim:'#fbf8db', light:'#fff098', glass:'#f6ad3b', pad:'#705425'}},
  nova: {name:'Nova', price:'1 boss', palette:{...PAL, body:'#8651bb', body2:'#b382eb', trim:'#f8d8ff', light:'#f9afff', glass:'#9567c6', pad:'#5e407d'}}
};
function cleanStyle(raw, count) {
  const style = {};
  for (let i = 0; i < count; i++) {
    const item = raw?.[i];
    if (!item) continue;
    const shape = SHAPES.includes(item.shape) ? item.shape : null;
    const paint = Object.keys(PAINTS).includes(item.paint) ? item.paint : null;
    if (shape || paint) style[i] = {...(shape ? {shape} : {}), ...(paint ? {paint} : {})};
  }
  return style;
}
function availablePaint(key, L) {
  return key === 'jade' || key === 'ember' || (key === 'ocean' && L.solved >= 3) ||
    (key === 'solar' && L.gold > 0) || (key === 'nova' && L.badges > 0);
}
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
  const sectors = Array.from(o.sectors || []), all = Array.from(o.quests || []), quests = all.filter(q => q && !q.parent);
  const done = new Set(Array.from(o.solved || [])), built = new Set(Array.from(o.built || []).filter(Number.isInteger));
  /* Gold needs a passed review drill too (mastery.js), so the save's reviews go with the solved ids. */
  const medals = root.VGMastery?.fromQuests?.(all, [...done], o.reviews)?.by || {};
  const style = cleanStyle(o.expedition?.style, sectors.length);
  const cleared = new Set(Array.isArray(o.expedition?.cleared) ? o.expedition.cleared : []);
  const marks = Array.from(o.landmarks || []), realmId = o.realmId || (root && root.REALM && root.REALM.id) || 'realm';
  const n = sectors.length, cols = n <= 4 ? Math.max(1, n) : Math.ceil(n / 2), rows = n <= 4 ? 1 : 2;
  const plots = sectors.map((s, i) => {
    const name = s && s.name || 'Sector ' + (i + 1), qs = quests.filter(q => q.sector === name), k = qs.filter(q => done.has(q.id)).length;
    const r = Math.floor(i / cols), c = i % cols, inRow = r === rows - 1 ? n - cols * (rows - 1) : cols;
    const x = (c - (inRow - 1) / 2) * SPACING, y = ((rows - 1) / 2 - r) * SPACING;
    const stage = stageOf(k, qs.length);
    const gold = qs.filter(q => medals[q.id] === 'gold').length, chapter = o.chapters?.[i];
    const beacon = cleared.has(i) && !!chapter?.ids?.length && chapter.ids.every(id => done.has(id));
    return { index: i, name, purpose: s && s.purpose || '', n: k, total: qs.length, share: qs.length ? k / qs.length : 0, stage, online: stage === 4,
      stageName: STAGES[stage], shape: style[i]?.shape || shapeOf(realmId, i), paint:'jade', gold, beacon,
      x, y, landmark: built.has(i) && marks[i] ? String(marks[i].name || 'Landmark') : null };
  });
  const halfW = cols * SPACING / 2, halfD = rows * SPACING / 2, top = 2.9;
  const L = {
    realm: realmId, plots, cols, rows, accent: accentOf(realmId), style,
    /* The plot of the next mission's sector (it glows), or -1. */
    focus: Number.isInteger(o.focus) && o.focus >= 0 && o.focus < plots.length ? o.focus : -1,
    gold: plots.reduce((n,p) => n+p.gold,0), badges: plots.filter(p => p.beacon).length,
    online: plots.filter(p => p.online).length, solved: plots.reduce((a, p) => a + p.n, 0), total: plots.reduce((a, p) => a + p.total, 0),
    plate: [halfW, halfD],
    view: { yaw: 0.84, pitch: 0.56, zoom: 1, center: [0, 0, 0.7], radius: Math.max(2.4, Math.hypot(halfW, halfD, top) * 0.92) }
  };
  for (const p of plots) {
    const paint = style[p.index]?.paint;
    if (availablePaint(paint,L)) p.paint = paint;
  }
  return L;
}
const stages = L => L.plots.map(p => p.stage);

/* A static vista lives behind the transparent 3D canvas. Two small vector layers:
   the ridges stretch to any viewport, but the ringed planet always stays round.
   No network, motion loop or second drawing context. Each realm keeps its own stars. */
function sky(canvas, L) {
  if (!canvas?.style?.setProperty) return;
  const layer = (name, w, h, art) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none">${art}</svg>`;
    canvas.style.setProperty('--op3-' + name, `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  };
  const world=window.VGHacks?.worlds?.find(row=>row[3].includes(L.realm))?.[0];
  if(world)canvas.style.setProperty('--op3-world','url("orbit/'+world+'.webp")');
  const light={
    math:['#32609a','#295784','#80dbff'],chance:['#673966','#a54635','#ffbb8e'],
    proof:['#17445e','#2f7881','#6bfad9'],science:['#552936','#913c2e','#ff9a64'],
    quantum:['#3c267a','#693a93','#ac91ff']
  }[world];
  let seed = hash(L.realm);
  const rand = n => Math.floor(n * ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296));
  const tint = light?.[2]||['#b398ff','#72d7fb','#ffac96','#65efd3'][rand(4)];
  const stars = Array.from({length:110}, (_, i) => {
    const x = rand(800), y = rand(205);
    if (i % 24 === 0) return `<path d="M${x} ${y-6}l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z"/>`;
    return `<circle cx="${x}" cy="${y}" r="${[.55,.8,1,1.35][rand(4)]}" opacity=".${3+rand(7)}"/>`;
  }).join('');
  /* A string of distant settlement lights comes on one sector at a time. */
  const lights = L.plots.map((p, i) => {
    const x = 24 + i % 4 * 26 + (i >= 4 ? 640 : 0);
    return p.online ? `<path d="M${x} ${323+rand(15)}h7m4 0h3m4 0h2"/>` : '';
  }).join('');
  layer('land', 800, 500, `
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="#090f2b"/><stop offset=".33" stop-color="${light?.[0]||'#233672'}" />
        <stop offset=".49" stop-color="${light?.[1]||'#6553a4'}" /><stop offset=".595" stop-color="${tint}"/>
      </linearGradient>
      <radialGradient id="halo"><stop stop-color="${tint}" stop-opacity=".8"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/></radialGradient>
      <linearGradient id="floor" x2="0" y2="1">
        <stop stop-color="#392c60"/><stop offset=".47" stop-color="#17254d"/><stop offset="1" stop-color="#08142c"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#sky)"/>
    <ellipse cx="680" cy="241" rx="362" ry="230" fill="url(#halo)"/>
    <ellipse cx="115" cy="90" rx="152" ry="134" fill="url(#halo)" opacity=".45"/>
    <g fill="#f0fbff">${stars}</g>
    <path fill="#bbfaff" opacity=".8" d="M598 113l133-60-128 63-9 1Z"/>
    <circle cx="598" cy="115" r="3" fill="#fff"/>
    <path fill="#ffdddb" d="M702 107a24 24 0 1 1-32 32 23 23 0 1 0 32-32"/>
    <path fill="#463f84" d="M0 208l52 38 54-60 30 37 36-22 74 56 88-24 93 18 89-34 50 16 100-69 45 53 42-30 47 22V350H0Z"/>
    <path fill="${tint}" opacity=".65" d="M106 186l30 37 36-22-41 39Zm560-22-100 69 92-43-15 23Zm87 23-42 30 25-10Z"/>
    <path fill="#252961" d="M0 222l43-22 22 61 24 3 13-22 12 34 55-10 65 33 280-8 51-33 68 2 91-41 15 33 19-67 42-10v176H0Z"/>
    <path fill="#8576cf" opacity=".6" d="M43 200l22 61-23-16Zm681 19-91 41 81-23-6 26Zm34-34-19 67 25-44Z"/>
    <path fill="url(#floor)" d="M0 260l30 13 13 24 68-12 55 19 123-12 175 16 132-8 81 8 76-24 47-15v231H0Z"/>
    <path fill="${tint}" opacity=".32" d="M0 278l67 23-35-5 95 18-127-13Zm800 19-105 15 51 2-70 7 124-11Z"/>
    <g stroke="#fff4bc" stroke-width="3">${lights}</g>
    <path fill="#354481" opacity=".6" d="M0 353l203 16-106-2 68 40-165-21Zm800 7-168 18 70 9-48 26 146-17Z"/>
    <ellipse cx="403" cy="398" rx="268" ry="48" fill="#050d27" opacity=".66"/>
    <ellipse cx="403" cy="386" rx="255" ry="62" fill="url(#halo)" opacity=".35"/>
    <path fill="#0d1936" d="M0 325l46 43 38 13 68 95 133 24H0Zm800 27-49 19-45 59-92 16-45 54h231Z"/>
    <path fill="#313665" d="M0 325l46 43-27-8 27 44Zm800 27-49 19-45 59 58-44Z"/>
    <path fill="${tint}" opacity=".65" d="M0 325l46 43 38 13-36-6Zm800 27-49 19-45 59 46-53Z"/>
  `);
  layer('orbit', 284, 180, `
    <defs>
      <radialGradient id="planet" cx=".24" cy=".16" r=".85">
        <stop stop-color="#fff6df"/><stop offset=".32" stop-color="${L.accent}"/>
        <stop offset=".68" stop-color="${tint}"/><stop offset="1" stop-color="#353268"/>
      </radialGradient>
      <clipPath id="disc"><circle r="70"/></clipPath>
    </defs>
    <g transform="translate(142 90) rotate(-23)">
      <ellipse rx="136" ry="24" fill="none" stroke="#d9ceff" stroke-width="6" opacity=".5"/>
      <circle r="70" fill="url(#planet)" stroke="#e1e2ff" stroke-width="1.5"/>
      <g clip-path="url(#disc)">
        <path fill="#402d71" opacity=".28" d="M-72-29Q0 6 72-29v16Q0 23-72-9Zm0 46Q0 48 72 17v39H-72Z"/>
        <path fill="none" stroke="#fff" stroke-width="4" opacity=".42" d="M-65-42Q0-10 65-42M-73-6Q0 25 73-6"/>
      </g>
      <path d="M-136 0a136 24 0 0 0 272 0" fill="none" stroke="#ffeddb" stroke-width="7" opacity=".88"/>
      <ellipse rx="144" ry="31" fill="none" stroke="#fff7ec" opacity=".72" stroke-width="2" stroke-dasharray="305 305"/>
    </g>
  `);
}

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
  dome(s, x, y, f, lit, PAL) {
    const base = 0.32 * f; frustum(s, x, y, 0.78, 0.78, 0, base, 12, { color: PAL.body });
    const rings = 5, shown = Math.max(1, Math.round(rings * Math.min(1, f)));
    for (let k = 0; k < Math.min(shown, rings); k++) {
      const a0 = k / rings * Math.PI / 2, a1 = (k + 1) / rings * Math.PI / 2;
      frustum(s, x, y, 0.78 * Math.cos(a0), 0.78 * Math.cos(a1), base + 0.78 * Math.sin(a0) * f, base + 0.78 * Math.sin(a1) * f, 12, { color: k % 2 ? PAL.glass : PAL.light, stroke: PAL.dark, strokeAlpha: 0.35 }, k === shown - 1 && shown < rings ? { color: PAL.body2 } : false);
    }
    if (lit) s.point([x, y, base + 0.8 * f + 0.06], { color: PAL.lit, size: 5 });
  },
  tower(s, x, y, f, lit, PAL) {
    const h = 2.3 * f; frustum(s, x, y, 0.5, 0.3, 0, h, 4, { color: PAL.body, stroke: PAL.trim, strokeAlpha: 0.4 }, { color: PAL.body2 }, Math.PI / 4);
    for (let z = 0.36; z < h - 0.1; z += 0.48) {
      const w = (0.5 - z / h * 0.2) * Math.SQRT1_2;
      for (const side of [-w, w]) {
        const stripe = { color: lit ? PAL.warm : PAL.glass, width: 1.6, segments: 1 };
        s.line([x-w, y+side, z], [x+w, y+side, z], stripe);
        s.line([x+side, y-w, z], [x+side, y+w, z], stripe);
      }
    }
    if (f >= 0.99) { block(s, x, y, 0.42, 0.42, h, h + 0.28, { color: lit ? PAL.lit : PAL.glass }); }
  },
  hall(s, x, y, f, lit, PAL) {
    const h = 0.75 * f; block(s, x, y, 0.85, 0.5, 0, h, { color: PAL.body, stroke: PAL.trim, strokeAlpha: 0.35 });
    if (f >= 0.6) {
      const r = h + 0.42 * f, e = 0.9, d = 0.55;
      s.polygon([[x - e, y - d, h], [x + e, y - d, h], [x + e, y, r], [x - e, y, r]], { color: PAL.body2 });
      s.polygon([[x - e, y + d, h], [x + e, y + d, h], [x + e, y, r], [x - e, y, r]], { color: PAL.body2 });
      s.polygon([[x - e, y - d, h], [x - e, y + d, h], [x - e, y, r]], { color: PAL.trim });
      s.polygon([[x + e, y - d, h], [x + e, y + d, h], [x + e, y, r]], { color: PAL.trim });
    }
    for (const side of [y - 0.51, y + 0.51]) for (const dx of [-0.49, 0, 0.49]) {
      const a = x + dx - 0.19, b = x + dx + 0.19;
      s.polygon([[a, side, 0.21*f], [b, side, 0.21*f], [b, side, 0.55*f], [a, side, 0.55*f]], {color: lit ? PAL.warm : PAL.glass, shade: false, bias: 0.015});
    }
  },
  dish(s, x, y, f, lit, PAL) {
    const h = 1.1 * f; frustum(s, x, y, 0.42, 0.18, 0, h, 8, { color: PAL.body }, false);
    if (f >= 0.6) {
      /* The bowl: two rings in a plane tilted by `tilt` about the y axis, the rim raised above the middle. */
      const c = [x + 0.12, y + 0.12, h + 0.15], tilt = -0.57, rim = ring(0, 0, 0.82, 0, 12), mid = ring(0, 0, 0.42, 0, 12);
      const place = (p, lift) => [c[0] + p[0] * Math.cos(tilt), c[1] + p[1], c[2] + p[0] * Math.sin(tilt) + lift];
      const R = rim.map(p => place(p, 0.25)), M = mid.map(p => place(p, 0.08));
      band(s, M, R, { color: PAL.light, stroke: PAL.dark, strokeAlpha: 0.3 }); s.polygon(M, { color: PAL.glass });
      s.line(c, [c[0] + 0.45, c[1], c[2] + 0.75], { color: PAL.trim, width: 2, segments: 2 });
      if (lit) s.point([c[0] + 0.45, c[1], c[2] + 0.78], { color: PAL.lit, size: 4 });
    }
  },
  tank(s, x, y, f, lit, PAL) {
    const h = 1.25 * f; frustum(s, x, y, 0.66, 0.66, 0, h, 12, { color: PAL.body2, stroke: PAL.dark, strokeAlpha: 0.3 }, false);
    frustum(s, x, y, 0.66, 0.12, h, h + 0.35 * f, 12, { color: PAL.trim }, true);
    for (const z of [0.3, 0.75].filter(z => z < h)) frustum(s, x, y, 0.675, 0.675, z * f, z * f + 0.07, 12, { color: lit ? PAL.lit : PAL.glass, shade: false, bias: 0.01 }, false);
  },
  pylon(s, x, y, f, lit, PAL) {
    const h = 2.6 * f, w0 = 0.55, w1 = 0.12;
    const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    corners.forEach(([a, b]) => frustum(s, x + a * w0 * 0.9, y + b * w0 * 0.9, 0.07, 0.07, 0, 0.12, 4, { color: PAL.body }, true));
    corners.forEach(([a, b]) => { const p = [x + a * w0, y + b * w0, 0], q = [x + a * (w0 + (w1 - w0) * f), y + b * (w0 + (w1 - w0) * f), h]; s.line(p, q, { color: PAL.light, width: 2.2, segments: 4 }); });
    for (let k = 1; k <= 4; k++) { const t = k / 5, z = h * t, w = w0 + (w1 - w0) * t * f; s.line([x - w, y - w, z], [x + w, y + w, z], { color: PAL.trim, width: 1, segments: 1 }); s.line([x - w, y + w, z], [x + w, y - w, z], { color: PAL.trim, width: 1, segments: 1 }); }
    if (f >= 0.99) { block(s, x, y, 0.62, 0.06, h - 0.05, h + 0.05, { color: PAL.body2 }); s.point([x, y, h + 0.12], { color: lit ? PAL.lit : PAL.glass, size: 5 }); }
  }
};
/* A gold concept powers a solar array, one new cell per gold. A chapter boss
   lights a separate beacon, also visible before a sector is fully online. */
function upgrades(scene, p) {
  const {x,y} = p;
  if (p.gold) {
    const length = 1.45, step = length / p.total;
    for (const dx of [-0.5,0.5]) block(scene,x+dx,y+0.91,0.035,0.035,0,0.42,{color:PAL.warm});
    for (let k=0;k<p.total;k++) {
      const a=x-length/2+step*k, b=a+step*0.93;
      scene.polygon([[a,y+0.76,0.55],[b,y+0.76,0.55],[b,y+1.06,0.3],[a,y+1.06,0.3]],
        {color:k<p.gold?'#ffda56':'#314268',stroke:'#f3c37b',strokeAlpha:.7,shade:false});
    }
    scene.line([x-0.76,y+0.76,0.55],[x+0.76,y+0.76,0.55],{color:'#ffda56',width:2});
  }
  if (p.beacon) {
    const a=x+0.86,b=y-0.86;
    block(scene,a,b,0.13,0.13,0,0.32,{color:'#9261bc'});
    scene.line([a,b,0.32],[a,b,1.96],{color:'#e8c8ff',width:2});
    scene.line([a,b,2.05],[a,b,2.92],{color:'#b279f0',width:7,alpha:.4});
    frustum(scene,a,b,0,0.23,1.68,2.02,6,{color:'#b279f0'});
    frustum(scene,a,b,0.23,0,2.02,2.36,6,{color:'#fabaff'});
    scene.point([a,b,2.04],{color:'#fff6ff',size:5});
  }
}
/* In the editor, isolate the selected plot and show the finished blueprint.
   The campaign always renders the actual earned height. */
function preview(L, i) {
  return {...L, cols:1, rows:1, plate:[1.18,1.18], plots:[{...L.plots[i], x:0, y:0, stage:4}]};
}
/* A bevel, a lit rim and dark undercarriage give the deck depth as it turns.
   These layers sort below the floor irrespective of the camera angle. */
function deck(scene, L) {
  const [hw, hd] = L.plate, a = hw + .31, b = hd + .31;
  const edge = (x,y,z) => [[-x+.35,-y,z],[x-.35,-y,z],[x,-y+.35,z],[x,y-.35,z],
    [x-.35,y,z],[-x+.35,y,z],[-x,y-.35,z],[-x,-y+.35,z]];
  const top = edge(a,b,0), lip = edge(a,b,-.16), base = edge(a-.12,b-.12,-.5);
  band(scene, base, lip, {color:'#384d86',bias:-12});
  band(scene, lip, top, {color:'#8a99d9',bias:-10});
  scene.polygon(top, {color:PAL.plate,stroke:'#87d6ff',strokeAlpha:.75,bias:-8});
  for (let k=0;k<8;k++) {
    const j=(k+1)%8;
    scene.line(top[k],top[j],{color:k%2 ? PAL.warm : PAL.outline, width:k%2?2.4:1,segments:1,bias:-6});
    if (k%2) continue;
    const A = top[k], B = top[j], n = k%4 ? L.rows : L.cols;
    const at = t => [A[0]+(B[0]-A[0])*t/n, A[1]+(B[1]-A[1])*t/n, -.12];
    for (let i=0;i<n;i++) scene.line(at(i+.24),at(i+.76),{color:L.online ? PAL.lit : PAL.cyan, width:1.6,segments:1,bias:-9});
  }
  /* Four hovering engines. Recess them inside the lip to keep them below
     the deck from every viewing angle, including the editor close-up. */
  for (const x of [a-.53,.53-a]) for (const y of [b-.53,.53-b]) {
    const cone = ring(x,y,.31,-.65,8);
    band(scene, cone, ring(x,y,.46,-.26,8), {color:'#6072ba',bias:-14});
    band(scene, ring(x,y,.14,-1.16,8), cone, {color:PAL.cyan,alpha:.32,shade:false,bias:-15});
    scene.polygon(cone,{color:'#ccffff',shade:false,bias:-14});
  }
}
/* opts: { fracs: [height share per plot] (an animation frame), selected: plot index or -1 } */
function build(scene, L, opts) {
  opts = opts || {};
  deck(scene, L);
  for (const p of L.plots) {
    const f = opts.fracs && Number.isFinite(opts.fracs[p.index]) ? opts.fracs[p.index] : RISE[p.stage], x = p.x, y = p.y, P = PLOT;
    const pad = [[x - P, y - P, 0.02], [x + P, y - P, 0.02], [x + P, y + P, 0.02], [x - P, y + P, 0.02]];
    const palette = PAINTS[p.paint]?.palette || PAL;
    const sel = opts.selected === p.index;
    const next = !sel && L.focus === p.index && !p.online;
    scene.polygon(pad, {color:p.stage ? palette.pad : next ? '#40617b' : PAL.padEmpty, shade:false, stroke:PAL.outline, strokeAlpha:.55, bias:-4});
    scene.polygon(ring(x+.12,y+.08,.84,.03,12), {color:'#070f35',alpha:.52,shade:false,bias:-3});
    /* Each solve lights one runway tile, even between height upgrades. */
    const tick = 1.82 / Math.max(1,p.total);
    for (let k=0;k<p.total;k++) {
      const left=x-.91+tick*k;
      scene.line([left,y+.96,.05],[left+tick*.7,y+.96,.05], {color:k<p.n ? (p.online ? PAL.lit : PAL.warm) : '#6286a5',width:2,segments:1,bias:-1.5});
    }
    if (sel || p.online || next) for (let k = 0; k < 4; k++) scene.line(pad[k], pad[(k + 1) % 4], { color: sel ? PAL.cyan : PAL.lit, width: sel ? 2.5 : next ? 2 : 1.2, segments: 3, alpha: sel ? 1 : next ? 0.95 : 0.7, dash: next ? [6, 4] : undefined });
    if (f <= 0.001) {
      /* Not started: a dashed footprint and the finished building as a dim silhouette. */
      const q = 0.62, fp = [[x - q, y - q, 0.03], [x + q, y - q, 0.03], [x + q, y + q, 0.03], [x - q, y + q, 0.03]];
      for (let k = 0; k < 4; k++) scene.line(fp[k], fp[(k + 1) % 4], { color: PAL.outline, dash: [4, 4], width: 1.2, segments: 2 });
      if (!opts.fracs || (opts.keepGhosts && !p.stage)) DRAW[p.shape](scene, x, y, 1, false, GHOST);
    } else DRAW[p.shape](scene, x, y, Math.min(1, f), p.online && f >= 0.99, palette);
    upgrades(scene,p);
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
const extras = p => (p.gold ? ' · ' + p.gold + ' gold solar ' + (p.gold===1?'cell':'cells') : '') + (p.beacon ? ' · Boss beacon lit' : '');
const plotText = p => `${p.name}: ${p.purpose ? p.purpose + '. ' : ''}${p.n} of ${p.total} missions · ${p.stageName}${p.landmark ? ' · ' + p.landmark + ' built' : ''}${extras(p)}`;
const plotLabel = p => `Sector ${p.index + 1}, ${p.name}. ${p.n} of ${p.total} missions. ${p.stageName}. ${PAINTS[p.paint].name} ${p.shape}${extras(p)}.`;
function editor(L) {
  return `<div class="op3-edit">
    <button class="op3-design" type="button" data-op3-edit aria-controls="op3-blueprint" aria-expanded="false">Customise outpost</button>
    <span class="op3-upgrades">${L.online}/${L.plots.length} online · ${L.gold} gold · ${L.badges} beacon${L.badges===1?'':'s'}</span>
    <div id="op3-blueprint" hidden>
      <label>Preview plot <select data-op3-select>${L.plots.map(p=>`<option value="${p.index}">${p.index+1} · ${esc(p.name)}</option>`).join('')}</select></label>
      <div role="group" aria-label="Building" class="op3-parts">${SHAPES.map(s=>`<button type="button" data-op3-shape="${s}">${s[0].toUpperCase()+s.slice(1)}</button>`).join('')}</div>
      <div role="group" aria-label="Paint" class="op3-paint">${Object.entries(PAINTS).map(([key,p])=>`<button type="button" data-op3-paint="${key}"${availablePaint(key,L)?'':' disabled'}><i aria-hidden="true"></i>${p.name}${availablePaint(key,L)?'':'<small>'+p.price+'</small>'}</button>`).join('')}</div>
      <div class="op3-tools"><span role="status" data-op3-status></span>
      <button type="button" data-op3-reset>Reset plot</button></div>
      <p>Preview the finished building. Lessons raise it, gold medals add solar cells and each chapter boss lights a beacon. Changes save automatically.</p>
    </div></div>`;
}
function panel(L, mode) {
  const show = mode !== 'flat';
  return `<div class="op3" data-op3${show ? '' : ' hidden'}>`
    + `<canvas class="op3-canvas" tabindex="0" role="img" aria-label="Your outpost in 3D: ${L.online} of ${L.plots.length} sectors online, ${L.solved} of ${L.total} missions. Drag sideways or use the arrow keys to turn it; up and down arrows tilt it, plus and minus zoom. The sector list below gives the same information."></canvas>`
    + editor(L)
    + `<p class="op3-info" data-op3-info aria-live="polite">Tap a sector, or choose one in the list, to see what it does.</p>`
    + `<ul class="op3-list" aria-label="Sectors of the outpost">${L.plots.map(p => `<li><button type="button" class="op3-plot${p.online ? ' online' : p.n ? ' building' : ''}" data-op3-plot="${p.index}" aria-label="${esc(plotLabel(p))}"><b>${p.index + 1}</b><span>${esc(p.name)}</span><small>${p.n}/${p.total}</small></button></li>`).join('')}</ul></div>`;
}
const toggle = mode => `<div class="op3-toggle" role="group" aria-label="Outpost view"><button type="button" class="secondary" data-op3-view="3d" aria-pressed="${mode !== 'flat'}">3D view</button><button type="button" class="secondary" data-op3-view="flat" aria-pressed="${mode === 'flat'}">Flat view</button></div>`;
/* ---------- the realm page in 4.4: the model in the hero, its controls in "Outpost and progress" ----------
   picture(L, mode, flat)  the canvas (with the customising panel under it, hidden) and the flat picture behind the toggle
   controls(L, mode)       the toggle, "Customise outpost", the upgrades line, the info line and the sector list
   Both give '' / the flat picture alone when Scene3D is missing, so the page is then exactly the flat one. */
const upgradesText = L => `${L.online}/${L.plots.length} online · ${L.gold} gold · ${L.badges} beacon${L.badges===1?'':'s'}`;
const canvasLabel = L => (L.solved === 0 ? 'A preview of your finished outpost: nothing is built yet, and each lesson you learn builds part of it. ' : `Your outpost in 3D: ${L.online} of ${L.plots.length} sectors online, ${L.solved} of ${L.total} missions. `) + 'Drag sideways or use the arrow keys to turn it; up and down arrows tilt it, plus and minus zoom. The sector list under the chapters gives the same information.';
function blueprint(L) {
  return `<div class="op3-edit op3-edit-panel"><div id="op3-blueprint" class="op3-blueprint" hidden>
      <label>Plot <select data-op3-select>${L.plots.map(p=>`<option value="${p.index}">${p.index+1} · ${esc(p.name)}</option>`).join('')}</select></label>
      <div role="group" aria-label="Building" class="op3-parts">${SHAPES.map(s=>`<button type="button" data-op3-shape="${s}">${s[0].toUpperCase()+s.slice(1)}</button>`).join('')}</div>
      <div role="group" aria-label="Paint" class="op3-paint">${Object.entries(PAINTS).map(([key,p])=>`<button type="button" data-op3-paint="${key}"${availablePaint(key,L)?'':' disabled'}><i aria-hidden="true"></i>${p.name}${availablePaint(key,L)?'':'<small>'+p.price+'</small>'}</button>`).join('')}</div>
      <div class="op3-tools"><span role="status" data-op3-status></span><button type="button" data-op3-reset>Reset plot</button><button type="button" class="primary" data-op3-done>Done</button></div>
      <p>Lessons raise each building, gold medals add solar cells and each chapter boss lights a beacon. Changes save by themselves.</p></div></div>`;
}
function picture(L, mode, flat) {
  flat = String(flat == null ? '' : flat);
  if (!available() || !L || !L.plots || !L.plots.length) return flat;
  mode = mode || pref();
  const show = mode !== 'flat';
  return `<div class="op3 op3-hero" data-op3${show ? '' : ' hidden'}><canvas class="op3-canvas" tabindex="0" role="img" aria-label="${esc(canvasLabel(L))}"></canvas>${L.solved === 0 ? '<p class="op3-caption" aria-hidden="true">Preview · your finished outpost</p>' : ''}${blueprint(L)}</div><div class="op3-flat" data-op3-flat${show ? ' hidden' : ''}>${flat}</div>`;
}
/* The win card has a separate, short-lived scene. Its original picture remains
   visible until the renderer succeeds, and its sector list stays accessible. */
function winPicture(L, flat) {
  flat = String(flat || '');
  if (!available() || !L?.plots.length || pref() === 'flat') return flat;
  const end = flat.indexOf('<ul class="outpost-status"');
  const pic = end < 0 ? flat : flat.slice(0,end), list = end < 0 ? '' : flat.slice(end);
  return `<div class="op3-win" data-op3-win hidden><canvas class="op3-canvas" tabindex="0" role="img" aria-label="Your outpost in 3D"></canvas><p data-op3-built></p></div><div data-op3-win-flat>${pic}</div>${list}`;
}
function mountWin(container, L, sector) {
  const host = container?.querySelector('[data-op3-win]'), flat = container?.querySelector('[data-op3-win-flat]');
  const canvas = host?.querySelector('canvas'), caption = host?.querySelector('[data-op3-built]');
  let scene;
  const cleanup = () => {
    scene?.destroy();
    scene = null;
    if (host) host.hidden = true;
    if (flat) flat.hidden = false;
  };
  if (!canvas || !flat || !L?.plots.length || !available()) return cleanup;
  try {
    const selected = L.plots.findIndex(p => p.name === sector), p = L.plots[selected];
    const summary = p ? `Plot ${p.index+1} · ${p.name} · ${p.stageName} · ${p.n}/${p.total}` : upgradesText(L);
    if (caption) caption.textContent = summary;
    host.hidden = false;
    sky(canvas,L);
    scene = root.Scene3D.create(canvas, {view:L.view, transparent:true, pitch:[.18,1.3], aspect:.64,
      label:`Your outpost in 3D. ${summary}. Drag sideways or use the arrow keys to turn it. Use plus and minus to zoom.`});
    if (!scene?.ok) { cleanup(); return cleanup; }
    flat.hidden = true;
    const model = {...L, focus:-1};
    const draw = fracs => build(scene.clear(), model, {selected, fracs, keepGhosts:true}).render();
    const prev = p && RISE[stageOf(p.n-1,p.total)], target = p && RISE[p.stage];
    if (p && prev < target && !root.Scene3D.reducedMotion()) {
      const fracs = L.plots.map(plot => RISE[plot.stage]);
      fracs[selected] = prev;
      draw(fracs);
      scene.whenVisible(() => {
        if (!scene.play(.75, t => {
          fracs[selected] = target - (target-prev) * (1-t)**3;
          draw(fracs);
        }, () => draw())) draw();
      });
    } else draw();
  } catch (e) { cleanup(); }
  return cleanup;
}
function controls(L, mode) {
  if (!available() || !L || !L.plots || !L.plots.length) return '';
  mode = mode || pref();
  return `<div class="op3-controls">${toggle(mode)}<div class="op3-edit"><button class="op3-design" type="button" data-op3-edit aria-controls="op3-blueprint" aria-expanded="false">Customise outpost</button><span class="op3-upgrades">${upgradesText(L)}</span></div>`
    + `<p class="op3-info" data-op3-info aria-live="polite">Tap a sector, or choose one in the list, to see what it does.</p>`
    + `<ul class="op3-list" aria-label="Sectors of the outpost">${L.plots.map(p => `<li><button type="button" class="op3-plot${p.online ? ' online' : p.n ? ' building' : ''}" data-op3-plot="${p.index}" aria-label="${esc(plotLabel(p))}"><b>${p.index + 1}</b><span>${esc(p.name)}</span><small>${p.n}/${p.total}</small></button></li>`).join('')}</ul></div>`;
}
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
  const one = sel => rootEl.querySelector(sel) || host.querySelector(sel), all = sel => { const a = Array.from(rootEl.querySelectorAll ? rootEl.querySelectorAll(sel) || [] : []); return a.length ? a : Array.from(host.querySelectorAll ? host.querySelectorAll(sel) || [] : []); };
  const buttons = Array.from(rootEl.querySelectorAll('[data-op3-view]')), info = one('[data-op3-info]'), canvas = host.querySelector('canvas');
  const prev = lastStages.get(L.realm), now = stages(L); lastStages.set(L.realm, now);
  const edit = one('[data-op3-edit]'), blueprint = one('#op3-blueprint'), done = one('[data-op3-done]');
  const select = one('[data-op3-select]'), status = one('[data-op3-status]');
  const shapes = all('[data-op3-shape]'), paints = all('[data-op3-paint]');
  const reset = one('[data-op3-reset]'), originalLabel = canvas?.getAttribute('aria-label');
  let scene = null, selected = -1, stop = null, fracs = null, editing = false, priorCamera;
  const setMode = (mode, remember) => {
    const flatOn = mode === 'flat' || !available();
    host.hidden = flatOn; flat.hidden = !flatOn;
    if (edit && edit !== null) edit.disabled = flatOn && !editing;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.op3View === (flatOn ? 'flat' : '3d'))));
    if (remember) setPref(flatOn ? 'flat' : '3d', opts.storage);
    if (!flatOn) draw();
  };
  const redraw = () => {
    if (!scene) return;
    scene.clear();
    if (editing) build(scene,preview(L,selected),{selected});
    else build(scene,L,{fracs,selected,keepGhosts:true});
    scene.render();
  };
  function draw() {
    if (scene) { if (scene.resize) scene.resize(); redraw(); return; }
    try {
      const hero = !!(host.classList && host.classList.contains && host.classList.contains('op3-hero'));
      sky(canvas,L);
      scene = root.Scene3D.create(canvas, { view: L.view, transparent:true, pitch: [0.18, 1.3], aspect: canvas && canvas.clientWidth >= 560 ? (hero ? 0.6 : 0.56) : (hero ? 0.72 : 0.86), label: canvas && canvas.getAttribute('aria-label') });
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
    all('[data-op3-plot]').forEach(b => {
      const active = Number(b.dataset.op3Plot) === i;
      b.classList.toggle('selected',active);
      b.setAttribute('aria-pressed',String(active));
      if (active) b.setAttribute('aria-label',plotLabel(p));
    });
    if (editing) {
      select.value = String(i);
      shapes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.op3Shape===p.shape)));
      paints.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.op3Paint===p.paint)));
      status.textContent = PAINTS[p.paint].name+' '+p.shape+' · '+p.n+'/'+p.total+' learned';
      canvas.setAttribute('aria-label','Building preview. '+plotLabel(p));
    }
    redraw();
  };
  function customise(patch) {
    if (!editing) return;
    const p = L.plots[selected];
    const shape = patch?.shape ?? (patch ? p.shape : shapeOf(L.realm,selected));
    const paint = patch?.paint ?? (patch ? p.paint : 'jade');
    if (!SHAPES.includes(shape) || !availablePaint(paint,L) || (p.paint===paint && p.shape===shape)) return;
    p.paint = paint; p.shape = shape;
    const style = {...L.style};
    if (shape === shapeOf(L.realm,selected) && paint === 'jade') delete style[selected];
    else style[selected] = {shape,paint};
    L.style = style;
    pick(selected);
    opts.onStyle(style);
  }
  if (edit && blueprint && typeof opts.onStyle === 'function') {
    if (done) done.onclick = () => { if (editing) { edit.onclick(); try { edit.focus({preventScroll:false}); } catch (e) { /* gone */ } } };
    edit.onclick = () => {
      if (!scene) return;
      editing = !editing;
      blueprint.hidden = !editing;
      edit.setAttribute('aria-expanded',String(editing));
      edit.textContent = editing ? 'Done · See outpost' : 'Customise outpost';
      if (editing) {
        // Keep both the preview and the phone controls in reach when expanded.
        canvas.scrollIntoView?.({block:'start',behavior:'instant'});
        priorCamera = scene.camera();
        scene.frame({center:[0,0,1.2],radius:2.5}).setCamera({zoom:1,pitch:.42,yaw:.9});
        pick(selected>=0 ? selected : Math.max(0,L.plots.findIndex(p=>p.n>0 && !p.online)));
        try { select.focus({preventScroll:true}); } catch (e) { /* optional */ }
      } else {
        scene.frame(L.view).setCamera(priorCamera);
        canvas.setAttribute('aria-label',originalLabel);
        redraw();
      }
    };
    select.onchange = () => pick(Number(select.value));
    shapes.forEach(b=>b.onclick=()=>customise({shape:b.dataset.op3Shape}));
    paints.forEach(b=>b.onclick=()=>customise({paint:b.dataset.op3Paint}));
    reset.onclick = () => customise(null);
  } else if (edit) edit.hidden = true;
  buttons.forEach(b => b.addEventListener('click', () => setMode(b.dataset.op3View, true)));
  all('[data-op3-plot]').forEach(b => { const i = Number(b.dataset.op3Plot); b.addEventListener('click', () => pick(i)); b.addEventListener('focus', () => pick(i)); });
  /* A tap (not a drag) on the canvas picks the plot under it, or the nearest plot centre close by. */
  let down = null;
  const onDown = e => { down = { x: e.clientX, y: e.clientY, t: Date.now() }; };
  const onUp = e => {
    const d = down; down = null; if (!d || editing || !scene || !canvas.getBoundingClientRect) return;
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

const Outpost3D = { layout, build, wrap, panel, picture, controls, mount, unmount, winPicture, mountWin, hit, pref, setPref, stageOf, shapeOf, plotText, available, KEY, SHAPES, STAGES, RISE, PAL, PAINTS, cleanStyle, availablePaint };
if (typeof module !== 'undefined' && module.exports) module.exports = Outpost3D;
if (root) root.Outpost3D = Outpost3D;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
