# Research Institute rehearsal and local review

## What the learner sees

New protocol registrations enter rehearsal edition 2. The learner inspects a balanced sample, an incomplete archive, a run with an order effect and a second balanced draw. Before submitting, they have cell means, raw trials, participant records and the margin for each balanced sample. They must choose suitable models, calculate the interaction, classify two intervals, audit completeness and assess an alternative explanation. A correct submission unlocks the fitted results, including uncertainty, sensitivity, accuracy and the reference comparison. The independent report likewise withholds the computed estimate until the report passes.

The earlier worked example uses seed 321. Its original selection rule is undocumented. Its estimated standard error of 3.300 ms is unusually small. The interpretation and replication labs now discuss the risk of choosing a narrow interval after inspecting the data. A separate comparison follows the rehearsal. The generator draws participant interactions uniformly between −10 and 50 ms with mean 20 ms. Its idealized variance per participant contrast is about 975 ms², including trial variation. An independent run of `qa/stem/seed-distribution.test.js` on 11,954 separated samples produced a mean estimate of 20.051 ms, mean participant contrast variance of 983.960 ms² and average standard error of 8.863 ms. Only one reference sample had a standard error as small as 321. Exactly 11,366 intervals covered 20 ms (95.08%). These are deterministic simulations. They do not establish independence between arbitrary random streams.

## State and compatibility

The parent UI tags the successful protocol action with `rehearsal:2`. Bare historical advances retain the legacy route and the original 321 and 719 targets. Stored submissions and review objects keep their old representation. The fixture from the preserved 76e8353 candidate produces the same v1 pending and defended report bytes, rubric bytes and report references. The old worked rehearsal remains a guided example for records already in progress. Its solution does not count as a fresh independent exercise.

The new starting seed was fixed before examining results. Pair number `k`, starting at zero, uses `100000 + (50102 + 154859 × k) mod 400000` and that value plus 400000. The stride is coprime to 400000 and the two ranges are disjoint. The first 100,000 attempts share no seeds. The incomplete and order variants deliberately share the balanced seed to isolate design changes.

A rejected rehearsal check records a `rejected` event. Missing entries retain the draft. A fully answered unsuccessful attempt increments the sample index, clears the numerical contrast and both interval choices, resets the inspected files and retains the conceptual decisions. The new report includes the attempt count, failed checks and final seeds. Its reference includes the sample index and failure count. Local references identify revisions without authenticating anyone. All reviewer labels and rubric attestations are self-declared. The game cannot establish reviewer identity, verify independence or evaluate the substance of written comments. Scholar is a local game achievement.

## Verification

Run `STEM_ORACLE_R=1 node qa/stem/project-swarm.test.js` with Node and base R. All eight checks passed, including 24 sample pairs and replay of a synthetic rejected check. The R paired tests used the difference between the HH − LH and HL − LL costs for each of twelve fictional participants. The JavaScript reference independently accumulated signed trial sums by participant.

| Sample | Estimate in ms | SE in ms | 95% interval in ms |
| --- | ---: | ---: | --- |
| 150102 | 9.344 | 8.325 | −8.979 to 27.667 |
| 550102 | 31.917 | 9.295 | 11.459 to 52.374 |
| 304961 | −0.344 | 7.895 | −17.720 to 17.033 |
| 704961 | 22.292 | 10.277 | −0.327 to 44.911 |

The archived `college-oracle.test.js` with `STEM_ORACLE_R=1`, `replay-edges.test.js` and `statistics-progress.test.js` also passed. To exercise actual controls, set `PLAYWRIGHT_PATH` for the installed driver and run `node qa/stem/defense.cjs` with `STEM_ENGINE=chromium` or `STEM_ENGINE=webkit`. This standalone mode uses an ephemeral loopback site and synthetic progress. The full tour imports the same exercise.

The headless browser runs calculated answers from downloaded rows, rejected the earlier lesson’s 31.26 ms, reopened the saved retry, checked 390 px and 1440 px layouts, tested a returned review, revised the submission, rejected a stale rubric and reloaded synthetic Scholar progress. Evidence is in `../evidence/defense-chromium-fMXF6m` and `../evidence/defense-webkit-FDj2uS`. These simulated browser runs involve no human assessor or physical mobile device.

## Offline routing and review regression

At `22ae9e7`, Chrome 159.0.8154.113 and WebKit 27.2 each passed 59 of 59 checks in `qa/stem/routing-swarm.cjs`. Both recorded zero page errors and zero external requests. To reproduce, set `PLAYWRIGHT_PATH` to the installed Playwright package and run `node qa/stem/routing-swarm.cjs` once with `STEM_ENGINE=chromium` and once with `STEM_ENGINE=webkit`. Each run creates a fresh headless profile and emulates a 360 × 780 touch viewport. The engines report offline. Playwright supplies the game files directly from disk at isolated synthetic origins, including local video byte ranges. These tests block service workers and therefore do not test cache installation or device performance.

| Review | What the tests exercised |
| --- | --- |
| F-01 | A diagnostic prediction and investigation omit unavailable media controls. The guide opens the film and illustrated steps. The plain city route restores teaching and tools. Earlier diagnostic evidence stays intact and the following guided attempt has its own mode. |
| F-04 | A raw `#content` change keeps the mounted lesson, search or film interactive, focuses main, retains the recorded work and restores the correct URL. The case includes both ways to leave `/film`, followed by a reload. A direct `#content` bookmark opens a working map. |
| F-06 | A canceled notebook restore accepts the same path again. Delayed reads lose precedence after navigation or a newer selection. A malformed or stale rubric grants no award. Correcting the same file records one synthetic review and survives reload. |
| F-07 | The table and numeric answer accept complete exponents, reject incomplete ones and handle Unicode minus and the 32-character boundary. Contiguous edits leave one event per field and replay exactly. Both rehearsal contrast and report estimate accept typed exponents after reload. An edit blocked by another tab retains the original answer and the error state. |

An additional conflict test delayed a valid review while a second tab updated Statistics. The original behavior protected the newer data but blamed the reviewer’s file in the focused message. After the correction, both the banner and the focused message ask the player to reload. The pending submission receives no credit. Each evidence directory contains `result.json`, synthetic files and screenshots including `conflict-message.png`.

| Engine | Evidence |
| --- | --- |
| Chrome | `../evidence/routing-swarm-chromium-RK3sse` |
| WebKit | `../evidence/routing-swarm-webkit-10wkof` |

## Final checks at 092c64d1c

The earlier release candidate could lock a saved project after a retry. A learner could change an entry, then return immediately to the same value they had submitted on the previous sample. The journal could omit the new entry despite the sample reset. The fix compares the final edit with the actual state at the start of that sequence of edits. The regression exercises the contrast, threshold and replication fields independently. All three cases now reopen at the proposal stage with the saved state intact.

The targeted command `STEM_ORACLE_R=1 node --test --test-name-pattern='compaction respects|base R paired' qa/stem/project-swarm.test.js` passed all three fields and the base R comparison for the four sample files above. Both offline browser runs recorded zero page errors and zero external requests.

| Engine | Passed | Final evidence |
| --- | --- | --- |
| Chrome 159.0.8154.113 | 59 of 59 | `../evidence/routing-swarm-chromium-zAQYon` |
| WebKit 27.2 | 59 of 59 | `../evidence/routing-swarm-webkit-HUXFof` |

The read-only media audit of `../android-check/builds/swarm-visual-plain-q69brz28/Miras-Cosmos-Visual-QA.apk` matched all 3,287 packaged game assets to the local build list and game tree. It checked 106 films, 424 captions, two spoken feedback clips and six field recordings. The lowest decoded cue correlation with its approved track was 0.997461. The APK SHA-256 was `a15c74b89f9daf8b1d89d74f808e687c3756ee1aca1967c2c834f8cbbd1912b3`.
