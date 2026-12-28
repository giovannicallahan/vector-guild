# Before sunrise and Same average, different dawn

The two scenes share one fixed in-water probe. Call `GenesisPond.mount(container)` on a positioned, sized element. Call `set({time, night, mode, motion})` for each desired shot and `dispose()` before removing the host. The renderer supplies no readings, answer hints, narration, charts, controls or progress state.

The head sits at 72% across and about 32% down. The waterline sits at 48%, the optical tip at 65%. The visual cutaway opens over 2.25–3.5 seconds. The fish and plant are already visible at 4 seconds as the last direct sunlight starts to disappear. The sun is behind the ridge at 7.4 seconds. Respiration continues through this change. Gill and fin movement is illustrative, independent of the oxygen series. The fish is a stylized freshwater model. The apparatus, landscape, light, particles and projected reflections illustrate the story and cannot measure dissolved oxygen.

In intro mode, time advances the shot, never a sensor observation. In experiment and compare modes night goes from 0 at sunset to 1 just before sunrise. Pass the completed interval index divided by four. The first workshop observation shows the final direct sunlight at 18:00. By 21:00 the ridge blocks it. Reduced motion removes the camera truck, vegetation movement, fish motion and water animation. The intentional section reveal and light cues remain available.

## Implementation

- The local Three.js renderer uses a tracked perspective camera, physical near meshes, a procedural distant ridge, a separate projection of the logger into the wave field and a clipped underwater scene. Everything uses a fixed seed. No background animation loop, downloads, worker or audio.
- The renderer caps the drawing buffer near 1.36 million pixels, dropping to 690,000 on short sides of 420 CSS pixels or less. Rigid pieces batch by material. A repeated still skips GPU work. The static ridge canvas requests software rasterization for its dense contour clips. See [Android field checks](field-android.md) for measured costs and the matched image comparison.
- Canvas 2D uses the same mountain profile, framing and cue logic during initialization, GPU loss and unavailable WebGL. Recovered rendering runs after Three.js has restored state. Disposal removes listeners, observer, scene resources and the context.

## Local verification

Run `node qa/stem/pond-scene.cjs` from source with PLAYWRIGHT_PATH pointing at an existing Playwright installation. Repeat under STEM_ENGINE=webkit. The loopback harness uses an isolated profile. The 20 shots cover reversal, matched sunset light, 320-pixel portrait, 568-pixel landscape, reduced motion, forced fallback, context loss and restoration at an unchanged cue. The test checks both render mode and recovered image content. An earlier recovery test exposed a black frame despite a correct mode flag. Registration order corrected this.

The harness also intercepts the static canvas context request and requires the software rasterization hint. The Chrome run in `../evidence/pond-scene-chromium-J0ntMy` passed with identical replay and restored pixels. WebKit in `../evidence/pond-scene-webkit-bNI1WB` passed with differences of at most 3 levels out of 255 in 15 channels on reverse seek and 21 after recovery. These are isolated renderer checks. The Android report covers the integrated player. Physical Safari and phone performance remain unverified.
