# Statistics field work after help

Edition 3 keeps the two authored assignments for each of the 30 missions with field work. Case zero guides the learner. Case one asks for an independent response. From case two onward, the city identifier and the case number reproduce a fresh problem locally. This also applies to later review sessions. A hint, correction, interrupted session, viewport change or reload keeps the current problem stable. The reducer supplies the case number and decides whether the work qualifies for credit.

Edition 1 still omits field work. Edition 2 still selects the original pair exactly, including its original behavior for later cases. Keep the edition 3 generators stable for in-flight saves. A future change to a key or variant sequence should use a new edition.

## What changes on the next attempt

| Country | City | Capital |
| --- | --- | --- |
| 01 | Classify identifiers, ranks, temperatures and magnitudes | Audit coverage and responses by badge |
| 02 | Reconstruct nonoverlapping bins from cumulative counts | Pool logs and recover mode, median and mean |
| 03 | Interpolate Type 7 quartiles from six unsorted waits | Compare population and sample variance |
| 04 | Match stations and order signed changes | Standardize the within-site differences |
| 05 | Count pairs, role assignments and shifts | Reverse alarm and damage conditions |
| 06 | Compute hit probabilities for independent receivers | Distinguish a count, an error and a waiting time |
| 07 | Identify all intervals containing a known length | Recenter an interval for known bias |
| 08 | Adjust a cutoff for a planned family of tests | Separate a positive saving from a useful minimum |
| 09 | Estimate a paired change using complete pairs | Compare simple effects and an interaction |
| 10 | Check what was available by forecast time | Rank models by held-out absolute error |
| 11 | Project a centered point and reconstruct it | Partition variance among components |
| 12 | Recover hits and misses from a beta update | Test a decision under competing priors |
| 13 | Audit symmetric Metropolis proposals | Rank simulation errors using effective sample sizes |
| 14 | Derive a missing-value tipping point | Compare visit and observer weighting |
| 15 | Verify a trial key and spot conflicting duplicates | Derive the two within-person effects and their average |

Numeric questions identify units and tolerances. Ordered and classification tasks move a distinctive row between positions. Multiple-selection tasks vary the number of qualifying records. Responses cannot pass simply by copying the preceding solution in the tested sequence. Fixed-size classifications have finitely many possible answers and a nonadjacent answer can recur.

## Local checks

Run `node qa/stem/practical-swarm.test.js` from the source checkout. Add `PRACTICAL_FULL=1` for the long sweep.

- 3,000,030 consecutive transitions from transfer case 1 through case 100,002 across 30 missions had changed prompts and keys. Entering the previous answer did not pass the next assignment.
- 3,870 solutions in that sweep were also derived from displayed prompts and rows independently of the generator. The checks include a count-distribution recursion, direct role enumeration, interpolation, closed intervals, signed changes, proposal ties and direction of ranking.
- All 30 routes reached a corrected wrong transfer, a hinted transfer and a clean transfer in sequence. JSON replay matched at partial entry and after completion. The 29 regular missions moved on to another review case. The final capital still required the research portfolio. Legacy replay and all 60 original authored checks passed.

## Small screens and signed bars

The signed scale uses both the observed extrema and zero. The all-zero case has a one-unit reference scale. A fractional maximum below one is preserved. Forced colors use dashed edges for negative bars and solid edges for positive ones, with numeric labels and accessible names. The sign button can wrap underneath a narrow field to keep room for typed digits.

Run `node qa/stem/practical-swarm.test.js --browser` with `PLAYWRIGHT_PATH` pointing to the local Playwright installation and `STEM_ENGINE` set to `chromium` or `webkit`. Tests use in-memory markup from the real renderers, the bundled styles and fonts, an offline context, and an isolated profile. Evidence stays outside the repository.

| Engine | Local evidence under `../evidence/` |
| --- | --- |
| Installed Chrome | `practical-swarm-chromium-FxQYkC/` |
| Playwright WebKit | `practical-swarm-webkit-QbRIH9/` |

Both engines passed widths 320, 360, 390 and 1366 CSS pixels at 17 and 34 px root type, eight measured bar rows and 32 controls of at least 44 by 44 CSS pixels per layout. The 320 px enlarged layout initially exposed squeezed input fields. The corrected runs measured room for digits, no overflowing rows, zero markers and bar extents within 1.1 CSS pixels, keyboard movement between bars, touch navigation and the emulated forced-colors border styles. These are component checks. They do not cover hardware touch behavior or Safari on an iPhone.
