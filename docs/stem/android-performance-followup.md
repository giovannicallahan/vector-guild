# Statistics globe on Android

## Scope

The 1024 × 512 terrain map, territory mask, fine texture, indexed relief, UVs and normals are now built once in a worker. Seven arrays transfer 4,334,624 bytes. The worker terminates after that transfer. The app keeps the base arrays for later visits, applies progress tint separately and frees each renderer on navigation. An untinted world uses a view of the original map.

The website runs the same local script again as a worker through the existing precache. Android opens a file under the APK assets and uses a local Blob made from the same two fixed functions. The Blob has no player input, remote imports or CSP changes. The host revokes the URL on termination. If workers are unavailable, rejected or take more than five seconds to respond, the same generator runs in short, cancellable slices. Leaving during generation cancels the last outstanding request.

## Device and method

A fresh isolated ARM64 AVD ran Android 16 API 36 with WebView 133.0.6943.137, SwiftShader and a 360 CSS pixel width. Two network-disabled debug apps used separate synthetic identities and the same early timing probe. The only changed asset among 206 files was `genesis/experiments/statistics-globe.js` compared with commit `76e8353`. These compact fixtures include the first two film sets. They measure startup and do not verify every asset in a full Android release.

Each series alternated ABBA BAAB with cold app processes. App launch, WebView navigation, insertion of the globe stage and the first canvas resize are separate observations. The resize is a proxy for the first draw. The probe sampled animation callbacks through 900 ms after the resize. Memory figures include the host process only. They exclude separate renderer processes and miss transient peaks.

## Results

The second series is more representative of a settled emulator. Each cell is a median of four launches. "Excess" sums the time beyond 50 ms in each reported main-thread long task during the probe.

| Sample | Canvas resize after navigation, ms | Stage to resize, ms | Gaps over 34 ms | Longest gap, ms | Longest task, ms | Excess, ms | Process PSS, KB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fresh boot, previous | 1851.25 | 838.3 | 7 | 258.4 | 164 | 170 | 100664.5 |
| Fresh boot, worker | 1357.1 | 539.6 | 3.5 | 150 | 134 | 127.5 | 100680 |
| Settled, previous | 822.65 | 336.9 | 5 | 141.6 | 101.5 | 90.5 | 90234.5 |
| Settled, worker | 760.3 | 337.35 | 2 | 150 | 96.5 | 49.5 | 90456.5 |

The worker reduced the number of long frame intervals and cumulative blocking in both sets. With the emulator settled, the median worst gap across navigation rose 8.4 ms. The median worst gap at or after stage insertion stayed 125 ms. Three of the four settled worker runs had no long task starting after stage insertion. The fourth had one 83 ms task. There is still visible startup contention. Early navigation and first-boot timing varied substantially, including before the worker started. The small comparison cannot isolate a general launch-time speedup or establish performance on physical devices.

All 16 launches reached WebGL with the same seven overview marker positions, a live Foundations link, no observed console errors and no horizontal overflow. Each of the eight worker launches transferred exactly 4,334,624 bytes, terminated the worker and revoked one Blob URL. The paired full-device screenshots were byte-identical within each series. The isolated emulator exited cleanly.

Evidence lives in the local sibling workspace. Both [fresh boot](../../../android-check/evidence/perf-jfa47qmj/summary.json) and [settled](../../../android-check/evidence/perf-trb8rd4j/summary.json) include detailed traces and host-process memory reports. Compare the [previous](../../../android-check/evidence/perf-trb8rd4j/01-baseline.png) and [worker](../../../android-check/evidence/perf-trb8rd4j/02-worker.png) screenshots.

## Reproduction

- Run `node --test qa/stem/globe-perf.test.js` for exact geometry, texture and tint digests, cooperative cancellation, 15 country coordinates and 105 city projections.
- Run `node qa/stem/globe-perf.cjs` with `PLAYWRIGHT_PATH` pointing to a local compatible Playwright package. It creates a new profile on a loopback test origin. [Chrome evidence](../../../android-check/evidence/globe-perf-chromium-geAKEo/results.json) covers leaving during generation, navigation and saved camera reentry, WebGL context loss, a cold offline profile restart after server shutdown and a Canvas-only fallback without workers.
- For Android use the local `android-check` harness. Start `python3 -B perf_device.py boot` in a dedicated process. Run `python3 -B perf_build.py baseline`, then `python3 -B perf_build.py worker BASELINE_ID`. Run `python3 -B perf_benchmark.py BASELINE_ID WORKER_ID` and repeat with `--resume` to reuse those two private packages. Finish with `python3 -B perf_device.py stop`. This requires the local SDK and retained baseline commit. The benchmark checks that only the globe script differs before installing to its own named emulator.
