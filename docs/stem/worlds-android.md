# Mathematics courses on Android · local acceptance

The plain offline package for the first three mathematics planets passed a touch-only run through the first Arithmetic discovery, followed by a cold process restart. The test used an isolated API 36 emulator profile with the same configuration as the earlier laboratory emulator and fresh private storage. No physical phone, production package, existing save, microphone, camera or external connection was used.

## Artifact

| Property | Verified value |
| --- | --- |
| Local source | `c708d02cfdf20439e683e02289e7612c1f7dc94a` |
| Frozen copy | `../review-runs/worlds-set1-3wXRgw/source` |
| Worker | `2b7cf22a59f0`, 1,826 entries, after the worlds range matcher correction |
| QA archive | `../android-check/worlds_plain_lfzcg74t/Miras-Cosmos-Worlds-Local-QA-2b7cf22a59f0.apk` |
| Identity | `com.vectorguild.worldscheck.run1798442651522129000` |
| Size | 862,316,056 bytes |
| APK SHA-256 | `85ab81b7118028dd75f5dcd07ded5ee815849663b959c5a9ff9b985da2018e09` |
| DEX SHA-256 | `c777a4c3132f5067406e0cb00ab1b86e8d02baf6d3c30d04c540ef349fef79cd` |
| Activity source SHA-256 | `0ab0f662b700a3191a30685d8841ffc0d81e13a41c4d29fbb4e533713ab41410` |

The local CLI harness compiled the unmodified Java activity using the SDK and packaged its sole DEX. All 3,420 game assets matched the Git tree after applying the Android asset exclusions. The native resources, original manifest and activity also matched Git before packaging. Only the QA identity, version label, app label, qualified activity and backup/debug flags were adjusted. The Android debug certificate verified, the archive has no permissions and debugging is off. The installed base APK matched the whole-file SHA-256. This private ID cannot upgrade the public app.

## Observations

The headless, muted emulator used API 36, WebView 133.0.6943.137, SwiftShader and 1080 × 2400 pixels at 480 dpi. A host sandbox restricted connections to loopback. The first isolation check found that a guest route had come back while booting and stopped before installation. After disabling the synthetic radios again, checks confirmed no default route at the beginning and end. Every command checked the emulator identity. Touch and captures also required the QA package in the foreground.

Screens and the event log are in `../android-check/worlds_touch_gmgx7ple/`. Full captures are numbered PNGs. Small copies are for inspection.

| Proof | Observed result |
| --- | --- |
| 001–006 | Fresh launch, map, Arithmetic, visible globe rotation, Silent receivers and moving film. |
| 007–014 | Prediction, native select, three observations, circle pinned at zero lit and eight dark, application enabled. |
| 015–021 | The numeric keyboard accepted six for the guided count, then zero for the independent disjoint survey. Both reasoning choices registered. One discovery earned. |
| 022–024 | The course notebook recorded the prediction, circle observation, two applications and review schedule. |
| 025–029 | After stopping only the test package and launching again, the process ID changed from 4361 to 5183. The globe showed 1/25 and offered Signal clusters. The restored notebook retained the prediction, the exact pin, the guided and unaided records and the December 29 review date. |

Android reported cold Activity total times of 647 ms and 405 ms. These are launch timings, not page-ready or animation benchmarks. The CLI scripts are `../android-check/worlds_pack.py`, `worlds_device.py` and `worlds_touch.py`. Evidence is retained. The emulator and its private ADB server were shut down after the run. This check covered one complete Arithmetic route. It did not assess audio intelligibility, a physical device, distribution signing, an existing installation upgrade, or any later course batch.
