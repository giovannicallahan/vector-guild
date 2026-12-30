#!/usr/bin/env node
/* Writes the precache list and the cache version into game/sw.js, from the files actually in game/.
   Run after any change under game/:   node tools/build-sw.js
   Check only (exit 1 when stale):     node tools/build-sw.js --check
   The version is a hash of every listed file's path and bytes, so any change gives the cache a new name
   and the browser installs the new service worker. HASHES holds each file's own hash (first 12 hex digits of its
   SHA-256, in FILES order): an update copies the files whose hash did not change from the previous offline copy
   instead of downloading them again. qa/install.test.js runs the same check.
   PACKS lists the files that wait for a click on the Offline panel (packOf below) with their sizes; every other file is
   the core, which installs by itself. Prints the size of each.
   EXCLUDE is also what build-apk.sh and app/build.gradle leave out of the APK: the two old preview pages, deleted from
   game/ in 4.4 and listed so that a copy put back never ships (qa/android.test.js). */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const game = path.resolve(__dirname, '../game');
const SW = path.join(game, 'sw.js');
/* Not on the website (the two preview pages), or not a file to cache (the worker itself). */
const EXCLUDE = new Set(['home-preview.html', 'collection/preview.html', 'sw.js']);
const START = '/* precache:start */', END = '/* precache:end */';

function listFiles() {
  const out = [];
  (function walk(dir, rel) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), r);
      /* Stream lesson recordings on demand. Cache the shared animation and timing data for the installed game. */
      else if (e.isFile() && !EXCLUDE.has(r) && !/^voice\/[^/]+\//.test(r)) out.push(r);
    }
  })(game, '');
  return out.sort();
}
const digestOf = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(game, f))).digest();
function versionOf(files) {
  const h = crypto.createHash('sha256');
  for (const f of files) { h.update(f + '\0'); h.update(digestOf(f)); }
  return h.digest('hex').slice(0, 12);
}
function hashesOf(files) { return files.map(f => digestOf(f).toString('hex').slice(0, 12)); }

/* Which files are not core. A universe's pack holds the narration of its planets (the id is in the file name), the
   Statistics films, its short lessons, and the filmed openings of its projects. The clip names carry no id, so their
   owners are read from the lessons themselves. A clip used in several universes goes to the shared pack, and so does the
   narration of short lessons whose universe has no other recording. No file is in two packs. */
function packRules() {
  const page = fs.readFileSync(path.join(game, 'learn.html'), 'utf8'), w = {};
  w.window = w;
  const context = vm.createContext(w);
  for (const [, f] of page.matchAll(/<script src="(stem\/(?:syllabus|worlds\/[\w-]+)\.js)"/g))
    if (!/\/(progress|bridges|atlas|course)\.js$/.test(f)) vm.runInContext(fs.readFileSync(path.join(game, f), 'utf8'), context, { filename: f });
  const clips = new Map(), fields = new Map();
  for (const [id, lesson] of Object.entries(w.PlanetLessons)) if (lesson.clip) {
    const u = id.slice(0, 3), had = clips.get(lesson.clip);
    clips.set(lesson.clip, had && had !== u ? 'shared' : u);
  }
  const dir = path.join(game, 'stem/field');
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.js'))
    for (const [, id, u] of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/id:'(M\d\d)',city:'(U\d\d)-/g)) fields.set(id, u);
  /* Pictures that a stylesheet needs are part of a page, so they are core. */
  const styled = new Set();
  (function walk(at) {
    for (const e of fs.readdirSync(at, { withFileTypes: true })) {
      const p = path.join(at, e.name);
      if (e.isDirectory()) walk(p);
      else if (p.endsWith('.css')) for (const [, u] of fs.readFileSync(p, 'utf8').matchAll(/url\(["']?([^"')#?]+)/g)) styled.add(path.relative(game, path.resolve(at, u)).split(path.sep).join('/'));
    }
  })(game);
  const narrated = new Set(fs.readdirSync(path.join(game, 'films/worlds')).map(f => /^(U\d\d)-/.exec(f)?.[1]).filter(Boolean));
  return { universes: w.STEMSyllabus.universes, clips, fields, styled, narrated };
}
function packOf(f, rules) {
  if (rules.styled.has(f)) return null;
  if (/^music\/.*\.mp3$/.test(f)) return 'music';
  if (/^orbit\/deep\//.test(f)) return 'skies';
  if (/^films\/[^/]+\.(mp4|webp)$/.test(f)) return 'films';
  if (/^films\/statistics\/.*\.(mp4|webp|m4a)$/.test(f)) return 'U01';
  const m = /^films\/(worlds|field)\/([\w-]+)\.(mp4|jpg|m4a)$/.exec(f);
  if (!m) return null;
  const [, kind, name] = m;
  let pack = /^U\d\d-/.test(name) ? name.slice(0, 3) : kind === 'worlds' ? rules.clips.get(name) :
    rules.fields.get({ pond: 'M19', orchard: 'M16' }[name] || name);
  if (!pack) throw new Error('No lesson uses ' + f + ', so it has no download pack (tools/build-sw.js).');
  return pack === 'shared' || rules.narrated.has(pack) ? pack : 'shared';
}
function packsOf(files) {
  const rules = packRules(), packs = new Map(), names = { music: 'Music', films: 'Classic films', skies: 'Sharper skies', shared: 'Shared project films' };
  const order = ['music', 'films', 'skies', ...rules.universes.map(u => u.id), 'shared'];
  for (const u of rules.universes) names[u.id] = u.name;
  let core = 0;
  files.forEach((f, i) => {
    const id = packOf(f, rules), size = fs.statSync(path.join(game, f)).size;
    if (!id) { core += size; return; }
    if (!packs.has(id)) packs.set(id, { id, title: names[id], bytes: 0, runs: [], sizes: [] });
    const p = packs.get(id), last = p.runs.at(-1);
    if (last && last[1] === i - 1) last[1] = i; else p.runs.push([i, i]);
    p.bytes += size; p.sizes.push(size);
  });
  return { core, packs: order.filter(id => packs.has(id)).map(id => packs.get(id)) };
}
function block(files, version, hashes) {
  const { core, packs } = packsOf(files);
  return START + "\nvar VERSION='" + version + "';\nvar FILES=" + JSON.stringify(files) + ';\nvar HASHES=' + JSON.stringify(hashes || hashesOf(files)) +
    ';\n/* Core size in bytes, then the optional packs: runs are first and last places in FILES, sizes follow the same order. */\nvar CORE_BYTES=' + core + ';\nvar PACKS=' + JSON.stringify(packs) + ';\n' + END;
}
function expected(src) {
  require('./stem/build-lab-styles.cjs').sync(true);
  const {current}=require('./stem/engine-lock.json');
  const location='genesis/private/runtime.js';
  if(!fs.existsSync(path.join(game,location))||digestOf(location).toString('hex')!==current.distribution.sha256)
    throw Error('Verify the browser runtime against the distribution digest in tools/stem/engine-lock.json.');
  const a = src.indexOf(START), b = src.indexOf(END);
  if (a < 0 || b < a) throw new Error('game/sw.js has lost its precache markers');
  const files = listFiles(), version = versionOf(files), hashes = hashesOf(files);
  return { files, version, hashes, src: src.slice(0, a) + block(files, version, hashes) + src.slice(b + END.length) };
}
module.exports = { packsOf, listFiles, versionOf, hashesOf, expected, EXCLUDE, SW };

if (require.main === module) {
  if (!process.argv.includes('--check')) require('./stem/build-lab-styles.cjs').sync(false);
  const src = fs.readFileSync(SW, 'utf8'), want = expected(src);
  if (process.argv.includes('--check')) {
    if (want.src !== src) { console.error('game/sw.js is stale. Run: node tools/build-sw.js'); process.exit(1); }
    console.log('game/sw.js is up to date: ' + want.files.length + ' files, version ' + want.version);
  } else {
    if (want.src !== src) fs.writeFileSync(SW, want.src);
    console.log((want.src !== src ? 'wrote' : 'unchanged') + ' game/sw.js: ' + want.files.length + ' files, version ' + want.version);
    const { core, packs } = packsOf(want.files), mb = n => (n / 1e6).toFixed(1).padStart(6) + ' MB  ';
    console.log(mb(core) + 'core');
    for (const p of packs) console.log(mb(p.bytes) + p.title + ' (' + p.id + ', ' + p.sizes.length + ' files)');
  }
}
