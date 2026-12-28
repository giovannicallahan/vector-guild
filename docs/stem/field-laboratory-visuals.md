# Six field instruments

Mount `GenesisLaboratory.mount(container,id)` in a positioned 16∶9 stage. The returned object exposes `set({time,mode,values,motion})` and `dispose()`. The caller drives the clock. Each study reads its workshop model from `FieldLessons[id].experiment(values).model`. The player owns sound, captions, decisions, the accessible evidence tables and progress. The artwork is procedural. The cells and sky images are illustrations.

| Study | Visible evidence | Constraint |
| --- | --- | --- |
| M02 | A 3D optical bench, rotating mirror, dashed normal, source and receiver | Rays share one plane and a fixed incident direction. The beam rotates through twice the mirror angle. |
| M03 | Two calibrated 3D tanks and ten equal dissolved-amount markers | A half transfer moves five markers with half the solution. A pure-water refill restores the initial volume. No refill occurs before prediction. |
| M04 | Two cells, membranes and internal structures under separate calibrated scales | Width and scale bar receive the same zoom. Physical widths remain absent from the film. |
| M05 | Guard cells and separate inward carbon and outward vapor arrows | The three records refer to the same interval. At closure, residual water loss appears away from the shut pore. The partly open record stays in the workshop. |
| M07 | A fixed 100-image mosaic with one marked comet | The countable display uses Canvas throughout. Ticks, crossed frames and boxed alerts distinguish states independently of color. Only the initial policy appears in the film. |
| M08 | A branching 3D neuron beside the response trace | The stylized trace connects the supplied rise and residual. The film pauses before adding the short-delay second input. The experiment stops at the threshold decision. |

In M03 the transfer between measured states is an illustrative transition. M04 depicts example cells. M05 depicts gas movement schematically and the gauges use separate units. M07 is a fixed validation set. M08 shows sums in model units without a fitted biological decay law.

The 3D views use the local Three.js loader with a matching Canvas drawing if WebGL is unavailable. The foreground uses a 1200 × 675 logical plate for crisp markers and text. The drawing buffer caps at approximately 1.39 million pixels and drops to 740,000 for widths under 600 CSS pixels. Repeated poses are cached. Reduced motion selects a still for each cue. Disposal removes listeners, observers and GPU resources.

## Local checks

Run `STEM_GEOMETRY_ONLY=1 node qa/stem/field-laboratory-visuals.cjs` from source. The checks compare mirror angles with a vector reflection, account for both tank volumes and all markers, test zoom pairs and classifier results, verify the pore records and threshold boundaries, and inspect 385 pre-prediction instants.

Without STEM_GEOMETRY_ONLY, the script uses a local Playwright installation selected by PLAYWRIGHT_PATH. Repeat with STEM_ENGINE=webkit. Chrome and WebKit passed 48 captures each including 320 × 180 reduced-motion stages, simulated context loss, recovery at the same cue and forced fallbacks. The fresh evidence directories are `../evidence/field-laboratory-chromium-xzrl7p` and `../evidence/field-laboratory-webkit-6DRphF`. Browser engines were tested locally. These checks do not substitute for integrated narration or physical-device acceptance.
