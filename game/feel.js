/* MathCosmos game feel: sound effects, the combo, and the moment an answer is right.
   Classic script, no files and no network: every sound is made by the Web Audio API. It never reads or changes an
   answer. The combo is counted and paid by VGCollection.onCombo (collection/core.js); this file only shows it.
   If anything it needs is missing, or under Node, it does nothing.

   window.VGFeel = {
     hit(el, opts)    right on the first check, with no help. opts: { xp, dust, level }. The combo grows.
     hold(el, opts)   right after help or a second try. The combo stays where it is.
     miss(el)         a wrong first check. The combo ends.
     hurt(el)         a boss hits back after a wrong answer (expedition.js): the combo ends, a thud, a red flash, a shake.
     play(name, n)    one sound: tap, open, right, good, miss, combo, level, build, dust, deal, hurt, shield, victory,
                      defeat, charge (n: 0 common, 1 rare, 2 legendary), reveal (n as for charge)
     buzz(name)       one vibration: right, good, miss, combo, level, hurt, shield, victory, reveal. The app asks Android for its own touch feedback
                      (MainActivity.FeelBridge, no permission needed); a browser uses navigator.vibrate where it has it.
     get() / set(p)   { sound, buzz }, each true or false, kept on this device under 'mathcosmos-feel'
     settingsHTML() / bindSettings(root)   the switches for the settings dialog
   } */
(function () {
  'use strict';
  var W = typeof window === 'undefined' ? {} : window, D = typeof document === 'undefined' ? null : document, KEY = 'mathcosmos-feel';
  var none = function () { return 0; };
  var api = { hit: none, hold: none, miss: none, hurt: none, play: none, buzz: none, get: function () { return { sound: true, buzz: true }; }, set: none, settingsHTML: function () { return ''; }, bindSettings: none, notes: notes, word: word, BUZZ: { right: [25], good: [15], miss: [70], combo: [25, 50, 25, 50, 45], level: [35, 60, 35, 60, 90], hurt: [80, 40, 60], shield: [20, 30, 35], victory: [40, 60, 40, 60, 140], reveal: [30, 40, 70] } };
  /* The Android bridge knows five kinds of touch feedback; the newer names use the nearest one. */
  var ANDROID = { hurt: 'miss', shield: 'right', victory: 'level', reveal: 'combo' };
  W.VGFeel = api;

  /* ---------- pure helpers (qa/feel.test.js) ---------- */
  /* The two notes of a right answer climb a five-note scale with the combo, and stop climbing after two octaves. */
  function notes(combo) {
    var scale = [0, 2, 4, 7, 9], k = Math.max(0, Math.min(10, (combo | 0) - 1)), st = function (i) { return 12 * Math.floor(i / 5) + scale[i % 5]; };
    return [k, k + 2].map(function (i) { return Math.round(523.25 * Math.pow(2, st(i) / 12) * 100) / 100; });
  }
  function word(combo) { return combo >= 20 ? 'UNSTOPPABLE' : combo >= 15 ? 'BLAZING' : combo >= 10 ? 'ON FIRE' : combo >= 5 ? 'HEATING UP' : 'COMBO'; }
  if (!D || !D.createElement || !D.addEventListener) return;

  /* ---------- settings ---------- */
  var prefs = { sound: true, buzz: true };
  try { var raw = JSON.parse(W.localStorage.getItem(KEY)); if (raw && raw.sound === false) prefs.sound = false; if (raw && raw.buzz === false) prefs.buzz = false; } catch (e) { /* keep the default */ }
  api.get = function () { return { sound: prefs.sound, buzz: prefs.buzz }; };
  api.set = function (p) { if (p && typeof p.sound === 'boolean') prefs.sound = p.sound; if (p && typeof p.buzz === 'boolean') prefs.buzz = p.buzz; try { W.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* this visit only */ } W.VGRadio?.sync(); };
  /* The vibration switch is only offered where something can vibrate: the Android app, or a touch screen with navigator.vibrate. */
  function canBuzz() { var n = W.navigator; return !!(W.AndroidFeel || (n && typeof n.vibrate === 'function' && n.maxTouchPoints > 0)); }
  api.buzz = function (name) {
    if (!prefs.buzz || !api.BUZZ[name]) return;
    try { if (W.AndroidFeel) W.AndroidFeel.buzz(ANDROID[name] || name); else if (canBuzz()) W.navigator.vibrate(api.BUZZ[name]); } catch (e) { /* stillness is fine */ }
  };
  function sw(attr, on, label) { return '<label class="feel-switch"><input type="checkbox" ' + attr + (on ? ' checked' : '') + '><span>' + label + '</span></label>'; }
  api.settingsHTML = function () { return sw('data-feel-sound', prefs.sound, 'Sound effects') + (canBuzz() ? sw('data-feel-buzz', prefs.buzz, 'Vibration') : ''); };
  api.bindSettings = function (root) { var b = root && root.querySelector && root.querySelector('[data-feel-sound]'); if (b) b.onchange = function () { api.set({ sound: b.checked }); if (b.checked) api.play('right'); }; var v = root && root.querySelector && root.querySelector('[data-feel-buzz]'); if (v) v.onchange = function () { api.set({ buzz: v.checked }); api.buzz('right'); }; };

  var mq = null; try { mq = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : null; } catch (e) { /* none */ }
  function still() { return !!(mq && mq.matches); }

  /* ---------- sound ---------- */
  var ctx = null, out = null;
  function audio() {
    if (!prefs.sound) return null;
    var A = W.AudioContext || W.webkitAudioContext; if (!A) return null;
    if (!ctx) { ctx = new A(); out = ctx.createGain(); out.gain.value = .5; var c = ctx.createDynamicsCompressor ? ctx.createDynamicsCompressor() : null; if (c) { out.connect(c); c.connect(ctx.destination); } else out.connect(ctx.destination); }
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    return ctx;
  }
  /* One note: frequency, start (s from now), length (s), loudness, wave, frequency to slide to. */
  function tone(f, at, len, vol, wave, to) {
    var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .03);
  }
  function hiss(at, len, vol, freq) {
    var n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at;
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(out); s.start(t);
  }
  var SOUNDS = {
    tap: function () { tone(660, 0, .05, .18, 'triangle'); },
    open: function () { tone(330, 0, .12, .24, 'sine', 560); },
    right: function (c) { var n = notes(c || 1); tone(n[0], 0, .16, .2, 'triangle'); tone(n[1], .09, .3, .22, 'triangle'); tone(n[1] * 2, .09, .22, .05); },
    good: function () { tone(440, 0, .14, .14, 'triangle'); tone(554.37, .09, .22, .14, 'triangle'); },
    miss: function () { tone(196, 0, .24, .4, 'triangle', 147); },
    combo: function (c) { var n = notes(c || 5)[0]; [1, 1.25, 1.5, 2].forEach(function (k, i) { tone(n * k, .22 + i * .07, .28, .16, 'triangle'); }); hiss(.22, .5, .07, 5200); },
    level: function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, .5 + i * .11, i === 3 ? .7 : .2, .18, 'triangle'); tone(f / 2, .5 + i * .11, i === 3 ? .7 : .2, .09, 'sawtooth'); }); },
    build: function () { tone(92, .3, .26, .4, 'sine', 50); hiss(.3, .12, .22, 900); },
    dust: function () { [1567.98, 2093, 2637].forEach(function (f, i) { tone(f, i * .05, .18, .05); }); },
    deal: function () { hiss(0, .16, .16, 2600); tone(880, .12, .3, .1, 'triangle', 1320); },
    /* Bosses: the hit back, a shield cracking, the win and the boss getting away. */
    hurt: function () { tone(150, 0, .32, .5, 'sine', 48); hiss(0, .22, .3, 420); tone(196, .02, .26, .2, 'triangle', 140); },
    shield: function () { hiss(0, .18, .22, 3800); tone(1318.5, .04, .16, .09, 'triangle'); tone(987.77, .1, .3, .08, 'triangle', 1975.5); },
    victory: function () { [392, 523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * .1, i === 4 ? .9 : .22, .2, 'triangle'); tone(f / 2, i * .1, i === 4 ? .9 : .22, .08, 'sawtooth'); }); hiss(.4, .7, .05, 6000); },
    defeat: function () { [392, 329.63, 261.63].forEach(function (f, i) { tone(f, i * .16, .34, .16, 'triangle', f * .94); }); },
    /* A summon: a rising charge, then the burst. Rarer figures climb higher and ring longer. */
    charge: function (r) { var k = r | 0, len = 1 + k * .15; tone(160, 0, len, .16, 'sawtooth', 640 + k * 320); tone(320, .1, len - .1, .08, 'triangle', 1280 + k * 640); hiss(0, len, .05 + k * .02, 1800 + k * 900); },
    reveal: function (r) { var k = r | 0, base = [523.25, 659.25, 783.99][k] || 523.25; hiss(0, .4, .2, 2400); [1, 1.25, 1.5, 2].slice(0, 2 + k).forEach(function (m, i) { tone(base * m, .03 + i * .07, .5 + k * .2, .16, 'triangle'); }); if (k === 2) tone(base * 4, .3, .9, .05); }
  };
  /* An open audio stream keeps a phone awake even when silent, also after the app is left. The longest sound is under 3 s. */
  var idle = 0;
  function rest() { W.clearTimeout(idle); idle = W.setTimeout(function () { try { if (ctx && ctx.state === 'running' && ctx.suspend) ctx.suspend(); } catch (e) { /* it stays open */ } }, 4000); }
  api.play = function (name, n) { try { if (SOUNDS[name] && audio()) { SOUNDS[name](n); rest(); } } catch (e) { /* silence is fine */ } };

  /* The first audio context blocks the page for over 100 ms. Open it while the page is idle, not on the first tap, then let it sleep. */
  function early() { try { if (!ctx && prefs.sound && audio() && ctx.suspend) ctx.suspend(); } catch (e) { /* the first tap opens it */ } }
  if (W.requestIdleCallback && W.addEventListener) W.addEventListener('load', function () { W.requestIdleCallback(early, { timeout: 2000 }); });

  /* ---------- the combo badge and the floating reward ---------- */
  function host() { var all = D.querySelectorAll ? D.querySelectorAll('dialog[open]') : []; return all.length ? all[all.length - 1] : D.body; }
  function make(tag, cls, text) { var e = D.createElement(tag); e.className = cls; if (text != null) e.textContent = text; return e; }
  var badge = null, timer = 0;
  function showBadge(n, state, note) {
    if (badge) badge.remove(); W.clearTimeout(timer);
    badge = make('div', 'feel-badge is-' + state + (n >= 10 ? ' is-hot' : n >= 5 ? ' is-warm' : ''));
    badge.setAttribute('role', 'status');
    badge.appendChild(make('b', 'feel-x', state === 'lost' ? 'Combo over' : '×' + n));
    badge.appendChild(make('span', 'feel-word', note || word(n)));
    host().appendChild(badge);
    timer = W.setTimeout(function () { if (badge) { badge.remove(); badge = null; } }, state === 'lost' ? 1500 : 2300);
  }
  function floatUp(el, text) {
    if (!el || !el.getBoundingClientRect || still()) return;
    var r = el.getBoundingClientRect(), f = make('span', 'feel-float', text); f.setAttribute('aria-hidden', 'true');
    f.style.left = Math.round(Math.max(60, Math.min((W.innerWidth || 360) - 60, r.left + r.width / 2))) + 'px'; f.style.top = Math.round(Math.max(90, r.top)) + 'px';
    host().appendChild(f); W.setTimeout(function () { f.remove(); }, 1100);
  }
  function flash(kind) { if (still()) return; var h = host(), f = make('div', 'feel-flash is-' + kind); f.setAttribute('aria-hidden', 'true'); h.appendChild(f); W.setTimeout(function () { f.remove(); }, 650); }
  function combo(kind) {
    var c = { n: 0, best: 0, dust: 0, was: 0 };
    try { var C = W.VGCollection; if (C && C.onCombo) c = C.onCombo(kind); } catch (e) { /* no combo */ }
    /* The running combo shows on every answer button (feel.css: --combo), so it is clear what is at stake. */
    try { var st = D.documentElement.style; if (c.n >= 2) st.setProperty('--combo', '"×' + c.n + '"'); else st.removeProperty('--combo'); } catch (e) { /* not shown */ }
    // Storage events only notify other pages. Update this deck in place
    // without remounting the active timed run or stealing keyboard focus.
    if (c.n !== c.was) W.VGHome?.setCombo?.(c.n);
    return c;
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { combo('hold'); }); else combo('hold');

  api.hit = function (el, o) {
    o = o || {}; var c = combo('hit');
    api.play('right', c.n); flash('right');
    if (o.xp) floatUp(el, '+' + o.xp + ' XP');
    if (c.n >= 2) showBadge(c.n, 'up', c.dust ? '+' + c.dust + ' stardust' : '');
    if (c.dust) { api.play('combo', c.n); try { W.VGCollectionUI && W.VGCollectionUI.refresh && W.VGCollectionUI.refresh(); } catch (e) { /* the chip catches up on the next draw */ } }
    if (o.level) api.play('level');
    api.buzz(o.level ? 'level' : c.dust ? 'combo' : 'right');
    return c;
  };
  api.hold = function (el, o) { o = o || {}; var c = combo('hold'); api.play('good'); if (o.xp) floatUp(el, '+' + o.xp + ' XP'); if (o.level) api.play('level'); api.buzz(o.level ? 'level' : 'good'); return c; };
  /* A boss hits back: like a miss for the combo, with a heavier sound, a red flash and a stronger buzz. */
  api.hurt = function (el) {
    var c = combo('miss'); api.play('hurt'); api.buzz('hurt'); flash('hurt');
    if (el && el.classList && !still()) { el.classList.remove('feel-shake'); void el.offsetWidth; el.classList.add('feel-shake'); W.setTimeout(function () { el.classList.remove('feel-shake'); }, 450); }
    if (c.was >= 2) showBadge(0, 'lost', 'It reached ×' + c.was);
    return c;
  };
  api.miss = function (el) {
    var c = combo('miss'); api.play('miss'); api.buzz('miss');
    if (el && el.classList && !still()) { el.classList.remove('feel-shake'); void el.offsetWidth; el.classList.add('feel-shake'); W.setTimeout(function () { el.classList.remove('feel-shake'); }, 450); }
    if (c.was >= 2) showBadge(0, 'lost', 'It reached ×' + c.was);
    return c;
  };

  /* Each realm page wears the colour of its place on the star map (feel.css: html[data-node]). */
  try { (W.VG_REALMS || []).forEach(function (node) { if ((node.parts || []).some(function (x) { return x.id === W.VG_PACK_ID; })) D.documentElement.setAttribute('data-node', node.node); }); } catch (e) { /* the default colour */ }

  /* A quiet tick on buttons and links. Answer buttons make their own sound. */
  D.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button, a[href], summary') : null;
    if (!b || b.disabled || b.id === 'submit-answer' || (b.classList && b.classList.contains('feel-check')) || b.hasAttribute('data-quiet')) return;
    api.play(b.hasAttribute('data-quest') ? 'open' : 'tap');
  }, true);
})();
