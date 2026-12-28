# Request City observatory

Choose **Explore telescope in 3D** from the Frequency Tables film or its workshop. Point the instrument at several targets, then ask how many requests to record. Count each request ID once, even if the telescope moves repeatedly within a request.

## What the viewer represents

The fork rides on a rotating base. Its two trunnions share one horizontal axis through the optical tube. Rotating the base carries both trunnions with it. Tilting the tube moves the finder, eyepiece, front truss and support rings together. The [ESO Unit Telescope overview](https://www.eso.org/sci/facilities/paranal/telescopes/ut.html) describes the altitude and azimuth axes that motivate this model.

The local observatory film still (`game/films/statistics/observatory.webp`) guided the composition and materials. It appears while the viewer loads or when WebGL is unavailable, with a descriptive alternative and no inactive controls. The live geometry is built entirely in Three.js. Studio reflections, carbon weave, brushed deck, lamp pools and the soft contact shadow are generated locally. The modeled proportions, lens curvature and mechanical travel are illustrative. Bearing is relative to the room. Zoom changes the view of the instrument. The model does not compute celestial coordinates, track a real target or simulate optical magnification.

## Interaction and rendering

- Drag to turn and tilt. Use two fingers to zoom. The seven buttons work without gestures.
- Focus the view and use arrow keys for 15° bearing steps and 5° tilt steps. Tilt stops at 5° and 52°. Use plus and minus to zoom between 0.8× and 2.4×. Home or Reset returns to 319°, 23° and 1.0×.
- The lesson opens its dialog before calling `window.GenesisTelescope.mount(element)`. Call the returned disposer on close or navigation. It detaches input and resize listeners, cancels any pending frame and releases scene and renderer resources. It is safe to call twice.
- The renderer draws only when needed. Repeated components use instancing within the same moving parent. A 16:9 stage caps the drawing buffer at 620,000 pixels on narrow screens or devices reporting at most 4 GB memory, and 1,330,000 pixels otherwise. The low-power context requests antialiasing.
- On context loss the viewer falls back to the still. It disposes the old scene before restoration so obsolete WebGL handles cannot be freed in the new context. Rebuilding the scene retains the current pose.

## Local verification

From the source root run `node qa/stem/telescope.cjs` with Playwright and Chrome installed. If needed set `PLAYWRIGHT_PATH` to a compatible Playwright module. Repeat with `STEM_ENGINE=webkit` and separately `STEM_TELESCOPE_STILL=1`. Each run uses an isolated profile and a new evidence folder. The browser harness completes Foundations using lesson controls, opens the telescope from both entries, and verifies that opening and closing it leave the Statistics save unchanged.

| Check | Result | Local evidence |
| --- | --- | --- |
| Headless Chrome | Nine views, keyboard and pointer input, 320 px portrait, 844 px landscape, context loss and recovery, navigation, no console errors | [Chrome report](../../../evidence/telescope-chromium-lzDxws/report.json) and [opening](../../../evidence/telescope-chromium-lzDxws/01-opening.png) |
| Playwright WebKit | The same nine views passed. Disposing obsolete geometry before restoration resolved the invalid WebGL handle errors found in the first run. | [WebKit report](../../../evidence/telescope-webkit-qdxGof/report.json) and [restored view](../../../evidence/telescope-webkit-qdxGof/08-context-restored.png) |
| Forced no WebGL | Both entries used the local still with alternative text. No canvas controls appeared. | [Fallback report](../../../evidence/telescope-chromium-still-wkQhaZ/report.json) |
| Android 16 emulator | Native taps and a swipe changed both axes. Zoom, reset, close and workshop reentry passed with eight stars and no additional history entries from the instrument. No console errors, simultaneous media or horizontal overflow. | [Android report](../../../android-check/evidence/statistics-xridwb40/summary.json), [opening](../../../android-check/evidence/statistics-xridwb40/07-opening.png) and [after drag](../../../android-check/evidence/statistics-xridwb40/09-dragged.png) |

The two browser runs each measured 60 draw calls, 33,664 triangles and six textures in the final rendered view. Neither rendered another frame in the 400 ms idle check. The harness recorded six renderer constructions and six disposals after enabling its counters. Sustained GPU load and battery use remain unmeasured.

The Android run used a separate instrumented test application on a muted, windowless API 36 emulator with SwiftShader and WebView 133.0.6943.137. Its 360 × 731 CSS pixel viewport displayed the scene in a 314 × 176.625 stage with a 785 × 442 drawing buffer and seven controls at least 44 CSS pixels across. All 3,284 game assets matched the private, uninstrumented QA APK for cache version `a9cca9ac35b2`. That APK retained the original activity bytecode and a separate test identity. It was verified offline and was never installed during these checks. Retail Safari and physical Android hardware remain untested.
