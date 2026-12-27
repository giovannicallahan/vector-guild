/* Genesis host: the mission panel. It draws what Story.view offers as buttons and sends what is pressed to the session.
   Buttons only: choices are pressed states, numbers move by - and +, nothing is typed and nothing is timed.
   The panel's own choices (ui) are not saved; the expedition's answers are, by the session.
   An outcome is written once to the status line at the top (#gx-mission-said, the panel's only live region). A short copy,
   which is not live, sits beside the button that was pressed, with a way up to the result and back (CX-07 finding 4).
   That copy goes on a reload; the last trial itself is a section of Story.view, drawn from the save and never announced. */
(function (root) {
'use strict';
function create(o) {
  var doc = o.document, session = o.session, Story = o.Story, Machine = o.Machine, box = doc.getElementById('gx-mission');
  var title = doc.getElementById('gx-mission-title'), text = doc.getElementById('gx-mission-text'), body = doc.getElementById('gx-mission-body'), said = doc.getElementById('gx-mission-said');
  var ui = {}, drawn = '', lastBeat = null, lastCase = '', lastPower = null, lastWhere = null, saidWhere = null;
  var made = [], figure = '', stepKey = '', outcome = null, line = null;
  /* Where the walker stands, as far as the panel's replies depend on it: a reply about a place is dropped when the place changes. */
  function whereKey(c) { return (c.wet ? 'wet' : 'dry') + '|' + c.scene + '|' + (c.deploy && c.deploy.code || '') + '|' + (c.build && c.build.code || ''); }
  /* Keep the focused control inside the scrolling panel, below its sticky title (CX focus-relief, 320 and 390 px phones). */
  function fit() {
    if (!box.getBoundingClientRect || !box.open || box.hidden) return;
    var head = box.querySelector('summary'), e = doc.activeElement, target = !!e && box.contains(e) && e !== head && e !== box; if (!head) return;
    var h = head.getBoundingClientRect().height, beside = target && line && !line.hidden && line.parentNode === e.parentNode ? Math.min(96, line.firstChild.getBoundingClientRect().height + 8) : 0;
    var fold = box.clientHeight < h + (target ? Math.max(72, e.getBoundingClientRect().height + 18 + beside) : 72);
    if (fold !== box.hasAttribute('data-fold-head')) { if (fold) box.setAttribute('data-fold-head', ''); else box.removeAttribute('data-fold-head'); }
    if (e === head) box.scrollTop = 0; if (!target) return;
    var g = edges(), b = e.getBoundingClientRect();
    if (b.top < g.upper) box.scrollTop += Math.floor(b.top - g.upper); else if (b.bottom > g.lower) box.scrollTop += Math.ceil(b.bottom - g.lower);
  }
  /* The part of the panel that can be read: below the title, unless the title scrolls away with the rest. */
  function edges() {
    var head = box.querySelector('summary'), top = box.getBoundingClientRect().top + box.clientTop;
    return { upper: top + 9 + (box.hasAttribute('data-fold-head') ? 0 : head.getBoundingClientRect().height), lower: top + box.clientHeight - 9 };
  }
  function measured() { return !!box.getBoundingClientRect && !!box.querySelector('summary') && !!box.open; }
  /* Scrolls the panel, at once and never the page, so that everything from a to b can be read; a comes first when both do not fit. */
  function reveal(a, b, atTop) {
    if (!measured()) return; fit();
    var g = edges(), top = a.getBoundingClientRect().top, bottom = b.getBoundingClientRect().bottom, by = Math.max(0, bottom - g.lower);
    if (atTop || top - by < g.upper) by = top - g.upper; if (by) box.scrollTop += by < 0 ? Math.floor(by) : Math.ceil(by);
  }
  function shown(e) { var g = edges(), r = e.getBoundingClientRect(); return r.top >= g.upper - 9 && r.bottom <= g.lower + 9; }
  function refit() { var w = doc.defaultView; if (w && w.requestAnimationFrame) w.requestAnimationFrame(fit); }
  if (box && box.addEventListener) { box.addEventListener('toggle', refit); box.addEventListener('focusin', refit); if (doc.defaultView && doc.defaultView.addEventListener) doc.defaultView.addEventListener('resize', refit); }
  if (!box || !session.hasStory()) { if (box) box.hidden = true; return { render: function () {}, ui: ui }; }
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t !== undefined && t !== null) e.textContent = t; return e; }
  function ctx() { var s = session.state(); return { mission: session.mission(), Machine: Machine, ui: ui, scene: session.scenes.scene(), route: session.route(), wet: !!s && session.scenes.scene() === 'surface' && session.world.height(s.n) < session.world.seaLevel, free: session.isFreeFlight(), deploy: session.deployCheck ? session.deployCheck() : null, build: session.buildCheck ? session.buildCheck() : null, way: function (n) { var w = session.wayTo ? session.wayTo(n) : null; return w ? w.text : ''; } }; }
  function tell(t) { said.textContent = ''; said.textContent = t; saidWhere = whereKey(ctx()); }
  /* The way back from the result. It is outside the body, so a redraw does not take it away. */
  var back = box.insertBefore ? el('button', 'gx-m-back', 'Back to the controls') : null, invite = null;
  if (back) { back.type = 'button'; back.id = 'gx-mission-back'; back.hidden = true; back.addEventListener('click', toControls); box.insertBefore(back, body); }
  if (box.querySelector('summary')) { invite = el('span', 'gx-m-invite'); invite.id = 'gx-mission-invite'; invite.hidden = true; box.querySelector('summary').appendChild(invite); }
  function focusOn(e) { if (!e) return; try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } }
  function madeAs(mid) { return made.filter(function (e) { return e.dataset.mid === mid; })[0] || null; }
  /* The same button after a redraw. If it is gone but the step is not, the one now in its place (Connect becomes Disconnect); if not, the first. */
  function again(mid, sameStep) {
    var at = /:(\d+)$/.exec(mid), e = madeAs(mid); if (e) return e;
    if (sameStep && at) e = made.filter(function (x) { return x.dataset.mid.slice(-at[0].length) === at[0] && !/:\d+:\d+$/.test(x.dataset.mid); })[0];
    return e || made[0] || null;
  }
  function hideBack() { if (!back || back.hidden) return; var had = doc.activeElement === back; back.hidden = true; if (had) focusOn(made[0] || box.querySelector('summary')); }
  function forget() { var held = line && line.contains(doc.activeElement) ? anchor() : null; outcome = null; dropLine(); if (held) focusOn(held); hideBack(); }
  function dropLine() { if (line && line.parentNode) line.parentNode.removeChild(line); line = null; }
  function anchor() { return outcome ? again(outcome.mid, outcome.same) : null; }
  /* The short outcome: after the button that was pressed, or before the one that took its place. Not live: the status line speaks. */
  function drawLine() {
    dropLine(); var b = anchor(); if (!b || !b.parentNode || !b.parentNode.insertBefore) return;
    line = el('div', 'gx-m-outcome'); line.id = 'gx-mission-outcome'; line.appendChild(el('p', null, outcome.brief));
    if (outcome.jump) { var see = el('button', 'gx-m-see', 'See the result'); see.type = 'button'; see.dataset.mid = 'see-result'; see.addEventListener('click', toResult); line.appendChild(see); }
    line.hidden = !!outcome.quiet && said.textContent === outcome.full;
    if (madeAs(outcome.mid)) b.parentNode.insertBefore(line, b.nextSibling);
    else { while (b.parentNode.parentNode && b.parentNode.className !== 'gx-m-row') b = b.parentNode; b.parentNode.insertBefore(line, b); }
  }
  function toResult() {
    if (!outcome) return; var long = outcome.full !== outcome.brief;
    if (said.textContent !== outcome.full) tell(outcome.full); /* a number moved since then took its place */
    if (!back) return; box.insertBefore(back, long ? said : body); back.hidden = false; focusOn(back); reveal(back, back, true);
  }
  function toControls() {
    var b = anchor() || made[0]; focusOn(b || box.querySelector('summary')); back.hidden = true; if (!b) return;
    if (!line || line.hidden) reveal(b, b); else if (madeAs(outcome.mid)) reveal(b, line); else reveal(line, b);
  }
  /* Before a press: where the button is, so that a redraw does not move it from under the finger. */
  function before(mid) { var e = madeAs(mid); return { mid: mid, step: stepKey, figure: figure, scrolled: box.scrollTop > 0, y: e && measured() ? e.getBoundingClientRect().top : null }; }
  function steady(b) { var e = madeAs(b.mid); if (e && b.scrolled && b.y !== null && measured()) box.scrollTop += Math.round(e.getBoundingClientRect().top - b.y); }
  /* After a press: said once, shown beside the button, and scrolled to within the panel if it is not in sight. */
  function answer(b, a, r, tried) {
    var m = session.mission(), full = Story.feedback(a, r, m), short = Story.brief(a, r, m), e, pic;
    render(true); hideBack(); tell(full);
    outcome = full ? { mid: b.mid, same: b.step === stepKey, full: full, brief: short, jump: full !== short || !!figure && (tried || figure !== b.figure), quiet: false } : null;
    drawLine(); steady(b); e = anchor(); if (!measured()) return;
    if (!e || !line) { box.scrollTop = 0; return; }
    if (outcome.mid === e.dataset.mid) reveal(e, line); else reveal(line, e);
    /* With room for the full result and the button together, the short copy would only say it twice. */
    pic = body.querySelector('.gx-m-figure'); outcome.quiet = shown(said) && shown(e) && (!outcome.jump || !pic || shown(pic)); line.hidden = outcome.quiet;
  }
  function act(c, mid) {
    var r, a = c.action, b = before(mid);
    if (c.host === 'sample') r = session.sample(c.which);
    else if (c.host === 'stepback') r = session.stepBack();
    else if (c.host === 'stepclear') r = session.stepBack(true);
    else if (c.host === 'free') { session.freeFlight(c.on); r = { ok: true, feedback: c.on ? 'Free exploration. The story waits for you.' : 'Back on the story’s route.' }; }
    else r = session.missionAct(a);
    answer(b, a, r, false);
  }
  function send(c, mid) {
    var a = c.build(ui), b = before(mid); if (a.error) { answer(b, null, a, false); return; }
    if (a.op === 'rescue.fire') ui.firedStage = session.mission().sims.rescue.stage;
    answer(b, a, session.missionAct(a), true);
  }
  function button(label, id, pressed, main) { var b = el('button', main ? 'gx-main' : '', label); b.type = 'button'; b.dataset.mid = id; if (pressed !== undefined) b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); made.push(b); return b; }
  function control(c, i, into) {
    var id = (c.key || c.label || 'c') + ':' + i;
    if (c.kind === 'text') into.appendChild(el('p', 'gx-m-text', c.text));
    else if (c.kind === 'do') { var b = button(c.label, id, c.pressed, c.main); b.addEventListener('click', function () { act(c, id); }); into.appendChild(b); }
    else if (c.kind === 'send') { var s = button(c.label, id, undefined, c.main); s.addEventListener('click', function () { send(c, id); }); into.appendChild(s); }
    else if (c.kind === 'pick') {
      if (ui[c.key] === undefined && c.initial !== undefined) ui[c.key] = c.initial;
      var g = el('div', 'gx-m-pick'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', c.label); g.appendChild(el('span', 'gx-m-label', c.label));
      c.options.forEach(function (op, k) {
        var on = c.multi ? (ui[c.key] || []).indexOf(op.value) >= 0 : ui[c.key] === op.value, pb = button(op.label, id + ':' + k, on);
        pb.addEventListener('click', function () {
          if (c.multi) { var list = (ui[c.key] || []).slice(), at = list.indexOf(op.value); if (at >= 0) list.splice(at, 1); else list.push(op.value); ui[c.key] = list; } else ui[c.key] = op.value;
          render(true);
        }); g.appendChild(pb);
      }); into.appendChild(g);
    } else if (c.kind === 'step') {
      if (ui[c.key] === undefined) ui[c.key] = c.initial === undefined ? c.min : c.initial;
      var w = el('div', 'gx-m-pick'); w.setAttribute('role', 'group'); w.setAttribute('aria-label', c.label);
      var show = el('span', 'gx-m-value', c.label + ': ' + ui[c.key] + ' ' + (c.unit || '')), less = button('Less', id + ':-'), more = button('More', id + ':+');
      less.setAttribute('aria-label', c.label + ', less'); more.setAttribute('aria-label', c.label + ', more');
      function move(d) { var b = before(id + (d < 0 ? ':-' : ':+')); ui[c.key] = Math.max(c.min, Math.min(c.max, Math.round((ui[c.key] + d * c.step) * 1000) / 1000)); render(true); tell(c.label + ' ' + ui[c.key] + ' ' + (c.unit || '')); drawLine(); steady(b); } /* the last outcome stays beside its button while the next try is set */
      less.addEventListener('click', function () { move(-1); }); more.addEventListener('click', function () { move(1); });
      w.appendChild(less); w.appendChild(show); w.appendChild(more); into.appendChild(w);
    }
  }
  /* Draws again only when what is offered has changed, and keeps the keyboard focus on the same button. */
  function render(force) {
    var c0 = ctx(), v = Story.view(c0), where = whereKey(c0);
    if (where !== lastWhere) { if (lastWhere !== null && saidWhere !== null && saidWhere !== where && said.textContent) { said.textContent = ''; saidWhere = null; forget(); } lastWhere = where; }
    var m0 = session.mission(), act0 = m0.ranks && m0.ranks.active, caseKey = act0 ? act0.topic + ':' + ((m0.ranks.topics && m0.ranks.topics[act0.topic] || {}).opened || 0) + ':' + (act0.story ? 's' : 'f') : '', powerKey = m0.power && m0.power.on ? m0.power.on.join() : '';
    /* Choices never carry over: not into the next beat, not into the next case, and not past a change of the real switches. */
    if (v.beat !== lastBeat) { if (lastBeat !== null) Object.keys(ui).forEach(function (k) { delete ui[k]; }); lastBeat = v.beat; }
    if (caseKey !== lastCase) { Object.keys(ui).forEach(function (k) { if (k.indexOf('case.') === 0) delete ui[k]; }); lastCase = caseKey; }
    if (powerKey !== lastPower) { delete ui.power; lastPower = powerKey; }
    v = Story.view(ctx());
    var step = v.beat + '|' + v.step + '|' + caseKey, sameStep = step === stepKey; stepKey = step; if (!sameStep) forget();
    var key = JSON.stringify(v, function (k, x) { return typeof x === 'function' ? undefined : x; }) + JSON.stringify(ui);
    if (!force && key === drawn) return; if (key === drawn) return; drawn = key;
    var focus = doc.activeElement && body.contains(doc.activeElement) ? doc.activeElement.dataset.mid : null, n = 0;
    box.hidden = false; title.textContent = v.title + (v.left ? ' · ' + v.left + (v.left === 1 ? ' step left' : ' steps left') : '') + (v.rank ? ' · ' + v.rank : ''); text.textContent = v.text;
    if (invite) { invite.textContent = v.invite || ''; invite.hidden = !v.invite; }
    body.textContent = ''; made = []; figure = '';
    v.sections.forEach(function (sec) {
      var s = el('section', 'gx-m-section'); if (sec.id) s.id = sec.id; if (sec.heading) s.appendChild(el('h3', null, sec.heading)); if (sec.note) s.appendChild(el('p', 'gx-m-note', sec.note));
      var row = el('div', 'gx-m-row'); sec.controls.forEach(function (c) { control(c, n++, row); }); if (sec.controls.length) s.appendChild(row); body.appendChild(s);
    });
    /* A picture of the step, drawn from the mission's own state. The module escapes its text; a failure only leaves the picture out. */
    try { var fig = root.GenesisHost.Figures && root.GenesisHost.Figures.forStep(Object.assign(ctx(), { step: v.step, Expedition: root.GenesisExpedition })); if (fig) { figure = fig.svg; var fg = el('div', 'gx-m-figure'); fg.innerHTML = fig.svg; body.insertBefore(fg, body.firstChild); } } catch (e) { if (o.errors) o.errors.push('figure: ' + String(e && e.message || e)); }
    if (outcome) drawLine();
    if (focus) focusOn(focus === 'see-result' && line && !line.hidden && outcome.jump ? line.lastChild : again(focus, sameStep) || box.querySelector('summary')); /* a step with no button keeps the focus on the panel's title */
    refit();
  }
  return { render: render, ui: ui, said: function () { return said.textContent; } };
}
root.GenesisHost = root.GenesisHost || {};
root.GenesisHost.Panel = { create: create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
