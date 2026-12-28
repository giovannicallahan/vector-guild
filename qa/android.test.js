/* The Android app's settings that the web tests cannot see (app/, build-apk.sh, tools/voice/compact.sh).
   What it guarantees:
     - progress survives a new phone: Auto Backup is on and backs up only the WebView's localStorage folder, for
       Android 6-11 (fullBackupContent) and 12+ (dataExtractionRules: cloud backup and device transfer)
     - pinch zoom works (built-in zoom on, on-screen zoom buttons off)
     - the import picker offers every file (the page refuses what is not a save); a save picked while Android restarted
       the activity reaches the new page, with the page's own checks and words; an export waiting for the save picker
       survives a restart (cache file)
     - a system WebView older than Chrome 80 gets a message asking for an update
     - the APK never ships the two dev-only pages (the same list as the service worker's EXCLUDE), the Gradle copy is a
       Sync, and voice compaction only ever works on a build copy
   Run: node qa/android.test.js */
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let checks = 0;
const test = (name, fn) => { try { fn(); checks++; if (process.env.VERBOSE) console.log('ok -', name); } catch (e) { e.message = name + ': ' + e.message; throw e; } };

const manifest = read('app/src/main/AndroidManifest.xml');
const java = read('app/src/main/java/com/vectorguild/app/MainActivity.java');
const STORE = ['app_webview/Default/Local Storage/', 'app_webview/Local Storage/'];

test('Auto Backup is on, with rules for old and new Android', () => {
  const app = /<application\b[^>]*>/.exec(manifest)[0];
  assert.match(app, /android:allowBackup="true"/);
  assert.match(app, /android:fullBackupContent="@xml\/backup_rules"/);
  assert.match(app, /android:dataExtractionRules="@xml\/data_extraction_rules"/);
  assert.match(manifest, /package="com\.vectorguild\.app"/, 'the app id never changes');
});

test('the rules back up the WebView localStorage folder and nothing else', () => {
  const includes = xml => [...xml.matchAll(/<include\s+domain="([^"]+)"\s+path="([^"]+)"\s*\/>/g)].map(m => m[1] + ':' + m[2]);
  const want = STORE.map(p => 'root:' + p);
  const full = read('app/src/main/res/xml/backup_rules.xml');
  assert.match(full, /<full-backup-content>[\s\S]*<\/full-backup-content>/);
  assert.deepEqual(includes(full), want);
  const ext = read('app/src/main/res/xml/data_extraction_rules.xml');
  for (const part of ['cloud-backup', 'device-transfer']) {
    const block = new RegExp('<' + part + '>([\\s\\S]*?)</' + part + '>').exec(ext);
    assert.ok(block, part);
    assert.deepEqual(includes(block[1]), want, part);
  }
  for (const xml of [full, ext]) assert.doesNotMatch(xml, /<exclude\b/, 'nothing excluded from the save folder');
});

test('pinch zoom on, zoom buttons off', () => {
  assert.match(java, /settings\.setBuiltInZoomControls\(true\);/);
  assert.match(java, /settings\.setDisplayZoomControls\(false\);/);
  assert.doesNotMatch(java, /setSupportZoom\(false\)|setTextZoom\(/, 'nothing undoes zoom or the system font size');
});

test('the import picker offers any file', () => {
  const chooser = /onShowFileChooser[\s\S]*?\n {12}\}/.exec(java)[0];
  assert.match(chooser, /ACTION_OPEN_DOCUMENT\)\.addCategory\(Intent\.CATEGORY_OPENABLE\)\.setType\("\*\/\*"\)/);
  assert.doesNotMatch(chooser, /setType\("application\/json"\)/);
});

/* The JavaScript that deliverImport() hands to the page: the Java string literals joined, then the file text quoted. */
function importScript(text) {
  const body = /private void deliverImport\(\) \{([\s\S]*?)\n {4}\}/.exec(java)[1];
  const call = /evaluateJavascript\(([\s\S]*?), null\);/.exec(body)[1];
  const parts = [...call.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(m => JSON.parse('"' + m[1] + '"'));
  assert.match(call, /JSONObject\.quote\(text\) \+ "\)"$/, 'the file text goes in as one quoted string');
  return parts.slice(0, -1).join('') + JSON.stringify(text) + parts[parts.length - 1];
}
function runImport(text, o) {
  o = Object.assign({ confirm: true, save: true, result: { ok: true } }, o);
  const log = { alerts: [], confirms: 0, imported: [], reloaded: 0 };
  const window = o.stem ? {STEMRoutes:{}} : {};
  if (o.save) window.VGSave = { importAny: obj => { log.imported.push(obj); if (o.result instanceof Error) throw o.result; return o.result; } };
  vm.runInNewContext(importScript(text), {
    window, alert: m => log.alerts.push(m), confirm: () => { log.confirms++; return o.confirm; },
    location: { reload: () => { log.reloaded++; } },
  });
  return log;
}

test('STEM restart cannot bypass format selection, rollback and confirmation', () => {
  const t=runImport('{"v":2,"realms":{}}',{stem:true});
  assert.deepEqual(t.imported,[]);assert.equal(t.confirms,0);
  assert.match(t.alerts[0],/No data was changed/);
  assert.match(java,/studyTable \? "text\/csv" : "application\/json"/);
  assert.match(java,/"study\.csv"\.equals\(title\).*"observations\.csv"\.equals\(title\)/);
});
test('a save picked during a restart reaches the new page with the same checks and words', () => {
  assert.match(java, /request == OPEN_FILE && fileCallback != null/);
  assert.match(java, /\} else if \(request == OPEN_FILE\) \{[\s\S]*?pendingImport = readText\(data\.getData\(\)\); deliverImport\(\);/);
  assert.match(java, /onPageFinished\(WebView view, String url\) \{\s*pageReady = true;\s*deliverImport\(\);/, 'delivered once the page has loaded');
  assert.match(java, /MAX_IMPORT_BYTES = 8 \* 1024 \* 1024/);
  const save = { version: 2, realms: { la: { solved: ['q01'] } }, note: 'quotes " \' and </script> and  ' };
  let r = runImport(JSON.stringify(save));
  assert.equal(r.confirms, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(r.imported)), [save], 'the text arrives unchanged');
  assert.deepEqual(r.alerts, ['Save restored.']);
  assert.equal(r.reloaded, 1);
  r = runImport(JSON.stringify(save), { confirm: false });
  assert.deepEqual([r.imported.length, r.alerts.length, r.reloaded], [0, 0, 0], 'Cancel changes nothing');
  r = runImport('not json');
  assert.deepEqual(r.alerts, ['That file is not a MathCosmos save.']);
  assert.equal(r.confirms, 0);
  r = runImport('{}', { result: { ok: false, error: 'wrong version' } });
  assert.deepEqual(r.alerts, ['Not restored: wrong version']);
  assert.equal(r.reloaded, 0);
  r = runImport('{}', { result: new Error('boom') });
  assert.deepEqual(r.alerts, ['Not restored: boom']);
  r = runImport('{}', { save: false });
  assert.deepEqual([r.confirms, r.alerts.length], [0, 0], 'a page without the save store is left alone');
  /* The confirm and message words are the home page's own (game/shell/shell.js). */
  const shell = read('game/shell/shell.js');
  for (const words of ['Restore this backup? It replaces the progress saved on this device.', 'That file is not a MathCosmos save.', 'Save restored.']) assert.ok(shell.includes(words), words);
});

test('an export waiting for the save picker survives a restart', () => {
  assert.match(java, /pendingSave = data;\s*keepPendingSave\(data\);/);
  assert.match(java, /if \(pendingSave == null\) pendingSave = restorePendingSave\(\);/);
  assert.match(java, /pendingSave = null;\s*pendingExportFile\(\)\.delete\(\);/, 'the cache file goes once the picker has answered');
  assert.match(java, /new File\(getCacheDir\(\), "pending-export\.json"\)/);
});

test('an old system WebView is asked to update', () => {
  assert.match(java, /MIN_WEBVIEW = 80;/);
  assert.match(java, /warnOldWebView\(\);/);
  const pattern = /Pattern\.compile\("((?:[^"\\]|\\.)*)"\)/.exec(java)[1];
  const re = new RegExp(JSON.parse('"' + pattern + '"'));
  const major = ua => { const m = re.exec(ua || ''); return m ? parseInt(m[1], 10) : 0; };
  assert.equal(major('Mozilla/5.0 (Linux; Android 7.0; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/79.0.3945.136 Mobile Safari/537.36'), 79);
  assert.equal(major('Mozilla/5.0 (Linux; Android 16; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/133.0.6943.137 Mobile Safari/537.36'), 133);
  assert.equal(major('something else'), 0, 'unknown: no message');
  assert.match(java, /major == 0 \|\| major >= MIN_WEBVIEW\) return;/);
  assert.match(java, /Please update Android System WebView/);
  assert.match(java, /market:\/\/details\?id=com\.google\.android\.webview/);
});

test('the APK leaves out the dev-only pages; Gradle syncs; compaction only on the build copy', () => {
  const { EXCLUDE } = require('../tools/build-sw.js');
  const dev = [...EXCLUDE].filter(f => f !== 'sw.js').sort();
  assert.deepEqual(dev, ['collection/preview.html', 'genesis/preview/index.html', 'genesis/preview/landmarks.js', 'genesis/preview/preview.css', 'genesis/preview/preview.js', 'genesis/starlight-preview.html', 'home-preview.html']);
  const sh = read('build-apk.sh'), gradle = read('app/build.gradle');
  for (const f of dev) {
    assert.ok(sh.includes('"$build/assets/game/' + f + '"'), 'build-apk.sh removes ' + f);
    assert.ok(gradle.includes("'" + f + "'"), 'app/build.gradle excludes ' + f);
  }
  assert.match(gradle, /tasks\.register\('syncGame', Sync\)/);
  assert.match(sh, /tools\/voice\/compact\.sh "\$build\/assets\/game\/voice"/);
  assert.doesNotMatch(sh, /compact\.sh"? +"?game\/voice/, 'never on the repo copy');
  assert.doesNotMatch(sh, /com\.sun\.tools\.javac\.Main/, 'plain javac');
  /* compact.sh refuses a folder that is the repo's own game/voice: tried on a stand-in repo in a temp folder. */
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vg-compact-'));
  try {
    fs.mkdirSync(path.join(tmp, 'tools/voice'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'game/voice/found'), { recursive: true });
    fs.copyFileSync(path.join(root, 'tools/voice/compact.sh'), path.join(tmp, 'tools/voice/compact.sh'));
    const clip = path.join(tmp, 'game/voice/found/q01.m4a');
    fs.writeFileSync(clip, 'not audio');
    for (const target of ['game/voice', 'game/voice/found']) {
      let failed = false;
      try { execFileSync('bash', [path.join(tmp, 'tools/voice/compact.sh'), path.join(tmp, target)], { stdio: 'pipe' }); } catch (e) { failed = true; assert.match(String(e.stderr), /refusing/); }
      assert.ok(failed, 'refuses ' + target);
    }
    assert.equal(fs.readFileSync(clip, 'utf8'), 'not audio', 'and changes nothing there');
    /* A build copy is accepted; a clip that does not convert is left as it was. */
    fs.mkdirSync(path.join(tmp, 'build/voice'), { recursive: true });
    fs.copyFileSync(clip, path.join(tmp, 'build/voice/q01.m4a'));
    execFileSync('bash', [path.join(tmp, 'tools/voice/compact.sh'), path.join(tmp, 'build/voice')], { stdio: 'pipe' });
    assert.equal(fs.readFileSync(path.join(tmp, 'build/voice/q01.m4a'), 'utf8'), 'not audio');
    assert.deepEqual(fs.readdirSync(path.join(tmp, 'build/voice')), ['q01.m4a'], 'no temporary file left behind');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

console.log('android.test.js: ' + checks + ' checks passed');
