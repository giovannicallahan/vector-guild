# Mira’s Cosmos · Restoration review

This record covers the earlier restoration. [See the next checkpoint](SWARM.md) for the tracking dome, Android atlas measurements, updated Statistics assessment evidence and current preview.

**27 December 2026 · Local only · Player revision `92d3e3268b22c15436ca15c12e21ea2cd3589e1a` · Offline version `382fa2dd791d`**

[Compare before and after](http://127.0.0.1:45356/) · [Try the telescope lesson](http://127.0.0.1:45355/tour.html?stage=telescope) · [Replay the bridge](http://127.0.0.1:45354/learn.html?intro=1#map) · [Resume Statistics](http://127.0.0.1:45354/learn.html#statistics)

Choose **Explore telescope in 3D** under the Frequency Tables film. Drag the instrument, zoom in and reset. Close the viewer and see whether the request log changes when a telescope moves. The demo runs from a synthetic eight-star notebook. Reloading resets it. Port 45354 uses a persistent notebook in the chosen browser. The review gallery on 45356 reads only a fixed list of local media and never imports a save.

## What was restored

The [last release comparison](../../../evidence/bridge-pair-Ym1vfC/report.json) uses tag v5.2.0 at `c9dcb2a` as a technical reference. Final art and voice acceptance remain with the owner. Nine reference assets, including the bridge and welcome, survived byte for byte. The redirect to the Atlas skipped the opening. Its map rendered a gradient and small emblems in place of the original nebula and planet artwork. The original welcome audio also survived. The newer movie production process had embedded Samantha directly into 106 films, so changing a device voice preference could not restore Mira.

- **Arrival.** The bridge and original welcome play on a new entry, with skip, replay, reduced motion and a still fallback. Existing players can continue directly. On the matched desktop and phone views, WebGL canvas sizes were 1350 × 851 and 624 × 1350, matching the release.
- **Worlds.** The [new shared sky](sky-depth.md) uses the original deep-space images and eleven planet portraits. Short parallax movements settle on input. The globe, controls and charts have separate rendering paths. [Chart checks](visual-followup.md) cover signed scales, labels and narrow screens.
- **Voice.** The [production audit](narration-production.md) covers 105 Statistics films, dilution and two feedback clips. Four timed cues per film retain the original captions. The welcome stays identical. A [routing inventory](voice-routing.md) found 2,129 cues including legacy and archived material, with zero pending replacements. A failed recording offers a transcript and retry. The device reader requires an explicit choice. On the web the 1,574 older briefings load on demand. Android bundles them.
- **Observatory.** The [film record](observatory-shot.md) covers the silent four-second Flow shot, 16-second teaching sequence and corrected transitions. The [live Genesis model](telescope-model.md) has connected rotating supports, touch and keyboard controls, a still fallback and WebGL recovery. It drew 33,664 triangles in 60 draw calls in the measured view. Neither browser rendered an extra frame during the 400 ms idle check.
- **Continuity.** The restoration preserves Statistics IDs, achievements, prior evidence and rank rules. The full learning route still has 15 countries, 105 investigations, 15 capitals, 60 constructed tasks and eight ranks. The other 85 planets remain at the design stage. Voyager stays retired.

## Review media

[Desktop and phone pairs](http://127.0.0.1:45356/#views) cover ten scenes at each size. The bridge pair compares the release with the restored player. For the remaining views the earlier player is the frozen Statistics candidate `76e8353`. Its local scripts, styles, movie and poster bytes are used at the same viewport, zoom, detail and motion settings. [Chrome recorded 57 states](../../../evidence/depth-chromium-oXC1hK/report.json). Phone captures are emulated. The exported PNG dimensions appear below each pair.

[Listen to eight excerpts](http://127.0.0.1:45356/#sound) or [compare the two films](http://127.0.0.1:45356/#films). The [continuous route](http://127.0.0.1:45356/Arrival.mp4) uses a private Chrome profile with game-only audio. It shows the bridge, map, film, telescope, counts, missing record and recovery. The separate audio comparison includes the hint. The [recording log](../../../evidence/arrival-iBE32s/take.json) contains 21 unmuted playback events and zero errors. The 53.53-second video measured −18.2 LUFS and −3.5 dB true peak. The 73 ms shorter audio ends during closing silence. The welcome is about 4 LU quieter than the teaching voice. Captions 2–4 appeared roughly 110–140 ms after speech began. There was no cumulative drift. Listen on a phone before changing the mix.

Both Chrome and WebKit passed 228 gallery checks each at 1424, 390 and 320 CSS pixels, including media seeking, exact captions, the scene selector, 3D dialog and interactive links. Evidence folders are `gallery-review-chromium-rF1GiO` and `gallery-review-webkit-SusgkG` within the local evidence directory. The 55 files and their SHA-256 receipt are in `CosmosSTEM/Mira-Restoration`. The original recordings, working models, browser profiles and player data stay outside this gallery.

## Verification and limits

| Check | Observed result |
| --- | --- |
| [Regression log](../../../evidence/restore-final-UjvSx2/results.log) | All 37 test commands passed. The research harness completed 306 comparisons in nine runs against R. The independent early oracle checked 102 cases including all three frequency tables. |
| [Beginner in Chrome](../../../evidence/tour-chromium-aNd64Y/tour.json) and [diagnostic in WebKit](../../../evidence/tour-webkit-cfa9Py/tour.json) | Both completed all 120 units with 119 stars pending defense. A fictional rejection, revision, stale-review refusal and passing review tested restoration of 120. No horizontal overflow or browser errors. This fixture does not approve anyone's work. |
| [Navigation](navigation-followup.md) and [offline recovery](restore-offline.md) | 30 route transitions, 24 restore checks and 27 focused input checks per engine. Interrupted writes now warn, retry persists after quota recovery and stale tabs refuse to overwrite newer records. |
| [Chrome offline](../../../evidence/restore-offline-chromium-ixPU7H/result.json) and [WebKit offline](../../../evidence/restore-offline-webkit-8QM8SL/result.json) | After upgrading from `456ad7cdbb67`, the map reopened offline in 378 and 507 ms respectively. Each worker reused 1,543 files and fetched 147, totaling 79,065,804 new bytes. All 147 media ranges passed. The pinned table, Statistics and legacy saves and voice preference survived. |
| Installed Chrome at 390 × 844 on M5 Max, [earlier](../../../evidence/runtime-M0nGEl/result.json) and [restored](../../../evidence/runtime-ZBTgjP/result.json) | Both measured about 60 globe animation callbacks/s with a 16.7 ms 95th-percentile interval. Cold lesson opening slowed from 338 to 379 ms offline and 351 to 481 ms online. JS heap after collection at cycle 20 was 7,961,060 then 6,813,548 bytes. Both completed 105 offline ranges and 20 scene cycles. Single local runs include browser startup. |
| [Android comparison](android-performance-followup.md) | Terrain generation moved into a worker. On a settled ARM64 API 36 emulator, median navigation-to-first-canvas-resize changed from 823 to 760 ms. Gaps over 34 ms fell from five to two. Median worst gap increased from 141.6 to 150 ms. Separate instrumented runs still showed first-entry and rotation stalls up to 650 ms. |
| [Android build verification](../../../android-check/builds/frequency-plain-rk8247rc/frequency-verification.json) | All 3,284 included files matched the player commit. This private debug APK has its own identity and no Internet permission. An instrumented sibling at `2821282` verified the controls on Android 16 with WebView 133, eight preserved stars and both viewer entries. Only the corrected movie, poster, first accessible frame, digest list and worker changed after that run. The final APK was checked as an archive and was never installed. |

No physical phone, retail Safari, assistive technology, battery, distribution permission or owner acceptance is implied. The [independent reviewer dispositions](review-disposition.md) identify outstanding grading and input issues. No production app or server changed.

## Resume

The staging checkout is `CosmosSTEM/source`. Local evidence links resolve there. The clean Desktop worktree is `~/Desktop/Github - App/vector-guild-statistics`, branch `stem/statistics-atlas`. Use [WORK.md](WORK.md) for the task list. Do not open the earlier dual-agent launcher. If a preview is already running, reuse it. To start missing previews run each command in a separate terminal from the staging checkout.

```sh
node -e "require('./qa/preview-site.js')(45354).then(s=>console.log(s.url))"
node qa/stem/preview-stages.cjs
node qa/stem/restoration-review.cjs serve ../Mira-Restoration
```

Run `node tools/build-sw.js --check`, `node qa/stem/voice-routing-inventory.js --require-all` and `node qa/stem/statistics-progress.test.js` first. The production audit also requires the local studio and masters. After an intentional asset change, regenerate the appropriate maps and worker. Use distinct disposable profiles for every browser suite. Regenerate comparison media into a new directory and keep the older take.

## Standard for the next planet

Before another planet enters production, compare a complete route at both screen sizes against this baseline. Include welcome or resume, globe, city, guided film, accessible still, prediction, direct manipulation, wrong answer, recovery and return. Require legible chart labels at 320 px and larger text. Independently verify the science, units, error cases and an unseen application. Check that feedback cannot award independent mastery for a disclosed answer.

Review original geometry, reference lighting, camera movement, orientation and fallback imagery. Time the intro and scene changes on the target phone. Check captions, actual voice identity by ear, source permissions, failure behavior and mute preference. Verify offline media, browser upgrades, legacy saves, keyboard, screen reader, rotation, backgrounding and resource release. Record adverse results with the improvements. Keep review and publication decisions separate.
