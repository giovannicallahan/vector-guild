#!/usr/bin/env node
/* Genesis frame-cost harness. Headless Chrome over the DevTools protocol, Node built-ins only. It removes nothing:
   every run keeps its Chrome profile.

   node qa/genesis-perf.js [--page=path|url[?query]]  default: the traversal preview, over file://
        [--size=1280x800,390x844] [--dpr=1,2] [--throttle=1,4]   cross product
        [--runs=1280x800@1x1,390x844@2x4]                        or an explicit list  WxH@DPRxTHROTTLE
        [--scenarios=stand,look,walk,climb,orbit,descend,refused] [--scale=1] (multiplies scenario seconds)
        [--repeat=2]  extra attempts when the machine is busy    [--profile]  CPU sampling: where the time goes
        [--out=file.json] [--label=text] [--budget=qa/genesis-perf-budget.json] [--feature=name]
   node qa/genesis-perf.js --compare=a.json,b.json   deltas; exit 1 when b is over budget or over the feature allowance

   CPU throttling only approximates a slower phone: the GPU, memory bandwidth and thermals stay this computer's.
   GENESIS_PERF_TMP sets where Chrome profiles go; CHROME_PATH picks the browser. */
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawn } = require('node:child_process'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..'), OVER_MS = 33.4;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---- pure functions (tested by qa/genesis-perf.test.js) ---- */
const round = (x, d = 2) => x === null || x === undefined || !isFinite(x) ? null : +(+x).toFixed(d);
function percentile(sorted, q) { return sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] : null; }
function stats(list) {
  const a = list.filter(x => typeof x === 'number' && isFinite(x)).sort((x, y) => x - y);
  return { n: a.length, p50: round(percentile(a, .5)), p95: round(percentile(a, .95)), p99: round(percentile(a, .99)), max: round(a.length ? a[a.length - 1] : null) };
}
function summarize(raw) {
  const peak = a => a && a.length ? Math.max(...a) : null, f = stats(raw.intervals || []);
  return {
    seconds: round(raw.seconds), frames: f.n, frame: f, over33: (raw.intervals || []).filter(x => x > OVER_MS).length,
    cpu: stats(raw.cpu || []), gpu: stats(raw.gpu || []), gpuMethod: raw.gpuMethod || 'none',
    calls: peak(raw.calls), triangles: peak(raw.triangles), geometries: raw.geometries ?? null, textures: raw.textures ?? null, programs: raw.programs ?? null,
    bufferMB: round(raw.bufferBytes / 1048576), textureMB: round(raw.textureBytes / 1048576), terrainMB: round(raw.terrainBytes / 1048576),
    heapMB: round(raw.heapEnd / 1048576), heapPeakMB: round(raw.heapPeak / 1048576),
    longTasks: (raw.longTasks || []).length, longTaskMs: round((raw.longTasks || []).reduce((s, x) => s + x, 0)), longTaskMax: round(peak(raw.longTasks) || 0)
  };
}
/* [result key, budget key, how to read it]. A budget key with a number is a ceiling; frame and cpu ceilings depend on throttle. */
const METRICS = [
  ['frameP95', s => s.frame.p95], ['frameP99', s => s.frame.p99], ['cpuP95', s => s.cpu.p95], ['gpuP95', s => s.gpu.p95],
  ['calls', s => s.calls], ['triangles', s => s.triangles], ['gpuMB', s => s.bufferMB === null ? null : round(s.bufferMB + (s.textureMB || 0))],
  ['heapPeakMB', s => s.heapPeakMB], ['programs', s => s.programs]
];
const value = (s, name) => METRICS.find(m => m[0] === name)[1](s);
/* Ceilings for a throttle rate: budget.throttle[rate] overrides budget.limits. Rates without an entry get limits only. */
function limitsFor(budget, throttle) { return Object.assign({}, budget.limits, (budget.throttle || {})[String(throttle)]); }
function checkBudget(results, budget) {
  const out = [];
  for (const r of results) for (const [name, s] of Object.entries(r.scenarios)) {
    if (s.error) { out.push({ key: r.key, scenario: name, metric: 'error', value: s.error, limit: null }); continue; }
    const limits = limitsFor(budget, r.throttle);
    for (const [metric, limit] of Object.entries(limits)) {
      if (typeof limit !== 'number') continue;
      const v = value(s, metric); if (v !== null && v !== undefined && v > limit) out.push({ key: r.key, scenario: name, metric, value: v, limit });
    }
  }
  return out;
}
/* b against a, matched by setting and scenario. With an allowance ({metric: ceiling on the increase}) larger rises are flagged. */
function compare(a, b, allowance) {
  const rows = [], old = new Map(a.results.map(r => [r.key, r]));
  for (const r of b.results) {
    const p = old.get(r.key); if (!p) continue;
    for (const [name, s] of Object.entries(r.scenarios)) {
      const q = p.scenarios[name]; if (!q || q.error || s.error) continue;
      for (const [metric] of METRICS) {
        const before = value(q, metric), after = value(s, metric); if (before === null || after === null || before === undefined || after === undefined) continue;
        const delta = round(after - before), cap = allowance && allowance[metric];
        rows.push({ key: r.key, scenario: name, metric, before, after, delta, over: typeof cap === 'number' && delta > cap });
      }
    }
  }
  return rows;
}
/* Does the per-feature table add up to what is free? Returns the metrics where it exceeds the headroom. */
function allowanceOverrun(budget) {
  const sum = {}; for (const f of Object.values(budget.features || {})) for (const [k, v] of Object.entries(f)) if (typeof v === 'number') sum[k] = (sum[k] || 0) + v;
  return Object.entries(sum).filter(([k, v]) => !(k in (budget.headroom || {})) || v > budget.headroom[k] + 1e-9).map(([metric, total]) => ({ metric, total: round(total), headroom: (budget.headroom || {})[metric] ?? null }));
}
function parseRuns(o) {
  const list = (v, d) => String(v || d).split(',').filter(Boolean);
  if (o.runs) return list(o.runs).map(t => { const m = /^(\d+)x(\d+)@([\d.]+)x([\d.]+)$/.exec(t); if (!m) throw new Error('bad run ' + t + ' (WxH@DPRxTHROTTLE)'); return { width: +m[1], height: +m[2], dpr: +m[3], throttle: +m[4] }; });
  const out = [];
  for (const size of list(o.size, '1280x800')) { const [width, height] = size.split('x').map(Number); if (!width || !height) throw new Error('bad size ' + size); for (const d of list(o.dpr, '1')) for (const t of list(o.throttle, '1')) out.push({ width, height, dpr: +d, throttle: +t }); }
  return out;
}
const keyOf = r => r.width + 'x' + r.height + '@' + r.dpr + ' cpu' + r.throttle + 'x';
function parseArgs(argv) { const o = {}; for (const a of argv) { const m = /^--([a-z-]+)(?:=(.*))?$/s.exec(a); if (!m) throw new Error('unknown argument ' + a); o[m[1]] = m[2] === undefined ? true : m[2]; } return o; }
function pageURL(p) {
  if (!p) return pathToFileURL(path.join(ROOT, 'game/genesis/index.html')).href + '?traverse';
  if (/^(https?|file):/.test(p)) return p;
  const i = p.indexOf('?'), file = path.resolve(i < 0 ? p : p.slice(0, i));
  if (!fs.existsSync(file)) throw new Error('no such page: ' + file);
  return pathToFileURL(file).href + (i < 0 ? '' : p.slice(i));
}
function table(results) {
  const head = ['setting', 'scenario', 'fps-int p50/p95/p99/max', '>33', 'cpu p50/p95/max', 'gpu p50/p95', 'calls', 'tris', 'MB buf+tex', 'heap peak', 'prog', 'long n/max'];
  const rows = results.flatMap(r => Object.entries(r.scenarios).map(([n, s]) => s.error ? [r.key, n, 'ERROR ' + s.error] : [r.key, n, [s.frame.p50, s.frame.p95, s.frame.p99, s.frame.max].join('/'), s.over33, [s.cpu.p50, s.cpu.p95, s.cpu.max].join('/'), s.gpu.n ? s.gpu.p50 + '/' + s.gpu.p95 : 'n/a', s.calls, s.triangles, round((s.bufferMB || 0) + (s.textureMB || 0)), s.heapPeakMB, s.programs, s.longTasks + '/' + s.longTaskMax]));
  return [head, head.map(() => '---'), ...rows].map(r => '| ' + r.join(' | ') + ' |').join('\n');
}

/* ---- in the page: wraps requestAnimationFrame and the WebGL prototypes, so it works on any page and reads no game code ---- */
function inject() {
  const P = window.__perf = { rec: null, buffers: new Map(), textures: new Map(), programs: new Set(), geometries: new Set(), gl: null, gpuMethod: 'none', ext: null };
  const restore = [];
  const wrap = (proto, name, make) => { const f = proto && proto[name]; if (!f) return; proto[name] = make(f); restore.push(() => { proto[name] = f; }); };
  let calls = 0, tris = 0, drawsEver = 0;
  const count = (mode, n, k) => { calls++; drawsEver++; if (mode === 4) tris += n / 3 * k; else if (mode === 5 || mode === 6) tris += Math.max(0, n - 2) * k; };
  const texBytes = new WeakMap(); // texture -> {levels: Map, mips}
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue; const p = C.prototype;
    wrap(p, 'drawArrays', f => function (m, a, n) { count(m, n, 1); return f.apply(this, arguments); });
    wrap(p, 'drawElements', f => function (m, n) { count(m, n, 1); return f.apply(this, arguments); });
    wrap(p, 'drawArraysInstanced', f => function (m, a, n, k) { count(m, n, k); return f.apply(this, arguments); });
    wrap(p, 'drawElementsInstanced', f => function (m, n, t, o, k) { count(m, n, k); return f.apply(this, arguments); });
    wrap(p, 'createProgram', f => function () { const x = f.apply(this, arguments); P.programs.add(x); P.gl = this; return x; });
    wrap(p, 'deleteProgram', f => function (x) { P.programs.delete(x); return f.apply(this, arguments); });
    wrap(p, 'createVertexArray', f => function () { const x = f.apply(this, arguments); P.geometries.add(x); return x; });
    wrap(p, 'deleteVertexArray', f => function (x) { P.geometries.delete(x); return f.apply(this, arguments); });
    const BIND = { 0x8892: 0x8894, 0x8893: 0x8895, 0x8A11: 0x8A28 };
    wrap(p, 'bufferData', f => function (target, data) { const r = f.apply(this, arguments); const b = BIND[target] && this.getParameter(BIND[target]); if (b) P.buffers.set(b, typeof data === 'number' ? data : data ? data.byteLength : 0); return r; });
    wrap(p, 'deleteBuffer', f => function (b) { P.buffers.delete(b); return f.apply(this, arguments); });
    const bound = (gl, target) => gl.getParameter(target === 0x0DE1 ? 0x8069 : target >= 0x8515 && target <= 0x851A || target === 0x8513 ? 0x8514 : target === 0x8C1A ? 0x8C1D : 0x806A);
    const bpp = fmt => ({ 0x8814: 16, 0x881A: 8, 0x8229: 1, 0x822B: 2, 0x8056: 2, 0x8057: 2, 0x8D62: 2, 0x1909: 1, 0x1906: 1 }[fmt] || 4);
    const note = (gl, target, level, bytes) => { const t = bound(gl, target); if (!t) return; let e = P.textures.get(t); if (!e) P.textures.set(t, e = { levels: new Map(), mips: false }); e.levels.set(target + ':' + level, bytes); };
    wrap(p, 'texImage2D', f => function (target, level, internal, w, h) { const r = f.apply(this, arguments); let W = w, H = h; if (arguments.length <= 6) { const src = arguments[5]; W = src && (src.width || src.videoWidth) || 0; H = src && (src.height || src.videoHeight) || 0; } note(this, target, level, W * H * bpp(internal)); return r; });
    wrap(p, 'texImage3D', f => function (target, level, internal, w, h, d) { const r = f.apply(this, arguments); note(this, target, level, w * h * d * bpp(internal)); return r; });
    wrap(p, 'compressedTexImage2D', f => function (target, level, internal, w, h, b, data) { const r = f.apply(this, arguments); note(this, target, level, data && data.byteLength || 0); return r; });
    const storage = (gl, target, levels, internal, w, h, d) => { let n = 0; for (let l = 0; l < levels; l++) n += Math.max(1, w >> l) * Math.max(1, h >> l) * d * bpp(internal); note(gl, target, 's', n * (target === 0x8513 ? 6 : 1)); };
    wrap(p, 'texStorage2D', f => function (t, l, i, w, h) { const r = f.apply(this, arguments); storage(this, t, l, i, w, h, 1); return r; });
    wrap(p, 'texStorage3D', f => function (t, l, i, w, h, d) { const r = f.apply(this, arguments); storage(this, t, l, i, w, h, d); return r; });
    wrap(p, 'generateMipmap', f => function (target) { const t = bound(this, target), e = t && P.textures.get(t); if (e && ![...e.levels.keys()].some(k => k.endsWith(':s'))) e.mips = true; return f.apply(this, arguments); });
    wrap(p, 'deleteTexture', f => function (t) { P.textures.delete(t); return f.apply(this, arguments); });
  }
  const raf = window.requestAnimationFrame.bind(window);
  let cur = null, lastT = 0, pending = [], n = 0;
  const close = () => { if (cur && P.rec) { if (cur.dt > 0) P.rec.intervals.push(cur.dt); P.rec.cpu.push(cur.cpu); P.rec.calls.push(calls); P.rec.triangles.push(Math.round(tris)); if (cur.gpu !== null) P.rec.gpu.push(cur.gpu); } };
  function poll() {
    const gl = P.gl, ext = P.ext; if (!gl || !ext) return;
    while (pending.length && gl.getQueryParameter(pending[0].q, gl.QUERY_RESULT_AVAILABLE)) { const x = pending.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && x.rec === P.rec && P.rec) P.rec.gpu.push(gl.getQueryParameter(x.q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(x.q); }
  }
  window.requestAnimationFrame = function (fn) {
    return raf(t => {
      if (!cur || cur.t !== t) { close(); calls = 0; tris = 0; cur = { t, dt: lastT ? t - lastT : 0, cpu: 0, gpu: null }; lastT = t; n++; }
      const gl = P.gl;
      if (gl && P.gpuMethod === 'none' && typeof gl.createQuery === 'function') { P.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); P.gpuMethod = P.ext ? 'EXT_disjoint_timer_query_webgl2' : 'sync'; }
      else if (gl && P.gpuMethod === 'none') P.gpuMethod = 'sync';
      let q = null, sync = false; const before = drawsEver;
      if (P.rec && gl && !gl.isContextLost()) {
        if (P.ext && pending.length < 8) { q = gl.createQuery(); gl.beginQuery(P.ext.TIME_ELAPSED_EXT, q); }
        /* No timer: every 20th frame, drain the pipe, then time the frame up to a one-pixel read-back (CPU submit + GPU). */
        else if (P.gpuMethod === 'sync' && n % 20 === 0) { sync = true; drain(gl); }
      }
      const t0 = performance.now();
      try { fn(t); } finally {
        const dt = performance.now() - t0; cur.cpu += dt;
        if (q) { gl.endQuery(P.ext.TIME_ELAPSED_EXT); if (drawsEver > before) pending.push({ q, rec: P.rec }); else gl.deleteQuery(q); poll(); }
        if (sync && drawsEver > before) { drain(gl); cur.gpu = performance.now() - t0; }
      }
    });
  };
  const px = new Uint8Array(4);
  function drain(gl) { const bind = gl.getParameter(gl.FRAMEBUFFER_BINDING); if (bind) gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (bind) gl.bindFramebuffer(gl.FRAMEBUFFER, bind); }
  try { new PerformanceObserver(l => { if (P.rec) l.getEntries().forEach(e => P.rec.longTasks.push(e.duration)); }).observe({ type: 'longtask' }); } catch (e) { /* not supported */ }
  P.start = () => { P.rec = { t0: performance.now(), intervals: [], cpu: [], gpu: [], calls: [], triangles: [], longTasks: [] }; cur = null; lastT = 0; };
  P.stop = () => {
    const r = P.rec; P.rec = null; if (!r) return null;
    r.seconds = (performance.now() - r.t0) / 1000; r.gpuMethod = P.gpuMethod;
    r.bufferBytes = [...P.buffers.values()].reduce((s, x) => s + x, 0);
    r.textureBytes = [...P.textures.values()].reduce((s, e) => s + [...e.levels.values()].reduce((a, b) => a + b, 0) * (e.mips ? 4 / 3 : 1), 0);
    r.textures = P.textures.size; r.programs = P.programs.size;
    const app = window.GenesisApp, v = app && app.view && app.view(), i = v && v.info();
    r.geometries = i ? i.geometries : P.geometries.size; r.terrainBytes = i ? i.buffers : 0; r.info = i ? { art: Object.keys(i.art.mounted), artErrors: i.art.errors, terrain: i.terrain } : null;
    return r;
  };
  /* three.js announces each renderer to this target; its last scene and camera are kept for pages that draw once. */
  const renderers = [], dev = window.__THREE_DEVTOOLS__ = new EventTarget();
  let drawn = 0;
  dev.addEventListener('observe', e => { const r = e.detail; if (!r || !r.isWebGLRenderer && typeof r.render !== 'function') return; const f = r.render; r.render = function (scene, camera) { drawn++; if (r.getRenderTarget() === null) r.__last = [scene, camera]; return f.apply(this, arguments); }; renderers.push(r); });
  P.animating = ms => new Promise(ok => { const before = drawn; setTimeout(() => ok(drawn - before > 3), ms); });
  P.redraw = () => { const r = renderers.find(x => x.__last); if (!r) return false; (function loop() { r.render(r.__last[0], r.__last[1]); window.requestAnimationFrame(loop); })(); return true; };
  P.remove = () => { window.requestAnimationFrame = raf; restore.forEach(f => f()); };
}

/* ---- Chrome ---- */
async function launch(tmp) {
  const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (!fs.existsSync(chrome) || typeof WebSocket === 'undefined') throw new Error('no Chrome at ' + chrome + ' (or Node without WebSocket)');
  fs.mkdirSync(tmp, { recursive: true });
  const profile = fs.mkdtempSync(path.join(tmp, 'chrome-'));
  const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', '--enable-webgl-developer-extensions', '--enable-precise-memory-info', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-background-networking', '--window-size=1400,900', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((ok, no) => { let s = ''; proc.stderr.on('data', d => { s += d; const m = /DevTools listening on (ws:\S+)/.exec(s); if (m) ok(m[1]); }); proc.once('error', no); proc.once('exit', c => no(new Error('Chrome stopped while starting (' + c + '): ' + s.slice(-300)))); setTimeout(() => no(new Error('Chrome gave no debugging address in 60 s')), 60000).unref(); });
  const ws = new WebSocket(url); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const waiting = new Map(), listeners = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = waiting.get(d.id); if (!w) return; waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); } else listeners.forEach(f => f(d)); };
  const send = (method, params, sessionId) => new Promise((ok, no) => { const n = ++id; waiting.set(n, { ok, no }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); setTimeout(() => { if (waiting.delete(n)) no(new Error(method + ' gave no answer in 90 s')); }, 90000).unref(); });
  const quit = async () => { const gone = proc.exitCode !== null || proc.signalCode ? null : new Promise(r => proc.once('exit', r)); try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch (e) { /* closing */ } if (gone) await Promise.race([gone, sleep(6000)]); if (proc.exitCode === null && !proc.signalCode) proc.kill(); try { ws.close(); } catch (e) { /* closed */ } };
  async function open(run, address) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const p = { errors: [], send: (m, a) => send(m, a, sessionId) };
    listeners.push(d => { if (d.sessionId !== sessionId) return; if (d.method === 'Runtime.exceptionThrown') p.errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') p.errors.push(d.params.args.map(a => a.value || a.description).join(' ')); });
    for (const m of ['Page.enable', 'Runtime.enable', 'Performance.enable']) await p.send(m);
    p.eval = async x => { const r = await p.send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).split('\n')[0]); return r.result.value; };
    p.until = async (x, what, seconds = 90) => { const end = Date.now() + seconds * 1000; while (Date.now() < end) { try { if (await p.eval(x)) return; } catch (e) { /* the page is changing */ } await sleep(150); } throw new Error('timed out: ' + (what || x)); };
    await p.send('Emulation.setDeviceMetricsOverride', { width: run.width, height: run.height, deviceScaleFactor: run.dpr, mobile: run.width < 900 });
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: '(' + inject.toString() + ')()' });
    p.go = async a => { await p.send('Page.navigate', { url: a }); await sleep(100); await p.until("document.readyState==='complete'&&!!window.__perf", 'page load'); };
    await p.go(address);
    p.heap = async () => (await p.send('Performance.getMetrics')).metrics.find(m => m.name === 'JSHeapUsedSize').value;
    p.close = () => send('Target.closeTarget', { targetId });
    return p;
  }
  return { open, quit, profile, version: () => send('Browser.getVersion') };
}

/* ---- scenarios ---- */
const S = 'GenesisApp.session';
const click = async (p, text) => { if (!await p.eval(`(()=>{const b=[...document.querySelectorAll('#gx-travel button')].find(b=>b.textContent===${JSON.stringify(text)});if(b)b.click();return !!b})()`)) throw new Error('no button ' + text); };
const settled = p => p.until('!GenesisApp.view()||GenesisApp.view().info().terrain.pending===0', 'terrain settled', 30);
async function fresh(p, url) { await p.eval("Object.keys(localStorage).filter(k=>k.startsWith('genesis-expedition')).forEach(k=>localStorage.removeItem(k))"); await p.go(url + (url.includes('?') ? '&' : '?') + 'perf=' + Date.now()); await p.until('!!window.GenesisApp&&!!GenesisApp.session.state()', 'game ready'); await p.eval("(()=>{const m=document.getElementById('gx-mission');if(m)m.open=false})()"); }
/* Each scenario: setup (not timed), then run (timed). They follow one another on one page, so order matters. */
function gameScenarios(scale) {
  const wait = s => sleep(s * 1000 * scale);
  return [
    ['stand', async (p, url) => { await fresh(p, url); await click(p, 'Walk outside'); await sleep(1000); await settled(p); }, () => wait(10)],
    ['look', async p => { await settled(p); }, async p => { await p.eval(`${S}.input.turnStep(1,2*Math.PI)`); await p.eval(`${S}.input.pulse('lookUp',.4)`); await wait(2.2); await p.eval(`${S}.input.pulse('lookDown',.8)`); await wait(2.2); await p.eval(`${S}.input.pulse('lookUp',.4)`); await wait(1.6); }],
    ['walk', async p => { await settled(p); }, async p => { for (let k = 0; k < 6; k++) { await p.eval(`${S}.input.pulse('moveForward',${5 * scale});${k % 2 ? `${S}.input.turnStep(${k % 4 === 1 ? 1 : -1},.5)` : ''}`); await wait(5); } }],
    ['climb', async (p, url) => { await fresh(p, url); await sleep(1500); await settled(p); }, async p => { await click(p, 'Take off'); await sleep(300); await click(p, 'Climb to orbit'); await p.until(`${S}.scenes.scene()==='orbit'&&${S}.goal()===null`, 'orbit', 120); }],
    ['orbit', async p => { await settled(p); }, () => wait(20)],
    ['descend', async () => {}, async p => {
      await click(p, 'Start descent'); await p.until(`${S}.goal()===null&&!!${S}.landing()`, 'approach height', 120); await wait(3);
      if (!await p.eval(`${S}.landing().ok`)) await p.eval(`${S}.face()`); await p.until(`${S}.landing()&&${S}.landing().ok`, 'clear to land', 20);
      await click(p, 'Land'); await p.until(`${S}.scenes.scene()==='bridge'`, 'touchdown', 120); await wait(2); }],
    /* A refused approach over changing ground: the landing check and the nearest-safe-spot search work hardest here. */
    ['refused', async (p, url) => { await fresh(p, url); await sleep(1000); await click(p, 'Take off'); await p.until(`${S}.goal()===null`, 'take-off', 60); await click(p, 'Descend here'); await p.until(`${S}.goal()===null&&!!${S}.landing()`, 'approach', 60); }, async p => {
      for (let k = 0; k < 4; k++) { await p.eval(`${S}.input.turnStep(1,Math.PI/2)`); await wait(1.5); await p.eval(`${S}.input.pulse('moveForward',${1.5 * scale})`); await wait(3.5); } }]
  ];
}
/* Any other page (a look demo): no game. A demo that draws only once is redrawn every frame with its last scene and camera
   (marked forced: the draw cost is real, the demo's own per-frame update is not in it). */
function demoScenarios(scale) {
  return [['view', async () => { await sleep(2500); }, async p => {
    const animated = await p.eval('__perf.animating(600)');
    if (!animated && !await p.eval('__perf.redraw()')) throw new Error('the page draws once and gave no renderer to redraw');
    await p.eval('__perf.start()'); await sleep(8000 * scale); return { forced: !animated };
  }]];
}

const WATCH = ['generatePatch', 'nearestSafe', 'landingCheck', 'headingHint', 'survey', 'loaded', 'pump', 'update', 'stream', 'height', 'normal', 'label', 'render', 'renderObject', 'projectObject', 'hud', 'diag', 'tick', 'park', 'info'];
/* Self time by function and inclusive time for the names worth watching, from a sampled CPU profile. */
function digest(profile) {
  const byId = new Map(profile.nodes.map(n => [n.id, n])), parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const self = {}, incl = {}; let total = 0;
  profile.samples.forEach((id, i) => {
    const dt = Math.max(0, profile.timeDeltas[i] || 0) / 1000; total += dt; const seen = new Set();
    for (let x = id, first = true; x; x = parent.get(x), first = false) {
      const f = byId.get(x).callFrame, name = f.functionName || '(anonymous)';
      if (first) { const k = name + (f.url ? ' ' + f.url.split('/').pop().split('?')[0] + ':' + (f.lineNumber + 1) : ''); self[k] = (self[k] || 0) + dt; }
      if (WATCH.includes(name) && !seen.has(name)) { seen.add(name); incl[name] = (incl[name] || 0) + dt; }
    }
  });
  const idle = Object.entries(self).filter(([k]) => k.startsWith('(idle)') || k.startsWith('(program)')).reduce((s, x) => s + x[1], 0);
  const top = o => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith('(idle)')).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => [k, round(v, 1)]));
  return { sampledMs: round(total, 0), busyMs: round(total - idle, 0), self: top(self), inclusive: top(incl) };
}

/* A fixed piece of CPU work in this process: slower than usual means something else is using the machine. */
function probe() { let best = Infinity; for (let k = 0; k < 3; k++) { const t = process.hrtime.bigint(); let x = 0; for (let i = 1; i < 6e6; i++) x += Math.sqrt(i) * Math.sin(i); if (x === 0.5) console.log(); best = Math.min(best, Number(process.hrtime.bigint() - t) / 1e6); } return round(best); }
const conditions = () => ({ probeMs: probe(), load1: round(os.loadavg()[0]), cpus: os.cpus().length, at: new Date().toISOString() });
const busy = (c, best) => c.probeMs > best * 1.2 || c.load1 > c.cpus * .6;

async function measure(browser, url, run, o) {
  const p = await browser.open(run, url), out = {};
  try {
    const game = await p.eval('!!window.GenesisApp'), scale = +(o.scale || 1);
    const all = game ? gameScenarios(scale) : demoScenarios(scale), want = o.scenarios ? o.scenarios.split(',') : null;
    const env = await p.eval("(()=>{const c=document.querySelector('canvas'),g=document.createElement('canvas').getContext('webgl2'),d=g&&g.getExtension('WEBGL_debug_renderer_info');return{renderer:d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):null,canvas:c?c.width+'x'+c.height:null,dpr:devicePixelRatio,inner:innerWidth+'x'+innerHeight}})()");
    await p.send('Emulation.setCPUThrottlingRate', { rate: run.throttle });
    if (o.profile) { await p.send('Profiler.enable'); await p.send('Profiler.setSamplingInterval', { interval: 500 }); }
    for (const [name, setup, body] of all) {
      if (want && !want.includes(name)) continue;
      try {
        await setup(p, url, run); await p.send('Page.bringToFront');
        if (o.profile) await p.send('Profiler.start');
        let peak = await p.heap(), live = true;
        const watch = (async () => { while (live) { await sleep(400); try { peak = Math.max(peak, await p.heap()); } catch (e) { break; } } })();
        await p.eval('__perf.start()');
        let extra;
        try { extra = await body(p, url, run); } finally { live = false; await watch; }
        const raw = await p.eval('__perf.stop()'); raw.heapEnd = await p.heap(); raw.heapPeak = Math.max(peak, raw.heapEnd);
        out[name] = summarize(raw); if (raw.info) out[name].info = raw.info; Object.assign(out[name], extra);
        if (o.profile) out[name].profile = digest((await p.send('Profiler.stop')).profile);
      } catch (e) { out[name] = { error: e.message }; await p.eval('__perf.stop()').catch(() => {}); if (o.profile) await p.send('Profiler.stop').catch(() => {}); }
      process.stderr.write('  ' + keyOf(run) + ' ' + name + (out[name].error ? ' FAILED ' + out[name].error : ' cpu p95 ' + out[name].cpu.p95 + ' ms, frame p95 ' + out[name].frame.p95) + '\n');
    }
    return { scenarios: out, env, errors: p.errors.slice(0, 10) };
  } finally { await p.close().catch(() => {}); }
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  const budgetFile = o.budget || path.join(__dirname, 'genesis-perf-budget.json'), budget = fs.existsSync(budgetFile) ? JSON.parse(fs.readFileSync(budgetFile, 'utf8')) : null;
  if (o.compare) {
    const [a, b] = o.compare.split(',').map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
    const allow = o.feature ? budget && budget.features[o.feature] : null; if (o.feature && !allow) throw new Error('no feature ' + o.feature + ' in the budget');
    const rows = compare(a, b, allow), over = budget ? checkBudget(b.results, budget) : [];
    console.log('| setting | scenario | metric | before | after | delta | |\n|---|---|---|---|---|---|---|');
    for (const r of rows) if (r.delta || r.over) console.log(`| ${r.key} | ${r.scenario} | ${r.metric} | ${r.before} | ${r.after} | ${r.delta > 0 ? '+' : ''}${r.delta} | ${r.over ? 'OVER ALLOWANCE' : ''} |`);
    for (const x of over) console.log('OVER BUDGET ' + x.key + ' ' + x.scenario + ': ' + x.metric + ' ' + x.value + (x.limit === null ? '' : ' > ' + x.limit));
    const bad = over.length + rows.filter(r => r.over).length;
    console.log(bad ? bad + ' over budget or allowance' : 'within budget' + (allow ? ' and allowance' : '')); process.exit(bad ? 1 : 0);
  }
  const url = pageURL(o.page), runs = parseRuns(o), repeat = o.repeat === undefined ? 1 : +o.repeat;
  const tmp = process.env.GENESIS_PERF_TMP || path.join(os.tmpdir(), 'genesis-perf');
  const out = { tool: 'genesis-perf 1', label: o.label || null, page: url.replace(pathToFileURL(ROOT).href, '<repo>'), started: new Date().toISOString(), node: process.version, host: os.cpus()[0].model + ', ' + os.cpus().length + ' cores', scale: +(o.scale || 1), profiled: !!o.profile, results: [] };
  let best = Math.min(probe(), probe()); const browser = await launch(tmp);
  try {
    out.chrome = (await browser.version()).product; out.profileDir = browser.profile;
    for (const run of runs) {
      let kept = null; const attempts = [];
      for (let a = 0; a <= repeat; a++) {
        const before = conditions(); best = Math.min(best, before.probeMs);
        const r = await measure(browser, url, run, o), after = conditions(); best = Math.min(best, after.probeMs);
        const contended = busy(before, best) || busy(after, best), score = Object.values(r.scenarios).reduce((s, x) => s + (x.error ? 1e6 : x.cpu.p95 || 0), 0);
        attempts.push({ before, after, contended, cpuP95Sum: round(score) });
        if (!kept || score < kept.score) kept = { r, score, contended };
        if (!contended) break;
      }
      out.results.push(Object.assign({ key: keyOf(run) }, run, kept.r, { contended: kept.contended, attempts }));
      if (o.out) { fs.mkdirSync(path.dirname(path.resolve(o.out)), { recursive: true }); fs.writeFileSync(o.out, JSON.stringify(out, null, 1) + '\n'); }
    }
  } finally { await browser.quit(); }
  out.bestProbeMs = best; if (o.out) fs.writeFileSync(o.out, JSON.stringify(out, null, 1) + '\n');
  console.log(table(out.results));
  for (const r of out.results) { console.log(r.key + ': ' + r.env.renderer + ', canvas ' + r.env.canvas + (r.contended ? ', MACHINE BUSY' : '') + ', load ' + r.attempts.map(a => a.before.load1 + '>' + a.after.load1).join(' ') + (r.errors.length ? ', page errors: ' + r.errors.join(' | ') : ''));
    if (o.profile) for (const [n, s] of Object.entries(r.scenarios)) if (s.profile) console.log(n + ' busy ' + s.profile.busyMs + '/' + s.profile.sampledMs + ' ms; inclusive ' + JSON.stringify(s.profile.inclusive)); }
  if (budget) { const over = checkBudget(out.results, budget); over.forEach(x => console.log('OVER BUDGET ' + x.key + ' ' + x.scenario + ': ' + x.metric + ' ' + x.value + (x.limit === null ? '' : ' > ' + x.limit))); console.log(over.length ? over.length + ' over budget' : 'within budget'); }
  console.log('kept Chrome profile ' + browser.profile);
}

module.exports = { percentile, stats, summarize, checkBudget, compare, allowanceOverrun, limitsFor, parseRuns, parseArgs, pageURL, table, digest, keyOf, round };
if (require.main === module) main().catch(e => { console.error(e.stack || e.message); process.exit(2); });
