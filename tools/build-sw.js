#!/usr/bin/env node
/* Writes the precache list and the cache version into game/sw.js, from the files actually in game/.
   Run after any change under game/:   node tools/build-sw.js
   Check only (exit 1 when stale):     node tools/build-sw.js --check
   The version is a hash of every listed file's path and bytes, so any change gives the cache a new name
   and the browser installs the new service worker. HASHES holds each file's own hash (first 12 hex digits of its
   SHA-256, in FILES order): an update copies the files whose hash did not change from the previous offline copy
   instead of downloading them again. qa/install.test.js runs the same check.
   EXCLUDE is also what build-apk.sh and app/build.gradle leave out of the APK: the two old preview pages, deleted from
   game/ in 4.4 and listed so that a copy put back never ships (qa/android.test.js). */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const game = path.resolve(__dirname, '../game');
const SW = path.join(game, 'sw.js');
/* Not on the website (the two preview pages), or not a file to cache (the worker itself). */
/* 5.2: the Genesis diagnostic preview and the Starlight style preview are development pages; they stay in the source tree and out of the offline list and the APK. */
const EXCLUDE = new Set(['home-preview.html', 'collection/preview.html', 'genesis/preview/index.html', 'genesis/preview/landmarks.js', 'genesis/preview/preview.css', 'genesis/preview/preview.js', 'genesis/starlight-preview.html', 'sw.js']);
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
function block(files, version, hashes) {
  return START + "\nvar VERSION='" + version + "';\nvar FILES=" + JSON.stringify(files) + ';\nvar HASHES=' + JSON.stringify(hashes || hashesOf(files)) + ';\n' + END;
}
function expected(src) {
  const a = src.indexOf(START), b = src.indexOf(END);
  if (a < 0 || b < a) throw new Error('game/sw.js has lost its precache markers');
  const files = listFiles(), version = versionOf(files), hashes = hashesOf(files);
  return { files, version, hashes, src: src.slice(0, a) + block(files, version, hashes) + src.slice(b + END.length) };
}
module.exports = { listFiles, versionOf, hashesOf, expected, EXCLUDE, SW };

if (require.main === module) {
  const src = fs.readFileSync(SW, 'utf8'), want = expected(src);
  if (process.argv.includes('--check')) {
    if (want.src !== src) { console.error('game/sw.js is stale. Run: node tools/build-sw.js'); process.exit(1); }
    console.log('game/sw.js is up to date: ' + want.files.length + ' files, version ' + want.version);
  } else {
    if (want.src !== src) fs.writeFileSync(SW, want.src);
    console.log((want.src !== src ? 'wrote' : 'unchanged') + ' game/sw.js: ' + want.files.length + ' files, version ' + want.version);
  }
}
