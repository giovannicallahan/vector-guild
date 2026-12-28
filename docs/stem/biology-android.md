# Biology checkpoint · Android

Replayed the previous [tap regression](chemistry-android.md) on `0e652870b9434bb873bfe9b6310418dc87b94e42`. The local QA build used the original Android activity, a separate package and debug key, no permissions and 4,149 assets verified against git. Its worker `5d2772572cad` contains 2,555 entries. Archive and installed SHA-256 matched `77ad99ab993eabc4c911b9e735cd42f7a81f7182b7d8e5e4ffbb23effda4ed55`. Sibling evidence folders `android-check/bio_plain_6da0q795` and `android-check/bio_touch_kgd8azpn` have the manifest, events, image hashes and unmodified screenshots.

Emulated Android 36, WebView 133.0.6943.137, 1080 × 2400 at 480 dpi. The guest had no default route during testing. Only the isolated local QA app received synthetic touch events. The headless emulator and its private server were stopped after capture. Android reported 633 ms TotalTime for first launch and 376 ms following a forced cold restart. These are activity launches in one emulator, not physical device latency or playable readiness.

| Frames | Verification |
| --- | --- |
| 001–008 | Launch, 29 planets, Chemistry filter, Organic Chemistry, diagram at 250%, fit and resume with a second retained. |
| 009–013 | Recorded all three observations. At x = 149 in the full screenshots the Apply background spans y = 1833 through 1976 at both 2/3 and 3/3. The tap at the former center (179, 634 in logical coordinates) opened Apply. |
| 014–018 | Numeric keyboard, a guided single hydrogen, then 3 and 10 plus the bond-order explanation earned one discovery. |
| 019–022 | A cold restart retained the star. The Continue link on the course page opened The missing labels. The extra row moves the universe filter lower on this saved profile. |
| 023–025 | Filter for Biology, open Cell Biology, play A cell beside a ruler with the Chemistry star still visible. |
| 026–028 | The initial 250% view cropped the cell and ruler. Fit restored the entire scene. Closing returned to the same paused cue at 11 seconds. |

The last issue was reproduced at 320 px in Chromium and WebKit. The left edge of the reference group lay 51.33 and 50.33 CSS pixels outside the viewer. See `evidence/world-enlarge-chromium-39eo9P` and `world-enlarge-webkit-0379z9`. The next local version lets the diagram mark a primary group, fits that group's bounds on opening and centers it. Subsequent pan, zoom, rotate and Fit work independently. Both engines now check containment in the movie and workshop, unchanged time and unchanged journals. Corrected captures are in `world-enlarge-chromium-T5wGR1` and `world-enlarge-webkit-nf5nQ1`. The Android package above predates the correction.
