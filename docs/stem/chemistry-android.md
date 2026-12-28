# Chemistry · Android touch acceptance

Tested the local checkpoint `1f55354d4f38de0f5491f1f5ab5813e554f64806` offline. Worker `732bfc866d3b` had 2,381 entries. The separate, local QA app matched 3,975 git assets and requested zero permissions. It used the original uninstrumented activity. Both archive and installed SHA-256 were `e516d6daba4dc9ec521cde86b33b39ca49f8c2f63c7db2baefbde35c9e9e3fee`. See sibling `android-check/chem_plain_9h8405cr/archive.json` and `android-check/chem_touch_q1i0gdkx/events.ndjson`. The QA build is separate from the public app and contains an earlier version of the workshop layout.

Android API 36 with WebView 133.0.6943.137, 1080 × 2400 at 480 dpi, headless with no sound output, host loopback only and no guest default route. The first readiness check caught the device still booting. The next check passed. The fixture disabled the guest radios and checked the package and foreground activity before touch. The emulator and its private server were stopped after capture. No physical phone, player profile or production release was accessed.

| Evidence | Observation |
| --- | --- |
| 001–008 | Mira introduction, navigation, 23 planets reduced to six using the native Chemistry filter, Organic Chemistry globe. |
| 009–012 | Playback, opening a paused diagram at 250%, zoom, pan, fit to 100%, return with one second retained. |
| 013–019 | Two predictions, carbon neighbor and bond controls, three recorded states. A tap at the prior Apply position missed. |
| 020–023 | Numeric keyboard and guided answer of one hydrogen. The keyboard reduced visible height before the field settled into view. |
| 024–027 | Independent case. The four-carbon chain with single bonds had three hydrogens at the marked end and ten in total. The reasoning and both numeric answers earned one discovery. |
| 028–030 | Forced cold restart retained one star. Continue opened the next lesson, The missing labels. |

Android reported activity TotalTime of 601 ms on first launch and 415 ms after a cold restart. Two emulator observations do not estimate physical phone startup or time to interactivity.

## Follow-up on the moving button

At the last observation the prompt, count and readiness text changed the height of the workshop. The controls moved under the thumb. A new 320, 360, 390 and 650 pixel test reproduced a 53.14 to 56.47 CSS pixel displacement in document coordinates. The workshop now lays out the trial instructions in one grid area, reserves the completion line and hides inactive sizing copies from assistive technology. At 320, 360 and 390 the test also taps the original center after completion. Before and after screenshots are in sibling evidence folders `world-touch-chromium-dzBTfU`, `world-touch-webkit-yWPQKX`, `world-touch-chromium-IZxMwH` and `world-touch-webkit-QoIg7A`. Both browser engines measured zero movement after the change. The Android archive above predates the fix. Check again on the next separately identified local package.
