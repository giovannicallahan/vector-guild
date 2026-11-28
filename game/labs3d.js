/* The 3D bench: lab host for Scene3D models (docs/LABS3D.md). It fits the lab contract of app.js (html(q), mount(root, q))
   under the lab name 'scene3d'. A pack turns it on with labs: ['concept', 'scene3d']; realm.html then loads scene3d.js,
   this file and labs3d/<pack id>.js, whose models call Labs3D.register(realmId, modelId, model).
   In a mission it shows the model that lists the learn mission (a practice mission qNNb/c/d uses its parent qNN); in the
   Visual lab tab it offers every model of the realm. Models open on their own numbers, never the mission's. */
(function (root) {
'use strict';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => !Number.isFinite(n) ? '—' : Math.abs(n) < 1e-10 ? '0' : Number(n.toPrecision(4)).toString().replace('-', '−');
const registry = new Map(); // realmId -> Map(modelId -> model)

/* ---------- registration ---------- */
function fail(where, why) { throw new Error(`Labs3D.register(${where}): ${why}`); }
function checkControl(c, where) {
  if (!c || typeof c !== 'object') fail(where, 'every control is an object');
  if (typeof c.id !== 'string' || !/^[a-zA-Z][a-zA-Z0-9]*$/.test(c.id)) fail(where, 'control id: letters and digits, starting with a letter');
  if (typeof c.label !== 'string' || !c.label.trim()) fail(where, `control ${c.id}: label text`);
  if (c.type === 'range') {
    if (![c.min, c.max, c.step, c.value].every(Number.isFinite) || !(c.min < c.max) || !(c.step > 0) || c.value < c.min || c.value > c.max) fail(where, `control ${c.id}: range needs finite min < max, step > 0 and min ≤ value ≤ max`);
  } else if (c.type === 'select') {
    if (!Array.isArray(c.options) || !c.options.length || !c.options.every(o => o && typeof o.value === 'string' && typeof o.label === 'string')) fail(where, `control ${c.id}: select needs options [{ value, label }]`);
    if (!c.options.some(o => o.value === c.value)) fail(where, `control ${c.id}: value must be one of the options`);
  } else fail(where, `control ${c.id}: type is 'range' or 'select'`);
}
function register(realmId, modelId, model) {
  const where = `${realmId}, ${modelId}`;
  if (typeof realmId !== 'string' || !/^[a-z][a-z0-9]*$/.test(realmId)) fail(where, 'realmId is the pack id, e.g. calc3');
  if (typeof modelId !== 'string' || !/^[a-z][a-z0-9-]*$/.test(modelId) || /^q\d/.test(modelId)) fail(where, 'modelId: lowercase letters, digits and hyphens, not starting with q and a digit');
  if (!model || typeof model !== 'object') fail(where, 'model object');
  for (const k of ['title', 'intro']) if (typeof model[k] !== 'string' || !model[k].trim()) fail(where, k + ': text');
  if (!(typeof model.notice === 'string' && model.notice.trim()) && typeof model.notice !== 'function') fail(where, 'notice: text, or a function of the params that returns text');
  if (!Array.isArray(model.missions) || !model.missions.every(id => typeof id === 'string' && /^q\d{2}$/.test(id))) fail(where, "missions: learn mission ids like ['q07']");
  if (!Array.isArray(model.controls)) fail(where, 'controls: a list (it may be empty)');
  const seen = new Set();
  for (const c of model.controls) { checkControl(c, where); if (seen.has(c.id)) fail(where, `control ${c.id} appears twice`); seen.add(c.id); }
  for (const k of ['build', 'readout']) if (typeof model[k] !== 'function') fail(where, k + ': a function');
  if (model.animate && !(model.controls.some(c => c.id === model.animate.control && c.type === 'range') && model.animate.seconds > 0)) fail(where, 'animate: { control: <id of a range control>, seconds: > 0 }');
  if (!registry.has(realmId)) registry.set(realmId, new Map());
  const realm = registry.get(realmId);
  if (realm.has(modelId)) fail(where, 'this model id is already registered for the realm');
  realm.set(modelId, Object.freeze(Object.assign({}, model, { id: modelId, realm: realmId, missions: model.missions.slice() })));
}
const models = realmId => Array.from((registry.get(realmId) || new Map()).values());
const realms = () => Array.from(registry.keys());
/* The learn mission whose concept a mission teaches: a practice mission's parent, or qNN for qNNb, qNNc, qNNd. */
const conceptId = q => !q ? null : q.parent || (/^(q\d+)[a-z]$/.exec(q.id || '') || [])[1] || q.id;
const modelFor = (realmId, q) => { const id = conceptId(q); return id ? models(realmId).find(m => m.missions.includes(id)) || null : null; };
const defaults = model => { const p = {}; for (const c of model.controls) p[c.id] = c.value; return p; };
/* The readout as rows [label, value, unit]; every value is a finite number, or null where the quantity has no value at
   this setting (at a point charge, say): that row shows its fourth item, or 'undefined', in place of the number. */
function readRows(model, params) {
  const rows = model.readout(params);
  if (!Array.isArray(rows) || !rows.length) throw new Error('readout must return at least one row [label, value, unit]');
  return rows.map(r => { if (!Array.isArray(r) || typeof r[0] !== 'string' || !(Number.isFinite(r[1]) || r[1] === null) || (r[3] !== undefined && typeof r[3] !== 'string')) throw new Error('readout rows are [label, finite number or null, unit?, text for null?]'); return r; });
}
const rowText = r => r[1] === null ? (r[3] || 'undefined') : fmt(r[1]) + (r[2] ? ' ' + r[2] : '');
const rowsHTML = rows => rows.map(r => `<span>${esc(r[0])}</span><span>${esc(rowText(r))}</span>`).join('');
const noticeOf = (model, params) => typeof model.notice === 'function' ? String(model.notice(params)) : model.notice;
const realmOf = () => root && root.REALM && (root.REALM.id) || null;

/* ---------- page ---------- */
const css = `.labs3d .l3-controls{display:grid;grid-template-columns:minmax(0,1fr);gap:8px 18px;margin:12px 0}.labs3d .l3-field{display:block;min-width:0;font-size:14px;color:#c1d8d4}.labs3d .l3-field b{color:#edf0dd;font-weight:700}.labs3d input[type=range]{display:block;width:100%;min-height:44px;margin:0;accent-color:#d4f36a}.labs3d select{display:block;width:100%;max-width:100%;min-width:0;min-height:44px;margin-top:4px;padding:8px;box-sizing:border-box;background:#0c2029;color:#edf0dd;border:1px solid #577d7e;border-radius:5px;font-size:14px}.labs3d .lab-controls button{min-height:44px;min-width:44px;padding:10px 12px}.labs3d .l3-view{display:flex;flex-wrap:nowrap;gap:0;margin:8px 0;max-width:100%}.labs3d .l3-view button{flex:1 1 0;min-width:0;max-width:64px;min-height:44px;height:44px;margin:0;padding:0;border-radius:0;font-size:19px;line-height:1;display:flex;align-items:center;justify-content:center}.labs3d .l3-view button+button{margin-left:-1px}.labs3d .l3-view button:first-child{border-radius:8px 0 0 8px}.labs3d .l3-view button:last-child{border-radius:0 8px 8px 0}.labs3d .l3-view button:focus-visible{position:relative;z-index:1}.labs3d .l3-notice{background:#132a31;border:1px solid #2f4d50;border-radius:8px;padding:9px 12px;color:#dce8df}.labs3d .l3-readout{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;font-variant-numeric:tabular-nums}.labs3d .l3-readout span:nth-child(even){text-align:right;color:#edf0dd;font-weight:700}.labs3d .l3-note{font-size:12px;color:#91a29f}.labs3d-host .l3-chooser-label{display:block;color:#c1d8d4;font-size:14px;margin:8px 0}.labs3d .space-canvas{max-width:100%}.labs3d [hidden]{display:none!important}.labs3d .l3-canvas{touch-action:pan-y}@media(min-width:651px){.labs3d .l3-controls{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
/* One compact row of icon buttons (44 px tall, sharing the width), each with its name for screen readers and a tooltip. */
const VIEW_BUTTONS = [['left', '↶', 'Turn left'], ['right', '↷', 'Turn right'], ['up', '↑', 'Tilt up'], ['down', '↓', 'Tilt down'], ['in', '+', 'Zoom in'], ['out', '−', 'Zoom out'], ['reset', '⌂', 'Reset view']];
/* How to move the view (the canvas's label). On a touch screen a sideways drag turns the model and an up-or-down swipe
   scrolls the page; the view buttons tilt and zoom. */
const HELP = 'Drag sideways to turn it (a mouse drag also tilts it). Arrow keys turn and tilt it, plus and minus zoom, Home resets the view; the buttons below do the same.';
const stepText = (c, v) => { const d = (String(c.step).split('.')[1] || '').length; return Number(v).toFixed(d).replace('-', '−'); };
function controlHTML(c, model) {
  const id = `l3-${model.realm}-${model.id}-${c.id}`;
  if (c.type === 'select') return `<label class="l3-field" for="${esc(id)}">${esc(c.label)}<select id="${esc(id)}" data-l3-control="${esc(c.id)}">${c.options.map(o => `<option value="${esc(o.value)}"${o.value === c.value ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select></label>`;
  return `<label class="l3-field" for="${esc(id)}">${esc(c.label)}: <b data-l3-value="${esc(c.id)}">${esc(stepText(c, c.value))}</b><input id="${esc(id)}" type="range" data-l3-control="${esc(c.id)}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></label>`;
}
function panelHTML(model, q) {
  const p = defaults(model);
  let rows = []; try { rows = readRows(model, p); } catch (e) { rows = []; }
  return `<section class="labs3d visual-tool" data-l3-realm="${esc(model.realm)}" data-l3-model="${esc(model.id)}"><div class="eyebrow">TURN IT AROUND / 3D MODEL</div><h3>${esc(model.title)}</h3><p>${esc(model.intro)}</p>`
    + `<canvas class="space-canvas l3-canvas" tabindex="0" role="img" aria-label="${esc(model.title)}: a 3D view. ${esc(HELP)}"></canvas>`
    + `<div class="l3-view" role="group" aria-label="Move the view">${VIEW_BUTTONS.map(([k, icon, name]) => `<button type="button" class="secondary" data-l3-view="${k}" aria-label="${name}" title="${name}"><span aria-hidden="true">${icon}</span></button>`).join('')}</div>`
    + (model.animate ? `<div class="lab-controls l3-play-row" hidden><button type="button" class="secondary" data-l3-play>▶ Play the sweep</button></div>` : '')
    + (model.controls.length ? `<div class="l3-controls">${model.controls.map(c => controlHTML(c, model)).join('')}</div>` : '')
    + `<p class="l3-notice"><b>What to notice:</b> <span data-l3-notice>${esc(noticeOf(model, p))}</span></p>`
    + `<output class="space-output l3-readout" aria-live="polite">${rowsHTML(rows)}</output>`
    + `<p class="l3-note">${q ? 'These are practice numbers, not the mission’s numbers. ' : ''}Exploring does not submit a mission answer or award progress.</p></section>`;
}
/* html(q): in a mission, the model for its concept or nothing; with no mission (the Visual lab tab), every model of
   the realm with a chooser. realmId defaults to window.REALM.id. */
function html(q, realmId) {
  realmId = realmId || realmOf();
  if (!realmId) return '';
  if (q) { const m = modelFor(realmId, q); return m ? `<div class="labs3d-host"><style>${css}</style>${panelHTML(m, q)}</div>` : ''; }
  const all = models(realmId);
  if (!all.length) return '';
  const chooser = all.length > 1 ? `<label class="l3-chooser-label">3D model <select class="l3-chooser" data-l3-chooser aria-label="Choose a 3D model">${all.map(m => `<option value="${esc(m.id)}">${esc(m.title)}</option>`).join('')}</select></label>` : '';
  return `<div class="labs3d-host" data-l3-realm="${esc(realmId)}"><style>${css}</style>${chooser}<div class="l3-stage">${panelHTML(all[0], null)}</div></div>`;
}

/* Mount one panel. Returns its disposer: it stops the sweep and the scene (queued paints, animation, listeners), and
   after it no callback touches the panel again. */
function mountPanel(el, model, q) {
  if (el.dataset.mounted) return null; el.dataset.mounted = '1';
  const S = root.Scene3D, out = el.querySelector('.l3-readout'), noticeEl = el.querySelector('[data-l3-notice]');
  const params = defaults(model);
  const canvas = el.querySelector('canvas');
  let scene = null;
  try { scene = S && canvas ? S.create(canvas, { view: model.view, label: canvas.getAttribute('aria-label') }) : null; } catch (e) { scene = null; }
  const drawn = !!(scene && scene.ok);
  let stop = null, disposed = false;
  /* No 2D canvas: hide the blank canvas and the view buttons; the controls, notice and numbers still work. */
  if (!drawn) { if (canvas) canvas.hidden = true; const vb = el.querySelector('.l3-view'); if (vb) vb.hidden = true; }
  function update() {
    if (disposed) return;
    const p = Object.freeze(Object.assign({}, params));
    try {
      if (drawn) { scene.clear(); model.build(scene, p); scene.render(); }
      out.innerHTML = rowsHTML(readRows(model, p));
      noticeEl.textContent = noticeOf(model, p);
    } catch (e) { out.textContent = 'This setting could not be drawn: ' + e.message; }
    if (!drawn) out.insertAdjacentHTML('afterbegin', '<span>The 3D view cannot be drawn on this device; the numbers still follow the controls.</span><span></span>');
  }
  const off = [];
  const listen = (node, type, fn) => { node.addEventListener(type, fn); off.push(() => node.removeEventListener(type, fn)); };
  const inputs = Array.from(el.querySelectorAll('[data-l3-control]'));
  const setValue = (c, v) => { params[c.id] = c.type === 'range' ? Number(v) : String(v); const b = el.querySelector(`[data-l3-value="${c.id}"]`); if (b) b.textContent = stepText(c, params[c.id]); };
  inputs.forEach(input => {
    const c = model.controls.find(x => x.id === input.dataset.l3Control); if (!c) return;
    const on = () => { if (stop) { stop(); stop = null; } setValue(c, input.value); update(); };
    listen(input, 'input', on); listen(input, 'change', on);
  });
  if (drawn) el.querySelectorAll('[data-l3-view]').forEach(b => listen(b, 'click', () => {
    if (disposed) return; const k = b.dataset.l3View, s = 0.2;
    if (k === 'left') scene.orbit(-s, 0); else if (k === 'right') scene.orbit(s, 0); else if (k === 'up') scene.orbit(0, s); else if (k === 'down') scene.orbit(0, -s);
    else if (k === 'in') scene.zoomBy(1.2); else if (k === 'out') scene.zoomBy(1 / 1.2); else scene.resetView();
  }));
  /* The animation sweeps one range control from its minimum to its maximum. With reduced motion nothing plays: the
     static frame and the slider stay, and the Play button stays hidden. Any touch of a control stops the sweep. */
  if (model.animate && drawn && S.reducedMotion && !S.reducedMotion()) {
    const c = model.controls.find(x => x.id === model.animate.control), input = inputs.find(i => i.dataset.l3Control === c.id), row = el.querySelector('.l3-play-row');
    const sweep = () => {
      if (disposed) return;
      if (stop) stop();
      const steps = Math.round((c.max - c.min) / c.step);
      stop = scene.play(model.animate.seconds, t => {
        if (disposed) return;
        const v = Number((c.min + Math.round(t * steps) * c.step).toFixed(10));
        if (v !== params[c.id]) { setValue(c, v); if (input) input.value = String(v); update(); }
      }, () => { stop = null; });
    };
    if (row) { row.hidden = false; const b = row.querySelector('[data-l3-play]'); if (b) listen(b, 'click', sweep); }
    scene.whenVisible(sweep);
  }
  update();
  return () => {
    if (disposed) return; disposed = true;
    if (stop) { try { stop(); } catch (e) { /* gone */ } stop = null; }
    if (scene) { try { scene.destroy(); } catch (e) { /* gone */ } }
    off.forEach(f => f()); off.length = 0;
    delete el.dataset.mounted;
  };
}
/* Mount every bench under root0. Returns one disposer for all of them (call it before the views are closed, replaced
   or left); the Visual lab chooser disposes the old model before it draws the new one. */
function mount(root0, q) {
  const all = [];
  (root0 && root0.querySelectorAll ? Array.from(root0.querySelectorAll('.labs3d-host')) : []).forEach(host => {
    if (host.dataset.mounted) return; host.dataset.mounted = '1';
    const chooser = host.querySelector('[data-l3-chooser]'), realmId = host.dataset.l3Realm;
    let panels = [];
    const disposeStage = () => { panels.forEach(f => f()); panels = []; };
    const mountStage = () => host.querySelectorAll('.labs3d').forEach(el => { const m = models(el.dataset.l3Realm).find(x => x.id === el.dataset.l3Model); const d = m ? mountPanel(el, m, q) : null; if (d) panels.push(d); });
    const onChoose = () => {
      const m = models(realmId).find(x => x.id === chooser.value); if (!m) return;
      disposeStage(); host.querySelector('.l3-stage').innerHTML = panelHTML(m, null); mountStage();
    };
    if (chooser) chooser.addEventListener('change', onChoose);
    mountStage();
    all.push(() => { disposeStage(); if (chooser) chooser.removeEventListener('change', onChoose); delete host.dataset.mounted; });
  });
  let done = false;
  return () => { if (done) return; done = true; all.forEach(f => f()); };
}

const Labs3D = { register, models, realms, modelFor, conceptId, defaults, readRows, noticeOf, html, mount, format: fmt };
if (typeof module !== 'undefined' && module.exports) module.exports = Labs3D;
if (root) root.Labs3D = Labs3D;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
