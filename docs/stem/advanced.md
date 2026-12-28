# Statistics 10–14

`advanced.js` registers 32 cities and five capital assessments. Every lesson has a prediction prompt, worked example, limitation, distinct guided case, transfer and additional challenge. Every case requires both a conclusion and supporting evidence. The 28 numeric fields include specific units and absolute tolerances. Answers are fixed to the question's scenario. The player may inspect alternative settings before answering.

`advanced-labs.js` registers 37 experiments after the shared lab helpers and local numerical kernels have loaded. No remote calls or save writes occur inside either module. Inputs are finite named presets. A pin stores the selected options, including seed where applicable. Reading the same configuration regenerates its plot and table together. These are synthetic teaching datasets. No observation is a player record.

## Scope and references

The individual lesson records include their own `refs`, assumptions, worked guidance and skill-specific units. URL metadata is indexed by `StatLessonSources`. The exact numerical conventions and underlying library fixtures are in [methods.md](methods.md).

- **10** models signal against time in minutes, holds a binary setting fixed, inspects residuals, compares allocation and adjustment, changes a group slope with a product, and estimates odds ratios for overlapping binary outcomes. The forecast audit compares training, chronological holdout and intentionally leaked receipts. See Penn State on [regression assumptions](https://online.stat.psu.edu/stat501/Lesson04), [multiple predictors](https://online.stat.psu.edu/stat501/Lesson05), [interactions](https://online.stat.psu.edu/stat501/Lesson08), [logistic regression](https://online.stat.psu.edu/stat501/Lesson13) and scikit-learn on [data leakage](https://scikit-learn.org/stable/common_pitfalls).
- **11** transforms paired channels, builds sample covariance matrices in V², changes units, and separates PCA from an exactly identified standardized one-factor model. MANOVA uses independent groups and Pillai's trace. The sensor capital retains 2.8 of 3 standardized variance units with two axes. See [Penn State PCA](https://online.stat.psu.edu/stat505/Lesson11), [R factor analysis](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/factanal.html) and [Penn State MANOVA](https://online.stat.psu.edu/stat505/Lesson08).
- **12** treats the rate as shared across conditionally independent binary trials. Prior shapes, likelihood, posterior, equal-tailed intervals, predictive counts and sensitivity use the same beta-binomial assumptions. The capital compares both posterior means against an explicit decision threshold. See [Bayes Rules, chapter 3](https://www.bayesrulesbook.com/chapter-3.html) and [chapter 8](https://www.bayesrulesbook.com/chapter-8.html).
- **13** contrasts whole units and duplicated rows, percentile bootstraps and label randomization. Seeded Bernoulli simulations have a known theoretical Monte Carlo standard error. The Metropolis demonstration targets a standard normal with a symmetric proposal. Four chains reveal disagreement through rank and folded diagnostics. See [SciPy bootstrap](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html), [permutation tests](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.permutation_test.html), [Bayes Rules on MCMC](https://www.bayesrulesbook.com/chapter-7) and [Stan diagnostics](https://mc-stan.org/misc/warnings).
- **14** changes weighting targets, fits balanced random intercepts, compares known-variance partial pooling, contrasts information criteria on identical rows, and audits explicit missing and influential observations. Replicated ranges come from a fixed Gaussian distribution. This is a simplified predictive check. The capital compares repeated timing data with independent-subject means. See [Penn State repeated measures](https://online.stat.psu.edu/stat502/Lesson11), [UCLA mixed models](https://stats.oarc.ucla.edu/other/mult-pkg/introduction-to-generalized-linear-mixed-models/), [R AIC](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/AIC.html), [LSHTM missing data](https://www.lshtm.ac.uk/research/centres-projects-groups/missing-data) and [Stan predictive checks](https://mc-stan.org/docs/stan-users-guide/ppcs.html).

## Acceptance evidence

`node qa/stem/advanced.test.js` checks 168 control states, 111 cases and 28 numeric answers. It tests display dimensions, input bounds, partial and incorrect answers, hint use, pin/reset and new-case credit. The progression tests use in-memory synthetic prerequisites. The fixed numeric answers come from algebra and independent R calculations. R 4.6.0 reference calls included the following.

```r
x <- 1:8
y <- 2*x + c(.4,-.2,.3,-.6,.7,-.3,.4,-.7)
AIC(lm(y~x))
BIC(lm(y~x))
prcomp(cbind(1:4,c(1,3,2,4)),scale.=TRUE)$sdev^2
g <- gl(2,5)
a <- 1:5
b <- c(2,4,1,3,5)
xy <- cbind(c(a,a+3), c(b,b-2))
summary(manova(xy~g),test="Pillai")
qbeta(c(.025,.975),61,41)
sd(c(2,4,8,10))/sqrt(4)
```

These yield AIC 16.40165, BIC 16.63997, principal variances 1.8 and 0.2, Pillai 0.76 with F(2,7) 11.08333, beta limits 0.50174 and 0.69069, and standard error 1.82574 seconds. The automated checks evaluate the four-decimal display and the grading thresholds separately. Rendered lessons, media production, independent subject review and device acceptance remain separate from these module tests.
