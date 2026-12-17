/* Concept pictures (game/pictures.js, game/pictures/<realm>.js; docs/PICTURES.md).
   Run: node qa/pictures.test.js [--realm calc1] [--sheet out.svg --from 0 --t 2]
   For every learn mission without a 3D model, at every slider setting, before and after the check:
   it draws without an error; no NaN, Infinity or "undefined"; every text is inside the frame; texts do not cover each
   other; there is one short plain sentence; the answer is not written before the check; the check changes the picture;
   and the picture follows the slider. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const game = path.resolve(__dirname, '../game'), read = f => fs.readFileSync(path.join(game, f), 'utf8');
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const only = arg('--realm'), packsWindow = {};
vm.runInNewContext(read('realms/packs.js'), { window: packsWindow });

function load(id) {
  const w = { VG_SEED: 0 }; w.window = w;
  const run = f => vm.runInNewContext(read(f), { window: w, Math, console });
  for (const f of packsWindow.VG_PACKS[id].scripts) { if (f === 'handson.js') continue; try { run(f); } catch (e) { /* a page-only module */ } }
  return { w, run };
}
const problems = [], bad = (where, what) => problems.push(where + ': ' + what);
let pictures = 0, realms = 0; const sheet = [];
for (const id of Object.keys(packsWindow.VG_PACKS)) {
  if (only && id !== only) continue;
  const { w, run } = load(id), modelled = new Set();
  if ((w.REALM?.features?.labs || []).includes('scene3d')) { ['scene3d.js', 'labs3d.js', 'labs3d/' + id + '.js'].forEach(run); w.Labs3D.models(id).forEach(m => (m.missions || []).forEach(q => modelled.add(q))); }
  if (!fs.existsSync(path.join(game, 'pictures', id + '.js'))) { bad(id, 'no file game/pictures/' + id + '.js'); continue; }
  run('pictures.js'); run('pictures/' + id + '.js'); realms++;
  for (const q of w.QUESTS.filter(x => !x.parent)) {
    const at = id + ' ' + q.id; if (!w.VGPics.has(id, q.id)) { if (!modelled.has(q.id)) bad(at, 'no picture'); continue; }
    const seen = new Set(), said = new Set(), note = (k, what) => { if (!said.has(k)) { said.add(k); bad(at, what); } }; pictures++;
    for (let t = -10; t <= 10; t++) {
      const m = w.EXPERIMENTS[q.id](t), target = w.VGPics.num(Number(m.target)), pair = [];
      for (const on of [false, true]) {
        let d; try { d = w.VGPics.make(id, q.id, t, m.values, on); } catch (e) { note('throw', `t=${t} on=${on} throws: ${e.message}`); continue; }
        pair.push(d.svg.replace(/vg[pv]\d+/g, '')); if (!on) seen.add(pair[0]);
        if (/NaN|Infinity|undefined|\[object/.test(d.svg)) note('nan', `t=${t} on=${on}: NaN, Infinity or undefined in the drawing`);
        if (!d.say || d.say.length > 150 || !/[.?!]$/.test(d.say)) note('say', `say needs one sentence of at most 150 characters (${d.say.length})`);
        for (const { P } of d.info) {
          const texts = P.blocks.filter(b => b.s !== undefined);
          for (const b of texts) {
            if (b.x < -1 || b.x + b.w > d.width + 1 || b.y < -2 || b.y + b.h > P.h + 2) note('out', `t=${t} on=${on}: "${b.s}" runs out of the frame`);
            if (!on && !b.tick && !b.cell && b.s.split(/[^0-9.,−]+/).map(x => x.replace(/[.,]$/, '')).includes(target) && target.length > 1 && !(m.setup || q.prompt || '').includes(target)) note('leak', `t=${t}: "${b.s}" shows the answer ${target} before the check`);
          }
          for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i], b = texts[j]; if (a.cell && b.cell) continue; const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (ox > 4 && oy > 4) note('overlap', `t=${t} on=${on}: "${a.s}" covers "${b.s}"`); }
        }
      }
      if (pair.length === 2 && pair[0] === pair[1]) note('same', `t=${t}: the check changes nothing in the picture`);
      if (t === Number(arg('--t') || 2) && arg('--sheet')) for (const on of process.argv.includes('--after') ? [true] : [false, true]) try { sheet.push({ name: `${q.id} ${on ? 'after' : 'before'}`, d: w.VGPics.make(id, q.id, t, m.values, on) }); } catch (e) { /* reported above */ }
    }
    if (seen.size < 2) note('still', 'the picture does not follow the slider');
  }
}
/* A contact sheet to look at (--after: only the pictures after the check, 24 missions a sheet): node qa/pictures.test.js --realm calc1 --sheet out.svg --from 0 --t 2, then rsvg-convert out.svg -o out.png */
if (arg('--sheet')) {
  const from = Number(arg('--from') || 0) * (process.argv.includes('--after') ? 1 : 2), list = sheet.slice(from, from + 24), cols = 6, high = []; let body = '', y = 0;
  for (let i = 0; i < list.length; i += cols) { const row = list.slice(i, i + cols), h = Math.max(...row.map(x => Number(x.d.svg.match(/viewBox="0 0 340 ([\d.]+)"/)[1]))); row.forEach((x, j) => { const k = Number(x.d.svg.match(/viewBox="0 0 340 ([\d.]+)"/)[1]); body += `<text x="${j * 350 + 8}" y="${y + 15}" fill="#fff" font-size="13">${x.name}</text>` + x.d.svg.replace('<svg ', `<svg x="${j * 350 + 5}" y="${y + 20}" width="340" height="${k}" `); }); y += h + 30; high.push(h); }
  fs.writeFileSync(arg('--sheet'), `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * 350}" height="${y}" font-family="Helvetica"><rect width="100%" height="100%" fill="#0b171b"/>${body}</svg>`);
}
for (const p of problems) console.error('FAIL ' + p);
if (problems.length) { console.error(`${problems.length} problems`); process.exit(1); }
if (!only) assert.equal(realms, Object.keys(packsWindow.VG_PACKS).length, 'every realm has pictures');
console.log(`pictures: ${pictures} drawings in ${realms} realm${realms === 1 ? '' : 's'}, at 21 settings, before and after the check`);
