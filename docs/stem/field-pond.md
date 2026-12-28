# Two questions at the pond

The same simulated probe record serves two different purposes. In Biology, the learner changes the starting concentration separately from the oxygen loss and explains what happens after sunset. In Statistics, the learner compares two complete records and checks what can be recovered from summary values. Each lesson has a separate city and its own evidence. Neither of these field studies changes the player’s original course results.

| Lesson | Existing city | Evidence of learning |
| --- | --- | --- |
| M19 · Before sunrise | U04-P01-C04-T03 | Count elapsed intervals, infer a missing concentration or loss and explain a biological mechanism. |
| M21 · Same average, different dawn | U01-P01-C03-T01 | Identify observed extremes, compute two ranges and establish whether the order is recoverable. |

## What the learner sees

The 16-second introduction and the twelve hours represented by the pond clock have independent timelines. In M19 the initial view, stills, narration, transcript, accessibility text and saved pre-prediction view should expose just the 18:00 reading of 8 mg/L. Daytime respiration continues as the light fades. The player records two unscored hypotheses about direction and mechanism. The host must withhold the experiment controls, explanations, assessment keys and later observations until this step is complete. M21 can show the two input traces and the shared mean before prediction. Its bracket widths are withheld until the player places the markers.

The decision to pause for a prediction draws on [Crouch, Fagen, Callan and Mazur’s classroom study](https://mazur.harvard.edu/publications/classroom-demonstrations-learning-tools-or-entertainment). Whether this game improves retention needs learner evidence. Playback, predictions and guided retries do not establish independent application. The host tracks support and requires a fresh transfer after assistance. Input modality is separate from assistance.

## M19 · Before sunrise

The model keeps one observation site, a fixed volume and constant net loss per interval. It omits water movement and gas exchange with the atmosphere. For sample index k from 0 through 4, concentration equals the sunset concentration minus k times the specified three-hour loss. The two quantities have compatible units because the rate is expressed per interval. Five readings span four intervals. All selectable combinations stay positive.

| Trial | start index | loss index | Readings at 18:00, 21:00, 00:00, 03:00 and 06:00 in mg/L |
| --- | ---: | ---: | --- |
| Original | 0 | 0 | 8, 7, 6, 5, 4 |
| Lower starting concentration | 1 | 0 | 6, 5, 4, 3, 2 |
| Smaller loss | 0 | 1 | 8, 7.5, 7, 6.5, 6 |

`experiment({time,start,loss})` accepts indices. Start values are 8, 6, 9 and 10 mg/L. Losses are 1, 0.5, 0.75 and 1.25 mg/L per three hours. The returned `labels` retain the full clock while `series[0].data` and numerical rows end at the chosen time. Scrubbing backward shortens both. The `night` value affects appearance only. The experiment’s `ready` flag marks a completed run at time index 4. The host retains the three trial visits across navigation and checks completion separately.

In the first transfer the second pond starts at 7 mg/L and loses 0.5 mg/L per three hours. Four intervals account for a drop of 2 mg/L, leaving 5 mg/L. The biological question distinguishes a change in oxygen use from a display change. Later applications vary duration and interval spacing, change the unknown and ask how light, aerobic respiration and the starting level interact. The advanced record separates a fixed calibration bias from a missing dawn sample. Correcting a sensor cannot create an unobserved measurement.

The oxygen balance follows [Texas A&M AgriLife’s pond explanation](https://aquaplant.tamu.edu/faq/dissolved-oxygen/) and the [USGS overview of dissolved oxygen](https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water). Oxygen-producing photosynthesis depends on light. Aerobic respiration by organisms including plants continues in darkness. Cloud cover can affect daytime production, but it does not specify one dusk concentration. Real exchange with air, mixing, varying respiration and local conditions can change a probe’s reading. The simulated values support no ecosystem diagnosis.

## M21 · Same average, different dawn

Pond A uses the original M19 trace. Pond B records 7, 6.5, 6, 5.5 and 5 mg/L. Each five-reading mean is 30 ÷ 5 = 6 mg/L. The observed spans are 4 and 2 mg/L respectively. These are equally weighted sample means. They need not equal continuous time averages. The [NIST measures of location](https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm) and [measures of scale](https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm) give the definitions used here.

Use one vertical scale, distinct marker shapes and the numeric table. All four controls use indices 0 through 7 for an empty choice followed by 4, 5, 5.5, 6, 6.5, 7 and 8 mg/L. The only complete solution is `{minA:1,maxA:7,minB:2,maxB:6}`. The `marks` object carries selected concentrations or null. Each row labeled “Your span” reflects the bracket the learner placed. Guidance distinguishes a reversed bracket, a value absent from that pond, an overlooked low reading and an overlooked high reading. A tied prediction calls for attention to the two ends of each trace.

The shuffled pond record is a guided exercise. The independent transfer moves to two rover temperature logs with five-reading means of 3 °C. Their ranges are 4 °C and 2 °C. Permutation preserves sum, count and extremes while changing time order. [NIST’s run-sequence plot](https://www.itl.nist.gov/div898/handbook/eda/section3/runseqpl.htm) explains why acquisition order matters. Later tasks use other sensors, equal or unequal ranges and explicit reordered counterexamples. In advanced tasks a common additive offset cancels in the range. An additional observation widens it only if it lies outside the previous limits. Comparing repeated nights requires adequate coverage at comparable times and locations.

## Verification

Run `node --test qa/stem/field-pond.test.js`. All seven checks passed locally. The tests enumerate all 80 clock configurations and 4,096 bracket settings. They derive numerical answers from the displayed observations, check conceptual keys and units, and verify deterministic replay for 100 transfer and 100 advanced records per lesson. Each of the four sets has 100 distinct scenes and no adjacent repeated answer vector. Index zero is the introductory application. After index 99, retries cycle through 1–99. The model has no network, storage, renderer or audio dependency. Integrated rendering, narration, progression and device behavior require separate host checks.
