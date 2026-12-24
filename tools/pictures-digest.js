/* One line per realm: a hash over every concept picture (SVG and say) at all 21 slider settings, before and after the check.
   Run: node tools/pictures-digest.js [--realm calc1]
   A refactor of game/pictures/<realm>.js (docs/PICTURES.md, "Problem pictures") must leave its realm's line unchanged. */
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), crypto = require('node:crypto');
const game = path.resolve(__dirname, '../game'), read = f => fs.readFileSync(path.join(game, f), 'utf8');
const at = process.argv.indexOf('--realm'), only = at < 0 ? null : process.argv[at + 1], packs = {};
vm.runInNewContext(read('realms/packs.js'), { window: packs });
if (at >= 0 && !Object.keys(packs.VG_PACKS).includes(only)) { console.error(`unknown realm "${only}"`); process.exit(1); }
for (const id of Object.keys(packs.VG_PACKS)) {
  if (only && id !== only) continue;
  const w = { VG_SEED: 0 }; w.window = w;
  const run = f => vm.runInNewContext(read(f), { window: w, Math, console });
  for (const f of packs.VG_PACKS[id].scripts) { if (f === 'handson.js') continue; try { run(f); } catch (e) { /* a page-only module */ } }
  run('pictures.js'); run('pictures/' + id + '.js');
  const hash = crypto.createHash('sha256'); let pictures = 0, drawings = 0, errors = 0;
  for (const q of w.QUESTS.filter(x => !x.parent && w.VGPics.has(id, x.id))) {
    pictures++;
    for (let t = -10; t <= 10; t++) for (const on of [false, true]) {
      let out; try { const d = w.VGPics.make(id, q.id, t, w.EXPERIMENTS[q.id](t).values, on); out = d.svg.replace(/vg[pv]\d+/g, '') + '\n' + d.say; } catch (e) { out = 'throws ' + e.message; errors++; }
      hash.update(`${q.id} ${t} ${on}\n${out}\n`); drawings++;
    }
  }
  console.log(`${id} ${hash.digest('hex').slice(0, 24)} ${pictures} pictures ${drawings} drawings${errors ? ` ${errors} errors` : ''}`);
}
