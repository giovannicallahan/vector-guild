# Aerospace Engineering · U10-P04

Twenty-four fictional studies use controlled comparisons, signed readings and evidence-based decisions. Each has an animated sixteen-second introduction, a reduced-motion rendering, a table and reproducible conditions. The player handles narration, trials and journals. These classroom examples omit operational flight or hardware instructions. They cannot determine how a real aircraft or spacecraft performs.

## Scientific and instructional scope

- **Flight Basics** separates body attitude from velocity direction, combines relative velocities along a single axis and checks the rotational state separately. A constant downward velocity is compatible with zero net force. See NASA Glenn on [balanced flight](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/airplane-cruise-balanced-forces/), [reference frames](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/relative-velocity/) and [rotations](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/aircraft-rotations/).
- **Airflow** starts with opposing uniform pressures on a flat panel. A separate fictional wing uses the structure of the [lift equation](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/lift-equation/) and [drag equation](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/). The common multiplier absorbs area, density and normalization. The flow illustration is qualitative. The curves and angles are invented. See [NASA on lift and inclination](https://www.nasa.gov/aeronautics/aeronautics-stem/bga/effects-of-inclination-on-lift-interactive/).
- **Performance** compares stored energy with draw, and [ideal still-air glide ratio](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/lift-to-drag-l-d-ratio/) with travel over the ground. An independent three-mode map gives the slow mode the greatest duration and cruise the greatest distance. Its power demands are prescribed.
- **Stability** separates the signed moment, [trim](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/trimmed-aircraft/) and response after release. The alternating signed samples have a geometric envelope for comparing [damped oscillations](https://openstax.org/books/university-physics-volume-1/pages/15-5-damped-oscillations). Smooth half-cosine segments join the prescribed extrema. Only the last two magnitudes determine the specified recovery test. This finite record does not prove general stability.
- **Space Science Missions** uses a meridian sketch and synthetic windows. It separates [orbit family and viewing geometry](https://science.nasa.gov/earth/earth-observatory/catalog-of-earth-satellite-orbits/), availability and thermal energy. The [thermal ledger](https://www.nasa.gov/smallsat-institute/sst-soa/thermal-control/) distinguishes sunlight from internal heating, with constant prescribed losses. The camera looks for the cloud feature itself, so it must be visible throughout the exposure.
- **Mission Assurance** checks semantic compatibility, throughput, resource margins and explicit evidence independently. Missing measurements remain incomplete unless an observed failure already decides the test. See [NASA systems engineering fundamentals](https://www.nasa.gov/reference/2-0-fundamentals-of-systems-engineering/). The fictional mapper and camera together use the full mass allocation. Separate observation slots reduce peak demand only when simultaneity is unnecessary.

## Wind-tunnel investigation

At speed one the scale factor is forty. Twice the speed multiplies both forces by four under the fixed-coefficient assumption. At the five available angles the base readings are as follows.

| Angle | Lift | Drag | Lift per drag |
| --- | ---: | ---: | ---: |
| 0° | 0 | 2.4 | 0 |
| 4° | 16 | 3.2 | 5 |
| 8° | 32 | 4 | 8 |
| 12° | 40 | 8 | 5 |
| 16° | 26 | 13 | 2 |

Moving past the peak reduces lift by fourteen units at the first speed. The best ratio occurs earlier. The investigation deliberately distinguishes a sampled maximum from an efficiency objective. No physical stall angle is implied.

## Independent checks

Run `node --test qa/stem/world-aerospace-engineering.test.js`. All 33 checks passed. Expectations use only the published prompts and independent tables. They cover 26,508 answers, 180 transfer and 180 advanced variants per study, incorrect responses, assisted retry, replay of all 24 journals, 156 experiment settings and 768 sampled introduction frames. Regression checks verify actual arrow lengths for every panel pressure, each plotted response extremum, all ten tunnel combinations, each observation window by counting unit slots, and separate design constraints.

After a contact-sheet review the opposing pressure arrows were put on the same scale, the satellite cleared the heading, and the moment indicator matched the declared sign. Chromium and WebKit each checked 684 isolated SVG samples at 280 CSS pixels with zero clipped or overlapping text. These checks do not certify a full player, device or soundtrack.
