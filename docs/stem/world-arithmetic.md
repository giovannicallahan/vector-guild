# Arithmetic · U01-P02

The 18 cities and six capitals follow the Arithmetic chapter of the Mathematics syllabus. The relief allocation project, world map, shared journal interface and voice production belong to the player integration. All counts, stocks, readings and places here are invented for the experiments.

## What the learner changes

Country | Three instruments | Capital investigation
---|---|---
Counting quay | Rearrange active receivers, divide pulses into equal rows and pair lamps | Rebuild a manifest from sealed packs and loose tags. Test whether lost whole packs explain a discrepancy.
Place value | Trade tens for singles, reverse gains and losses and move observations toward nearby tens | Repair a transposed digit and audit the final stock by reversing the dispatch.
Multiplicative thinking | Grow an array, pack samples and align repeating pulses | Apply a leftover rule before choosing a crate count or comparing two capacities.
Rational quantities | Repartition a coating, compare decimal marks on a line and shift relative to zero | Order signed fractional and decimal probe readings. Distinguish elevation from distance.
Rates | Normalize counts, change the percent base and add a fixed lead | Compare proposals on a common clock, including time lost to setup.
Numerical judgment | Compare repeated readings against a reference, vary rounding steps and change allocation weights | Check every local bound and the total before and after an inventory change.

The [mathematics standards](https://www.thecorestandards.org/wp-content/uploads/Math_Standards.pdf) give the progression from counting rearranged objects and zero (K.CC) through exchanges (2.NBT), equal groups, interpreting remainders and factors (3.OA, 4.OA), equivalent fractions and decimals (3.NF, 4.NF, 5.NBT), signed quantities and rates (6.NS, 6.RP, 7.RP). The [IES fraction guidance](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/wwc_fr_pg_rec02.pdf) informed our use of equal subdivisions, the common whole and positions on a number line. Tracks, ticks and strips show positions and discrete units. Each instrument also supplies a table of readings.

## Conventions and limits

- Counts are discrete. Records with the same identifier can refer to one signal. Disjoint regions in the opening exercise have no overlapping records. Packing rules specify whether a partial container is permitted. Rate forecasts assume constant output during the active interval unless the case explicitly provides two intervals.
- The reference and repeat trials illustrate [NIST's distinctions between accuracy and repeatability](https://www.nist.gov/pml/nist-technical-note-1297/nist-tn-1297-appendix-d1-terminology). A tight range can accompany a displaced mean. The range describes only the given readings. Establishing a scale-wide correction would need additional reference lengths.
- Nonnegative sensor readings round upward at an exact half step. A display of d with step h therefore admits d − h/2 and excludes d + h/2. The integer version admits the last integer strictly below the upper endpoint. See [Pearson’s rounding bounds examples](https://www.pearsonschoolsandfecolleges.co.uk/asset-library/pdf/Secondary/Revision/BBC-Bitesize/9781406686081-bitesize-aqa-gcse-9-1-mathematics-revision-guide-foundation.pdf#page=25). The allocation exercise explicitly allows errors of exactly half a unit in either direction, a different condition.
- Weighted allocations use whole lower quotas followed by the largest fractional remainders, as in the [Census Bureau history of the Hamilton/Vinton method](https://www.census.gov/about/history/historical-censuses-and-surveys/census-programs-surveys/decennial-census/methods.html). Ties go to A, then B, then C by the stated classroom policy. Other fairness goals can justify different rules. In the capital a nonempty integer interval for every station is necessary. It is sufficient when the stock lies between the sums of all lower and upper bounds because a unit can be added at a time until the upper bounds are reached.

## Verification

Run `node --test qa/stem/world-arithmetic.test.js` from the source root. All 27 tests passed. The oracle solves each displayed scene separately, including exhaustive checks for admissible integer readings, common times, whole-second comparisons and feasible allocations. The 1,200 index slots per phase per lesson cover 57,600 generated cases and 160,848 question checks including the fixed guide. Shorter cycles can repeat beyond the first 100 cases per phase. Tests check that the first 100 scenes differ, that incorrect responses fail and that a hinted solution requires another unassisted case. All 24 simulated learners share one in-memory journal that is exported, restored and compared without using player data.

The same run checked 270 distinct instrument states and corresponding tables, 768 sampled introduction frames and all 96 scripts. A separate disposable Chrome and WebKit check placed the illustrations at 280 CSS pixels wide in a 320 pixel viewport. Across 798 samples per engine it found no text outside the SVG and no text rectangles overlapping by more than one pixel on both axes. This check covers the isolated illustration and default fonts. It does not establish on-device performance, narration timing, integrated control accessibility or measured learning outcomes.
