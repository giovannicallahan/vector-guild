# Mathematics · Android acceptance for the ten-planet batch

The first Arithmetic and Numerical Methods cities both earned discoveries through native touch and the Android numeric keyboard. Both were still marked 1/25 after a cold restart of the QA app. The test covered one city on each end of the course list.

## Frozen package

| Property | Verified value |
| --- | --- |
| Git tree | `96079df8de9bc6eecf7b8f67b63cab7919be0641` |
| Local snapshot | `../android-check/mathematics_source_2rulxq4i/` |
| Worker | `9ec253b9ae81`, 2,032 verified precache entries |
| Private archive | `../android-check/mathematics_plain_jtyfqrpa/Miras-Cosmos-Mathematics-Local-QA-9ec253b9ae81.apk` |
| QA identity | `com.vectorguild.mathcheck.run1798444954983142000` |
| Archive size | 883,535,381 bytes |
| SHA-256, built and installed | `6a9c51d52b37905bdce71ef86cb3281019f54d818f5171452d5c63d217f1edf9` |
| SHA-256, compiled DEX | `c777a4c3132f5067406e0cb00ab1b86e8d02baf6d3c30d04c540ef349fef79cd` |
| SHA-256, Java activity source | `0ab0f662b700a3191a30685d8841ffc0d81e13a41c4d29fbb4e533713ab41410` |

The local build read the frozen Git revision into a new sibling directory. Each of the 3,626 packaged game assets, including all 250 world recordings, matched Git after Android exclusions. Native resources, manifest inputs and Java source were checked before the package was built. The isolated package uses a new ID, version suffix, label, qualified original activity, disabled backup and disabled debugging. The package had no requested permissions, one uninstrumented DEX and the local STEM QA debug certificate. The installation command disallowed replacement. The test checked the SHA-256 of the installed base package against the verified archive before launch.

## What happened on the device

A new muted API 36 arm64 emulator named MiraMathS36G ran headlessly with SwiftShader, 1080 × 2400 pixels, 480 dpi and Android WebView 133.0.6943.137. A host policy allowed only loopback. This device had a dedicated profile, private ADB server on port 5078 and restricted serial emulator-5608. The first probe ran while the device was still offline during boot. A later probe confirmed readiness. After disabling the synthetic radios, the initial guest route check still showed a local Wi-Fi interface. Installation waited until a second check returned an empty route table. A final route check also passed. No production package, physical device, pre-existing profile or real save was involved.

Screenshots, event times, image digests, input coordinates and player-state samples are under `../android-check/mathematics_touch_sfp3cqx7/`. Numbered PNGs are original device captures. Files with a `-small` suffix are inspection copies.

| Captures | Result |
| --- | --- |
| 001–004 | Normal fresh entry, subject map, Arithmetic globe and Silent receivers. |
| 005–010 | The clock advanced through changing captions and receiver arrangements. Playback reached Replay. |
| 011–017 | Predicted zero on a completed empty survey. Three workshop observations unlocked the guided case. Pinning a circle with zero active receivers, applying six, then entering zero for the separate disjoint survey earned a discovery. |
| 018–021 | The course list counted ten planets. Opened the last, Numerical Methods, then The last digit. |
| 022–025 | Four different caption and illustration pairs were visible at 0, 5, 9 and 15 seconds. |
| 026–032 | Two dropdowns drove the reading and display step. Pinned 2.48 at step 0.01. The guided answer 0.05 and the independent answer 210 hundredths with the declared tie rule earned the second discovery. |
| 033–036 | After the cold restart, two stars and both 1/25 entries appeared. The Numerical Methods journal retained the prediction, reference 2.48, step 0.01, signed error 0, half step 0.005, both responses and next practice date. |

Android reported cold Activity launch times of 576 ms and 407 ms, with respective process IDs 3813 and 5454. These measure launching the Activity. They do not time the rendered page. Android’s audio service reported a transition to started for the QA UID on each film. Both corresponding packaged recordings matched the 16-second mono AAC sources checked with `afinfo`. Playback-state data cannot establish speech clarity, output level or precise synchronization. The emulator stayed muted.

The private scripts are `mathematics_pack.py`, `mathematics_device.py`, `mathematics_touch.py` and `mathematics_audio.py` in `../android-check/`. The QA emulator and only its private server were stopped normally. Evidence remains on disk. This run did not exercise a real handset, updates from another installation, distribution signing, every mission or later physics changes.
