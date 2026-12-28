# STEM sky continuity

## What changed

The original art survived. The local pre-Atlas revisions `7084a72` and `c9dcb2a` and Statistics revision `76e8353` have no diff in the bridge, welcome, world map, skyfield, galaxies, system map or orbit assets. This establishes continuity in Git. Final visual approval remains with Shifu.

At `76e8353`, `stem/entry.js` redirected the default home route to `learn.html#map` before the classic scene booted. The STEM page did not load the shared skyfield, galaxy or system-map renderer. `stem/cosmos.js` called `MiraAtlas.sky()` once. Its canvas used CSS pixel dimensions without device pixel scaling or rotation handling, over a CSS gradient. `MiraAtlas.paint()` generated small stylized 360 × 266 planet images. The independent Statistics globe could run in WebGL while these background layers were absent. A less detailed sky was present even at normal quality with local artwork available.

## Shared renderer

- The shell calls `CosmosDepth.setRoute(where,id)` and `CosmosDepth.replaceWorlds(root)`. One fixed, inaccessible-to-pointer-input decorative layer persists under the shell. The interactive globe, numerical feedback and learning surfaces remain separate.
- `MCSkyfield.plate` uses the original core field on the map, the mathematics field throughout the Statistics sequence and a matching field in each subject. The art uses cover cropping and the correct orientation. The portrait exposure decodes at 1620 × 2880. Large, high-detail desktop displays can select 7680 × 4320. Phones, data saver, low detail and low memory retain the portrait source. No 8K WebGL render target is created.
- A seeded sharp-star layer and two illuminated worlds move different distances against the far field. One CSS camera move lasts at most 840 ms. Escape, interaction, hidden pages, reduced motion and light settings settle it immediately. There is no continuous background animation or secondary WebGL context.
- The map uses eleven distinct 1280 × 1280 lit planet portraits originally supplied as local orbit renders. Sequential decode and display-sized destination canvases limit peak work. If a world fails to load, the previous procedural emblem can still mark the link. If a canvas loses its context, the far field and planet images remain available. Restoring the star context redraws its deterministic image.
- The physics of the interactive Statistics globe are independent of these decorative layers. The sky does not change input coordinates, grades, progression, voice, player records or the bridge sequence.

## Verification

Run `node qa/stem/depth.cjs` with `PLAYWRIGHT_PATH` set to the matching local Playwright package. Use `STEM_DEPTH_BASE=76e8353` to include the historical JS, CSS and HTML from Git in a matched comparison. Use `STEM_ENGINE=webkit` to exercise Playwright WebKit. The test uses fresh profiles and blocks service workers to avoid cache mixing. The comparison uses browser zoom 100%, automatic detail and reduced motion at matched screen sizes. It then checks camera interruption, 20 route changes, a simulated canvas context loss and restore, a rotated viewport, large-display quality selection and cleanup. `qa/stem/depth-assets.cjs` displays the original [local art reference](../../../evidence/depth-assets-4qLqE6/assets.png).

## Matched screens

The extended comparison uses `STEM_DEPTH_TOUR=1 STEM_DEPTH_BASE=76e8353` and the same command above. It supplies the original cases and Frequency posters, stills and MP4 bytes for the old page, including video range requests. The new page uses the current worktree. A new synthetic profile earns the seven Foundations stars and the country capital before entering Frequency. The chart and feedback checks include a deliberate wrong recovery, its correction and a reload. The guided correction must earn no extra star.

The restored [Chrome comparison](../../../evidence/depth-chromium-oXC1hK/report.json) passed 57 recorded states across two viewports. Each includes a stacking check for visible main headings. The first integration exposed a real defect in which the fixed sky obscured static siblings. Giving the main shell a positioning context corrected it. A second check found that ending an in-flight CSS transition required an explicit `transition:none` rule. Escape now settles all moving layers immediately.

| View | Earlier Atlas | Restored |
| --- | --- | --- |
| Desktop map | [Before](../../../evidence/depth-chromium-oXC1hK/before-desktop-map.png) | [After](../../../evidence/depth-chromium-oXC1hK/after-desktop-map.png) |
| Desktop country | [Before](../../../evidence/depth-chromium-oXC1hK/before-desktop-country.png) | [After](../../../evidence/depth-chromium-oXC1hK/after-desktop-country.png) |
| Desktop workshop | [Before](../../../evidence/depth-chromium-oXC1hK/before-desktop-exercise.png) | [After](../../../evidence/depth-chromium-oXC1hK/after-desktop-exercise.png) |
| Phone Statistics | [Before](../../../evidence/depth-chromium-oXC1hK/before-phone-statistics.png) | [After](../../../evidence/depth-chromium-oXC1hK/after-phone-statistics.png) |
| Phone film, 1.7 s | [Before](../../../evidence/depth-chromium-oXC1hK/before-phone-frequency-film.png) | [After](../../../evidence/depth-chromium-oXC1hK/after-phone-frequency-film.png) |
| Phone feedback | [Before](../../../evidence/depth-chromium-oXC1hK/before-phone-feedback.png) | [After](../../../evidence/depth-chromium-oXC1hK/after-phone-feedback.png) |

At 390 × 844 with display ratio 3, the previous background drew to 390 × 844 pixels. The new 462 × 916 CSS star plane, including its camera margins, draws to 1156 × 2292 alongside the original 1620 × 2880 nebula. At 1424 × 898 with display ratio 1, the star buffer is 1496 × 970. A separate 2320 × 1160 full-detail test decoded the 7680 × 4320 image while keeping the star canvas at 2392 × 1232. Light mode switched back to 1620 × 2880 with a 1427 × 735 star buffer. The interactive globe used WebGL independently of the sky.

The extended [Playwright WebKit tour](../../../evidence/depth-webkit-h6Whd1/report.json) passed 33 states using the installed WebKit test browser. This is an engine check. Real Safari and iOS hardware remain unverified. The first test waited for video frames before pressing Play and timed out under metadata-only loading. An explicit Play gesture produced frames, then pause and seek worked.

## Integrated offline Android check

The isolated `depth-4kzmw576` package was built with 3,283 source asset hashes verified, including the original welcome and current films. SW asset version was `85bf28a7601b`. The debug identity has backup disabled, no network permission and its own app data. The original activity was compiled before injecting local telemetry and three test-only keys into the private copy. It opens the normal `file:///android_asset/game/index.html` path. The production package was untouched.

The test ran on the named, muted, headless ARM64 Android 16 API 36 AVD with WebView 133.0.6943.137. At 360 × 731 CSS pixels, display ratio 3, the low-memory tier selected a 1620 × 2880 field, 751 × 1397 star buffer, 1,076 nearby stars and a still camera. The globe used WebGL. The app launched cold in 1,208 ms on the first run and 541 ms on restore. The first intro included the [bridge](../../../android-check/evidence/statistics-g7sb3_qo/01-bridge.png), [incoming transmission](../../../android-check/evidence/statistics-g7sb3_qo/02-incoming.png) and [map](../../../android-check/evidence/statistics-g7sb3_qo/03-map.png). It stayed closed on the [restored map](../../../android-check/evidence/statistics-g7sb3_qo/14-map.png).

Native touches exercised entry, playback, backgrounding, recovery and navigation. The isolated test script clicked the normal lesson controls with expected responses, earned eight stars, checked the [unlocked country](../../../android-check/evidence/statistics-g7sb3_qo/06-descriptive.png) and built the 5/3/2 table. The [16-second film](../../../android-check/evidence/statistics-g7sb3_qo/07-frequency-film.png) paused in background, resumed and completed with an unmuted decoded audio stream and zero dropped frames reported by the player. This is a decode check only. The emulator output was muted. The chart and event count survived [rotation](../../../android-check/evidence/statistics-g7sb3_qo/12-landscape.png) to 755 × 308. A new process preserved the exact draft, 124 events and 8 awards. Selecting the missing R6 recovered 5/3/2.

The [first report](../../../android-check/evidence/statistics-g7sb3_qo/summary.json) flags a failed cycle-count assertion because its short live log poll missed four records. The [complete PID-filtered QA log](../../../android-check/evidence/depth-log-6b40pgwq/summary.json) recovered all 20 events, in order, with a median of 1,344.55 ms per scripted cycle. After correcting the harness, a [second series](../../../android-check/evidence/statistics-2d1n2fn_/summary.json) passed all 20 cycles with 1,354.4 ms median time, 125 events, 8 stars, a single sky and the same restored table. Each cycle played a short video segment, returned to the workshop and revisited the globe. No overlapping in-page media elements, console errors, lost awards or horizontal overflows were observed. The emulator stopped with exit status zero.

| Memory point | Host PSS, KB | Renderer PSS, KB |
| --- | ---: | ---: |
| Before first series | 108119 | 129783 |
| After first series | 128162 | 150721 |
| Before second series | 114610 | 124503 |
| After second series | 124118 | 143203 |
| [Idle after both](../../../android-check/evidence/statistics-eqvyw4pz/summary.json) | 114876 | 134717 |

The extra memory used during transitions partly receded while idle. These point samples cannot exclude a slow leak. The intro had 38 callback intervals over 34 ms and a maximum gap of 616.7 ms. The first globe phase peaked at 416.6 ms and the rotation phase at 650 ms. Playback had four gaps over 34 ms with a maximum of 83.4 ms. These are JavaScript timing observations in an instrumented emulator. A sustained 30 fps on the baseline phone is unverified.

The local sibling Android harness uses `perf_device.py boot`, `depth_build.py`, `depth_route.py BUILD_ID install`, `depth_route.py BUILD_ID cycles` and `perf_device.py stop`. Only the named test emulator and freshly generated QA package IDs are accepted. All links to local profiles and emulator evidence are outside the distributable source folder.
