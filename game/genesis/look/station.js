/* Genesis look: the field station. root.GenesisLook.station.create({ THREE, core, world, art, sites, errors, habitat }).
   One station at the chosen site: the packed case, then shelter + nursery, then the chosen module. It draws what the
   mission says and owns no progress. Without THREE it still answers canDeploy, obstacles and lookAt, so the text route has
   the same rules as the picture.

   Station-local metres (CX-05 kit.json): origin at the deck centre, +Y up, +Z the front, where the ramp comes down.
   `art` is GenesisHost.Art; `sites` is GenesisHost.Sites (packed-case poses); `errors` collects every part left out and why.
   `habitat` (optional) is GenesisExpedition.Habitat: with it the plants and the tank gauge follow the bay's own record. */
(function (root) {
'use strict';
/* Fitted frames, copied from deliveries/CX-05/r01/station/sites.json. posts: [x, z, length fitted by CX]; the first four
   hold the nursery, then two for the observatory (x < 0) and two for the greenhouse (x > 0). */
var FRAMES = {
  ridge: { id: 'R', baffle: 'RidgeBaffle', deck: [96.0813197665799, 140.03840009789914, 480.92077541575225], x: [-0.5368960709198841, 0.8327413603841478, -0.13521995317389307], up: [0.1883849071141333, 0.27457076004935094, 0.9429326723035537], z: [0.8223464816015147, 0.4807834485831234, -0.3042918660860475], toe: 0.3298136962551925,
    posts: [[-2.12, -1.46, .6576266337], [-2.12, 1.46, .2727102259], [2.12, -1.46, .8197861299], [2.12, 1.46, .3978179018], [-4.43, -1.46, .5183529098], [-4.43, 1.46, .2368372479], [4.43, -1.46, .6495440375], [4.43, 1.46, .2747488105]] },
  basin: { id: 'B', baffle: 'BasinBaffle', deck: [24.978850853221232, 127.6726565864924, 468.85132871129514], x: [-0.48720238163738766, -0.8356801822831478, 0.25352016145873113], up: [0.05133709576590713, 0.26239571373329595, 0.9635937899409253], z: [-0.8717788377364861, 0.4824801781976107, -0.08493842311476332], toe: 0.4120242719823378,
    posts: [[-2.12, -1.46, 1.3545795754], [-2.12, 1.46, .8157639855], [2.12, -1.46, 1.3376642368], [2.12, 1.46, .8136334646], [-4.43, -1.46, 1.0575639123], [-4.43, 1.46, .3523830039], [4.43, -1.46, 1.2182377807], [4.43, 1.46, .6180243405]] }
};
var JACKS = ['jack_LF', 'jack_LA', 'jack_RF', 'jack_RA'], MODULES = { observatory: { key: 'Observatory', at: -3.5, post: 4, focus: 'focus_spectrum' }, greenhouse: { key: 'Greenhouse', at: 3.5, post: 6, focus: 'focus_control' } };
/* STEP_BACK: CX first-sightlines, 0.60 m beyond the ramp toe. standAt is a little further so that arriving there passes. */
/* Sample bottles on the floor of the sealed bay, in front of the bench (bench-local x), and the tag for the bench treatment.
   Materials are the bench's own, found by name, so nothing new is loaded. */
var BOTTLES = { clear: { x: -.13, body: 'Water', cap: 'Titanium' }, cloudy: { x: .02, body: 'Pearl enamel', cap: 'Saffron' } }, TAG = { x: .2, body: 'Pilot lamp' };
/* The same facts in words, for Read view and controls-only play. Clear is a look, never a promise. */
function describeSamples(m) {
  var f = (m && m.flags) || {}, have = ['clear', 'cloudy'].filter(function (k) { return (f.samples || []).indexOf(k) >= 0; }), treated = (f.story || []).indexOf('technician') >= 0;
  var names = have.map(function (k) { return 'the ' + k + ' bottle'; }).join(' and '), out;
  if (!f.shelter) out = 'The sample bench is not set up yet.' + (names ? ' You are carrying ' + names + '.' : '');
  else out = 'On the bench: ' + (names || 'no sample bottles yet') + '.';
  if (have.indexOf('clear') >= 0) out += ' Clear does not mean safe.';
  if (treated) out += ' Treated separately from collecting: the bench treatment is done and treated water is ready for the grow bay. Only a trial shows what it does.';
  return out;
}
var STEP_BACK = 3.88, STAND = 4, NEAR = 1e-3, BODY = .36, TOE = 3.28, POST = [.05, 1.6], CASE_R = 1.04, REACH_CASE = 1.73;
/* Ground plan of the unfolded station: [part, x from, x to, z from, z to]. Each is covered by circles, see cover(). */
var PLAN = { deck: [-2.35, 2.6, -1.68, 1.68], ramp: [-.95, .95, 1.68, TOE], observatory: [-4.65, -2.35, -1.78, 1.69], greenhouse: [2.35, 4.65, -1.68, 1.69] };
var CELLS = { deck: [2, 2], ramp: [2, 2], observatory: [1, 2], greenhouse: [1, 2] };
/* What to look at, station-local (kit.json sockets); the case's latch is in the case's own frame. */
var LATCH = [0, .516, .599], FOCUS = { focus_return: [1.217, 1.165, -.482], focus_trays: [0, 1.335, -.427], focus_spectrum: [-3.557, .934, -.109], focus_control: [3.367, .838, -.006] };
var SAYS = { latch: 'The front latch of the packed case.', focus_return: 'The loose return hose, on the right of the grow bay.', focus_trays: 'The two trays behind the sealed window of the grow bay.', focus_spectrum: 'The narrow-band receiver beside the telescope.', focus_control: 'The controls of the second sealed bed.' };

function create(o) {
  o = o || {};
  var T = o.THREE, core = o.core, world = o.world, errors = o.errors || [], R = world.radius, dead = false, told = {};
  var dot = core.dot, add = core.add, mul = core.mul, mad = core.mad, unit = core.unit;
  var who = null, latched = null, bottles = null;
  var packed = {}, built = {}, group = null, object = null, now = null, seen = null, far = false, shown = [];
  function tell(key, text) { if (!told[key]) { told[key] = true; errors.push('station ' + text); } }

  /* ---- geometry, no graphics ---- */
  function put(f, x, y, z) { return add(f.deck, add(mul(f.x, x), add(mul(f.up, y), mul(f.z, z)))); }
  function ground(n) { return mul(n, R + world.height(n)); }
  /* A direction from the planet's centre -> station-local position of the ground there; null on the far side. */
  function local(f, n) { if (!(dot(n, f.up) > 0)) return null; var d = mad(ground(n), f.deck, -1); return [dot(d, f.x), dot(d, f.up), dot(d, f.z)]; }
  /* The ground under station-local x, z. Heights change the answer a little, so it is corrected until it holds. */
  function under(f, x, z) {
    var a = x, b = z, n, p;
    for (var i = 0; i < 6; i++) { n = unit(put(f, a, 0, b)); p = local(f, n); a += x - p[0]; b += z - p[2]; }
    return { n: n, y: p[1] };
  }
  /* Circles that together contain a rectangle. Small ones, so that the stand 0.6 m from the ramp stays free. */
  function cover(f, part) {
    var p = PLAN[part], c = CELLS[part], w = (p[1] - p[0]) / c[0], d = (p[3] - p[2]) / c[1], out = [];
    for (var i = 0; i < c[0]; i++) for (var j = 0; j < c[1]; j++) out.push({ n: under(f, p[0] + (i + .5) * w, p[2] + (j + .5) * d).n, radius: Math.hypot(w, d) / 2, id: 'station:' + f.id + ':' + part + ':' + (i * c[1] + j + 1) });
    return out;
  }
  var plans = {};
  function plan(site, parts) { var f = FRAMES[site]; return [].concat.apply([], parts.map(function (k) { var key = site + k; return plans[key] = plans[key] || cover(f, k); })); }
  function copy(list) { return list.map(function (q) { return { n: q.n.slice(), radius: q.radius, id: q.id }; }); }
  function caseAt(id) { var list = (o.sites && o.sites.packed) || []; for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function caseCircle(id) { var c = caseAt(id); return c ? [{ n: unit(c.origin), radius: CASE_R, id: 'case:' + id }] : []; }

  /* How each part meets world.height. Posts are cut to the ground, so what can be wrong is their length, the ground under
     the deck and the ramp's edge. */
  function fit(site) {
    var f = FRAMES[site], c = caseAt(f.id), out = { site: site, posts: [], drift: 0, deckClear: Infinity, toe: 0, toeGap: [Infinity, -Infinity], caseGap: null, ok: true, why: null }, x, z, y;
    out.posts = f.posts.map(function (p) { var len = -under(f, p[0], p[1]).y; out.drift = Math.max(out.drift, Math.abs(len - p[2])); return len; });
    for (x = -4.6; x <= 4.61; x += .4) for (z = -1.7; z <= 1.71; z += .34) out.deckClear = Math.min(out.deckClear, -under(f, x, z).y);
    out.toe = -under(f, 0, TOE).y;
    for (x = -.85; x <= .851; x += .17) { y = -out.toe - under(f, x, TOE).y; out.toeGap = [Math.min(out.toeGap[0], y), Math.max(out.toeGap[1], y)]; }
    if (c) { /* the outline of the four rubber feet */
      out.caseGap = [Infinity, -Infinity];
      [-1, 1].forEach(function (s) { [-1, 1].forEach(function (t) { [.385, .609].forEach(function (a) { [.159, .383].forEach(function (b) {
        var p = add(c.origin, add(mul(c.right, s * a), mul(c.back, t * b))), n = unit(p), g = dot(p, n) - R - world.height(n); out.caseGap = [Math.min(out.caseGap[0], g), Math.max(out.caseGap[1], g)]; }); }); }); });
    }
    if (!out.posts.every(function (l) { return l >= POST[0] && l <= POST[1]; })) out.why = 'a post would have to be ' + Math.min.apply(null, out.posts).toFixed(2) + ' to ' + Math.max.apply(null, out.posts).toFixed(2) + ' m long';
    else if (!(out.deckClear > .1)) out.why = 'the ground comes through the deck';
    else if (!(out.toe > .05 && out.toe < .79 && out.toeGap[1] < .05 && out.toeGap[0] > -.05)) out.why = 'the ramp does not meet the ground';
    out.ok = !out.why; if (out.why) tell('fit' + site, site + ': ' + out.why);
    return out;
  }
  var fits = {}; function fitted(site) { return fits[site] = fits[site] || fit(site); }

  /* ---- what the mission asks for ---- */
  function read(m) {
    var b = m && m.branch, f = (m && m.flags) || {}, bay = (m && m.sims && m.sims.bay) || {}, site = b && FRAMES[b.site] ? b.site : null, p = (m && m.power) || {};
    var up = !!(site && f.shelter), mods = [];
    var other = null, wait = null;
    if (up && MODULES[b.module]) { mods.push(b.module); if ((f.grants || []).indexOf('second-module') >= 0) other = b.module === 'observatory' ? 'greenhouse' : 'observatory'; }
    if (!other) latched = null;
    else {
      /* An award in free play can arrive while someone stands there. It waits for clear ground; once placed it stays. */
      var why = latched !== site + other && who ? blocks(site, other, who.n, who.ship) : null;
      if (why) wait = { module: other, code: why }; else { mods.push(other); if (who) latched = site + other; }
    }
    return { waiting: wait, samples: ['clear', 'cloudy'].filter(function (k) { return (f.samples || []).indexOf(k) >= 0; }), treated: (f.story || []).indexOf('technician') >= 0, site: site, up: up, modules: mods, hose: !!bay.connected, radio: !!p.breaker && (p.on || []).indexOf('radio') >= 0, reply: !!f.reply, leaf: !!f.leaf, isolated: !!f.isolated,
      bay: !up ? null : f.leaf ? bay.checked : bay.ran ? { site: site, water: bay.water, drain: bay.drain, connected: bay.connected, lampHours: bay.lampHours } : null };
  }
  /* Which plant and how full the tank: from the bay's own model, or only the inspected leaf when that is not at hand. */
  function growth(s) {
    var out = { plant: s.leaf ? 'leaf' : null, pooled: false, tank: null }, r = s.bay && o.habitat ? o.habitat.preview(s.bay) : null;
    if (r && r.ok) { out.plant = r.appearance === 'wilted' ? 'wilt' : /^pale/.test(r.appearance) ? 'pale' : s.leaf ? 'leaf' : 'shoot'; out.pooled = r.state.soil / 5 > .85; out.tank = r.state.tank / 20; }
    return out;
  }

  /* 'ship' or 'stand-clear' when this module's ground is taken, else null. */
  function blocks(site, module, walkerN, ship) {
    var circles = plan(site, [module]);
    if (ship && ship.state === 'landed' && core.landingCheck && core.landingCheck(world, ship.n, ship.h, null, circles).details.obstacle) return 'ship';
    if (walkerN === null || walkerN === undefined || !core.isVec(walkerN)) return null;
    var g = ground(walkerN);
    return circles.some(function (c) { return core.len(mad(g, ground(c.n), -1)) < c.radius + BODY; }) ? 'stand-clear' : null;
  }

  /* ---- parts ---- */
  function build(key, id) {
    id = id || key; if (id in built) return built[id];
    var b = null;
    try { b = object && o.art ? o.art.build(T, key, errors) : null; if (b) single(b.object); } catch (e) { tell(key, key + ': ' + (e && e.message || e)); }
    if (object && !o.art) tell('art', key + ': no art loader');
    return built[id] = b;
  }
  /* Two-sided glass in one pass (A4): half the draws, no visible difference. */
  function single(x) { if (x.traverse) x.traverse(function (m) { if (m.isMesh) [].concat(m.material).forEach(function (q) { if (q.transparent) q.forceSinglePass = true; }); }); }
  function show(b, name, on) { var x = b && b.named(name); if (x) x.visible = !!on; else if (b) tell(name, 'part ' + name + ' not found'); return x; }
  function pose(g, x, up, z, at) { function v(a) { return new T.Vector3(a[0], a[1], a[2]); } g.matrixAutoUpdate = false; g.matrix.makeBasis(v(x), v(up), v(z)).setPosition(v(at)); g.matrixWorldNeedsUpdate = true; }
  function place(b, x, y, z) { if (b) { b.object.position.set(x, y, z); if (b.object.parent !== group) group.add(b.object); b.object.visible = true; } return b; }
  /* A post keeps its head 5 mm inside the deck's underside (CX support.json): authored y -0.500..-0.083 goes to -length..-0.175. */
  function seat(b, name, length) { var x = b.named(name); if (x) { x.scale.y = (length - .175) / .417; x.position.y = -.175 + .083 * x.scale.y; } else tell(name, 'part ' + name + ' not found'); }
  function cut(b, name, length, whole) { var x = b.named(name); if (x) x.scale.y = length / whole; else tell(name, 'part ' + name + ' not found'); }

  /* The two sample bottles and the treatment tag, children of the bench so they follow it near and far. */
  function samples(bench, s) {
    if (!bottles) {
      var mats = {}; bench.object.traverse(function (m) { if (m.isMesh) [].concat(m.material).forEach(function (q) { mats[q.name] = q; }); });
      var geos = [new T.CylinderGeometry(.042, .048, .14, 10), new T.CylinderGeometry(.022, .022, .035, 8), new T.BoxGeometry(.07, .09, .02)];
      var mesh = function (parent, geo, name, x, y) { if (!mats[name]) { tell(name, 'material ' + name + ' not found'); return; } var m = new T.Mesh(geo, mats[name]); m.position.set(x, y, .42); parent.add(m); };
      var part = function (key) { var g = new T.Group(); g.name = 'sample:' + key; bench.object.add(g); return g; };
      bottles = { geos: geos };
      Object.keys(BOTTLES).forEach(function (k) { var b = BOTTLES[k], g = bottles[k] = part(k); mesh(g, geos[0], b.body, b.x, .07); mesh(g, geos[1], b.cap, b.x, .157); });
      mesh(bottles.treated = part('treated'), geos[2], TAG.body, TAG.x, .045);
    }
    Object.keys(BOTTLES).forEach(function (k) { bottles[k].visible = s.samples.indexOf(k) >= 0; });
    bottles.treated.visible = s.treated;
  }

  function draw(s) {
    if (!object) return;
    shown = [];
    ['ridge', 'basin'].forEach(function (site) {
      var id = FRAMES[site].id, c = caseAt(id), on = !!c && !s.up && (!s.site || s.site === site), b = on || packed[id] ? packed[id] = packed[id] || build('Packed', 'Packed' + id) : null; if (!b) return;
      if (b.object.parent !== object) { pose(b.object, c.right, c.up, c.back, c.origin); object.add(b.object); }
      b.object.visible = on; if (on) shown.push('Packed:' + id);
    });
    var f = s.up ? FRAMES[s.site] : null, g = f ? fitted(s.site) : null; group.visible = !!(g && g.ok); if (!group.visible) return;
    pose(group, f.x, f.up, f.z, f.deck);
    var N = place(build('Nursery'), 0, 0, 0), look = growth(s);
    if (N) {
      shown.push('Nursery:' + f.id);
      JACKS.forEach(function (k, i) { seat(N, k, g.posts[i]); }); cut(N, 'ramp', g.toe, .4);
      show(N, 'returnLoose', !s.hose); show(N, 'returnConnected', s.hose); show(N, 'relayLive', s.radio); show(N, 'replySlot', s.reply);
      show(N, 'RidgeBaffle', s.site === 'ridge'); show(N, 'BasinBaffle', s.site === 'basin');
      show(N, 'weatherDry', true); ['weatherCloud', 'weatherStorm', 'condensate', 'concentrateLevel'].forEach(function (k) { show(N, k, false); });
      var tank = show(N, 'tankLevel', look.tank > .01); if (tank && look.tank > .01) tank.scale.y = Math.min(1, look.tank);
      var bench = place(build('Bench'), 0, .78, -.941); if (bench) { show(bench, 'plant_L', false); show(bench, 'plant_R', false); samples(bench, s); shown.push('Bench'); }
      ['A', 'B'].forEach(function (k, i) {
        var p = look.plant || built['Specimen' + k] ? place(build('Specimen', 'Specimen' + k), i ? .286 : -.286, 1.158, -.941) : null; if (!p) return;
        p.object.visible = !!look.plant; ['shoot', 'leaf', 'wilt', 'pale'].forEach(function (q) { show(p, q, q === look.plant); }); show(p, 'pooled', look.pooled);
        if (look.plant) shown.push('Specimen:' + look.plant);
      });
    }
    Object.keys(MODULES).forEach(function (name) {
      var M = MODULES[name], on = s.modules.indexOf(name) >= 0, b = on || built[M.key] ? place(build(M.key), M.at, 0, 0) : null; if (!b) return;
      b.object.visible = on; if (!on) return;
      seat(b, M.key + '_outerF', g.posts[M.post]); seat(b, M.key + '_outerA', g.posts[M.post + 1]);
      if (name === 'greenhouse') show(b, 'isolatedSensor', s.isolated); /* the probe is drawn unplugged only once the player has isolated it */
      shown.push(M.key + ':' + f.id);
    });
    distance(far);
  }
  /* From far off one mesh stands in for the nursery. Its own feet are too short for these sites, so posts and ramp stay. */
  function distance(on) {
    var N = built.Nursery, F = N && on ? place(build('NurseryFar'), 0, 0, 0) : built.NurseryFar; far = !!(on && F); if (!N) return;
    if (F) F.object.visible = far;
    var platform = N.named('platform'); if (!platform || !platform.parent) return;
    platform.parent.children.forEach(function (c) { if (/^jack_|^ramp$/.test(c.name)) return; if (c.userData.near === undefined) c.userData.near = c.visible; if (far) c.visible = false; else { c.visible = c.userData.near; delete c.userData.near; } });
    ['Bench', 'SpecimenA', 'SpecimenB'].forEach(function (k) { var b = built[k]; if (!b) return; if (far) { if (b.near === undefined) b.near = b.object.visible; b.object.visible = false; } else if (b.near !== undefined) { b.object.visible = b.near; delete b.near; } });
  }

  if (T && T.Group && T.Matrix4) {
    object = new T.Group(); object.name = 'station'; group = new T.Group(); group.name = 'station:deployed'; group.visible = false; object.add(group);
  } else tell('three', 'no picture: THREE is not loaded');
  if (!caseAt('R') || !caseAt('B')) tell('sites', 'packed case poses are missing');

  /* Cheap to call every frame: nothing happens until something it draws has changed. */
  function setMission(m) {
    if (dead) return false;
    var s = read(m), key = JSON.stringify(s); if (key === seen) return false;
    seen = key; now = s;
    if (far) distance(false); /* put the near parts back before their states are set */
    try { draw(s); } catch (e) { tell('draw', 'drawing: ' + (e && e.message || e)); }
    return true;
  }
  /* Optional, once a frame. eye: planet-centred metres; pixels: canvas height in CSS pixels; fov: vertical, degrees. */
  function update(eye, pixels, fov) {
    if (dead || !group || !group.visible || !built.Nursery) return;
    var d = core.len(mad(eye, FRAMES[now.site].deck, -1)), size = 4.17 * pixels / (2 * Math.max(d, .1) * Math.tan((fov || 66) * Math.PI / 360));
    if (!far && size < 80) distance(true); else if (far && size > 104) distance(false);
  }

  /* ---- rules ---- */
  function stand(f) { var q = under(f, 0, STAND); return { n: q.n, h: core.tangent(q.n, mul(f.z, -1)), z: STAND }; }
  function no(code, reason, standAt) { return { ok: false, code: code, reason: reason, standAt: standAt || null }; }
  /* May the shelter unfold now? walkerN: unit direction of the person on the ground, or null when nobody is outside.
     ship (optional): { n, h, state } of the Kestrel; parked where the station or either module goes, it blocks too. */
  function canDeploy(walkerN, ship) {
    if (dead || !now || !now.site) return no('no-site', 'Choose the ridge or the basin first.');
    if (now.up) return no('built', 'The shelter is already up.');
    var f = FRAMES[now.site], at = stand(f), metres;
    if (ship && ship.state === 'landed' && core.landingCheck) {
      var d = core.landingCheck(world, ship.n, ship.h, null, plan(now.site, Object.keys(PLAN))).details;
      if (d.obstacle) return no('ship', 'The Kestrel is parked where the station unfolds. Move the ship first.');
    }
    if (walkerN === null || walkerN === undefined) return { ok: true, code: null, reason: null, standAt: at };
    if (!core.isVec(walkerN) || Math.abs(core.len(walkerN) - 1) > 1e-3) return no('invalid', 'The place you are standing is not known.', at);
    var p = local(f, walkerN);
    metres = Math.max(1, Math.round(core.angle(walkerN, at.n) * R));
    if (!p) return no('far', 'The case is on the other side of the planet.', at);
    if (p[2] >= STEP_BACK - NEAR) return { ok: true, code: null, reason: null, standAt: at }; /* the front edge of the whole footprint is behind this line, whatever x is */
    if (p[2] > TOE - .01 + BODY || (p[2] > 0 && Math.abs(p[0]) <= PLAN.ramp[1] + BODY)) return no('step-back', 'Step back from the front of the case: the ramp opens toward you. ' + Math.max(.1, Math.ceil((STEP_BACK - p[2]) * 10) / 10).toFixed(1) + ' m more.', at);
    if (Math.abs(p[0]) <= 4.65 + BODY && p[2] >= -1.78 - BODY) return no('footprint', 'You are standing where the station unfolds. Go to the front of the case, about ' + metres + ' m from here.', at);
    return no('behind', 'Go round to the front of the case first, about ' + metres + ' m from here.', at);
  }
  /* May this module unfold now? Nobody may be standing on its ground, and the ship may not be parked on it. */
  function canBuild(module, walkerN, ship) {
    who = { n: walkerN, ship: ship }; /* where the person and the ship are now; a waiting module reads it */
    if (dead || !now || !now.site || !now.up || ['observatory', 'greenhouse'].indexOf(module) < 0 || now.modules.indexOf(module) >= 0) return { ok: true, code: null, reason: null, standAt: null };
    var at = stand(FRAMES[now.site]), why = blocks(now.site, module, walkerN, ship);
    if (why === 'ship') return no('ship', 'The Kestrel is parked where the ' + module + ' unfolds. Move the ship first.');
    return why ? no('stand-clear', 'You are standing where the ' + module + ' unfolds. Step clear of the station first.', at) : { ok: true, code: null, reason: null, standAt: at };
  }
  /* A plain sentence while an awarded module waits for its ground, else null. */
  function waiting() {
    var w = !dead && now && now.waiting; if (!w) return null;
    return 'The ' + w.module + ' is waiting. ' + (w.code === 'ship' ? 'Move the ship off its ground' : 'Step off its ground') + ' and it will unfold.';
  }
  /* What stands on the ground. With 'landing', also the ground the station and its modules will need, so that the ship
     cannot be set down on it. Use the plain list for walking. */
  function obstacles(use) {
    if (dead) return [];
    if (!now || !now.site) return copy(caseCircle('B').concat(caseCircle('R')));
    if (use === 'landing') return copy(plan(now.site, Object.keys(PLAN)));
    return copy(now.up ? plan(now.site, ['deck', 'ramp'].concat(now.modules)) : caseCircle(FRAMES[now.site].id));
  }
  /* The point the next step is about: { id, point, n, text }, or null before a site is chosen. */
  function lookAt() {
    if (dead || !now || !now.site) return null;
    var f = FRAMES[now.site], c = caseAt(f.id), id, p;
    if (!now.up) { if (!c) return null; id = 'latch'; p = add(c.origin, add(mul(c.right, LATCH[0]), add(mul(c.up, LATCH[1]), mul(c.back, LATCH[2])))); }
    else { id = !now.hose ? 'focus_return' : now.modules.length ? MODULES[now.modules[0]].focus : 'focus_trays'; p = put.apply(null, [f].concat(FOCUS[id])); }
    return { id: id, point: p, n: unit(p), text: SAYS[id] };
  }

  var api = {
    object: object, setMission: setMission, update: update, canDeploy: canDeploy, canBuild: canBuild, waiting: waiting, describeSamples: describeSamples, obstacles: obstacles, lookAt: lookAt,
    /* Where to stand to look at the latch, 1.73 m in front: { n, h }. Too close to deploy from. */
    approach: function () { if (dead || !now || !now.site || now.up) return null; var f = FRAMES[now.site], q = under(f, 0, REACH_CASE); return { n: q.n, h: core.tangent(q.n, mul(f.z, -1)) }; },
    info: function () { return { site: now && now.site, state: !now || !now.site ? 'open' : !now.up ? 'packed' : now.modules.length ? 'expanded' : 'nursery', modules: now ? now.modules.slice() : [], waiting: waiting(), shown: shown.slice(), far: far, ground: { ridge: fitted('ridge'), basin: fitted('basin') }, errors: errors.slice(), disposed: dead }; },
    dispose: function () {
      if (dead) return; dead = true; shown = [];
      if (bottles) bottles.geos.forEach(function (g) { g.dispose(); }); bottles = null;
      Object.keys(built).forEach(function (k) { if (built[k]) built[k].dispose(); }); built = {}; packed = {};
      if (object) { if (object.parent) object.parent.remove(object); object.clear(); group.clear(); }
    }
  };
  setMission(null);
  return api;
}
var api = { create: create, describeSamples: describeSamples, STEP_BACK: STEP_BACK, FRAMES: FRAMES, PLAN: PLAN };
root.GenesisLook = root.GenesisLook || {};
root.GenesisLook.station = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
