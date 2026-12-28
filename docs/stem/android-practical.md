# Statistics practicals on Android

On December 27, 2026 the offline debug build passed the path from a fresh planet through seven Foundations cities, Charter Hall and Frequency tables. The final cold restart restored nine stars and 145 events. These results cover a synthetic emulator save. Physical phones, store updates and the Android system document picker still need separate verification.

## What ran

The local [full build manifest](../../../android-check/builds/prac-gj4fws9r/build.json) pins each input. The desktop checkpoint `49e4d51` predates the practicals. This build used that base plus the working tree at packaging time. The manifest records 3,265 assets, verified byte for byte inside the debug APK after the Android source filter excluded seven previews. Ten files evolved during the test, listed in the [route report](../../../android-check/evidence/statistics-5dhmgqhq/combined-report.json). The later globe comparison below used separate fixtures.

- Private debug package `com.vectorguild.statisticscheck.run1798425811`, version `5.2.0-practical-qa`, 848,556,638 bytes. No network permission, backup disabled. The test copy opens `learn.html#statistics` directly and reports page state to a local console probe. Test inputs use native touch events with the serial, AVD name and foreground app checked.
- Windowless, muted ARM64 emulator `MiraStemS36A` on port 5592. Android 16, API 36, WebView 133.0.6943.137, SwiftShader software rendering. The 1080 × 2400 display used 480 dpi for a 360 × 731 CSS pixel portrait viewport and 755 × 308–312 in landscape.
- Temurin 25 and SDK 37 compiled the original MainActivity separately. D8 37.0.0 with minimum API 23 emitted its DEX. Both source and compiled bytes contained the expected CSV names, MIME string, route bridge and picker restart message. The original activity hash was unchanged after the test. This verifies compilation and marker presence only. Live file selection, CSV creation and process death inside the system picker were outside the run.

## Fieldwork and persistence

The touch script used expectations independent of the supplied answer vectors. All four tasks ran in edition 2. The [task measurements](../../../android-check/evidence/statistics-5dhmgqhq/practical-report.json) cover 140 samples. No practical controls overlapped or clipped, and the minimum measured target side was 44 CSS pixels. Across 687 page samples the probe detected no page errors, document overflow or simultaneous streams.

| Stage | Test and observed result | Stars / events after successful submission |
| --- | --- | --- |
| Scales, guided | [Incomplete](../../../android-check/evidence/statistics-5dhmgqhq/06-scale-incomplete.png) work blocked submission even with claim and evidence selected. Treating time as ordinal gave [feedback](../../../android-check/evidence/statistics-5dhmgqhq/07-scale-feedback.png) without credit. [Correcting](../../../android-check/evidence/statistics-5dhmgqhq/08-scale-repaired.png) the elevator code, finishing place and seconds to nominal, ordinal and ratio advanced the round. | 2 / 36 |
| Scales, independent | [Selected both valid comparisons](../../../android-check/evidence/statistics-5dhmgqhq/09-scale-independent.png) about doubled distance and gold outranking silver. | 3 / 44 |
| Charter Hall, guided | [Ordered the survey](../../../android-check/evidence/statistics-5dhmgqhq/11-capital-ordered.png) from population definition through registry checks, sampling, collection and reporting. [Cold restart](../../../android-check/evidence/statistics-5dhmgqhq/12-capital-order-reloaded.png) preserved all five steps and 101 events before submission. | 7 / 104 |
| Charter Hall, independent | [Diagnosed](../../../android-check/evidence/statistics-5dhmgqhq/13-capital-independent.png) the missing group as undercoverage, the refusal as nonresponse and the transposed number as recording error. | 8 / 113 |

The first pin survived a process restart. The [5/3/2 chart](../../../android-check/evidence/statistics-5dhmgqhq/17-chart.png) showed 50%, 30% and 20% and survived [rotation](../../../android-check/evidence/statistics-5dhmgqhq/18-landscape.png). A 4/3/2 pinned draft survived another restart. Restoring R6 and recognizing a 3/3/2 tie in the independent case led to the [ninth star](../../../android-check/evidence/statistics-5dhmgqhq/23-awarded.png), still present on [relaunch](../../../android-check/evidence/statistics-5dhmgqhq/25-resumed.png).

Cases and Frequency each exposed four stills and a 16-second film. Play and pause worked. The decoder reported 42 and 46 sampled frames respectively with zero reported drops. The emulator was muted. This was a playback sample, with no listening assessment. The [previous transition test](android-statistics.md) covered a different build.

Five cold process starts took 1,407, 529, 461, 538 and 519 ms in Android activity timing. WebView navigation load times were 1,968, 922, 364, 1,138 and 905 ms. The harness first observed the app at 3,375, 1,467, 1,207, 1,770 and 1,491 ms, including instrumentation overhead. App process PSS in KB was 106,364 at entry, 97,680 after Charter Hall, 97,700 after Frequency and 106,072 on restart. This excludes separate renderer processes.

## Startup after yielding during texture generation

Two smaller private builds had 205 assets apiece. The sole differing game asset was `statistics-globe.js`. Baseline used the full practical build's file. The second used the chunked generator at SHA-256 `b2073ce41832356b6e60e32e880536cc521e682e5afad1aaf7309b6efc5dfaa5`. The [eight cold launches](../../../android-check/evidence/globe-faqfxr7q/summary.json) alternated in ABBA BAAB order. The same early probe tracked animation frame callbacks, long tasks and the first nondefault globe canvas size until 900 ms after sizing. This is a proxy for first draw. It cannot measure GPU presentation time. All eight runs produced 666 × 560 WebGL canvases at 360 CSS pixels wide with `scheduler.yield` available. The [baseline](../../../android-check/evidence/globe-faqfxr7q/01-baseline.png) and [chunked](../../../android-check/evidence/globe-faqfxr7q/02-chunked.png) screenshots were byte-identical.

| Metric, median of four launches per build | Baseline | Chunked |
| --- | ---: | ---: |
| Activity launch, ms | 468 | 443 |
| DOMContentLoaded, ms | 580 | 676 |
| First contentful paint, ms | 446 | 470 |
| Navigation load, ms | 890.50 | 848.05 |
| Globe canvas sized, ms | 889.8 | 847.3 |
| Globe mount to sizing, ms | 442.30 | 354.55 |
| Largest frame callback gap, ms | 308.35 | 158.30 |
| Longest main-thread task, ms | 295.5 | 141 |
| Frame gaps over 34 ms, count | 2.5 | 5 |

The largest gap fell by about 49%. Chunked launches still had a 133.4–183.4 ms worst gap and more gaps over 34 ms. Startup stutter remains. These few software-rendered launches cannot establish user-device performance.

## Local reproduction and teardown

Evidence links point to the sibling `android-check` workspace outside the checkout. Run `python3 -B practical_build.py` there with the existing QA SDK and start `python3 -B device.py boot` in a dedicated process. Use `python3 -B practical_route.py BUILD_ID install` on the newly generated package. Give its new evidence ID to `practical_report.py` and `statistics_report.py`. Build separate compact fixtures with `globe_build.py baseline` and `globe_build.py chunked`, then pass both generated build IDs to `globe_benchmark.py`. The baseline requires the retained full build. Use fresh IDs to preserve earlier evidence.

After collection, `python3 -B practical_route.py restore` returned the QA AVD to its original 420 dpi and `python3 -B device.py stop` requested shutdown. ADB acknowledged it. During teardown the macOS host's headless QEMU process exited 139 with SIGSEGV in `libandroid-emu-metrics` at `MetricsReporter::stop`. This happened after the app runs and their reports completed. The emulator stopped. All evidence remains local.
