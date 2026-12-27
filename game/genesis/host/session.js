/* Genesis host: one expedition in progress, without graphics. window.GenesisHost.Session, or require() in Node.
   It joins the headless core (window.GenesisCore, game/genesis/core), input, scenes and checkpoints:
     start()     opens the saved expedition, or a new one, or says why it must not (nothing is overwritten)
     tick(dt)    reads input, runs actions, steps the core in the scenes where the player moves
     back()      Android Back: first pauses and saves, then saves and leaves. Always handled, never closes the app
   Events go to onEvent(name, detail): started, scene, action, saved, save-failed, conflict, refused, leave, leave-blocked.

   Flight is one continuous height from the ground to orbit (GenesisCore.pilot). Scenes only name the part of the flight:
   changing scene never moves the ship. Buttons set a goal the ship flies to by itself; Climb, Descend or Hold ends it.
     land()    sinks to a touchdown, only from a spot that passes landingCheck (contract v0.3), which is checked again on
               pressing, and once more with the real speeds on touching. A failure climbs away by itself.
     around()  gives up the approach and climbs to safe clearance
     landing() what the approach display shows: the reason in words, a turn that would fit, the nearest safe spot
   landingCheck knows the terrain only, not rocks or other obstacles. */
(function (root, factory) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports, H = root.GenesisHost || {};
  var api = factory(node ? require('./input.js') : H.Input, node ? require('./scenes.js') : H.Scenes, node ? require('./checkpoint.js') : H.Checkpoint);
  if (node) module.exports = api;
  else { root.GenesisHost = H; H.Session = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Input, Scenes, Checkpoint) {
'use strict';
var ORBIT_GOAL = 360, BOARD_M = 5, NEAR_M = 120, BOARD_STEP_M = 1.5, AUTOSAVE_S = 10, CLOCK_S = 30, MAX_DT = 0.25;
var ALOFT = { orbit: true, descent: true, ascent: true };
var MOVING = { orbit: true, descent: true, surface: true, ascent: true };
var WORLD = { planetId: 'pelara', seed: 847291, generatorVersion: 'pelara-r01', radius: 480 };
/* The basin landing proposed in NOTES-CX v02-fit. bearing: degrees clockwise from north. */
var SPAWN = { lat: 15.390625, lon: 5.015625, bearing: 260 };
/* What GenesisCore.landingCheck reports, in the player's words. */
var WHY = { 'feet-wet': 'A landing foot would stand in water', tilt: 'The ground is too steep for the ship', rock: 'The ground is too uneven for the landing feet', ramp: 'The ramp cannot meet the ground', hull: 'The hull, a pod or a wing would touch the ground', obstacle: 'Something stands where the ship would land', 'vertical-speed': 'That was too fast to set down safely', 'lateral-speed': 'The ship is still moving sideways' };
var RAMP = { wet: 'The way out would be in water', high: 'The ground blocks the ramp', low: 'The ramp would end above the ground', blocked: 'The ground blocks the path under the ramp' };
function why(r) { return (r.reason === 'obstacle' && r.details.obstacle.invalid ? 'The list of rocks and buildings is damaged, so no landing is safe' : null) || (r.reason === 'obstacle' && r.details.obstacle.part === 'exit' ? 'Something stands in the way out' : null) || (r.reason === 'ramp' && RAMP[r.details.rampIssue]) || WHY[r.reason] || 'The ship cannot stand here'; }

/* The four feet and the ramp for the approach display. feet: front left, front right, rear left, rear right, each 'ok' or
   'bad'; ramp and hull also 'unknown' when an earlier check already failed. */
var FEET = ['front left', 'front right', 'rear left', 'rear right'];
function gearOf(r, K) {
  var d = r.details, id = r.reason, bad = FEET.map(function (f, i) { return id === 'tilt' || (id === 'feet-wet' && !(d.footHeights[i] > K.minDry)) || (id === 'rock' && Math.abs(d.legs[i]) > K.maxRock); });
  var early = /^(feet-wet|tilt|rock)$/.test(id || ''), exit = id === 'obstacle' && d.obstacle.part === 'exit', names = FEET.filter(function (f, i) { return bad[i]; }).join(', ');
  return { feet: bad.map(function (b) { return b ? 'bad' : 'ok'; }), ramp: early ? 'unknown' : id === 'ramp' || exit ? 'bad' : 'ok', hull: early || id === 'ramp' ? 'unknown' : id === 'hull' || (id === 'obstacle' && !exit) ? 'bad' : 'ok',
    text: id === 'feet-wet' ? 'Feet in water: ' + names + '.' : id === 'tilt' ? 'Feet: slope ' + (d.tilt * 180 / Math.PI).toFixed(0) + '°, limit 10°.' : id === 'rock' ? 'Feet that do not reach evenly: ' + names + '.' : id === 'ramp' ? 'All four feet fit. The ramp does not.' : id === 'hull' || (id === 'obstacle' && !exit) ? 'Feet and ramp fit. The hull does not.' : exit ? 'Feet fit. The way out does not.' : 'All four feet and the ramp fit.' };
}

/* FALLBACK ONLY: a smooth ball for when game/genesis/core did not load, so the page can say so and still be operated.
   It is not Pelara, and nothing done on it is stored. */
function flatCore() {
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
  function mix(a, x, b, y) { return norm([a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y]); }
  function side(n, h) { return [h[1] * n[2] - h[2] * n[1], h[2] * n[0] - h[0] * n[2], h[0] * n[1] - h[1] * n[0]]; }
  return {
    FALLBACK: true,
    createWorld: function () { return { planetId: 'fallback-ball', seed: 0, generatorVersion: 'fallback', radius: 480, eyeHeight: 1.7, flat: true, height: function () { return 0; } }; },
    createState: function (w, s) { return { n: s.n.slice(), h: s.h.slice(), mode: 'walk', altitude: 0, climb: 0, time: 0, recoveries: 0, safe: { n: s.n.slice(), h: s.h.slice() } }; },
    step: function (w, s, i, dt) {
      if (i.recover) { s.n = s.safe.n.slice(); s.h = s.safe.h.slice(); s.recoveries++; }
      var a = (i.turn || 0) * 1.7 * dt + (i.yaw || 0), d = (i.forward || 0) * (i.run ? 13 : 4.7) * dt / w.radius, n = s.n;
      s.h = mix(s.h, Math.cos(a), side(s.n, s.h), Math.sin(a));
      s.n = mix(n, Math.cos(d), s.h, Math.sin(d)); s.h = mix(s.h, Math.cos(d), n, -Math.sin(d));
      s.time += dt; return s;
    },
    pilot: function (w, s, c, dt) {
      var goal = c.goal ? (c.goal.clearance === undefined ? c.goal.elevation : c.goal.clearance) - s.altitude : 0;
      s.mode = 'fly'; this.step(w, s, c, dt);
      s.altitude = Math.min(900, Math.max(c.land ? 0 : 2, s.altitude + (c.land ? -8 : c.lift ? c.lift * 30 : Math.max(-30, Math.min(30, goal))) * dt));
      if (!s.altitude) s.mode = 'walk';
      return s;
    },
    serialize: function (s) { return { version: 0, state: JSON.parse(JSON.stringify(s)) }; },
    restore: function () { throw new Error('the fallback ball has no saved state'); },
    latLon: function (n) { return { lat: Math.asin(Math.max(-1, Math.min(1, n[1]))) * 180 / Math.PI, lon: Math.atan2(n[0], n[2]) * 180 / Math.PI }; },
    fromLatLon: function (la, lo) { la *= Math.PI / 180; lo *= Math.PI / 180; return [Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)]; },
    eye: function (w, s) { var r = w.radius + s.altitude + 1.7; return [s.n[0] * r, s.n[1] * r, s.n[2] * r]; }
  };
}
function between(a, b, radius) {
  var c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  return radius * Math.atan2(Math.hypot(c[0], c[1], c[2]), a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
}
function north(n) { var k = Math.abs(n[1]) < 0.999 ? [0, 1, 0] : [0, 0, 1], d = k[0] * n[0] + k[1] * n[1] + k[2] * n[2], t = [k[0] - n[0] * d, k[1] - n[1] * d, k[2] - n[2] * d], l = Math.hypot(t[0], t[1], t[2]); return [t[0] / l, t[1] / l, t[2] / l]; }
function pose(p) { return { n: p.n.slice(), h: p.h.slice() }; }

/* A passing landing whose ramp edge would sit on uneven ground: the words for the pilot, or ''. 0.25 m is the apron's own stroke. */
function rampNote(r) {
  var d = r && r.ok && r.details, across = d && typeof d.rampHigh === 'number' && typeof d.rampLow === 'number' ? d.rampHigh - d.rampLow : 0;
  return across > .25 ? 'The ramp would rest on one corner: the ground under its edge differs by ' + across.toFixed(1) + ' m. Try another heading or position and check again.' : '';
}
function create(options) {
  /* core/index.js sets CONTRACT last, so a core with a missing file does not count as the planet. */
  var o = options || {}, real = !!(o.core && o.core.CONTRACT && typeof o.core.pilot === 'function' && typeof o.core.moonAt === 'function'), core = real ? o.core : flatCore();
  var world = core.createWorld(real ? Object.assign({}, WORLD, o.world) : undefined);
  if (real && core.fast && core.fast.wrapWorld) world = core.fast.wrapWorld(world); /* the same terrain, bit for bit, with less work per height */
  var identity = { planetId: world.planetId, seed: world.seed, generatorVersion: world.generatorVersion };
  var input = o.input || Input.create({ window: o.window, document: o.document, surface: o.surface, bindings: o.bindings });
  var state = null, ship = null, station = null, markers = [], mission = {}, extra = {}, live = false, since = 0, savedAt = null, lastFail = null, contact = null, stored = null, clock = 0, written = false, abandoned = false, dead = false;
  var acted = false, raised = false, toldShut = false, opened = null, obstacles = o.obstacles || [];
  /* The First Expedition (CC-05). Without it the session is the plain traversal preview and mission stays {}. */
  var Mx = o.expedition && o.expedition.Machine ? o.expedition.Machine : null, missionCheck = 0, HOME_M = 25;
  function missionSeed() { return Number.isInteger(o.missionSeed) ? o.missionSeed : Math.floor((o.random || Math.random)() * 2147483646) + 1; }
  function reached(beat) { return !!Mx && Mx.BEATS.indexOf(mission.beat) >= Mx.BEATS.indexOf(beat); }
  /* Free exploration switches the story's travel limits off. The story itself is kept and can be picked up again. */
  function story() { return !!Mx && !(extra && extra.freeFlight); }
  var goal = null, seen = null, seenFor = 0, near = null, nearFrom = null, LIMITS = core.FLIGHT || { orbit: 320, orbitExit: 280, takeoff: 20, around: 40, approach: 40, landFrom: 80 };
  /* Only the fallback ball saves to memory. The real planet with no usable storage reports every save as failed. */
  var store = Checkpoint.create({ storage: real ? o.storage || null : Checkpoint.memory(), world: identity, tab: o.tab, window: real ? o.window : null, onExternal: conflict });

  function emit(name, detail) { if (typeof o.onEvent === 'function') o.onEvent(name, detail || {}); }
  function conflict(info) { if (!live) return; pause('conflict'); emit('conflict', info || {}); }
  function toShip() { return ship.state === 'landed' ? between(state.n, ship.n, world.radius) : 0; }
  /* Boarding is measured from the edge of the ramp apron, 8 m behind the middle of the ship. */
  function toRamp() { return core.behindShip && ship.state === 'landed' ? between(state.n, core.behindShip(world, ship, core.KESTREL.stripEnd).n, world.radius) : toShip(); }
  /* Can the player step onto the ramp from here: near its edge along the ground, and not up or down a bank from it. */
  function reach() {
    var d = toRamp(), up = core.behindShip && ship.state === 'landed' ? world.surface(core.behindShip(world, ship, core.KESTREL.stripEnd).n) - world.surface(state.n) : 0;
    return d > BOARD_M ? when(false, 'The ramp is ' + Math.round(d) + ' m away. Walk back to board.') : when(Math.abs(up) <= BOARD_STEP_M, 'The ramp is ' + Math.abs(up).toFixed(1) + ' m ' + (up > 0 ? 'above' : 'below') + ' you. Walk to its foot.');
  }
  /* The way back to the ship on foot: metres to the ramp, and the signed turn (radians, + right) from the present heading,
     which needs no compass and so works at a pole. Beside the ship it leads round the hull. */
  function guide() {
    if (scenes.scene() !== 'surface' || ship.state !== 'landed' || !core.turnToward) return null;
    var d = toRamp(), way = core.wayToRamp(world, ship, state.n), past = d < .5 ? null : roundWalls(way), turn = d < .5 ? 0 : core.turnToward(state.n, state.h, past || way);
    return { distance: d, turn: turn, round: !!past || between(way, core.behindShip(world, ship, core.KESTREL.stripEnd).n, world.radius) > 1, /* leading round the hull or the station */ detour: !!past, within: reach() === true, text: 'Ship ramp ' + Math.round(d) + ' m, ' + (past ? 'round the station: ' : '') + side(turn) + '.' };
  }
  /* The station or a case stands between the walker and the way back: a point to aim at that leads round the whole group
     (CX station-cases-11: Track ship and Forward used to press into the corner between two of its circles). null when the way is open. */
  function roundWalls(way) {
    if (!real || !walls.length) return null;
    var aN = state.n, base = world.radius + world.height(aN), ahead = core.unit(core.cross(core.cross(aN, Math.abs(aN[1]) < .9 ? [0, 1, 0] : [0, 0, 1]), aN)), right = core.cross(ahead, aN);
    function to(m) { var k = core.dot(m, aN); return k > .5 ? [core.dot(m, right) / k * base, core.dot(m, ahead) / k * base] : null; }
    var t = to(way), near = []; if (!t) return null;
    var L = Math.hypot(t[0], t[1]); if (L < .5) return null;
    walls.forEach(function (c) { var p = to(c.n); if (p && Math.hypot(p[0], p[1]) < 40) near.push({ x: p[0], y: p[1], r: c.radius }); });
    var ux = t[0] / L, uy = t[1] / L, body = .45;
    /* is the straight line stopped by something actually standing there? */
    if (!near.some(function (c) { var along = c.x * ux + c.y * uy, off = Math.abs(c.x * uy - c.y * ux), d = Math.hypot(c.x, c.y); return d < c.r + body ? along > 0 : along > 0 && along < L && off < c.r + body; })) return null;
    var cx = 0, cy = 0, ring = 0; near.forEach(function (c) { cx += c.x / near.length; cy += c.y / near.length; });
    near.forEach(function (c) { ring = Math.max(ring, Math.hypot(c.x - cx, c.y - cy) + c.r); }); ring += .9;
    var dC = Math.hypot(cx, cy), x, y;
    if (dC > ring + .05) { /* outside: the tangent on the side nearer the straight line */
      var mid = Math.atan2(cy, cx), half = Math.asin(Math.min(1, ring / dC)), want = Math.atan2(uy, ux), turnTo = function (a) { var e = a - want; return Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); };
      var pick = turnTo(mid + half) <= turnTo(mid - half) ? mid + half + .08 : mid - half - .08, reach = Math.sqrt(Math.max(0, dC * dC - ring * ring)) + 1.5; x = Math.cos(pick) * reach; y = Math.sin(pick) * reach;
    } else { /* among its parts: out from the middle and round toward the side the ramp is on */
      var ox = dC > 1e-6 ? -cx / dC : ux, oy = dC > 1e-6 ? -cy / dC : uy, tx = -oy, ty = ox; if (tx * ux + ty * uy < 0) { tx = -tx; ty = -ty; }
      x = (ox * .8 + tx * .6) * 4; y = (oy * .8 + ty * .6) * 4;
    }
    return core.unit([aN[0] * base + right[0] * x + ahead[0] * y, aN[1] * base + right[1] * x + ahead[1] * y, aN[2] * base + right[2] * x + ahead[2] * y]);
  }
  /* Turns the player toward the ship. Walking there is left to the player. */
  function track() {
    var g = scenes.paused() ? null : guide(); if (!g) return refuse('track', 'The ship can be tracked on foot only.');
    if (g.turn) input.pulse(g.turn < 0 ? 'turnLeft' : 'turnRight', Math.abs(g.turn) / core.TUNING.turnRate);
    emit('action', { name: 'track' }); return { ok: true, distance: g.distance, turn: g.turn };
  }
  /* On foot the parked ship is solid. */
  var blocker = null, walls = [], deployGuard = null, buildGuard = null;
  /* Standing things with a round footprint (the case, the station): a step ends at the circle and slides round it.
     Someone already inside one (an old save, a station that has just unfolded) may walk out but not further in. */
  function wallStop(aN, bN) {
    var base = world.radius + world.height(aN), ahead = core.unit(core.cross(core.cross(aN, Math.abs(aN[1]) < .9 ? [0, 1, 0] : [0, 0, 1]), aN)), right = core.cross(ahead, aN);
    function to(m) { var k = core.dot(m, aN); return k > .9 ? [core.dot(m, right) / k * base, core.dot(m, ahead) / k * base] : null; }
    var q = to(bN); if (!q) return null;
    var length = Math.hypot(q[0], q[1]), near = [];
    walls.forEach(function (c) { var p = to(c.n); if (p && Math.hypot(p[0], p[1]) <= c.radius + length + .1) near.push({ x: p[0], y: p[1], r: c.radius }); });
    if (!near.length) return null;
    var count = Math.max(1, Math.ceil(length / .05)), x = 0, y = 0;
    function limit(c) { return Math.min(c.r, Math.hypot(x - c.x, y - c.y)); }
    for (var i = 0; i < count; i++) {
      var nx = x + q[0] / count, ny = y + q[1] / count;
      for (var pass = 0; pass < 2; pass++) near.forEach(function (c) { var d = Math.hypot(nx - c.x, ny - c.y), min = limit(c); if (d < min && d > 1e-9) { nx = c.x + (nx - c.x) * min / d; ny = c.y + (ny - c.y) * min / d; } });
      if (near.every(function (c) { return Math.hypot(nx - c.x, ny - c.y) >= limit(c) - 1e-6; })) { x = nx; y = ny; }
    }
    if (Math.hypot(x - q[0], y - q[1]) < 1e-3) return null;
    return { n: Math.hypot(x, y) < 1e-6 ? aN.slice() : core.unit([aN[0] * base + right[0] * x + ahead[0] * y, aN[1] * base + right[1] * x + ahead[1] * y, aN[2] * base + right[2] * x + ahead[2] * y]) };
  }
  function walk(i, dt) {
    var a = state.n, path = state.pathDistance, nominal = state.nominalDistance, safeAt = state.safeAt; core.step(world, state, i, dt);
    var hit = core.aroundShip && ship.state === 'landed' ? core.aroundShip(world, ship, a, state.n) : null;
    /* Solid scenery (outcrops, trees) stops a walker at its keep-out circle; soft plants never do. */
    var want = hit ? hit.n : state.n, rock = blocker ? blocker(a, want) : null, wall = real && walls.length ? wallStop(a, rock ? rock.n : want) : null; if (wall) rock = wall; if (!hit && !rock) return;
    var n = rock ? rock.n : hit.n, went = between(a, n, world.radius), v = state.vel;
    if (hit && hit.across) v = core.mad(v, hit.right, -core.dot(v, hit.right)); if (hit && hit.along) v = core.mad(v, ship.h, -core.dot(v, ship.h));
    if (rock) { var out = core.tangent(n, core.mad(n, want, -1)), into = core.dot(v, out); if (into < 0) v = core.mad(v, out, -into); }
    state.n = n; state.h = core.tangent(n, state.h); state.vel = core.mad(v, n, -core.dot(v, n));
    state.mode = world.height(n) < world.seaLevel ? 'skim' : 'walk'; state.pathDistance = path + went; state.nominalDistance = nominal + went;
    if (state.safeAt !== safeAt && core.insideShip(world, ship, state.safe.n)) state.safe = pose(state);
  }
  function height() { return core.elevation ? core.elevation(world, state) : state.altitude; }
  function speed() { return state.vel ? Math.hypot(state.vel[0], state.vel[1], state.vel[2]) : 0; }
  /* Nothing drifts through a pause or a reload: the place that is saved is the place that opens. */
  function arrest() { if (state.vel) state.vel = [0, 0, 0]; state.climb = 0; goal = null; }
  function put(p, mode) { state.n = p.n.slice(); state.h = p.h.slice(); state.altitude = 0; state.mode = mode || 'walk'; arrest(); }
  function lift() { state.mode = 'fly'; ship.state = 'orbit'; contact = seen = near = nearFrom = null; }

  /* contact: the speeds at the moment the ship touched the ground, kept until it flies again. */
  function canLand() {
    if (state.mode === 'fly') return { ok: false, reason: 'Still in the air. Use Land to touch down.' };
    if (!core.landingCheck) return true; /* the practice ball */
    var r = core.landingCheck(world, state.n, state.h, contact || undefined, obstacles);
    return r.ok ? true : { ok: false, reason: why(r) + '. Climbing away.' };
  }
  function when(ok, reason) { return ok ? true : { ok: false, reason: reason }; }
  var landed = function () { return when(ship.state === 'landed', 'The ship is not on the ground.'); };
  var high = function () { return when(height() >= LIMITS.orbit, 'Climb to ' + LIMITS.orbit + ' m first.'); };
  /* The one travel limit of the story: no way down before a site is chosen. The scene guards, the fall key and a reopened
     save all ask this. A descent already begun when exploration is switched off may still land or climb away. */
  var mayDescend = function () { return when(!story() || reached('landing'), 'Find the planet and choose a landing site first.'); };
  var scenes = Scenes.create({
    guards: {
      'bridge>surface': landed, 'bridge>ascent': landed,
      'bridge>orbit': function () { return when(ship.state !== 'landed', 'Take off first.'); },
      'bridge>dock': function () { return when(ship.state === 'docked', 'The ship is not docked.'); },
      'orbit>descent': mayDescend, 'ascent>descent': mayDescend,
      'orbit>dock': function () { return when(!Mx || reached('dock'), 'The outpost will not open its dock until the relay has answered and the safe-arrival light is on.'); },
      'surface>bridge': reach,
      'descent>bridge': canLand, 'ascent>orbit': high, 'descent>orbit': high
    },
    hooks: Object.assign({
      'enter:orbit': function (e) { if (e.via === 'go') ship.state = 'orbit'; },
      'enter:descent': function (e) { seen = near = nearFrom = null; if (e.via === 'go' && !(e.context && e.context.steering)) goal = { clearance: LIMITS.approach }; },
      'enter:ascent': function (e) {
        if (e.via !== 'go') return;
        if (e.from === 'bridge') { put(ship); lift(); goal = { clearance: LIMITS.takeoff }; }
        else { lift(); goal = { clearance: Math.max(LIMITS.around, (core.clearance ? core.clearance(world, state) : state.altitude) + 25) }; /* always visibly up and away */ }
      },
      'enter:bridge': function (e) {
        if (e.via !== 'go') return;
        if (e.from === 'descent') ship = Object.assign({}, ship, pose(state), { state: 'landed', touchdown: contact });
        if (ship.state === 'landed') put(ship); else arrest();
      },
      /* Out through the stern and down the ramp, facing away from the ship. */
      'enter:surface': function (e) {
        if (e.via === 'go' && core.behindShip) stepOut();
      },
      'enter:dock': function (e) { ship.state = 'docked'; arrest(); if (e.via === 'go' && Mx && mission.beat === 'dock') missionAct({ op: 'cross' }); }
    }, o.sceneHooks),
    onChange: function (c) { emit('scene', c); if (live && c.via === 'go') save('scene'); }
  });

  function record() {
    follow();
    return Object.assign({}, extra, { v: 1, planetId: identity.planetId, seed: identity.seed, generatorVersion: identity.generatorVersion,
      n: state.n.slice(), h: state.h.slice(), mode: state.mode, safeSpawn: pose(state.safe || state), ship: ship, station: station,
      markers: markers, mission: mission, scene: scenes.scene(), t: state.time, core: core.serialize(state) });
  }
  function fresh() {
    var n = core.fromLatLon(SPAWN.lat, SPAWN.lon);
    state = core.createState(world, { n: n, h: north(n) });
    core.step(world, state, { yaw: (SPAWN.bearing > 180 ? SPAWN.bearing - 360 : SPAWN.bearing) * Math.PI / 180 }, 0);
    state.safe = pose(state);
    ship = Object.assign(pose(state), { state: 'landed' }); station = null; markers = []; mission = {}; extra = {};
    if (Mx) { mission = Mx.create({ seed: missionSeed() }); if (o.start !== 'ground') { lift(); state.altitude = Math.max(0, ORBIT_GOAL - Math.max(0, world.height(state.n))); ship = Object.assign(pose(state), { state: 'orbit' }); } }
  }
  /* One way in for every expedition operation: the host adds the time and the place, a refusal changes nothing. */
  function missionAct(action) {
    if (!Mx) return { ok: false, code: 'no-expedition', reason: 'The expedition is not part of this preview.' };
    if (!live || dead) return { ok: false, code: 'not-started', reason: 'The expedition has not started.' };
    /* The shelter unfolds toward whoever stands in front of the case: the station's own rule decides, the story never moves anyone. */
    var guard = action.op === 'shelter.deploy' && deployGuard ? deployGuard(scenes.scene() === 'surface' ? state.n : null, ship) : null;
    /* A module unfolds over ground too: nobody is to be standing there, and the ship is not to be parked there (CX station-cases-11). */
    if (action.op === 'module.choose' && buildGuard) { var mg = buildGuard(action.module, scenes.scene() === 'surface' ? state.n : null, ship); if (mg && !mg.ok) guard = mg; }
    if (guard && !guard.ok && guard.code !== 'built' && guard.code !== 'no-site' && mission.flags && mission.flags.arrived !== null) { var no = { ok: false, code: guard.code, reason: guard.reason }; emit('mission', { action: action, result: no, objective: Mx.objective(mission) }); return no; }
    var a = Object.assign({ t: Math.round(state.time), n: state.n.slice() }, action), r = Mx.act(mission, a);
    if (r.ok) { mission = r.state; acted = true;
      /* Assisted travel was asked for, so on foot it really takes the walker there: the clear spot in front of the case. */
      if (action.op === 'station.skip' && deployGuard && scenes.scene() === 'surface') { var spot = deployGuard(state.n, ship); if (spot && spot.standAt) { put(spot.standAt); state.safe = pose(state); } }
      save('mission'); }
    watchGround(); emit('mission', { action: a, result: r, objective: Mx.objective(mission) });
    /* A ship already parked when the story asks for a landing (set down in free flight, or by the traversal preview) counts
       once, if that pose still passes the landing rule. Nobody has to take off and land again. */
    if (r.ok && action.op !== 'landing.report' && mission.beat === 'landing' && !mission.flags.landing && ship && ship.state === 'landed' && core.landingCheck && core.landingCheck(world, ship.n, ship.h, undefined, obstacles).ok) missionAct({ op: 'landing.report', n: ship.n.slice(), safe: true });
    return r;
  }
  /* Tells the station where the walker and the ship are, so a module awarded in free play can wait for clear ground. */
  function watchGround() { if (buildGuard) buildGuard(null, scenes.scene() === 'surface' ? state.n : null, ship); }
  /* What only the host can know: where the walker really is. Looked at twice a second on foot. */
  function missionWatch(dt) {
    if (!Mx || (missionCheck += dt) < .5 || scenes.scene() !== 'surface') return; missionCheck = 0;
    var site = mission.branch && mission.branch.site, pin = site && Mx.STATIONS[site].n;
    if (mission.beat === 'habitat' && mission.flags.arrived === null && pin && Mx.distance(state.n, pin) <= Mx.REACH) missionAct({ op: 'station.arrive' });
    else if (mission.beat === 'return' && !mission.flags.home && pin && ship.state === 'landed' && Mx.distance(state.n, pin) <= HOME_M) missionAct({ op: 'home' });
  }
  function adopt(r) {
    /* The core refuses a damaged state or another planet by throwing. */
    state = r.core ? core.restore(world, r.core) : core.createState(world, { n: r.n, h: r.h, mode: r.mode });
    ship = r.ship || Object.assign(pose(r.safeSpawn), { state: 'landed' }); station = r.station; markers = r.markers; mission = r.mission;
    if (Mx) {
      /* An expedition saved by the traversal preview has an empty mission: it starts the story where it stands. */
      if (!mission || (typeof mission === 'object' && !Array.isArray(mission) && !Object.keys(mission).length)) mission = Mx.create({ seed: missionSeed() });
      else { var back = Mx.restore(mission); if (!back.ok) { var err = new Error(back.reason); err.mission = back; throw err; } mission = back.state; }
    }
    if (!ship.h) ship.h = north(ship.n);
    extra = r; /* fields from a later build travel along */
    arrest();
    if (ALOFT[r.scene] && state.mode !== 'fly') { lift(); state.altitude = 0; goal = { clearance: LIMITS.takeoff }; }
    /* Saved by the fall key below orbit while the way down was closed (CX-07 finding 3): back up to orbit, over the same place. */
    raised = (r.scene === 'orbit' || r.scene === 'bridge') && state.mode === 'fly' && ship.state !== 'landed' && mayDescend() !== true && height() < LIMITS.orbitExit;
    if (raised) { state.altitude += ORBIT_GOAL - height(); goal = null; }
    /* Saved inside the hull, before it was solid: step out by the ramp. */
    if (r.scene === 'surface' && ship.state === 'landed' && core.insideShip && core.insideShip(world, ship, state.n)) stepOut();
  }
  function stepOut() { var out = core.behindShip(world, ship, core.KESTREL.exit[2]); put(out, world.height(out.n) < world.seaLevel ? 'skim' : 'walk'); state.safe = pose(out); }
  function start() {
    if (live || dead) return { ok: false, code: 'already-started' };
    var got = store.load(), saved = null;
    if (got.ok) {
      try { adopt(got.record); saved = got.record; } catch (e) { state = null; got = e && e.mission ? { ok: false, code: 'mission-refused', reason: e.mission.reason + ' It has not been changed.', problem: e.mission.problem, record: got.record } : { ok: false, code: 'core-refused', reason: 'The saved expedition does not match this planet. It has not been changed.', record: got.record }; }
    }
    if (!got.ok && got.code !== 'empty' && got.code !== 'unavailable') { emit('refused', got); return got; }
    if (!saved) fresh();
    live = true;
    scenes.restore(saved || { scene: 'bridge' });
    acted = false; opened = JSON.stringify(placed()); stored = signature(); clock = state.time; written = !!saved; abandoned = false; /* an expedition that was only opened has nothing to save */
    var out = { ok: true, resumed: !!saved, recovered: !!got.recovered, saving: real && got.code !== 'unavailable', fallbackCore: !real, raised: !!saved && raised };
    emit('started', out);
    return out;
  }
  /* What a player would miss. Clocks and counters alone are no reason to write: a second tab that only looked would
     otherwise save as it closes and stop the tab that is really being played. For the same reason the place counts only
     once the player has done something here: a ship reopened just off the ground rises to its hover height by itself. */
  function placed() { follow(); return [state.n, state.h, state.mode, state.altitude, Math.round((state.climb || 0) * 100) / 100, scenes.scene(), ship]; }
  function signature() { if (acted) opened = JSON.stringify(placed()); return JSON.stringify([opened, station, markers, mission, !!(extra && extra.freeFlight)]); }
  /* In the air the ship is where the player is. */
  function follow() { if (ship.state !== 'landed') ship = Object.assign({}, ship, pose(state)); }
  function save(why) {
    if (!live) return { ok: false, code: 'not-started' };
    if (abandoned) return { ok: false, code: 'abandoned', reason: 'This expedition was left without saving.' };
    since = 0;
    /* The moon follows the expedition clock, so once the player has done something here the time counts too, but standing
       still is written only every CLOCK_S, and whenever the page pauses or closes. */
    var now = signature(), late = acted && Math.abs(state.time - clock) >= (why === 'auto' ? CLOCK_S - .5 : .01);
    if (now === stored && !late && !store.conflicted()) { emit('saved', { why: why, unchanged: true, written: written, persistent: real }); return { ok: true, unchanged: true, written: written }; }  /* written false: nothing has ever been stored, so the screen must not say Saved */
    var r = store.save(record());
    if (r.ok) { written = true; stored = now; clock = savedAt = state.time; lastFail = null; emit('saved', { why: why, seq: r.seq, persistent: real }); }
    else if (r.code === 'conflict') conflict(r);
    else if (r.code !== lastFail) { lastFail = r.code; emit('save-failed', r); }
    return r;
  }
  function pause(why) { if (!scenes.pause(why)) return false; arrest(); input.setEnabled(false); return true; }
  function resume() { if (store.conflicted() || !scenes.resume()) return false; input.setEnabled(true); return true; }
  function go(to) { acted = true; var r = scenes.go(to); if (!r.ok) emit('action', { name: 'travel', to: to, result: r }); return r; }

  /* The travel key: the one sensible next step of a flight or a landing. */
  function travel() { var where = scenes.scene(); return where === 'surface' ? (reach() === true || !core.wayToRamp ? go('bridge') : track()) : where === 'bridge' ? go(ship.state === 'landed' ? 'ascent' : 'orbit') : where === 'orbit' ? go('descent') : where === 'ascent' ? climb() : where === 'descent' ? land() : null; }
  function refuse(name, reason) { var r = { ok: false, reason: reason }; emit('action', { name: name, result: r }); return r; }
  function climb() {
    if (scenes.paused() || !(scenes.scene() === 'ascent' || scenes.scene() === 'descent')) return refuse('climb', 'Not in flight.');
    if (scenes.scene() === 'descent') go('ascent');
    acted = true; goal = { elevation: ORBIT_GOAL }; emit('action', { name: 'climb' }); return { ok: true };
  }
  function around() {
    if (scenes.paused() || scenes.scene() !== 'descent') return refuse('around', 'There is no approach to leave.');
    var r = go('ascent'); if (r.ok) emit('action', { name: 'around' }); return r;
  }
  function hold() { if (scenes.paused() || !ALOFT[scenes.scene()]) return { ok: false }; input.release(); acted = true; goal = null; emit('action', { name: 'hold' }); return { ok: true }; }
  function side(turn) { var d = Math.round(Math.abs(turn) * 180 / Math.PI); return d ? 'turn ' + (turn < 0 ? 'left ' : 'right ') + d + '°' : 'straight ahead'; }
  /* Reads the ground under the ship now. Sinking is left out of it: Land flares by itself. */
  function survey() {
    var out = { ok: false, reason: null, text: '', hint: null, near: null, details: null, gear: null }, clear = core.clearance ? core.clearance(world, state) : state.altitude;
    var r = core.landingCheck ? core.landingCheck(world, state.n, state.h, { lateral: speed() }, obstacles) : { ok: true };
    out.reason = r.reason || null; out.details = r.details || null;
    if (r.details) out.gear = gearOf(r, core.KESTREL);
    if (!r.ok) out.text = why(r) + '.';
    else if (clear > LIMITS.landFrom) { out.reason = 'height'; out.text = 'This spot is good. Come down to ' + LIMITS.landFrom + ' m to land.'; }
    else { out.ok = true; out.text = 'Clear to land.'; }
    /* Allowed, but worth knowing before committing: the rigid ramp would rest on one corner (CX ramp-10). Nothing is refused. */
    var corner = rampNote(r); if (corner) { out.rampNote = corner; out.text += ' ' + corner; }
    if (!r.ok && r.reason !== 'lateral-speed' && core.headingHint) {
      var h = core.headingHint(world, state.n, state.h, obstacles);
      if (h && h.turn) out.hint = { turn: h.turn, margin: h.margin, text: 'Here the ship fits if you ' + side(h.turn) + (h.margin >= Math.PI / 180 - 1e-9 ? ', give or take ' + Math.round(h.margin * 180 / Math.PI) + '°.' : ' exactly.') };
      if (!h) {
        /* Searching takes too long to do in flight. An answer that no longer holds is withdrawn, and the ship asked to slow. */
        if (nearFrom && speed() >= 2 && between(nearFrom, state.n, world.radius) > 2 && (!near || between(near.n, state.n, world.radius) > NEAR_M)) near = nearFrom = null;
        if (!nearFrom && speed() >= 2) out.text += ' Slow down to search for a safe spot.';
        if (speed() < 2 && (!nearFrom || between(nearFrom, state.n, world.radius) > 2)) { near = core.nearestSafe(world, state.n, NEAR_M, state.h, obstacles); nearFrom = state.n.slice(); }
        if (nearFrom && near) {
          var turn = core.turnToward(state.n, state.h, near.n), far = between(state.n, near.n, world.radius), way = core.compass(state.n, state.h);
          out.near = { n: near.n, h: near.h, distance: far, turn: turn, bearing: (way + turn * 180 / Math.PI + 360) % 360 };
          out.near.text = 'Nearest safe spot ' + Math.round(far) + ' m, bearing ' + Math.round(out.near.bearing) % 360 + '°, ' + side(turn) + '.';
        } else if (nearFrom) out.near = { n: null, distance: null, turn: 0, text: 'No safe spot within ' + NEAR_M + ' m.' };
      }
    }
    seen = out; seenFor = 0; return out;
  }
  function land() {
    if (scenes.paused() || scenes.scene() !== 'descent') return refuse('land', 'Start a descent first.');
    var r = survey(); if (!r.ok) return refuse('land', r.text);
    acted = true; goal = 'land'; emit('action', { name: 'land' }); return { ok: true };
  }
  /* Turns to the heading that would fit, or toward the nearest safe spot. The player asks for it; nothing else is moved. */
  function face() {
    var r = scenes.scene() === 'descent' && !scenes.paused() ? survey() : null, t = r && (r.hint || r.near), rate = core.TUNING ? core.TUNING.turnRate : 1.7;
    return !!(t && t.turn) && input.pulse(t.turn < 0 ? 'turnLeft' : 'turnRight', Math.abs(t.turn) / rate);
  }
  /* The player's pins, nearest first: metres and the signed turn (radians, + right) to each, also in words. */
  function pins() {
    return markers.map(function (m) { var d = between(state.n, m.n, world.radius), t = d < .5 || !core.turnToward ? 0 : core.turnToward(state.n, state.h, m.n); return { id: m.id, label: m.label, distance: d, turn: t, text: m.label + ' ' + Math.round(d) + ' m, ' + (d < .5 ? 'here' : side(t)) }; }).sort(function (a, b) { return a.distance - b.distance; });
  }
  function pin(label) {
    if (markers.length >= 200) return null;
    var k = 1; while (markers.some(function (m) { return m.id === 'pin-' + k; })) k++;
    var m = { id: 'pin-' + k, kind: 'pin', label: label || 'Pin ' + k, n: state.n.slice(), t: state.time };
    markers.push(m); save('pin'); return m;
  }
  function act(name) {
    if (name === 'pause') { if (scenes.paused()) resume(); else { pause('player'); save('pause'); } return; }
    if (scenes.paused()) return;
    if (name === 'mode') travel();
    else if (name === 'around') around();
    else if (name === 'hold') hold();
    else if (name === 'recover') { if (scenes.scene() === 'surface') { acted = true; core.step(world, state, { recover: true }, 0); save('recover'); emit('action', { name: name }); } }
    else if (name === 'pin') { var m = pin(); emit('action', { name: name, marker: m }); }
    else emit('action', { name: name, at: state.n.slice(), scene: scenes.scene() }); /* interact, sample, notebook: CC-05 listens */
  }
  /* While the way down is closed: in orbit the fall key sinks no lower than the middle of the gap between the two orbit
     limits, in an ascent it only holds the height. The refusal is said once for each press. Returns the goal for this step
     in place of the fall, or null when nothing is closed. */
  function closedFall(where, falling) {
    var no = where === 'descent' ? null : scenes.can('descent'), h = height(), low = (LIMITS.orbit + LIMITS.orbitExit) / 2;
    if (!falling) toldShut = false;
    if (!no || no.code !== 'guard') return null;
    if (where === 'orbit' && h < LIMITS.orbitExit) goal = { elevation: ORBIT_GOAL }; /* never left low in orbit */
    if (!falling) return null;
    if (!toldShut && (where !== 'orbit' || h < low + 5)) { toldShut = true; emit('action', { name: 'travel', to: 'descent', result: no }); }
    return where === 'orbit' && h < LIMITS.orbitExit ? goal : { elevation: where === 'orbit' ? Math.min(h, low) : h };
  }
  function fly(i, dt) {
    var where = scenes.scene(), floor = closedFall(where, i.lift < 0);
    if (goal === 'land' && (i.forward || i.strafe || i.lift > 0)) { goal = null; emit('action', { name: 'land', stopped: true }); }
    if (i.lift && goal !== 'land') goal = null;
    var landing = goal === 'land', before = speed();
    core.pilot(world, state, { forward: i.forward, strafe: i.strafe, turn: i.turn, yaw: i.yaw, run: i.run, lift: landing || floor ? 0 : i.lift, land: landing, goal: landing ? null : floor || goal }, dt);
    /* Only Land may set the ship down. One stopped in the last centimetres is caught and rises to its hover height. */
    if (state.mode !== 'fly' && !landing) { state.altitude = 0; lift(); return; }
    if (state.mode !== 'fly') {
      contact = { vertical: state.impactSpeed || 0, lateral: before }; if (state.vel) state.vel = [0, 0, 0]; /* the feet grip */
      if (scenes.scene() === 'descent') { var r = scenes.go('bridge'); if (r.ok) { emit('action', { name: 'touchdown', contact: contact }); if (Mx && reached('landing')) missionAct({ op: 'landing.report', n: ship.n.slice(), safe: true }); } else { go('ascent'); refuse('land', r.reason); } }
      else lift();
      return;
    }
    if (goal && goal !== 'land' && Math.abs(state.climb || 0) < .05 && near0(goal)) goal = null;
    /* The part of the flight follows the height, with a gap between the two limits so that it cannot flicker. */
    var h = height();
    if (where !== 'orbit' && h >= LIMITS.orbit && (where === 'ascent' || i.lift > 0)) scenes.go('orbit');
    else if (where === 'orbit' && h < LIMITS.orbitExit) scenes.go('descent', { steering: true });
    else if (where === 'ascent' && i.lift < 0 && !floor) scenes.go('descent', { steering: true });
    if (scenes.scene() !== 'descent') seen = null;
    else if (goal !== 'land' && ((seenFor += dt) >= .25 || !seen)) survey();
  }
  function near0(g) { return Math.abs(g.elevation !== undefined ? g.elevation - height() : g.clearance - (core.clearance ? core.clearance(world, state) : state.altitude)) < .5; }
  function tick(dt) {
    if (!live || dead) return null;
    dt = Math.min(MAX_DT, dt > 0 ? dt : 0);
    var f = input.frame(dt), g = f.input;
    if (g.forward || g.strafe || g.turn || g.yaw || g.lift) acted = true;
    f.actions.forEach(act);
    if (scenes.paused() || !MOVING[scenes.scene()]) return f;
    var i = f.input;
    if (ALOFT[scenes.scene()]) fly(i, dt);
    else { i.lift = 0; walk(i, dt); missionWatch(dt); }
    watchGround(); since += dt; if (since >= AUTOSAVE_S) save('auto');
    return f;
  }
  function back() {
    if (dead) return false;
    if (!live) { emit('leave', {}); return true; }
    if (!scenes.paused()) { pause('back'); save('pause'); return true; }
    if (store.conflicted()) return true; /* the player has to choose a copy first */
    var r = save('leave');
    if (r.ok) emit('leave', {}); else if (r.code !== 'conflict') emit('leave-blocked', r);
    return true;
  }
  return {
    start: start, tick: tick, save: save, pause: pause, resume: resume, back: back, go: go, act: act, pin: pin,
    land: land, around: around, hold: hold, climb: climb, face: face, track: track, guide: guide, pins: pins, canBoard: function () { return scenes.scene() === 'surface' && reach() === true; }, landing: function () { return seen; }, goal: function () { return goal; },
    mission: function () { return mission; }, missionAct: missionAct, hasStory: function () { return !!Mx; },
    objective: function () { return Mx ? Mx.objective(mission) : null; },
    route: function () { return Mx && mission.branch && mission.branch.site ? Mx.route(mission, state.n) : null; },
    /* Water under the walker: a sample can only be taken standing in it. */
    sample: function (which) { var wet = scenes.scene() === 'surface' && world.height(state.n) < world.seaLevel; return missionAct({ op: 'sample.take', which: which, wet: wet }); },
    freeFlight: function (on) { extra = Object.assign({}, extra, { freeFlight: !!on }); acted = true; save('explore'); emit('mission', { freeFlight: !!on, objective: Mx ? Mx.objective(mission) : null }); return !!on; },
    isFreeFlight: function () { return !!(extra && extra.freeFlight); },
    abandon: function () { abandoned = true; }, abandoned: function () { return abandoned; },
    takeOver: function () { var r = store.takeOver(record()); if (r.ok) { written = true; stored = signature(); clock = state.time; } if (r.ok) emit('saved', { why: 'takeover', seq: r.seq, persistent: real }); return r; },
    setAside: function () { return store.setAside(); },
    export: function () { return live ? store.export(record()) : store.export(); },
    /* The file replaces the stored expedition. This session then stops, so its own state is never saved over it: reload the page. */
    import: function (file) {
      var got = Checkpoint.unwrap(file); if (!got.ok) return got;
      try { if (got.record.core) core.restore(world, got.record.core); } catch (e) { return { ok: false, code: 'core-refused', reason: 'That expedition does not match this planet. Nothing was changed.' }; }
      if (Mx && got.record.mission && Object.keys(got.record.mission).length) { var m = Mx.restore(got.record.mission); if (!m.ok) return { ok: false, code: 'mission-refused', reason: m.reason + ' Nothing was changed.', problem: m.problem }; }
      var r = store.import(file); if (r.ok) live = false; return r;
    },
    place: function () { var p = core.latLon(state.n); return { lat: p.lat, lon: p.lon, height: world.height(state.n), altitude: state.altitude, elevation: height(), mode: state.mode, toShip: toShip(), toRamp: toRamp() }; },
    /* Where the moon stands: degrees above the horizontal, the turn to face it, and what hides it: 'horizon', 'ground' or null. */
    moon: function () { return core.moonAt ? { behind: core.moonBehind(world, state.n, state.time, state.altitude + world.eyeHeight), elevation: core.moonElevation(world, state.n, state.time, state.altitude) * 180 / Math.PI, turn: core.turnToward(state.n, state.h, core.moonAt(state.time).n) * 180 / Math.PI } : null; },
    /* Things standing on the ground that the ship must not come down on: [{n, radius (m), id}]. Read at the next check. */
    setBlocker: function (f) { blocker = typeof f === 'function' ? f : null; },
    setWalls: function (list) { walls = Array.isArray(list) ? list : []; },
    setDeployGuard: function (f) { deployGuard = typeof f === 'function' ? f : null; },
    /* Metres and turn from here to a place on the ground, leading round the station: for the panel's directions. */
    wayTo: function (n) { if (!live || dead || scenes.scene() !== 'surface' || !core.turnToward || !core.isVec(n)) return null; var d = between(state.n, n, world.radius), turn = d < .5 ? 0 : core.turnToward(state.n, state.h, roundWalls(n) || n), step = Math.round(turn * 12 / Math.PI) * Math.PI / 12; return { distance: d, turn: turn, text: Math.max(1, Math.round(d)) + ' m, ' + side(step) }; },
    setBuildGuard: function (f) { buildGuard = typeof f === 'function' ? f : null; },
    /* May this module (or, with no name, either module) unfold now: { ok, code, reason, standAt }. */
    buildCheck: function (module) { if (!buildGuard || !live || dead) return { ok: true }; var at = scenes.scene() === 'surface' ? state.n : null, list = module ? [module] : ['observatory', 'greenhouse'], bad = null; list.forEach(function (m) { var c = buildGuard(m, at, ship); if (!bad && c && !c.ok) bad = c; }); return bad || { ok: true }; },
    deployCheck: function () { return deployGuard && live && !dead ? deployGuard(scenes.scene() === 'surface' ? state.n : null, ship) : { ok: true }; },
    /* Only on request: to the clear spot 4 m in front of the case, facing it. */
    stepBack: function (building) { var c = building ? this.buildCheck() : this.deployCheck(); if (scenes.scene() !== 'surface' || c.ok || !c.standAt) return { ok: false, reason: c.ok ? 'You are already clear of the case.' : c.reason || 'There is nowhere to step to.' }; put(c.standAt); state.safe = pose(state); acted = true; save('step-back'); emit('mission', { objective: Mx ? Mx.objective(mission) : null }); return { ok: true, feedback: 'You are in front of the case, clear of the ramp.' }; },
    setObstacles: function (list) { obstacles = list || []; /* a damaged list refuses every landing */ seen = near = nearFrom = null; },
    aboard: function () { return scenes.scene() !== 'surface'; },
    core: core, world: world, scenes: scenes, input: input, store: store, realCore: real,
    state: function () { return state; }, ship: function () { return ship; }, markers: function () { return markers; }, record: record, savedAt: function () { return savedAt; },
    destroy: function () { if (dead) return; dead = true; scenes.destroy(); input.destroy(); store.destroy(); }
  };
}
return { create: create, WORLD: WORLD, flatCore: flatCore, rampNote: rampNote };
});
