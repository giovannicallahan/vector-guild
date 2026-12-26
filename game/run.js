/* The quick run (2.8, called the five-minute run before 4.4): a short mixed set of problems with fresh numbers, from
   missions the player has already solved in any realm. Unlimited runs; the first run on a local calendar day with at
   least 3 of 5 right (RULES.pass) pays a little stardust. An elapsed clock runs while the player works (no limit, no
   fail on time), and the best time for a clean run (every problem right) is kept in meta.runBest = { ms, n }:
   a longer clean run beats a shorter one, then the faster time wins. On the home page it is one part of the
   Practice card (shell/home.js): mounted with opts.embedded it draws nothing at rest and draws the run after start(). Separate from the daily review (daily.js), but built on the same parts: the same
   problem models (Variants.make / Variants.check, loaded per realm by VGDaily.lib), the same choice of concepts
   (VGDaily.logic.pool, weighted to the least recently practised and to notebook misses), the same number reading.
   One try per problem, so a run stays short. After settlement, each missed or shown skill offers a fresh,
   untimed rematch. That practice lives in the card only and never changes the score, combo or save.
   State: meta.run = { paid: <day of the last paid run> | null, runs: <runs finished> } and meta.runBest in the v2
   save (both optional; a save without them simply has had no run). Nothing here changes progress or XP, and nothing is ever taken away.
   Classic script, no modules, no network. Safe to load where there is no document (qa/run.test.js).

   window.VGRun
     mount(host, opts)  draws the card into host (opts.heading: 'h2' | 'h3'; opts.embedded, opts.onIdle).
     refresh()          redraws the card from the save, unless a run is in progress.
     start()            begins a run in the card's host.
     state()            { status, best } for the Practice card, or null when runs cannot load here.
     logic              pure helpers. */
(function (root) {
  'use strict';
  var RULES = { min: 3, max: 5, dust: 10, unlock: 3, pass: 3 / 5 };
  function isObject(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function D() { return root.VGDaily && root.VGDaily.logic ? root.VGDaily : null; }

  /* How many problems: five when there are five solved concepts or more, else three (concepts come round again). */
  function size(concepts) { return Math.max(RULES.min, Math.min(RULES.max, concepts | 0)); }
  /* A mixed set: concepts in weighted order (daily's pick), then taken one realm at a time, so two problems in a row
     come from different realms where the player has more than one. rng returns a number in [0, 1). */
  function choose(entries, rng) {
    var L = D() && D().logic, list = Array.isArray(entries) ? entries : [];
    if (!L || !list.length) return [];
    var n = size(list.length), order = L.pick(list, list.length, rng), out = [], byRealm = {}, realms = [];
    order.forEach(function (e) { if (!Object.prototype.hasOwnProperty.call(byRealm, e.realm)) { byRealm[e.realm] = []; realms.push(e.realm); } byRealm[e.realm].push(e); });
    while (out.length < Math.min(n, list.length)) realms.forEach(function (r) { if (out.length < n && byRealm[r].length) out.push(byRealm[r].shift()); });
    for (var k = 0, base = out.length; base && out.length < n; k++) out.push(out[k % base]);
    return out;
  }
  /* Right answers a run of `total` problems needs to pay: 3 of 5 (and 2 of 3, 3 of 4 for shorter runs). */
  function needRight(total) { return Math.max(1, Math.ceil((total | 0) * RULES.pass - 1e-9)); }
  /* meta.runBest made safe: { ms, n } or null. */
  function bestOf(b) { return isObject(b) && Number.isFinite(b.ms) && b.ms > 0 && Number.isInteger(b.n) && b.n > 0 ? { ms: Math.round(b.ms), n: b.n } : null; }
  /* Whether a clean run of n problems in ms beats the kept best: more problems first, then less time. */
  function beats(n, ms, best) { return !best || n > best.n || (n === best.n && ms < best.ms); }
  /* The card's state from meta.run: whether today's run bonus is still to be had. */
  function status(run, day, solved, runBest) {
    var r = isObject(run) ? run : {}, paid = Number.isInteger(r.paid) ? r.paid : null;
    return { locked: (solved | 0) < RULES.unlock, need: Math.max(0, RULES.unlock - (solved | 0)), bonus: paid === null || day > paid, runs: Number.isInteger(r.runs) && r.runs > 0 ? r.runs : 0, best: bestOf(runBest) };
  }
  /* A finished run, applied to a copy of meta: counts it, pays RULES.dust when it had enough right answers
     (needRight) and no run was paid on `day` yet (a device clock set back pays nothing), and keeps the best clean
     time. result: { right, total, ms } (left out: an old caller, paid as before 4.4). Returns
     { meta, events, best: { ms, n, isNew, prev } | null, short: true when too few were right to pay }. */
  function settle(meta, day, result) {
    var m = isObject(meta) ? JSON.parse(JSON.stringify(meta)) : {}, r = isObject(m.run) ? m.run : {}, paid = Number.isInteger(r.paid) ? r.paid : null, events = [];
    var res = isObject(result) ? result : null, total = res && Number.isInteger(res.total) && res.total > 0 ? res.total : 0, right = res && Number.isInteger(res.right) ? Math.max(0, Math.min(total, res.right)) : 0;
    var enough = !res || (total > 0 && right >= needRight(total)), bonus = Number.isInteger(day) && day >= 0 && (paid === null || day > paid);
    m.run = { paid: paid, runs: (Number.isInteger(r.runs) && r.runs > 0 ? r.runs : 0) + 1 };
    Object.keys(r).forEach(function (k) { if (k !== 'paid' && k !== 'runs') m.run[k] = r[k]; });
    if (bonus && enough) {
      m.run.paid = day; m.dust = (Number.isInteger(m.dust) ? m.dust : 0) + RULES.dust; m.earned = (Number.isInteger(m.earned) ? m.earned : 0) + RULES.dust;
      events.push({ type: 'run', day: day, dust: RULES.dust });
    }
    var best = null, prev = bestOf(m.runBest), ms = res && Number.isFinite(res.ms) && res.ms > 0 ? Math.round(res.ms) : 0;
    if (total && right === total && ms) {
      var isNew = beats(total, ms, prev);
      if (isNew) m.runBest = { ms: ms, n: total };
      best = { ms: isNew ? ms : prev.ms, n: isNew ? total : prev.n, isNew: isNew, prev: prev };
    }
    return { meta: m, events: events, best: best, short: !!res && bonus && !enough };
  }
  /* m:ss for a time in milliseconds (whole seconds, rounded down; an hour or more shows h:mm:ss). */
  function clock(ms) {
    var t = Math.max(0, Math.floor((Number.isFinite(ms) ? ms : 0) / 1000)), h = Math.floor(t / 3600), mnt = Math.floor(t / 60) % 60, sec = t % 60;
    return (h ? h + ':' + (mnt < 10 ? '0' : '') : '') + mnt + ':' + (sec < 10 ? '0' : '') + sec;
  }
  /* The same time for a screen reader: "1 minute 42 seconds". */
  function spoken(ms) {
    var t = Math.max(0, Math.floor((Number.isFinite(ms) ? ms : 0) / 1000)), mnt = Math.floor(t / 60), sec = t % 60, out = [];
    if (mnt) out.push(mnt + (mnt === 1 ? ' minute' : ' minutes'));
    if (sec || !mnt) out.push(sec + (sec === 1 ? ' second' : ' seconds'));
    return out.join(' ');
  }
  /* The end screen: how many right, and the concepts to revisit (each once, in the order asked). */
  function summary(results) {
    var list = Array.isArray(results) ? results : [], seen = {}, revisit = [];
    list.forEach(function (x) { if (x && !x.ok && !seen[x.key]) { seen[x.key] = 1; revisit.push(x); } });
    return { right: list.filter(function (x) { return x && x.ok; }).length, total: list.length, revisit: revisit };
  }
  function endLine(s) {
    if (!s.total) return '';
    if (s.right === s.total) return 'All ' + s.total + ' right. A clean run.';
    return s.right + ' of ' + s.total + ' right.' + (s.right ? ' Good work.' : ' Each one you look at again gets easier.');
  }
  var Logic = { RULES: RULES, size: size, choose: choose, status: status, settle: settle, summary: summary, endLine: endLine, needRight: needRight, bestOf: bestOf, beats: beats, clock: clock, spoken: spoken };
  var API = { logic: Logic, mount: function () {}, refresh: function () {}, start: function () {}, state: function () { return null; } };
  root.VGRun = API;
  if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function') return;

  /* ---------- the save ---------- */
  function store() { var S = root.VGSave; return S && !S.fallback && typeof S.meta === 'function' && typeof S.putMeta === 'function' ? S : null; }
  function metaNow() { try { var S = store(); return S ? S.meta() : null; } catch (e) { return null; } }
  function slices() { try { var S = store(), all = S && S.exportAll(); return all && isObject(all.realms) ? all.realms : {}; } catch (e) { return {}; } }
  function scope() {
    var all = slices(), L = D().logic, out = [];
    Object.keys(all).forEach(function (id) { if (/^[a-z0-9]+$/.test(id) && isObject(all[id]) && L.solvedIds(all[id]).length) out.push([id, all[id]]); });
    return out;
  }
  function solvedAll() { var L = D().logic; return scope().reduce(function (n, p) { return n + L.solvedIds(p[1]).length; }, 0); }
  /* Pays once per day, as one step: the save is read again just before the write, and if another tab wrote in
     between, the step starts again from the newer save. day: the local day the run is settled on (today, read at the
     moment the run ends, so a run started before midnight counts for the day it finishes). Returns the events actually
     stored ([] when none). */
  function settleNow(day, result) {
    var S = store(); if (!S) return { ok: false, events: [], best: null, short: false };
    for (var tries = 0; tries < 4; tries++) {
      var before = S.meta(), text = JSON.stringify(before), out = settle(before, day, result);
      try { var C = root.VGCollection; if (C && typeof C.markPlayed === 'function') C.markPlayed(out.meta, day); } catch (e) { /* the dots are optional */ }
      if (JSON.stringify(S.meta()) !== text) continue;
      var ok = false; try { ok = S.putMeta(out.meta) === true; } catch (e) { ok = false; }
      return { ok: ok, events: ok ? out.events : [], best: ok ? out.best : null, short: out.short };
    }
    return { ok: false, events: [], best: null, short: false };
  }
  function finishNow(day, result) { return settleNow(day, result).events; }
  /* The same, inside the save lock the daily review takes (VGCollection.withLock: the 'mathcosmos-save' Web Lock where
     the browser has one), so a run and a daily review, or two runs, finishing in two tabs at once cannot overwrite each
     other's reward: the read, the check and the write all happen while the lock is held. done(events, stored) is
     called once, after the write; stored is false when nothing could be saved. */
  function finishRun(result, done) {
    var C = root.VGCollection, step = function () {
      var r = { ok: false, events: [], best: null, short: false };
      try { r = settleNow(D().today(), result); } catch (e) { r = { ok: false, events: [], best: null, short: false }; }
      done(r.events, r.ok, r);
    };
    if (C && typeof C.withLock === 'function') C.withLock(step); else step();
  }
  function realmName(id) {
    if (root.MCVoyages && Object.prototype.hasOwnProperty.call(root.MCVoyages, id)) return root.MCVoyages[id].name;
    var name = id;
    (Array.isArray(root.VG_REALMS) ? root.VG_REALMS : []).forEach(function (node) { (node && Array.isArray(node.parts) ? node.parts : []).forEach(function (p) { if (p && p.id === id) name = String(p.name || node.name || id); }); });
    return name;
  }

  /* ---------- the card ---------- */
  var M = null;   /* { host, heading, session, embedded, onIdle, tick } */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function mathInto(node, text) { var V = D(); if (V && typeof V.mathInto === 'function') return V.mathInto(node, text); node.textContent = String(text == null ? '' : text); return node; }
  /* The elapsed clock: shown, never a limit. One timer, stopped whenever no run is on screen. */
  function stopTick() { if (M && M.tick) { if (typeof root.clearInterval === 'function') root.clearInterval(M.tick); M.tick = 0; } }
  function nowMs() { return Date.now(); }
  function button(cls, text, onClick) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', onClick); return b; }
  function frame(stateName, idle) {
    if (M.host.setAttribute) M.host.setAttribute('data-idle', idle ? 'yes' : 'no');
    var card = el('section', 'vgd vgr'), head = el('div', 'vgd-head'), h = el(M.heading, 'vgd-title', 'Quick run');
    h.id = 'vgr-title'; card.setAttribute('aria-labelledby', 'vgr-title'); card.setAttribute('data-state', stateName);
    head.appendChild(h); card.appendChild(head);
    var body = el('div', 'vgd-body'); card.appendChild(body);
    M.host.textContent = ''; M.host.appendChild(card);
    return { card: card, head: head, body: body };
  }
  function bonusLine(st) { return st.bonus ? 'Get 3 of 5 right in your first good run today for ' + RULES.dust + ' stardust.' : 'Today’s run stardust is already yours. Runs are unlimited, so carry on for practice.'; }
  function available() { return !!(store() && D() && typeof D().lib === 'function'); }
  function drawIdle() {
    if (!M) return;
    M.session = null; stopTick();
    if (!available()) { M.host.textContent = ''; M.host.hidden = true; return; }
    if (M.embedded) { M.host.textContent = ''; M.host.hidden = true; if (typeof M.onIdle === 'function') { try { M.onIdle(); } catch (e) { /* ignore */ } } return; }
    M.host.hidden = false;
    var day = D().today(), m = metaNow() || {}, st = status(m.run, day, solvedAll(), m.runBest), f = frame(st.locked ? 'locked' : 'ready', true);
    if (!st.locked) f.body.appendChild(el('p', 'vgd-tile-line', '5 problems' + (st.bonus ? ' · +' + RULES.dust + ' stardust' : '')));
    if (st.locked) {
      f.body.appendChild(el('p', 'vgd-text', 'Up to five quick problems with fresh numbers, mixed from every realm you have played. It opens after three solved missions.'));
      f.body.appendChild(el('p', 'vgd-note', st.need === RULES.unlock ? 'Solve three missions to open it.' : 'Solve ' + D().logic.plural(st.need, 'more mission', 'more missions') + ' to open it.'));
      return;
    }
    f.body.appendChild(el('p', 'vgd-text', 'Up to five quick problems with fresh numbers, mixed from missions you have solved in any realm. One try each, then the next one. A clock shows your time; there is no time limit.'));
    f.body.appendChild(el('p', 'vgd-note', bonusLine(st) + (st.best ? ' Best clean run: ' + clock(st.best.ms) + '.' : '')));
    var row = el('div', 'vgd-actions');
    row.appendChild(button('vgd-btn vgd-primary', 'Start a run', start));
    f.body.appendChild(row);
  }
  function message(text) { var f = frame('loading'); var p = el('p', 'vgd-text', text); p.setAttribute('aria-live', 'polite'); f.body.appendChild(p); return f.body; }
  function start() {
    if (!M) return;
    var day = D().today(), daily = (metaNow() || {}).daily || null, pairs = scope(), left = pairs.length, all = [], libs = {}, session = M.session = { day: day, loading: true };
    if (!left) { drawIdle(); return; }
    message('Loading your run…');
    pairs.forEach(function (pair) {
      D().lib(pair[0], function (lib) {
        if (lib) { libs[pair[0]] = lib; try { all = all.concat(D().logic.pool(pair[0], pair[1], lib, daily, day)); } catch (e) { /* that realm is skipped */ } }
        if (--left || !M || M.session !== session) return;
        var items = choose(all, Math.random);
        if (!items.length) {
          M.session = null;
          var box = message(Object.keys(libs).length ? 'None of your solved missions has a short problem yet. Solve one more mission and come back.' : 'The problems could not be loaded here. Reload the page to try again.');
          var row = el('div', 'vgd-actions'); row.appendChild(button('vgd-btn', 'Back', drawIdle)); box.appendChild(row);
          return;
        }
        M.session = { day: day, items: items, libs: libs, i: 0, results: [], t0: nowMs(), ms: 0 };
        stopTick(); if (typeof root.setInterval === 'function') M.tick = root.setInterval(paintClock, 1000);
        drawProblem(true);
      });
    });
  }
  function drawProblem(focus) {
    if (focus) root.VGReading?.resetZoom?.();
    var s = M.session, item = s.items[s.i], lib = s.libs[item.realm], v = null;
    try { v = lib.make(item.id); } catch (e) { v = null; }
    if (!v || !Number.isFinite(v.target)) { s.items.splice(s.i, 1); if (s.i >= s.items.length) { end(); return; } drawProblem(focus); return; }
    var f = frame('problem'), body = f.body;
    var bar = el('div', 'vgr-progress'); bar.setAttribute('aria-hidden', 'true');
    for (var k = 0; k < s.items.length; k++) { var r = s.results[k]; bar.appendChild(el('span', 'vgr-pip' + (k === s.i ? ' is-now' : r ? (r.ok ? ' is-right' : ' is-miss') : ''))); }
    /* The clock is for the eyes only (it changes every second); the end screen says the time in words. */
    var watch = el('span', 'vgr-clock', clock(nowMs() - s.t0)); watch.setAttribute('aria-hidden', 'true'); bar.appendChild(watch);
    f.head.appendChild(bar);
    var step = el('p', 'vgd-step', 'Problem ' + (s.i + 1) + ' of ' + s.items.length + ' · ' + realmName(item.realm) + (item.topic ? ' · ' + item.topic : ''));
    body.appendChild(step);
    answerBox(body, item, lib, v, function (ok, row, input) {
      if (root.VGFeel) root.VGFeel[ok ? 'hit' : 'miss'](ok ? row : input);
      s.results[s.i] = { ok: ok, key: item.key, realm: item.realm, id: item.id, title: item.title, topic: item.topic, problem: v };
      var index = s.i;
      return button('vgd-btn vgd-primary', index === s.items.length - 1 ? 'See how it went' : 'Next problem', function () {
        if (M && M.session === s && s.i === index) advance();
      });
    });
    if (focus && root.VGReading) root.VGReading.start(step);
  }
  /* Run and rematch share input, one-try grading, and the worked solution. Only the run caller scores it. */
  function answerBox(body, item, lib, v, graded) {
    var session = M.session, inputId = 'vgr-answer', L = D().logic;
    /* Spoken maths follows the problem's own realm (mathtext.js: bars). */
    try { if (root.VGMath && typeof root.VGMath.realm === 'function') root.VGMath.realm(item.realm); } catch (e) { /* ignore */ }
    if (v.setup) body.appendChild(mathInto(el('p', 'vgd-text'), v.setup));
    var ask = el('p', 'vgd-text'); ask.appendChild(mathInto(el('b'), v.prompt)); ask.appendChild(document.createTextNode(' ' + (v.note || 'Answers within 2% are accepted.'))); body.appendChild(ask);
    var field = el('div', 'vgd-field'), label = el('label', 'vgd-label', v.label || 'ANSWER'), input = el('input', 'vgd-input');
    label.htmlFor = inputId; input.id = inputId; input.type = 'text'; input.setAttribute('inputmode', 'decimal'); input.autocomplete = 'off'; input.setAttribute('autocapitalize', 'off'); input.spellcheck = false;
    input.setAttribute('aria-describedby', 'vgr-feedback');
    field.appendChild(label); field.appendChild(input); body.appendChild(field);
    var row = el('div', 'vgd-actions'), out = el('p', 'vgd-feedback'); out.id = 'vgr-feedback'; out.setAttribute('aria-live', 'polite');
    function grade(show) {
      if (!M || M.session !== session || check.disabled) return;
      var ok = false;
      if (!show) {
        var raw = L.readNumber(input.value, function (x) { return lib.check(v, x); });
        if (!Number.isFinite(raw)) { out.textContent = 'Enter a number first.'; return; }
        ok = !!lib.check(v, raw);
      }
      check.disabled = skip.disabled = true; check.hidden = skip.hidden = true; input.readOnly = true;
      if (session.rematch && hint) hint.hidden = true;
      out.setAttribute('data-ok', ok ? 'yes' : 'no');
      var result = ok ? 'Correct. ' : (show ? '' : 'Not this time: ') + (v.label || 'The answer') + ' = ' + lib.show(v.target) + '. ';
      mathInto(out, result + (v.formula || ''));
      var next = graded(ok, row, input);
      if (next) { row.appendChild(next); try { next.focus({preventScroll:true}); } catch (e) { /* ignore */ } }
      else row.hidden = true;
    }
    var check = button('vgd-btn vgd-primary', 'Check', function () { grade(false); });
    var skip = button('vgd-btn', 'Show me', function () { grade(true); });
    check.classList && check.classList.add('feel-check');
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !check.disabled) { e.preventDefault(); check.click(); } });
    row.appendChild(check); row.appendChild(skip);
    if (session.rematch) body.appendChild(out);
    body.appendChild(row);
    if (!session.rematch) body.appendChild(out);
    var help = L.numberHint ? L.numberHint(v) : '', hint = help ? el('p', 'vgd-hint', help) : null;
    if (hint) body.appendChild(hint);
  }
  function advance() {
    var s = M.session; if (!s || s.closing) return;
    s.i++;
    if (s.i < s.items.length) { drawProblem(true); return; }
    end();
  }
  /* Repaints the elapsed time in place (no redraw, so focus and typing are not disturbed). */
  function paintClock() {
    var s = M && M.session; if (!s || !s.t0 || s.closing) { stopTick(); return; }
    var c = M.host.querySelector ? M.host.querySelector('.vgr-clock') : null; if (c) c.textContent = clock(nowMs() - s.t0);
  }
  function end() {
    var s = M.session; if (!s || s.closing) return; s.closing = true; /* a second press does nothing */
    s.ms = s.t0 ? Math.max(1, nowMs() - s.t0) : 0; stopTick();
    var sum = summary(s.results);
    finishRun({ right: sum.right, total: sum.total, ms: s.ms }, function (events, stored, out) { if (M && M.session === s) ended(s, events, stored, out || {}); });
  }
  function ended(s, events, stored, out) {
    root.VGReading?.resetZoom?.();
    var sum = summary(s.results);
    M.session = null;
    /* The daily card's week row on this page shows the day just played (a storage event only reaches other tabs). */
    if (stored) { var DC = root.VGDaily; try { if (DC && typeof DC.refreshWeek === 'function') DC.refreshWeek(); } catch (e) { /* ignore */ } }
    var f = frame('done'), body = f.body, top = el('p', 'vgd-text', (endLine(sum) || 'Run finished.') + (s.ms ? ' Time: ' + spoken(s.ms) + '.' : ''));
    top.tabIndex = -1; body.appendChild(top);
    /* A clean run: the time, staged as a big moment when it is a new best. */
    var best = out && out.best;
    if (best && s.ms) {
      var badge = el('div', 'vgr-best' + (best.isNew ? ' is-new' : '')), big = el('span', 'vgr-best-time', clock(s.ms));
      big.setAttribute('aria-hidden', 'true'); badge.appendChild(big);
      badge.appendChild(el('span', 'vgr-best-text', best.isNew ? (best.prev ? 'New best! Last best ' + clock(best.prev.ms) + '.' : 'New best! Your first clean run.') : 'Clean run. Your best is ' + clock(best.ms) + '.'));
      body.appendChild(badge);
      if (best.isNew && root.VGFeel) { try { if (typeof root.VGFeel.play === 'function') root.VGFeel.play('level'); if (typeof root.VGFeel.buzz === 'function') root.VGFeel.buzz('level'); } catch (e) { /* ignore */ } }
    }
    var paid = events.filter(function (e) { return e && e.type === 'run'; });
    if (paid.length) body.appendChild(el('p', 'vgd-note', '+' + paid[0].dust + ' stardust for today’s first good run.'));
    else if (out && out.short) body.appendChild(el('p', 'vgd-note', 'Get ' + needRight(sum.total) + ' of ' + sum.total + ' right to earn today’s ' + RULES.dust + ' stardust. Try another run.'));
    if (sum.revisit.length) rematchMenu(f, s, sum.revisit);
    var row = el('div', 'vgd-actions');
    row.appendChild(button('vgd-btn vgd-primary', 'Another run', start));
    row.appendChild(button('vgd-btn', 'Done', drawIdle));
    body.appendChild(row);
    try { top.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    if (paid.length) { var UI = root.VGCollectionUI; try { if (UI && typeof UI.toast === 'function') UI.toast('+' + paid[0].dust + ' stardust · quick run'); } catch (e) { /* ignore */ } }
  }
  /* Compare what a player actually sees. A campaign may vary just the setup, a voyage just the prompt.
     Prefer a new answer too, but allow distinct questions whose correct value is invariant. */
  function fresh(lib, item, last) {
    var other = null;
    for (var n = 0; n < 16; n++) {
      var v;
      try { v = lib.make(item.id); } catch (e) { break; }
      if (!v || !v.prompt || !Number.isFinite(v.target)) continue;
      if (v.prompt === last.prompt && v.setup === last.setup) continue;
      if (!lib.check(v, last.target)) return v;
      other = v;
    }
    return other;
  }
  /* A player may leave practice for the existing review drill, or the same stage on a voyage.
     Only those destinations own lasting review progress. */
  function reviewLink(item) {
    if (!/^[a-z0-9]+$/.test(item.realm)) return null;
    var voyage = /^v([1-9]|1[0-8])$/.test(item.id);
    if (!voyage && !/^q\d{2,4}$/.test(item.id)) return null;
    var a = el('a', 'vgr-review', voyage ? 'Open realm practice' : 'Open review drill');
    a.href = (voyage ? 'voyage' : 'realm') + '.html?realm=' + item.realm + (voyage ? '&mission=' : '&review=') + item.id;
    return a;
  }
  function rematchMenu(results, run, items) {
    var host = M.host, list = el('ul', 'vgr-list'), status = el('p', 'vgd-step'), solved = 0;
    function progress() { return solved + ' of ' + items.length + ' solved'; }
    function update() { status.textContent = 'Rematches · ' + progress(); }
    update();
    results.body.appendChild(status);
    results.body.appendChild(el('p', 'vgd-note', 'Pick a skill for a fresh problem. Take your time. Your run score stays the same.'));
    results.body.appendChild(list);
    var skills = items.map(function (item) {
      var li = el('li'), label = el('span', 'vgr-skill', item.title), action = el('span', 'vgr-play', 'Rematch');
      var name = realmName(item.realm) + (item.topic && item.topic !== item.title ? ' · ' + item.topic : '');
      label.appendChild(el('span', 'vgr-detail', name));
      var pick = button('vgr-pick', null, function () {
        if (M && M.host === host && !M.session && results.card.parentNode === host) play(skill);
      });
      pick.appendChild(label); pick.appendChild(action); li.appendChild(pick); list.appendChild(li);
      var skill = { item: item, pick: pick, action: action, done: false, last: item.problem };
      /* A short run can draw the same concept twice. Compare with its latest appearance. */
      run.results.forEach(function (r) { if (r.key === item.key) skill.last = r.problem; });
      return skill;
    });
    function play(skill) {
      root.VGReading?.resetZoom?.();
      var ticket = M.session = { rematch: true }, item = skill.item, lib = run.libs[item.realm], v = fresh(lib, item, skill.last);
      var f = frame('rematch'), count = el('span', 'vgr-count', progress());
      f.head.appendChild(count);
      var stage = /^v\d+$/.test(item.id) && item.topic ? ' · ' + item.topic : '';
      var step = el('p', 'vgd-step', 'Rematch · ' + item.title + ' · ' + realmName(item.realm) + stage);
      f.body.appendChild(step);
      var nav = el('div', 'vgr-nav'), back = button('vgd-btn', 'Run results', function () {
        if (!M || M.session !== ticket) return;
        root.VGReading?.resetZoom?.();
        M.session = null;
        /* Restore the actual summary. Never settle or play its reward again. */
        host.textContent = ''; host.appendChild(results.card);
        skill.pick.focus();
      });
      nav.appendChild(back);
      function offerReview() { var a = reviewLink(item); if (a) nav.appendChild(a); }
      if (!v) {
        f.body.appendChild(el('p', 'vgd-note', 'A different problem is unavailable. Revisit this skill in its realm or pick another rematch.'));
        offerReview();
      } else {
        skill.last = v;
        answerBox(f.body, item, lib, v, function (ok) {
          offerReview();
          if (ok && !skill.done) {
            skill.done = true; solved++; update(); count.textContent = progress();
            skill.pick.classList.add('is-solved'); skill.action.textContent = '✓ Again';
            skill.pick.setAttribute('aria-label', item.title + ', ' + realmName(item.realm) + stage + '. Solved. Play again.');
          }
          var next = ok ? skills.find(function (x) { return !x.done; }) : skill;
          if (!next) {
            back.classList.add('vgd-primary'); back.focus({preventScroll:true});
            return null;
          }
          return button('vgd-btn vgd-primary', ok ? 'Next rematch' : 'Try new numbers', function () {
            if (M && M.session === ticket) play(next);
          });
        });
      }
      f.body.appendChild(nav);
      if (root.VGReading) root.VGReading.start(step);
    }
  }
  function refresh() { if (M && !M.session) drawIdle(); }
  function mount(host, opts) {
    if (!host) return;
    opts = opts || {};
    stopTick();
    M = { host: host, heading: opts.heading === 'h3' ? 'h3' : 'h2', session: null, embedded: !!opts.embedded, onIdle: opts.onIdle, tick: 0 };
    host.classList.add('vgd-slot');
    drawIdle();
  }
  /* Solved concepts over every realm (a practice mission counts for its learn mission's concept). */
  function conceptsAll() {
    var L = D().logic, n = 0;
    scope().forEach(function (p) { var seen = {}; L.solvedIds(p[1]).forEach(function (id) { var c = L.conceptId(id); if (!seen[c]) { seen[c] = 1; n++; } }); });
    return n;
  }
  function state() {
    if (!M || !available()) return null;
    var m = metaNow() || {}, st = status(m.run, D().today(), solvedAll(), m.runBest), n = size(conceptsAll());
    return { status: st, best: st.best, dust: RULES.dust, max: n, need: needRight(n), busy: !!M.session };
  }
  function startPublic() { if (M && !M.session) { M.host.hidden = false; start(); } }
  API.mount = mount; API.refresh = refresh; API._finish = finishNow; API.start = startPublic; API.state = state;
  API.busy = function () { return !!(M && M.session); };
  if (typeof root.addEventListener === 'function') {
    root.addEventListener('storage', function (e) { if (!e.key || /^vector-guild-save/.test(e.key)) refresh(); });
    root.addEventListener('pageshow', function (e) { if (e.persisted) refresh(); });
  }
})(typeof window !== 'undefined' ? window : this);
