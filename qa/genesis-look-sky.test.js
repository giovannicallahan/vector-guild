/* Sky, light and ship shadow: the maths, without pixels. node --test qa/genesis-look-sky.test.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const G = path.join(__dirname, '../game/genesis'), core = require(G + '/core'), sky = require(G + '/look/sky.js'), shadow = require(G + '/look/shadow.js'), M = sky.model;
const world = core.createWorld(), R = world.radius, C = M.colours(), DEG = Math.PI / 180;
const elevation = n => Math.asin(core.dot(core.unit(n), M.SUN)) / DEG, luma = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
const B = core.unit([0.08428360707715117, 0.2546019482055276, 0.9633660371572241]), F = core.unit([-0.401933851733823, 0.3090169943749474, -0.8619499266302462]);
const eyeAt = (n, a) => core.mul(n, R + a), lightAt = (n, a, t) => M.lightAt(M.airAt(R, a), n, eyeAt(n, a), t === undefined ? null : core.moonAt(t).position, C);

test('the sun is the direction view.js has always used, and stands where geometry says', () => {
  const l = Math.hypot(4, 6, 5); [-4, 6, 5].forEach((v, i) => assert.ok(Math.abs(M.SUN[i] - v / l) < 1e-12));
  assert.ok(Math.abs(elevation(M.SUN) - 90) < 1e-4); assert.ok(Math.abs(elevation(core.mul(M.SUN, -1)) + 90) < 1e-4);
  assert.ok(Math.abs(elevation([0, 1, 0]) - 43.14) < .05, 'north pole');
  assert.ok(Math.abs(elevation(B) - 43.2) < .1, 'site B ' + elevation(B)); assert.ok(Math.abs(elevation(F) + 5.6) < .2, 'far shore ' + elevation(F));
});
test('at site B the key and the overhead fill are what view.js uses today', () => {
  const L = lightAt(B, 1.62), key = M.linear(0xffecd0).map(c => c * 2.2), fill = M.linear(0xd4e6f2).map(c => c * 1.5);
  key.forEach((v, i) => assert.ok(Math.abs(L.key[i] / v - 1) < .01)); fill.forEach((v, i) => assert.ok(Math.abs(L.fill[i] / v - 1) < .01)); assert.equal(L.kind, 'sun');
});
test('CX constants: the mirrored numbers are still the ones in PelaraSky', () => {
  const box = {}; new Function('window', require('node:fs').readFileSync(G + '/art/PelaraSky.js', 'utf8'))(box); const f = box.PelaraSky.fragmentShader.replace(/\s+/g, '');
  for (const s of ['vec3(0.00121411,0.00334654,0.00699541)', 'pole=mix(vec3(0.003,0.012,0.032),vec3(0.006,0.086,0.159),day)', 'horizon=mix(vec3(0.030,0.067,0.105),vec3(0.347,0.631,0.716),day)', 'day=smoothstep(-0.23,0.40,vAir.y)', 'source=smoothstep(-0.035,0.04,vAir.y+vAir.x)', 'dusk=1.0-smoothstep(0.0,0.42,abs(vAir.y))', 'haze=rim*rim*(0.33+0.67*rim*rim)', 'amber=mix(vec3(1.0,0.83,0.57),vec3(1.0,0.40,0.14),dusk)', 'source*(0.54*halo+0.29*dusk*lobe*rim)', 'halo=lobe/(1.0+38.0*(1.0-mu))', 'smoothstep(0.025,0.19,elevation)', 'vAir.z*mix(vAir.z,1.0,haze)', 'uAltitude<300.0'])
    assert.ok(f.includes(s), 'PelaraSky changed: ' + s);
  assert.ok(box.PelaraSky.vertexShader.replace(/\s+/g, '').includes('vAir.z=1.0-smoothstep(40.0,300.0,uAltitude)'));
});
test('fog is the horizon: day colour is CX #9FD0DC, space above 300 m, and no step on the way', () => {
  const h = core.tangent(B, core.mul(M.SUN, -1)), fog = a => { const air = M.airAt(R, a); return M.cxColor(air, B, M.horizonDir(air, B, h)); };
  M.linear(0x9fd0dc).forEach((v, i) => assert.ok(Math.abs(fog(1.62)[i] - v) < .005)); fog(300).forEach((v, i) => assert.ok(Math.abs(v - M.CX.space[i]) < 1e-9));
  for (const own of [false, true]) { let was = null; for (let a = 0; a <= 900; a++) { const air = M.airAt(R, a), dir = M.horizonDir(air, B, h), c = own ? M.ownColor(R, air, B, dir, C, 1) : M.cxColor(air, B, dir), step = was ? Math.max(...c.map((v, i) => Math.abs(v - was.c[i]))) : 0; assert.ok(step < .012, `fog jumps ${step} at ${a} m`); if (was) assert.ok(air.fog < was.d && was.d - air.fog < 1e-4, 'density falls smoothly'); was = { c, d: air.fog }; } }
});
test('day to space: the zenith only darkens with height, in both skies', () => {
  for (const color of [air => M.cxColor(air, B, B), air => M.ownColor(R, air, B, B, C, 1)]) { let was = Infinity; for (let a = 0; a <= 900; a += 2) { const l = luma(color(M.airAt(R, a))); assert.ok(l <= was + 1e-9, 'brighter at ' + a); was = l; } assert.ok(was < .004); }
});
test('fallback limb: from orbit the air thins outward and is gone well inside one radius', () => {
  const air = M.airAt(R, 360), at = p => { const mu = -Math.sqrt(1 - ((R + p) / air.r) ** 2); return 1 - Math.exp(-air.thick * M.airMass(R, air.r, mu, air.H)); };
  assert.ok(at(0) > .99); let was = 2; for (let p = 0; p < 300; p += 3) { assert.ok(at(p) <= was); was = at(p); } assert.ok(at(35) > .2 && at(35) < .8, 'half gone near 35 m: ' + at(35)); assert.ok(at(90) < .02);
});
test('phase follows the geometry of moon, sun and eye', () => {
  const eye = [0, 0, 0]; assert.ok(Math.abs(M.phase(core.mul(M.SUN, 2260), eye)) < 1e-9, 'new in front of the sun'); assert.ok(Math.abs(M.phase(core.mul(M.SUN, -2260), eye) - 1) < 1e-9, 'full opposite');
  assert.ok(Math.abs(M.phase(core.mul(core.tangent(M.SUN, [0, 1, 0]), 2260), eye) - .5) < 1e-9, 'half at a right angle');
  for (let t = 0; t < 480; t += 7) { const m = core.moonAt(t).position, k = M.phase(m, eye); assert.ok(Math.abs(k - (1 - Math.cos(core.angle(m, M.SUN))) / 2) < 1e-9);
    /* count lit points of the half of the moon that faces the eye, by projected area */
    if (t % 70 === 0) { const to = core.unit(core.mul(m, -1)), u = core.tangent(to, [0, 1, 0]), v = core.cross(to, u); let lit = 0, all = 0; for (let x = -1; x <= 1; x += .02) for (let y = -1; y <= 1; y += .02) { const q = 1 - x * x - y * y; if (q < 0) continue; all++; const n = core.add(core.mul(to, Math.sqrt(q)), core.add(core.mul(u, x), core.mul(v, y))); if (core.dot(n, M.SUN) > 0) lit++; } assert.ok(Math.abs(lit / all - k) < .02, `t ${t}: ${lit / all} against ${k}`); } }
});
test('one light: sun and moon never swap while either is bright; full moon beats new', () => {
  const h = core.tangent(M.SUN, [0, 1, 0]); let was = null; const full = core.mul(M.SUN, -2260);
  for (let d = 0; d <= 180; d += .25) { const n = core.arc(M.SUN, h, d * DEG), L = M.lightAt(M.airAt(R, 2), n, eyeAt(n, 2), full, C); if (was) { if (L.kind !== was.kind) assert.ok(luma(L.key) < .005 && luma(was.key) < .005); assert.ok(Math.abs(luma(L.key) - luma(was.key)) < .12, 'step at ' + d); assert.ok(Math.abs(luma(L.fill) - luma(was.fill)) < .03); } was = L; assert.ok(luma(L.fill) > .1, 'never black'); }
  const N = core.mul(M.SUN, -1), at = (n, m) => luma(M.lightAt(M.airAt(R, 2), n, eyeAt(n, 2), m, C).key), low = core.arc(N, h, 60 * DEG), quarter = core.mul(core.arc(N, h, 80 * DEG), 2260);
  assert.ok(at(low, full) > 1.5 * at(low, quarter) && at(low, quarter) > 0, 'a full moon gives more light than a half moon at much the same height');
  assert.equal(luma(M.lightAt(M.airAt(R, 2), N, eyeAt(N, 2), core.mul(M.SUN, 2260), C).key), 0, 'no moonlight from a new moon under the ground');
});
test('ship shadow lies on the ground: 0 to 3 cm above at every vertex, on level and on steep landings', () => {
  const spots = [core.nearestSafe(world, B, 120)]; let tilt = 0, steep = null;
  for (let a = 0; a < 360; a += 12) for (let d = 6; d < 90; d += 6) { const n = core.arc(B, core.turnHeading(B, core.tangent(B, [0, 1, 0]), a * DEG), d / R), h = core.tangent(n, [0, 1, 0]), c = core.landingCheck(world, n, h); if (c.ok && c.details.tilt > tilt) { tilt = c.details.tilt; steep = { n, h }; } }
  assert.ok(tilt > 8 * DEG, 'found a steep landing: ' + tilt / DEG); spots.push(steep);
  for (const s of spots) { const f = core.shipFrame(world, s.n, s.h, 0, true), d = [core.dot(M.SUN, f.right), core.dot(M.SUN, f.up), -core.dot(M.SUN, f.forward)], m = shadow.fit(core, world, f, d), P = i => [0, 1, 2].map(k => m.position[i * 3 + k] + f.origin[k]);
    let low = 1, high = -1; for (let i = 0; i < m.count; i++) { const p = P(i), g = core.len(p) - R - world.surface(core.unit(p)); assert.ok(g > 0 && g <= .03, 'vertex ' + i + ' at ' + g); }
    for (let t = 0; t < m.index.length; t += 3) { const p = core.mul(core.add(core.add(P(m.index[t]), P(m.index[t + 1])), P(m.index[t + 2])), 1 / 3); const g = core.len(p) - R - world.surface(core.unit(p)); low = Math.min(low, g); high = Math.max(high, g); }
    /* The ground has narrow creases that a triangle bridges, as the drawn ground's own triangles do. */
    assert.ok(low > 0 && high < .07, 'between vertices ' + low + ' to ' + high);
    const b = m.bounds, off = shadow.offset(d); assert.ok(b[0] < -8.66 && b[1] > 8.66 && b[2] < -6.69 && b[3] > 7.6, 'covers the ship'); assert.ok(Math.sign(off[0]) === -Math.sign(d[0]) && Math.sign(off[1]) === -Math.sign(d[2]), 'falls away from the sun'); assert.ok(m.count < 65536); }
});
test('low sun: the shadow mesh stays bounded', () => { for (const y of [.5, .1, .01, -.3]) { const b = shadow.bounds([Math.sqrt(1 - y * y), y, 0]); assert.ok(b.every(Number.isFinite) && b[1] - b[0] < 40 && b[3] - b[2] < 40); } });
