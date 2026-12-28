# Android Chrome field check

On December 27, 2026, **Before sunrise (M19)** passed a touch, rendering and offline journal check in Android Chrome on a private Android 16 emulator. The first run loaded worker `56a88974103a`. The [follow-up on the revised game](../../../android-check/field_chrome_0ooycjnb/report.json) loaded `0c07e5abc723` and included repeated offline visits. Each report records the same version at the beginning and end of its run and in the activated cache.

[Browser report](../../../android-check/field_chrome_cx3ngi4j/report.json) · [Device configuration](../../../android-check/field_chrome_cx3ngi4j/emulator.json) · [Android screen after offline reload](../../../android-check/field_chrome_cx3ngi4j/phone.png)

## What ran

- The SDK's Google APIs ARM64 image, API 36 revision 7, includes Chrome, Android System WebView and Trichrome. The active browser reported `Android-Package = com.android.chrome`, Chrome 133.0.6943.137, Android mobile and five touch points. Its reduced user agent says Android 10. The emulator itself reported API 36.
- A new private Pixel 7 profile, `MiraChromeS36E` on `emulator-5602`, ran headlessly with three virtual cores, 3 GiB RAM, SwiftShader, no audio, a 1080 × 2400 display and 480 dpi. Chrome's portrait viewport was 360 × 654 CSS pixels at device scale 3.
- The host applied a loopback-only IP sandbox before emulator startup. The guest's Wi-Fi and mobile data were disabled before opening Chrome. The default route was absent. The local preview server bound to 127.0.0.1 and was accessible over a temporary ADB reverse connection. The Chrome debugging connection used a separate temporary port. The harness checked the emulator process ID, serial and AVD name before device commands. Both port mappings closed after the test.
- The first-run screen offered a sign-in or a continuation with terms and usage reporting. Neither was selected. No account, agreement, telemetry permission, paid resource or personal profile was used. The test used Chromium developer automation switches from the installed Playwright Android launcher, including `--disable-fre`, `--no-first-run` and `--metrics-recording-only`. No consent preference was written by the harness. The optional notification offer was declined. The browser came with the emulator image. No browser or helper APK was installed.

## First run on 56a88974103a

Ten Chrome DevTools Protocol touch sequences played and paused the film, selected a hypothesis and reason, opened the experiment, moved the clock four times and pinned the result. The browser used its own viewport and hit-tested each control. The harness used scrolling to bring targets into view. It never populated, edited or awarded anything in the journal.

| Check | Outcome |
| --- | --- |
| [First visit](../../../android-check/field_chrome_cx3ngi4j/01-entry.png) | The play control appeared after 355 ms in an already running browser with a fresh loopback origin. |
| [Opening footage](../../../android-check/field_chrome_cx3ngi4j/02-film.png) | At 2.1 seconds the player reported 1280 × 720 video, 55 total frames and zero dropped frames. Playing the film created no journal entries. |
| [Experiment](../../../android-check/field_chrome_cx3ngi4j/03-pin.png) | The probe read 8, 7, 6, 5 and 4 mg/L at three-hour intervals from 18:00 to 06:00. The learner pinned the final reading. |
| [Reload](../../../android-check/field_chrome_cx3ngi4j/04-restored.png) | The clear-pin control returned in 273 ms. All six events remained byte-identical. |
| [Offline reload](../../../android-check/field_chrome_cx3ngi4j/05-offline.png) | After confirming worker activation, the harness shut down the local server and closed all its connections. A new document under worker control restored the pin in 229 ms with identical events, one of three observations and zero stars. |

The visible WebGL surface measured 749 × 421 on a 333 × 187 CSS pixel stage. The final Android screenshot shows both photosynthesis and respiration labels, the clock, oxygen reading, pinned trace and the table control. The script recorded no horizontal overflow, uncaught page exceptions or unexpected HTTP origins. The Statistics ledger remained absent.

| Chrome process | [Before, KiB PSS](../../../android-check/field_chrome_cx3ngi4j/before-pss.json) | [After, KiB PSS](../../../android-check/field_chrome_cx3ngi4j/after-pss.json) |
| --- | ---: | ---: |
| Browser | 106,589 | 115,470 |
| Sandboxed process | 142,154 | 361,442 |
| Privileged process | 57,932 | 77,127 |

The two snapshots include model loading, video playback and cache installation in an existing Chrome process. The increase in the sandboxed process prompted a second check.

## Repeated visits on 0c07e5abc723

The [second run](../../../android-check/field_chrome_0ooycjnb/report.json) covered the revision at `a2eb843042924a46e531a1bb5eccaed45957aa8f` from another fresh origin. It used the same running Android Chrome instance after the browser had spent time in the background. Its first lesson control appeared after 417 ms. At 1.95 seconds the player reported 51 video frames and one drop. The first reload took 619 ms. With the server closed, a reload restored the six-event journal after 412 ms.

The learner then left the pond for the field directory and returned three times, reloaded offline and waited ten seconds. The test repeated this sequence once. Both rounds retained the exact six journal entries and the WebGL view with a pinned **4 mg/L** reading. No stars were issued. The warm offline returns took 263 and 342 ms. Across 22 touch sequences and 23 recorded states the test found no horizontal overflow or page exception. See the [final Android screenshot](../../../android-check/field_chrome_0ooycjnb/phone.png).

| Point in the foreground session | Browser PSS, KiB | Sandboxed process PSS, KiB | Privileged process PSS, KiB |
| --- | ---: | ---: | ---: |
| After first offline reload | 98,017 | 360,360 | 64,392 |
| After 10 seconds idle | 95,609 | 321,132 | 47,494 |
| Three returns | 96,607 | 352,203 | 59,561 |
| First warm reload and 10 seconds idle | 94,998 | 233,681 | 47,418 |
| Three more returns | 97,463 | 267,903 | 59,714 |
| Second warm reload and 10 seconds idle | 94,613 | 230,435 | 47,724 |
| A further 12 seconds idle | 93,993 | 230,313 | 47,478 |

The same three process IDs remained present. Android's proportional set size (PSS) for the sandboxed process settled near 225 MiB in the last two samples. JavaScript heap use at the first and final idle samples rose from 15.8 to 19.9 MB, with 3,584 and 4,463 DOM nodes respectively. No garbage collection was requested. This short test cannot rule out slower accumulation over a long session. Reproduction uses `field_chrome_route.py memory`. One earlier run in `field_chrome_joz4gy3m` stopped when the harness read a memory snapshot before writing finished. The final harness waits for the completed sample.

## Boundaries and reproduction

Both tests used synthetic origins and a direct lesson link in portrait mode. Measurements include the browser automation and polling interval. Physical handsets, native Safari, thermal behavior, 2× font sizing on Android Chrome, long sessions, full film delivery, audible sound, manual gesture scrolling, the system file picker, full transfer and process restart need separate checks. The private Android APK exercises a separate [WebView path](field-android.md).

The helpers and evidence stay under `../android-check/`. For a newly provisioned isolated fixture, the order is `field_chrome_device.py boot`, `status`, `field_chrome_screen.py start`, `automated`, and `decline` only when the visible notification offer says “No thanks”. Then `field_chrome_route.py` runs `field_chrome_journey.cjs`. The device helper refuses to overwrite an existing fixture. The owner stops the private emulator after exclusive access returns. The browser flags apply only on that development image.

One exploratory test launch crashed in Android Chrome before the game opened. The [local crash record](../../../android-check/field_chrome_screen/chrome-startup.log) shows a native signal. The revised arguments omit a desktop-only sync switch and follow the Android launcher. The successful run did not isolate a single cause. The earlier exploratory report in `field_chrome_3dziqpix` sampled a hidden fallback canvas. The final report uses the visible canvas and the scene's renderer attribute.
