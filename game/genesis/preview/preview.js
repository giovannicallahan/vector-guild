/* CC-01 preview: a thin Three.js view over GenesisCore. All motion, contact and terrain data come from the core.
   Temporary geometry only. Reads and writes one key of its own and never the game's save.
   index.html?autotest=1 runs both circuits and writes JSON to #autotest and document.title.
   index.html?at=K starts at a landmark; add &view=orbit for the globe. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), T = window.THREE, G = window.GenesisCore, MARKS = window.GenesisLandmarks;
  const query = new URLSearchParams(location.search), AUTO = query.get('autotest') === '1', KEY = 'genesis.preview.cc01';
  const say = t => { $('status').textContent = t; };
  const errors = []; window.addEventListener('error', e => errors.push(e.message));
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas: $('stage'), antialias: true }); }
  catch (e) { say('3D graphics are unavailable in this browser.'); if (AUTO) report({ pass: false, error: 'no WebGL' }); return; }

  const world = G.createWorld(), R = world.radius, vec = a => new T.Vector3(a[0], a[1], a[2]), UP = new T.Vector3(0, 1, 0);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(65, 1, .1, 9000);
  const DAY = new T.Color(0x9fd0dc), SPACE = new T.Color(0x040b14), background = new T.Color();
  scene.background = background; scene.fog = new T.FogExp2(0x9fd0dc, .004);
  const sun = new T.DirectionalLight(0xffecd0, 2.2); sun.position.set(-4, 6, 5); scene.add(sun, new T.AmbientLight(0xd4e6f2, 1.5));

  // ---- terrain: one mesh per loaded patch, buffers freed on eviction
  const ground = new T.Group(), meshes = new Map(), land = new T.MeshLambertMaterial({ vertexColors: true });
  scene.add(ground);
  const bands = [[-20, 0x0d4460], [-3, 0x1f7f93], [0, 0xe2c48b], [2.6, 0x9dbd69], [10, 0x3f8d6c], [18, 0xb77551], [29, 0xe3ab80], [38, 0xf5e8d4]].map(([h, c]) => [h, new T.Color(c)]);
  const paintColor = new T.Color();
  function paint(h) {
    let i = bands.length - 1; while (i > 0 && bands[i][0] > h) i--;
    const a = bands[i], b = bands[i + 1];
    return b ? paintColor.copy(a[1]).lerp(b[1], Math.max(0, (h - a[0]) / (b[0] - a[0]))) : paintColor.copy(a[1]);
  }
  let gpuBytes = 0;
  function addPatch(p) {
    const g = new T.BufferGeometry(), c = new Uint8Array(p.vertexCount * 3);
    for (let i = 0; i < p.vertexCount; i++) { const q = paint(p.heights[i]); c[3 * i] = q.r * 255; c[3 * i + 1] = q.g * 255; c[3 * i + 2] = q.b * 255; }
    g.setAttribute('position', new T.BufferAttribute(p.positions, 3)); g.setAttribute('normal', new T.BufferAttribute(p.normals, 3));
    // Each geometry needs its own index attribute: disposing a shared one would drop it for every patch.
    g.setAttribute('color', new T.BufferAttribute(c, 3, true)); g.setIndex(new T.BufferAttribute(p.indices, 1));
    g.boundingSphere = new T.Sphere(vec(p.center), p.boundingRadius);
    const m = new T.Mesh(g, land); m.matrixAutoUpdate = false; m.visible = false;
    m.userData.bytes = p.positions.byteLength + p.normals.byteLength + c.byteLength + p.indices.byteLength;
    gpuBytes += m.userData.bytes; meshes.set(p.key, m); ground.add(m);
  }
  function dropPatch(p) { const m = meshes.get(p.key); meshes.delete(p.key); ground.remove(m); gpuBytes -= m.userData.bytes; m.geometry.dispose(); }
  const streamer = G.createStreamer(world, { onLoad: addPatch, onEvict: dropPatch });
  let shown = [];
  // work: a patch count, or {ms} to stop after a time budget.
  function stream(eye, detail, work) {
    streamer.update(eye, detail);
    if (typeof work === 'number') streamer.pump(work);
    else { const end = performance.now() + work.ms; while (performance.now() < end && streamer.pump(1)); }
    for (const m of shown) m.visible = false;
    shown = streamer.visible().map(p => meshes.get(p.key));
    for (const m of shown) m.visible = true;
  }

  // ---- sea, moon, scatter, landmarks
  // Raised 3 cm because a faceted sphere sags up to 6 cm between its vertices.
  scene.add(new T.Mesh(new T.SphereGeometry(R + world.seaLevel + .03, 192, 96), new T.MeshLambertMaterial({ color: 0x2a93a8, transparent: true, opacity: .82 })));
  const moon = new T.Mesh(new T.IcosahedronGeometry(158, 4), new T.MeshLambertMaterial({ color: 0xe0bfa5, fog: false }));
  moon.position.copy(vec(G.unit([-.44, .63, -1]))).multiplyScalar(2260); scene.add(moon);
  (function scatter() {
    const items = [], N = 16; for (let f = 0; f < 6; f++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) items.push(...world.decorations(f, 4, i, j, 5));
    for (const [kind, shape, color] of [['plant', new T.ConeGeometry(.32, 1, 6), 0x2c6b58], ['stone', new T.IcosahedronGeometry(.5, 0), 0x9c6650]]) {
      const list = items.filter(q => q.kind === kind), m = new T.InstancedMesh(shape, new T.MeshLambertMaterial({ color, flatShading: true }), list.length), o = new T.Object3D();
      list.forEach((q, i) => { o.position.copy(vec(G.mul(q.n, R + q.h + q.size * .45))); o.quaternion.setFromUnitVectors(UP, vec(q.n)); o.scale.setScalar(q.size); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.frustumCulled = false; scene.add(m);
    }
  })();
  function label(text) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 80;
    x.font = '600 44px system-ui, sans-serif'; const w = Math.min(500, x.measureText(text).width + 32), l = (512 - w) / 2;
    x.fillStyle = 'rgba(5,22,32,.85)'; x.fillRect(l, 0, w, 80); x.fillStyle = '#fff1cf'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 42, 480);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return new T.Sprite(new T.SpriteMaterial({ map: t, sizeAttenuation: false, fog: false, transparent: true }));
  }
  const tags = [], flags = [];
  for (const a of MARKS.anchors) {
    const g = new T.Group(), pole = new T.Mesh(new T.CylinderGeometry(.1, .14, 8, 8), new T.MeshLambertMaterial({ color: 0xffb25e })), top = new T.Mesh(new T.OctahedronGeometry(.7), new T.MeshBasicMaterial({ color: 0xffd978 })), tag = label(a.id + '  ' + a.name);
    pole.position.y = 4; top.position.y = 8.4; tag.position.y = 10.5; g.add(pole, top, tag);
    g.position.copy(vec(G.mul(a.n, R + world.surface(a.n)))); g.quaternion.setFromUnitVectors(UP, vec(a.n)); scene.add(g); tags.push(tag); flags.push({ g, n: a.n });
    const o = document.createElement('option'); o.value = a.id; o.textContent = a.id + ' ' + a.name; $('jump').append(o);
  }
  for (const line of [MARKS.hook, MARKS.feeder]) {
    const g = new T.BufferGeometry().setFromPoints(line.map(n => vec(G.mul(n, R + world.surface(n) + .5))));
    scene.add(new T.Line(g, new T.LineBasicMaterial({ color: 0xfff3d2, fog: false })));
  }

  // ---- traveler
  const place = id => MARKS.anchors.find(a => a.id === id), NORTH = [0, 1, 0];
  const ROUTES = { equator: { name: 'Equator', n: [0, 0, 1], h: [1, 0, 0] }, polar: { name: 'Poles', n: [0, 0, 1], h: [0, 1, 0] } };
  let state = G.createState(world, { n: place('S').n, h: NORTH }), pitch = 0, orbit = null, cruise = null, saved = 0;
  const spot = place(query.get('at')), keep = !AUTO && !spot; // test and linked views leave the saved position alone
  if (spot) state = G.createState(world, { n: spot.n, h: NORTH });
  if (keep) try { const d = localStorage.getItem(KEY); if (d) state = G.restore(world, d); } catch (e) { say('Saved position could not be read. Starting at the lookout.'); }
  const save = () => { if (keep) try { localStorage.setItem(KEY, JSON.stringify(G.serialize(state))); } catch (e) { /* preview only: position is not kept */ } };
  const held = new Set(); let stick = null, look = null, yaw = 0;
  const any = (...k) => k.some(x => held.has(x)) ? 1 : 0, cl = x => Math.max(-1, Math.min(1, x));
  function manual() {
    return {
      forward: cl(any('w', 'arrowup') - any('s', 'arrowdown') + (stick ? stick.dy : 0)), strafe: cl(any('d') - any('a') + (stick ? stick.dx : 0)),
      turn: any('arrowright') - any('arrowleft'), run: held.has('shift') || !!(stick && Math.hypot(stick.dx, stick.dy) > .95)
    };
  }
  function startCruise(id) {
    const r = ROUTES[id]; state = G.createState(world, r); pitch = 0; cruise = { route: r, angle: 0, last: 0 }; setOrbit(false); $('stop').hidden = false; $('stop').focus();
  }
  function endCruise(text) { cruise = null; $('stop').hidden = true; if (text) say(text); save(); }
  // Fraction of the circle covered, from the traveler's angle in the route plane.
  function track(c) {
    const a = Math.atan2(G.dot(state.n, c.route.h), G.dot(state.n, c.route.n)); let d = a - c.last; if (d < -Math.PI) d += 2 * Math.PI; if (d > Math.PI) d -= 2 * Math.PI;
    c.last = a; c.angle += d; return c.angle / (2 * Math.PI);
  }
  const closure = r => G.angle(state.n, r.n) * R;
  function setOrbit(on) { orbit = on ? { n: state.n.slice(), h: state.h.slice() } : null; $('view').textContent = on ? 'Surface' : 'Orbit'; $('view').setAttribute('aria-pressed', on); $('help').hidden = on; }
  $('view').onclick = () => setOrbit(!orbit);
  $('equator').onclick = () => startCruise('equator'); $('polar').onclick = () => startCruise('polar'); $('stop').onclick = () => endCruise('Cruise stopped.');
  $('recover').onclick = () => { if (cruise) endCruise(); G.step(world, state, { recover: true }, 0); say('Recovered to the last safe dry ground. Recoveries: ' + state.recoveries); };
  $('jump').onchange = e => { const a = place(e.target.value); if (!a) return; if (cruise) endCruise(); state = G.createState(world, { n: a.n, h: NORTH }); setOrbit(false); say('Placed at ' + a.name + '. Distances reset.'); e.target.value = ''; e.target.blur(); };

  const TAKEN = 'You have the controls. Cruise ended.';
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT') return;
    const k = e.key.toLowerCase(); held.add(k); if (k.startsWith('arrow')) e.preventDefault();
    if (cruise && /^([wasd]|arrow.*)$/.test(k)) endCruise(TAKEN);
  });
  window.addEventListener('keyup', e => held.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => { held.clear(); stick = look = null; save(); }); window.addEventListener('pagehide', save);
  const stage = $('stage');
  stage.onpointerdown = e => {
    stage.setPointerCapture(e.pointerId); const p = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    if (e.pointerType === 'touch' && !orbit && e.clientX < innerWidth * .45) { if (cruise) endCruise(TAKEN); stick = p; } else look = p;
  };
  stage.onpointermove = e => {
    if (stick && e.pointerId === stick.id) { stick.dx = cl((e.clientX - stick.x) / 60); stick.dy = cl((stick.y - e.clientY) / 60); return; }
    if (!look || e.pointerId !== look.id) return;
    const dx = e.clientX - look.x, dy = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY;
    if (orbit) {
      const m = G.add(G.mul(G.cross(orbit.h, orbit.n), -dx), G.mul(orbit.h, dy)), l = G.len(m); if (!l) return;
      const u = G.tangent(orbit.n, m), a = l * .004, n = G.arc(orbit.n, u, a); orbit.h = G.tangent(n, G.transport(orbit.h, orbit.n, u, a)); orbit.n = n;
    } else { if (!cruise) yaw += dx * .005; pitch = Math.max(-1.3, Math.min(1.3, pitch - dy * .004)); }
  };
  stage.onpointerup = stage.onpointercancel = e => { if (stick && stick.id === e.pointerId) stick = null; if (look && look.id === e.pointerId) look = null; };
  stage.addEventListener('webglcontextlost', e => { e.preventDefault(); say('Graphics were interrupted. Position is safe; waiting for the display.'); });
  stage.addEventListener('webglcontextrestored', () => say('Graphics restored.'));

  // ---- frame
  function resize() { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  window.addEventListener('resize', resize); resize();
  function draw(work) {
    let at, dir, up;
    if (orbit) {
      at = G.mul(orbit.n, R + Math.max(950, 1150 / Math.min(1, camera.aspect) - 200)); dir = G.mul(orbit.n, -1); up = orbit.h;
      background.copy(SPACE); scene.fog.density = 0; camera.near = 5;
    } else {
      at = G.eye(world, state); dir = G.mad(G.mul(state.h, Math.cos(pitch)), state.n, Math.sin(pitch)); up = state.n;
      background.copy(DAY); scene.fog.density = .004; camera.near = .1;
    }
    for (const f of flags) f.g.visible = !!orbit || G.angle(f.n, state.n) * R > 3; // do not stand inside a marker
    for (const t of tags) t.scale.set(orbit ? .16 : .26, orbit ? .025 : .0406, 1);
    camera.position.copy(vec(at)); camera.up.copy(vec(up)); camera.lookAt(vec(G.add(at, dir))); camera.updateProjectionMatrix();
    stream(at, orbit ? 5 : 0, work); renderer.render(scene, camera);
  }
  const m = (x, d) => x.toFixed(d === undefined ? 1 : d) + ' m';
  const REASONS = { 'feet-wet': 'feet in water', tilt: 'too tilted', rock: 'uneven feet', ramp: 'ramp blocked', hull: 'hull too low', obstacle: 'something in the way', 'vertical-speed': 'too fast down', 'lateral-speed': 'drifting' };
  function hud(ms) {
    const p = G.latLon(state.n), i = streamer.info(), c = G.landingCheck(world, state.n, state.h);
    $('pos').textContent = Math.abs(p.lat).toFixed(2) + (p.lat < 0 ? ' S, ' : ' N, ') + Math.abs(p.lon).toFixed(2) + (p.lon < 0 ? ' W' : ' E');
    $('alt').textContent = m(world.height(state.n), 2); $('agl').textContent = m(state.altitude); $('mode').textContent = { walk: 'Walk', skim: 'Skim (water)', fly: 'Fly' }[state.mode];
    $('landing').textContent = (c.ok ? 'OK' : 'No, ' + REASONS[c.reason]) + ' (tilt ' + (c.details.tilt / G.DEG).toFixed(1) + '°)';
    $('nominal').textContent = m(state.nominalDistance); $('path').textContent = m(state.pathDistance);
    $('patches').textContent = i.drawn + ' drawn, ' + i.loaded + ' loaded, ' + i.pending + ' pending'; $('tris').textContent = renderer.info.render.triangles.toLocaleString('en-US');
    $('mem').textContent = (i.bytes / 1048576).toFixed(1) + ' MiB data, ' + (gpuBytes / 1048576).toFixed(1) + ' MiB buffers'; $('frame').textContent = ms.toFixed(1) + ' ms';
  }
  let last = 0, smooth = 16, hudAt = -1e9;
  function frame(t) {
    const dt = last ? Math.max(0, (t - last) / 1000) : 0; last = t; smooth += (dt * 1000 - smooth) * .08;
    if (cruise) {
      for (let k = +$('pace').value; k > 0 && cruise; k--) {
        G.step(world, state, { forward: 1, run: true }, dt); const c = cruise, part = track(c);
        if (part >= 1) { state.vel = [0, 0, 0]; endCruise('Circuit complete. ' + closure(c.route).toFixed(2) + ' m from the start. Path ' + state.pathDistance.toFixed(0) + ' m.'); }
        else say(c.route.name + ' cruise ' + Math.floor(part * 100) + '%');
      }
    } else if (!orbit) { const i = manual(); i.yaw = yaw; G.step(world, state, i, dt); }
    yaw = 0;
    draw({ ms: 4 });
    if (t - hudAt > 200) { hud(smooth); hudAt = t; if (t - saved > 3000) { save(); saved = t; } }
    requestAnimationFrame(frame);
  }

  // ---- headless self-check
  function report(o) { const s = JSON.stringify(o); $('autotest').textContent = s; document.title = 'AUTOTEST ' + (o.pass ? 'PASS ' : 'FAIL ') + s; }
  function autotest() {
    const out = { pass: false, seed: world.seed, generator: world.generatorVersion, routes: [] }, ids = Object.keys(ROUTES), gl = renderer.getContext(), times = []; let glErrors = 0;
    (function nextRoute() {
      if (!ids.length) {
        const i = streamer.info(), before = renderer.info.memory.geometries; streamer.clear(); times.sort((a, b) => a - b);
        Object.assign(out, {
          patches: { generated: i.generated, evicted: i.evicted, peakBytes: i.peakBytes, maxBytes: i.maxBytes }, geometries: before, geometriesAfterClear: renderer.info.memory.geometries, bufferBytesAfterClear: gpuBytes,
          draws: times.length, drawMsMedian: +times[times.length >> 1].toFixed(1), drawMsP95: +times[Math.floor(times.length * .95)].toFixed(1), glErrors, errors, contextLost: gl.isContextLost()
        });
        out.pass = out.routes.length === 2 && out.routes.every(r => r.checkpoints === 11 && r.closure < 1 && r.headingDeg < 1 && r.recoveries === 0) && !glErrors && !errors.length && gpuBytes === 0 && !out.contextLost;
        return void report(out);
      }
      const id = ids.shift(), route = ROUTES[id], c = { route, angle: 0, last: 0 }; state = G.createState(world, route); let marks = 0, steps = 0, chunk = 0;
      (function run() {
        let part = 0;
        for (let k = 0; k < 120 && part < 1; k++) { G.step(world, state, { forward: 1, run: true }, 1 / 60); steps++; part = track(c); if (marks < 11 && part >= (marks + 1) / 12) marks++; }
        if (chunk++ % 4 === 0 || part >= 1) { const t = performance.now(); draw(12); gl.finish(); times.push(performance.now() - t); if (gl.getError()) glErrors++; }
        if (part < 1 && steps < 40000) return void setTimeout(run, 0);
        out.routes.push({ id, checkpoints: marks, steps, closure: +closure(route).toFixed(4), headingDeg: +(G.angle(state.h, route.h) / G.DEG).toFixed(4), nominal: +state.nominalDistance.toFixed(3), path: +state.pathDistance.toFixed(3), water: state.waterEntries, recoveries: state.recoveries });
        nextRoute();
      })();
    })();
  }
  window.GenesisPreview = { world, streamer, get state() { return state; }, startCruise, setOrbit };
  if (query.get('view') === 'orbit') setOrbit(true);
  if (AUTO) autotest(); else requestAnimationFrame(frame);
})();
