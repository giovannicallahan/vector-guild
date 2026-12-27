/* The look back at the crew seat, measured on the real page scripts with no GPU: the launcher, session, cabin and mission run
   in a VM with an inert page, and vertices are projected on the CPU. Method from Genesis-52-Team/deliveries/CX-07/r01.
   Usage: node qa/genesis-crew-glance.test.js */
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const G = path.resolve(__dirname, '../game/genesis'), read = f => fs.readFileSync(path.join(G, f), 'utf8'), html = read('index.html');
const WANT = /^(\.\.\/shell\/vendor\/three\.min|core\/\w+|expedition\/\w+|host\/(input|scenes|checkpoint|session|landmarks|art|sites|glance|view|launch)|look\/(station|cabin)|art\/(Cabin|Apron|BridgeDetails|ValeSeatFar|Gear|Packed|Nursery|NurseryFarFit|Bench|Specimen|Observatory|Greenhouse))\.js$/;
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => WANT.test(f)).map(f => [f, new vm.Script(read(f), { filename: f })]);
const SIZES = [[320, 568], [390, 844], [740, 320], [1152, 768]], noop = () => {};
let count = 0; const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };

function element() {
  const on = {}, classes = new Set();
  return { classes, hidden: false, textContent: '', style: {}, dataset: {}, children: [], clientWidth: 1152, clientHeight: 768,
    classList: { toggle: (c, v) => { if (v === undefined ? !classes.has(c) : v) classes.add(c); else classes.delete(c); }, add: c => classes.add(c), remove: c => classes.delete(c) },
    addEventListener: (n, f) => (on[n] = on[n] || []).push(f), removeEventListener: noop, click() { (on.click || []).forEach(f => f({})); },
    setAttribute: noop, removeAttribute: noop, toggleAttribute: noop, contains: () => false, appendChild: noop, focus: noop, querySelector: () => null,
    getBoundingClientRect: () => ({ width: 1152, height: 768 }), getContext: () => ({ measureText: () => ({ width: 100 }), fillText: noop, fillRect: noop }) };
}
function start({ flat = false, still = false, storage } = {}) {
  const ids = {}, seen = {}, doc = Object.assign(element(), { body: element(), hidden: false, getElementById: id => ids[id] = ids[id] || element(), querySelectorAll: () => [], createElement: element });
  let next = null, time = 0;
  /* The same order as WebGLRenderer.render: matrices, the scene's own hook, then what is in view. */
  class Cpu { constructor() { this.info = { memory: {}, render: {} }; } setPixelRatio() {} setSize() {} dispose() {}
    render(scene, camera) { scene.updateMatrixWorld(); camera.updateMatrixWorld(); scene.onBeforeRender(this, scene, camera, null); seen.scene = scene; seen.camera = camera; } }
  const ctx = vm.createContext(Object.assign(element(), { document: doc, location: { search: flat ? '?view=flat' : '' }, atob, btoa, performance, innerWidth: 1152, innerHeight: 768,
    matchMedia: () => ({ matches: still, addEventListener: noop, addListener: noop }), requestAnimationFrame: f => { next = f; return 1; }, cancelAnimationFrame: noop }));
  ctx.window = ctx.self = ctx;
  for (const [name, script] of scripts) {
    if (name === 'host/launch.js') { ctx.localStorage = storage || ctx.GenesisHost.Checkpoint.memory(); ctx.THREE = Object.assign({}, ctx.THREE, { WebGLRenderer: Cpu }); }
    script.runInContext(ctx);
  }
  const app = ctx.GenesisApp, s = app.session, p = { ctx, app, s, ids, seen, button: ids['gx-glance-btn'], crew: ids['gx-crew'], body: doc.body };
  p.step = (ms = 16) => { next(time += ms); assert.deepEqual([...app.errors, ...app.sceneryErrors], []); };
  p.run = seconds => { for (let i = 0; i < seconds * 50; i++) p.step(20); };
  p.act = (op, f) => { const r = s.missionAct(vm.runInContext('(' + JSON.stringify({ op, ...f }) + ')', ctx)); assert.ok(r.ok, op + ': ' + r.reason); p.step(); };
  p.rescue = () => { p.act('breaker.on'); p.act('power.apply', { on: ['radio', 'droneBay'] }); p.act('beat.complete'); p.act('rescue.fire', { u: [2, 0] }); p.act('rescue.fire', { u: [2.5, 1] }); };
  p.size = (w, h) => { Object.assign(ids['gx-canvas'], { clientWidth: w, clientHeight: h }); if (app.view()) app.view().resize(); p.step(); };
  p.camera = () => JSON.stringify([seen.camera.position.toArray(), seen.camera.quaternion.toArray(), seen.camera.projectionMatrix.elements, seen.camera.matrixWorld.elements, seen.camera.matrixWorldInverse.elements]);
  p.saved = () => { const o = JSON.parse(JSON.stringify([s.record(), s.state(), s.ship(), s.mission()])); return JSON.stringify(o); };
  p.close = () => { if (app.view()) app.view().dispose(); s.destroy(); };
  p.step(); p.step(); return p;
}
function measure(p, name) {
  const T = p.ctx.THREE, cam = p.seen.camera, obj = p.seen.scene.getObjectByName(name), f = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), v = new T.Vector3();
  let n = 0, inside = 0, near = Infinity, active = true; for (let a = obj; a; a = a.parent) active = active && a.visible;
  obj.traverse(m => { if (!m.isMesh) return; const a = m.geometry.getAttribute('position');
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); n++; if (f.containsPoint(v)) inside++; near = Math.min(near, -v.applyMatrix4(cam.matrixWorldInverse).z); } });
  assert.ok(n > 0, name); return { active, share: inside / n, near };
}
/* The share of a part's sampled points with nothing of the room in front of them. */
function clear(p, name) {
  const T = p.ctx.THREE, cam = p.seen.camera, obj = p.seen.scene.getObjectByName(name), room = [], pts = [], own = new Set();
  p.seen.scene.getObjectByName('GenesisCabin').traverse(m => { if (!m.isMesh) return; for (let a = m; a; a = a.parent) if (!a.visible) return; room.push(m); });
  obj.traverse(m => { own.add(m); if (!m.isMesh) return; const a = m.geometry.getAttribute('position'); for (let i = 0; i < a.count; i += 23) pts.push(new T.Vector3().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); });
  return pts.filter(v => { const d = v.clone().sub(cam.position), far = d.length(), hit = new T.Raycaster(cam.position, d.normalize()).intersectObjects(room, false)[0]; return !hit || hit.distance > far - .01 || own.has(hit.object); }).length / pts.length;
}
const VALE = 'Vale-Seat-LOD', REC = 'recorder_docked';

test('before the rescue there is no control, no words, and a press does nothing', () => {
  const p = start(); assert.equal(p.button.hidden, true); assert.equal(p.crew.hidden, true); const before = p.camera();
  p.button.click(); p.run(1); assert.equal(p.app.glance().active(), false); assert.equal(p.camera(), before); assert.equal(p.app.glance().words(), ''); p.close();
});
test('looking back puts Vale, then the recorder, inside the view at every size; ahead is bit-identical; nothing is saved or changed', () => {
  const p = start(); p.rescue(); p.run(1);
  for (const clipped of [false, true]) {
    if (clipped) { p.act('recorder.clip'); assert.equal(p.button.hidden, false); }
    for (const [w, h] of SIZES) {
      p.size(w, h); assert.equal(p.button.hidden, false); assert.equal(p.button.textContent, 'Look back at the crew seat');
      assert.equal(measure(p, VALE).share, 0, 'the forward view does not hold her');
      const camera = p.camera(), saved = p.saved();
      p.button.click(); p.step(); const part = p.app.glance().amount(); assert.ok(part > 0 && part < 1, 'an eased turn'); p.run(1);
      assert.equal(p.app.glance().amount(), 1); assert.equal(p.button.textContent, 'Look ahead'); assert.equal(p.saved(), saved);
      const v = measure(p, VALE), r = measure(p, REC), near = p.seen.camera.near;
      assert.ok(v.active && v.share > .9 && v.near > near, w + 'x' + h + ' Vale ' + JSON.stringify(v)); assert.equal(r.active, clipped);
      if (clipped) assert.ok(r.share > .9 && r.near > near, w + 'x' + h + ' recorder ' + JSON.stringify(r));
      if (clipped) console.log('     ' + w + 'x' + h + ': Vale ' + (v.share * 100).toFixed(1) + '%, nearest ' + v.near.toFixed(2) + ' m; recorder ' + (r.share * 100).toFixed(1) + '%, nearest ' + r.near.toFixed(2) + ' m; near plane ' + near);
      p.button.click(); p.run(1); assert.equal(p.app.glance().active(), false); assert.equal(p.camera(), camera); assert.equal(p.saved(), saved);
    }
  }
  p.button.click(); p.run(1); const a = clear(p, VALE), b = clear(p, REC); console.log('     not covered by the room: Vale ' + (a * 100).toFixed(1) + '%, recorder ' + (b * 100).toFixed(1) + '%'); assert.ok(a > .9 && b > .9); p.close();
});
test('reduced motion is a cut both ways', () => {
  const p = start({ still: true }); p.rescue(); p.run(1); const camera = p.camera();
  p.button.click(); p.step(); assert.equal(p.app.glance().amount(), 1); assert.ok(measure(p, VALE).share > .9); p.button.click(); p.step(); assert.equal(p.app.glance().amount(), 0); assert.equal(p.camera(), camera); p.close();
});
test('a look up or down while looking back does not move the forward view', () => {
  const p = start(); p.rescue(); p.run(1); const camera = p.camera(); p.button.click(); p.run(1); p.s.input.pulse('lookUp', .25); p.run(1); p.button.click(); p.run(1); assert.equal(p.camera(), camera); p.close();
});
test('pausing and leaving the bridge go back to the forward view, and coming back does not look back again', () => {
  const p = start(); p.rescue(); p.run(1); const camera = p.camera();
  p.button.click(); p.run(1); assert.ok(p.body.classes.has('gx-glancing')); p.s.pause('player'); assert.equal(p.app.glance().amount(), 0); p.step(); assert.equal(p.camera(), camera); assert.ok(!p.body.classes.has('gx-glancing'));
  p.s.resume(); p.run(1); assert.equal(p.app.glance().active(), false); assert.equal(p.camera(), camera);
  p.button.click(); p.run(1); assert.ok(p.s.go('orbit').ok); assert.equal(p.app.glance().amount(), 0); p.step(); assert.equal(p.button.hidden, true); assert.equal(measure(p, VALE).share, 0);
  assert.ok(p.s.go('bridge').ok); p.run(1); assert.equal(p.app.glance().active(), false); assert.equal(p.button.hidden, false); p.close();
});
test('a reload during the look back opens on the forward view, with the control there', () => {
  let p = start(); const storage = p.ctx.localStorage; p.rescue(); p.act('recorder.clip'); p.button.click(); p.run(1); p.s.save('pagehide'); p.close();
  p = start({ storage }); assert.equal(p.app.glance().active(), false); assert.equal(p.button.hidden, false); assert.equal(measure(p, VALE).share, 0); p.close();
});
test('with no picture the bridge says who is aboard, and only what has happened', () => {
  const p = start({ flat: true }); assert.equal(p.crew.hidden, true); p.rescue(); p.step(); assert.equal(p.button.hidden, true);
  assert.equal(p.crew.textContent, 'Vale is strapped into the seat behind you.'); assert.equal(p.crew.hidden, false);
  p.act('recorder.clip'); assert.equal(p.crew.textContent, 'Vale is strapped into the seat behind you. The recorder is clipped to the mount beside her.');
  assert.ok(p.s.go('orbit').ok); p.step(); assert.equal(p.crew.hidden, true); assert.match(p.app.glance().words(), /^Vale is strapped/); p.close();
});
test('markup: a real button in the bridge-only group, style loaded after starlight, 48 px high, Chrome 80 syntax', () => {
  assert.match(html, /<div id="gx-glance" data-only="bridge" hidden><button type="button" id="gx-glance-btn"/); assert.ok(html.indexOf('host/glance.css') > html.indexOf('host/starlight.css'));
  assert.ok(html.indexOf('host/glance.js') > 0 && html.indexOf('host/glance.js') < html.indexOf('host/launch.js')); assert.match(read('host/glance.css'), /min-height: 48px/);
  for (const f of ['host/glance.js', 'host/launch.js', 'look/cabin.js']) assert.doesNotMatch(read(f).replace(/\/\*[\s\S]*?\*\//g, ''), /\?\.[a-zA-Z_([]|\?\?/, f);
});
console.log('PASS: ' + count + ' genesis crew glance tests.');
