# Android field study checks

## Test boundary

All paths below are relative to `../android-check/` from the source tree. These are local QA artifacts. The instrumented runs used the private ARM64 AVD MiraStudyS36D on emulator-5598, API 36, three cores, 3 GiB RAM, SwiftShader, 1080 × 2400 at 480 dpi with WebView 133.0.6943.137. It ran headless with audio output disabled. No user app, device, release signature or live save participated.

The instrumented app opens the bundled index and the test hook selects `learn.html#field/M19`. It captures WebView state, issues native taps and manipulates selected controls through their UI events. It never writes the journal directly. The check on Statistics and legacy saves covers two initially absent keys. Preservation of populated historical saves needs separate fixtures.

## Final local APK

The uninstrumented file is `builds/field-visual-plain-g_ten2fs/Miras-Cosmos-Field-Studies-Local-QA-b85fde77fdef.apk`. This 852,547,331-byte standalone QA app uses a unique package ID and a local debug certificate. It cannot update the installed game. **The installed file matched the archive byte for byte on a separate offline QA emulator.**

The final start check used `field_plain_verifye1f26b8.py` on the private MiraChromeS36E fixture, API 36, emulator-5602 with an isolated ADB server on port 5072. The script checked the emulator identity, the absence of a default network route and that the package ID was unused before installation. The app requested no permissions. The installed `base.apk` had the exact SHA-256 below. Android reported 327 ms for the cold activity start. The entry screenshots and `entry.json` are in `evidence/field-plain-e1f26b8-xq0v8mxf/`. The earlier `archive.json` describes the package before this separate launch test.

| Check | Result |
| --- | --- |
| Commit | `e1f26b839dd3393fe336e3d8f6f3d5398f3f5ffd` |
| Cache | `b85fde77fdef` |
| APK SHA-256 | `8dd8d9f6f9bd90edd792aac1bd02edd18b66bd3dd9c75120e990c6c565eba9c3` |
| Package | `com.vectorguild.statisticscheck.run1798437965693449000` |
| Signature | Android Debug, STEM QA, US. APK signatures v1, v2 and v3 verified. |
| Debug certificate SHA-256 | `5d653673a38e94fe672ad7334ae311580658daf08eecaff527e1d4f88c49f594` |
| Native DEX SHA-256 | `c777a4c3132f5067406e0cb00ab1b86e8d02baf6d3c30d04c540ef349fef79cd` |

The offline checks compared all 3,330 packaged game assets against Git and verified 20 native project inputs, including the original activity. The sole DEX matched the unmodified activity compilation. No instrumentation hooks or Android permissions were present. The QA manifest changes package identity, version label, app label and backup settings. The package ID was unique among local fixture manifests. Files `archive.json`, `checked-e1f26b839dd3.json`, `badging.txt` and `signer.txt` beside the archive retain the checks.

## Standalone touch tests

On the final package the test used `field_plain_verify_touch_e1f26b8.py` to tap through Mira’s welcome, the universe map, Field studies and Before sunrise. In `evidence/plain-touch-e1f26b8-74pg69bp/`, `002.png` shows the pond at 0:00 with the regular Play button. After a tap, `003.png` shows the moving shot at 0:01, `004.png` the underwater cutaway at 0:09 and `005.png` the prediction and Replay control at 0:16. The earlier oversized WebView play image was gone. This focused run confirmed opening and playback on the final package. It did not repeat assessment, the orchard movie or the cold save test. The muted emulator cannot verify audible output or physical-device performance.

The full uninstrumented touch journey used the immediately preceding revision `a2eb843042924a46e531a1bb5eccaed45957aa8f`, worker `0c07e5abc723`. Its separate package was `com.vectorguild.statisticscheck.run1798437506446380000` with installed SHA-256 `cc640bd5ed56ab7b02abfacc028c8c6b7bb056d20bc25a6f46b775ba7fd2cdf0`. Native startup took 592 ms. Evidence lives in `evidence/field-plain-a2eb843-j9aupe3r/` and `evidence/plain-touch-a2eb843-mgstfcbs/`. The script `field_plain_touch_a2eb843.py` issued foreground taps and swipes, using the on-screen numeric keypad and native pickers. Each app restart stopped only that synthetic package. No clipboard, injected JavaScript, direct save edits or account actions were used.

- Before Play, WebView held a large play graphic over the pond for over nine seconds (`004.png` and `005.png`). The regular Play control still started the movie (`006.png` and `007.png`). The fix added 1280 × 720 posters for the pond and orchard films and assigned them in `stem/field/player.js`. Only those two assets, the player and worker changed in the final package.
- At sunset the experiment showed photosynthesis and respiration together (`010.png`). Four three-hour steps produced the pinned series 8, 7, 6, 5, 4 mg/L. After a cold restart the app returned to the map. Reopening Field studies restored the 06:00 point, 4 mg/L pin and all five readings. Compare `013.png` with `015.png` and `017.png`.
- Changing the starting value and halving the loss enabled the application. The independent M19 case applied four losses of 0.5 mg/L to 7 mg/L, earning a discovery for the resulting 5 mg/L and the explanation (`029.png`). M21 compared the 4–8 and 5–7 mg/L spans. The fresh rover problem identified ranges of 4 and 2 °C and explained why the summaries cannot recover time order (`039.png`). A second cold restart retained both discoveries, visible as 2/21 in `040.png`.

Compared with the instrumented run below, these standalone builds also included picker styling, temporary workshop revisits, separate labels for the saved observation and the completed challenge, the daylight photosynthesis label and explicit M19 numerical results. See [field entry verification](field-entry.md) for two-engine route tests. A separate Chrome and WebKit test in `field_revisit_review.cjs` verified that the temporary workshop left the saved challenge and original pin intact. Keyboard checks covered focus on entry and return, restoring incomplete numeric input and its error, retaining answers and clues, and reopening a live challenge after reloading while exploring. The Android performance figures below refer to their named earlier revisions.

## The first-mount stall

The original private build `builds/depth-field-test-1eiqccw1/Statistics-Debug.apk` matched 3,328 game assets at `2a9f321b3e45e04e1391cf441afce962eec46ddc`, worker `9b72783c7ca6`. The APK SHA-256 was `971b08f03684fb786de3e9fe8218b930380c640bf7244358ebd825809d6965a2`. The first run exceeded the initial timeout. Reattaching let M19 finish, but a cold restart to the pinned experiment took **52,079 ms** and the bridge check timed out. See `evidence/statistics-gsnhhqvk/summary.json`.

To separate graphics cost from storage and media, two isolated three-file probes loaded the original pond and Three.js from that commit. The tests marked construction, rendering and the second animation callback at the same four-second shot. On the default canvas, static drawing commands were queued in under 32 ms in the first run. The stall surfaced later when other rendering operations synchronized. Reversing the order reproduced it.

| Probe evidence | First mount | Second mount | Third mount |
| --- | ---: | ---: | ---: |
| `evidence/pond-profile-jpfms9f7/` | Default 53,829.8 ms | CPU hint 172.9 ms | No clipping 344.9 ms |
| `evidence/pond-profile-skuwxixx/` | CPU hint 420.5 ms | Default 55,489.6 ms | CPU hint 183.7 ms |

The correction requests `willReadFrequently: true` on the single static 2048 × 480 ridge canvas. This permits software rasterization of the complex clip. WebGL, the main display canvas, geometry, seeds and ridge clipping remain intact. Omitting clipping changed the artwork and was discarded. Comparing the first two captures in the first probe across rows 500–1250, 702 of 2,433,240 RGB channels differed by over 3 levels. The mean absolute change was 0.046 levels out of 255. The probe's timing records are in `steps.ndjson`, and captures are `frame-8.png`, `frame-9.png` and `frame-10.png`. The probe scripts are `field_profile{_build,_scene}.py` and the corresponding `_c.py` variants, driven by `field_profile.py`.

## Corrected integrated build

The separate package `com.vectorguild.statisticscheck.run1798435692586945000` in `builds/depth-field-test-fd488_mo/Statistics-Debug.apk` matched all 3,328 game assets at `42881bb4816212ff9171a1f966cd0dd52ede6b24`, worker `071f9fc5e95e`. The APK SHA-256 was `d025bda6cbe5c1490090cf0706662eedc704a69964fee814a6a1e9ae7aae2c43`. In both instrumented packages the activity has QA hooks. Their source activity was separately checked against Git. Hash evidence is in each build's `checked-*.json`.

| Cold launch | Native activity | Start to first observed M19 state |
| --- | ---: | ---: |
| First launch | 988 ms | 2,193 ms |
| Pinned experiment restored | 449 ms | 1,615 ms |
| Discovery restored | 441 ms | 1,773 ms |

The total includes ADB and observation latency. Launches are single samples. The first M19 shot used WebGL at 749 × 421 for a 333 × 187 CSS pixel stage. The four-second opening reported 96 video frames with zero drops. The narration clock ran the full 16 seconds and all four captions appeared. During playback the probe observed 43.19 animation callbacks per second, 22.08 different 24 Hz clock positions per second and a worst callback gap of 116.7 ms. Seven gaps exceeded 67 ms. These are callback measurements, not a guaranteed display rate. The older loaded-host sample dropped 15 of 95 frames, so it cannot establish a matched media improvement.

The run confirmed that playing the film alone awarded nothing and revealed no dawn observation. Four steps produced 7, 6, 5 and 4 mg/L. The pinned trace survived rotation to 755 × 308 and the first cold restart. Halving net loss yielded 6 mg/L against the original 4 mg/L. The learner completed both M19 assessments, opened M21, bracketed spans of 4 and 2 mg/L and completed the second discovery. A second process restart retained all 22 events. Subsequent mounts of M18, M09, M01, M06, M02, M03, M04, M05, M07, M08, M10 and M19 took 121.7–822.1 ms through the second animation callback without changing the journal. M07 used Canvas, the others WebGL. The app process sampled 96,890–117,417 KiB PSS and the renderer 119,957–148,694 KiB PSS across four checkpoints.

The record is `evidence/statistics-puyot5au/summary.json`, with `telemetry.ndjson`, memory snapshots and 16 screenshots in the same folder. Tools are `field_build.py`, `field_commit_check.py`, `field_device.py`, `field_route.py` and `probe/field_study.js`. Checks observed no horizontal overflow, overlapping audio streams or console errors. The short landscape viewport still requires scrolling. This was one synthetic WebView setup. It cannot establish performance, audible playback or thermal behavior on a real phone.

## Landscape revision and matching local archives

The two archives at `63df417e5ddd4267fca36d7b3784eb205d883c19`, worker `77fca07f545f`, matched each of the same 3,328 filtered Git assets. Both used distinct package IDs, the Android debug certificate and no Android permissions. The build and identity checks also compared a fresh compilation of the original Java activity against the uninstrumented DEX.

- The private, uninstrumented archive was `builds/field-visual-plain-zpim33ce/Miras-Cosmos-Field-Studies-Local-QA-77fca07f545f.apk`, 852,371,044 bytes, SHA-256 `f013ee3622ed9ee4b4d14abf748178e5c3f11484de0aad0760120e1f90c283e3`. Package `com.vectorguild.statisticscheck.run1798436088390951000` started the normal welcome sequence. Android reported a 653 ms cold activity start. The entry remained foreground with a moving ship at two and six seconds. See `field_plain_launch.py` and `evidence/field-plain-e88qg3k3/`.
- The separate instrumentation archive was `builds/depth-field-test-5y9fu5jp/Statistics-Debug.apk`, package `com.vectorguild.statisticscheck.run1798436101318923000`, SHA-256 `349c692a523517315106fb39de68a5c1fb6f63eb14632c872457da8d9e21e8c0`. The extended route in `field_rotation.py` passed. Evidence is in `evidence/statistics-dvl5trke/`.

The first observed study, restored pin and restored discovery took 2,074, 1,638 and 1,972 ms from cold launch. The native activity portion was 870, 483 and 538 ms respectively. Four captions and the full narration clock were observed. Video reported **4 drops among 96 frames**. The sample had 39.60 animation callbacks and 21.91 distinct 24 Hz clock positions per second, with a worst callback gap of 116.6 ms. The 12 follow-up stages mounted in 54.1–514.6 ms. The 22-event journal survived both rotation and restart with no observed console errors, horizontal overflow or simultaneous voices.

On rotation to 755 × 308 CSS pixels the film stage was 417.8 × 235 with its top at 36.7 px, and the experiment stage was 390.7 × 219.8 with its top at 44.3 px. Both label rows were fully visible when centered. Compare `06-landscape.png` and `08-landscape.png` with the clipped scene in `../statistics-puyot5au/07-landscape.png`. The observation applies to this viewport and revision. Any later native picker CSS adjustment postdates the measurements.
