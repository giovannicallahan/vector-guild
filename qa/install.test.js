/* Install from the website (docs/INSTALL.md): the manifest and icons, the service worker (a complete offline copy
   answers without the network, a missing file only with the right bytes, all-or-nothing install 8 files at a time with one
   retry each, "Update now" only for the last open page, unchanged files copied from the previous release, one cache per release, precache list that matches the
   files in game/), and install.js (nothing on file://, the install button, the iPhone line, hidden once installed).
   Runs sw.js and install.js in a vm with small fakes; no browser. The worker's timers run 1000 times faster.
   Run: node qa/install.test.js (VERBOSE=1 lists each group). */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const game = path.resolve(__dirname, '../game');
const build = require('../tools/build-sw.js');
const read = f => fs.readFileSync(path.join(game, f), 'utf8');
let checks = 0;
const check = async (fn, label) => { await fn(); checks++; if (process.env.VERBOSE) console.log('ok -', label); };
const tick = () => new Promise(r => setImmediate(r));

const swSrc = read('sw.js'), installSrc = read('install.js');
const indexHtml = read('index.html'), realmHtml = read('realm.html');

/* ---------- fakes for the service worker ---------- */
/* opts: caches (name -> {key: response}), missing (404), dropped (the connection fails for that file every time),
   flaky (fails the first time only), delay (ms before every network answer, real time), slow (url -> ms),
   newer (the server has another release of that file), windows (addresses of the open pages), full (cache name, key -> true when a write finds no space), src (another sw.js text). The worker's own timers run 1000 times faster: its 3 s limit is 3 ms here. */
const SW_SPEED = 1000;
function makeSw(opts) {
  opts = opts || {};
  const stores = new Map(Object.entries(opts.caches || {}).map(([k, v]) => [k, new Map(Object.entries(v))]));
  const net = { online: true, log: [], missing: new Set(opts.missing || []), dropped: new Set(opts.dropped || []), flaky: new Set(opts.flaky || []),
    delay: opts.delay || 0, slow: new Map(Object.entries(opts.slow || {})), inflight: 0, maxInflight: 0, tries: new Map(),
    newer: new Set(opts.newer || []), updates: 0 };
  const response = (url, body) => ({ ok: true, type: 'basic', url, body, clone() { return response(url, body); }, text: async () => body, arrayBuffer: async () => url });
  /* Stands in for SHA-256: the hash that HASHES lists for that address, or another one when the server has a newer file. */
  const digest = async (name, url) => { const hash = net.newer.has(url) ? 'ffffffffffff' : sandbox.HASH[url.slice(BASE.length)] || 'eeeeeeeeeeee'; return Uint8Array.from(Buffer.from(hash.padEnd(64, '0'), 'hex')).buffer; };
  const cacheApi = name => ({
    put: async (key, res) => { if (net.full(name, key)) throw Object.assign(new Error('no space'), { name: 'QuotaExceededError' }); net.puts.push(name); if (stores.has(name)) stores.get(name).set(typeof key === 'string' ? key : key.url, res); },
    match: async key => (stores.get(name) || new Map()).get(typeof key === 'string' ? key : key.url),
    keys: async () => [...(stores.get(name) || new Map()).keys()].map(url => ({ url })),
    delete: async key => (stores.get(name) || new Map()).delete(key),
  });
  net.puts = []; net.full = opts.full || (() => false);
  const handlers = {}, state = { skipped: false, claimed: false, told: [] };
  const self = {
    location: { href: 'https://site.example/vector-guild/sw.js', origin: 'https://site.example' },
    addEventListener: (t, f) => { const had = handlers[t]; handlers[t] = had ? e => { had(e); f(e); } : f; },
    skipWaiting: async () => { state.skipped = true; },
    clients: { claim: async () => { state.claimed = true; }, matchAll: async () => (opts.windows || []).map(url => ({ url, postMessage: m => state.told.push([url, m]) })) },
    crypto: { subtle: { digest } },
    registration: { update: async () => { net.updates++; } },
  };
  const sandbox = {
    self, URL, Promise, AbortController,
    /* Like the real one: a Request (or anything with a url) is copied, then init overrides. */
    Request: function (input, init) { if (input && typeof input === 'object') Object.assign(this, input); else { this.url = input; this.method = 'GET'; } Object.assign(this, init); },
    Response: function (body) { this.ok = true; this.body = body; this.text = async () => body; },
    setTimeout: (fn, ms) => setTimeout(fn, (ms || 0) / SW_SPEED),
    clearTimeout: id => clearTimeout(id),
    caches: {
      open: async name => { if (!stores.has(name)) stores.set(name, new Map()); return cacheApi(name); },
      has: async name => stores.has(name),
      keys: async () => [...stores.keys()],
      delete: async name => stores.delete(name),
    },
    fetch: async req => {
      const url = typeof req === 'string' ? req : req.url;
      net.log.push({ url, cache: req.cache, mode: req.mode });
      net.tries.set(url, (net.tries.get(url) || 0) + 1);
      net.inflight++; net.maxInflight = Math.max(net.maxInflight, net.inflight);
      try {
        const ms = net.slow.has(url) ? net.slow.get(url) : net.delay;
        await (ms ? new Promise(r => setTimeout(r, ms)) : new Promise(r => setImmediate(r)));
        if (!net.online || net.dropped.has(url)) throw new TypeError('offline');
        if (net.flaky.has(url) && net.tries.get(url) === 1) throw new TypeError('connection reset');
        if (net.missing.has(url)) return { ok: false, status: 404, type: 'basic', clone() { return this; } };
        return response(url, 'net:' + url);
      } finally { net.inflight--; }
    },
  };
  vm.runInNewContext(opts.src || swSrc, sandbox);
  const lifecycle = async type => { const waits = []; handlers[type]({ waitUntil: p => waits.push(p) }); await Promise.all(waits); };
  const request = async (url, init) => {
    const waits = []; let answer;
    init = init || {};
    handlers.fetch({ request: Object.assign({ url, method: 'GET', mode: 'no-cors' }, init), clientId: init.clientId || '', resultingClientId: init.resultingClientId || '',
      respondWith: p => { answer = p; }, waitUntil: p => waits.push(p) });
    if (answer === undefined) return { handled: false };
    let res, err;
    try { res = await answer; } catch (e) { err = e; }
    await Promise.all(waits);
    return { handled: true, res, err };
  };
  const message = async data => {
    const waits = [], replies = [];
    handlers.message({ data, ports: [{ postMessage: m => replies.push(m) }], waitUntil: p => waits.push(p) });
    await Promise.all(waits);
    return replies.at(-1);
  };
  return { stores, net, state, sandbox, lifecycle, request, message };
}
const BASE = 'https://site.example/vector-guild/';

/* ---------- fakes for install.js ---------- */
function makeEl(tag) {
  const el = {
    tagName: String(tag).toUpperCase(), children: [], parentNode: null, attrs: {}, style: {}, className: '', id: '', textContent: '', listeners: {},
    get childNodes() { return el.children; }, get firstChild() { return el.children[0] || null; },
    appendChild(c) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = el; el.children.push(c); el.changed(); return c; },
    removeChild(c) { const i = el.children.indexOf(c); if (i >= 0) el.children.splice(i, 1); c.parentNode = null; el.changed(); return c; },
    setAttribute(k, v) { el.attrs[k] = String(v); }, getAttribute(k) { return k in el.attrs ? el.attrs[k] : null; },
    addEventListener(t, f) { (el.listeners[t] = el.listeners[t] || []).push(f); },
    contains(o) { for (let n = o; n; n = n.parentNode) if (n === el) return true; return false; },
    all() { return el.children.reduce((a, c) => a.concat(c, c.all()), []); },
    querySelector(sel) {
      const m = /^\.([\w-]+)$/.exec(sel);
      return (m ? el.all().find(n => n.className.split(/\s+/).includes(m[1])) : null) || null;
    },
    changed() { for (let n = el; n; n = n.parentNode) if (n.onChange) n.onChange(); },
  };
  return el;
}
function makePage(o) {
  o = Object.assign({ protocol: 'https:', hostname: 'site.example', ua: 'Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36', home: true, foot: true, standalone: false, sw: true }, o);
  const head = makeEl('head'), home = o.home ? makeEl('div') : null, winListeners = {}, registered = [], mqs = [];
  let page = null, observers = 0;
  const body = makeEl('body'), docListeners = {};
  const document = {
    readyState: 'complete', head, body, hidden: false,
    addEventListener: (t, f) => { docListeners[t] = f; },
    getElementById: id => (id === 'vg-home' ? home : null),
    createElement: makeEl,
    querySelector: sel => (/apple-touch-icon/.test(sel) ? head.children.find(n => n.rel === 'apple-touch-icon') || null :
      /offline\.css/.test(sel) ? head.children.find(n => n.href === 'offline.css') || null : null),
  };
  const navigator = { userAgent: o.ua, platform: o.platform || 'Linux armv8l', maxTouchPoints: o.touch || 0 };
  if (o.navStandalone) navigator.standalone = true;
  const workerEvents = {}, reloads = [];
  if (o.sw) navigator.serviceWorker = { controller: o.controller || null, register: f => { registered.push(f); return Promise.resolve(o.registration || {}); },
    addEventListener: (t, f) => { workerEvents[t] = f; } };
  const window = {
    document, navigator, location: { protocol: o.protocol, hostname: o.hostname, reload: () => reloads.push(1) }, innerHeight: 640, MessageChannel,
    addEventListener: (t, f) => { (winListeners[t] = winListeners[t] || []).push(f); },
    matchMedia: q => { const m = { media: q, matches: /standalone/.test(q) && o.standalone, addEventListener() {} }; mqs.push(m); return m; },
    MutationObserver: function (cb) { this.observe = target => { observers++; let queued = false; target.onChange = () => { if (queued) return; queued = true; Promise.resolve().then(() => { queued = false; cb(); }); }; }; },
  };
  window.window = window;
  const mountHome = () => { /* what shell/home.js builds: .vgh-page with (maybe) a footer of actions */
    if (page) home.removeChild(page);
    page = makeEl('div'); page.className = 'vgh-page';
    if (o.foot) { const f = makeEl('footer'); f.className = 'vgh-foot'; const b = makeEl('button'); b.textContent = 'Replay intro'; f.appendChild(b); page.appendChild(f); }
    home.appendChild(page);
  };
  const run = () => vm.runInNewContext(installSrc, { window, document, navigator, location: window.location, setTimeout: (f, ms) => setTimeout(f, ms / 100).unref(), Date: o.clock || Date });
  const fire = (t, e) => (winListeners[t] || []).forEach(f => f(e));
  const find = () => (home ? home.all().find(n => n.id === 'vg-install') || null : null);
  return { window, head, home, registered, reloads, body, document, workerEvents, docListeners, winListeners, mountHome, run, fire, find, o, get observers() { return observers; } };
}
const promptEvent = outcome => { const e = { prevented: false, prompted: 0, preventDefault() { e.prevented = true; }, prompt() { e.prompted++; }, userChoice: Promise.resolve({ outcome }) }; return e; };
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

(async () => {
  await check(() => {
    const m = JSON.parse(read('manifest.webmanifest'));
    assert.equal(m.name, 'Mira’s Cosmos');
    assert.equal(m.start_url, './index.html');
    assert.equal(m.scope, './');
    assert.equal(m.display, 'standalone');
    /* Dark colours that match the game: --void in shell/shell.css and the home page theme-color. */
    const voidColor = /--void:(#[0-9a-f]{6})/.exec(read('shell/shell.css'))[1];
    assert.equal(m.background_color, voidColor);
    assert.equal(m.theme_color, voidColor);
    assert.ok(indexHtml.includes('<meta name="theme-color" content="' + voidColor + '">'));
    const sizeOf = f => { const b = fs.readFileSync(path.join(game, f)); assert.equal(b.subarray(1, 4).toString('latin1'), 'PNG', f); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
    for (const i of m.icons) { assert.ok(!/^(\/|[a-z]+:)/i.test(i.src), 'relative icon path'); assert.equal(i.type, 'image/png'); assert.equal(sizeOf(i.src), i.sizes, i.src); }
    const has = (size, purpose) => m.icons.some(i => i.sizes === size && i.purpose === purpose);
    assert.ok(has('192x192', 'any') && has('512x512', 'any') && has('512x512', 'maskable'));
    assert.equal(sizeOf('icons/icon-180.png'), '180x180');
  }, 'manifest: name, relative start and scope, standalone, dark colours, icons that exist at the stated size');

  await check(() => {
    for (const [name, html] of [['index.html', indexHtml], ['realm.html', realmHtml]]) {
      assert.equal((html.match(/<link rel="manifest" href="manifest\.webmanifest">/g) || []).length, 1, name + ' manifest link');
      assert.equal((html.match(/rel="manifest"/g) || []).length, 1, name);
      assert.equal((html.match(/<meta name="theme-color"/g) || []).length, 1, name + ' theme-color');
      assert.equal((html.match(/<script src="install\.js"><\/script>/g) || []).length, 1, name + ' script');
      assert.ok(html.indexOf('<script src="install.js">') > html.lastIndexOf('</dialog>'), name + ': install.js loads at the end of the body');
      assert.ok(!/type="module"/.test(html), name);
    }
    for (const [name, src] of [['sw.js', swSrc], ['install.js', installSrc]]) {
      assert.ok(!/^\s*(import|export)\s/m.test(src), name + ' is a classic script');
      new vm.Script(src, { filename: name });
    }
    assert.ok(!/\bfetch\s*\(/.test(installSrc) && !/XMLHttpRequest/.test(installSrc), 'install.js makes no requests of its own');
  }, 'pages: one manifest link, one theme-color and one classic install.js tag each');

  await check(() => {
    const want = build.expected(swSrc);
    assert.ok(swSrc === want.src, 'game/sw.js is stale (a file under game/ was added, removed or changed). Run: node tools/build-sw.js');
    const sw = makeSw(), files = [...sw.sandbox.FILES];
    assert.deepEqual(files, build.listFiles(), 'precache list = the files in game/');
    assert.equal(sw.sandbox.VERSION, want.version);
    assert.equal(sw.sandbox.CACHE, 'mathcosmos-' + want.version);
    assert.ok(/^[0-9a-f]{12}$/.test(want.version));
    for (const f of files) assert.ok(fs.statSync(path.join(game, f)).isFile(), f);
    for (const gone of ['home-preview.html', 'collection/preview.html', 'sw.js']) assert.ok(!files.includes(gone), gone + ' is not precached');
    for (const need of ['index.html', 'realm.html', 'install.js', 'manifest.webmanifest', 'icons/icon-192.png', 'app.js', 'save-store.js', 'realms/packs.js', 'shell/home.js', 'shell/vendor/three.min.js']) assert.ok(files.includes(need), need + ' is precached');
    assert.ok(files.every(f => !f.startsWith('/') && !f.includes('..') && !/(^|\/)\./.test(f)), 'relative paths, no dot files');
    /* Every script and stylesheet a pack can ask for is in the list. */
    const win = {}; vm.runInNewContext(read('realms/packs.js'), { window: win });
    const wanted = [];
    for (const id of Object.keys(win.VG_PACKS)) { const p = win.VG_PACKS[id]; wanted.push(...(p.scripts || []), ...(p.styles || [])); }
    const shared = win.VG_REALM_SHARED || {};
    wanted.push(...(shared.styles || []), ...(shared.before || []), ...(shared.after || []));
    assert.ok(wanted.length > 20);
    for (const f of wanted) assert.ok(files.includes(f), f + ' (asked for by a pack) is precached');
  }, 'precache list and cache version match the files in game/ today');

  const DONE = BASE + 'precache-complete';
  const rejects = async (p, label) => { let failed = false; try { await p; } catch (e) { failed = true; } assert.ok(failed, label); };

  await check(async () => {
    const old = () => ({ 'mathcosmos-old': { [BASE + 'index.html']: { body: 'old' }, [DONE]: { body: 'old' } }, 'someone-else': {} });
    const sw = makeSw({ caches: old() });
    const cacheName = sw.sandbox.CACHE, files = sw.sandbox.FILES, core = sw.sandbox.CORE;
    await sw.lifecycle('install');
    const store = sw.stores.get(cacheName);
    assert.equal(store.size, core.length + 1, 'every core file, and the entry that marks the cache complete');
    assert.ok(core.length > 1000 && core.length < files.length, 'the packs wait for a click');
    for (const f of core) assert.ok(store.has(BASE + f), f);
    const done = JSON.parse(store.get(DONE).body), hashes = build.hashesOf(files);
    assert.equal(done.version, sw.sandbox.VERSION, 'the complete mark names the release');
    assert.deepEqual(Object.keys(done.hashes), [...files], 'and lists every file with its hash');
    files.forEach((f, i) => assert.equal(done.hashes[f], hashes[i], f));
    assert.equal([...store.keys()].pop(), DONE, 'the complete mark is written last');
    assert.ok(sw.net.log.every(r => r.cache === 'reload'), 'precache skips the browser cache');
    assert.ok(sw.stores.has('mathcosmos-old'), 'installing deletes nothing');
    assert.equal(sw.state.skipped, false, 'no skipWaiting: an open page keeps the release it was loaded with');
    /* Only the player's "Update now" may ask for it (tested below), never the install. */
    assert.equal(swSrc.replace(/\/\*[\s\S]*?\*\//g, '').match(/skipWaiting/g).length, 1);
    await sw.lifecycle('activate');
    assert.equal(sw.state.claimed, true);
    assert.deepEqual([...sw.stores.keys()].sort(), [cacheName, 'someone-else'].sort(), 'old MathCosmos caches go, others stay');

    /* One file fails (a 404, or the connection drops): the install fails, the half-filled cache goes, the old one stays. */
    for (const o of [{ missing: [BASE + 'realms/la/practice-1.js'] }, { dropped: [BASE + 'mira.jpg'] }]) {
      const bad = makeSw(Object.assign({ caches: old() }, o));
      await rejects(bad.lifecycle('install'), 'the install is rejected');
      assert.deepEqual([...bad.stores.keys()].sort(), ['mathcosmos-old', 'someone-else'], 'no incomplete cache is left behind');
      assert.equal(bad.stores.get('mathcosmos-old').get(BASE + 'index.html').body, 'old');
      /* Even if such a worker were activated, it deletes nothing and serves nothing from a cache that is not complete. */
      await bad.lifecycle('activate');
      assert.ok(bad.stores.has('mathcosmos-old'), 'activate without a complete cache keeps the old one');
      bad.stores.set(bad.sandbox.CACHE, new Map([[BASE + 'app.js', { body: 'partial' }]]));
      await bad.lifecycle('activate');
      assert.ok(bad.stores.has('mathcosmos-old'));
      bad.net.online = false;
      const r = await bad.request(BASE + 'app.js');
      assert.ok(r.err instanceof TypeError && !r.res, 'an incomplete cache never answers');
    }
    /* The same release installed again (only sw.js changed) and failing: the complete cache in use is kept. */
    const same = makeSw({ missing: [BASE + 'app.js'] });
    same.stores.set(same.sandbox.CACHE, new Map([[BASE + 'app.js', { body: 'good' }], [DONE, { body: 'x' }]]));
    await rejects(same.lifecycle('install'), 'rejected');
    assert.equal(same.stores.get(same.sandbox.CACHE).get(BASE + 'app.js').body, 'good');
  }, 'service worker install is all or nothing; activate deletes old caches only when the new one is complete');

  await check(async () => {
    const sw = makeSw();
    await sw.lifecycle('install'); await sw.lifecycle('activate');
    const store = sw.stores.get(sw.sandbox.CACHE), frozen = () => JSON.stringify([...store].map(([k, v]) => [k, v.body]));
    store.set(BASE + 'app.js', { url: BASE + 'app.js', body: 'release copy' });
    const before = frozen(); sw.net.puts.length = 0;
    for (const online of [true, false]) {
      sw.net.online = online; sw.net.log.length = 0;
      /* Every file and page of the release comes from the copy, online or not, without one request. */
      let r = await sw.request(BASE + 'app.js');
      assert.equal(r.res.body, 'release copy');
      r = await sw.request(BASE + 'realm.html?realm=la', { mode: 'navigate' });
      assert.equal(r.res.url, BASE + 'realm.html', 'realm.html for any realm: the query is not part of the key');
      r = await sw.request(BASE, { mode: 'navigate' });
      assert.equal(r.res.url, BASE + 'index.html', 'the folder address is the home page');
      assert.deepEqual(sw.net.log, [], 'zero network, ' + (online ? 'online' : 'offline'));
    }
    /* Not a file of this release: the server answers, a 404 too, and nothing is kept. */
    sw.net.online = true;
    let r = await sw.request(BASE + 'voice/la/q01.m4a');
    assert.equal(r.res.body, 'net:' + BASE + 'voice/la/q01.m4a');
    sw.net.missing.add(BASE + 'nope.html');
    r = await sw.request(BASE + 'nope.html', { mode: 'navigate' });
    assert.equal(r.res.status, 404);
    assert.deepEqual(sw.net.log.map(x => x.cache), ['no-cache', 'no-cache']);
    /* Not ours: other sites, and anything that is not a GET. */
    assert.equal((await sw.request('https://other.example/x.js')).handled, false);
    assert.equal((await sw.request(BASE + 'app.js', { method: 'POST' })).handled, false);
    assert.equal((await sw.request('not a url')).handled, false);
    assert.equal(frozen(), before, 'nothing is written into the cache while the game runs');
    assert.deepEqual(sw.net.puts, []);
    assert.deepEqual([...sw.stores.keys()], [sw.sandbox.CACHE]);
    /* Offline, an unknown page is the home page and an unknown file is the plain network error. */
    sw.net.online = false;
    r = await sw.request(BASE + 'nope.html', { mode: 'navigate' });
    assert.equal(r.res.url, BASE + 'index.html');
    r = await sw.request(BASE + 'realms/la/practice-99.js');
    assert.ok(r.handled && r.err instanceof TypeError && !r.res);
    r = await sw.request(DONE);
    assert.ok(r.err instanceof TypeError, 'the complete mark is not a file');
    /* The browser threw the cache away: the page gets the plain network error, as without a worker. */
    sw.stores.clear();
    r = await sw.request(BASE + 'app.js');
    assert.ok(r.err instanceof TypeError && !r.res);
    assert.equal(sw.stores.size, 0, 'looking does not create a cache');
  }, 'service worker fetch: a complete copy answers without the network, and is never written at run time');

  await check(async () => {
    const sw = makeSw();
    await sw.lifecycle('install'); await sw.lifecycle('activate');
    const store = sw.stores.get(sw.sandbox.CACHE);
    /* The server has published the next release. The open page keeps getting this one, whole. */
    for (const f of ['app.js', 'realm.html', 'mira.jpg']) sw.net.newer.add(BASE + f);
    for (const f of ['app.js', 'realm.html']) assert.equal((await sw.request(BASE + f)).res, store.get(BASE + f));
    /* A file the copy has lost: right bytes are passed on, bytes of the next release never are. */
    store.delete(BASE + 'app.js'); store.delete(BASE + 'feel.js');
    let r = await sw.request(BASE + 'feel.js');
    assert.equal(r.res.body, 'net:' + BASE + 'feel.js');
    assert.equal(sw.net.updates, 0);
    r = await sw.request(BASE + 'app.js');
    assert.ok(r.err && !r.res, 'refused');
    assert.equal(sw.net.updates, 1, 'and the browser looks for the new worker');
    assert.ok(!store.has(BASE + 'feel.js'), 'still nothing written at run time');
    /* An install that meets files of another release fails whole. */
    const torn = makeSw({ newer: [BASE + 'app.js'] });
    await rejects(torn.lifecycle('install'), 'rejected');
    assert.equal(torn.stores.size, 0);
  }, 'two releases never mix: a file with other bytes is refused, in a page and in an install');

  await check(async () => {
    const page = BASE + 'learn.html#map';
    let sw = makeSw({ windows: [page, 'https://site.example/another-game/'] });
    assert.deepEqual({ ...await sw.message({ type: 'use-update' }) }, { others: 0 });
    assert.equal(sw.state.skipped, true, 'the only page of the game: the new worker takes over');
    sw = makeSw({ windows: [page, BASE + 'realm.html', BASE] });
    assert.deepEqual({ ...await sw.message({ type: 'use-update' }) }, { others: 2 });
    assert.equal(sw.state.skipped, false, 'another open page keeps its release');
    assert.equal(await sw.message({ type: 'something else' }), undefined);
    assert.equal(sw.state.skipped, false);
  }, '"Update now" is refused while another page of the game is open');

  await check(async () => {
    const { FILES: files, CORE: core } = makeSw().sandbox, hashes = build.hashesOf(files);
    assert.equal(makeSw().sandbox.PARALLEL, 8);
    /* 8 downloads at a time at most (not 600 at once), and more than one. */
    const sw = makeSw();
    await sw.lifecycle('install');
    assert.ok(sw.net.maxInflight <= 8 && sw.net.maxInflight >= 4, 'downloads in batches of 8 (saw ' + sw.net.maxInflight + ' at once)');
    assert.equal(sw.net.log.length, core.length, 'one download per core file');
    /* A file whose connection drops once is tried again and the install succeeds; one that fails twice fails it. */
    const flaky = BASE + 'realms/la/practice-1.js';
    const once = makeSw({ flaky: [flaky] });
    await once.lifecycle('install');
    assert.equal(once.net.tries.get(flaky), 2, 'tried once more');
    assert.ok(once.stores.get(once.sandbox.CACHE).get(DONE), 'and the cache is complete');
    const twice = makeSw({ dropped: [flaky] });
    await rejects(twice.lifecycle('install'), 'a file that fails twice fails the install');
    assert.equal(twice.net.tries.get(flaky), 2, 'two tries, no more');
    assert.ok(twice.net.log.length < core.length, 'the other workers stop taking files once one has failed for good');
    /* An update copies every file whose hash is unchanged from the previous complete release and downloads the rest. */
    const prevName = 'mathcosmos-aaaaaaaaaaaa', prevHashes = {};
    files.forEach((f, i) => { prevHashes[f] = hashes[i]; });
    prevHashes['app.js'] = '000000000000';                    /* app.js changed in this release */
    delete prevHashes['tune.js'];                             /* a file that is new in this release */
    const mark = JSON.stringify({ version: 'aaaaaaaaaaaa', hashes: prevHashes });
    const prev = { [DONE]: { body: mark, text: async () => mark } };
    for (const f of files) prev[BASE + f] = { url: BASE + f, body: 'old:' + f };
    const up = makeSw({ caches: { [prevName]: prev } });
    await up.lifecycle('install');
    const got = up.stores.get(up.sandbox.CACHE), fetched = up.net.log.map(r => r.url).sort();
    const want = [BASE + 'app.js'].concat(files.includes('tune.js') ? [BASE + 'tune.js'] : []).sort();
    assert.deepEqual(fetched, want, 'only the changed and the new file are downloaded');
    assert.equal(got.get(BASE + 'app.js').body, 'net:' + BASE + 'app.js');
    assert.equal(got.get(BASE + 'index.html').body, 'old:index.html', 'an unchanged file is copied');
    assert.equal(got.size, files.length + 1);
    assert.ok(up.stores.has(prevName), 'the previous release stays until activate');
    await up.lifecycle('activate');
    assert.deepEqual([...up.stores.keys()], [up.sandbox.CACHE]);
    /* A previous cache that never completed (no mark), or a mark without hashes (a 4.3 cache): everything is downloaded. */
    for (const old of [null, { body: 'old', text: async () => 'old' }]) {
      const c = Object.assign({}, prev); if (old) c[DONE] = old; else delete c[DONE];
      const full = makeSw({ caches: { [prevName]: c } });
      await full.lifecycle('install');
      assert.equal(full.net.log.length, core.length, 'nothing copied from ' + (old ? 'a cache without hashes' : 'an incomplete cache'));
    }
  }, 'service worker install: 8 files at a time, one retry per file, an update downloads only what changed');

  await check(async () => {
    assert.equal(makeSw().sandbox.TIMEOUT, 3000, 'an unknown page gets 3 s');
    /* No complete copy: network first and revalidated, so the browser's 10-minute HTTP cache never mixes two releases. */
    let sw = makeSw({ newer: [BASE + 'app.js'] });
    let r = await sw.request(BASE + 'app.js');
    assert.equal(r.res.body, 'net:' + BASE + 'app.js', 'whatever release the server has');
    await sw.request(BASE + 'realm.html?realm=la', { mode: 'navigate' });
    assert.deepEqual(sw.net.log.map(x => x.cache), ['no-cache', 'no-cache'], 'cache: no-cache on files and on pages');
    /* A weak signal and an address this release does not have: the home page answers after the time limit. */
    sw = makeSw();
    await sw.lifecycle('install'); await sw.lifecycle('activate');
    sw.net.delay = 80;
    const t0 = Date.now();
    r = await sw.request(BASE + 'old-page.html', { mode: 'navigate' });
    assert.equal(r.res.url, BASE + 'index.html');
    assert.ok(Date.now() - t0 < 60, 'without waiting for the slow network');
    /* A file is waited for: another file in its place would be wrong. */
    r = await sw.request(BASE + 'realms/la/practice-99.js');
    assert.equal(r.res.body, 'net:' + BASE + 'realms/la/practice-99.js');
    /* Mira's clips (byte ranges, audio) are left to the browser. */
    const range = { get: k => (String(k).toLowerCase() === 'range' ? 'bytes=0-' : null) };
    assert.equal((await sw.request(BASE + 'voice/found/q01.m4a', { headers: range })).handled, false);
    assert.equal((await sw.request(BASE + 'voice/found/q01.m4a', { destination: 'audio' })).handled, false);
  }, 'service worker fetch: without a complete copy the network answers, revalidated');

  /* ---------- the core and the packs ---------- */
  await check(() => {
    const { FILES: files, HASHES: hashes, CORE: core, CORE_BYTES: coreBytes, packs } = makeSw().sandbox;
    assert.equal(hashes.length, files.length);
    const size = f => fs.statSync(path.join(game, f)).size, seen = new Set(core);
    assert.equal(coreBytes, core.reduce((n, f) => n + size(f), 0));
    for (const p of packs) {
      assert.ok(p.title && p.files.length, p.id);
      assert.equal(p.bytes, p.files.reduce((n, f) => n + size(f), 0), p.id + ' size');
      assert.deepEqual([...p.sizes], [...p.files].map(size), p.id);
      for (const f of p.files) { assert.ok(!seen.has(f), f + ' is in one place only'); seen.add(f); }
    }
    assert.equal(seen.size, files.length, 'the core and the packs together are the release');
    /* The core opens every page: no code, page, style, font or data file waits in a pack, nor a picture a style needs. */
    for (const p of packs) for (const f of p.files) assert.ok(/\.(mp3|mp4|m4a|webp|jpg)$/.test(f), f);
    const css = files.filter(f => f.endsWith('.css'));
    for (const f of css) for (const [, u] of read(f).matchAll(/url\(["']?([^"')#?]+)/g)) {
      const at = path.posix.join(path.posix.dirname(f), u);
      if (files.includes(at)) assert.ok(core.includes(at), at + ' is used by ' + f);
    }
    /* Each pack has its sentence: named in LINES, or a universe with the common one. */
    const lines = read('offline.js');
    for (const p of packs) assert.ok(/^U\d\d$/.test(p.id) || new RegExp('^  ' + p.id + ':', 'm').test(lines), p.id);
  }, 'the core and the packs share no file, make up the release, and state their real sizes');

  const small = 'U12', packIn = (state, id = small) => state.packs.find(p => p.id === id);
  const installed = async o => { const sw = makeSw(o); await sw.lifecycle('install'); await sw.lifecycle('activate'); sw.net.log.length = 0; return sw; };
  const fill = async (sw, id = small) => { let s, k = 0; do { s = await sw.message({ type: 'pack-step', id }); assert.ok(++k < 200, 'the download gets nowhere: ' + s.error); } while (!packIn(s, id).done && !s.error && !s.halted); return s; };

  await check(async () => {
    const sw = await installed(), store = sw.stores.get(sw.sandbox.CACHE), pack = sw.sandbox.packs.find(p => p.id === small);
    let s = await sw.message({ type: 'offline-status' });
    assert.equal(s.core.ready, true); assert.equal(s.core.held, s.core.files);
    assert.ok(s.packs.every(p => p.have === 0 && !p.done), 'nothing downloaded without a click');
    /* One step, then a pause: what is there stays, and a step that was already on its way does nothing. */
    s = await sw.message({ type: 'pack-step', id: small, start: true });
    const part = store.size - sw.sandbox.CORE.length - 1;
    assert.ok(part > 0 && part < pack.files.length, 'a step is a part (' + part + ')');
    assert.ok(packIn(s).have > 0 && !packIn(s).done);
    await sw.message({ type: 'pack-stop', id: small });
    s = await sw.message({ type: 'pack-step', id: small });
    assert.equal(s.halted, true); assert.equal(store.size - sw.sandbox.CORE.length - 1, part);
    /* A new worker (the browser stopped the old one) counts the files and downloads only the rest. */
    const later = makeSw(); later.stores.set(sw.sandbox.CACHE, store);
    s = await later.message({ type: 'pack-step', id: small, start: true });
    s = await fill(later);
    assert.equal(packIn(s).done, true); assert.equal(packIn(s).have, pack.bytes);
    assert.equal(later.net.log.length, pack.files.length - part, 'only the missing files');
    assert.ok(later.net.log.every(r => r.cache === 'reload'));
    later.net.online = false;
    await later.request(BASE + pack.files[0]);
    assert.equal(later.net.log.length, pack.files.length - part, 'then served from the copy (played offline in qa/stem/offline-packs.cjs)');
    later.net.online = true;
    /* Two tabs ask for the same step: it is done once. */
    const twin = await installed();
    await Promise.all([1, 2].map(() => twin.message({ type: 'pack-step', id: small, start: true })));
    assert.equal(new Set(twin.net.log.map(r => r.url)).size, twin.net.log.length);
    /* Delete removes this pack only, also from a release that waits. */
    await later.message({ type: 'pack-step', id: 'U08', start: true });
    const others = [...store.keys()].filter(k => !pack.files.includes(k.slice(BASE.length)));
    later.stores.set('mathcosmos-waiting', new Map([[BASE + pack.files[0], {}], [BASE + 'app.js', {}]]));
    later.stores.set('someone-else', new Map([[BASE + pack.files[0], {}]]));
    s = await later.message({ type: 'pack-delete', id: small });
    assert.equal(packIn(s).have, 0);
    assert.deepEqual([...store.keys()], others);
    assert.deepEqual([...later.stores.get('mathcosmos-waiting').keys()], [BASE + 'app.js']);
    assert.equal(later.stores.get('someone-else').size, 1);
  }, 'packs: download in steps, pause, go on after a restart, delete only that pack');

  await check(async () => {
    const pack = makeSw().sandbox.packs.find(p => p.id === small), at = f => BASE + f;
    /* No space: the worker says so and keeps what it has. */
    let room = 3, sw = await installed({ full: (name, key) => pack.files.includes(String(key).slice(BASE.length)) && room-- <= 0 });
    let s = await sw.message({ type: 'pack-step', id: small, start: true });
    assert.equal(s.error, 'space');
    assert.equal(sw.stores.get(sw.sandbox.CACHE).size, sw.sandbox.CORE.length + 1 + 3);
    room = 1e9;
    assert.equal(packIn(await fill(sw)).done, true, 'with space again, it goes on');
    /* The connection drops; the server has another release (other bytes, or the file is gone). */
    sw = await installed({ dropped: [at(pack.files[0])] });
    assert.equal((await sw.message({ type: 'pack-step', id: small, start: true })).error, 'offline');
    for (const o of [{ newer: [at(pack.files[0])] }, { missing: [at(pack.files[0])] }]) {
      sw = await installed(o);
      assert.equal((await sw.message({ type: 'pack-step', id: small, start: true })).error, 'changed');
      assert.ok(!sw.stores.get(sw.sandbox.CACHE).has(at(pack.files[0])), 'a wrong file is not kept');
      assert.equal(sw.net.updates, 1, 'the browser looks for the update');
    }
    /* No space for the core: the install fails whole and the open page is told once per try, with the size. */
    sw = makeSw({ windows: [BASE + 'learn.html', 'https://site.example/other/'], full: (name, key) => String(key).endsWith('/app.js') });
    await rejects(sw.lifecycle('install'), 'rejected');
    assert.equal(sw.stores.size, 0);
    assert.equal(sw.state.told.length, 1);
    assert.equal(sw.state.told[0][1].type, 'offline-space'); assert.equal(sw.state.told[0][1].bytes, sw.sandbox.CORE_BYTES);
    s = await sw.message({ type: 'pack-step', id: small, start: true });
    assert.equal(s.error, 'core', 'no pack without the core'); assert.equal(sw.stores.size, 0);
  }, 'packs: no space, no connection and a newer release each keep finished files and give the reason');

  await check(async () => {
    /* An R9 visitor holds the whole release in one cache. */
    const { FILES: files, packs, CORE: core } = makeSw().sandbox, hashes = {}, r9 = 'mathcosmos-c2ef38020fea';
    build.hashesOf(files).forEach((h, i) => { hashes[files[i]] = h; });
    const song = packs.find(p => p.id === 'music').files[0], film = packs.find(p => p.id === 'films').files[0];
    const old = (names, changed = []) => {
      const h = Object.assign({}, hashes); for (const f of changed) h[f] = '000000000000';
      const text = JSON.stringify({ version: 'c2ef38020fea', hashes: h }), c = { [DONE]: { body: text, text: async () => text } };
      for (const f of names) c[BASE + f] = { url: BASE + f, body: 'old:' + f };
      return { [r9]: c };
    };
    const changed = ['app.js', song, film];
    let sw = makeSw({ caches: old(files, changed) });
    await sw.lifecycle('install');
    let store = sw.stores.get(sw.sandbox.CACHE);
    assert.deepEqual(sw.net.log.map(r => r.url).sort(), changed.map(f => BASE + f).sort(), 'only changed files are downloaded');
    assert.equal(store.size, files.length + 1, 'and everything the visitor had is still there');
    await sw.lifecycle('activate');
    assert.deepEqual([...sw.stores.keys()], [sw.sandbox.CACHE]);
    assert.ok((await sw.message({ type: 'offline-status' })).packs.every(p => p.done));
    /* A changed pack file that cannot be downloaded leaves a gap, never the old bytes, and never fails the install. */
    sw = makeSw({ caches: old(files, changed), dropped: [BASE + song] });
    await sw.lifecycle('install');
    store = sw.stores.get(sw.sandbox.CACHE);
    assert.ok(store.has(DONE) && !store.has(BASE + song) && store.has(BASE + film));
    /* A visitor without packs gets none. */
    sw = makeSw({ caches: old(core) });
    await sw.lifecycle('install');
    assert.equal(sw.stores.get(sw.sandbox.CACHE).size, core.length + 1); assert.equal(sw.net.log.length, 0);
    /* No room for two copies: the core first, and the rest moves over one file at a time on activate. */
    let extra = 0;
    sw = makeSw({ caches: old(files), full: (name, key) => name !== r9 && sw.stores.has(r9) && !core.includes(String(key).slice(BASE.length)) &&
      String(key) !== DONE && files.length - (sw.stores.get(r9).size - 1) + 5 < ++extra });
    await sw.lifecycle('install');
    store = sw.stores.get(sw.sandbox.CACHE);
    assert.ok(store.has(DONE) && store.size < files.length, 'installed without all packs (' + store.size + ')');
    extra = 0; sw.net.full = () => false;
    /* A pack finished in the old release while the new one waited comes along too. */
    await sw.lifecycle('activate');
    assert.equal(store.size, files.length + 1); assert.equal(sw.net.log.length, 0, 'without a download');
    /* The browser closed during activate: it counts the worker as active and never asks again. Opening a page finishes. */
    const cut = async registration => {
      const up = makeSw({ caches: old(files) });
      await up.lifecycle('install');
      up.stores.set('mathcosmos-half', new Map([[BASE + 'app.js', { body: 'half' }]]));
      Object.assign(up.sandbox.self.registration, registration);
      await up.request(BASE + 'app.js');
      assert.ok(up.stores.has(r9), 'a script request cleans nothing');
      const page = await up.request(BASE + 'learn.html', { mode: 'navigate' });
      assert.ok(page.res && !page.err);
      assert.ok(up.stores.has('mathcosmos-half') && up.stores.has('someone-else') === old(files).hasOwnProperty('someone-else'), 'only a complete older copy goes');
      assert.equal(up.stores.get(up.sandbox.CACHE).size, files.length + 1, 'nothing the visitor had is lost');
      return up.stores.has(r9);
    };
    assert.equal(await cut({}), false, 'the older copy goes when the next page opens');
    assert.equal(await cut({ waiting: {} }), true, 'but not beside a newer release that waits');
    assert.equal(await cut({ installing: {} }), true, 'or installs');
    /* An install that the browser stopped halfway goes on with the files it has. */
    sw = makeSw();
    sw.stores.set(sw.sandbox.CACHE, new Map(core.slice(0, 1000).map(f => [BASE + f, { url: BASE + f }])));
    await sw.lifecycle('install');
    assert.equal(sw.net.log.length, core.length - 1000);
  }, 'an update keeps every pack file the visitor had: unchanged ones without a download');

  await check(async () => {
    /* Native packaged origins and unsupported protocols have no web installer. */
    for (const o of [{ protocol: 'file:', hostname: '' }, { protocol: 'https:', hostname: 'appassets.androidplatform.net' },
        { protocol: 'http:', hostname: 'site.example' }, { protocol: 'content:', hostname: '' }]) {
      const p = makePage(o); p.mountHome(); const before = p.home.all().length;
      p.run(); await tick();
      assert.deepEqual(p.registered, [], o.protocol);
      assert.deepEqual(Object.keys(p.winListeners), [], o.protocol);
      assert.equal(p.observers, 0);
      assert.equal(p.home.all().length, before);
      assert.equal(p.head.children.length, 0);
    }
    /* A bare window with almost nothing on it must not throw either. */
    vm.runInNewContext(installSrc, { window: {}, document: {} });
    vm.runInNewContext(installSrc, { window: { location: { protocol: 'file:' }, navigator: {} }, document: {} });
    vm.runInNewContext(installSrc, { window: { location: { protocol: 'https:', hostname: 'a.b' }, navigator: {}, addEventListener() {} }, document: { getElementById: () => null } });
  }, 'install.js does nothing on file:// and never throws');

  await check(async () => {
    for (const o of [{}, { protocol: 'http:', hostname: 'localhost' }, { protocol: 'http:', hostname: 'mc.localhost' }, { protocol: 'http:', hostname: '127.0.0.1' }]) {
      const p = makePage(o); p.mountHome(); p.run(); await tick();
      assert.deepEqual(p.registered, ['sw.js'], JSON.stringify(o));
    }
    /* realm.html has no home page: the worker is registered, nothing else happens. */
    const realm = makePage({ home: false }); realm.run();
    assert.deepEqual(realm.registered, ['sw.js']);
    assert.ok(!realm.winListeners.beforeinstallprompt);
    /* No service worker support: still no throw, and the button can still appear. */
    const none = makePage({ sw: false }); none.mountHome(); none.run();
    assert.deepEqual(none.registered, []);
    assert.ok(none.winListeners.beforeinstallprompt);
  }, 'service worker registered on https and localhost only');

  await check(async () => {
    const p = makePage({ registration: { active: {}, addEventListener() {}, update: async () => {} }, sw: true }); p.mountHome(); p.run(); await tick(); await tick();
    const link = () => p.home.all().filter(n => n.textContent === 'Offline and downloads');
    assert.equal(link().length, 1, 'the home page offers the panel');
    assert.deepEqual(link()[0].className.split(' '), ['vgh-quiet', 'vgh-action']);
    p.mountHome(); await tick(); await tick();
    assert.equal(link().length, 1, 'again after the home page is rebuilt');
    assert.ok(!p.head.children.some(n => n.src === 'offline.js'), 'the panel loads only on a click');
    link()[0].listeners.click[0]();
    assert.equal(p.head.children.filter(n => n.src === 'offline.js').length, 1);
    /* No space for the offline copy: one plain notice in a session. */
    const seen = {}; p.window.sessionStorage = { getItem: k => seen[k] || null, setItem: (k, v) => { seen[k] = v; } };
    for (let i = 0; i < 2; i++) p.workerEvents.message({ data: { type: 'offline-space', bytes: 85.2e6 } });
    const notes = p.body.all().filter(n => /needs about 86 MB/.test(n.textContent));
    assert.equal(notes.length, 1);
  }, 'install.js: the Offline panel opens from the home page, and a full device is said once');

  await check(async () => {
    const p = makePage(); p.mountHome(); p.run(); await tick();
    assert.equal(p.find(), null, 'no button until the browser offers an install');
    const ev = promptEvent('dismissed');
    p.fire('beforeinstallprompt', ev); await tick();
    assert.equal(ev.prevented, true);
    let b = p.find();
    assert.ok(b && b.tagName === 'BUTTON' && b.type === 'button');
    assert.equal(b.textContent, 'Install Mira’s Cosmos');
    assert.deepEqual(b.className.split(' '), ['vgh-quiet', 'vgh-action'], 'a quiet footer link like the other home footer actions (44px target)');
    assert.equal(b.parentNode.className, 'vgh-foot');
    assert.equal(b.parentNode.children.length, 2, 'added to the existing footer actions');
    /* The home page is rebuilt (Replay intro, coming back from a realm): the button comes back, once. */
    p.mountHome(); await tick(); await tick();
    assert.equal(p.home.all().filter(n => n.id === 'vg-install').length, 1);
    b = p.find();
    /* Tap: the prompt is shown once; dismissed means the button goes until the browser offers again. */
    b.listeners.click[0](); await tick();
    assert.equal(ev.prompted, 1);
    assert.equal(p.find(), null);
    const ev2 = promptEvent('accepted');
    p.fire('beforeinstallprompt', ev2); await tick();
    p.find().listeners.click[0](); await tick();
    assert.equal(ev2.prompted, 1);
    assert.equal(p.find(), null);
    p.fire('beforeinstallprompt', promptEvent('accepted')); await tick();
    assert.equal(p.find(), null, 'installed: stays hidden');

    /* appinstalled hides it too. */
    const q = makePage(); q.mountHome(); q.run();
    q.fire('beforeinstallprompt', promptEvent('accepted')); await tick();
    assert.ok(q.find());
    q.fire('appinstalled', {}); await tick();
    assert.equal(q.find(), null);

    /* A home page without footer actions gets a footer for the button, and loses it again with the button. */
    const bare = makePage({ foot: false }); bare.mountHome(); bare.run();
    bare.fire('beforeinstallprompt', promptEvent('dismissed')); await tick();
    assert.equal(bare.find().parentNode.className, 'vgh-foot');
    bare.find().listeners.click[0](); await tick();
    assert.equal(bare.home.querySelector('.vgh-foot'), null);

    /* install.js runs before the home page is mounted (the wormhole intro plays first). */
    const late = makePage(); late.run();
    late.fire('beforeinstallprompt', promptEvent('dismissed')); await tick();
    assert.equal(late.find(), null);
    late.mountHome(); await tick(); await tick();
    assert.ok(late.find());
  }, 'install button: shown on the prompt event, kept across home rebuilds, hidden after install');

  await check(async () => {
    const p = makePage({ standalone: true }); p.mountHome(); p.run();
    p.fire('beforeinstallprompt', promptEvent('accepted')); await tick();
    assert.equal(p.find(), null, 'already installed (display-mode: standalone)');
    const ios = makePage({ ua: IPHONE, platform: 'iPhone', navStandalone: true }); ios.mountHome(); ios.run(); await tick();
    assert.equal(ios.find(), null, 'already on the iPhone home screen');
  }, 'hidden when already installed');

  await check(async () => {
    const p = makePage({ ua: IPHONE, platform: 'iPhone', touch: 5 }); p.mountHome(); p.run(); await tick();
    const line = p.find();
    assert.ok(line && line.tagName === 'P');
    assert.equal(line.textContent, 'To install: Share, then Add to Home Screen');
    assert.ok(parseInt(/font-size:(\d+)px/.exec(line.style.cssText)[1], 10) >= 12);
    assert.equal(p.home.all().filter(n => n.id === 'vg-install').length, 1, 'one line');
    assert.equal(p.head.children.filter(n => n.rel === 'apple-touch-icon').length, 1);
    assert.equal(p.head.children[0].href, 'icons/icon-180.png');
    /* iPad that reports itself as a Mac. */
    const pad = makePage({ ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15', platform: 'MacIntel', touch: 5 });
    pad.mountHome(); pad.run(); await tick();
    assert.ok(pad.find());
    /* Not shown on a desktop Mac, on Android, or in another browser on iPhone. */
    for (const o of [{ ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15', platform: 'MacIntel', touch: 0 }, {}, { ua: IPHONE.replace('Version/18.0', 'CriOS/130.0'), platform: 'iPhone', touch: 5 }]) {
      const q = makePage(o); q.mountHome(); q.run(); await tick();
      assert.equal(q.find(), null, o.ua || 'android');
    }
  }, 'iPhone and iPad Safari: one line of instructions');

  await check(async () => {
    const texts = p => p.body.all().map(n => n.textContent).filter(Boolean);
    const press = (p, text) => p.body.all().find(n => n.textContent === text).listeners.click[0]();
    const settle = async () => { for (let i = 0; i < 6; i++) await new Promise(r => setTimeout(r, 2)); };
    /* A worker that answers "Update now" with the number of other pages; null never answers. */
    const worker = answer => ({ state: 'installed', asked: [], listeners: {}, addEventListener(t, f) { this.listeners[t] = f; },
      postMessage(m, ports) { this.asked.push(m.type); if (answer.others !== null) ports[0].postMessage({ others: answer.others }); ports[0].close(); } });
    const registration = o => Object.assign({ active: {}, waiting: null, installing: null, updates: 0, events: {},
      addEventListener(t, f) { this.events[t] = f; }, update() { this.updates++; return Promise.resolve(); } }, o);

    /* The first visit installs quietly: no notice, no update check. */
    const first = registration({ active: null, installing: worker({ others: 0 }) });
    let p = makePage({ home: false, registration: first }); p.run(); await settle();
    first.waiting = first.installing; first.waiting.listeners.statechange(); await settle();
    p.workerEvents.controllerchange(); await settle();
    assert.deepEqual([texts(p), first.updates, p.reloads.length], [[], 0, 0]);

    /* A return visit looks once, and again only when shown half an hour later. */
    let now = 1e12;
    const r = registration();
    p = makePage({ home: false, controller: {}, registration: r, clock: { now: () => now } }); p.run(); await settle();
    assert.equal(r.updates, 1);
    p.docListeners.visibilitychange(); assert.equal(r.updates, 1, 'throttled');
    now += 31 * 60000; p.document.hidden = true; p.docListeners.visibilitychange(); assert.equal(r.updates, 1, 'not while hidden');
    p.document.hidden = false; p.docListeners.visibilitychange(); assert.equal(r.updates, 2);

    /* The update arrives. The page says so and waits for the player. */
    const others = { others: 1 }, next = worker(others);
    r.installing = next; r.events.updatefound(); r.waiting = next; next.listeners.statechange(); await settle();
    assert.ok(texts(p).includes('Update ready'));
    const note = p.body.children[0];
    assert.equal(note.attrs.role, 'status');
    assert.equal(p.reloads.length, 0);
    press(p, 'Update now'); await settle();
    assert.ok(texts(p).includes('Close the other tab with this game, then update.'));
    p.workerEvents.controllerchange && assert.equal(p.reloads.length, 0);
    others.others = 0; press(p, 'Update now');
    /* The new worker can take over before its answer arrives. The page that asked still reloads, without a second click. */
    p.workerEvents.controllerchange(); assert.equal(p.reloads.length, 1, 'reloads even when the takeover comes first');
    p.reloads.length = 0; await settle();
    assert.equal(p.reloads.length, 0, 'not before the new worker has taken over');
    p.workerEvents.controllerchange(); assert.equal(p.reloads.length, 1);
    press(p, '×'); assert.equal(note.hidden, true);

    /* A page that did not ask is never reloaded. */
    p = makePage({ home: false, controller: {}, registration: registration() }); p.run(); await settle();
    p.workerEvents.controllerchange(); await settle();
    assert.equal(p.reloads.length, 0);
    assert.ok(texts(p).includes('Game updated'));
  }, 'update notice: offered when a new worker waits, reloads only the page that asked');

  console.log('install.test.js: ' + checks + ' groups passed');
})().catch(e => { console.error(e); process.exit(1); });
