# External gears and projected transits

`GenesisMechanics.mount(container,id)` draws into a positioned stage. Supply `set({time,mode,values,motion})` with intro seconds or experiment controls. Kept separate from the readings, narration, assessment and persistence. Disposal detaches the renderer, observers and context listeners. Both the local Three.js and Canvas versions use the same poses. Each update is on demand.

## External gears

M18 uses driver D = 18 and N = 36, 37, 39 or 35 teeth. A module of one gives pitch radii D/2 and N/2, with center spacing (D + N)/2. A complete driver turn moves the output by −D/N revolutions. At integer t the marked driver meets partner 1 + (Dt mod N). The first partner remains cyan. The current partner, when different, is marked amber. The intro stops after one revolution.

The involutes use a 25° pressure angle, one module of addendum and 1.25 of dedendum. The profile has a small running clearance. The relief below the base circle and the mounting hardware are illustrative. This is a kinematic display. It cannot rate tooth stresses or wear.

M10 uses D = 12 and N = 12, 24 or 36. A 40 rpm input at 1 N·m gives ideal speed 40D/N rpm and torque N/D N·m. If loaded, equal gears stall under the two-unit requirement. The other pairs raise the crate. A drum of radius 1.37 module units winds from its left tangent, taking up a length equal to radius times driven angular travel in radians. The same seven-module travel limit applies to both tests. The example ignores loss and acceleration.

## Photometry

M09 projects a single circular orbit with an orthographic camera. The introductory orbit changes inclination. The short workshop paths are straight chords at the three specified impacts. The untextured disk has uniform modeled brightness. The procedural corona, rulers and dashed overlays are visual guides, excluded from the model. A planet of radius 0.1 stellar radii at impact 1 covers about 0.48939% of the star. The silhouette alone appears before the prediction.

M01 changes the diameter ratio. For a fully interior circular disk the blocked fraction is its square. The original silhouette remains during the trial-outline preview. M06 uses radius ratio 0.2 with three dim snapshots per crossing in the intro. The shot clock emphasizes conjunction with nonuniform playback. It is separate from real orbital dynamics and from the fresh workshop record.

## Tests

`STEM_GEOMETRY_ONLY=1 node qa/stem/field-mechanics.cjs` runs offline. The test independently integrates overlapping strips, checks all 160 integer gear contacts, verifies ideal speed and winding distance, samples both tooth contours at 64 phases for all seven pairs, and checks both M06 records. The profile check samples vertices and poses, so it cannot certify continuous manufacturing clearance.

For isolated screenshots use the same command without the geometry flag, setting PLAYWRIGHT_PATH to a local installation. Repeat with STEM_ENGINE=webkit. Both Chrome and WebKit passed all 27 captures including context recovery, narrow-screen and reduced-motion states, plus forced 2D fallbacks for five IDs. Evidence is in `../evidence/field-mechanics-chromium-oB7wMY` and `../evidence/field-mechanics-webkit-RlQvgR`. No physical-device or voice QA is implied.

With `STEM_FIELD_INTEGRATION=1` the same command measures the rendered geometry in the actual player. The first pass exposed an immediate jump to the last M10 pose and a planet silhouette hidden behind the M09 width label. The player now starts a finite lift on each successful run and places the transit label below the high chord. The regression checks all nine sight and phase pairs for the expected projection and label clearance, plus five introductory poses. It checks that replay leaves the journal unchanged, stalling cancels motion, reduced motion selects a single settled pose and leaving the study stops updates.

The corrected integrated runs are in `../evidence/field-mechanics-chromium-tQuHRJ` and `../evidence/field-mechanics-webkit-Y1A8W8`. Under load both browsers left the 12-tooth output stationary. The 24-tooth output moved the crate seven module units in 2.45 seconds. The 36-tooth output moved the same distance in 3.67–3.68 seconds.
