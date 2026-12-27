/* Genesis core: can the Kestrel set down here? Contract v0.3. Pure: reads the world, changes nothing.
   Ship-local meters: +Y up, -Z forward along the heading, +X right, origin at the deck centre, 0.66 m above the soles
   (the raised v0.3 stance: the legs take up to 0.30 m either way, the belly is 0.42 m above the foot plane).
   The ship settles onto the best-fit plane of its four feet. Heights are compared along the local vertical; at the 10
   degree tilt limit that differs from measuring square to the plane by under 2 %. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./math.js'));
  else root.GenesisCore = Object.assign(root.GenesisCore || {}, factory(root.GenesisCore));
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M) {
  'use strict';
  const { DEG, dot, cross, add, mul, mad, unit, tangent, turnHeading, arc, transport, angle } = M;
  const KESTREL = Object.freeze({
    feet: [[-2.55, -.66, -3.7], [2.55, -.66, -3.7], [-2.55, -.66, 3.7], [2.55, -.66, 3.7]],
    hinge: [0, 0, 5], ramp: [0, -.66, 7.5], rampHalf: 1.08, rampThick: .085, stripEnd: 8, exit: [0, -.66, 8.35], seat: [0, 1.62, -3.06],
    minDry: .1, maxTilt: 10 * DEG, maxRock: .3, rampBelow: .6, rampAbove: .35, minHull: .05, maxVertical: 1.5, maxLateral: .5
  });
  const REASONS = Object.freeze(['feet-wet', 'tilt', 'rock', 'ramp', 'hull', 'obstacle', 'vertical-speed', 'lateral-speed']);

  /* Underside of the near exterior: [x, [z, y], ...] on the +X side, y linear between the z values, mirrored for -X. The
     numbers are the lowest point of Kestrel-Near.glb around each column. The legs are left out: the rock limit is what
     governs the ground at the feet. Rows are at most 1 m apart, ends included. The finest terrain octave has 11 m cells,
     so ground between samples can stand about 2 cm higher than measured; minHull covers that. */
  const UNDERSIDE = [
    [0, [-6.69, -.24], [5.1, -.24]], [1, [-6.69, -.24], [5.1, -.24]], [2, [-6.69, -.24], [5.2, -.24]],
    [3, [-5.6, -.24], [5.2, -.24]], [3.3, [-4.9, -.07], [5.1, -.07]], [3.6, [-4.5, .18], [5.1, .18]],
    [4, [-3.98, .46], [5.35, .46]], [4.8, [-3.98, .54], [-2, .4], [0, .34], [2, .31], [3.6, .3], [5.35, .25]],
    [5.6, [-3.98, .8], [-2, .67], [0, .6], [2, .56], [5.35, .53]], [6.2, [-3.2, 1.35], [0, 1.05], [5.35, .95]],
    [6.8, [1, 1.83], [4.6, 1.83]], [7.4, [1.9, 2.15], [4.6, 2.15]], [8, [2.9, 2.47], [4.7, 2.47]], [8.66, [3.3, 2.7], [4.9, 2.7]]
  ];
  const HULL = [];
  for (const [x, ...keys] of UNDERSIDE) for (let k = 0; k + 1 < keys.length; k++) {
    const [z0, y0] = keys[k], [z1, y1] = keys[k + 1], cells = Math.ceil(z1 - z0), last = k + 2 === keys.length;
    for (let i = 0; i < cells + (last ? 1 : 0); i++) for (const side of x ? [1, -1] : [1]) HULL.push([side * x, y0 + (y1 - y0) * i / cells, z0 + (z1 - z0) * i / cells]);
  }
  /* Ground plan of everything that must be free of standing things, [part, x half-width range, z range]: the hull with its
     feet, the pods, the wings, and the strip a person walks out on. */
  const PLAN = [['hull', 0, 3.4, -6.69, 5.42], ['hull', 3.4, 6.36, -3.98, 5.42], ['hull', 6.36, 8.66, -.1, 4.91], ['exit', 0, KESTREL.rampHalf, 5, 8.85]];
  /* An obstacle is {n: unit direction, radius: m, 0 or more, id}. */
  const sound = o => !!o && Array.isArray(o.n) && o.n.length === 3 && o.n.every(Number.isFinite) && Math.abs(Math.hypot(...o.n) - 1) < 1e-3 && Number.isFinite(o.radius) && o.radius >= 0;
  const soundList = list => !list || (Array.isArray(list) && list.every(sound));
  /* The first obstacle whose circle touches the plan, or null. Heights are not considered: anything listed blocks. A list
     with a damaged entry cannot be trusted, so it blocks everywhere, with invalid: true. */
  function obstruction(world, n, h, list) {
    if (!soundList(list)) { const o = Array.isArray(list) ? list.find(q => !sound(q)) : null; return { id: o && o.id !== undefined ? o.id : null, part: 'hull', invalid: true }; }
    const right = cross(h, n);
    for (const o of list || []) {
      const s = angle(n, o.n) * (world.radius + world.surface(n)), r = o.radius;
      if (s > 11.2 + r) continue;
      const t = s > 1e-9 ? tangent(n, o.n) : h, x = Math.abs(s * dot(t, right)), z = -s * dot(t, h);
      for (const [part, x0, x1, z0, z1] of PLAN) if (!(Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)) > r)) return { id: o.id === undefined ? null : o.id, part };
    }
    return null;
  }
  const ACROSS = [-1, -.5, 0, .5, 1].map(k => k * KESTREL.rampHalf);

  // Terrain under a ship-local x, z: its height, and how far it stands above the ground below the ship, along n.
  function prober(world, n, h) {
    const right = cross(h, n), base = world.radius + world.surface(n);
    return (x, z) => {
      const d = unit([n[0] * base + right[0] * x - h[0] * z, n[1] * base + right[1] * x - h[1] * z, n[2] * base + right[2] * x - h[2] * z]);
      const height = world.height(d);
      return { height, y: (world.radius + height) * dot(d, n) - base };
    };
  }
  // The feet are symmetric about the origin, so the least-squares plane has this closed form.
  function fit(ys) {
    const x = KESTREL.feet[1][0], z = KESTREL.feet[2][2];
    return { mean: (ys[0] + ys[1] + ys[2] + ys[3]) / 4, sx: (ys[1] + ys[3] - ys[0] - ys[2]) / (4 * x), sz: (ys[2] + ys[3] - ys[0] - ys[1]) / (4 * z) };
  }

  /* motion: {vertical, lateral} speeds in m/s, default 0. Returns {ok, reason, details}; reason is the first failure in the
     order of REASONS, or null. The ramp and hull numbers are null when an earlier ground check already failed. The rigid
     ramp turns on its hinge until its outer edge rests on the highest ground there. obstacles, optional: see obstruction. */
  function landingCheck(world, n0, h0, motion, obstacles) {
    const n = unit(n0), h = tangent(n, h0 || [0, 1, 0]), K = KESTREL, v = motion || {}, probe = prober(world, n, h);
    const feet = K.feet.map(p => probe(p[0], p[2])), ys = feet.map(f => f.y), P = fit(ys), on = (x, z) => P.mean + P.sx * x + P.sz * z;
    const d = {
      footHeights: feet.map(f => f.height), tilt: Math.atan(Math.hypot(P.sx, P.sz)),
      rock: Math.max(...K.feet.map((p, i) => Math.abs(ys[i] - on(p[0], p[2])))),
      legs: K.feet.map((p, i) => ys[i] - on(p[0], p[2])), // each leg's travel, + up
      rampHeight: null, rampGap: null, rampLow: null, rampHigh: null, rampClear: null, rampIssue: null, hullClear: null, hullAt: null, obstacle: null,
      vertical: v.vertical === undefined ? 0 : Math.abs(v.vertical), lateral: v.lateral === undefined ? 0 : Math.abs(v.lateral)
    };
    // Written as "not within limit" so an invalid number fails instead of passing.
    const answer = reason => ({ ok: !reason, reason, details: d });
    if (!d.footHeights.every(q => q > K.minDry)) return answer('feet-wet');
    if (!(d.tilt <= K.maxTilt)) return answer('tilt');
    if (!(d.rock <= K.maxRock)) return answer('rock');

    // rampLow and rampHigh: ground at the outer edge against the ramp foot on the plane, positive when the ground is higher.
    const edge = ACROSS.map(x => { const g = probe(x, K.ramp[2]); return { height: g.height, up: g.y - on(x, K.ramp[2]) }; });
    d.rampHeight = edge[2].height; d.rampGap = edge[2].up;
    d.rampLow = Math.min(...edge.map(e => e.up)); d.rampHigh = Math.max(...edge.map(e => e.up)); d.rampClear = Infinity;
    let dry = edge.every(e => e.height > K.minDry);
    const drop = -K.ramp[1], run = K.ramp[2] - K.hinge[2];
    for (let z = K.hinge[2]; z <= K.stripEnd + 1e-9 && dry; z += .5) for (const x of ACROSS) {
      const g = probe(x, z); dry = dry && g.height > K.minDry;
      if (z >= K.ramp[2]) continue;
      const under = drop - K.rampThick + (d.rampHigh - drop + K.rampThick) * (z - K.hinge[2]) / run;
      d.rampClear = Math.min(d.rampClear, under - (g.y - on(x, z)));
    }
    d.rampIssue = !dry ? 'wet' : !(d.rampHigh <= K.rampAbove) ? 'high' : !(d.rampLow >= -K.rampBelow) ? 'low' : !(d.rampClear >= 0) ? 'blocked' : null;
    if (d.rampIssue) return answer('ramp');

    d.hullClear = Infinity;
    for (const p of HULL) {
      const gap = on(p[0], p[2]) + drop + p[1] - probe(p[0], p[2]).y;
      if (gap < d.hullClear) { d.hullClear = gap; d.hullAt = [p[0], p[2]]; }
    }
    if (!(d.hullClear >= K.minHull)) return answer('hull');
    d.obstacle = obstruction(world, n, h, obstacles);
    if (d.obstacle) return answer('obstacle');
    if (!(d.vertical <= K.maxVertical)) return answer('vertical-speed');
    if (!(d.lateral <= K.maxLateral)) return answer('lateral-speed');
    return answer(null);
  }

  /* The middle of the widest range of headings that passes at this same spot, so that steering by hand has room. Found every
     5 degrees, then measured every 1. {turn, heading, margin}: turn in radians, + right; margin is how far either side of it
     still passes (whole degrees, in radians). Of equally wide ranges, the one that needs the smaller turn. Null when none
     passes. A hint only: nothing is moved. */
  function headingHint(world, n0, h0, obstacles) {
    if (!soundList(obstacles)) return null;
    const n = unit(n0), h = tangent(n, h0), known = new Map();
    const fits = d => { const k = ((d % 360) + 360) % 360; if (!known.has(k)) known.set(k, landingCheck(world, n, k ? turnHeading(n, h, k * DEG) : h, null, obstacles).ok); return known.get(k); };
    const short = d => Math.abs(((d + 180) % 360 + 360) % 360 - 180);
    const coarse = []; for (let d = 0; d < 360; d += 5) coarse.push(fits(d));
    if (!coarse.includes(true)) return null;
    let best = null;
    const offer = (from, to) => { const width = to - from, mid = Math.floor((from + to) / 2); if (!best || width > best.width || (width === best.width && short(mid) < short(best.mid))) best = { width, mid, margin: Math.min(mid - from, to - mid) }; };
    if (!coarse.includes(false)) { let d = 0; while (d < 360 && fits(d)) d++; if (d === 360) return { turn: 0, heading: h, margin: Math.PI }; }
    // Each coarse run is walked degree by degree, 4 degrees past both ends, and may turn out to be several ranges.
    const seen = new Set();
    for (let i = 0; i < 72; i++) {
      if (!coarse[i] || seen.has(i * 5)) continue;
      let a = i * 5, b = a; while (b - a < 360 && fits(a - 1)) a--; while (b - a < 359 && fits(b + 1)) b++;
      for (let d = a; d <= b; d++) seen.add((d % 360 + 360) % 360);
      offer(a, b);
    }
    const d = ((best.mid + 180) % 360 + 360) % 360 - 180;
    return { turn: d * DEG, heading: d ? turnHeading(n, h, d * DEG) : h, margin: best.margin * DEG };
  }
  // Direction of travel from n to m along the shortest way, radians, + right of heading h.
  function turnToward(n, h, m) { const t = tangent(n, add(m, mul(n, -dot(m, n)))); return Math.atan2(dot(t, cross(h, n)), dot(t, h)); }
  const compass = (n, h) => { const a = turnToward(n, tangent(n, [0, 1, 0]), arc(n, h, .01)) / DEG; return (a + 360) % 360; }; // clockwise from north

  // Quick no: the ground 3 m around leans so far beyond the tilt limit that no heading can bring it under.
  function tooSteep(world, n) {
    const probe = prober(world, n, tangent(n, [0, 1, 0]));
    return Math.hypot(probe(3, 0).y - probe(-3, 0).y, probe(0, 3).y - probe(0, -3).y) / 6 > 2 * Math.tan(KESTREL.maxTilt);
  }

  /* The nearest tested landing within radius meters, on rings 3 m apart. h is the present heading, if given; the one
     returned is headingHint's. {n, h, distance, bearing (degrees clockwise from north), turn (radians from h to face it)} or null. */
  function nearestSafe(world, n0, radius, h0, obstacles) {
    if (!soundList(obstacles)) return null;
    const n = unit(n0), h = tangent(n, h0 || [0, 1, 0]), right = cross(h, n), limit = radius > 0 ? radius : 120;
    for (let r = 0; r <= limit; r += 3) {
      const count = r ? Math.ceil(2 * Math.PI * r / 3) : 1;
      for (let i = 0; i < count; i++) {
        const a = 2 * Math.PI * i / count, m = add(mul(h, Math.cos(a)), mul(right, Math.sin(a))), s = r / world.radius, p = r ? arc(n, m, s) : n;
        if (world.height(p) <= KESTREL.minDry || tooSteep(world, p)) continue;
        const hint = headingHint(world, p, r ? tangent(p, transport(h, n, m, s)) : h, obstacles);
        if (hint) return { n: p, h: hint.heading, distance: angle(n, p) * world.radius, bearing: r ? compass(n, m) : 0, turn: r ? turnToward(n, h, p) : 0 };
      }
    }
    return null;
  }

  /* Where the ship's deck is, planet-local meters. Settled on the plane of its feet when landed; level with its soles at
     altitude when flying. at(p) places a ship-local point. */
  function shipFrame(world, n, h, altitude, landed) {
    let up = n, soles = world.radius + world.surface(n) + (altitude || 0), forward = tangent(n, h);
    if (landed) {
      const probe = prober(world, n, forward), P = fit(KESTREL.feet.map(p => probe(p[0], p[2]).y)), right = cross(forward, n);
      soles += P.mean; up = unit(add(n, add(mul(right, -P.sx), mul(forward, P.sz)))); forward = tangent(up, forward);
    }
    const right = cross(forward, up), origin = mad(mul(n, soles), up, -KESTREL.feet[0][1]);
    return { origin, up, forward, right, at: p => add(origin, add(mul(right, p[0]), add(mul(up, p[1]), mul(forward, -p[2])))) };
  }
  // The spot on the ground z meters behind the deck centre, and the heading of someone walking away down the ramp.
  function behindShip(world, ship, z) {
    const back = mul(ship.h, -1), a = z / (world.radius + world.surface(ship.n)), n = arc(ship.n, back, a);
    return { n, h: tangent(n, transport(back, ship.n, back, a)) };
  }
  /* ---- on foot around the landed ship ---- */
  /* What a walker cannot enter, [x half-width, z from, z to]: the hull, pods and wings of PLAN with 0.4 m added, more than
     the eye leans off the vertical at the tilt limit. All of it blocks at any height, the raised wings too. The way in
     behind the ramp stays open up to 0.3 m from the stern door. */
  const SOLID = [[3.8, -7.1, 5.82], [6.76, -4.38, 5.82], [9.06, -.5, 5.31]], DOOR = 5.3;
  const inside = (x, z) => !(Math.abs(x) <= KESTREL.rampHalf && z >= DOOR) && SOLID.some(s => Math.abs(x) <= s[0] && z >= s[1] && z <= s[2]);
  function deckPlan(world, ship) {
    const n = ship.n, h = ship.h, right = cross(h, n), base = world.radius + world.surface(n);
    return {
      right, to: m => { const c = dot(m, n); return c > .9 ? [dot(m, right) / c * base, -dot(m, h) / c * base] : null; },
      from: (x, z) => unit(add(mul(n, base), add(mul(right, x), mul(h, -z))))
    };
  }
  const insideShip = (world, ship, n) => { const p = deckPlan(world, ship).to(n); return !!p && inside(p[0], p[1]); };
  // A step on foot from a to b: null when nothing is in the way, else where it ends, sliding along the hull, and which
  // ship-local directions were stopped. Someone already inside may walk out.
  function aroundShip(world, ship, a, b) {
    const plan = deckPlan(world, ship), p = plan.to(a), q = plan.to(b);
    if (!p || !q || Math.min(Math.hypot(...p), Math.hypot(...q)) > 30 || inside(p[0], p[1])) return null;
    const count = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / .1)), dx = (q[0] - p[0]) / count, dz = (q[1] - p[1]) / count;
    let x = p[0], z = p[1], across = false, along = false;
    for (let i = 0; i < count; i++) {
      if (!inside(x + dx, z + dz)) { x += dx; z += dz; }
      else if (!inside(x + dx, z)) { x += dx; along = true; }
      else if (!inside(x, z + dz)) { z += dz; across = true; }
      else { across = along = true; break; }
    }
    return across || along ? { n: x === p[0] && z === p[1] ? a.slice() : plan.from(x, z), across, along, right: plan.right } : null;
  }
  // The point to walk toward to reach the ramp apron: the apron itself, or a corner to go round when the hull is between.
  function wayToRamp(world, ship, n) {
    const plan = deckPlan(world, ship), p = plan.to(n), end = [0, KESTREL.stripEnd], apron = plan.from(...end);
    if (!p || Math.hypot(...p) > 60) return apron;
    const clear = (a, b) => { const k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .2); for (let i = 1; i <= k; i++) if (inside(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k)) return false; return true; };
    if (clear(p, end)) return apron;
    const s = p[0] < 0 ? -1 : 1; for (const c of [[s * 10.5, 7], [s * 10.5, -8]]) if (clear(p, c)) return plan.from(...c);
    return apron;
  }
  return { insideShip, aroundShip, wayToRamp, landingCheck, headingHint, nearestSafe, turnToward, compass, shipFrame, behindShip, KESTREL, LANDING_REASONS: REASONS };
});
