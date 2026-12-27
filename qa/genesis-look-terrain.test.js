/* The ground material without pixels: rules, seams, pigment placement, layers, fallbacks, disposal. node qa/genesis-look-terrain.test.js */
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), warn = console.warn; console.warn = () => {};
const THREE = require('../game/shell/vendor/three.min.js'); console.warn = warn;
const core = require('../game/genesis/core/index.js'), Ground = require('../game/genesis/look/terrain.js');
const world = core.createWorld(), renderer = { capabilities: { isWebGL2: true, getMaxAnisotropy: () => 8 } };
const make = more => Ground.create(Object.assign({ THREE, core, world, renderer }, more));
const ok = name => console.log('ok   ' + name), ground = make();
const near = (a, b, e, what) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= e, what + ': ' + a + ' / ' + b));

/* Vertices two patches share, found by position. */
function shared(p, q) {
  const at = new Map(), out = [], key = (a, i) => [0, 1, 2].map(k => a.positions[3 * i + k]).join();
  for (let i = 0; i < p.gridVertices; i++) at.set(key(p, i), i);
  for (let i = 0; i < q.gridVertices; i++) if (at.has(key(q, i))) out.push([at.get(key(q, i)), i]);
  return out;
}
function sameAlong(p, q, least, what) {
  const pairs = shared(p, q), a = ground.paint(p), b = ground.paint(q), m = ground.attributesFor(p).gxNormal.array, n = ground.attributesFor(q).gxNormal.array;
  assert.ok(pairs.length >= least, what + ': shares ' + pairs.length);
  /* Positions are float32 here, so one step of an 8-bit colour or a few of a 16-bit normal is the most that rounding can do. */
  for (const [i, j] of pairs) for (let k = 0; k < 3; k++) { assert.ok(Math.abs(a[3 * i + k] - b[3 * j + k]) <= 1, what + ' colour'); assert.ok(Math.abs(m[4 * i + k] - n[4 * j + k]) <= 4, what + ' normal ' + m[4 * i + k] + ' ' + n[4 * j + k]); }
  ok(what + ': ' + pairs.length + ' shared vertices agree');
}
const patch = (face, level, i, j) => core.generatePatch(world, { face, level, i, j }, 16);
sameAlong(patch(4, 5, 17, 20), patch(4, 5, 18, 20), 17, 'patch seam');
sameAlong(patch(4, 4, 8, 10), patch(4, 5, 18, 20), 9, 'seam between detail levels');
{ /* the +Z face meets a neighbour: find the pair from the geometry, not from face numbering */
  const L = 4, edge = []; for (let f = 0; f < 6; f++) for (let k = 0; k < 16; k++) for (const [i, j] of [[0, k], [15, k], [k, 0], [k, 15]]) if (f !== 4) edge.push([f, i, j]);
  const p = patch(4, L, 15, 9), hit = edge.map(e => patch(e[0], L, e[1], e[2])).find(q => shared(p, q).length >= 17);
  assert.ok(hit, 'a neighbour on another cube face'); sameAlong(p, hit, 17, 'cube face seam');
}
{ const p = patch(4, 5, 17, 20), a = ground.attributesFor(p).gxNormal, S = 16, last = p.vertexCount - 1; assert.equal(a.array.length, 4 * p.vertexCount);
  for (let q = p.gridVertices; q <= last; q++) { let v = -1; const d = i => Math.hypot(...[0, 1, 2].map(k => p.normals[3 * i + k] - p.normals[3 * q + k])); for (let i = 0; i < p.gridVertices; i++) if (d(i) === 0 && p.heights[i] === p.heights[q]) { v = i; break; } assert.ok(v >= 0); near(Array.from(a.array.subarray(4 * v, 4 * v + 3)), Array.from(a.array.subarray(4 * q, 4 * q + 3)), 0, 'skirt'); } ok('skirt vertices carry the normal of the rim vertex they hang from'); }

/* Slope classes at known points: a 57 degree face and the Basin bench. */
const M = [.5, .5, .5, .5], cover = n => Ground.coverOf(world.height(n), world.slope(n), M, M, M);
const steep = core.unit([.3134793687213714, .30857850672145304, .8980590826706872]), bench = [.08428360707715117, .2546019482055276, .9633660371572241];
assert.ok(cover(steep).rock > .95, 'steep is rock'); assert.ok(cover(bench).rock < .02, 'the bench is not rock'); assert.ok(cover(bench).rust < .02);
assert.ok(Ground.coverOf(.4, .05, M, M, M).sand > .95); assert.ok(Ground.coverOf(6, .1, M, M, M).sand < .01);
ok('steep face is rock, bench is grass, shore is sand');
{ /* no contour lines: at one height and slope the ground still varies, and small steps in height or slope make small steps in colour */
  const seen = []; for (let k = 0; k < 200; k++) seen.push(ground.colorFor(core.unit([Math.cos(k), Math.sin(k * 1.7), Math.sin(k)]), 18, .3)[0]);
  assert.ok(Math.max(...seen) - Math.min(...seen) > .15, 'varies along a contour');
  for (let h = -20; h < 60; h += .02) near(ground.colorFor(bench, h, .3), ground.colorFor(bench, h + .02, .3), .02, 'height step at ' + h);
  for (let s = 0; s < 1.4; s += .005) near(ground.colorFor(bench, 8, s), ground.colorFor(bench, 8, s + .005), .02, 'slope step at ' + s); ok('no contour bands and no jumps'); }

/* CX-04 pigment: the projection formula and the actual picture. The PNG is read here: 8-bit RGBA, no interlace. */
{ const src = fs.readFileSync(path.join(__dirname, 'look/terrain/hook-pigment.js'), 'utf8'), png = Buffer.from(/base64,([^"]+)"/.exec(src)[1], 'base64');
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), idat = []; assert.deepEqual([w, h, png[24], png[25], png[28]], [768, 1024, 8, 6, 0]);
  for (let at = 8; at < png.length;) { const n = png.readUInt32BE(at); if (png.toString('latin1', at + 4, at + 8) === 'IDAT') idat.push(png.subarray(at + 8, at + 8 + n)); at += n + 12; }
  const raw = zlib.inflateSync(Buffer.concat(idat)), px = Buffer.alloc(w * h * 4), row = w * 4;
  for (let y = 0; y < h; y++) for (let x = 0; x < row; x++) { const f = raw[y * (row + 1)], a = x > 3 ? px[y * row + x - 4] : 0, b = y ? px[(y - 1) * row + x] : 0, c = x > 3 && y ? px[(y - 1) * row + x - 4] : 0, p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); px[y * row + x] = raw[y * (row + 1) + 1 + x] + [0, a, b, a + b >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]; }
  const alpha = n => { const q = Ground.pigmentUV(n); return q ? px[(Math.floor((1 - q[1]) * h) * w + Math.floor(q[0] * w)) * 4 + 3] : -1; };
  const marks = { K: [.11717760144036568, .27479839189018057, .9543349797294729], T: [.102121981888039, .2764761098339808, .9555794375698587], G: [.10550628605979191, .36243803828370164, .9260167881884925] };
  for (const k in marks) assert.ok(alpha(marks[k]) > 215, k + ' lies on the channel: ' + alpha(marks[k]));
  assert.equal(alpha(bench), 0, 'the bench is clear of it'); assert.equal(Ground.pigmentUV([0, 0, -1]), null); assert.equal(Ground.pigmentUV(core.unit([-.1, -.27, -.95])), null, 'not mirrored on the far side');
  const uv = Ground.pigmentUV(marks.K); near(uv, [(480 * marks.K[0] / marks.K[2] - 12) / 96, (480 * marks.K[1] / marks.K[2] - 76) / 128], 1e-12, 'K');
  const g = make(); g.setLayers({ pigment: { width: w, height: h, rgba: px } }); const d = g.material.onBeforeCompile, sh = { vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader, uniforms: {} }; d(sh);
  const tex = sh.uniforms.gxPigment.value, q = Ground.pigmentUV(marks.T), i = (Math.floor(q[1] * h) * w + Math.floor(q[0] * w)) * 4; assert.equal(tex.image.data[i + 3], alpha(marks.T), 'uploaded bottom row first'); assert.equal(tex.colorSpace, 'srgb'); assert.ok(tex.image.data[0] > 100, 'clear texels hold pigment colour'); g.dispose();
  ok('CX-04 pigment covers K, T and G and nothing on the far side'); }

/* Codex ground texture, unchanged, and what the shader receives. */
{ const w = {}; new Function('window', fs.readFileSync(path.join(root, 'game/genesis/art/PelaraGround.js'), 'utf8'))(w);
  const g = make(); g.setLayers({ detail: w.PelaraGround }); assert.deepEqual(g.info().layers, ['detail']); assert.ok('GX_DETAIL' in g.material.defines);
  const sh = { vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader, uniforms: {} }; g.material.onBeforeCompile(sh);
  const t = sh.uniforms.gxDetail.value; assert.equal(t.image.width, 512); assert.equal(t.colorSpace, ''); assert.equal(t.wrapS, THREE.RepeatWrapping); assert.equal(t.flipY, false); assert.equal(t.premultiplyAlpha, false); near(sh.uniforms.gxDetailScale.value.toArray(), [1 / 2.4, 1 / 11, .026], 1e-9, 'scales');
  assert.doesNotMatch(sh.fragmentShader, /gx[A-Z]{4,}\b/, 'every palette name was replaced');
  assert.throws(() => g.setLayers({ detail: { size: 512, rgba: 'AAAA' } }), /needs/); assert.throws(() => g.setLayers({ palette: { snow: 1 } }), /no palette colour/); assert.deepEqual(g.info().layers, ['detail'], 'a bad layer changes nothing');
  let freed = 0; t.addEventListener('dispose', () => freed++); sh.uniforms.gxNoise.value.addEventListener('dispose', () => freed++); g.material.addEventListener('dispose', () => freed++);
  g.setLayers({ detail: null }); assert.equal(freed, 1); assert.ok(!('GX_DETAIL' in g.material.defines)); g.dispose(); g.dispose(); assert.equal(freed, 3); ok('PelaraGround.js binds as delivered, bad layers are refused, everything made is freed once');
  const theirs = new THREE.DataTexture(new Uint8Array(4), 1, 1), h = make(); let lost = 0; theirs.addEventListener('dispose', () => lost++); h.setLayers({ detail: theirs }); h.dispose(); assert.equal(lost, 0, 'a texture handed in stays the giver’s'); }

/* Fallbacks: always a plain lit material with vertex colours. */
{ const old = Ground.create({ THREE, core, world, renderer: { capabilities: { isWebGL2: false } } }); assert.equal(old.info().mode, 'vertex'); assert.ok(old.material.vertexColors && old.material.isMeshLambertMaterial); assert.deepEqual(old.attributesFor(patch(4, 5, 17, 20)), {}); old.setLayers({ detail: { size: 1, rgba: new Uint8Array(4) } }); assert.equal(old.material.defines, undefined);
  near(old.colorFor(bench, 6.9, .1), ground.colorFor(bench, 6.9, .1), 0, 'same colours'); old.dispose();
  const g = make(), sh = { vertexShader: 'other', fragmentShader: 'other', uniforms: {} }; g.material.onBeforeCompile(sh); assert.equal(sh.fragmentShader, 'other'); assert.equal(g.info().mode, 'vertex'); assert.match(g.info().reason, /chunks/); g.dispose();
  const gl = { LINK_STATUS: 1, isContextLost: () => false, getProgramParameter: () => false }, props = { currentProgram: { program: {} } }, r = { capabilities: { isWebGL2: true }, getContext: () => gl, properties: { get: m => Object.assign(props, { __version: m.version }) } };
  const b = Ground.create({ THREE, core, world, renderer: r }), v = b.material.version, key = b.material.customProgramCacheKey(); b.update(); assert.equal(b.info().mode, 'vertex'); assert.ok(b.material.version > v, 'recompiles'); assert.notEqual(b.material.customProgramCacheKey(), key); b.dispose(); ok('WebGL1, changed chunks and a failed link all fall back to vertex colours'); }
ground.dispose(); console.log('Genesis ground material: all passed');
