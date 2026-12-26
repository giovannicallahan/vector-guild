# Install from the website

Install [Mira’s Cosmos](https://mirascosmos.space/) to play offline after the first cache has finished. The [original site](https://giovannicallahan.github.io/vector-guild/) uses a separate browser save. Android reads the packaged assets through its own local WebView.

## Files

| File | Job |
| --- | --- |
| `game/manifest.webmanifest` | Name, icons, colours, `start_url` `./index.html`, `scope` `./`, `display` `standalone`. All paths are relative, so the site can live in any folder. |
| `game/icons/*.png` | 192 and 512 icons, a maskable 512 (the mark sits inside the safe middle), and a 180 icon for iPhone. Built from the same crystal as the Android launcher. |
| `game/sw.js` | The service worker. |
| `game/install.js` | Registers the service worker and shows the install button. Loaded at the end of `index.html` and `realm.html`. |
| `tools/build-sw.js` | Writes the precache list and the cache version into `game/sw.js`. |
| `qa/install.test.js` | Checks all of the above. |

## Before every release

```
node tools/build-sw.js
node qa/install.test.js
```

`build-sw.js` hashes the paths and bytes of the shipped files in `game/`. It omits per-lesson voice folders, dot files, the worker itself and two old preview pages. A changed file on the list requires a new `sw.js`. Run the generator last. The browser detects releases from the changed worker.

For a clean install test with Playwright, run `node qa/windows-pwa.js --local`. It serves the checkout on loopback, stops the server and reopens a temporary profile offline. Set `PLAYWRIGHT_PATH` and `CHROME_PATH` to choose the Playwright module and Chromium browser.

## Service worker rules

- Registered only when the page is on `https:` (or `http:` on localhost) and the browser has service workers.
- **Network first, revalidated.** Every request goes to the server with `cache: 'no-cache'`, so GitHub Pages' 10-minute
  HTTP cache never hands back a file of an older release next to newer ones. Whatever the server answers in time is
  passed on untouched (a new release, a 404).
- **3 second limit.** When the network has not answered within 3 s, or fails, the answer comes from this release's
  offline copy if it has the file; otherwise the network is waited for. A weak signal no longer freezes the page.
- **One page, one source.** A page that took one answer from the offline copy gets the rest of its files from it too, at
  once: no 3 s wait per script, and no mix of two releases within the page.
- The welcome, narrated films and music are part of the offline copy. The worker serves media byte ranges so the player can seek offline. Browsers fetch individual lesson voice tracks on demand. The lesson text stays available. The APK includes the recordings.
- **One cache is one release.** Cache name: `mathcosmos-<version>`. It is filled during install only; nothing is written
  into it while the game runs, so files of two releases never end up in one cache.
- **Install is all or nothing, 8 files at a time.** Each file is downloaded straight from the server (`cache: 'reload'`)
  and tried once more if it fails. A file whose hash is the same as in the previous complete release is copied from that
  cache instead, so an update downloads only what changed. If a file still fails, the install fails, the half-filled
  cache is dropped, and the previous worker and its complete cache stay. The browser tries again on a later visit. A
  cache counts only once its last entry, `precache-complete` (the release and its file hashes), is written.
- On activate, every other `mathcosmos-*` cache is deleted, and only if the new cache is complete.
- No `skipWaiting`: a page that is open keeps the worker and the offline copy of the release it was loaded with. The new
  worker takes over when every tab and the installed app have been closed. Online, the newest files are served either way.
- Only same-origin `GET` requests are handled. The cache key ignores `?query`, so `realm.html?realm=la` and
  `realm.html?realm=found` share one entry.
- Known limit: a page loaded before its worker finished installing can still meet two releases on a connection that
  fails halfway. Reloading when online fixes it. Progress is safe in that case too: the realm page writes back the
  missions it does not know unchanged (`app.js`, "parked"), and `boot-guard.js` shows Reload and Home instead of a
  blank page.
- The save is not touched. It stays in `localStorage` under the same keys (docs/SAVE-V2.md). An installed copy on the
  same site shares the browser's save on Android and desktop. On iPhone, a Home Screen app keeps its own storage, so
  the player should use "Back up or restore save" to carry progress over.

## The install button

- Browsers that fire `beforeinstallprompt` (Chrome, Edge, Samsung Internet): an "Install MathCosmos" button is added
  to the home page footer actions, next to "Back up or restore save". It is put back whenever the home page is rebuilt.
- iPhone and iPad Safari have no such event: one line is shown instead, "To install: Share, then Add to Home Screen".
- Hidden when the game already runs installed (`display-mode: standalone`), after `appinstalled`, and on `file://`.
- Other browsers (Firefox, desktop Safari) show nothing.

## Not tested here

`qa/install.test.js` runs `sw.js` in Node with stand-ins for the cache and the network; no browser is involved. A real
install on a phone, the installed app's icon and splash screen, an update from one release to the next, and offline play
on a real device need a manual check on the live site after the release is published: in desktop Chrome, DevTools >
Application shows the worker and one complete `mathcosmos-<version>` cache, and the home page and both realms load with
the network set to Offline.

## The Android app (app/, build-apk.sh)

- **Backup.** `allowBackup` is on. `res/xml/backup_rules.xml` (Android 6-11) and `res/xml/data_extraction_rules.xml`
  (Android 12+, cloud backup and phone-to-phone transfer) include only the WebView's localStorage folder, where the
  save lives: `app_webview/Default/Local Storage/` (seen on an Android 16 emulator with WebView 133) and the older
  `app_webview/Local Storage/`. Caches and the rest of the WebView profile are left out.
- **Zoom.** Pinch zoom is on (`setBuiltInZoomControls(true)`), the on-screen zoom buttons are off, and the system font
  size still applies.
- **Saves.** The import picker offers any file; the home page refuses anything that is not a MathCosmos save. If Android
  restarts the app while a picker is open, a picked save is handed to the new page (same confirm and messages), and an
  export waiting for the save picker is kept in the app's cache folder until the picker answers.
- **Old WebView.** A system WebView older than Chrome 80 (the game needs optional chaining) gets a message with a link to
  update Android System WebView in the Play Store; `boot-guard.js` shows the same advice inside the page.
- **Size.** The APK carries all 788 timed AAC files at the same quality used for the web game. For smaller
  local builds on macOS, `VOICE_COMPACT=1 bash build-apk.sh` re-encodes the build copy at about 20 kbit/s.
  This can affect voice quality and mouth timing. The original files in `game/voice` stay intact.
- **Dev pages.** The old `home-preview.html` and `collection/preview.html` were deleted from `game/` in 4.4 (nothing
  used them). Should a copy come back, it still never ships: `build-apk.sh` removes them from its copy, Gradle's
  `syncGame` (a `Sync`, so removed files leave the assets too) excludes them, and the service worker skips them.
- Checked 2026-12-19: build-tools 37.0.0 still ships `aapt`, and `javac -source 8 -target 8` works on JDK 25 (with an
  "obsolete" warning). `qa/android.test.js` checks these settings.

## Phone icons

The master artwork is `tools/artwork/mathcosmos-crystal.png`. Keep the transparent margin when replacing it. Run `node tools/make-icons.js` with `cwebp` and `rsvg-convert` installed to package the Android WebP, themed vector, and web install assets. Then run `node tools/build-sw.js`, `node qa/launcher.test.js` and `node qa/install.test.js`. Normal app builds use the checked-in files.

Android 8 and later use the inset foreground in `drawable-v26`. Android 13 and later also get a separate monochrome mask. The pre-adaptive launchers draw the crystal directly over a square or round background. Check the actual launcher, themed mask and splash when changing the artwork or its padding. For a phone installed from the browser, the maskable icon has a separate margin.
