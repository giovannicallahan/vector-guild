/* CC-06 integration checks without a browser: save feedback that never claims a write that did not happen, and
   Leave without saving that stays discarded. Usage: node qa/genesis-cc06.test.js */
const path = require('node:path'), assert = require('node:assert/strict');
const host = path.join(__dirname, '../game/genesis/host'), Session = require(host + '/session.js'), core = require(path.join(__dirname, '../game/genesis/core'));
let count = 0; const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };
function disk(map = new Map()) { const s = { map, puts: 0, deny: false, denyRead: false,
  getItem: k => { if (s.denyRead) throw new Error('denied'); return map.has(k) ? map.get(k) : null; }, removeItem: k => { map.delete(k); },
  setItem(k, v) { if (s.deny) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' }); s.puts++; map.set(k, String(v)); } }; return s; }
const begin = (d, events) => Session.create({ core, storage: d, onEvent: (n, x) => events.push([n, x]) });
const saved = ev => ev.filter(([n]) => n === 'saved').map(([, x]) => x);

test('a new expedition that was only opened: Pause and Resume write nothing and do not report a stored save', () => {
  const d = disk(), ev = [], s = begin(d, ev); s.start(); s.pause('user'); const r = s.save('pause'); s.resume();
  assert.equal(d.puts, 0); assert.equal(r.unchanged, true); assert.equal(r.written, false); assert.ok(saved(ev).every(x => x.written === false), 'the screen keeps "New expedition"');
});
test('after a real write the same Pause reports a stored save', () => {
  const d = disk(), ev = [], s = begin(d, ev); s.start(); s.go('surface'); const r = s.save('pause'); assert.equal(r.ok, true); assert.ok(d.puts > 0);
  ev.length = 0; const again = s.save('pause'); assert.equal(again.unchanged, true); assert.equal(again.written, true); assert.equal(saved(ev)[0].written, true);
});
test('a reopened expedition counts as stored from the start', () => {
  const d = disk(), s = begin(d, []); s.start(); s.go('surface'); s.save('pause');
  const ev = [], t = begin(d, ev); assert.equal(t.start().resumed, true); assert.equal(t.save('pause').written, true);
});
test('storage that cannot be read: nothing claims to be stored', () => {
  const d = disk(); d.denyRead = true; d.deny = true; const ev = [], s = begin(d, ev); const out = s.start(); assert.equal(out.ok, true);
  s.pause('user'); s.save('pause'); s.resume(); assert.ok(saved(ev).every(x => x.written === false)); assert.equal(d.puts, 0);
});
test('a pin whose write failed, then Leave without saving: later saves do nothing even when storage works again', () => {
  const d = disk(), ev = [], s = begin(d, ev); s.start(); s.go('surface'); s.save('pause'); const before = JSON.stringify([...d.map]);
  d.deny = true; s.pin('Lost'); assert.ok(ev.some(([n]) => n === 'save-failed'));
  s.abandon(); d.deny = false; const puts = d.puts;
  for (const why of ['pagehide', 'hidden', 'leave', 'auto']) assert.equal(s.save(why).code, 'abandoned');
  assert.equal(d.puts, puts); assert.equal(JSON.stringify([...d.map]), before, 'storage is exactly as before the pin');
  const t = begin(d, []); t.start(); assert.equal(t.markers().length, 0, 'the discarded pin does not come back');
});
test('the 5.1 home carries a visible way into the expedition (CX entry-audit-13)', () => {
  const fs = require('node:fs'), game = path.join(__dirname, '../game'), shell = fs.readFileSync(game + '/shell/shell.js', 'utf8'), home = fs.readFileSync(game + '/shell/home.js', 'utf8');
  const at = shell.indexOf("actions.push({label:'Expedition',place:'top',href:'genesis/index.html'"), show = shell.indexOf('function showHome('), mount = shell.indexOf('root.VGHome.mount(homeHost', show);
  assert.ok(at > show && at < mount, 'the action is added inside showHome, before the home is mounted');
  const line = shell.slice(shell.lastIndexOf('\n', at) + 1, at); assert.equal(line.trim(), '', 'added for every player, under no condition');
  assert.match(home, /if\(a\.place==='top'\)tools\.appendChild\(actionButton\(a\)\)/, 'the home draws top actions in its tool row');
  assert.match(home, /a\.href\?el\('a'/, 'an action with an href is a real link');
  assert.ok(fs.existsSync(game + '/genesis/index.html')); assert.match(shell.slice(at, at + 900), /Resume.*Start|Start.*Resume/);
  assert.doesNotMatch(shell.slice(at, at + 900), /vector-guild-save|setItem|removeItem/, 'the entry only reads whether an expedition exists');
});
console.log('PASS: ' + count + ' CC-06 tests.');
