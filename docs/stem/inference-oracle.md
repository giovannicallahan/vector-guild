# Independent review of Statistics countries 05–09

The review covers 35 cities and five capitals. Each has three case prompts. I worked from the scenes, questions and requested measurement labels first. I then compared the predicted conclusions, reasons and values with the choices, distractors and stored targets. The tests load the definitions directly, without the game scorer, laboratory or statistics engine. Each of the 240 claim and evidence checks must select a unique option using a reviewed phrase. Text checks guard against key substitutions. They cannot establish that a newly worded case is good pedagogy.

## Reproduction

From the repository root, run

```sh
node qa/stem/inference-oracle.test.js
STEM_ORACLE_R=1 node qa/stem/inference-oracle.test.js
node qa/stem/inference.test.js
```

The initial full review passed 120 cases. All 35 numeric keys had the independently derived value, appropriate units and bounded tolerance. Percentage answers requesting one decimal accept the correctly rounded result and reject adjacent tenths. The optional second run used local R 4.6.0 with standard packages to compute all 35 results from separately entered counts, probabilities, measurements, contingency tables and model fixtures. The integration suite also passed 363 lab settings and 955 accepted actions.

## Findings and corrections

| Location | Why the prompt needed clarification | Verified fix |
| --- | --- | --- |
| Alarm Observatory, third case | Nine events in 100 periods are fewer than ten in 1,000 but more common. Under fixed sensitivity and false-positive rate, alert credibility depends on prevalence. | The valley now has a lower event rate per period with both detector rates held constant. |
| Interval Institute, second case | Endpoints alone do not specify the nominal coverage level. | The standalone prompt names the 95% confidence procedure. |
| Trial Council, first case | A balanced experiment could have one observation per cell. That leaves no residual degrees of freedom for the full interaction model. | The prompt now specifies independent replication and one use per device. |

The regression tests require these assumptions to remain in the question scenes, including on direct revisit.

## Independent reasoning by country

- **Probability.** The two possible orders of one red flash give 2/4. The blue-or-red total is 42 + 35 − 17 = 60. Conditioning uses the restricted group. Five late flights among twenty fog flights gives 25%. Nine faults among 108 warnings gives 8.33%. The second alarm site yields 180 true and 80 false alarms, or 69.23% true. Equal blur contributions are 0.8 × 0.05 and 0.2 × 0.2. See [Penn State on conditional probability](https://online.stat.psu.edu/stat414/Lesson04) and [Bayes’ theorem](https://online.stat.psu.edu/stat414/Lesson06).
- **Distributions.** Four of sixteen binary paths contain one hit. Six arrivals per hour imply an expected two in twenty minutes. A threshold of 120 is two standard deviations above 100 for SD 10. For ten links, zero drops has probability 0.98 raised to ten and the expected count is 0.2. For 400 independent fair trials the normal approximation uses mean 200, SD 10 and lower edge 219.5 for the upper event. R also compares its tail to the exact binomial. At a rare failure rate of 0.001, thirty trials give more than 97% probability of no failures. See [Penn State on binomial counts](https://online.stat.psu.edu/stat414/Lesson10) and [Poisson counts](https://online.stat.psu.edu/stat414/Lesson12).
- **Estimation.** The archive mean is a fixed finite-population target. A statistic from its first twelve rows need not be representative. The bias is 52 − 50 = +2 g. The mean of 25 independent readings has SE 15/5 = 3 ms. Empirical coverage in 500 studies is 474/500, or 94.8%. More data do not remove an instrument offset. A zero defect count in twelve trials still gives a positive upper bound using an [exact binomial interval](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/binom.test.html). See also [confidence procedures](https://online.stat.psu.edu/stat415/Lesson06).
- **Tests.** Choose two of four cameras in six equally likely ways. Including ties, two extreme assignments give a two-sided p-value of 1/3. At 90% power, the missed share is 10% for the specified effect. The family cutoff 0.05/10 = 0.005 rejects no endpoint with minimum p of 0.012. The eight-endpoint adjustment gives 0.16, and a one-second saving also misses a four-second target. [R documentation](https://stat.ethz.ch/R-manual/R-devel/RHOME/library/stats/html/p.adjust.html) distinguishes the familywise and false-discovery criteria.
- **Experimental analysis.** Independent means 26 and 20 with SE 3 give t = 2. The paired follow-up minus baseline changes 2, 1, 6 average 3. The expected count is 60 × 30/100 = 18 requests. Four groups with 28 records leave 24 residual degrees of freedom. A cooling interaction compares 8 − 2, and the capital compares 7 − 1. Within-person designs preserve all four observations when forming a paired contrast. See [independence tests](https://online.stat.psu.edu/stat500/Lesson08) and [repeated designs](https://online.stat.psu.edu/stat502/Lesson12).
