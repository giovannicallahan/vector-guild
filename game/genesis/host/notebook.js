/* Genesis host: the field notebook, read only. window.GenesisHost.Notebook, or require() in Node.
   It shows what the expedition has written down: each reading with its instrument, value, unit and uncertainty, what it
   looked like, and a reading that could not be taken with its reason (never as zero). Nothing here changes the mission. */
(function (root) {
'use strict';
function cap(t) { t = String(t); return t.charAt(0).toUpperCase() + t.slice(1); }
function number(e) { return e.value + (e.unit ? ' ' + e.unit : '') + (e.uncertainty !== null && e.uncertainty !== undefined ? ' ± ' + e.uncertainty : ''); }
/* One reading -> { title, detail } in plain words. */
function entry(e, i) {
  var what = e.quantity ? cap(e.quantity) : 'Reading', by = e.instrument ? ' by ' + e.instrument : '', of = e.source ? ' of ' + e.source : '';
  var took = e.value === null || e.value === undefined ? (e.missing ? 'Not taken: ' + e.missing + '.' : 'No number.') : number(e) + '.';
  var more = [];
  if (e.appearance) more.push('Seen: ' + e.appearance + '.');
  if (e.treatment) more.push('After: ' + e.treatment + '.');
  if (e.site) more.push('At ' + e.site + (e.tempC !== null && e.tempC !== undefined ? ', ' + e.tempC + ' °C' : '') + '.');
  if (e.calibration) more.push('Checked against: ' + e.calibration + '.');
  return { id: e.id, title: what + of + by, detail: took + (more.length ? ' ' + more.join(' ') : '') };
}
/* A conclusion is { inference, evidence: [ids], next, guided } (or plain words in an old record). */
function concluded(c) {
  if (typeof c === 'string') return c + '.';
  if (!c || typeof c !== 'object') return 'recorded.';
  var out = (typeof c.inference === 'string' && c.inference ? c.inference : 'recorded') + '.';
  if (Array.isArray(c.evidence) && c.evidence.length) out += ' From: ' + c.evidence.map(String).join(', ') + '.';
  if (typeof c.next === 'string' && c.next) out += ' Next: ' + c.next + '.';
  if (c.guided) out += ' With guidance.';
  return out;
}
function trial(t, i) {
  var out = 'Trial ' + (i + 1) + ': ' + (t.prediction ? 'predicted ' + t.prediction + '. ' : '') + (t.conclusion ? 'Concluded: ' + concluded(t.conclusion) : 'No conclusion yet.');
  return { id: t.id || 't' + (i + 1), title: 'Paired trial ' + (i + 1), detail: out };
}
/* Everything in the notebook, oldest first: { count, items: [{ id, title, detail }], empty } */
function read(mission) {
  var book = mission && mission.notebook, list = book && Array.isArray(book.entries) ? book.entries : [], trials = book && Array.isArray(book.trials) ? book.trials : [];
  var items = list.map(entry).concat(trials.map(trial));
  return { count: list.length, items: items, empty: items.length ? '' : 'Nothing is written down yet. Readings you take are recorded here.' };
}
/* Draw into the dialog's list. Text only, so nothing from a save file is ever treated as markup. */
function fill(doc, mission) {
  var into = doc.getElementById('gx-notebook-list'), note = doc.getElementById('gx-notebook-note'), r = read(mission); if (!into) return r;
  into.textContent = '';
  r.items.forEach(function (it) { var li = doc.createElement('li'), b = doc.createElement('strong'), p = doc.createElement('span'); b.textContent = it.title; p.textContent = ' ' + it.detail; li.appendChild(b); li.appendChild(p); into.appendChild(li); });
  if (note) note.textContent = r.empty || (r.count === 1 ? '1 reading.' : r.count + ' readings.');
  return r;
}
root.GenesisHost = root.GenesisHost || {};
root.GenesisHost.Notebook = { read: read, fill: fill };
if (typeof module !== 'undefined' && module.exports) module.exports = root.GenesisHost.Notebook;
})(typeof globalThis !== 'undefined' ? globalThis : this);
