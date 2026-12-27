/* CC-07 r02: the realm page's own backup (game/app.js) tells a map-only file from a complete one. Source checks; the
   behaviour of exportBackup and importAny is in qa/genesis-backup.test.js. */
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const app = fs.readFileSync(path.join(__dirname, '../game/app.js'), 'utf8'), shell = fs.readFileSync(path.join(__dirname, '../game/shell/shell.js'), 'utf8');
let n = 0; const test = (name, fn) => { fn(); n++; console.log('ok   ' + name); };
test('the realm export keeps the whole export result and updates this realm', () => {
  assert.match(app, /const out=typeof store\.exportBackup==='function'\?store\.exportBackup\(\):\{data:store\.exportAll\(\),skipped:null\},all=out\.data;lastSkipped=out\.skipped\|\|null;all\.realms\[realmId\]=sliceOf\(state\);return all/);
});
test('a map-only file is named as such, with the reason', () => {
  assert.match(app, /lastSkipped\?'Saved as mathcosmos-save\.json\. It holds your map progress only\. The expedition is not in it: '\+lastSkipped\.reason:'Saved as mathcosmos-save\.json\. Keep it somewhere safe\.'/);
});
test('a map-only file does not stop the backup reminder, on the realm page, its banner, or the map', () => {
  assert.match(app, /if\(!lastSkipped&&store\?\.meta&&store\.putMeta\)\{const m=store\.meta\(\);m\.backup=/);
  assert.match(app, /if\(!lastSkipped\)store\?\.markBackup\?\.\(\)/);
  assert.match(shell, /if\(!out\.skipped&&typeof Save\.markBackup==='function'\)Save\.markBackup\(\)/);
});
test('the realm restore names the expedition before a combined file replaces it, and shows a partial result', () => {
  assert.match(app, /s\.genesis!==undefined\?'Replace your progress in every realm, and the expedition, with this save\?':'Replace your progress in every realm with this save\?'/);
  assert.match(app, /if\(r\.partial&&r\.message\)dc\.querySelector\('\.feedback'\)\.textContent=r\.message;else dialog\.close\(\)/);
});
console.log('PASS: ' + n + ' realm backup tests.');
