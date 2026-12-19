/* The boot guard (game/boot-guard.js): a plain message instead of a blank screen.
   Runs the script in node:vm with a small page stand-in and a fake clock; no browser.
   What it guarantees:
     - a page that draws (realm #content filled, home body without vg-booting) never sees the message
     - a page that has not drawn: the message at load when something failed, else 4 s after load
     - "Still loading" after 20 s without load; either message goes away when the page draws after all
     - Reload, Home (not on the home page) and Close, 44 px or more; Close and Escape keep it away
     - an engine without optional chaining is asked to update at once; an unknown page is never touched
     - old JavaScript only (it must run where the game cannot), and it is the first script on both pages
   Run: node qa/boot-guard.test.js */
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const game = path.resolve(__dirname, '../game');
const SRC = fs.readFileSync(path.join(game, 'boot-guard.js'), 'utf8');
let checks = 0;
const test = (name, fn) => { try { fn(); checks++; if (process.env.VERBOSE) console.log('ok -', name); } catch (e) { e.message = name + ': ' + e.message; throw e; } };

function makeEl(tag) {
  const el = {
    tagName: String(tag).toUpperCase(), children: [], parentNode: null, attrs: {}, style: { cssText: '' }, id: '', className: '',
    textContent: '', listeners: {}, focused: false, type: '', href: '',
    appendChild(c) { c.parentNode = el; el.children.push(c); return c; },
    removeChild(c) { const i = el.children.indexOf(c); if (i >= 0) el.children.splice(i, 1); c.parentNode = null; return c; },
    setAttribute(k, v) { el.attrs[k] = String(v); }, getAttribute(k) { return k in el.attrs ? el.attrs[k] : null; },
    addEventListener(t, f) { (el.listeners[t] = el.listeners[t] || []).push(f); },
    focus() { el.focused = true; },
    all() { return el.children.reduce((a, c) => a.concat(c, c.all()), []); },
    text() { return [el.textContent].concat(el.children.map(c => c.text())).join(' '); },
  };
  return el;
}

/* kind: 'realm' (has #content), 'home' (has #vg-list, body.vg-booting), 'other'. */
function page(o) {
  o = Object.assign({ kind: 'realm', readyState: 'loading' }, o);
  let now = 0, seq = 0;
  const timers = [];
  const clock = {
    setTimeout(fn, ms) { const t = { id: ++seq, at: now + (ms || 0), fn, every: 0 }; timers.push(t); return t.id; },
    setInterval(fn, ms) { const t = { id: ++seq, at: now + ms, fn, every: ms }; timers.push(t); return t.id; },
    clearInterval(id) { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        timers.sort((a, b) => a.at - b.at || a.id - b.id);
        const t = timers[0];
        if (!t || t.at > end) break;
        now = t.at;
        if (t.every) t.at += t.every; else timers.shift();
        t.fn();
      }
      now = end;
    },
  };
  const body = makeEl('body'), html = makeEl('html'), content = makeEl('div'), list = makeEl('main');
  html.appendChild(body);
  const ids = {};
  if (o.kind === 'realm') { content.id = 'content'; ids.content = content; body.appendChild(content); }
  if (o.kind === 'home') { list.id = 'vg-list'; ids['vg-list'] = list; body.className = 'vg-booting'; body.appendChild(list); }
  const docListeners = {}, winListeners = {}, reloads = [];
  const document = {
    readyState: o.readyState, body, documentElement: html,
    getElementById: id => ids[id] || body.all().find(n => n.id === id) || null,
    createElement: makeEl,
    addEventListener: (t, f) => { (docListeners[t] = docListeners[t] || []).push(f); },
  };
  const window = {
    document, location: { reload: () => reloads.push(1) },
    addEventListener: (t, f) => { (winListeners[t] = winListeners[t] || []).push(f); },
  };
  window.window = window;
  if (o.pack !== undefined) window.VG_PACK_ID = o.pack;
  const sandbox = { window, document, setTimeout: clock.setTimeout, setInterval: clock.setInterval, clearInterval: clock.clearInterval, Date: { now: () => now } };
  if (o.Function) sandbox.Function = o.Function;
  vm.runInNewContext(SRC, sandbox);
  const fire = (t, e) => (winListeners[t] || []).forEach(f => f(e || {}));
  const overlay = () => body.children.find(n => n.id === 'vg-boot-guard') || null;
  return {
    window, document, body, content, clock, reloads, overlay, G: window.VGBootGuard, fire,
    load() { document.readyState = 'complete'; fire('load'); },
    ready() { (docListeners.DOMContentLoaded || []).forEach(f => f({})); },
    draw() { content.appendChild(makeEl('section')); body.className = ''; },
    buttons() { const n = overlay(); return n ? n.all().filter(x => x.tagName === 'BUTTON' || x.tagName === 'A') : []; },
    button(label) { return this.buttons().find(b => b.textContent === label) || null; },
  };
}

test('a realm page that draws never sees the message', () => {
  const p = page();
  p.draw(); p.load(); p.clock.advance(60000);
  assert.equal(p.overlay(), null);
  assert.equal(p.G.errors.length, 0);
});

test('a realm page that has not drawn: the message 4 s after load, with Reload, Home and Close', () => {
  const p = page();
  p.load(); p.clock.advance(3900);
  assert.equal(p.overlay(), null, 'not before 4 s');
  p.clock.advance(200);
  const o = p.overlay();
  assert.ok(o, 'shown at 4 s');
  assert.equal(o.attrs.role, 'alertdialog');
  assert.equal(o.attrs['aria-modal'], 'true');
  assert.match(o.text(), /Something went wrong/);
  assert.match(o.text(), /Reload to try again/);
  assert.doesNotMatch(o.text(), /OPERATION|CONSOLE|undefined|null/);
  assert.equal(p.document.getElementById(o.attrs['aria-labelledby']).textContent, 'Something went wrong');
  assert.deepEqual(p.buttons().map(b => b.textContent), ['Reload', 'Home', 'Close']);
  assert.equal(p.button('Home').href, 'index.html');
  assert.equal(p.button('Reload').focused, true, 'focus goes to Reload');
  for (const b of p.buttons()) assert.ok(parseInt(/min-height:(\d+)px/.exec(b.style.cssText)[1], 10) >= 44, b.textContent + ' is a 44 px target');
  const badge = o.all().find(n => n.textContent === '!');
  assert.equal(badge.attrs['aria-hidden'], 'true', 'the decoration is hidden from screen readers');
  p.button('Reload').listeners.click[0]();
  assert.equal(p.reloads.length, 1);
  assert.equal(o.all().some(n => n.tagName === 'DETAILS'), false, 'no details when nothing failed');
});

test('an error during load, or a script that failed to load: the message at load, with details', () => {
  const p = page();
  p.fire('error', { message: 'Uncaught TypeError: x is undefined', filename: 'file:///android_asset/game/app.js', lineno: 379 });
  p.load();
  const o = p.overlay();
  assert.ok(o, 'shown straight away');
  const det = o.all().find(n => n.tagName === 'DETAILS');
  assert.ok(det, 'details for a bug report');
  assert.match(det.text(), /x is undefined \(app\.js:379\)/);
  assert.equal(p.G.errors.length, 1);

  const q = page();
  q.window.VG_LOAD_FAILED = ['realms/la/practice-3.js'];
  q.load();
  assert.match(q.overlay().text(), /Could not load realms\/la\/practice-3\.js/);

  /* A broken script element, seen while capturing; an image that failed is not an error of the page. */
  const r = page();
  r.fire('error', { target: { tagName: 'IMG', src: 'mira.jpg' } });
  assert.equal(r.G.errors.length, 0);
  r.fire('error', { target: { tagName: 'SCRIPT', src: 'realms/found/gen-a.js' } });
  r.fire('unhandledrejection', { reason: new Error('nope') });
  assert.deepEqual(Array.from(r.G.errors, e => e.kind), ['load', 'promise']);
  r.draw(); r.load(); r.clock.advance(10000);
  assert.equal(r.overlay(), null, 'errors alone do not show it when the page drew');
});

test('the message goes by itself when the page draws after all', () => {
  const p = page();
  p.load(); p.clock.advance(4000);
  assert.ok(p.overlay());
  p.draw(); p.clock.advance(1000);
  assert.equal(p.overlay(), null);
});

test('Close and Escape keep it away', () => {
  const p = page();
  p.load(); p.clock.advance(4000);
  p.button('Close').listeners.click[0]();
  assert.equal(p.overlay(), null);
  p.G.show('error'); p.clock.advance(30000);
  assert.equal(p.overlay(), null, 'closed for this page');
  const q = page();
  q.load(); q.clock.advance(4000);
  q.overlay().listeners.keydown[0]({ key: 'Escape' });
  assert.equal(q.overlay(), null);
});

test('home page: waits for shell.js to drop vg-booting; no Home button on the home page', () => {
  const ok = page({ kind: 'home' });
  ok.draw(); ok.load(); ok.clock.advance(30000);
  assert.equal(ok.overlay(), null);
  const bad = page({ kind: 'home' });
  bad.load(); bad.clock.advance(4000);
  assert.ok(bad.overlay());
  assert.deepEqual(bad.buttons().map(b => b.textContent), ['Reload', 'Close']);
});

test('leaving the page, or an unknown realm on its way home, shows nothing', () => {
  const p = page();
  p.load(); p.fire('pagehide'); p.clock.advance(30000);
  assert.equal(p.overlay(), null);
  const q = page({ pack: null });
  q.load(); q.clock.advance(30000);
  assert.equal(q.overlay(), null);
  const other = page({ kind: 'other' });
  other.load(); other.clock.advance(30000);
  assert.equal(other.overlay(), null, 'a page the guard does not know is never touched');
});

test('still loading after 20 s: a calm message that goes once the page draws', () => {
  const p = page();
  p.clock.advance(19000);
  assert.equal(p.overlay(), null);
  p.clock.advance(1000);
  assert.match(p.overlay().text(), /Still loading/);
  assert.doesNotMatch(p.overlay().text(), /went wrong/);
  p.draw(); p.clock.advance(1000);
  assert.equal(p.overlay(), null, 'drawn: gone');
  /* Loaded late but never drawn: the slow message turns into the error. */
  const q = page();
  q.clock.advance(20000);
  assert.match(q.overlay().text(), /Still loading/);
  q.load();
  q.clock.advance(4000);
  assert.match(q.overlay().text(), /Something went wrong/);
  assert.equal(q.body.children.filter(n => n.id === 'vg-boot-guard').length, 1, 'one message at a time');
});

test('an engine without optional chaining is asked to update', () => {
  const old = function () { if (/\?\./.test(arguments[arguments.length - 1])) throw new SyntaxError('Unexpected token .'); return function () {}; };
  const p = page({ Function: old });
  p.ready();
  assert.match(p.overlay().text(), /Please update your browser/);
  assert.match(p.overlay().text(), /Android System WebView/);
  p.load(); p.draw(); p.clock.advance(30000);
  assert.match(p.overlay().text(), /Please update/, 'stays: the game cannot run');
  /* A page rule that forbids new Function is not an old engine. */
  const csp = function () { throw new EvalError('Refused to evaluate a string as JavaScript'); };
  const q = page({ Function: csp });
  q.ready(); q.draw(); q.load(); q.clock.advance(30000);
  assert.equal(q.overlay(), null);
});

test('never throws, even with almost nothing on the page, and runs once', () => {
  vm.runInNewContext(SRC, { window: {}, setTimeout() {}, setInterval() {}, clearInterval() {}, Date });
  vm.runInNewContext(SRC, { window: { document: {} }, setTimeout() {}, setInterval() {}, clearInterval() {}, Date });
  const w = { VGBootGuard: { mine: true } };
  vm.runInNewContext(SRC, { window: w, setTimeout() {}, Date });
  assert.deepEqual(w.VGBootGuard, { mine: true }, 'a second copy leaves the first alone');
});

test('old JavaScript only, and the first script on both pages', () => {
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/'(?:[^'\\]|\\.)*'/g, "''").replace(/"(?:[^"\\]|\\.)*"/g, '""');
  assert.doesNotMatch(code, /=>|`|\blet\s|\bconst\s|\bclass\s|\.\.\.|\?\./, 'ES5 syntax only');
  assert.doesNotMatch(SRC, /\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|^\s*(import|export)\s/m, 'no network, no storage, classic script');
  for (const f of ['index.html', 'realm.html']) {
    const html = fs.readFileSync(path.join(game, f), 'utf8'), head = html.slice(0, html.indexOf('</head>'));
    const first = /<script\b[^>]*>/.exec(html);
    assert.ok(first && /src="boot-guard\.js"/.test(first[0]), f + ': boot-guard.js is the first script');
    assert.ok(head.includes('<script src="boot-guard.js"></script>'), f + ': in the head');
    assert.equal((html.match(/boot-guard\.js/g) || []).length, 1, f + ': once');
  }
});

console.log(`boot-guard: ${checks} tests passed`);
