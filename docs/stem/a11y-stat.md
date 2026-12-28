# Statistics assessment accessibility review

## Reproduce locally

Run from the repository root. Set `PLAYWRIGHT_PATH` to an installed Playwright directory if it is unavailable on the normal module path. The tests open muted headless profiles against a private loopback preview, using fresh synthetic saves built from accepted actions. They do not run against a player's account or active browser profile.

```sh
node qa/stem/a11y-stat-fieldwork.test.js
BROWSER=chromium node qa/stem/a11y-stat.cjs --all
BROWSER=webkit node qa/stem/a11y-stat.cjs --all
```

The browser check measures a 320 × 700 CSS pixel viewport with reduced motion, once at the normal 16 px root size and again at 32 px. Changing the root text size stresses the layout's relative units. It does not reproduce all OS font preferences or a page-zoom gesture. A separate user test with VoiceOver or TalkBack is still needed to assess spoken output, reading order and interaction quality. Playwright WebKit is not a device Safari build.

## Scope

- The exercise uses all 30 guided and 30 transfer practicals. It inspects their initial and completed layouts at both scales. It also inspects the tally, filmed introduction, visual alternative, guided and transfer questions, numerics, capitals and all six pre-decision portfolio stages. The saved fixtures for prior-version assessments use their original requirements. The new practicals use edition 2.
- The test records role and name snapshots, checks group legends, labeled controls, named images and scroll reachability, and detects page overflow, offscreen controls, clipped content and lost focus. Native disclosure groups have their own visible summary. The check treats that summary as the disclosure name.
- The keyboard path opens stills, records a prediction, changes a control, answers a question incorrectly, checks feedback focus and corrects the error. It also types a numeric probability, toggles its sign twice, and submits the evidence. Tab moves between controls in Chrome. On this Mac, the Playwright WebKit profile skipped buttons with plain Tab. Option-Tab reached the controls without changing any user preference. See [Apple's keyboard shortcuts](https://support.apple.com/guide/safari/keyboard-shortcuts-and-gestures-cpsh003/mac).
- Each interaction type has an additional keyboard path. Classification checks per-row pressed states. An ordered entry checks the accessible ordered list. Multi-select checks several independent buttons. The table path types values, uses the row-specific sign button and confirms focus restoration. For each type, an intentional error must produce the relevant feedback, move focus to the status and disable resubmission until an edit. Correcting the response clears stale feedback and permits another attempt.

## Problems reproduced and corrected

| Observation | Correction checked |
| --- | --- |
| With 200% root text the mast forced every screen to 355 px and navigation captions overlapped. | The mast and navigation links wrap onto new lines. |
| At 320 px, switching to the still sequence could leave the focused Next button below the viewport when the image arrived. | The still reserves its 16:9 aspect ratio. |
| Wide observation tables did not consistently expose a named keyboard region. R examples required side-scrolling. | Observation tables have named focusable containers. Code wraps. |
| WebKit’s review upload exceeded the available guide width. | The upload field and its selector fit the available area. |
| An ordered response pushed the page to 348 px. Long answer buttons and classification legends also overflowed at 200%. | Guide text, list items, legends and option labels wrap within the available width. |
| The Bayes question exposed the floating-point tolerance guard. | The visible and accessible tolerance is 0.05%. The numerical scoring tolerance remains unchanged. |

## Independent fieldwork checks

The prompt-only review covered all 20 cases from `practice-foundations.js`. Expected answers were derived before inspecting the stored keys. The second test pass checks the selected option texts and feedback, using independent calculations for the numeric items. Incomplete answers, invalid fields, swapped order, incorrect classification, a missing selection, wrong numeric values and subsequent corrections are exercised.

| Pair of activities | Independent result |
| --- | --- |
| Measurement scales | An identifier is nominal, finish order ordinal and elapsed seconds ratio. Doubling distance and ordering gold above silver are meaningful. |
| Survey frame | Define the population, check the frame, sample, collect, report. A missed group is undercoverage, a refusal is nonresponse, and transposition is a recording error. |
| Cumulative frequency | Prefix sums are 2, 3, 8 and 10. Ordered brightness and delays support cumulative totals. |
| Dashboard and summary | Category counts use separated bars. Exposure shape uses a histogram. Exact records use a table. Corrected mean, median and mode are 5, 4 and 3 seconds. |
| Quartiles | Whisker, Q1, median, Q3, whisker. With five ordered values, [R Type 7](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/quantile.html) uses positions two and four here. Q1 = 2 ms, Q3 = 6 ms and IQR = 4 ms. |
| Variability | Deviations are −3, 0 and +3 ms. The full population divisor is six. The customary unbiased sample variance divisor for six independent observations is five. With one observation the latter is undefined. |
| Matched records | Join on ID before subtracting. X, Y and Z changes are −1, 0 and +6 s. Intact-row sorting and verified ID joins preserve matching. |
| Association | Prior skill or motivation can be common causes. Use Pearson for linear strength, Spearman on ranks and a scatterplot to see curvature. |
| Trial audit | Retain one exact copy, investigate conflicts, flag missingness. Freeze the original, create a working copy, audit, analyze and release with the transformation log. |
| Research Institute | Cognitive time costs are 40 and 70 ms. Their difference is +30 ms. A replication needs generator and seed, eligibility and cell definitions, the model and analysis recipe. |

## Verification evidence

The final combined runs each checked 282 snapshots and 5,764 visible button instances. This is a count of appearances across states. Chrome used 582 keyboard moves and Playwright WebKit used 584. Both reported zero issues and zero page errors. All 20 early keys and feedback checks passed. A separate R calculation confirmed the Type 7 quartiles, IQR, sample divisor and corrected mean.

Evidence lives beside the checkout in `evidence/a11y-stat-chromium-4VfYdU` and `evidence/a11y-stat-webkit-nG41uM`. Each directory contains `report.json`, accessible role snapshots and selected screenshots including `keyboard-2-incorrect.png`, `practical-capital01-0-2-retry.png`, `practical-cumulative-0-2-retry.png` and `pending-2.png`. The tests run local browser profiles only. No real review decisions, downloads or saves were changed.
