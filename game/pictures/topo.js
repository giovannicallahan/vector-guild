/* Concept pictures for Topology: shape without size (docs/PICTURES.md). Each one draws the numbers of EXPERIMENTS[id](t)
   (game/realms/topo/experiments-*.js). */
(function () {
  'use strict';
  const P = window.VGPics, n = P.num, m = (t, k) => (t + 10) % k;
  const ask = (on, v, pre = '') => pre + (on ? n(v[0]) : '?');
  /* An ellipse (or circle) as points, centre (cx, cy), half widths a and b. */
  const oval = (cx, cy, a, b, k = 48) => Array.from({ length: k }, (_, i) => [cx + a * Math.cos(i / k * 2 * Math.PI), cy + b * Math.sin(i / k * 2 * Math.PI)]);
  const box = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];

  /* Points 1..count in a row, with the nested open sets {1}, {1, 2}, … drawn as blobs that all start at the left. */
  const nest = (count, names, extra, o = {}) => {
    const blobs = [];
    for (let j = 1; j <= count; j++) blobs.push({ poly: oval((1 + j) / 2, 0, (j - 1) / 2 + .42, .32 + .11 * j), color: j === count ? 'muted' : 'cyan', fill: .04, width: 1.2 });
    const hi = .32 + .11 * count + .25;
    return { type: 'draw', title: o.title, x: [.3, Math.max(count, 4) + .7], y: [-hi - (o.low || 0), hi], items: [...blobs, ...extra, ...names.map((s, i) => ({ pt: [i + 1, 0], color: o.color ? o.color(i + 1) : 'ink', r: 4, label: s }))] };
  };
  /* A closed surface: an oval with `holes` handles (drawn as holes) and `caps` cross-caps (circles with a cross). */
  const surface = (holes, caps, title, o = {}) => {
    const k = holes + caps, W = Math.max(4, k * 1.3 + 1.4), items = [{ poly: oval(0, 0, W / 2, 1.5, 64), color: 'cyan', fill: .12 }];
    for (let i = 0; i < k; i++) {
      const x = -W / 2 + .7 + 1.3 * (i + .5) + (W - 1.4 - 1.3 * k) / 2;
      if (i < holes) items.push({ poly: oval(x, 0, .48, .26, 32), color: 'amber', fill: .5 });
      else items.push({ circle: [x, 0, .4], color: 'violet', fill: .2 }, { seg: [x - .28, -.28, x + .28, .28], color: 'violet', width: 2 }, { seg: [x - .28, .28, x + .28, -.28], color: 'violet', width: 2 });
    }
    return { type: 'draw', title, x: [-W / 2 - .3, W / 2 + .3], y: [-1.8, 1.8], ...o, items: [...items, ...(o.items || [])] };
  };
  /* A cable from a to b with the clamps that start at the places in `list` laid over it. */
  const cable = ({ a, b, L, list, ends, items = [], ...o }) => ({ type: 'draw', x: [a - 1, b + 1], y: [-1.6, 2.6], ...o, items: [{ seg: [a, 0, b, 0], color: 'cyan', width: 5 }, { pt: [a, 0], color: 'cyan', label: ends[0] }, { pt: [b, 0], color: 'cyan', label: ends[1] }, ...list.map((p, i) => ({ rects: [[p, p + L, .5 + (i % 2) * .7, .25 + (i % 2) * .7]], color: i % 2 ? 'violet' : 'amber', fill: .35 })), ...items] });
  /* Open clamps of length L laid over the cable [0, D]: k of them, each overlapping its neighbours a little. */
  const clamps = (D, L, on, v) => {
    const k = Math.floor(D / L) + 1, o = (L * k - D) / (k + 1), list = on ? Array.from({ length: k }, (_, i) => -o + i * (L - o)) : [-o];
    return cable({ a: 0, b: D, L, list, title: on ? `${n(v[0])} clamps cover the whole cable` : 'How many clamps cover the whole cable? ?', ends: ['0', n(D) + ' m'] });
  };
  /* A gluing word drawn round a polygon: letters with arrows, free edges in red. */
  const panel = (word, title, o = {}) => {
    const w = word.split(' '), N = w.length, R = 2, at = i => { const a = Math.PI / 2 + (i + .5) * 2 * Math.PI / N + (N === 3 ? 0 : 0); return [R * Math.cos(a), R * Math.sin(a)]; }, items = [{ poly: Array.from({ length: N }, (_, i) => at(i)), color: 'cyan', fill: .1, width: 1 }];
    w.forEach((x, i) => {
      const [a, b] = at(i), [c, d] = at((i + 1) % N), mx = (a + c) / 2, my = (b + d) / 2, free = x === 'free', back = x.length > 1 && !free;
      if (free) { items.push({ seg: [a, b, c, d], color: 'red', width: 3, dash: true }); }
      else { const [p, q, r, s] = back ? [c, d, a, b] : [a, b, c, d]; items.push({ seg: [p, q, (p + r) / 2 + (r - p) * .08, (q + s) / 2 + (s - q) * .08], color: x[0] === 'a' ? 'amber' : x[0] === 'b' ? 'violet' : 'lime', arrow: true, width: 2.5 }, { seg: [(p + r) / 2, (q + s) / 2, r, s], color: x[0] === 'a' ? 'amber' : x[0] === 'b' ? 'violet' : 'lime', width: 2.5 }); }
      const k = Math.hypot(mx, my) || 1; items.push({ text: [mx + mx / k * .45, my + my / k * .45], label: free ? 'free' : x[0], color: free ? 'red' : 'ink', size: 12 });
    });
    return { type: 'draw', title, x: [-3, 3], y: [-2.7, 2.7], ...o, items: [...items, ...(o.items || [])] };
  };
  /* A curve on the interval from a to b, its ends marked; dashed beyond the interval unless ghost is false. */
  const strain = ({ f, a, b, name, at = (a + b) * .5, ghost = true, items = [], ...o }) => ({ type: 'plot', ...o, items: [...(ghost ? [{ fn: f, color: 'muted', dash: true, width: 1.2 }] : []), { fn: f, from: a, to: b, color: 'cyan', label: name, at }, { pt: [a, f(a)], color: 'cyan' }, { pt: [b, f(b)], color: 'cyan' }, ...items] });
  /* Surfaces in a row joined by tubes. An oval is [x, half width, color, x of its texts, [[y, text], …]], a tube [from, to]. */
  const joined = (ovals, tubes, o = {}) => ({ type: 'draw', x: [-5.5, 5.5], y: [-2.4, 2.4], ...o, items: [...ovals.map(([x, w, color]) => ({ poly: oval(x, 0, w, 1.7), color, fill: .12 })), ...tubes.map(([p, q]) => ({ poly: [[p, .45], [q, .45], [q, -.45], [p, -.45]], color: 'amber', fill: .3 })), ...ovals.flatMap(([, , color, x, lines]) => lines.map(([y, label]) => ({ text: [x, y], label, color, size: 12 }))), ...tubes.map(([p, q]) => ({ text: [(p + q) / 2, -1.1], label: 'tube', color: 'amber', size: 12 }))] });
  /* One side of the regular N-gon whose corners all meet at one point, bowed inward, with its middle in direction c: 9 points, corners at distance 2. */
  const bowed = (N, c) => { const a = Math.PI / N, D = 2 * Math.cos(a) / Math.cos(2 * a), r = 2 * Math.sin(a) / Math.cos(2 * a), f0 = Math.atan2(2 * Math.sin(a), 2 * Math.cos(a) - D); return Array.from({ length: 9 }, (_, s) => { const f = 2 * Math.PI - f0 - (2 * Math.PI - 2 * f0) * s / 8, x = D + r * Math.cos(f), y = r * Math.sin(f); return [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)]; }); };
  /* A curve f and the line y = x on [0, 5]. */
  const crossing = ({ f, at, atF, items, ...o }) => ({ type: 'plot', ...o, items: [{ fn: z => z, color: 'muted', dash: true, label: 'y = x', at, from: 0, to: 5 }, { fn: f, color: 'cyan', label: 'f', at: atF, from: 0, to: 5 }, ...items] });
  const WORDS23 = ['a free a free', 'a free a⁻¹ free', 'free free free', 'a b a⁻¹ b⁻¹ free', 'a a free', 'a b a⁻¹ free b free', 'a free free a'];
  const SURF = [['sphere', 2, 0, 0], ['torus', 0, 1, 0], ['projective plane', 1, 0, 1], ['Klein bottle', 0, 0, 2]];

  P.register('topo', {
    q03: (t, v, on) => { const b = 1 + m(t, 9); return { type: 'draw', x: [-1, 20.5], y: [-b - .8, b + .8], items: [{ circle: [10, 0, b], color: 'violet', dash: true, fill: .06 }, { seg: [0, 0, 10, 0], color: 'cyan', label: 'distance 10' }, { pt: [0, 0], color: 'cyan', label: 'x' }, { pt: [10, 0], color: 'violet', label: 'y' }, { pt: [10 - b, 0], color: 'lime', label: ask(on, v, 'nearest z: ') }, { pt: [10 + b, 0], color: 'amber', label: 'farthest z' }], say: 'z can be anywhere on the dashed circle round y. It comes closest to x when it sits on the straight path between them.' }; },
    q04: (t, v, on) => { const x = t + 11, r = Math.min(x, 22 - x); return { type: 'line', title: `Open interval from 0 to 22, ends left out; x = ${n(x)}`, from: 0, to: 22, step: 1, marks: [{ at: 0, open: true, color: 'muted' }, { at: 22, open: true, color: 'muted' }, { at: x, color: 'cyan' }, { at: x - r, open: true, color: 'lime' }, { at: x + r, open: true, color: 'lime' }], spans: [{ from: x - r, to: x + r, color: 'lime', label: ask(on, v, 'radius ') }], say: 'A ball round x reaches equally both ways. Its ends are left out, so it may reach the nearer end of the interval.' }; },
    q05: (t, v, on) => { const k = 2 + m(t, 6), sp = Array.from({ length: k }, (_, i) => ({ from: 2 * i, to: 2 * i + 1, color: 'cyan', label: '' })), mk = on ? sp.flatMap(s => [{ at: s.from, color: 'lime' }, { at: s.to, color: 'lime' }]) : []; return { type: 'line', title: on ? `${k} closed pieces, ${n(v[0])} boundary points` : `${k} closed pieces, boundary points: ?`, from: -.5, to: 2 * k - .5, step: 1, spans: sp, marks: mk, say: 'A point is on the boundary when every tiny ball round it holds points in S and points outside. That happens only at the ends.' }; },
    q06: (t, v, on) => { const c = -4 + m(t, 9), L = Math.max(0, c), bar = (a, b, y, color, name) => [{ seg: [a, y, b, y], color, width: 4 }, { pt: [a, y], open: true, color }, { pt: [b, y], open: true, color }, { text: [-7.5, y], label: name, color, size: 12 }]; return { type: 'draw', x: [-9, 15], y: [-.8, 3.5], items: [...bar(-5, 5, 3, 'cyan', 'first'), ...bar(0, 9, 2, 'violet', 'second'), ...bar(c, c + 10, 1, 'amber', 'third'), { seg: [L, 3.3, L, -.2], color: 'muted', dash: true, width: 1 }, { seg: [5, 3.3, 5, -.2], color: 'muted', dash: true, width: 1 }, ...bar(L, 5, 0, 'lime', 'all three'), { text: [(L + 5) / 2 + 5.5, 0], label: ask(on, v, 'length '), color: 'lime' }], say: 'The part all three share starts at the latest left end and stops at the earliest right end.' }; },
    q07: (t, v, on) => { const k = 2 + m(t, 10); return { type: 'table', title: on ? `${k} points, each in or out: ${n(v[0])} open sets` : `${k} points, each in or out: ? open sets`, head: Array.from({ length: k }, (_, i) => String(i + 1)), rows: [Array.from({ length: k }, (_, i) => ({ s: i % 3 === 1 ? 'out' : 'in', fill: i % 3 === 1 ? 'red' : 'lime' })), Array.from({ length: k }, () => '× 2')], say: 'In the discrete topology every subset is open. Each point is either in or out, so each one doubles the count.' }; },
    q08: (t, v, on) => { const k = 4 + m(t, 8); return { ...nest(k, Array.from({ length: k }, (_, i) => String(i + 1)), on ? [{ poly: box(1.6, -.22, k + .4, .22), color: 'lime', fill: .35 }] : [], { title: on ? `closure of {2}: ${n(v[0])} points` : 'closure of {2}: ? points', color: i => i === 2 ? 'lime' : 'ink' }), say: 'Every nonempty open set starts at point 1. The closure of 2 is what is left after the biggest open set that misses 2.' }; },
    q09: (t, v, on) => { const k = 2 + m(t, 9); return { ...nest(k, Array.from({ length: k }, (_, i) => String(i + 1)), [], { title: on ? `${k} nested sets and the empty set: ${n(v[0])} open sets` : `${k} nested sets and the empty set: ? open sets` }), say: 'The basis sets sit inside each other, so a union of some of them is just the biggest one. Nothing new appears.' }; },
    q10: (t, v, on) => { const k = 2 + m(t, 8), j = Math.ceil(k / 2); return { ...nest(k, Array.from({ length: k }, (_, i) => String(i + 1)), [{ poly: box(.6, -.2, j + .4, .2), color: 'amber', fill: .3 }], { title: on ? `choices for the points sent to a: ${n(v[0])}` : 'choices for the points sent to a: ?', color: i => i <= j ? 'amber' : 'violet' }), say: 'The points sent to a must form an open set: none, or a block starting at 1. The rest go to b.' }; },
    q11: (t, v, on) => { const k = 1 + m(t, 6), L = 'ABCDEF'; return { ...nest(6, L.split(''), on ? [{ poly: box(k - .4, -.22, 6.4, .22), color: 'lime', fill: .35 }] : [], { title: on ? `closure of ${L[k - 1]}: ${n(v[0])} nodes` : `closure of ${L[k - 1]}: ? nodes`, color: i => i === k ? 'lime' : 'ink' }), say: 'Open sets grow from A. The closure of a node is that node and every node after it, since no open set before it can reach it.' }; },
    q15: (t, v, on) => ({ ...clamps(t + 14, 2, on, v), say: 'Each clamp is open, so its ends grip nothing. Neighbours must overlap, and the two ends of the cable need clamps that reach past them.' }),
    q16: (t, v, on) => { const b = 1 + m(t, 8), f = x => x * x - 4 * x + 1, fb = f(b), big = fb > 1 ? [b, fb] : [0, 1]; return strain({ f, a: 0, b, x: [-.5, 8.5], y: [-4, Math.max(2, fb) + 2], xlabel: 'x', name: 'f on the interval', items: [...(b > 2 ? [{ pt: [2, -3], color: 'violet', label: 'lowest' }] : []), { pt: big, color: 'lime', label: ask(on, v, 'largest ') }], say: 'On a closed interval a smooth curve always reaches a top and a bottom. Here the top sits at one of the two ends.' }); },
    q17: (t, v, on) => ({ ...clamps(t + 13, 3, on, v), say: 'Each open clamp leaves its own ends uncovered, so neighbours must overlap. Count how many 3 metre clamps that takes.' }),
    q23: (t, v, on) => { const w = WORDS23[m(t, 7)]; return { stack: [panel(w, `panel ${w}`), { type: 'table', rows: [['panel χ', n(v[2])], ['+ one disc per boundary circle', '+ ' + n(v[1])], ['closed hull χ', { s: on ? n(v[0]) : '?', fill: 'lime' }]] }], say: 'Sew matching letters together; the red free edges make the boundary circles. Each circle capped with a disc adds one face.' }; },
    q24: (t, v, on) => { const [A, a] = SURF[m(t, 4)], [B, b] = SURF[Math.floor((t + 10) / 4) % 4]; return { ...joined([[-3, 2.2, 'cyan', -3.1, [[.5, A], [-.4, `χ ${n(a)}`]]], [3, 2.2, 'violet', 3.1, [[.5, B], [-.4, `χ ${n(b)}`]]]], [[-1.05, 1.05]]), title: on ? `χ: ${n(a)} + ${n(b)} − 2 = ${n(v[0])}` : `χ: ${n(a)} + ${n(b)} − 2 = ?`, say: 'Cut a disc out of each surface and join the holes with a tube. Losing two discs takes 2 off the total χ.' }; },
    q25: (t, v, on) => { const g = 1 + m(t, 12); return { ...surface(g, 0, on ? `${g} holes: χ = 2 − 2 × ${g} = ${n(v[0])}` : `${g} holes: χ = 2 − 2 × ${g} = ?`), say: 'Start from a sphere with χ = 2. Each handle you add takes 2 away from χ.' }; },
    q26: (t, v, on) => { const k = 1 + m(t, 12); return { ...surface(0, k, on ? `${k} cross-caps: χ = 2 − ${k} = ${n(v[0])}` : `${k} cross-caps: χ = 2 − ${k} = ?`), say: 'Start from a sphere with χ = 2. Each cross-cap, a disc swapped for a twisted patch, takes 1 away.' }; },
    q27: (t, v, on) => { const a = 1 + m(t, 4), b = 1 + Math.floor((t + 10) / 4) % 5; return { ...surface(a, b, on ? `${a} handles count as ${2 * a} cross-caps, plus ${b}: ${n(v[0])}` : `${a} handles count as ${2 * a} cross-caps, plus ${b}: ?`), say: 'Once a surface has a cross-cap, each handle can be traded for two cross-caps. Then count them all.' }; },
    q29: (t, v, on) => { const k = 1 + m(t, 8); return { ...surface(k, 2, on ? `Klein bottle (2 cross-caps) + ${k} handles: ${n(v[0])}` : `Klein bottle (2 cross-caps) + ${k} handles: ?`), say: 'The panel sews into a Klein bottle, two cross-caps. Every torus joined on adds a handle, which is worth two more cross-caps.' }; },
    q33: (t, v, on) => { const u = t + 10, chi = v[1], holes = u <= 9 ? u : 0, caps = u <= 9 ? 0 : u - 9; return { stack: [surface(holes, caps), { type: 'line', from: -16, to: 2, step: 2, spans: [{ from: -16, to: -.3, color: 'violet', label: 'saddle' }, { from: .3, to: 2, color: 'amber', label: 'ball' }], marks: [{ at: chi, color: 'lime', label: on ? `χ ${n(chi)}, sign ${n(v[0])}` : 'χ here, sign ?' }] }], say: 'Curvature times area equals 2π times χ. Area is positive, so the curvature has the same sign as χ.' }; },
    q34: (t, v, on) => { const g = 2 + m(t, 7), N = 4 * g, pts = []; for (let i = 0; i < N; i++) pts.push(...bowed(N, (2 * i + 1) * Math.PI / N).slice(0, 8)); return { type: 'draw', title: on ? `${N} sides, all corners meet at one point: area ${n(v[0])}π` : `${N} sides, all corners meet at one point: area ?π`, x: [-2.6, 2.6], y: [-2.3, 2.3], items: [{ poly: pts, color: 'cyan', fill: .15 }, { pt: [2, 0], color: 'lime', label: 'tight corner' }], say: 'On a saddle-shaped surface the sides bow inward and the corners get thin. The less the angles add up to, the bigger the area.' }; },
    q38: (t, v, on) => { const s = 3 + m(t, 10), nodes = { H: [0, 0, ''] }, edges = []; for (let i = 0; i < s; i++) { const a = Math.PI / 2 + i * 2 * Math.PI / s; nodes['R' + i] = [Math.cos(a), Math.sin(a), '']; } for (let i = 0; i < s; i++) { const lit = i === 0; edges.push(['H', 'R' + i, { color: lit ? 'lime' : 'cyan' }], ['R' + i, 'R' + ((i + 1) % s), { color: lit || i === 0 ? 'lime' : 'violet', width: lit ? 3 : 2 }]); } edges.push(['H', 'R1', { color: 'lime', width: 3 }]); return { type: 'net', title: on ? `${s} spokes: ${n(v[0])} independent loops` : `${s} spokes: ? independent loops`, h: 200, nodes, edges, say: 'Each slice of the wheel, two spokes and one piece of rim, is a loop of its own. Every other loop is made from these.' }; },
    q39: (t, v, on) => { const Pp = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 22, 23, 24][t + 10], f = x => (x * x + Pp) / 10, x = 5 - Math.sqrt(25 - Pp); return { ...crossing({ f, equal: true, x: [0, 5], y: [0, 5], xlabel: 'x', at: 4.4, atF: 4.2, items: [{ pt: [x, x], color: 'lime', label: ask(on, v, 'fixed point ') }] }), say: 'f starts above the line y = x and ends below it, so the curve must cross it. That crossing is the fixed point.' }; },
    q40: (t, v, on) => { const k = Math.abs(t); return { type: 'draw', title: on ? `round B: 2 + ${n(t)} + 1 = ${n(v[0])}` : `round B: 2 + ${n(t)} + 1 = ?`, x: [-4.6, 4.6], y: [-2, 2.2], items: [{ poly: oval(-1.25, 0, 2.6, 1.6), color: 'cyan', fill: .05, width: 2 }, { poly: oval(1.25, 0, 2.6, 1.2), color: 'violet', fill: .05, width: 2 }, ...(k ? [{ circle: [0, 0, .7], color: t > 0 ? 'amber' : 'red', fill: .08, dash: false, width: Math.min(5, 1.5 + k * .3) }] : []), { pt: [-2.5, 0], color: 'ink', label: 'A' }, { pt: [0, 0], color: 'lime', label: 'B' }, { pt: [2.5, 0], color: 'ink', label: 'C' }, { text: [-2.6, 1.85], label: 'twice', color: 'cyan', size: 12 }, { text: [2.8, 1.5], label: 'once', color: 'violet', size: 12 }, { text: [0, -1.55], label: t ? `${n(t)} times` : 'skipped', color: t > 0 ? 'amber' : 'red', size: 12 }], say: 'Every circuit goes round B, so its winding number adds up all of them. A and C are each inside only some.' }; },
  });

  /* ---------- Problem pictures: the question's own numbers, "?" for what it asks (docs/PICTURES.md). ---------- */
  const many = (k, one, more) => `${n(k)} ${k === 1 ? one : more}`;
  const PAINT = ['cyan', 'violet', 'amber', 'lime', 'red'];
  /* A piece of the line is [left, right, left end in, right end in]; Infinity runs off the sheet; left = right is one point. */
  const pieceName = ([l, r, p, q]) => l === r ? `{${n(l)}}` : `${p ? '[' : '('}${n(l)}, ${n(r)}${q ? ']' : ')'}`;
  const bar = ([l, r, p, q], y, color, end, size = 5) => l === r ? [{ pt: [l, y], color, r: size }] : [{ seg: [l, y, Math.min(r, end), y], color, width: 4, arrow: r > end }, { pt: [l, y], color, open: !p }, ...(r > end ? [] : [{ pt: [r, y], color, open: !q }])];
  /* Pieces on rows of their own above one common axis, so nothing is joined or overlapped for the player. rows: [[name, piece, color], …], top first. */
  const strips = ({ rows, x, at, row = 20, items = [], ...o }) => ({ type: 'plot', x, y: [.4, rows.length + .6], h: 32 + row * rows.length, xticks: at.map(t => Array.isArray(t) ? t : [t, n(t)]), yticks: rows.some(r => r[0]) ? rows.map((r, i) => [rows.length - i, r[0]]) : [], ...o, items: [...rows.flatMap((r, i) => bar(r[1], rows.length - i, r[2] || PAINT[i % 5], x[1])), ...items] });
  const uniq = list => [...new Set(list)].sort((a, b) => a - b);
  /* Subsets of a small space as the columns of a table, one row per node: a filled cell means the node is in the set. A set is a bit mask. */
  const has = (mask, i) => (mask >> i & 1) === 1;
  const inSet = (mask, name, i, fill) => has(mask, i) ? { s: name, fill } : '';
  const count = mask => { let c = 0; for (; mask; mask >>= 1) c += mask & 1; return c; };
  const bySize = list => list.slice().sort((a, b) => count(a) - count(b) || a - b);
  /* Small holes and cross-caps in rows of up to `per`, centred at (cx, cy), drawn s times as large as in surface(). */
  const marksIn = (cx, cy, holes, caps, per, s) => {
    const k = holes + caps, rows = Math.ceil(k / per), out = [];
    for (let i = 0; i < k; i++) {
      const j = Math.floor(i / per), wide = j < rows - 1 ? per : k - per * (rows - 1), x = cx + (i % per - (wide - 1) / 2) * 1.12 * s, y = cy + ((rows - 1) / 2 - j) * 1.05 * s, d = .28 * s;
      if (i < holes) out.push({ poly: oval(x, y, .46 * s, .26 * s, 24), color: 'amber', fill: .5 });
      else out.push({ circle: [x, y, .4 * s], color: 'violet', fill: .2, width: 1.5 }, { seg: [x - d, y - d, x + d, y + d], color: 'violet', width: 1.5 }, { seg: [x - d, y + d, x + d, y - d], color: 'violet', width: 1.5 });
    }
    return out;
  };
  /* Just inside corner 1 of an N-sided panel(). */
  const cornerIn = N => { const c = Math.PI / 2 + Math.PI / N; return [1.55 * Math.cos(c), 1.55 * Math.sin(c)]; };
  const wordOf = w => w.map(x => x.free ? 'free' : x.L + (x.e < 0 ? '⁻¹' : '')).join(' ');
  /* The strain curves: s(x³ − 3m²x) + c or s(x − h)² + c. */
  const gauge = f => f.kind === 'c' ? x => f.s * (x * x * x - 3 * f.m * f.m * x) + f.c : x => f.s * (x - f.h) * (x - f.h) + f.c;
  /* Only the two ends of the curve F on [a, b], with a "?" over the middle: the turns are the player's to find. A stub is shorter than 1, and
     the turns of a gauge are whole numbers, so no stub holds one. lo and hi come from the stubs alone, so the frame does not give the extremes away. */
  const curveEnds = (F, a, b) => {
    const d = Math.min(.7, (b - a) * .2), ys = [F(a), F(a + d), F(b - d), F(b)], lo = Math.min(...ys), hi = Math.max(...ys);
    return { lo, hi, items: [{ fn: F, from: a, to: a + d, color: 'cyan' }, { fn: F, from: b - d, to: b, color: 'cyan' }, { pt: [a, F(a)], color: 'cyan' }, { pt: [b, F(b)], color: 'cyan' }, { text: [(a + b) / 2, (lo + hi) / 2], label: 'f: ?', color: 'cyan', size: 16 }] };
  };
  /* The sets whose compactness q15 asks about, in the generator's order. */
  const set15 = (kind, c, d) => {
    const one = (piece, x, at) => ({ rows: [['S', piece, 'violet']], x, at }), dots = list => list.map(p => ({ pt: [p, 1], color: 'violet', r: 3 }));
    if (kind < 3) return one([c, d, kind !== 1, kind === 0], [c - 1, d + 1], [c, d]);
    if (kind === 3 || kind === 9) return one([c, Infinity, kind === 3, false], [c - 1, c + 7], [c]);
    if (kind === 4) return { ...one([c, c, 1, 1], [c - 1, d + 3], [c, d, d + 2]), items: [{ pt: [d, 1], color: 'violet' }, { pt: [d + 2, 1], color: 'violet' }] };
    if (kind === 5) return { ...one([c, d, 1, 1], [c - 1, d + 4], [c, d, d + 1, d + 3]), items: bar([d + 1, d + 3, 1, 1], 1, 'violet', Infinity) };
    if (kind === 6) return { ...one([0, 0, 1, 1], [-5, 5], [-2, -1, 0, 1, 2]), items: [...[-4, -3, -2, -1, 1, 2, 3, 4].map(p => ({ pt: [p, 1], color: 'violet' })), { text: [-4.6, 1], label: '…' }, { text: [4.6, 1], label: '…' }] };
    return { ...one([1, 1, 1, 1], [-.12, 1.12], [[0, '0'], [1 / 3, '1/3'], [.5, '1/2'], [1, '1']]), items: [...dots(Array.from({ length: 40 }, (_, i) => 1 / (i + 1))), ...(kind === 8 ? [{ pt: [0, 1], color: 'violet' }] : [])] };
  };

  P.registerProblem('topo', {
    q03: ({ a, b, route }) => {
      const lo = Math.min(0, a - b), hi = a + b, k = Math.min(290 / (hi - lo), 84 / b), g = 16 / k, w = a > b ? 1.9 : 1.1, z = [a + b * Math.cos(w), b * Math.sin(w)];
      return { stack: [{ type: 'draw', title: 'z may be anywhere on a circle round y (half is drawn)', x: [lo - g, hi + g], y: [-1.3 * g, b + .6 * g], h: 138, items: [{ fn: x => Math.sqrt(Math.max(0, b * b - (x - a) * (x - a))), from: a - b, to: a + b, color: 'violet', dash: true, width: 1.6 }, { seg: [0, 0, a, 0], color: 'cyan', label: `${n(a)} km` }, { seg: [a, 0, z[0], z[1]], color: 'violet', label: `${n(b)} km` }, { seg: [0, 0, z[0], z[1]], color: 'lime', dash: true, label: 'd(x, z) = ?' }, { pt: [0, 0], color: 'cyan', label: 'x' }, { pt: [a, 0], color: 'violet', label: 'y' }, { pt: z, color: 'lime', label: 'z' }] }, { type: 'table', title: 'the courier’s stops in order; discrete distance ?', rows: [route] }], say: 'Mast z can swing round y, so its distance from x changes. The letters are the courier’s stops.' };
    },
    q04: ({ a, b, x, w, h, px, py }) => {
      const k = Math.min(92 / h, 200 / w), g = 14 / k;
      return { stack: [{ type: 'line', title: 'cable, ends left out: radius round the sensor ?', from: a - .4, to: b + .4, ticks: [a, b], spans: [{ from: a, to: b, color: 'cyan', label: '' }], marks: [{ at: a, open: true, color: 'cyan' }, { at: b, open: true, color: 'cyan' }, { at: x, color: 'lime', label: `sensor ${n(x)}` }] }, { type: 'draw', title: 'landing pad, edges left out: radius round the lamp ?', x: [-2 * g, w + 2 * g], y: [-1.3 * g, h + .3 * g], h: 134, items: [{ poly: box(0, 0, w, h), color: 'violet', dash: true, fill: .12 }, { text: [-.8 * g, -.7 * g], label: '0', color: 'muted', size: 12 }, { text: [w, -.7 * g], label: n(w), color: 'muted', size: 12 }, { text: [-.9 * g, h - .4 * g], label: n(h), color: 'muted', size: 12 }, { pt: [px, py], color: 'lime', label: `lamp (${n(px)}, ${n(py)})` }] }], say: 'A ball round the sensor or the lamp may grow only until it meets the nearest edge.' };
    },
    q05: ({ a, b, c, d, ca, cb, cc, cd, e }) => {
      const list = [[a, b, ca, cb], [c, d, cc, cd], ...(e > 0 ? [[e, e, 1, 1]] : [])], at = uniq(list.flatMap(p => [p[0], p[1]]));
      return { ...strips({ title: 'S is all these pieces together: boundary points ?', rows: list.map(p => [pieceName(p), p]), x: [at[0] - .7, at[at.length - 1] + .7], at, row: 30 }), say: 'Each piece of S has its own row. A filled end belongs to S and a hollow end does not.' };
    },
    q06: ({ a1, b1, a2, b2, a3, b3, fam, m: M, K }) => {
      const list = [[a1, b1, 0, 0], [a2, b2, 0, 0], [a3, b3, 0, 0]], at = uniq(list.flatMap(p => [p[0], p[1]])), ks = fam === 1 ? [2, 3, 4] : fam === 2 ? [1, 2, K] : [1, 2, 3], shut = fam === 1;
      const piece = k => [fam === 1 || fam === 3 ? 1 / k : -1 / k, fam === 0 || fam === 2 ? M + 1 / k : fam === 1 ? M - 1 / k : M, shut, shut];
      const text = [`in every (−1 ÷ k, ${n(M)} + 1 ÷ k), k = 1, 2, 3 …: open ?`, `union of all [1 ÷ k, ${n(M)} − 1 ÷ k], k = 2, 3, 4 …: open ?`, `in every (−1 ÷ k, ${n(M)} + 1 ÷ k), k = 1 to ${n(K)}: open ?`, `union of all (1 ÷ k, ${n(M)}), k = 1, 2, 3 …: open ?`, `in every (−1 ÷ k, ${n(M)}), k = 1, 2, 3 …: open ?`][fam];
      return { stack: [strips({ title: 'the drones: all three cover the points from ? to ?', rows: list.map(p => [pieceName(p), p]), x: [at[0] - .8, at[at.length - 1] + .8], at }), strips({ title: text, rows: ks.map(k => [`k = ${n(k)}`, piece(k), 'lime']), x: [-1.3, M + 1.3], at: [0, M], row: 17 })], say: 'Top: the stretch each drone covers. Below: three intervals of the family; the rest follow the same rule.' };
    },
    q07: ({ N, sets, m: M }) => ({ stack: [{ type: 'table', title: 'each column is one listed set: a topology ?', size: 13, rows: Array.from({ length: N }, (_, i) => [{ s: `node ${i + 1}`, color: 'muted' }, ...bySize(sets).map(x => inSet(x, n(i + 1), i, 'cyan'))]) }, { type: 'table', title: `${n(M)} nodes, every subset open: how many open sets ?`, size: 13, rows: [Array.from({ length: M }, (_, i) => ({ s: n(i + 1), color: 'violet' }))] }], say: 'A filled cell means the node is in that set. An empty column is the empty set.' }),
    q08: ({ N, sets, p }) => ({ type: 'table', title: `open sets as columns; closure of {${n(p)}}: ? nodes`, rows: Array.from({ length: N }, (_, i) => [{ s: `node ${i + 1}`, ...(i + 1 === p ? { fill: 'amber' } : { color: 'muted' }) }, ...bySize(sets).map(x => inSet(x, n(i + 1), i, i + 1 === p ? 'amber' : 'cyan'))]), say: `Each column is one open set, and the empty cells of a column make a closed set. Node ${n(p)} is lit.` }),
    q09: ({ N, basis, S }) => ({ type: 'table', title: 'columns: the basis sets, then the set to test', head: ['', ...basis.map(() => 'basis'), 'open ?'], rows: Array.from({ length: N }, (_, i) => [{ s: `node ${i + 1}`, color: 'muted' }, ...basis.map(x => inSet(x, n(i + 1), i, 'cyan')), inSet(S, n(i + 1), i, 'lime')]), say: 'Put basis columns together to make open sets. Can they make exactly the last column?' }),
    q10: ({ NX, TX, NY, TY, f }) => {
      const nodes = {}, Y = 'abc', row = Math.max(NX, NY), X = bySize(TX), V = bySize(TY);
      for (let i = 0; i < NX; i++) nodes['x' + i] = [2 * i - NX + 1, 1.1, n(i + 1), 'cyan'];
      for (let i = 0; i < NY; i++) nodes['y' + i] = [2 * i - NY + 1, 0, Y[i], 'violet'];
      return { stack: [{ type: 'net', title: 'the map f from X to Y: continuous ?', h: 118, nodes, edges: f.map((y, i) => ['x' + i, 'y' + y, { arrow: true, color: 'amber' }]) }, { type: 'table', title: 'columns: open sets of X, then open sets of Y', size: 13, rows: Array.from({ length: row }, (_, i) => [...X.map(x => i < NX ? inSet(x, n(i + 1), i, 'cyan') : ''), { s: '|', color: 'muted' }, ...V.map(x => i < NY ? inSet(x, Y[i], i, 'violet') : '')]) }], say: 'Arrows show where f sends each node. Each column below is one open set.' };
    },
    q11: ({ N, basis, x, on }) => ({ type: 'table', title: `columns: basic sets, then f; closure of {${'ABCDE'[x]}}: ? nodes`, size: 13, head: ['', ...basis.map(() => 'basic'), 'f'], rows: Array.from({ length: N }, (_, i) => { const name = 'ABCDE'[i]; return [{ s: name, ...(i === x ? { fill: 'amber' } : { color: 'muted' }) }, ...basis.map(b => inSet(b, name, i, i === x ? 'amber' : 'cyan')), has(on, i) ? { s: 'on', fill: 'lime' } : { s: 'off', color: 'muted' }]; }), say: 'Each column is one basic set. The last column says where the alarm map sends each node.' }),
    q15: ({ a, b, L10, kind, c, d }) => { const L = L10 / 10, from = a - .3 * L; return { stack: [cable({ a, b, L, list: [from], ends: ['', ''], title: 'fewest clamps to cover the whole cable: ?', type: 'plot', x: [a - 1.4, b + 1.4], y: [-.5, 1.7], h: 100, xticks: [[a, n(a)], [b, n(b)]], yticks: [], items: [{ text: [from + L / 2 + (b - a) * .05, 1.15], label: `one clamp: ${n(L)} m`, color: 'amber' }] }), strips({ ...set15(kind, c, d), title: 'the set S: compact ?', row: 30 })], say: 'Each clamp is open, so its own ends grip nothing. The set S is drawn below the cable.' }; },
    q16: ({ f, a, b }) => { const { lo, hi, items } = curveEnds(gauge(f), a, b), g = (hi - lo) * .14; return { type: 'plot', title: 'largest value of f: ?   smallest value: ?', x: [a - .6, b + .6], y: [lo - g, hi + g], xlabel: 'x', xticks: [[a, n(a)], [b, n(b)]], yticks: [], h: 200, items, say: `Only the two ends of the curve f are drawn, at x = ${n(a)} and x = ${n(b)}. The middle is left out.` }; },
    q17: ({ pieces, a, b, L10, f }) => {
      const at = uniq(pieces.flatMap(p => [p[0], p[1]])), { lo, hi, items } = curveEnds(gauge(f), a, b), u = hi - lo, L = L10 / 10, y = lo - .46 * u;
      return { stack: [{ ...strips({ title: 'the pieces of S, on two levels: components ?', rows: [['', [at[0], at[0], 1, 1]], ['', [at[0], at[0], 1, 1]]], x: [at[0] - .7, at[at.length - 1] + .7], at }), items: pieces.flatMap((p, i) => bar(p, 2 - i % 2, i % 2 ? 'violet' : 'cyan', Infinity)) }, { type: 'plot', title: 'fewest clamps on the cable: ?   largest value of f: ?', x: [a - .8, b + .8], y: [lo - .64 * u, hi + .1 * u], xticks: [[a, n(a)], [b, n(b)]], yticks: [], h: 150, items: [...items, { seg: [a, y, b, y], color: 'violet', width: 5 }, { rects: [[a - .3 * L, a + .7 * L, y + .12 * u, y - .12 * u]], color: 'amber', fill: .35 }, { text: [a + .7 * L + (b - a) * .22, y + .14 * u], label: `clamp ${n(L)} m`, color: 'amber', size: 12 }] }], say: 'Top: the pieces of S, hollow ends left out. Below: the cable, one clamp, and the two ends of the curve f.' };
    },
    q23: ({ w }) => ({ ...panel(wordOf(w), `panel ${wordOf(w)}: boundary circles ?`, { x: [-3, 3], h: 188, items: [{ text: cornerIn(w.length), label: '1', color: 'muted', size: 11 }] }), say: 'Sew matching letters arrow to arrow. The red dashed edges stay free. The 1 marks corner 1.' }),
    q24: ({ a, b, c }) => { const part = (i, x, color) => { const [name, chi] = SURF[i], t = name.split(' '); return [x, 1.75, color, x, t.length > 1 ? [[.85, t[0]], [.2, t[1]], [-.7, `χ ${n(chi)}`]] : [[.5, name], [-.4, `χ ${n(chi)}`]]]; }; return { ...joined([part(a, -4.6, 'cyan'), part(b, 0, 'violet'), part(c, 4.6, 'lime')], [[-3, -1.6], [1.6, 3]], { x: [-6.5, 6.5], y: [-2, 2] }), title: 'first two joined: χ ?   all three joined: χ ?', say: 'Every tube needs a small round hole cut in each of the two surfaces it joins.' }; },
    q25: ({ g, h }) => ({ stack: [surface(g, 0, `genus ${n(g)}: ${many(g, 'handle', 'handles')}, χ ?`, { h: 96 }), surface(0, 0, `another hull with χ = ${n(2 - 2 * h)}: how many handles ?`, { h: 74, items: [{ text: [0, 0], label: '?', color: 'lime', size: 20 }] })], say: 'Each hole is one handle. The second hull shows only its χ, so its handles are left out.' }),
    q26: ({ k, j }) => ({ stack: [surface(0, k, `sphere with ${many(k, 'cross-cap', 'cross-caps')}: χ ?`, { h: 96 }), surface(0, 0, `another sphere with χ = ${n(2 - j)}: how many cross-caps ?`, { h: 74, items: [{ text: [0, 0], label: '?', color: 'lime', size: 20 }] })], say: 'Each crossed circle is one cross-cap. The second hull shows only its χ, so its cross-caps are left out.' }),
    q27: ({ t, p }) => ({ stack: [surface(t, p, `${many(t, 'torus', 'tori')} and ${many(p, 'projective plane', 'projective planes')} joined: χ ?`, { h: 104 }), surface(0, 0, 'the same hull as a sphere with cross-caps only', { h: 74, items: [{ text: [0, 0], label: '?', color: 'lime', size: 20 }] })], say: 'Each hole comes from a torus and each crossed circle from a projective plane.' }),
    q29: ({ w, t, p }) => { const add = [t ? many(t, 'torus', 'tori') : '', p ? many(p, 'proj. plane', 'proj. planes') : ''].filter(Boolean).join(', '); return { ...panel(wordOf(w), `${wordOf(w)}, then add ${add}`, { x: [-2.9, 8.7], y: [-2.7, 2.7], items: [{ text: [3.35, 0], label: '+', size: 20 }, { poly: oval(6.2, 0, 2.3, 1.75), color: 'cyan', fill: .1 }, ...marksIn(6.2, 0, t, p, 3, 1)] }), say: 'Left: the panel to sew shut. Right: what is joined on, a hole for a torus and a cross for a projective plane.' }; },
    q33: ({ o1, h1, o2, h2, o3, h3 }) => {
      const one = (i, o, h, ask) => { const x = 3.95 * (i - 1); return [{ poly: oval(x, 0, 1.85, 1.5), color: 'cyan', fill: .1 }, ...marksIn(x, 0, o ? h : 0, o ? 0 : h, 4, .7), { text: [x, -1.95], label: o ? (h ? `genus ${n(h)}` : 'sphere') : many(h, 'cross-cap', 'cross-caps'), size: 12 }, { text: [x, -2.55], label: ask, color: 'lime', size: 12 }]; };
      return { type: 'draw', title: 'the three designs in order', x: [-5.95, 5.95], y: [-2.95, 1.6], items: [...one(0, o1, h1, 'sign of k ?'), ...one(1, o2, h2, 'sign of k ?'), ...one(2, o3, h3, 'k = −1, area ?')], say: 'Each hole is one unit of genus and each crossed circle is one cross-cap.' };
    },
    q34: ({ g, m: M }) => {
      const N = 4 * g, a = Math.PI / N, sub = String(g).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''), line = i => bowed(N, -Math.PI / 2 + (2 * i - 3) * a), items = [], ring = [], top = -2 * Math.cos(Math.min(5 * a, Math.PI)), wide = 2 * Math.sin(Math.min(5 * a, Math.PI / 2));
      const thread = (pts, o) => ({ poly: pts.concat(pts.slice().reverse()), fill: 0, ...o }), names = ['a₁', 'b₁', 'a₁⁻¹', 'b₁⁻¹'], u = Math.max((2 * wide) / 300, (top + 2.3) / 130);
      for (let i = 0; i < 4; i++) ring.push(...line(i));
      const inner = Array.from({ length: 17 }, (_, i) => { const c = -Math.PI / 2 + 4 * a - 8 * a * i / 16; return [1.25 * Math.cos(c), 1.25 * Math.sin(c)]; });
      items.push({ poly: ring.concat(inner), color: 'cyan', fill: .14, width: .01 }, thread(line(-1).slice(4), { color: 'muted', dash: true }), thread(line(4).slice(0, 5), { color: 'muted', dash: true }));
      for (let i = 0; i < 4; i++) {
        const s = line(i), c = -Math.PI / 2 + (2 * i - 3) * a, color = i % 2 ? 'violet' : 'amber', [p, q] = i < 2 ? [s[3], s[5]] : [s[5], s[3]];
        items.push(thread(s, { color, width: 2.5 }), { seg: [p[0], p[1], q[0], q[1]], color, arrow: true, width: 2.5 }, { text: [s[4][0] + 15 * u * Math.cos(c), s[4][1] + 15 * u * Math.sin(c)], label: names[i], color, size: 12 });
      }
      items.push({ pt: [0, -2], color: 'lime' }, { text: [0, -1.42], label: 'inside', color: 'cyan', size: 12 }, { text: [0, -2 - 14 * u], label: 'angle π ÷ ?', color: 'lime', size: 12 });
      return { type: 'draw', title: `first 4 sides, and so on to b${sub}⁻¹; k = −1 ÷ ${n(M)}, area ?`, x: [-wide - 12 * u, wide + 12 * u], y: [-2 - 24 * u, Math.max(top, -1.2) + 8 * u], h: 176, items, say: `Only the sides of one unit of genus are drawn; the tile has genus ${n(g)}. All corners are alike.` };
    },
    q38: ({ kind, x, y }) => {
      if (kind === 0) { const two = x * y === 2, k = Math.min(112 / y, 230 / x), g = 14 / k; return { type: 'draw', title: `cable grid, ${two ? 'outline only' : 'one cell drawn'}: V ?, E ?, loops ?`, x: [-5 * g, x + 5 * g], y: [-1.6 * g, y + .6 * g], h: 162, items: [{ poly: box(0, 0, x, y), color: 'cyan', fill: .06 }, ...(two ? [] : [{ poly: box(0, y - 1, 1, y), color: 'lime', fill: .3 }, ...[[0, y], [1, y], [0, y - 1], [1, y - 1]].map(p => ({ pt: p, color: 'amber', r: 4 }))]), { text: [x / 2, -.9 * g], label: many(x, 'cell wide', 'cells wide') }, { text: [x + 2.7 * g, y / 2], label: many(y, 'cell tall', 'cells tall') }], say: two ? 'Only the outline of the grid is drawn. Its square cells and its junctions are left out.' : 'One cell is drawn with a junction at each corner. Fill the whole outline with cells like it.' }; }
      const at = i => { const c = Math.PI / 2 + (i ? -1 : 1) * Math.PI / x; return [Math.cos(c), Math.sin(c)]; }, [p, q] = [at(0), at(1)], rim = { poly: oval(0, 0, 1, 1), color: 'muted', dash: true, fill: 0, width: 1.4 }, far = { x: [-1.9, 1.9], y: [-1.12, 1.2], h: 176 };
      if (kind === 1) return { type: 'draw', title: `wheel with ${n(x)} spokes, two drawn: V ?, E ?, loops ?`, ...far, items: [rim, { seg: [0, 0, ...p], color: 'cyan' }, { seg: [0, 0, ...q], color: 'cyan' }, { seg: [...p, ...q], color: 'violet' }, { pt: [0, 0], color: 'amber' }, { text: [0, -.2], label: 'hub', color: 'amber' }, { pt: p, color: 'amber' }, { pt: q, color: 'amber' }, { text: [0, -.6], label: `${n(x)} spokes in all` }], say: 'One slice of the wheel is drawn: two spokes and the rim cable between them. The rest is alike.' };
      return { type: 'draw', title: `${n(x)} posts, two drawn: V ?, E ?, loops ?`, ...far, items: [rim, { seg: [...p, ...q], color: 'cyan' }, { pt: p, color: 'amber' }, { pt: q, color: 'amber' }, { text: [0, .05], label: `${n(x)} posts in all` }, { text: [0, -.2], label: 'every pair joined' }], say: 'Two posts and the cable between them are drawn. Every other pair is joined in the same way.' };
    },
    q39: ({ s, P: c }) => { const f = x => (s > 0 ? x * x + c : c - x * x) / 10; return { ...crossing({ f, title: 'x from 0 to 5: where does f cross y = x ?', x: [-.5, 5.5], y: [-.3, 5.3], h: 200, xticks: [], yticks: [], at: s > 0 ? 3.9 : 1, atF: s > 0 ? 3 : 2, items: [{ seg: [0, 0, 0, f(0)], color: 'amber', label: 'g(0) ?' }, { seg: [5, 5, 5, f(5)], color: 'amber', label: 'g(5) ?' }] }), say: 'The amber lines are the gaps g between f and the line y = x at the two ends.' }; },
    q40: ({ c1, t1, c2, t2, c3, t3 }) => {
      const X = { A: -2.6, B: 0, C: 2.6 }, items = [], say = 'Each oval is one circuit. Its arrow shows the way round and its label how many times.';
      [[c1, t1], [c2, t2], [c3, t3]].forEach(([set, t], i) => {
        const l = X[set[0]], r = X[set[set.length - 1]], cx = (l + r) / 2, w = (r - l) / 2 + .72 + .24 * i, h = .95 + .34 * i, color = PAINT[i], c = [2.2, -1.57, .95][i], x = cx + w * Math.cos(c), y = h * Math.sin(c), dx = -w * Math.sin(c), dy = h * Math.cos(c), q = .3 * (t > 0 ? 1 : -1) / Math.hypot(dx, dy), k = Math.abs(t);
        items.push({ poly: oval(cx, 0, w, h), color, fill: .04, width: 2 }, { seg: [x - dx * q, y - dy * q, x + dx * q, y + dy * q], color, arrow: true }, { text: [x + [-.5, 0, .5][i], y + [.42, -.4, .42][i]], label: k === 1 ? 'once' : k === 2 ? 'twice' : `${n(k)} times`, color, size: 12 });
      });
      for (const s of 'ABC') items.push({ pt: [X[s], 0], color: 'ink', r: 4 }, { text: [X[s], -.38], label: s });
      return { type: 'draw', title: 'winding round A ?, B ?, C ?', x: [-5, 5], y: [-2.3, 2.3], items, say };
    },
  });
})();
