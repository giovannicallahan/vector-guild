# The lift, the storm reports and the forecast

These cases introduce different ways to use evidence. Their first predictions are unscored. The learner can inspect, revisit and pin measurements. In the field office a new case must be completed without clues or corrections before credit is awarded.

## M10 · The lift that stalled

The 12-tooth driver supplies a rated 1 N·m at 40 rpm. For a driven gear with N teeth, use r = N/12. The rated torque capacity is r times the efficiency in N·m. The angular speed magnitude available under the load limit is 40/r rpm. Opposite shaft directions are visible. These steady-state gear relations follow [UMass Amherst’s gear guide](https://make.cs.umass.edu/uc/gears.html) and [UC San Diego’s gear-ratio notes](https://mae3.eng.ucsd.edu/machine-design/gear-ratios). The binary overload stop, fixed motor setting and equal travel limit are deliberate simplifications. No motor heating, acceleration, breakaway friction, elasticity or lift safety margin is simulated.

The acceptance thresholds are inclusive. The model with 12 teeth cannot move the crate. With 24 teeth the ideal rating is 2 N·m and 20 rpm. With 36 it is 3 N·m and 13⅓ rpm. At 90% the 24-tooth option falls to 1.8 N·m. None of these three options then meets both limits. Advanced cases require intersecting whole-tooth speed and torque bounds. This mission and M18 share a city. Their evidence streams stay separate.

## M12 · The disappearing storms

Every fictional hourly report has a distinct record ID. The axes show rounded temperature and rainfall. Four coincident groups hold 1, 2, 3 and 6 reports. Magnification retains the exact rounded pairs. The rotated view temporarily displaces additional marks along a labeled depth direction to expose report numbers. Its displaced positions are never used in a calculation. The count layer labels frequencies at the original coordinates. This aggregation follows the principle in the [ggplot2 count geometry](https://ggplot2.tidyverse.org/reference/geom_count.html). Identical rounded values alone are insufficient evidence of duplication. The later task explicitly supplies verified duplicate event IDs. The advanced task distinguishes weighting each report from weighting each displayed position.

## M15 · The scrambled forecast

The fictional application receives numbered words 1, 3, 2. Immediate display shows a scrambled message. The ordered policy retains word 3 until the receiver can deliver 2 and then 3. The missing-word timer in the transfer is specified by the exercise. A replacement request leaves a gap until the missing information actually arrives. Later tasks test exact duplicates and consecutive delivery. No network is used.

This is an application-level analogy. Real TCP labels bytes and has protocol-defined retransmission behavior. See [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html), especially sections 3.4, 3.8 and 3.10.8. The exercise's fixed request interval and one number per word are local rules.

## Verification

Run `node qa/stem/field-systems.test.js`. Its independent enumeration checks gear bounds, group membership, verified duplicates, weighted means, arrival order, delivery and timer examples. It also checks assisted retries, the discovery gate and 770 deterministic animation frames. The separate [field review](field-review.md) describes the additional scenario and accuracy checks.
