/* Genesis host: the page around a session (game/genesis/index.html). It owns the canvas, the loop, the dialogs and the
   step controls. Everything the 3D view offers is also on a button, so the page can be operated with WebGL off
   (?view=flat), without a drag, a held key or sound. window.GenesisApp is the running page, for QA. */
(function (root) {
'use strict';
var doc = root.document, H = root.GenesisHost, $ = function (id) { return doc.getElementById(id); };
var HOME = '../index.html', STEP_S = 1, FILE = 'miras-cosmos-expedition.json';
var PLACE = { boot: 'Starting', bridge: 'Bridge', orbit: 'Orbit', descent: 'Descent', surface: 'Surface', ascent: 'Ascent', dock: 'Space dock' };
var MODE = { walk: 'Walking', skim: 'Skimmer', fly: 'Flying' };
var TRAVEL = {
  bridge: { surface: 'Walk outside', ascent: 'Take off', orbit: 'Look out over the planet', dock: 'Enter the dock' },
  orbit: { descent: 'Start descent', dock: 'Dock with the station', bridge: 'Back to the bridge' },
  descent: { land: 'Land', around: 'Go around', climb: 'Climb to orbit' }, ascent: { climb: 'Climb to orbit', descent: 'Descend here' },
  surface: { bridge: 'Board the ship', track: 'Track ship' }, dock: { bridge: 'Board the ship', orbit: 'Undock' }
};
var core = root.GenesisCore || null;
var forceFlat = /[?&]view=flat(&|$)/.test(root.location.search), canvas = $('gx-canvas');
var panelAt = 0, failedNote = '', view = null, pitch = 0, leveling = false, raf = 0, lastTime = 0, shownMode = '', shownLanding = '', shownReach = null, rampSay = '', rampAway = false, rampAt = null, looked = false, hudAt = 0, diagnostics = false, smooth = 16, storage = null;
try { storage = root.localStorage; } catch (e) { storage = null; }

function say(text) { $('gx-say').textContent = ''; $('gx-say').textContent = text; }
function note(text) { $('gx-note').textContent = text || ''; $('gx-note').hidden = !text; }
function open(id) { var d = $(id); if (d.open) return; if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
function close(id) { var d = $(id); if (d.close) { if (d.open) d.close(); } else d.removeAttribute('open'); }

/* ?traverse opens the plain traversal preview: no expedition, the ship parked at the basin. */
var traverse = /[?&]traverse\b/.test(root.location.search), expedition = traverse ? null : root.GenesisExpedition || null, panel = null;
var session = H.Session.create({ core: core, storage: storage, window: root, document: doc, surface: canvas, onEvent: onEvent, expedition: expedition });
/* Plants and stones. Made here, not in the view, so that solid ones block walking and landing even with no picture. */
var Look = root.GenesisLook, scenery = null, sceneryGroup = null, sceneryKey = null, sceneryErrors = [];
try {
  if (root.THREE && Look && Look.scatter && session.realCore) { sceneryGroup = new root.THREE.Group();
    scenery = Look.scatter.create({ THREE: root.THREE, core: session.core, world: session.world, scene: sceneryGroup, art: H.Art, errors: sceneryErrors });
    if (scenery) session.setBlocker(scenery.blocks); }
} catch (e) { scenery = null; sceneryGroup = null; sceneryErrors.push(String(e && e.message || e)); }
/* The field station: the case, then the shelter and the chosen module, drawn from the mission. Its rules hold with no picture. */
var station = null, stationRev = 0, dockFocus = null, dockWords = null;
try { station = Look && Look.station && session.realCore ? Look.station.create({ THREE: root.THREE, core: session.core, world: session.world, art: H.Art, sites: H.Sites, errors: sceneryErrors, habitat: expedition && expedition.Habitat }) : null; } catch (e) { station = null; sceneryErrors.push('station: ' + String(e && e.message || e)); }
if (station) { session.setDeployGuard(function (n, ship) { return station.canDeploy(n, ship); }); session.setBuildGuard(function (m, n, ship) { return station.canBuild(m, n, ship); }); }
try { dockWords = Look && Look.dock && session.realCore ? Look.dock.create({ core: session.core, world: session.world }) : null; } catch (e) { dockWords = null; }
function stationSync() { if (station && station.setMission(session.mission())) { stationRev++; session.setWalls(station.obstacles()); } }
/* The look back at the crew seat. Without a 3D view its line says who is aboard. */
var glance = null;
try { glance = H.Glance ? H.Glance.create({ document: doc, session: session, say: say, picture: function () { return !!view && !lost; }, turn: function (k) { if (Look && Look.cabin && Look.cabin.turn) Look.cabin.turn(k); } }) : null; } catch (e) { glance = null; sceneryErrors.push('glance: ' + String(e && e.message || e)); }
function sceneryState() {
  if (!session.state()) return;
  stationSync();
  if (!scenery) { if (station && sceneryKey !== 'station' + stationRev) { sceneryKey = 'station' + stationRev; session.setObstacles(station.obstacles('landing')); } return; }
  var s = session.ship(), m = session.mission(), site = m && m.flags && m.flags.shelter ? { ridge: 'R', basin: 'B' }[m.branch.site] : null;
  var key = (s && s.state === 'landed' ? s.n.concat(s.h).join() : '') + '|' + site + '|' + stationRev; if (key === sceneryKey) return; sceneryKey = key;
  var st = Look.scatterData.stations.filter(function (q) { return q.id === site; })[0], keep = [];
  if (s && s.state === 'landed') keep.push({ n: s.n, h: s.h, ship: true });
  if (st) keep.push({ n: st.n, radius: st.radius });
  scenery.setOccupied(st ? [site] : []); scenery.setKeepouts(keep);
  session.setObstacles(scenery.obstacles().concat(station ? station.obstacles('landing') : st ? [{ n: st.n, radius: st.radius, id: 'station' }] : []));
}
var app = root.GenesisApp = { station: function () { return station; }, scenery: function () { return scenery; }, sceneryErrors: sceneryErrors, glance: function () { return glance; }, session: session, view: function () { return view; }, errors: [], back: back };

function onEvent(name, d) {
  if (name === 'scene') { if (glance) glance.stop(); if (d.via === 'go' || d.via === 'restore') { if (d.to === 'surface' || d.to === 'bridge' || d.to === 'dock') pitch = 0; leveling = d.to === 'descent'; travelButtons(); hud(true, lastTime); /* the place label changes with the scene, at once: on a narrow screen its length sets the header's height, and a late change moved the controls from under a finger (CX arrival-16v) */ say(PLACE[d.to]); } }
  else if (name === 'saved') {
    homeNote();
    if (d.written !== false) $('gx-saved').textContent = !d.persistent ? 'Not saving' : 'Saved'; $('gx-leave-anyway').hidden = true;
    /* A checkpoint that reaches storage retires the alert from the write that failed before it, and only that alert. */
    if (d.written !== false && d.persistent && failedNote && $('gx-note').textContent === failedNote) note('');
    if (d.written !== false && d.persistent) failedNote = '';
  }
  else if (name === 'save-failed') { failedNote = d.reason || 'Progress could not be saved.'; note(failedNote); $('gx-saved').textContent = 'Not saved'; }
  else if (name === 'mission') { stationSync(); if (d.action && d.result && d.result.ok) { if (d.action.op === 'dock.focus') dockFocus = d.action.lamp; else if (d.action.op === 'dock.inspect') dockFocus = 'paint'; } if (panel) panel.render(); travelButtons(); }
  else if (name === 'conflict') { close('gx-pause'); $('gx-conflict-text').textContent = d.cleared ? 'The saved expedition was cleared in another tab.' : 'The expedition was continued in another tab.'; $('gx-theirs').textContent = d.cleared ? 'Start again' : 'Use the other tab’s progress'; open('gx-conflict'); }
  else if (name === 'refused') { $('gx-refused-text').textContent = d.reason; $('gx-refused-export').hidden = !d.record; open('gx-refused'); }
  else if (name === 'leave') { root.location.href = HOME; }
  else if (name === 'leave-blocked') { note(d.reason); $('gx-pause-text').textContent = d.reason; $('gx-leave-anyway').hidden = false; open('gx-pause'); }
  else if (name === 'action') {
    if (d.result && !d.result.ok) say(d.result.reason || 'Not possible from here.');
    else if (d.name === 'pin') say(d.marker ? d.marker.label + ' placed.' : 'No more pins can be placed.');
    else if (d.name === 'land') say(d.stopped ? 'Landing stopped. Holding.' : 'Landing. Move or climb to stop.');
    else if (d.name === 'touchdown') say('Landed. The ramp is down.');
    else if (d.name === 'around') say('Going around.');
    else if (d.name === 'climb') say('Climbing to orbit.');
    else if (d.name === 'hold') say('Holding.');
    else if (d.name === 'track') { rampSay = TURNING; rampAt = null; say(TURNING); }
    else if (d.name === 'recover') say('Back at the last safe spot.');
    else if (d.name === 'notebook') notebook();
    else if (d.name === 'sample' || d.name === 'interact') say('This tool is not in the preview yet.');
  }
}
/* Android calls this on Back. true = handled here, so the app stays open. */
function back() { var handled = session.back(); paint(); return handled; }
root.VectorGuildBack = back;

function travelButtons() {
  var box = $('gx-travel'), from = session.scenes.scene(), names = TRAVEL[from] || {}, had = box.contains(doc.activeElement), landed = session.ship() && session.ship().state;
  box.textContent = ''; shownReach = session.canBoard();
  Object.keys(names).forEach(function (to) {
    /* From the bridge, offer only what the ship's place allows. Distance and height limits are explained when pressed. */
    if (from === 'surface' && (to === 'bridge') !== shownReach) return;
    if (from === 'bridge' && !session.scenes.can(to).ok && landed) return;
    var b = doc.createElement('button'); b.type = 'button'; b.textContent = names[to]; b.dataset.to = to;
    b.addEventListener('click', function () { if (typeof session[to] === 'function') session[to](); else session.go(to); }); box.appendChild(b);
  });
  if (from === 'surface' && !shownReach) { var p = doc.createElement('p'); p.id = 'gx-track'; box.appendChild(p); tracking(); }
  if (had && box.firstChild) box.firstChild.focus();
  $('gx-steps').hidden = !/orbit|descent|surface|ascent|dock/.test(from); /* at the dock only Read view is offered there (CX review r01) */
  $('gx-landing').hidden = from !== 'descent'; shownLanding = ''; landing();
  Array.prototype.forEach.call(doc.querySelectorAll('[data-only]'), function (b) { b.hidden = b.dataset.only.split(' ').indexOf(from) < 0; });
  Array.prototype.forEach.call(doc.querySelectorAll('[data-not]'), function (b) { b.hidden = b.dataset.not.split(' ').indexOf(from) >= 0; });
}
/* One notice for each stage of the way back, and none left standing once it is no longer true: turning, facing, at the ramp.
   The distance and turn that change with every step are in the quiet line beside the button. */
var TURNING = 'Turning toward the ramp.', FACING = 'Facing the ship ramp.', ROUND = 'Facing the way round the ship.', THERE = 'At the ramp. Board the ship.';
/* The turn runs on the game clock, which slow frames stretch, so its limit does too. */
function rampNotice() {
  var time = session.state().time;
  var g = session.guide(), old = rampSay, next = old; if (!g) { rampSay = ''; rampAway = false; return; }
  if (rampAt === null) rampAt = time;
  if (!g.within && (g.distance > 7 || old)) rampAway = true;
  if (g.within && rampAway) { next = THERE; rampAway = false; }
  else if (old === THERE && !g.within) next = '';
  else if (old === TURNING) { if (Math.abs(g.turn) < .05) next = g.round ? ROUND : FACING; else if (time - rampAt > 4) next = ''; }
  else if ((old === FACING || old === ROUND) && Math.abs(g.turn) > .5) next = '';
  if (next === old) return;
  rampSay = next; if (next || $('gx-say').textContent === old) say(next);
}
/* Boarding is offered at the ramp only. Elsewhere on foot: how far the ship is and which way to turn. */
function tracking() { var g = session.guide(), p = $('gx-track'); if (p) p.textContent = g ? g.text : ''; }
/* Four feet, ramp and hull from above, nose up. A failing part is a cross, not only a colour. */
function plan(g) {
  var svg = $('gx-gear'); svg.toggleAttribute('hidden', !g); $('gx-gear-text').textContent = g ? g.text : ''; if (!g) return;
  svg.setAttribute('aria-label', 'Landing gear plan. ' + g.text);
  g.feet.concat(g.ramp, g.hull).forEach(function (s, i) { svg.querySelector('[data-part="' + i + '"]').setAttribute('data-state', s); });
}
/* The approach in words. Land stays reachable by Tab when it is not possible yet, and then says why. */
function landing() {
  var r = session.landing(), b = doc.querySelector('[data-to="land"]'); if (!b) return;
  var busy = session.goal() === 'land', extra = r && (r.hint || r.near), text = busy ? 'Landing.' : r ? r.text + (extra ? ' ' + extra.text : '') : 'Checking the ground.';
  b.setAttribute('aria-disabled', String(busy || !r || !r.ok));
  $('gx-landing-text').textContent = text; plan(r && r.gear); $('gx-landing').dataset.state = r && (r.ok || r.reason === 'height') ? 'good' : 'bad';
  var f = $('gx-face'), t = !busy && extra && extra.turn; var d = Math.round(Math.abs(t || 0) * 180 / Math.PI);
  if (!d && doc.activeElement === f) b.focus(); /* the button goes away once used; the keyboard moves on to Land */
  f.hidden = !d;
  if (d) { f.textContent = (r.hint ? 'Turn ' : 'Face the spot: ') + (t < 0 ? 'left ' : 'right ') + d + '°'; }
  var key = busy ? 'busy' : r ? (r.ok ? (r.rampNote ? 'ok+corner' : 'ok') : r.reason) : ''; /* the corner note is news too (CX ramp-survey-12) */ if (key && key !== shownLanding) { shownLanding = key; if (r && !busy) say(r.text); }
}
function facts() {
  var p = session.place(), text = Math.abs(p.lat).toFixed(1) + '° ' + (p.lat < 0 ? 'S' : 'N');
  if (Math.abs(p.lat) < 89) text += ', ' + Math.abs(p.lon).toFixed(1) + '° ' + (p.lon < 0 ? 'W' : 'E'); /* longitude means nothing at a pole */
  text += '. Ground ' + p.height.toFixed(1) + ' m';
  if (p.altitude > 0.5) text += ', ship ' + Math.round(p.altitude) + ' m above it';
  if (session.scenes.scene() === 'surface') text += '. Ramp ' + Math.round(p.toRamp) + ' m away';
  var m = session.moon(); if (m) { var side = Math.round(Math.abs(m.turn)); text += '. Moon ' + Math.abs(Math.round(m.elevation)) + (m.elevation < 0 ? '° below level, ' : '° up, ') + (side < 5 ? 'ahead' : side + '° to the ' + (m.turn < 0 ? 'left' : 'right')) + (m.behind === 'horizon' ? ', below the horizon' : m.behind ? ', hidden by the ground' : ''); }
  return text + '.';
}
function pinText() { var p = session.pins(), n = p.length; return n ? ' ' + p.slice(0, 3).map(function (q) { return q.text + '.'; }).join(' ') + (n > 3 ? ' ' + (n - 3) + ' more pins.' : '') : ''; }
function hud(force, time) {
  if (!session.state() || (!force && time - hudAt < 250)) return;
  hudAt = time || 0;
  var where = session.scenes.scene(), p = session.place(), moving = /orbit|descent|surface|ascent/.test(where);
  $('gx-where').textContent = PLACE[where] + (where === 'surface' ? ' · ' + MODE[p.mode] : moving ? ' · ' + Math.round(p.altitude) + ' m' : '');
  if (where === 'descent') landing();
  if (where === 'surface') { if (session.canBoard() !== shownReach) travelButtons(); else tracking(); }
  rampNotice();
  $('gx-diag').hidden = !diagnostics; if (diagnostics) $('gx-diag').textContent = diag(p);
  $('gx-facts').textContent = moving ? facts() : ''; $('gx-position').hidden = !moving;
  if (where === 'surface' && shownMode && shownMode !== p.mode) say(MODE[p.mode]);
  shownMode = where === 'surface' ? p.mode : '';
}
function diag(p) {
  var i = view && view.info(), t = i && i.terrain, s = session.state(), g = session.goal();
  return ['frame ' + smooth.toFixed(1) + ' ms', 'lat ' + p.lat.toFixed(5) + ' lon ' + p.lon.toFixed(5), 'altitude ' + p.altitude.toFixed(2) + ' elevation ' + p.elevation.toFixed(2) + ' m', 'climb ' + (s.climb || 0).toFixed(2) + ' m/s, goal ' + (g ? JSON.stringify(g) : 'none'),
    t ? 'patches ' + t.drawn + ' drawn, ' + t.loaded + ' loaded, ' + t.pending + ' waiting' : 'no 3D view', t ? 'patch data ' + (t.bytes / 1048576).toFixed(2) + ' of ' + (t.maxBytes / 1048576).toFixed(0) + ' MiB, buffers ' + (i.buffers / 1048576).toFixed(2) + ' MiB' : '', 'path ' + (s.pathDistance || 0).toFixed(1) + ' m, recoveries ' + s.recoveries].join('\n');
}
function paint() {
  if (session.scenes.paused()) { if (!session.store.conflicted()) open('gx-pause'); } else close('gx-pause');
}

/* ---- graphics: the 3D view is optional and can come and go ---- */
function graphics(on, why) {
  doc.body.classList.toggle('gx-flat', !on);
  $('gx-steps').open = !on || $('gx-steps').open; stepsOpen();
  if (on) session.scenes.leaveFallback(); else session.scenes.enterFallback(why);
}
/* The layout needs to know when the step controls are open (short landscape screens). */
function stepsOpen() { doc.body.classList.toggle('gx-steps-open', !!$('gx-steps').open); }
$('gx-steps').addEventListener('toggle', stepsOpen);
function buildView() {
  if (forceFlat) { graphics(false, 'asked for'); return; }
  try {
    view = root.THREE && root.THREE.WebGLRenderer && H.View ? H.View.create({ THREE: root.THREE, core: session.core, world: session.world, canvas: canvas, window: root, landmarks: H.Landmarks, sites: H.Sites, scenery: scenery, sceneryGroup: sceneryGroup, station: station }) : null;
    if (view) view.resize();
  } catch (e) { app.errors.push(String(e && e.message || e)); view = null; }
  if (!view) note('3D graphics are not available on this device. The step controls below do everything the 3D view does.');
  graphics(!!view, 'no WebGL');
}
var lost = false;
/* The context can go while a frame is being drawn, before the page is told. Then the restore handler brings the view back. */
function contextGone() { try { var gl = canvas.getContext('webgl2') || canvas.getContext('webgl'); return !!gl && gl.isContextLost(); } catch (e) { return false; } }
canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; session.save('graphics-lost'); graphics(false, 'context lost'); say('The 3D view stopped. The step controls still work.'); });
canvas.addEventListener('webglcontextrestored', function () { lost = false; if (view) { graphics(true); view.resize(); root.requestAnimationFrame(function () { if (view && !lost) view.resize(); }); say('The 3D view is back.'); } });

function frame(time) {
  raf = root.requestAnimationFrame(frame);
  var dt = lastTime ? (time - lastTime) / 1000 : 0; lastTime = time; smooth += (dt * 1000 - smooth) * .08;
  if (app.intervals && dt) app.intervals.push(dt * 1000); /* QA sets this to an array to time frames */
  var f = session.tick(dt);
  if (f && !(glance && glance.active())) pitch = Math.max(-1.4, Math.min(1.4, pitch + f.pitch));
  /* A descent begins with the view leveled, so that an earlier look up does not hide the landing marks. Looking stops it. */
  if (f && f.pitch) leveling = false;
  /* With no picture, a look up or down is answered in words when it ends. */
  if (f && f.pitch) looked = true; else if (looked) { looked = false; if (!view || lost) { var up = Math.round(pitch * 180 / Math.PI); say(up ? 'Looking ' + Math.abs(up) + '° ' + (up > 0 ? 'up.' : 'down.') : 'Looking level.'); } }
  if (leveling) { pitch = session.input.reducedMotion() ? 0 : pitch * Math.exp(-2 * Math.min(dt, .1)); if (Math.abs(pitch) < .002) { pitch = 0; leveling = false; } }
  paint(); hud(false, time); if (panel && time - panelAt > 500) { panelAt = time; panel.render(); }
  sceneryState(); if (glance) glance.frame(dt);
  if (!view || lost || !session.state()) return;
  try { view.render({ dockFocus: dockFocus, mission: session.mission(), state: session.state(), pitch: pitch, scene: session.scenes.scene(), ship: session.ship(), markers: session.markers(), landing: session.landing(), reducedMotion: session.input.reducedMotion(), time: time / 1000 }); }
  catch (e) { if (contextGone()) return; app.errors.push(String(e && e.message || e)); view.dispose(); view = null; graphics(false, 'render error'); note('The 3D view stopped. The step controls below still work.'); }
}
function wake() { if (!raf && !doc.hidden) { lastTime = 0; raf = root.requestAnimationFrame(frame); } }
function sleep() { root.cancelAnimationFrame(raf); raf = 0; }

/* ---- files ---- */
function download() {
  var section = session.export();
  if (!section) { say('There is no readable expedition to export.'); return; }
  var a = doc.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(section)], { type: 'application/json' }));
  a.href = url; a.download = FILE; doc.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
}
function upload(e) {
  var file = e.target.files && e.target.files[0]; e.target.value = ''; if (!file) return;
  var reader = new FileReader();
  reader.onload = function () {
    var o = null, r; try { o = JSON.parse(String(reader.result)); } catch (err) { o = null; }
    if (!root.confirm('Open this expedition? It replaces the one on this device.')) return;
    r = session.import(H.Checkpoint.sectionOf(o) || o);
    if (r.ok) root.location.reload(); else $('gx-pause-text').textContent = r.reason;
  };
  reader.readAsText(file);
}

/* ---- wiring ---- */
function begin() {
  var r = session.start();
  if (!r.ok) return;
  if (r.fallbackCore) note('The planet did not load. This is a plain practice ball, and nothing on it is saved.');
  else if (!r.saving) note('This browser is not storing progress. Export the expedition from Pause to keep it.');
  else if (r.recovered) note('The last save was damaged, so this is the one before it.');
  $('gx-saved').textContent = r.saving && r.resumed ? 'Resumed' : r.saving ? 'New expedition' : 'Not saving';
  if (!view) buildView();
  if (expedition && H.Panel && session.hasStory()) { panel = H.Panel.create({ document: doc, session: session, Story: H.Story, Machine: expedition.Machine, errors: app.errors }); panel.render(true); $('gx-mission').open = !r.resumed && root.innerWidth >= 700 && root.innerHeight >= 560; /* on a phone the panel starts folded to its title, clear of the view */ app.panel = panel; }
  travelButtons(); hud(true); wake();
}
var STEPS = {
  forward: function () { session.input.pulse('moveForward', STEP_S); }, back: function () { session.input.pulse('moveBack', STEP_S); },
  left: function () { session.input.turnStep(-1); }, right: function () { session.input.turnStep(1); },
  up: function () { session.input.pulse('rise', STEP_S); }, down: function () { session.input.pulse('fall', STEP_S); },
  hold: function () { session.input.press('hold'); }, lookup: function () { session.input.pulse('lookUp', .25); }, lookdown: function () { session.input.pulse('lookDown', .25); },
  pin: function () { session.input.press('pin'); }, recover: function () { session.input.press('recover'); },
  read: function () { hud(true); var r = session.landing(), look = station && session.scenes.scene() === 'surface' ? station.lookAt() : null, near = look && session.state() && session.core.angle(look.n, session.state().n) * session.world.radius < 12;
    say($('gx-where').textContent + '. ' + facts() + (r ? ' ' + r.text + (r.gear ? ' ' + r.gear.text : '') : '') + pinText() + (glance && glance.words() ? ' ' + glance.words() : '') + (near ? ' ' + look.text : '') + stationText() + dockText());
    /* The reply can be reached and read on a small screen: focusable, scrolled to its start and brought into the window (CX). */
    root.requestAnimationFrame(function () { var reply = $('gx-say'); reply.tabIndex = 0; reply.setAttribute('aria-label', 'Last update'); reply.scrollTop = 0; var b = reply.getBoundingClientRect(); if (b.bottom > root.innerHeight - 6 || b.top < 6) reply.scrollIntoView({ block: b.height > root.innerHeight - 24 ? 'start' : 'nearest', behavior: 'auto' }); }); }
};
Array.prototype.forEach.call(doc.querySelectorAll('[data-step]'), function (b) { b.addEventListener('click', function () { STEPS[b.dataset.step](); }); });
/* At the dock, Read view says what is out of the window in the dock's own words (works with no picture too). */
/* What stands on the bench, in words, for Read view (CC-07). */
function stationText() {
  try { var st = root.GenesisApp && root.GenesisApp.station && root.GenesisApp.station(); if (!st || !st.describeSamples) return ''; var a = st.describeSamples(session.mission()), w = st.waiting ? st.waiting() : ''; return (a ? ' ' + a : '') + (w ? ' ' + w : ''); } catch (e) { return ''; }
}
function dockText() {
  if (session.scenes.scene() !== 'dock' || !dockWords || !session.hasStory()) return '';
  try { dockWords.setMission(session.mission(), dockFocus); var t = dockWords.describe(); return t ? ' ' + (Array.isArray(t) ? t.join(' ') : String(t)) : ''; } catch (e) { return ''; }
}
/* One plain line for the home page's Resume link: the part of the story and the next step. Not a save; losing it loses nothing. */
function homeNote() {
  try { var o = session.hasStory() ? session.objective() : null, box = root.localStorage; if (!box) return;
    box.setItem('genesis-home-note-v1', JSON.stringify(o ? { title: String(o.title || ''), text: String(o.text || '') } : { title: 'Traversal preview', text: '' })); } catch (e) { /* private mode or full: the link still says Resume */ }
}
function click(id, fn) { $(id).addEventListener('click', fn); }
/* The field notebook: what the expedition has written down, read only. It opens over the pause dialog or on its own key. */
function notebook() { if (!H.Notebook || !session.hasStory()) { say('There is no notebook in this preview.'); return; } var r = H.Notebook.fill(doc, session.mission()); notebookPaused = !session.scenes.paused() && session.pause('notebook'); open('gx-notebook'); say(r.empty || 'Field notebook, ' + (r.count === 1 ? '1 reading.' : r.count + ' readings.')); }
click('gx-notebook-btn', notebook); var notebookPaused = false;
function notebookShut() { if (notebookPaused) { notebookPaused = false; session.resume(); paint(); } else if ($('gx-pause').open) $('gx-notebook-btn').focus(); /* back to the button that opened it */ }
click('gx-notebook-close', function () { close('gx-notebook'); });
/* Escape closes the notebook, the topmost thing, and nothing under it (CX bench-ramp-12). */
$('gx-notebook').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); close('gx-notebook'); } }); $('gx-notebook').addEventListener('close', notebookShut);
click('gx-face', function () { session.face(); });
click('gx-diag-btn', function () { diagnostics = !diagnostics; $('gx-diag-btn').setAttribute('aria-pressed', String(diagnostics)); hud(true); });
click('gx-pause-btn', function () { session.input.press('pause'); });
click('gx-resume', function () { session.resume(); paint(); });
click('gx-leave', function () { session.back(); });
click('gx-leave-anyway', function () { session.abandon(); root.location.href = HOME; });
click('gx-export', download); click('gx-refused-export', download);
click('gx-import', function () { $('gx-file').click(); }); $('gx-file').addEventListener('change', upload);
click('gx-theirs', function () { root.location.reload(); });
click('gx-mine', function () { var r = session.takeOver(); if (r.ok) { close('gx-conflict'); session.resume(); } else $('gx-conflict-text').textContent = r.reason; });
click('gx-aside', function () { var r = session.setAside(); if (r.ok) { close('gx-refused'); begin(); } else $('gx-refused-text').textContent = r.reason; });
/* Escape inside a dialog: Pause resumes; the other two need a choice. */
$('gx-pause').addEventListener('cancel', function (e) { e.preventDefault(); session.resume(); paint(); });
['gx-conflict', 'gx-refused'].forEach(function (id) { $(id).addEventListener('cancel', function (e) { e.preventDefault(); }); });
root.addEventListener('resize', function () { if (view && !lost) view.resize(); });
doc.addEventListener('visibilitychange', function () { if (doc.hidden) { if (session.pause('hidden')) session.save('hidden'); sleep(); } else wake(); });
root.addEventListener('pagehide', function () { session.save('pagehide'); });
root.addEventListener('error', function (e) { app.errors.push(String(e.message)); });
$('gx-loading').hidden = true;
$('gx-position').open = root.innerWidth > 640 && root.innerHeight > 500;
begin();
})(typeof globalThis !== 'undefined' ? globalThis : this);
