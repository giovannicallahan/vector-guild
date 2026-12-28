# Botany · duplicated Android controls

After two launches of the offline Botany build, the heading, sky and playback controls were duplicated in the first Plant Ecology worksheet. Playback, scroll and reopening the inspector did not reliably clear it. The first Plant Physiology worksheet was also affected. Organic Chemistry and Plant Reproduction were clear in the same session. The problem appeared on API 36, WebView 133.0.6943.137 at 1080 × 2400 with 480 dpi using the emulator's SwiftShader renderer. There is no physical-device measurement in this report.

All three tests used separate local builds with the unchanged activity, 4,294 git-verified assets, no declared permissions and private test profiles. The network policy only allowed loopback. The initial guest radio check was too early on two emulators. An automatic pre-install assertion blocked both until radio isolation had been reapplied. No app replacement, publication or personal data was involved. All three test emulators and private servers were shut down.

| Version | Local evidence under sibling android-check | Observation |
| --- | --- | --- |
| `3645ae923888` · original | `botany_plain_b695spvt` and `botany_touch_3tf3f1yf` | Ecology 010 and 019 after restart, Physiology 021 duplicated. Reproduction 020 and Organic Chemistry 022 clear. The corrected scale bars at 004–005 still clipped a title. |
| `cf8552307a89` · unpatterned sky | `stars_plain_2ajec85d` and `stars_touch_xicbeqrs` | Frame 002 reproduced the navigation duplicate. This experiment was set aside. |
| `6c547a932520` · separate drawing layer | `surface_plain_1knua7s_` and `surface_touch_vsay2a78` | Ecology 002 and playback 003 clear. Magnifier 004 clear. Physiology 005 clear. A cold launch retained the fix at 006. The enlarged Cell Biology heading, cell and ruler fit together at 007. |

The fixed version retains the original diagrams. On coarse pointers, each active SVG panel requests its own composited layer with paint containment. The control strip, caption and header remain outside it. The cell drawing groups its title with the reference under inspection. The two configurations differ on Ecology and Physiology only in the compositor styling. The restored title is limited to Cell Biology.

The base APK SHA-256 was `3822835123b27680e22995f5d3b403a1b5438140dc60883b7380dfb449c1e0c1`. The third was `c04aae3ed8c4528b18e910d003e9b23618c689547b0b6b36143e1f87ce350b94`. Activity TotalTime on the latter was 525 ms at first start and 267 ms after a forced stop. Startup samples cannot establish a performance change. The builds use a QA identity.

## Image regression

The repeated tile is displaced by 574 physical pixels. `qa/stem/android-tile-repeat.cjs` compares two bands, looking for the diagram in the caption and the bright navigation glyphs in the content. It is specific to these frames and is not a general visual quality test. On the unmodified build, the repeated diagram matched 99.96% of sampled pixels in Ecology and 95.83% in Physiology. All known failures duplicated the navigation glyphs. The revised Ecology frames matched 0% in both tests, with Physiology under 1%. The two unaffected lessons stayed below 1%.

With a local FFmpeg in PATH or the FFMPEG environment variable, run these from the source directory.

```sh
node qa/stem/android-tile-repeat.cjs --expect-repeat ../android-check/botany_touch_3tf3f1yf/{010,019,021}.png ../android-check/stars_touch_xicbeqrs/002.png
node qa/stem/android-tile-repeat.cjs ../android-check/botany_touch_3tf3f1yf/{020,022}.png ../android-check/surface_touch_vsay2a78/{002,003,005,006}.png
```
