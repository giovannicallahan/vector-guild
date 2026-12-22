/* Boot guard: a plain message instead of a blank screen. Loaded first, in the <head> of index.html and realm.html.
   - Notes every error and failed promise while the page loads (window.VGBootGuard.errors).
   - When the page has loaded but its main content is not drawn, it shows "Something went wrong" with Reload and Home.
     It looks at load (at once when an error was noted) and again 4 s later. Drawn means: realm.html's #content has
     something in it (app.js renders it last); index.html's body has lost its vg-booting class (shell/shell.js).
   - Still loading after 20 s: a calmer "Still loading" with the same buttons. Either message goes away by itself
     when the page draws after all, and Close hides it.
   - A browser too old for the game (no optional chaining, which every game script uses; Android System WebView or
     Chrome older than 80) gets "Please update" straight away.
   Written in old JavaScript (ES5) on purpose, so that it runs where the game cannot. No network, no storage. */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : this;
  if (!root || root.VGBootGuard) return;
  var doc = root.document;
  var LOAD_WAIT = 4000, SLOW_WAIT = 20000, HEAL_POLL = 1000, HEAL_FOR = 60000;
  var G = root.VGBootGuard = { errors: [], shown: null, closed: false, leaving: false };

  function note(kind, message, source, line) {
    if (G.errors.length >= 20) return;
    G.errors.push({ kind: kind, message: String(message || 'Unknown error').slice(0, 300), source: source ? String(source).slice(0, 200) : '', line: line || 0 });
  }
  function on(target, type, fn, capture) { try { if (target && target.addEventListener) target.addEventListener(type, fn, !!capture); } catch (e) { } }

  on(root, 'error', function (e) {
    if (!e) return;
    var t = e.target;
    /* A script or stylesheet that failed to load (the error event of the element, seen while capturing). */
    if (t && t !== root && t.tagName) { if (/^(SCRIPT|LINK)$/.test(t.tagName)) {
        note('load', 'Could not load ' + (t.src || t.href || t.tagName), t.src || t.href, 0);
        /* A script written in the page that fails while the page is still being read is part of the game: the save
           must not be rewritten without it (app.js freezes all writes while VG_LOAD_FAILED has entries). */
        try {
          if (t.tagName === 'SCRIPT' && t.src && doc && doc.readyState === 'loading') {
            var failed = root.VG_LOAD_FAILED = root.VG_LOAD_FAILED || [];
            if (failed.indexOf(t.src) < 0) failed.push(t.src);
          }
        } catch (e2) { }
      }
      return; }
    note('error', e.message || (e.error && e.error.message), e.filename, e.lineno);
  }, true);
  on(root, 'unhandledrejection', function (e) {
    var r = e && e.reason;
    note('promise', r && r.message ? r.message : r, '', 0);
  });
  on(root, 'pagehide', function () { G.leaving = true; });
  on(root, 'pageshow', function () { G.leaving = false; });

  function byId(id) { try { return doc && doc.getElementById ? doc.getElementById(id) : null; } catch (e) { return null; } }
  function failedFiles() { var f = root.VG_LOAD_FAILED; return f && f.length ? f : []; }

  /* Has the page drawn its main content? An unknown page always counts as drawn: the guard never gets in its way. */
  function drawn() {
    try {
      if (root.VG_PACK_ID === null) return true;           /* realm.html is sending an unknown realm home */
      var content = byId('content');
      if (content) return !!((content.children && content.children.length) || /\S/.test(content.textContent || ''));
      if (byId('vg-list') && doc.body) return !/(^|\s)vg-booting(\s|$)/.test(doc.body.className || '');
      return true;
    } catch (e) { return true; }
  }
  G.drawn = drawn;

  function oldEngine() {
    /* Only a syntax error means an old engine; a page rule that forbids new Function (an EvalError) says nothing. */
    try { new Function('var a={};return a?.b?.c??1')(); return false; } catch (e) { return !!e && e.name === 'SyntaxError'; }
  }
  function onHome() { return !!byId('vg-list') && !byId('content'); }

  var TEXT = {
    error: { title: 'Something went wrong', body: 'The game did not start properly. Reload to try again. Your progress is saved on this device.' },
    slow: { title: 'Still loading', body: 'This is taking longer than usual. You can wait, reload, or go back to the home page.' },
    old: { title: 'Please update your browser', body: 'Mira’s Cosmos needs a newer browser engine. On Android, update "Android System WebView" (or Chrome) in the Play Store, then open the game again.' }
  };

  function el(tag, css, text) {
    var n = doc.createElement(tag);
    if (css) n.style.cssText = css;
    if (text != null) n.textContent = text;
    return n;
  }
  var BTN = 'display:inline-flex;align-items:center;justify-content:center;min-height:48px;min-width:96px;padding:0 20px;margin:6px 8px 0 0;border-radius:12px;font:700 17px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;text-decoration:none;box-sizing:border-box;';

  function hide() {
    if (!G.shown) return;
    try { if (G.shown.node.parentNode) G.shown.node.parentNode.removeChild(G.shown.node); } catch (e) { }
    G.shown = null;
  }

  /* kind: 'error', 'slow' or 'old'. A later kind replaces an earlier one, except that 'old' stays. */
  function show(kind) {
    if (G.closed || G.leaving || !doc || !doc.createElement) return;
    if (G.shown && (G.shown.kind === kind || G.shown.kind === 'old')) return;
    var host = doc.body || doc.documentElement;
    if (!host) return;
    hide();
    var t = TEXT[kind] || TEXT.error;
    var wrap = el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:rgba(6,14,17,.94);color:#f2fbf8;font:17px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;');
    wrap.id = 'vg-boot-guard';
    wrap.setAttribute('role', 'alertdialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'vg-boot-guard-title');
    wrap.setAttribute('aria-describedby', 'vg-boot-guard-text');
    var card = el('div', 'max-width:420px;width:100%;padding:24px;border-radius:18px;background:#132a30;border:2px solid #ffbf5e;box-shadow:0 18px 60px rgba(0,0,0,.5);box-sizing:border-box;');
    var badge = el('div', 'width:44px;height:44px;border-radius:50%;margin-bottom:12px;background:#ffbf5e;color:#1a1206;font:900 28px/44px system-ui,sans-serif;text-align:center;', '!');
    badge.setAttribute('aria-hidden', 'true');
    var h = el('h2', 'margin:0 0 8px;font:800 24px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;', t.title);
    h.id = 'vg-boot-guard-title';
    var p = el('p', 'margin:0 0 14px;color:#d6e7e2;', t.body);
    p.id = 'vg-boot-guard-text';
    var row = el('div', 'display:flex;flex-wrap:wrap;align-items:center;');
    var reload = el('button', BTN + 'border:0;background:#ffbf5e;color:#1a1206;', 'Reload');
    reload.type = 'button';
    on(reload, 'click', function () { try { root.location.reload(); } catch (e) { } });
    row.appendChild(reload);
    if (!onHome()) {
      var home = el('a', BTN + 'border:2px solid #8cddd4;background:transparent;color:#bff3ec;', 'Home');
      home.href = 'index.html';
      row.appendChild(home);
    }
    var close = el('button', BTN + 'border:0;background:transparent;color:#d6e7e2;text-decoration:underline;min-width:64px;padding:0 12px;', 'Close');
    close.type = 'button';
    on(close, 'click', function () { G.closed = true; hide(); });
    row.appendChild(close);
    card.appendChild(badge); card.appendChild(h); card.appendChild(p); card.appendChild(row);
    /* For a bug report: what failed, out of the way. */
    var files = failedFiles(), lines = [];
    for (var i = 0; i < files.length && i < 5; i++) lines.push('Could not load ' + files[i]);
    for (var j = 0; j < G.errors.length && lines.length < 6; j++) lines.push(G.errors[j].message + (G.errors[j].source ? ' (' + String(G.errors[j].source).split('/').pop() + (G.errors[j].line ? ':' + G.errors[j].line : '') + ')' : ''));
    if (kind === 'error' && lines.length) {
      var det = el('details', 'margin-top:14px;color:#a9c4bd;font-size:14px;');
      var sum = el('summary', 'cursor:pointer;min-height:44px;line-height:44px;', 'Details');
      var pre = el('pre', 'white-space:pre-wrap;word-break:break-word;margin:0;font:13px/1.4 ui-monospace,Menlo,monospace;', lines.join('\n'));
      det.appendChild(sum); det.appendChild(pre); card.appendChild(det);
    }
    wrap.appendChild(card);
    on(wrap, 'keydown', function (e) { if (e && (e.key === 'Escape' || e.keyCode === 27)) { G.closed = true; hide(); } });
    host.appendChild(wrap);
    G.shown = { kind: kind, node: wrap };
    try { reload.focus(); } catch (e) { }
    if (kind !== 'old') heal();
  }
  G.show = show; G.hide = hide;

  /* The page may still draw (a slow phone): the message then goes by itself. */
  function heal() {
    var started = Date.now();
    var timer = setInterval(function () {
      if (!G.shown || G.shown.kind === 'old') { clearInterval(timer); return; }
      if (drawn()) { clearInterval(timer); hide(); return; }
      if (Date.now() - started > HEAL_FOR) clearInterval(timer);
    }, HEAL_POLL);
  }

  function check() {
    if (G.leaving || drawn()) return;
    show('error');
  }
  function loaded() {
    if (G.leaving || drawn()) { if (G.shown && G.shown.kind === 'slow') hide(); return; }
    if (G.errors.length || failedFiles().length) { show('error'); return; }
    setTimeout(check, LOAD_WAIT);
  }

  if (oldEngine()) {
    var early = function () { show('old'); };
    if (doc && doc.body) early(); else on(doc, 'DOMContentLoaded', early);
    return;
  }
  if (doc && doc.readyState === 'complete') setTimeout(loaded, 0);
  else on(root, 'load', loaded);
  setTimeout(function () {
    if (!doc || doc.readyState === 'complete' || G.leaving || drawn()) return;
    show('slow');
  }, SLOW_WAIT);
})();
