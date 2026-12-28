# Research Institute independent checks

The test uses fictional inputs and temporary in-memory project states. It never opens a player save, submits work, issues a real judgment or grants an achievement. It checks the mechanics of requesting independent feedback. A qualified reader still judges the argument, and a reviewer’s independence is self-declared.

## Reproduction

Run these from the repository root. The second command pipes clean fixtures to local R. It does not execute player text.

```sh
node qa/stem/college-oracle.test.js
STEM_ORACLE_R=1 node qa/stem/college-oracle.test.js
```

Both runs passed. R 4.6.0 supplied the external calculations. The check uses only standard packages.

## Assessment and evidence

I read the 27 question scenes and asks before looking at their keyed choices. The 54 reviewed claim and reason patterns uniquely match one alternative each. They test that the implementation retains the reviewed answer. Future substantive wording changes still require human judgment.

| Case | Derivation |
| --- | --- |
| Study design | Twelve people × four conditions × eight trials produce twelve independent participant contrasts if participants were sampled independently. |
| Data quality | 385 records less one duplicate, seventeen missing and one invalid record leaves 366. A conflicting value for a repeated key requires a source audit. |
| Interaction figure | The cognitive cost at high physical demand is 590 − 510 = 80 ms. The low-demand cost is 550 − 500 = 50 ms. Their difference is +30 ms. |
| Accuracy | Initial odds four times a conditional odds ratio of 0.5 gives odds two. The predicted probability is two thirds. |
| Test direction | For one contrast, squaring t = −3 gives F = 9. Read the direction from the signed contrast. |

## Independent statistical reference

The JavaScript reference constructs participant-level cells from the trial file, retaining valid errors. It checks table counts, timings, accuracy, interval inputs, sample SD, standard error, paired differences, F and partial eta squared from sums of squares. A separate hand fixture has participant interaction contrasts 10, 20 and 17 ms. For each of the four examples, R computes the three contrasts for two eligibility rules. The reference compares all 24 t-tests and corresponding one-degree-of-freedom F tests against the reported statistics. R also fits the trial accuracy model using aggregated binomial successes and failures, with participant intercepts, both demand variables and their interaction. It evaluates the equivalent individual-trial log likelihood without a grouped combinatorial term.

| Synthetic run | Participants with eight valid trials in every cell | Participants with any valid trial in every cell | Strict interaction and 95% interval in ms |
| --- | ---: | ---: | --- |
| Balanced, seed 321 | 12 | 12 | 31.26 [24.00, 38.52] |
| Incomplete, seed 321 | 8 | 10 | 34.52 [25.84, 43.19] |
| Late HH, seed 321 | 12 | 12 | 56.10 [38.84, 73.37] |
| New draw, seed 719 | 12 | 12 | 13.05 [−8.06, 34.16] |

The incomplete run’s alternative rule gives 34.22 ms. The order example perfectly aliases HH with the final eight trials. Its interaction cannot isolate demand from later-session effects. The balanced interval excludes zero and lies below the 40 ms action threshold. The fresh draw spans zero. None of these simulations establishes a human mechanism. The time analysis assumes independent participants and approximately normal contrasts. The logistic model conditions on a separate participant intercept and assumes shared slopes and conditional independence. Repeated unmodeled fatigue could violate that assumption. See [Penn State on carryover](https://online.stat.psu.edu/stat502/Lesson12) and [logistic regression](https://online.stat.psu.edu/stat501/Lesson13).

## Student project and independent review

- Compared both historical excerpts observation by observation against [R cars](https://stat.ethz.ch/R-manual/R-devel/RHOME/library/datasets/html/cars.html) and [R faithful](https://www.stat.ethz.ch/R-manual/R-devel/library/datasets/html/faithful.html). Recomputed slopes, correlations, residuals and every leave-one-out estimate. These ordered excerpts only support bounded descriptions.
- Independently generated the crossover rows for seeds 1000, 7301 and 999999 using integer arithmetic. Compared 18 paired differences and the R paired t interval for each seed. The leave-one-out range measures sensitivity.
- Tested protocol locking, unscored prediction, exposure to all four examples, wrong method and unbounded claim rejection, report exports, six criteria with examples, missing evidence, invalid scores, stale references and the independent-decision flag. The review test uses invented unit-test records only.
- The review surfaced two workflow problems. Contradictory trial keys could previously be treated as duplicates. Failed reviews previously allowed unchanged resubmission and offered no way to amend a failed proposal. The implementation now rejects conflicting rows. Revisions can change a proposal while preserving the original registration and fixing the study source and seed. Each of six failed criteria and an unresolved critique was tested separately. The applicable section must be revised, whitespace alone fails, and a new review reference is required.
