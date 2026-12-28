# Independent review of Statistics 01–04

The review covered the first 25 Statistics topic IDs in `Mira-STEM/curriculum.json`, expanded into 30 local cities and four capital assessments. I read the question scenarios and measurement prompts separately from the choice lists, derived expected outcomes from the premises, then compared each keyed claim and reason with the alternatives. The executable checks preserve the accepted scientific meanings with short text anchors. They do not assess open learner prose or establish that every possible wording is unique.

| Country | Units | Cases | Numeric answers | What the reviewer checked |
| --- | ---: | ---: | ---: | --- |
| Foundations | 8 | 24 | 0 | Observation unit, measurement scale, target population, sampling frame, bias, causal scope and data minimization |
| Descriptive Statistics | 11 | 33 | 10 | Duplicate records, frequencies, shares, category order, honest axes, histogram area, shape and centers |
| Variability | 7 | 21 | 18 | Range, Type 7 quartiles, whiskers, deviations, sample and population variance, SD and z-scores |
| Relationships | 8 | 24 | 10 | Row matching, scatterplots, covariance, Pearson and Spearman correlation, group composition and nonlinear patterns |
| Total | 34 | 102 | 38 | Every guided, transfer and challenge case in these countries |

## Issues found and checked again

No arithmetic key needed correction. The following issues affected whether a learner could justify the accepted answer or interpret the units.

- The Foundations observation question implied unique request IDs and the noon survey assumed night workers were absent. Both facts now appear in the scenes. The first capital option now calls for random sampling explicitly.
- The duplicated R3 record now describes one event appearing twice. The H/M evidence identifies the actual card positions. Checking a total of six alone would also accept an incorrect 3/3 split.
- A right-skew distractor said most observations were on the left, true in the given example. It was replaced. The mean experiment and first question now both use seconds.
- The first signed deviation now follows directly from the stated mean of 6 ms. The variance lesson distinguishes a sum of squared deviations from squaring an entire sum.
- The reversal example now identifies the share of experienced users in each interface group. Absolute participant counts alone do not determine that composition.

These corrections passed the regression checks. Signed entry on mobile remains an integration concern. Six answers in these countries are negative. A decimal keyboard may omit a minus key. The component test supplies strings directly and does not establish that a device keyboard exposes the required characters.

## Numerical checks

For the first frequency table, the independent counts are A 5, B 3 and C 2. R6 is an A and removing it gives a nine-record draft. The second tray has J 3, K 3, L 2. The third contains S 2, T 2, U 0 and one unknown label. In the final unequal-width histogram, eight exposures over eight seconds give a second height of one event per second. Both bars have area eight.

For the Type 7 example the quartiles are 3 and 7. The upper fence is 13 and the greatest observation within it is 8. The independent sample SDs for the two comparison tasks are 1 and 3 ms, then 6 and 2 ms. The second population check has SD 1 ms. The single valid value has no sample variance. Constant observations with positive degrees of freedom have zero SD and no defined z-score.

The pooled training data have a positive slope of about 0.988, even though both separate slopes equal −1. The interface example gives success rates per hundred of 57 vs 35 overall, 30 vs 32 among novices and 60 vs 62 among experienced users. The observed reversal cannot establish causality.

## Reproduction and sources

Run `node qa/stem/early-oracle.test.js` for the local checks. Add `STEM_ORACLE_R=1` to verify the historical scatter data and independent statistics with installed R. Both commands passed. The R checks compare the actual arrays for the first twelve [cars observations](https://stat.ethz.ch/R-manual/R-devel/RHOME/library/datasets/html/cars.html) and the first three Anscombe pairs. They also evaluate [Type 7 quantiles](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/quantile.html), [covariance and rank correlations](https://www.stat.ethz.ch/R-manual/R-patched/RHOME/library/stats/help/cor.html), tied ranks and sample SDs. The curriculum ID check runs when the adjacent reference kit exists.

The conceptual review followed the [ASA discussion of sampling and assignment](https://www.amstat.org/docs/default-source/amstat-documents/cupmguide_print.pdf#page=39) and [OpenStax on frequency and histograms](https://openstax.org/books/introductory-statistics/pages/2-2-histograms-frequency-polygons-and-time-series-graphs). The test checks incomplete answers, both boundaries of each numeric tolerance, values immediately beyond the tolerances and every alternate choice and reason. No live save, credential, deployment or network request is required.
