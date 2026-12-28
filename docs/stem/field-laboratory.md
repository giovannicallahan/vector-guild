# Laboratory investigations

The six models in `game/stem/field/laboratory.js` share the field journal’s prediction, control visits, guided application, independent transfer and later practice. All measurements describe classroom examples. The same control settings produce the same results offline.

## M02 · The beam overshoots

The incident ray stays fixed in the plane of a flat mirror. The reflected direction is symmetric about the normal under the [law of reflection](https://openstax.org/books/college-physics/pages/25-2-the-law-of-reflection). Turning the normal by one degree turns the reflected direction by two in the same sense. The receiver is 12° clockwise from the original beam. A 12° mirror turn sends the beam 24° and a 6° turn reaches the receiver. The first transfer asks for both magnitude and direction when the target is 8° counterclockwise. Later trials require correcting an existing turn.

## M03 · The missing blue

In this virtual display, each marker represents an equal amount of dissolved dye and the solution is uniform. Ten markers in 100 mL and five markers in 50 mL produce the same concentration. Refilling with pure water gives five markers in 100 mL. Returning the removed solution restores the full amount. The relation between concentration, volume and dissolved amount follows [OpenStax Chemistry 2e](https://openstax.org/books/chemistry-2e/pages/3-3-molarity). The first transfer distinguishes dissolved dye from visible flecks caught by a simulated sieve. Later practice tests two successive partial replacements with complete mixing between steps.

## M04 · The giant in the archive

An image and its 10 µm bar share the same zoom transformation. Comparing each cell with its own bar gives 20 and 40 µm, even when the display widths match. The [Open University’s microscopy introduction](https://www.open.edu/openlearn/science-maths-technology/exploring-cells-digital-fluorescence-microscopy/content-section-4) explains how a bar preserves scale across display sizes. The third image lacks calibration in the first independent task. A ratio of displayed lengths alone cannot establish its physical size. Advanced tasks ask for the largest compatible physical width under independent pixel measurement bounds.

## M05 · The thirsty greenhouse

[Washington State University’s botany reference](https://extension.wsu.edu/pnw-gardeners-handbook/basic-botany/) describes exchange through stomata. The paired measurements here are invented for one interval. They use separate water and carbon scales. A partly open leaf meets the initial joint constraints with water loss 3 and carbon uptake 4. Under the first drier scenario, no setting meets both limits. The model permits residual water loss with closed pores. It makes no species-specific recommendations. Later tasks sum separate resource accounts over several intervals.

## M07 · The near-perfect sky scanner

The same 100 labeled images contain one comet. A policy with zero alerts has 99% accuracy and misses the comet. Its precision is undefined because it predicts no positives. With four alerts, one hit and three false alarms, accuracy is 97%. The four alerts fit the five-review limit. The ten-alert policy catches the comet but exceeds capacity. An independent survey changes the budget and requires the learner to report genuine catches and false alarms separately. Later practice distinguishes recall from precision and addresses reuse of a validation set. See [Google’s classification metrics](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall).

## M08 · The second signal

The [McGovern Medical School neuroscience introduction](https://med.uth.edu/neuroscience/introduction-to-neurons-and-neuronal-networks/) describes summation in time, inhibition and threshold. The lesson’s additive model has a threshold of 7 and two excitatory inputs of 4. A remaining rise of 1, 3 or 4 gives a peak of 5, 7 or 8. Equality counts as reaching threshold. No choice of delay can reach 9 using those two inputs alone. Later examples also include an inhibitory contribution at the decision instant. The values are abstract model units. This single comparison does not simulate membrane kinetics or subsequent firing.

## Verification

Run `node --test qa/stem/field-laboratory.test.js`. Seven checks passed, including all 37 control configurations, each city binding, a failed transfer followed by an independent correction on fresh evidence, and advanced practice. The suite independently derives numerical results from 1,200 displayed applications. Checks include vector reflection, bookkeeping for dissolved amounts, all nine pixel-error combinations, joint constraint tests, confusion counts and threshold equality. Each lesson has 100 distinct scenes per stage with no adjacent repeated answer vector. Index zero is the introductory task. Retries cycle through 1–99 after that bank is exhausted. Device rendering and audio are verified separately.
