# Trigonometry · U01-P05

The Geometry and Algebra bridges introduce the coordinate planes, triangles and functions used in these 18 cities and six capitals. All instruments use generated measurements. The project for reconstructing a periodic signal is a separate integration task.

Country | What changes in the instrument | What the capital asks
---|---|---
Sight lines | Sweep a signed angle, move to the other acute corner, scale projections, change a shadow | Infer height on level ground and reuse the invariant height or a simultaneous calibration.
Circle | Wrap a radius around the rim, scale a wheel, reflect a direction | Recover coordinates after complete turns and a remainder, including a non-axis starting point.
Cycles | Drive a moving circle and a graph with the same angle, then change radius, rate, phase and offset independently | Fit a fictional daylight schedule from consecutive peaks or a peak and trough. Predict the next peak after a delay.
Surveying | Reflect the principal inverse, open a measured angle, vary reach relative to perpendicular height | Enumerate intersections with a measured bearing and reject positions that violate a travel restriction.
Identities | Mirror coordinates, compose turns, count crossings, compare one wheel to a faster one | Apply a double-angle identity while respecting endpoints and the domain.
Signal studio | Mix a harmonic, sample two curves, distinguish phase from accumulated drift | Choose an observation at which candidates have disjoint predictions, allowing for stated bounded errors.

## Model scope and references

[OpenStax on angles and radius measures](https://openstax.org/books/precalculus-2e/pages/5-1-angles) and [the unit circle](https://openstax.org/books/precalculus-2e/pages/5-key-concepts) support measuring direction counterclockwise from positive x and distinguishing distance along the rim from the endpoint chord. The shadow model assumes a vertical object, parallel rays and a level receiving surface. The roller requires contact without slip. Where a view rescales, labeled readings supply the true physical dimensions.

The [graph conventions for a sinusoid](https://openstax.org/books/precalculus-2e/pages/6-1-graphs-of-the-sine-and-cosine-functions) give peak spacing, amplitude and midline. Timing shifts in seconds are independent of vertical offsets. With positive amplitude, 2π(t − h)/T places a cosine peak at h and another at h + T. Equivalent delays can differ by a whole period. The moving point projects the cosine directly onto a synchronized trace. The dome is a synthetic light controller and makes no claim about natural daylight.

A [principal inverse sine](https://openstax.org/books/precalculus-2e/pages/6-3-inverse-trigonometric-functions) returns an angle between −90° and +90° inclusive. In the [ambiguous triangle case](https://openstax.org/books/precalculus-2e/pages/8-1-non-right-triangles-law-of-sines), the link length defines a circle. A point on the bearing is valid only if it lies strictly ahead and forms a nondegenerate triangle. At tangency the repeated root represents one point. The [angle addition formulas](https://openstax.org/books/precalculus-2e/pages/7-2-sum-and-difference-identities) give the double-angle rules without dividing by a possibly zero factor.

The [MIT discussion of uniform sampling](https://visionbook.mit.edu/sampling_and_aliasing.html) describes why a band limit matters for signal reconstruction. At integer n, cos(2πfn/F) and cos(2π(F − f)n/F) agree. A shifted grid can still fail, as the half-step schedule does for one and nine hertz at four samples per second. A single changed observation can distinguish two specified models if their predictions differ by more than twice the allowed absolute error. It does not reconstruct an arbitrary signal. The harmonic, drift and sampling activities assume ideal clocks unless a deviation is specified. Tables round displayed continuous values to three decimal places and questions are designed for exact, finite decimal input.

## Checks

Run `node --test qa/stem/world-trigonometry.test.js`. All 28 tests passed. The independent calculations read scenario inputs from the learner text. They include a quadratic intersection calculation, integer-angle root searches, a rotation checked with inverse tangent, individual cosine samples and alias comparisons. The 180 generated slots per phase cover 8,640 cases and 26,148 question keys including the fixed guides. The first 100 scenes per phase are distinct. Indices wrap after 180. The tests also check 225 unique experiment states, 768 introduction frames, 96 spoken lines, incorrect input, hint-assisted retries, unaided recall and replay through one synthetic in-memory journal.

A separate offline Chrome and WebKit layout pass measured SVG text bounds at 280 CSS pixels inside a 320-pixel viewport. All 753 samples in each engine stayed inside the frame with no two text rectangles overlapping by more than a pixel on both axes. This measures the isolated drawings. The shared UI, voice rendering, device tests and integration belong to the lead. The checks do not measure learner outcomes.
