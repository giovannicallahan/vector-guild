/* Genesis look: scenery placement. Node only: no pixels are drawn here. Usage: node qa/genesis-look-scatter.test.js
   The comparison with the CX kit runs when the kit is beside the repository (or GENESIS_KIT points at it). */
const path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto'), assert = require('node:assert/strict');
const repo = path.join(__dirname, '..'), game = path.join(repo, 'game'); let n = 0, skipped = 0;
const ok = (name, f) => { f(); n++; console.log('ok   ' + name); };
const warn = console.warn; console.warn = () => {}; global.window = globalThis; global.self = globalThis;
const T = require(path.join(game, 'shell/vendor/three.min.js')); console.warn = warn;
const KEYS = ['Sedge', 'SedgeFar', 'Tree', 'TreeFar', 'Basalt', 'BasaltFar', 'Ridge', 'RidgeFar', 'Dry', 'DryFar', 'Ice', 'IceFar', 'Shore', 'ShoreFar'];
KEYS.forEach(k => require(path.join(game, 'genesis/art', k + '.js')));
const Art = require(path.join(game, 'genesis/host/art.js')), core = require(path.join(game, 'genesis/core'));
require(path.join(game, 'genesis/art/field.js'));
const F = globalThis.PelaraField, fieldRows = F.models.flatMap(m => m.instances.map(i => Object.assign({ key: m.key }, i)));
const data = require(path.join(game, 'genesis/look/scatter-data.js')), Scatter = require(path.join(game, 'genesis/look/scatter.js'));
const world = core.createWorld(), R = world.radius;
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const make = more => { const scene = new T.Scene(), errors = []; return { scene, errors, s: Scatter.create(Object.assign({ THREE: T, core, world, scene, art: Art, data, field: null, errors }, more)) }; };
/* along the ground at b's height, as the landing check measures */
const metres = (a, b) => (R + world.surface(b)) * core.angle(a, b);
/* metres east and north of n */
const step = (p, east, north) => { const f = core.tangent(p, [0, 1, 0]), r = core.cross(f, p), b = R + world.surface(p); return core.unit([0, 1, 2].map(i => p[i] * b + r[i] * east + f[i] * north)); };
const eyeAt = (p, height) => p.map(x => x * (R + world.surface(p) + height));

const KIT = process.env.GENESIS_KIT || path.join(repo, '../Genesis-52-Team');
const kit = { placements: 'deliveries/CX-04/r01/biomes/placements.json', sites: 'cx-work/flight-art/mount-review/first-playable-sites/sites.json', bypass: 'deliveries/CX-04/r01/watershed/bypass.json', stations: 'deliveries/CX-05/r01/station/sites.json' };
if (fs.existsSync(path.join(KIT, kit.placements))) {
  const J = k => JSON.parse(fs.readFileSync(path.join(KIT, kit[k]))), header = fs.readFileSync(path.join(game, 'genesis/look/scatter-data.js'), 'utf8').split('*/')[0];
  ok('the data header names every source by its present sha256', () => Object.keys(kit).forEach(k => assert.ok(header.includes(sha(path.join(KIT, kit[k]))), k)));
  ok('the art files are the accepted export, byte for byte', () => {
    const manifest = fs.readFileSync(path.join(KIT, 'cx-work/flight-art/first-playable/MANIFEST.sha256'), 'utf8');
    KEYS.forEach(k => assert.ok(manifest.includes(sha(path.join(game, 'genesis/art', k + '.js')) + '  art/' + k + '.js'), k));
  });
  ok('116 placements and the 5 first-playable rows match the kit', () => {
    const P = J('placements').instances; assert.equal(data.instances.length, P.length);
    P.forEach((p, i) => {
      const q = data.instances[i]; assert.equal(q.id, p.id); assert.equal(q.keepout, p.keepout_m); assert.deepEqual(q.n, p.n);
      const m = [...p.right.map(v => v * p.scale), 0, ...p.up.map(v => v * p.scale), 0, ...p.back.map(v => v * p.scale), 0, ...p.position, 1];
      m.forEach((v, j) => assert.ok(Math.abs(v - q.matrix[j]) < 1e-9, p.id));
    });
    J('sites').instances.forEach(p => { const q = data.instances.find(x => x.id === p.id); assert.equal(q.near, p.near); assert.equal(q.far, p.far); assert.deepEqual(q.omitWhenOccupied, p.omitWhenOccupied); p.matrix.forEach((v, j) => assert.ok(Math.abs(v - q.matrix[j]) < 1e-6, p.id)); });
  });
} else { skipped++; console.log('skip kit comparison: ' + KIT + ' not found'); }

const main = make(), s = main.s, first = s.info();
ok('all art loads and every placement is accounted for', () => {
  assert.deepEqual(main.errors, []); assert.equal(first.total, 116); assert.equal(first.accepted + first.rejected.length, 116);
  console.log('     accepted ' + first.accepted + ', rejected ' + first.rejected.length + ' ' + first.rejected.map(r => r.id + ' (' + r.reason + ')').join(', '));
});
ok('every accepted thing stands on dry terrain, floating at most 5 cm and sunk at most 20 cm', () => {
  const out = new Set(first.rejected.map(r => r.id)); let lo = 0, hi = 0;
  data.instances.filter(i => !out.has(i.id)).forEach(i => {
    const p = i.matrix.slice(12, 15), r = Math.hypot(...p), h = world.height(p.map(v => v / r)), gap = r - R - h;
    assert.ok(h > 0 && gap <= .05 && gap >= -.2, i.id + ' ' + gap); lo = Math.min(lo, gap); hi = Math.max(hi, gap);
  });
  console.log('     root gap ' + lo.toExponential(1) + ' to ' + hi.toExponential(1) + ' m');
});
ok('a floating, sunk, wet, fixture-bound or route-bound placement is rejected and listed, not moved', () => {
  const base = data.instances.find(i => i.id === 'vicinity-K-2');
  const move = (id, p, lift) => { const r = R + world.height(p) + lift, m = base.matrix.slice(); [0, 1, 2].forEach(k => { m[12 + k] = p[k] * r; }); return Object.assign({}, base, { id, n: p, matrix: m }); };
  const rows = [move('float', base.n, .06), move('sunk', base.n, -.21), move('wet', core.unit([.07194094730482707, .18738131458572463, .9796492959447324]), 0), move('fixture', data.fixtures[0].n, 0), move('route', data.route.points[10], 0), move('fine', base.n, .04)];
  const t = make({ data: Object.assign({}, data, { instances: rows }) }), info = t.s.info();
  assert.equal(info.accepted, 1);
  assert.deepEqual(info.rejected.map(r => [r.id, r.reason.replace(/ fixture .*/, ' fixture')]), [['float', 'floats'], ['sunk', 'sinks'], ['wet', 'under water'], ['fixture', 'inside landing fixture'], ['route', 'on the walking route']]);
  t.s.dispose();
});
ok('obstacles: solid things only, radius = keepout, a sound list for the landing check', () => {
  const list = s.obstacles(), solid = data.instances.filter(i => i.solid && !first.rejected.some(r => r.id === i.id));
  assert.equal(list.length, solid.length);
  list.forEach(o => { const i = data.instances.find(q => q.id === o.id); assert.ok(i.solid); assert.equal(o.radius, i.keepout); });
  data.instances.forEach(i => assert.equal(i.solid, !/^(Sedge|Dry)$/.test(i.near), i.id));
  const rock = list[0], r = core.landingCheck(world, rock.n, core.tangent(rock.n, [0, 1, 0]), null, list);
  assert.ok(!r.ok && !r.details.obstacle?.invalid);
  s.setOccupied([]);
});
ok('omitWhenOccupied is honoured, at once and after an update', () => {
  s.setOccupied(['B']); assert.deepEqual(s.info().omitted.sort(), ['vicinity-K-162', 'vicinity-K-87']);
  const p = data.instances.find(i => i.id === 'vicinity-K-162').n; s.update({ eye: eyeAt(step(p, 0, -3), 1.62), altitude: 0 });
  assert.ok(!s.info().shown.some(x => x.id === 'vicinity-K-162'));
  s.setOccupied([]); s.update({ eye: eyeAt(step(p, 0, -3), 1.62), altitude: 0 }); assert.ok(s.info().shown.some(x => x.id === 'vicinity-K-162'));
  const rock = data.instances.find(i => i.id === 'vicinity-K-2');
  s.setOccupied([{ id: 'free', n: rock.n, radius: 5.7 }]); assert.ok(s.info().omitted.includes(rock.id) && !s.obstacles().some(o => o.id === rock.id)); s.setOccupied([]);
});
ok('blocks(): a straight walk into a rock stops at its circle, at 30 and 60 Hz; a glancing walk slides round', () => {
  const rock = data.instances.find(i => i.id === 'vicinity-K-2');
  for (const hz of [30, 60]) {
    let p = step(rock.n, 0, -4);
    for (let i = 0; i < hz * 3; i++) { const to = step(p, 0, 4.7 / hz), h = s.blocks(p, to); p = h ? h.n : to; }
    /* dead centre or a hair off it: never inside the circle */
    assert.ok(metres(p, rock.n) >= rock.keepout - .02, hz + ' Hz ' + metres(p, rock.n));
  }
  let q = step(rock.n, .6, -4), slid = false;
  for (let i = 0; i < 180; i++) { const to = step(q, 0, 4.7 / 60), h = s.blocks(q, to); slid = slid || !!h; q = h ? h.n : to; assert.ok(metres(q, rock.n) >= rock.keepout - .02); }
  assert.ok(slid && metres(q, step(rock.n, 0, -4)) > 6, 'went past');
  const inside = step(rock.n, 0, -.5); assert.equal(s.blocks(inside, step(inside, 0, -.1)), null, 'walking out is free'); assert.ok(s.blocks(inside, step(inside, 0, .1)), 'further in is not');
});
ok('blocks(): sedge and dry ground never stop a walker', () => {
  const solids = s.obstacles(), soft = data.instances.filter(i => !i.solid && !solids.some(o => metres(o.n, i.n) < o.radius + 2));
  assert.ok(soft.length > 20);
  soft.forEach(i => { let p = step(i.n, 0, -1.5); for (let k = 0; k < 40; k++) { const to = step(p, 0, .075); assert.equal(s.blocks(p, to), null, i.id); p = to; } });
});
ok('near and far swap with hysteresis and small things leave the draw list', () => {
  const only = data.instances.filter(i => i.id === 'vicinity-K-2'), t = make({ data: Object.assign({}, data, { instances: only }) });
  const rock = only[0], seen = d => { const e = step(rock.n, 0, -d); t.s.update({ eye: eyeAt(e, 1.62), altitude: 0 }); const x = t.s.info().shown[0]; return x ? x.lod : 'none'; };
  const trace = []; for (let d = 1; d < 60; d += .25) trace.push([d, seen(d)]);
  const out = trace.find(x => x[1] === 'far')[0]; assert.ok(out > 5, 'near close by');
  for (let d = 59.75; d >= 1; d -= .25) trace.push([d, seen(d)]);
  const back = trace.slice(trace.length / 2).find(x => x[1] === 'near')[0];
  assert.ok(out - back > 1, 'band ' + back + '..' + out);
  seen(out + 1); assert.equal(seen(out - (out - back) / 2), 'far'); seen(1); assert.equal(seen(out - (out - back) / 2), 'near');
  t.s.update({ eye: rock.n.map(v => v * (R + 900)), altitude: 900 }); assert.equal(t.s.info().shown.length, 0, 'under 3 px from high up');
  t.s.update({ eye: rock.n.map(v => -v * (R + 60)), altitude: 60 }); assert.equal(t.s.info().shown.length, 0, 'far side');
  t.s.dispose();
});
ok('instance counts per key follow what is shown, with one draw per key and matrices from the data', () => {
  const tree = data.instances.find(i => i.near === 'Tree'); s.update({ eye: eyeAt(step(tree.n, 0, -12), 1.62), altitude: 0 });
  const info = s.info(), want = {};
  info.shown.forEach(x => { const i = data.instances.find(q => q.id === x.id), key = x.lod === 'near' ? i.near : i.far; want[key] = (want[key] || 0) + 1; });
  assert.deepEqual(info.drawn, want); assert.equal(info.calls, Object.keys(want).length); assert.ok(info.drawn.Tree >= 1);
  const mesh = main.scene.children.find(m => m.name === 'scatter_Tree'), m = new T.Matrix4(); mesh.getMatrixAt(0, m);
  assert.ok(data.instances.some(i => i.near === 'Tree' && Math.abs(i.matrix[12] - m.elements[12]) < 1e-3 && Math.abs(i.matrix[13] - m.elements[13]) < 1e-3));
  assert.ok(mesh.boundingSphere && mesh.boundingSphere.radius > 0);
});
ok('with a camera, what is behind the viewer is not uploaded', () => {
  const tree = data.instances.find(i => i.near === 'Tree'), from = step(tree.n, 0, -12), cam = new T.PerspectiveCamera(66, 1.6, .1, 6000);
  const look = target => { cam.position.fromArray(eyeAt(from, 1.62)); cam.up.fromArray(from); cam.lookAt(new T.Vector3().fromArray(target)); cam.updateProjectionMatrix(); s.update({ eye: cam.position.toArray(), altitude: 0, camera: cam, viewportHeight: 800 }); return s.info().shown.some(x => x.id === tree.id); };
  assert.equal(look(eyeAt(tree.n, 2)), true); assert.equal(look(eyeAt(step(from, 0, -12), 1)), false);
});
ok('geology is off unless asked for, then drawn once with its own circles', () => {
  const t = make({ geology: true }); assert.equal(t.s.obstacles().length, s.obstacles().length + 4);
  const g = data.fixed[0].obstacles[0]; t.s.update({ eye: eyeAt(step(g.n, 0, -20), 3), altitude: 2 }); assert.equal(t.s.info().drawn.Basalt, 1); t.s.dispose();
});
ok('missing art skips that key and says why; nothing throws', () => {
  const art = { has: k => k !== 'Tree' && k !== 'TreeFar' && Art.has(k), build: Art.build }, t = make({ art });
  assert.ok(t.errors.some(e => /Tree not loaded/.test(e))); assert.equal(t.s.info().accepted, first.accepted - data.instances.filter(i => i.near === 'Tree').length);
  t.s.update({ eye: eyeAt(data.instances[0].n, 1.62), altitude: 0 }); t.s.dispose();
});
ok('dispose removes every mesh, once or twice', () => { s.dispose(); s.dispose(); assert.equal(main.scene.children.length, 0); assert.equal(s.obstacles().length, 0); });
/* ---- the realism field, the main source ---- */
const both = make({ field: F }), b = both.s;
ok('field.js is the pack byte for byte', () => {
  assert.equal(sha(path.join(game, 'genesis/art/field.js')), '941230348ea8bdfefcd42a5ec59dac242f69a7b9bbbd232dc6157682f1981baf');
});
ok('all 427 field objects load and stand on the terrain within the limits, beside the 116', () => {
  const info = b.info(), gaps = fieldRows.map(i => { const r = Math.hypot(...i.p); return r - R - world.height(i.p.map(v => v / r)); });
  assert.deepEqual(both.errors, []); assert.equal(fieldRows.length, 427); assert.equal(F.models.length, 12);
  assert.deepEqual(info.rejected, []); assert.equal(info.accepted, 543); assert.equal(info.gap.field.count, 427);
  assert.ok(Math.min(...gaps) >= -.2 && Math.max(...gaps) <= .05);
  console.log('     field root gap ' + Math.min(...gaps).toExponential(2) + ' to ' + Math.max(...gaps).toExponential(2) + ' m, mean |gap| ' + (gaps.reduce((a, g) => a + Math.abs(g), 0) / 427).toExponential(2));
});
ok('exactly the 15 outcrops are solid, at their declared radii, and stop a walker', () => {
  const extra = b.obstacles().filter(o => fieldRows.some(i => i.id === o.id));
  assert.deepEqual(extra.map(o => [o.id, o.radius]), F.obstacles.map(o => [o.id, o.radius])); assert.equal(extra.length, 15);
  const c = F.obstacles[0]; let p = step(c.n, 0, -5);
  for (let i = 0; i < 200; i++) { const to = step(p, 0, .08), h = b.blocks(p, to); p = h ? h.n : to; assert.ok(metres(p, c.n) >= c.radius - .02); }
});
ok('field objects are drawn with one batch per type and culled with distance', () => {
  const p = F.models[0].instances[0].n; b.update({ eye: eyeAt(step(p, 0, -4), 1.62), altitude: 0 });
  const info = b.info(); assert.ok(info.drawn.PF_mire > 0); assert.equal(info.calls, Object.keys(info.drawn).length);
  b.update({ eye: p.map(v => v * (R + 320)), altitude: 320 }); assert.ok(!b.info().drawn.PF_gravel_b && !b.info().drawn.PF_tuft);
});
ok('setKeepouts hides what a parked ship or a station covers, anywhere, and leaves solidity alone', () => {
  const p = F.models[0].instances[0].n, h = core.tangent(p, [0, 1, 0]), before = b.obstacles(), frame = { eye: eyeAt(step(p, 0, -4), 1.62), altitude: 0 };
  b.update(frame); assert.ok(b.info().shown.some(x => x.id === F.models[0].instances[0].id));
  b.setKeepouts([{ n: p, h, ship: true }]); b.update(frame);
  const hidden = b.info().covered; assert.ok(hidden.includes(F.models[0].instances[0].id));
  assert.ok(!b.info().shown.some(x => hidden.includes(x.id))); assert.deepEqual(b.obstacles(), before);
  b.setKeepouts([{ n: p, radius: 5.7 }]); assert.ok(b.info().covered.length > 0);
  fieldRows.filter(i => metres(i.n, p) < 5.7).forEach(i => assert.ok(b.info().covered.includes(i.id), i.id));
  b.setKeepouts([]); assert.deepEqual(b.info().covered, []);
});
ok('wherever the landing check accepts the ship, the footprint never hides a solid outcrop', () => {
  const list = b.obstacles(); let landed = 0;
  F.obstacles.forEach(c => {
    const near = core.nearestSafe(world, c.n, 90, core.tangent(c.n, [0, 1, 0]), list); if (!near) return;
    assert.ok(core.landingCheck(world, near.n, near.h, null, list).ok);
    landed++; b.setKeepouts([{ n: near.n, h: near.h, ship: true }]); const hid = new Set(b.info().covered);
    list.forEach(o => assert.ok(!hid.has(o.id), o.id));
  });
  assert.ok(landed > 0, 'some landing near an outcrop'); b.setKeepouts([]);
  console.log('     ' + landed + ' accepted landings beside outcrops checked');
});
b.dispose();
console.log(n + ' passed' + (skipped ? ', ' + skipped + ' skipped' : ''));
