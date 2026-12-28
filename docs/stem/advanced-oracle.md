# Independent review · Statistics 10–14

The review covers all 37 declarations and 111 cases in `advanced.js`. Run `node qa/stem/advanced-oracle.test.js` to replay the calculations and verify placement of the 111 conclusions and 111 supporting reasons. The test imports only authored questions and registration helpers. It never imports the grading code or numerical kernel. Semantic markers check that each manually reviewed answer remains in its intended slot and that distractors do not match the same marker. Wording changes may require renewed human review. These checks cannot measure classroom learning or establish that every possible future wording is unambiguous.

## Findings

All 28 numeric targets agree with independent derivations. The keyed conclusions and reasons fit the intended examples. Three scene clarifications were forwarded to the lead at review time.

1. The reversal in `adjustment` needs the sign of the warm-night effect. The lab says warmth adds four units. The fixed scene originally omitted that detail. A −1 within-group effect plus a +4 warmth effect and a 0.50 change in the warm share yields a +1 pooled difference. A −4 effect and a −0.50 share change do too. Stating the positive effect makes the keyed direction unambiguous.
2. The `manova` opening scene should specify replicated independent vectors within both stations. One vector per group would leave zero residual degrees of freedom. The lab itself uses five per group.
3. The second `capital12` scene should restate Beta(2,6) and Beta(6,2). The lab labels show those shapes. Repeating them supports independent transfer if a learner returns directly to the scene.

## Reproduction and conceptual checks

| Country | Derivations and design checks |
| --- | --- |
| 10 · Regression | Reference predictions are 9 units at time 4, a 3-unit conditional time slope, residual +4 mV, additional slope 2 units/min, odds ratio (3/1)/(1/3) = 9 and MAE 1 on the two future observations. A constant predictor ratio causes rank loss. Leakage includes fitting preprocessing before splitting, post-deadline features and overlapping observer records. A mediator can block part of a total effect. |
| 11 · Multivariate | The contrast is 4 − 2 = 2. The cross-product sum 4 divided by 3 gives covariance 4/3 V². Correlation 0.8 gives standardized eigenvalues 1.8 and 0.2, retaining 90% in the first axis. A 0.8 loading leaves uniqueness 1 − 0.64 = 0.36. Two of three axes retain 2.8/3 = 93.33%. Tied eigenvalues allow rotation, sign reversals preserve projections, three compatible nonzero pair correlations in the three-indicator single-factor example leave zero fit df. Duplicate outcomes make covariance singular. |
| 12 · Bayesian | Beta(2,8) has mean 0.2. Beta(2,2) with 3/4 successes becomes Beta(5,3) with mean 0.625. Central 80% intervals leave 10% in each tail. Integrating p² against 6p(1−p) gives 0.30. The lower of the two station means after 30/40 is 32/48 = ⅔. The same posterior mean can yield opposite decisions under a tail rule. At cutoff 0.80, Beta(84,16) gives 86.13% above the cutoff while Beta(840,160) gives 99.95%. Both means equal 0.84. |
| 13 · Computation | Enumeration gives two equally extreme assignments among 20 and p = 0.1. With zero exceedances in 999 random draws, the plus-one estimate is 1/1000. The Bernoulli Monte Carlo SEs are √(0.25/400) = 0.025 and √(0.16/100) = 0.04. The symmetric proposal at ratio 1.6 accepts with probability 1. Whole-cluster resampling preserves dependence, rejected proposals repeat the old state, and chain diagnostics require inspection beyond a single R-hat. |
| 14 · Models | Equal site weights give 6. Variance components 3 and 1 give ICC 0.75. Independent precisions 1 and ¼ pool 10 and 15 to 11. One extra parameter with log-likelihood gain 0.4 raises AIC by 1.2. The missing-data scenario gives 50/6 seconds. Replacing 38 with 8 keeps the median at 5. The balanced four-observer SE is √(40/3)/2 ≈ 1.82574 s. Outcome-dependent dropout still needs sensitivity analysis after modeling correlation. |

I cross-checked fixed examples in R 4.6.0 using `lm`, binomial `glm`, `cov`, standardized `prcomp`, `manova`, `integrate`, `pbeta` and `sd`. For the shifted two-group MANOVA lab fixture, independent R output gives Pillai = 0.76, F(2,7) = 11.0833 and p = 0.0067723.

## Reference scope

- [R linear models](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/lm.html), [generalized linear models](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/glm.html) and [scikit-learn guidance on leakage](https://scikit-learn.org/stable/common_pitfalls.html) support conditional interpretation and holdout checks.
- [R PCA](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/prcomp.html), [factor analysis](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/factanal.html) and [MANOVA](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/summary.manova.html) support the decomposition and joint-test checks.
- [Bayes Rules! on beta-binomial updating](https://www.bayesrulesbook.com/chapter-3), [posterior prediction](https://www.bayesrulesbook.com/chapter-8) and [R beta functions](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/Beta.html) support the prior, prediction and cutoff comparisons.
- [SciPy permutation design](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.permutation_test.html), [Bayes Rules! on MCMC](https://www.bayesrulesbook.com/chapter-7) and [Stan R-hat documentation](https://mc-stan.org/posterior/reference/rhat.html) support the computational checks.
- [Bayes Rules! on partial pooling](https://www.bayesrulesbook.com/chapter-15), [R AIC](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/AIC.html), [LSHTM on missing data](https://www.lshtm.ac.uk/research/centres-projects-groups/missing-data) and [Stan predictive checks](https://mc-stan.org/docs/stan-users-guide/posterior-predictive-checks.html) inform model interpretation.

After the author revised all three scenes I re-read them and reran the oracle. Each premise now appears in the relevant scene. The 222 semantic markers and 28 numeric derivations still pass.
