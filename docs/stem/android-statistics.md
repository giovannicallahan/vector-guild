# Android System WebView · Statistics acceptance

The initial route and the 20-transition check passed on one local emulator. ADB enumerated zero connected physical transports before launch. Hardware performance, speaker quality, release signing, production upgrade and player migration remain outside this test.

## Isolation and evidence

The harness in `CosmosSTEM/android-check` used the private, muted, headless AVD MiraStemS36A at emulator-5592. Android 16 API 36, Google WebView 133.0.6943.137, SwiftShader, 1080 × 2400 pixels at 420 dpi. Portrait and landscape CSS viewports were 412 × 839 and 863 × 360. Commands verified the dedicated name and serial before interacting. No physical device, campaign package or existing player save was modified.

The harness compiled a temporary copy of the Android activity with a unique debug package, disabled backup, no network permission and the local entry point `file:///android_asset/game/learn.html#statistics`. A read-only probe recorded layout, local event count, active media, control locations and animation callback timestamps. Android touch commands interacted with the same controls as a player. The probe did not inject game actions or write scores. The application loaded assets from the APK so these results concern the offline Android path, separate from the browser service worker.

The initial fixture `builds/stat-bn2s6uzs` is 105,289,219 bytes. It verified all 814 included files against the source snapshot, including 105 Statistics films. The manifest and QA script hashes are retained beside the fixture. This package only includes assets selected for STEM verification. It is separate from the campaign app.

## First route

- The planet rendered, and all 120 lesson and capital definitions loaded. Opening Cases showed the 16-second video before the task. Captions advanced, playback paused, and the paused frame survived a background and foreground cycle. The Cases movie played through its end. Frequency playback and pause were sampled. All four stills loaded in both lessons.
- A pinned Cases reading survived force-stopping only this private test app, cold launch and manual return through the atlas. One early automated tap occurred before a native swipe settled. The QA driver timed out without submitting an answer. I added a position-stability check to the driver and resumed the same pin and storage. Both evidence segments are retained.
- The seven Foundations cities and Charter Hall passed their guided and independent cases, earning eight stars. Frequency then showed the ten expected cards. Touch counting produced 5, 3 and 2 with 50%, 30% and 20%. Rotation preserved the table and event count. The pinned draft with 4, 3 and 2 survived a cold launch. Restoring R6 repaired the chart. The separate 3, 3 and 2 transfer earned star nine. Another offline cold launch restored the result, Explorer rank and all 130 actions.
- Across 610 probe states there were no observed page errors, simultaneous active streams or page-level horizontal overflows. Activity cold-start times were 725, 407, 433 and 416 ms. WebView navigation load times were 1,434, 827, 1,037 and 816 ms. First observed ready states took 2,185, 1,330, 1,547 and 1,356 ms including the driver overhead.
- During initial navigation, foreground animation callbacks averaged 56.74 Hz on the planet, 59.28 Hz in labs and 59.84 Hz during film playback. A planet callback gap reached 400 ms during initial loading. Video playback quality counters reported zero dropped frames out of 397 reported for Cases and 39 in the sampled Frequency playback. Both reported decoded audio bytes. The emulator was muted.

Local evidence lives in `../android-check/evidence/` relative to the source root. The first segment is `statistics-2a71miys`. The continued route is `statistics-ur0tlvci`, including `combined-report.json`. Useful phone screenshots include [first globe](../../../android-check/evidence/statistics-2a71miys/01-planet.png), [first field film](../../../android-check/evidence/statistics-2a71miys/02-cases-film.png), [frequency chart](../../../android-check/evidence/statistics-ur0tlvci/05-chart.png), [landscape](../../../android-check/evidence/statistics-ur0tlvci/06-landscape.png), [reloaded draft](../../../android-check/evidence/statistics-ur0tlvci/08-pinned-reloaded.png), [independent assessment](../../../android-check/evidence/statistics-ur0tlvci/11-awarded.png) and [cold-start planet](../../../android-check/evidence/statistics-ur0tlvci/12-final-planet.png). These retained artifacts remain local, outside the checkout.

## Repeated transitions

On the same dedicated package, a review entry and unscored prediction raised the event count to 132. Twenty successive review lab → playing film → lab → atlas → lab cycles preserved the same counts, score and event total. No second active stream, width overflow, blank return or page error was observed. One renderer process remained in use throughout. See `statistics-tcnfrvwg/cycles-report.json` and `statistics-jtqqphut/summary.json`.

| Surface | Callbacks | Mean rate | Gaps over 34 ms |
| --- | ---: | ---: | ---: |
| Planet | 299 | 56.78 Hz | 4 |
| Lab | 2,365 | 56.22 Hz | 8 |
| Playing film | 2,768 | 57.17 Hz | 6 |
| Other foreground UI | 366 | 59.19 Hz | 1 |

| Snapshot in review lab | App PSS in KB | WebView renderer PSS in KB |
| --- | ---: | ---: |
| Before cycles | 91,071 | 120,390 |
| Cycle 1 | 99,108 | 123,313 |
| Cycle 5 | 100,286 | 132,807 |
| Cycle 10 | 100,689 | 143,379 |
| Cycle 15 | 102,683 | 147,753 |
| Cycle 20 | 103,833 | 145,977 |
| 30 s into follow-up idle check | 100,457 | 144,623 |

Android `dumpsys meminfo` reported proportional set size separately for the app and its sandboxed WebView renderer. Relative to warm cycle 5, cycle 20 app PSS rose by 3,547 KB and renderer PSS by 13,170 KB. Renderer PSS peaked at cycle 15 then eased. It remained elevated after idle. This short run cannot establish a leak or long-term stability. Measure again over longer hardware sessions. Callback pacing tracks WebView scheduling. The planet renders on demand, video frames have separate counters, and host emulator RAM was excluded.

## Snapshot boundaries

The initial fixture predates parallel integration of the final project, checkpoint scripts, changes to plotting and some wording corrections. The recorded route used the original packaged bytes throughout. Its report lists the seven files changed in the source tree by the end of the run.

A second independent fixture, `builds/stat-yy5oqhxe`, includes the newly linked project and checkpoint scripts and verifies 818 files. A clean Statistics launch, local Cases movie and all stills, pinned reading across a cold launch, independent transfer and first award passed. All 82 observed states were free of page errors and width overflow. See `statistics-rqxs6uj7/combined-report.json`. This narrower integration check supplements the earlier full first route. Further concurrent edits to backup, advanced content, research project and service-worker files are outside both fixture snapshots.

## Reproduction

Use the local `../android-check` folder beside the source checkout. Run `python3 -B statistics_build.py` to create a fresh package and record its build ID. The script verifies each packaged source asset and checks the absence of network permission. Start only the private AVD using `python3 -B device.py boot`. In a separate terminal check `python3 -B device.py status`. Then run `python3 -B statistics_route.py BUILD_ID install` once. For a completed nine-star run, `python3 -B statistics_cycles.py BUILD_ID 20` exercises repeated transitions and `python3 -B statistics_idle.py BUILD_ID` samples memory without forcing garbage collection. `statistics_report.py` takes route evidence directory names in order, and `statistics_cycle_report.py` takes the cycle directory name. End the headless session with `python3 -B device.py stop`. The tested emulator exited cleanly and all evidence remains on disk.
