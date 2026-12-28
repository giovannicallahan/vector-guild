# Frequency Tables playback checks

The 390 × 844 touch layout passed 45 checks each in Google Chrome 159.0.8154.113 and Playwright WebKit 27.2 on macOS. These were separate headless, disposable profiles with no imported saves. Native Safari and iOS hardware were outside this run. A separate [asset audit](narration-production.md) covers the files inside the private Android build.

## Player results

The checks entered Frequency Tables from the film shelf and used the Foundations lessons to unlock the city. All game requests stayed on loopback. Both browsers restored the three saved levels and honored live gain adjustments. The mixer had four named controls, six credits and six license links. There were no uncaught page errors, horizontal overflow on the final answer screen or device speech requests.

| Native media event | Film target | Chrome | WebKit |
| --- | ---: | ---: | ---: |
| Opening and drive started | 0 s | 0.000 s | 0.000 s |
| Lock started | 3.95 s | 3.969 s | 4.020 s |
| Drive stopped after fade | about 4.02 s | 4.031 s | 4.029 s |
| Slide started | 4.60 s | 4.617 s | 4.626 s |

These are video clock readings at media events. Speaker latency and acoustic loudness require a listening test. The [source recordings](field-recordings.md) have separate listening and peak measurements.

- Blocking the initial film play request kept captions available. A subsequent tap started the movie. Rejecting the drive alone left the movie running. A later resume during movement restored the drive.
- An incomplete count and a 6/2/2 tally produced different explanations. A blocked hint kept its words and **Hear Mira** action. The explicit retry, stop button, volume changes and mute worked.
- Correcting to 5/3/2 produced 50%, 30% and 20%. A mistaken R3 selection kept the sequence-gap explanation. Selecting R6 played the success line once and left it replayable. Answer submission stopped the replay. The corrected guided attempt retained the eight earlier stars.
- A deliberately unavailable hint returned HTTP 503. Separately, both browser contexts went offline before a success replay. The text stayed visible, each failure offered **Retry Mira**, and reconnecting restored the original recording. The test blocks service workers to force an unavailable file. It checks recovery independently of the installed cache.
- Navigating to the film shelf or the Statistics planet released the audio in progress. Jumping forward skipped prior effects. Returning to the beginning started one opening and drive. The local Mute button retained its choice through global changes.
- Opening the 3D telescope viewer stopped the movie, motor and dome. Opening it from a spoken hint stopped the hint. Closing the panel returned focus to the viewer button without restarting playback.

## Defects corrected during testing

1. Enabling **Hear Mira** after disabling it used to leave the open film muted. The player now accounts for both global and local controls.
2. WebKit can emit `playing` before `seeking` or omit a second `playing` event during a running seek. Returning to zero lost the effects. The sound clock now also starts on `seeked` and ignores duplicate starts.
3. Starting a hint or confirmation immediately cancelled the same click’s switch or card pickup. Brief desk sounds now survive those feedback events.
4. A used hint triggered the old counting instruction after building the correct chart. The hint now ends when the bars are built.

## Reproduction

Use an installed Playwright package that matches the available browser executables. From the checkout root, set `PLAYWRIGHT_PATH` to that package if it is outside the normal module search path.

```sh
STEM_ENGINE=chromium node qa/stem/field-playback.cjs
STEM_ENGINE=webkit node qa/stem/field-playback.cjs
STEM_ENGINE=webkit STEM_EARLY_PAUSE=native node qa/stem/field-playback.cjs
```

Each run creates a fresh `../evidence/field-playback-<engine>-*` directory. Keep profiles private. The standard run saves three screen captures and a JSON event log. The inspected runs were [Chrome](../../../evidence/field-playback-chromium-AQcEoD/result.json) and [WebKit](../../../evidence/field-playback-webkit-aTwt6M/result.json). See the [mixer](../../../evidence/field-playback-webkit-aTwt6M/01-mix.png), [missing hint](../../../evidence/field-playback-webkit-aTwt6M/02-missing.png) and [successful correction](../../../evidence/field-playback-webkit-aTwt6M/03-success.png).

## Early pause diagnostic

The standard test directs media through a silent Web Audio gain node to preserve player volume readings without changing system output. Early pause after repeated rewinds exposed an instrumentation issue in Playwright WebKit. In a fresh page with that node, three of six very early pauses jumped backwards. The [native control](../../../evidence/field-playback-webkit-xsGYDF/result.json) silenced elements directly, without connecting a media source node. It held position in all six trials at 0.20, 0.40, 0.40, 0.55, 0.75 and 1.10 seconds. The game uses native media playback. The optional `STEM_EARLY_PAUSE=bus` diagnostic reproduces the [instrumented comparison](../../../evidence/field-playback-webkit-Y3IkeA/result.json), and `STEM_EARLY_PAUSE=1` adds the stress sequence to the normal suite. These optional stress runs can flag the instrumentation issue. Validate hardware mute, volume behavior, blocked playback and early pauses on physical Safari before public distribution.
