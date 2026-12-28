# Statistics atlas on Android

## Findings

On an isolated Android 16 emulator, rotating the atlas and moving between the atlas and a country became faster. The improvement in the time from a fresh navigation to the first visible globe was small. There is still a visible startup delay. These measurements cannot establish a frame rate or battery cost for a physical phone.

The old renderer resized the WebGL drawing buffer on each rotation. A settled [diagnostic run](../../../android-check/evidence/swarm-perf-5281heho/01-baseline.json) spent 244 ms in one canvas height assignment and 242 ms in a width assignment when returning to portrait. On touch devices the globe now keeps a 736 × 736 surface for the overview. Its orthographic viewport uses the original integer dimensions and the stage clips the transparent margins. A zoom that would clip visible terrain grows the buffer. Desktop resizing is unchanged.

Direct Statistics links begin assembling the terrain during script loading. Android can acquire the context before the first frame. The terrain worker uses a contiguous array of country axes and evaluates the latitude cosine once per sample. The seven returned arrays still occupy 4,334,624 bytes and match the original digests. Starting graphics setup after the first screen had already begun compositing was slower in an [early trial](../../../android-check/evidence/swarm-perf-l4bgtmee/summary.json). That approach was dropped.

A synchronous atlas-to-country transition can take over one detached renderer if the completed countries still match. The new stage binds its own input handlers. If the next mount misses that turn, a microtask disposes the renderer. Opening a lesson or leaving the page releases the old context. The sky artwork, bridge, globe shader, terrain resolution, antialiasing and touch target sizes are unchanged.

## Paired measurements

The [timing comparison](../../../android-check/evidence/swarm-perf-_z70z99n/summary.json) alternated ABBA then BAAB between two local debug packages. Each variant had four cold app processes on the same booted ARM64 emulator with SwiftShader and WebView 133.0.6943.137. The screen was 1080 × 2400 at density 480. The synthetic test opened `learn.html#statistics` directly in portrait, rotated to landscape and back, then navigated between the atlas and Foundations eight times. Only `genesis/experiments/statistics-globe.js` differed among the 250 fixture assets from Git revision `b80cd85`. These compact fixtures omit unrelated media.

| Metric | Previous | Updated |
| --- | ---: | ---: |
| Activity start, ms | 363.5 | 342.0 |
| Navigation to load event, ms | 520.9 | 549.4 |
| Navigation to first atlas frame, ms | 937.8 | 932.3 |
| Stage insertion to first atlas frame, ms | 468.7 | 410.3 |
| Longest startup frame interval, ms | 258.4 | 250.1 |
| Startup blocking beyond 50 ms per long task, ms | 246.5 | 248.5 |
| Resize event to final globe draw submission, ms | 194.3 | 35.4 |
| Longest rotation frame interval, ms | 187.5 | 54.2 |
| Swap to first frame with markers, ms | 50.9 | 30.8 |
| Swap to next frame, ms | 61.3 | 46.7 |
| Longest frame interval within a swap, ms | 16.8 | 29.2 |
| Contexts created across launch and eight swaps | 9 | 1 |
| Host PSS after swaps, KB | 129,323 | 133,473 |
| Renderer PSS after swaps, KB | 139,736.5 | 142,106 |

Figures are medians across launches, with each launch contributing the median of its two rotations and eight swaps. The first atlas frame is the first animation callback observed after the globe, its markers and the local sky are ready. Draw submission and callback timestamps are proxies for presentation. Activity time is measured separately. The small sample and variable graphics queues make the 5.5 ms change in navigation-to-frame inconclusive. The load event came later, initial blocking rose slightly and swap frame intervals worsened even as first-marker latency fell.

All marker positions matched in both orientations and on the country page. The returned portrait images [before](../../../android-check/evidence/swarm-perf-_z70z99n/01-baseline-returned.png) and [after](../../../android-check/evidence/swarm-perf-_z70z99n/02-candidate-returned.png) differ by a mean absolute 0.111 RGB code values out of 255, with a peak difference of 35. The changed region is on the globe. The comparison skips the top 140 and bottom 100 device pixels to exclude system chrome. Cropping and compositing can change subpixel sampling. The checked landscape view was identical, with the globe below the fold.

## Resource lifetime

The timing candidate was followed by a fix for a context-loss listener left on the replaced canvas. The [32-swap memory comparison](../../../android-check/evidence/swarm-memory-103n1jl4/summary.json) used that corrected renderer. The original created 33 contexts and lost 32. The updated implementation held one throughout. Both showed exactly one active context at each sample.

| Sample | Previous host PSS, KB | Updated host PSS, KB | Previous renderer PSS, KB | Updated renderer PSS, KB |
| --- | ---: | ---: | ---: | ---: |
| First frame settled | 118,307 | 121,744 | 134,628 | 137,873 |
| 8 swaps | 112,917 | 117,699 | 144,566 | 144,349 |
| 16 swaps | 113,304 | 115,998 | 147,880 | 146,947 |
| 24 swaps | 113,410 | 116,662 | 148,714 | 147,643 |
| 32 swaps | 114,334 | 117,376 | 149,802 | 148,601 |
| 5 seconds idle | 96,894 | 96,224 | 142,542 | 138,753 |

The updated host used more memory during activity. Much of the growth receded at idle. Each variant ran once for these memory samples. They do not measure separate GPU allocations or exclude slow leaks.

[Chrome](../../../android-check/evidence/swarm-reentry-chromium-STtMuy/report.json) and [Playwright WebKit](../../../android-check/evidence/swarm-reentry-webkit-J8Hw1M/report.json) each passed twelve states. Checks covered reduced motion, zoom and rotation, country and lesson navigation, camera restoration, history, context loss and software fallback. Both registered four active pointer listeners per stage and zero tracked listeners or live contexts on departure. Chrome restored from its actual back-forward cache. WebKit reloaded on history traversal. Both also exercised explicit persisted page events. Hardware Safari remains untested.

## Full Android integration

At revision `092c64d1ca94a96b4fdff09db5a9789fd33a03d5`, the offline manifest check covered 1,693 entries at `77cf3adaa144`. The private QA APK has SHA-256 `a15c74b89f9daf8b1d89d74f808e687c3756ee1aca1967c2c834f8cbbd1912b3` and is 846,301,577 bytes. The [archive comparison](../../../android-check/builds/swarm-visual-plain-q69brz28/swarm-verification.json) matched all 3,287 game assets to their Git objects. The Android filter skipped five tracked previews. The original Java activity matched Git and the uninstrumented dex matched the earlier verified QA package. Alignment and local test signatures v1, v2 and v3 passed. The private package has a unique ID, backup disabled and no network permission. It was never installed during this test.

The [emulator run](../../../android-check/evidence/statistics-hls13eqh/summary.json) installed a second private package with the same 3,287 asset hashes, its own identity and activity telemetry. It opened the normal index page, showed the [bridge](../../../android-check/evidence/statistics-hls13eqh/01-bridge.png), loaded the [eleven-subject map](../../../android-check/evidence/statistics-hls13eqh/03-map.png) and reached [Statistics](../../../android-check/evidence/statistics-hls13eqh/04-statistics.png). Scripted button selections earned eight Foundations stars in a fresh synthetic journal. No personal saves or physical devices were used.

The [observatory](../../../android-check/evidence/statistics-hls13eqh/07-opening.png) exposed eight controls at least 44 CSS pixels across. On this 360 × 731 CSS viewport the 16:9 stage measured 314 × 176.625 CSS pixels and the WebGL surface measured 785 × 442. A native tap [started alignment](../../../android-check/evidence/statistics-hls13eqh/08-aiming.png) and [reached bearing 27°, tilt 34°](../../../android-check/evidence/statistics-hls13eqh/09-aligned.png) after 4,002 ms. The alignment probe counted label changes, so its sample count cannot be converted to a rendering rate. Reset, [turn, tilt, zoom](../../../android-check/evidence/statistics-hls13eqh/10-adjusted.png) and [native drag](../../../android-check/evidence/statistics-hls13eqh/11-dragged.png) passed. Closing mid-alignment in the [workshop](../../../android-check/evidence/statistics-hls13eqh/13-workshop.png) left no instrument mounted. The film and workshop retained 111 and 112 journal events respectively across inspection. The prediction between them accounts for the difference. Both retained eight stars. No overlapping playback, console errors or horizontal overflow were observed. The emulator exited cleanly.

The full integration used a second, identically configured private AVD after the performance emulator lacked space for another application. Earlier checks for [ba6ea3e](../../../android-check/evidence/statistics-mwexzouv/summary.json) and [22ae9e7](../../../android-check/evidence/statistics-zt9bimhk/summary.json) remain available. The final archive differs from 22ae9e7 only in `progress.js` and `sw.js`.

The emulator route stops in Frequency Tables. The Research Institute save fix was checked separately in Node. The regression in `qa/stem/project-swarm.test.js` passed after editing each of the three reset fields following a rejected rehearsal. Restoring the saved journal retained the contrast, threshold decision and replication finding and reopened the proposal without an error.

## Reproduction

Run `node --test qa/stem/globe-perf.test.js` from source for the buffer, tint, cancellation and coordinate checks. Run `node qa/stem/globe-perf-reentry.cjs` with a compatible local `PLAYWRIGHT_PATH`, then repeat with `STEM_ENGINE=webkit`. The test uses a loopback preview and a fresh profile.

The retained local `android-check` harness uses `python3 -B perf_device.py boot` in a separate process. Build new fixtures with `python3 -B swarm_build.py baseline` and `python3 -B swarm_build.py candidate`. Pass their two new build IDs to `python3 -B swarm_measure.py BASELINE CANDIDATE` and `python3 -B swarm_memory.py BASELINE CANDIDATE`. Finish with `python3 -B perf_device.py stop`. The harness requires the original Git revision, local Android SDK and private test identity. It verifies the emulator name before any interaction, restores its original rotation and keeps the evidence outside the game.

For the frozen integration, `python3 -B swarm_integrated.py plain 77cf3adaa144` packages the unmodified activity. A separate `probe` invocation uses the same assets for the private emulator. Use `python3 -B swarm_device_c.py boot` for the independent integration emulator, `python3 -B swarm_device_c.py test PROBE_BUILD_ID install` with the new instrumented build ID, then `python3 -B swarm_device_c.py stop`.
