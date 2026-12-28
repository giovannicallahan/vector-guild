# Statistics film production

**Audio update.** The 48 kHz Samantha notes and file sizes describe the original renders. See [Mira’s narration restoration](narration-production.md) for the new recordings and their verification.

Each permanent city slug maps to a film object in `game/films/statistics/reels.js` and to the concept ID `math.statistics.<slug>`. Four English cues start at zero, four, eight and twelve seconds. The MP4, poster and four illustrated frames are local. The matching visual descriptions and cue text enable a readable alternative. Viewing a film carries no score. Travel is unnecessary.

## Foundations and the first investigation

| Film | What the animation demonstrates | Scope or caution |
| --- | --- | --- |
| Cases | Each request occupies one row. The wait column compares 5, 8 and 3 minutes. | Request IDs identify observations. They have no quantitative scale here. |
| Variables | Dome numbers identify stations. Waiting durations can be added. | The two waits are consecutive parts of one visit. |
| Scales | Station names, ordered cloud ratings, equal Celsius increments and elapsed-time ratios. | Ordinal gaps need no numerical interpretation. A Celsius reference zero differs from the absence of a duration. |
| Population | Two simple random draws from twenty stations give three and two alerts among six. | Fixed seeds 3 and 12 illustrate sampling variation. Neither sample necessarily reproduces the exact population fraction. |
| Bias | A day-only recruitment plan fails to cover the night shift. | Recruiting from both shifts addresses coverage. Nonresponse can remain. |
| Design | Crews choose a filter, then receive assigned filters in a separate experiment. | Experience is a plausible confounder. Randomization does not guarantee exact balance. |
| Ethics | Voluntary participation, continued access, removing names and withholding a sparse breakdown. | A small cell can still expose a respondent. This example is not a universal suppression policy. |
| Frequency | Ten requests appear in order A, B, A, C, B, A, B, A, C, A. Those same cards move into groups and then table rows. Bar heights remain unknown for prediction. | No early total, percentage or winner is displayed or announced. A, B and C identify unordered categories. |

The classification, sampling and design examples follow [Penn State STAT 200, Collecting Data](https://online.stat.psu.edu/stat200/Lesson01). The scale examples and category counts use [OpenStax, Frequency, Frequency Tables, and Levels of Measurement](https://openstax.org/books/introductory-statistics-2e/pages/1-3-frequency-frequency-tables-and-levels-of-measurement). The privacy vignette is informed by [ASA Ethical Guidelines for Statistical Practice](https://www.amstat.org/docs/default-source/amstat-documents/EthicalGuidelines.pdf). All records and crews shown here are fictitious.

## Media checks and reproducibility

- The first eight clips have 3,072 frames and 128 seconds of narration with visual demonstrations. Their six media assets per concept plus the manifest occupied 8,149,130 bytes at this checkpoint.
- The original repository film decoder was run with nested asset IDs and the poster time provided in memory. A separate pass decoded every frame and checked the actual stills against the film, narration activity and silence at cue boundaries, audio peaks, distinct MP4 digests, frame dimensions and timing. The later run passed every cut after a transient decoder failure on the first run.
- Each clip uses H.264 at 1280 × 720 and 24 frames per second, one 48 kHz AAC voice track and a fast-start index. Poster and stills correspond to frame 78 and frames 78, 174, 270 and 366. Narration is the local macOS Samantha voice. Confirm distribution rights or substitute final approved narration before public release.
- Offline tests ran in new headless Chrome and Playwright WebKit profiles at 390 × 844. All eight loaded the local film, poster, captions, transcript and four stills. Tests sought transcript cues, played and disposed each film, and checked end and replay for Frequency Tables. These checks use an isolated player fixture. They do not establish real Safari or Android device performance.

The private build directory `CosmosSTEM/stats-film-work` contains the scene code, narration sources, no-overwrite packaging utility and QA. The first evidence is in `qa08b/verified.json`, `webkit-zx1snA/evidence.json` and `chromium-RJlLAa/evidence.json`. From that directory use a new output name for each run. Set `FFMPEG` to an installed FFmpeg executable with x264 and AAC support and `PLAYWRIGHT_PATH` to a compatible local Playwright module.

```sh
python3 -B build.py review-frequency frequency
python3 -B catalog.py review-catalog
node browser.cjs webkit
node browser.cjs chromium
```

The rendering command writes into a new directory. It does not change the shipped catalog. The browser checks use disposable profiles with network access disabled.

## Descriptive statistics through relationships

The first four countries now have 30 films, 120 accessible stills, 11,520 frames and 480 seconds of instruction. Independent decodes are in `qa30/verified.json` and offline mobile-width player runs are in `webkit-cY8At9` and `chromium-NYnrdU`. The integrated cases player also passed playback into the lab, rewatch, return, and the stills route on WebKit in `intro-cUHZMm`. Device Safari and Android remain separate checks.

- The histogram uses [0, 2), [2, 4), [4, 6) and [6, 8]. Exactly eight seconds goes in the closed last bin. Dividing the counts by the widths gives bar heights in counts per second. The box-plot sequence uses [R Type 7](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/quantile.html), matching the lab. For [1, 2, 4, 5, 7, 8], Q1 = 2.5, median = 4.5, Q3 = 6.5 and IQR = 4. Whiskers reach the outermost observed values inside the fences.
- For [4, 5, 6] and [2, 5, 8], the two means are five. The squared deviations total two and eighteen. Dividing by two gives sample variances one and nine, hence sample standard deviations one and three. The population illustration uses the entire population of three. See [OpenStax on spread](https://openstax.org/books/introductory-statistics-2e/pages/2-7-measures-of-the-spread-of-the-data).
- The concordant rank example is nonlinear. Tied values receive the average of their positions. The symmetric quadratic example has zero Pearson correlation and a clear relationship. See [R on covariance and rank correlation](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/cor.html) and [Penn State on quantitative variables](https://online.stat.psu.edu/stat200/Lesson03).

## Probability through hypothesis testing

- The probability lessons tie numerical calculations to ordered sample spaces, conditioning and exact counts. In the alarm example, nine true alarms and 99 false alarms give a conditional probability of 9/108. See [Penn State on conditional probability](https://online.stat.psu.edu/stat414/Lesson04), [independence](https://online.stat.psu.edu/stat414/Lesson05) and [Bayes’ theorem](https://online.stat.psu.edu/stat414/Lesson06).
- Coin and arrival films use [binomial](https://online.stat.psu.edu/stat414/Lesson10) and [Poisson](https://online.stat.psu.edu/stat414/Lesson12) probability masses. The seed demonstration uses Python Random with seed 35 and repeated randrange(2) calls. It returns 5 heads at 8 draws, 16 at 32, 64 at 128 and 502 at 1024. The [central limit](https://online.stat.psu.edu/stat414/Lesson27) example standardizes the sample mean. Original observations remain binary.
- The normal confidence example uses known population standard deviation 10, sample size 25 and 1.96 standard errors each side of 50. The illustrative coverage sequence is intentionally a small batch. It can differ from long-run coverage. See [confidence intervals](https://online.stat.psu.edu/stat415/Lesson06).
- The random assignment film enumerates six equally likely assignments under a sharp null. Mean differences are −3, −1, 0, 0, 1 and 3. The standard-normal upper-tail probability at one is approximately 0.1587. The model with mean shift two has power approximately 0.639 at threshold 1.645. The multiple tests animation states independence for the exact family risk calculation. Bonferroni bounds that risk without independence. See [Penn State on tests](https://online.stat.psu.edu/stat200/Lesson05) and [multiple testing cautions](https://online.stat.psu.edu/stat100/Lesson11).
- The 58-film checkpoint passed full decoding of 22,272 frames, 928 seconds and 232 stills. Evidence is in `qa58`, `webkit-9TDnm5` and `chromium-KpsqUx`.

## Experimental analysis through Bayesian statistics

- Independent groups use Welch's unequal variance standard error. Paired scores use one difference per learner. The contingency example uses uncorrected Pearson chi-square with four expected counts of ten. The [one-way ANOVA](https://online.stat.psu.edu/stat800/Lesson09) example yields sums of squares 24 and 6 with F = 12. Dependence and carryover need their own checks in [repeated designs](https://online.stat.psu.edu/stat502/Lesson12).
- The line through times 1, 2, 3 and distances 4, 3, 8 has intercept one and slope two. The signed residuals 1, −2, 1 sum to zero. In the route reversal, unequal trip mix explains the reversal of pooled means. [Penn State covers regression pitfalls](https://online.stat.psu.edu/stat501/Lesson12) and [scikit-learn covers validation leakage](https://scikit-learn.org/stable/common_pitfalls.html).
- The [PCA](https://online.stat.psu.edu/stat505/Lesson11) example uses a covariance matrix with diagonal 10/3 and off-diagonal 8/3. Its eigenvalues 6 and 2/3 explain 90 and 10 percent. The projection uses equal scales on both axes. The [MANOVA](https://online.stat.psu.edu/stat505/Lesson08) example tests vectors of means jointly.
- In the [Beta–binomial update](https://www.bookdown.org/kevin_davisross/stat415-handouts/beta-binomial.html), two successes and one failure update Beta(1,1) to Beta(3,2). The exact CDF is 4p³ − 3p⁴. The central 90 percent endpoints are about 0.249 and 0.902. With a shared success chance the next two attempts both succeed with posterior predictive probability 0.4. The squared posterior mean is only 0.36. See [Stan on posterior prediction](https://mc-stan.org/docs/stan-users-guide/sampling-from-the-posterior-predictive-distribution.html).
- The independent decoder checkpoint `qa84` covered 84 films, 32,256 frames and 1,344 seconds.

## Computational statistics through research

The finished city catalog has **105 individual narrated films** and 420 alternative stills. It spans 1,680 seconds (28 minutes), 40,320 frames and 98,389,792 bytes including the catalog, posters and stills. Film assets are local. Each sequence uses the same four timed narration lines as its transcript and four corresponding visual descriptions. The Research Institute scenarios use synthetic people and outcomes. An example interval is labeled separately to avoid revealing the research contrast before prediction.

- Bootstrap the independent unit, preserving whole classrooms where appropriate. For the three-value example, the 27 ordered draws yield counts 1, 3, 6, 7, 6, 3 and 1. The pairwise permutation examples follow [SciPy's documented null designs](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.permutation_test.html) and [Penn State on resampling](https://online.stat.psu.edu/stat500/Lesson11).
- The two-state chain has equilibrium flows 0.75 × 0.2 and 0.25 × 0.6, both 0.15. Diagnostic traces are schematic. No finite diagnostic can prove convergence. See [Stan on chain agreement and effective sample size](https://mc-stan.org/rstan/reference/Rhat.html).
- The partial-pooling demonstration fixes the ratio of individual error variance to group variance at three, with a known shared mean of ten. The weights n/(n + 3) are 0.25 and 0.75. The predictive-check maxima are illustrative. See [Stan on multilevel models](https://mc-stan.org/learn-stan/case-studies/tutorial_rstanarm.html) and [posterior predictive checks](https://mc-stan.org/docs/stan-users-guide/ppcs.html).
- The rehearsal identifies both demand factors within participants. The first letter is cognitive and the second physical. It keeps the participant-level contrast, an accuracy outcome, order checks and separate plots for milliseconds and percent. A cyclic schedule balances position but does not by itself balance preceding conditions. See [Penn State on carryover](https://online.stat.psu.edu/stat502/Lesson12) and [the Center for Open Science on preregistration](https://www.cos.io/initiatives/prereg).

The current all-city decoder pass is in `qa105-conventions/verified.json`. Before the convention refinements, offline playback, caption seeking and alternatives for all 105 passed in `webkit-2SzyTs/evidence.json` and `chromium-QBuEnA/evidence.json`. The WebKit test is a headless engine check. The asset checks do not measure native Android or Safari performance, establish external distribution rights for the local voice, or certify end-to-end saves.


## Playback review after convention refinements

The revised Histogram and Quartiles films have new narration, captions, scene descriptions, stills and posters. Both retain their permanent city IDs. The original media, catalog and drawing source are preserved in `stats-film-work/film-backup-before-conventions`. The new renders are under `stats-film-work/conventions-01`. The per-cue correlation between decoded and original narration exceeded 0.99 on all eight cues. Timing and on-screen alternatives passed in both Chrome and Playwright WebKit on the shelf and within the two city routes. See [the media integration review](media-review.md) for route checks and external source coverage.
