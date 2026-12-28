# Repeated field visits

Run `PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/field-stress.cjs` with installed Chrome. The optional `--smoke` mode covers six representative studies in two circuits. Every invocation creates a fresh directory under `../evidence/field-stress-*` outside the source checkout.

## Method

One headless Chrome process used two isolated contexts in sequence. Desktop was 1440 × 1000 at 1×. The phone viewport was 390 × 844 at 2× with touch and reduced motion. Each context started with no field notes and kept the same open page through three circuits of the 21 actual lessons. A loopback server served byte-identical in-memory copies of the HTML, page scripts and local Three.js for both layouts. The report records their SHA-256 values. Requests beyond loopback were blocked, service workers disabled and speaker output muted at launch. The in-game volume stayed enabled.

Each visit used a real lesson card, the play button and a link back to Field studies while the narration was running. The first circuit warmed the app and rendering library. Later circuits measured the opening or orchard plate, then seeks to 3.7, 7.7 or 11.7 seconds across shot boundaries. The checks count each lesson's expected renderer. Twelve use WebGL, eight use SVG and M07 uses a two-dimensional canvas for a fixed validation mosaic.

The observer keeps weak references to field contexts and played media. On returning to the library it checks for live contexts, mounted renderers, sourced media, playing audio/video and pending field animation frames. It also checks for retained wrappers after garbage collection. Each memory checkpoint waits for the page to settle, collects twice from the Chrome DevTools Protocol and measures V8 heap, backing storage, DOM nodes and event listeners.

A separate paused-pond check scrolls the stage fully out of view for 900 ms. It uses a shorter 760 × 440 split view on desktop to let the otherwise sticky lesson scroll away. The final check stays in the library for another 800 ms and compares ticks, WebGL clears and media state. These checks cover paused and departed views. Scrolling during intentionally active narration is a separate behavior.

## Full tour on 1ec6859aa4c6

Chrome 159.0.8154.113 passed all 126 interrupted visits. The 84 post-warm-up visits supplied the timing data. Every visit started the selected narration and every exit released its media source and active WebGL context. No lesson wrote a field note. Each layout kept a single context at most. The V8 heap grew by 0.42 MiB on desktop and 0.52 MiB in the phone layout after warm-up. The stable DOM and listener counts and absence of retained media and GL wrappers give no sign of accumulating lesson instances in these three circuits.

| Measure | Desktop | Reduced motion phone |
| --- | ---: | ---: |
| Interrupted visits | 63 | 63 |
| WebGL contexts created over three circuits | 36 | 36 |
| Max active during a visit / after exit | 1 / 0 | 1 / 0 |
| Heap after warm-up / first / second tour, MiB | 7.929 / 8.142 / 8.349 | 7.700 / 7.970 / 8.224 |
| Backing store after each pass, MiB | 2.120 / 2.119 / 2.120 | 2.119 / 2.119 / 2.120 |
| DOM nodes by pass | 572 / 572 / 572 | 572 / 572 / 572 |
| JS listeners by pass | 76 / 76 / 76 | 76 / 76 / 76 |
| Media and GL wrappers after each collection | 0 / 0 / 0 | 0 / 0 / 0 |
| Card click to mounted sample, median / p95 in ms | 65.5 / 148.4 | 63.1 / 133.4 |
| Play request to playing event, median / p95 in ms | 15.6 / 17.9 | 15.4 / 17.2 |
| Play request to clock advance, median / p95 in ms | 31.7 / 397.7 | 32.1 / 381.8 |
| Frame intervals sampled | 2116 | 2107 |
| Callback gap, median / p95 / worst in ms | 16.7 / 16.8 / 16.8 | 16.7 / 16.7 / 16.8 |
| Gaps above 50.5 ms | 0 | 0 |
| Player callback cost, p95 / worst in ms | 1 / 4.2 | 0.2 / 3.8 |
| GL clear callbacks in measured tours | 257 | 9 |
| Opaque pond callbacks / underlying clears | 18 / 0 | 0 / 0 |
| Offscreen while playing, ticks / GL clears over 550 ms | 33 / 13 | 33 / 0 |
| Offscreen while paused, ticks / GL clears over 900 ms | 0 / 0 | 0 / 0 |

A playing, scrolled-away pond continued to draw on desktop in this revision. The paused view stayed idle. The next section records a separate check after the player correction. Full-tour data, per-visit frame intervals and memory checkpoints are in `../evidence/field-stress-eDf3f5/report.json`.

## Targeted offscreen regression on 77fca07f545f

Run `node qa/stem/field-stress.cjs --offscreen` with the installed Playwright package. Chrome 159.0.8154.113 and Playwright WebKit 27.2 passed this regression in a 390 × 844 touch viewport using M19's WebGL pond. The test moved the stage above the viewport while leaving the normal pause button reachable. It compared the first restored scene's exact time with the time assigned to the film control before rounding. It then checked the moving scene within one 24 Hz interval, or the paused scene exactly. It also exited from the hidden and still-playing state, then checked the library for further callbacks.

| Engine and action | Hidden clock advance in 510 ms | Scene updates / GL clears while hidden | First restored frame and player clock |
| --- | ---: | ---: | ---: |
| Chrome, play through | 0.500 s | 0 / 0 | 4.957856 s |
| Chrome, pause offscreen | 0.500 s | 0 / 0 | 4.989861 s |
| WebKit, play through | 0.288 s | 0 / 0 | 4.668265 s |
| WebKit, pause offscreen | 0.271 s | 0 / 0 | 4.678593 s |

The narration continued, and all four first restored frames equaled the full-precision player clock. Both engines disposed of each scene without residual media, live contexts or subsequent callbacks. WebKit's short measured clock advances were slower than elapsed wall time. This check establishes that the clock continued and the exact frame returned. It does not measure physical audio output, Safari or Android hardware. The 126-visit figures above belong to the preceding revision. The later run covers this offscreen change only. See `../evidence/field-stress-IuOJgp/report.json`.

## Reading the timing data

The frame gaps measure browser animation callbacks during the observation window. They cannot establish the physical display refresh rate, decoded video frame delivery or Android GPU throughput. The scene clock uses 24 logical updates per second, and a held still needs no redraw. WebGL clear calls serve as a rendering signal. Multiple clears within one callback count once in the tour summary. The independent offscreen check counts raw clears.

Card timing includes two animation frames after mount and test-driver overhead. Playback timing starts at the page's call to `play()`. The playing event and the first frame where the media clock has advanced by 25 ms are separate observations. Browser media scheduling can delay the latter. These are software timestamps without an acoustic output measurement.

DOM and managed heap samples cover the DevTools target. They exclude physical GPU memory and provide no general guarantee about longer sessions. Reported post-warm-up changes include browser work, the test probe and any code compiled during the later seeks.
