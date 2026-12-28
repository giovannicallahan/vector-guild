# Cosmos STEM · local development

The sole task list. See the last section for the current checkpoint. The original `stem/solutions-lab` effort started from v5.2.0 c9dcb2a in CosmosSTEM/source. Existing desktop checkouts wave3 b19749a (1 change), genesis-52 56eead2 (63 changes), plus followup directory and 02d30bc release fix remain untouched. No external publishing, old queue, other assistants, expedition work or changes to real saves.

## Contracts

- Concept ID `chemistry.solutions.dilution`. Film ID `dilution`, 16 seconds with four 4-second cues. Assets under game/films, definition separate from the original 32 reels. Visual comparison at identical optical depth. First exposure asks “Did any dye leave?” and conceals numeric evidence until prediction.
- `window.GenesisDilution` and CommonJS. Pure `create()`, `act(state, action)` returns new state or same on invalid actions, `observe(state)` returns {volume, dye, concentration} per 100 mL, `restore(value)`, `grade(state, answer)` separate from render. State {stage:'start'|'diluted'|'removed',pin:null|{volume,dye,concentration},prediction:null|'yes'|'no'|'unsure',compared:boolean}. Actions {type:'predict',value}, {type:'add'|'pin'|'remove'|'compare'|'reset'}. Pin diluted sample before removal. Reset clears comparison and preserves prediction. Assessment and persistence owned by lead. No UI dependency for model.
- `mira-stem-v1` sidecar with {v:1, revision, current, concepts:{[conceptId]:{experiment,step,attempts,assistance,evidence,solved,transfer,discovery}}}. Stable evidence keyed by case ID. Baseline never scores predictions, no rank until two distinct successes and one independent unseen transfer. No direct writes to legacy keys. Baseline backup restores independently.
- Normal new entry via index.html with isolated reversible switch and safe fallback. Lead owns index and integration, no generated worker edits by agents.

## Assignments

- [x] Lead verified usage reset, reviewed supplied brief, local roots, v5.2 branch, 32 reel definitions and MP4s, preview command.
- [x] Lead owns integration, 3D rendering, accessible lab and shell, mastery, device/offline QA, review and fixes.
- [x] Science agent owns deterministic model, independent references and model tests.
- [x] Film agent owns original narrated dilution film, equivalent stills, cues and production evidence.
- [x] Curriculum agent owns legacy route inventory, filtering API and preservation tests.
- [x] The original Orbit film kept its comparison between tabs and left the v2 save unchanged after cold offline restart (evidence/legacy-yCNRKh).
- [x] Chemistry is retained as an independent, playable investigation. The new Statistics directive supersedes the twelve-lesson pilot. No further development of other planets.

## Statistics takes priority

Local branch `stem/statistics-atlas` builds on the preserved STEM foundation. In CosmosSTEM/source run `node qa/preview-site.js` for the standard preview or `node -e "require('./qa/preview-site.js')(45352).then(s=>console.log(s.url))"` for the isolated preview. Local entry http://127.0.0.1:45352/learn.html#map. Return to the original 5.2 build by using the unchanged release checkout. The switch in game/stem/entry.js is reversible. Never publish or repoint production.

- [x] A. Reviewed the reset brief and inspected existing film, atlas, measurement, session, input and backup modules. Keep 32 original films on disk, 31 active. Archive 12 lifestyle routes. Keep the 40 original Statistics and 40 Probability lessons as optional practice. Their old numeric grades do not certify mastery. Preserve the Data Literacy, Surveys, Forecasts, Experiments and Data Tables routes. The legacy model comparison is per dialog. Genesis expedition uses separate keys. New keys use replayable learning evidence.
- [x] A. Reproduced the keyboard stills focus jump and invisible-symbol prompt in Table mode (evidence/keyboard-16zLCZ). Fixed both and retested 333 key actions without WebGL (keyboard-29fk8e). The shared video player and model lifecycle passed 20 cycles and offline restart (lesson-Jzw7SO). Chrome recovered a forced context loss. Legacy v2 bytes stayed identical. WebKit and Android evidence is linked from film.md and android.md. No physical device claim.
- [x] B. Lead owns stable IDs, curricular sequence, grading, notebook, map integration, final review and playable route from Foundations to the Frequency Tables transfer.
- [x] B. Film worker owns game/films/statistics. Math worker owns statistics-tools.js with independent reference tests. Globe worker owns statistics-globe.js and globe.css. Reassign on completion.
- [x] C. Countries 01–04, city investigations, Variability reference sensor comparison and capital checks.
- [x] D. Countries 05–10, inference, modeling, changed assumptions and transfer.
- [x] E. Countries 11–15, guided study, defensible thesis and eight ranks.
- [x] F. Verify reachable skills and diagnostics, accessible media and alternatives, legacy migration and scores in the browser. Exercise an Android emulator path.

Identifiers use math.statistics.city-slug with two-digit country IDs. The local statistics sidecar mira-statistics-v1 records camera, selected destination, unscored prediction, experiment actions, observations, pins, attempts and independent evidence. Only the scoring model can confer mastery. Never use travel, video views, XP or completion of a current investigation alone to unlock a rank.

## Statistics route · first checkpoint

- [x] With a fresh save, Chrome (atlas-chromium-tPDCx9) and Playwright WebKit (atlas-webkit-BvFjYF) completed the seven Foundations cities plus the survey defense. The assessment unlocked Country 02. The first telescope lab accepted 5, 3 and 2, reopened a pinned 4/3/2 draft after reload and restored R6. The independent 3/3/2 tie earned star nine. Continue retained nine stars after leaving and reloading. Both profiles started with zero. Run `node qa/stem/statistics-route.cjs` with PLAYWRIGHT_PATH set. No physical phone or Safari claim.
- [x] Eight Statistics clips have passed decoding, including four timed cues and four accessible frames per lesson. No mock media. Progress on additional media is separate.
- [x] Lead owns 02–04, plots, 15, global QA. Model worker now owns 05–09 with numerical references, globe worker 10–14, film worker Statistics media. Authoring is limited to separate files inside the isolated clone.
- [x] Retested after correcting method choice, fresh transfer exhaustion, mastery and notebook integration. Restore the latest local data only from disposable test profiles.

Open http://127.0.0.1:45352/learn.html#statistics. Evidence directory is one level above this checkout. Keep the local sidecar keys and the original v2 and Genesis backups separate. Return to the original release checkout for rollback.

## Curriculum 1.0 · Statistics integration

The isolated clone tracks the released descendant c9dcb2a of Desktop's 56eead2. The separate Desktop worktree vector-guild-statistics, branch stem/statistics-atlas, receives verified checkpoints by local fast-forward only. Keep wave3, genesis-52, all untracked work and the old release untouched. The shared queue is retired. The other 85 planets are design material only. No distribution or external review was initiated.

- [x] Read both later briefs and the complete curriculum package. Extract separately in CosmosSTEM/Mira-STEM. Run python3 validate.py there. Cross-check all 28 files, all 15 syllabi, the HTML atlas and both CSV tables with qa/stem/catalog.py. Country 13 now requires the Bayesian capital throughout. All 91 Statistics topic IDs are associated with 105 distinct investigations.
- [x] C. 01–04, Type 7 quartiles, equal-mean sensors, histograms, scatterplot, signed entry and accessible numerical evidence. Early oracle found both wording and unit ambiguities. Fixed and rechecked.
- [x] D. 05–10. Model worker delivered 40 lessons, 363 laboratory settings and numerical tests. Globe worker delivered 10–14. Covered all 111 later cases separately. The film worker checked all 120 inference cases independently and identified three missing assumptions. Updated those cases.
- [x] E. All 105 local city films, 420 stills, 105 posters and 420 cues passed decode and browser checks. Added 15 capital challenges, secondary supported retries, eight rank gates, R-checked research simulation, registered project, analysis, critique, revision, six independent thresholds and pending review.
- [x] F. Chrome tour-chromium-aQaBtF and diagnostic tour-webkit-ro5Gmf exercised all 120 units, the research workflow, review rejection, stale review refusal, fictional passing review and 120 restored stars. Synthetic reviews only. Verify future changes with qa/stem/atlas-tour.cjs. All 105 film byte requests failed on a genuine installed cold restart in runtime-esjJgx. Corrected the service worker path. In runtime-bTpUti all 105 ranges and 20 scene cycles passed. Fresh Chrome 335 ms online, 349 ms cold offline including process launch, globe median target sustained on this Mac with 16.8 ms p95, JS heap 6.16 to 6.57 MB at cycles 5 to 20 after collection.
- [x] Identical design and first playable review packages for each reviewer under CosmosSTEM/reviews. SHA-256, reviewer-specific blank reports and a single immutable archive per milestone. Neither external reviewer has access or an acceptance on record.
- [x] Complete legacy import verification, usability testing, Android retest and the full coverage ledger. Checked project amendments, assistance paths, diagnostic navigation and the independent reader workflow with synthetic fixtures. Real external decisions are recorded separately.

Use node qa/stem/statistics-progress.test.js and node qa/stem/research.test.js for immediate restart. Next run the browser tour and cold offline test with the local Playwright module specified in PLAYWRIGHT_PATH. Keep every output under a new sibling evidence directory, never a production save. Use node tools/build-sw.js after any game edits. No changes outside the isolated branch and its development files.

## Fieldwork and recovery checkpoint

- [x] First integrated build 49e4d51 delivered to the isolated Desktop worktree. Primary loopback preview uses port 45354 in that worktree. Earlier clone preview on 45352 is still running.
- [x] New theoretical syllabus names all 15 universes, 86 planet goals and nine optional paths without answer keys. Statistics alone is featured. Maintain 11 existing playable subject collections during migration.
- [x] 60 further assessed constructions across all 15 capitals and 15 city skills. Preserve existing attempts. The new journal marks the expanded assessments with edition 2. Added classification, order, multiple selection and signed table responses. Re-ran Chrome beginner and WebKit diagnostic tours including revisions and a synthetic reviewer (tour-chromium-O07iVl, tour-webkit-VuVOnw). All eight ranks reached in test data only.
- [x] Independent film review corrected two conventions. Histogram includes the final right endpoint. Quartiles use Type 7. The separate Statistics shelf avoids legacy quiz and model ID collisions. A read-only film preview never starts or scores a mission.
- [x] Migration now supports the legacy map, a standalone archived checkpoint or combined exports in History with verified local undo. Fixed a 168,105-character archived notebook that exceeded the earlier cap. The 5.2 backup probes now invoke the actual exportBackup adapter and check round trips instead of looking only for the obsolete attachToBackup call site. Both strict legacy suites passed. No expedition feature development.
- [x] Saved handset and mobile-width evidence. The Android worker verified nine stars, the new fieldwork, rotations, cold launches and separate emulator frame probes. The Accessibility worker checked 282 states at 320 px in each browser engine. No physical Android, actual Safari or assistive-technology acceptance.
- [x] Both browser engines loaded five isolated local demo starts, with no credit or save changes in the normal player. The test host runs with node qa/stem/preview-stages.cjs. It never ships with the player. Refreshing resets the synthetic sample. The usual local playthrough uses persistent storage on the normal host.
- [x] Final pass after film, navigation, rehearsal revision and project save corrections. Run STEM_ORACLE_R=1 node on each qa/stem/*.test.js, node qa/stem/coverage.cjs, the installed offline cold test, both tours and the release-specific review archive. Confirm unresolved real-device and external reviews separately.

## Local Statistics checkpoint · 27 December 2026

The archived `76e8353` commit on `stem/statistics-atlas` with worker version `456ad7cdbb67` is the full review candidate. Read [the acceptance report](ACCEPTANCE.md) for measurements, limits, test recipes and evidence locations. Use `git rev-parse HEAD` to match the revision in the archive's REVIEW.md. The local development folder is CosmosSTEM. The Desktop worktree is vector-guild-statistics. The main preview uses port 45354. The gallery is Statistics-preview.html beside the development checkout.

- [x] Lead integrated and checked all 15 countries, 105 investigations, 15 capitals and eight ranks. No other new planet began. Corrected the service worker's route, progress recovery, stale feedback, alternate review cases, numerical disclosures, comparison settings, 18-station chart and preservation of earlier attempts.
- [x] solution_model delivered the numerical toolkit, countries 05–09, Android checks, archival coverage and historical wording tests. Independent reconciliation found all 350 prerequisite edges and 630 local media files in place.
- [x] subject_routes delivered legacy inventory, globe, 10–14 and History, reproduced broken tables on 15 of 18 phone views, fixed the CSS and checked 753 table views per engine. All five isolated demos passed.
- [x] dilution_film delivered 105 films, media and lesson review, numerical disclosure checks and keyboard regression coverage. Each engine passed 282 narrow states at two text sizes.
- [x] Prepare the same local read-only input for each reviewer at three checkpoints. Run the full-stage packaging command after committing this file. Verify from a fresh extraction. The package receipt and pending reports live under CosmosSTEM/reviews outside Git.
- [x] Claude Code Opus 5.6 returned a static academic review with changes requested.
- [x] Antigravity Gemini Neon High returned a static interaction review with changes requested.
- [ ] Hardware and human review. Measure a nominated physical Android device including the file picker, native Safari, screen readers and real sound. Recheck startup and longer memory runs. Confirm narration rights before any distribution.
- [x] Reviewed both reports and reran the corrected paths. Open findings remain below. Leave remaining planets in design, with publication disabled.

Resume from this worktree with `node qa/stem/coverage.cjs`, `node qa/stem/statistics-progress.test.js` and `node tools/build-sw.js --check`. If interrupted during packaging, inspect the stage folders and SHA receipt. Preserve any partial archive and create a separately named attempt. Keep profiles, APKs and signed material out of the reviewer archive.

## Review and repair · 27 December 2026

Verified candidate `76e835367e4f224e353e918265f49e2ba91d1afd` and preserved its local read-only archive under `CosmosSTEM/reviews/full-statistics-76e835367`. Its SHA-256 is `d3d7c5e53f8ab9c4b8921750180d1e2d52761f8f3490baf26b1e21b2db8ed330`. The fresh extraction passed the 20 STEM test files, legacy backup and installer suites and the Chrome tour through nine stars. The [gallery](http://127.0.0.1:45354/learn.html#statistics) is also accessible from `CosmosSTEM/Statistics-preview.html` on this Mac.

- [x] Start two separately authorized, read-only model reviews with selected Statistics excerpts and synthetic evidence from the same revision. Both are text reviews. No repository transfer, personal saves, external publication or changes to reviewer accounts. Check the actual model identities before attributing results.
- [x] Lead integrated verified recovery and presentation corrections, tested save integrity and regenerated the worker. See outstanding grading issues below.
- [x] solution_model profiled Android terrain generation, moved generation to a worker, built the interactive telescope and independently verified both Android QA packages.
- [x] subject_routes tested navigation, stale controls, film playback, back navigation, imports, offline upgrades and the comparison gallery.
- [x] dilution_film improved small-screen charts, rebuilt Mira narration and independently checked the corrected film and audiovisual capture.
- [x] Verified the restored player using disposable profiles. Recorded successes, failures and limits. Deployment stays disabled.

The two authorized review sessions used selected read-only excerpts. One authorized Google Flow scene used a description and existing credits. Keep the project, voice files, vault and player records local. The old expedition queue remains retired.

## Visual and voice restoration · 27 December 2026

Player commit `92d3e32` on `stem/statistics-atlas`, worker `382fa2dd791d`. See [restoration results](RESTORATION.md) for media, measurements and restart commands. See [review disposition](review-disposition.md) for issue-by-issue evidence.

- [x] Lead restored natural entry, preserved existing notebook bypass and replay, integrated sky layers, the field mixer, verified voice routing and the Genesis observatory. Preserve both the original 5.2 release and the frozen Statistics candidate.
- [x] Re-rendered the Frequency Tables transitions after inspection and re-recorded the route from the corrected player. Verify 55 gallery files, 228 checks per engine and local playback on ports 45354–45356.
- [x] Rechecked the 37-command suite, both full tours, APK asset identity, worker upgrades, local audio and before/after performance. No further generation needed for the telescope.
- [ ] Owner listening and art review. Compare original and restored welcome, planet, film and hints. Check headroom on phone speakers and caption onset. Keep access to original masters local.
- [ ] Before further content, tackle unassisted retry evidence and broader review findings in isolated changes. Preserve all earned records. Establish distinct transfer material, avoid prior disclosure, make seed selection and reviewer trust explicit, and verify against independent solutions.
- [ ] Address remaining file-picker, diagnostic, raw fragment, chart and input issues. Profile first-entry and rotation stutter on hardware, run retail Safari and screen-reader checks and confirm distribution rights.
- [ ] Keep new reviewer material local pending separate approval of any further provider session. Do not reopen the 85-planet expansion, publish, sign for production or deploy at this checkpoint.

## Statistics corrections and observatory realism · 27 December 2026

Local work from `b80cd85` in the isolated Statistics worktree. Shared app and prior archives remain untouched. Use the existing Flow reference from `../observatory-shot` offline. No new provider session, purchases or publication.

- [x] Lead · versioned assessment transfer, replay compatibility, numeric compaction, earlier-backup warning, route and review file handling, Genesis observatory scene, integration and evidence.
- [x] solution_model · profile and reduce Android scene startup, rotation and repeat rendering stalls on the private local emulator.
- [x] dilution_film · fresh constructions for all 30 practical missions, chart scaling and touch targets.
- [x] subject_routes · independent capstone data, rehearsal evidence, study context and transparent local review wording.
- [x] Run integrated desktop, narrow WebKit, offline, older-save, Android and numerical checks, record known limits and make a recoverable local checkpoint.

Player `092c64d1c` and worker `77cf3adaa144` passed the [local correction checks](SWARM.md). No external acceptance is implied. The new handoff ZIP validated outside Git at `CosmosSTEM/Handoff-20261227`. Its curriculum matches the prior reference directory.

## Linked cinema queue · 27 December 2026

Development continues until completion or 15% weekly allowance remaining. At the threshold checkpoint the code and both AI Vault notes, then pause. Keep the established branch and all saves. Keep the private test application separate from the existing app. The release condition applies only to completed work.

| Owner | Assignment | Dependency | Acceptance and review |
| --- | --- | --- | --- |
| Lead | Reference validation, Frequency Tables, shared lesson player and journal, M10, M12 and M15 | Previous Statistics build | Implemented. Two validators, three prototype suites, original film review and registered city checks complete. subject_routes checked the 1,400 systems answers. |
| solution_model | Pond, gears, transit and laboratory rendering, Android instrumentation and comparison | Local models and cues | Delivered scenes plus fallback, geometry checks and private Android diagnostics. The lead measured hidden frames. Two follow-up emulator runs restored both discoveries. The landscape captures show both rows of labels. The lead compared all 3,330 packaged files and the native activity bytecode on the final build. Native touch verified both discoveries on the previous package and the corrected paused frame and playback on the final package. |
| dilution_film | 21 performances, original instruments and evidence diagrams, capture and lifecycle tests | Local reference workflow and field routes | Delivered 84 cues, 70-second recording and 126 interrupted routes. Both browsers passed visibility and pause retests. The final take matched eight cues and the separate voice comparison was auditioned. Both engines passed 36 post-discovery checks each. Reopened 18 previous journals three times without a write. Added tests for 96 diagram views and a focused test selector. |
| subject_routes | Pond, connected mechanisms, laboratory and evidence models, review and offline upgrade | Reference lessons and catalog | All 21 missions reviewed. Full atlas, upgrade and mobile checks passed. Checked picker size, landscape rotation and a continuous 11-star journey with byte-identical journals in both browsers. The independent Android Chrome run retained the pin over six reentries and offline reload. |
| Lead | Acceptance evidence, replay after mastery and display of upcoming practice | First integrated build | The temporary workshop preserves earned evidence and any unfinished answer. Discovery now distinguishes the saved run from the independent task. Player `a2eb84304` passed 49 automated commands, both Statistics tours, all 21 studies, offline upgrade, keyboard and narrow-screen checks. `e1f26b839` adds explicit local film posters for WebView. The focused offline upgrade and crossfade tests passed in both engines. `node qa/stem/field-check.cjs --list` describes the focused runner. The gallery remains local on port 45362. |
| Independent reviewers | New local package, optional device and content acceptance | Frozen verified checkpoint | Earlier reviewer objections and the local changes are recorded in [SWARM.md](SWARM.md). No additional outside session has run. Physical Android, human audiovisual review and distribution rights remain open. The owner chose Playwright WebKit evidence and unchanged Safari settings. |

See [Field studies](FIELD.md) for the playable links, local comparison, evidence, transfer logic, rights and restart commands. The earlier queue entries in this log describe the state at those checkpoints. This table supersedes them.

## Mathematics courses · 28 December 2026 · local integration

Continue from c76225a4b in stem/statistics-atlas. The new task supersedes the earlier Statistics-only scope. Preserve all Statistics, field, archived and original records. Use no additional outside reviewers or launcher. Keep Safari settings unchanged. Stop and checkpoint locally, on Desktop and in both vaults at 15% weekly remaining. No deployment during development.

| Owner | Current assignment | Next assignment |
| --- | --- | --- |
| subject_routes | Arithmetic lessons and evidence | Cross-check Geometry then Trigonometry |
| solution_model | Algebra lessons and evidence | Cross-check Arithmetic then Calculus |
| dilution_film | Geometry lessons and evidence | Cross-check Algebra then Linear Algebra |
| Lead | Integrate courses, prerequisites, planet maps, search, voice and research projects | Verify instruction, retry, offline upgrade, journal restoration, low-width controls, performance and Android before promotion |

First preview at learn.html#worlds. See WORLDS.md for shared interfaces. Three 24-activity drafts are on disk. The first Chrome and WebKit layout runs after the touch fixes each checked 65 screens at 320, 390 and 1300 px with nine live planet views. Proof under evidence/world-preview-chromium-L4FPyX and world-preview-webkit-Uq5meq outside the repository. Final projects, independent acceptance, audio checks, updated precache and device checks in progress. Keep course expansion separate from the production manifest until verified.

### First Mathematics candidate · 2b7cf22a59f0

A local integration checkpoint. The three sets each have 18 cities, six capitals, one project and a required defense for Scholar. No change to any prior journal. All 75 films have four timed voice cues. Three silent establishing shots from Flow introduce the research settings. The shots are illustrations. The experiments supply the numerical evidence. Trigonometry, Calculus and Linear Algebra are being authored separately and are excluded from this first frozen candidate.

Both Chrome and WebKit drove all 75 activities and verified exported journals on the Mac. Local proof in evidence/world-journey-chromium-cCiei9 and evidence/world-journey-webkit-xTsN8Q next to the working checkout. An initial offline run found missing byte range handling. A second run with the fixed worker under review-runs/worlds-set1-3wXRgw/evidence/verification-Xq9VIe tested the real upgrade from c76225a4b and two offline restarts. The same fixture passed all 12 installer groups, 42 world tests and three independent checks. Voice verification with the local model environment and qa/stem/world-media.py --takes passed 300 cues. External review, final project wording and Android verification are still pending. No staging, release or production account was contacted for distribution.

### Six Mathematics courses · bfd310926a74 · 28 December

The candidate includes Arithmetic through Linear Algebra. Counts exclude Statistics and the 21 earlier field investigations. Six independent journals, 108 cities, 36 capitals and six institutes with defenses. For goals and reproduction see COURSES.md. The unscored gallery runs separately on loopback at /reels.html. Native smoke test details for the previous three-course build are in worlds-android.md. No six-course APK is implied.

- Browser evidence alongside this checkout under evidence/world-journey-chromium-irUMQl and world-journey-webkit-DoiCCY. All 150 per browser with journal restoration. Measured Mac control p95 0.9 ms in Chrome, 2 ms in WebKit. Median route wait 7 ms and 6 ms, p95 11 ms and 19 ms respectively. These include automation and concurrent work. They are not Android timings.
- Layout evidence in evidence/world-preview-chromium-OZPiCW and world-preview-webkit-e7Ye8g. Each checked 119 screens across three widths, including 18 live rotating planet views. Gallery playback under world-reels-chromium-D4xmTv and world-reels-webkit-xWzNY5. Both completed six full preview/restart cycles without writing to a journal.
- Frozen source under review-runs/worlds-set2-IWsPWI. Passed 84 world tests, independent checks, twelve installation groups and 600 narration cues. The worker upgrade from c76225a4b reused 1,727 files, fetched 183 (19,288,424 bytes) and verified 179 complete media responses, 358 partial responses and 179 invalid ranges, then tested visits across two offline restarts. See evidence/verification-NVHwDX within that run. No changes to Safari settings.

| Assignment | Completed | Current |
| --- | --- | --- |
| subject_routes | Arithmetic, Trigonometry, Discrete Mathematics draft and Linear Algebra cross-check | Numerical Methods |
| solution_model | Algebra, Calculus, Trigonometry cross-check and Android touch run | Differential Equations |
| dilution_film | Geometry, Linear Algebra and second set of institute checks | Real Analysis |
| Lead | First six-course integration, audit, gallery, narration and offline proof | Four further institutes, recordings, independent checks and the combined build |

Open items include coinciding numeric answers across some fresh Arithmetic situations and a few invariant components of multistep Linear Algebra responses. Preserve all previously graded cases during any further variation. The four draft planets are excluded from this snapshot. No remote publication.

### Mathematics · 9ec253b9ae81 · 28 December

Ten new courses now accompany the original Statistics planet and the existing field investigations. Mathematics adds 60 countries with 180 cities, 60 integrated capitals and ten institutes. All have a prediction, a working model, a guided application and transfer. Completing a project requires separate independent evidence for the defense. Every city, capital and institute has a four-part spoken film. The ten silent Flow openings are illustrative only.

- Source candidate in review-runs/worlds-set3-JDKWju outside the repository. No Physics draft in its index. Verified 154 Node tests, separate answer derivations, 12 installer groups and 250 voice recordings against 1,000 cue transcripts. Cross-review corrected a chorded ring label, path scope, three answer disclosures and one comparison point outside a calibration bracket.
- Chromium journey evidence in evidence/world-journey-chromium-XvZbTD and WebKit in world-journey-webkit-32gNYj. Each completed 250 routes, 886 control changes, all new progress restores and legacy checks. Mac median/p95 control times were 0.5/1.1 ms and 1/2 ms, route waits 5/12 ms and 6/19 ms respectively. These measurements exclude physical Android hardware.
- All ten unscored preview reports and defenses in evidence/world-reels-chromium-SygzJ6 and world-reels-webkit-aGdXBy. Re-entry and journal isolation checked. On the course map, the In progress filter is session-only. Portraits are baked from the same meshes and shaders as their interactive versions. The first WebKit layout process stalled at a phone-width full-page capture. Replaced lazy images, added decode checks and bounded captures. Both fresh layout profiles passed all 191 checks with 30 live globes apiece in world-preview-chromium-hRHkSl and world-preview-webkit-BQ4N9p.
- Offline verification under the candidate in evidence/verification-kUrDFP. Of 2,032 cache entries, 1,727 reused and 305 fetched (31,673,730 bytes versus c76225a4b). Checked 283 complete media responses, 566 partial and 283 unsatisfiable ranges, old records and all ten courses across two Chromium restarts.
- Continue with Physics using the same IDs and kit order. dilution_film has Mechanics. solution_model has Thermodynamics then an isolated local Android acceptance build of this snapshot. subject_routes has Electromagnetism. Lead owns the six institutes, voice, imagery, integration and tests. Optics, Relativity and Quantum Mechanics follow. No releases or publishing. Keep a separate worktree and preserve both the historical and Statistics notebooks.

### Physics · 359d0972dc3d · 28 December

Six full Physics courses follow Mathematics. Together these 16 new courses add 96 countries, 288 cities, 96 capitals and 16 research institutes, with 400 distinct local films and 1,600 voice cues. Statistics kept its own 15 countries and achievement notebook. All 21 earlier investigations are present. The last ten-course Android acceptance evidence is documented in mathematics-android.md. The current release candidate is a local browser build.

- Frozen files in the sibling review-runs/worlds-set4-4omovg folder. 240 Node tests, 21 verification scripts and 12 installer groups passed. Independent optics calculations verified the corrected diffraction exercise. Cross-review also flagged a repeatable middle-aperture answer and a constant conclusion on synthetic clock logs. The revised exercises passed all three aperture choices, three return conditions and three model outcomes per report type. Chemistry work is excluded.
- In its evidence folder, verification-e3DMSU and verification-n5ASqA each passed the complete 400-activity run, 16 ungraded project preview cycles, all 15 Statistics countries, search, due review, touch guide, fallback portrait, two-course resume and legacy history. Each checked 299 screens across three widths including 48 live globes. Label sampling across 3,604 frames with 17,509 text elements per engine found no clipped labels or flagged pairwise overlap. Further visual review remains useful.
- Mac measurements from world-journey-chromium-RRVhdr and world-journey-webkit-z60mFq. Control median/p95 in milliseconds for 1,391 changes per engine were 0.6/1.1 and 1/2, with route waits 7/13 and 7/19 respectively. The ten-course CPU-only benchmark in qa/stem/world-score.cjs with two active journals, 6,000 totals and Node 26.13.1 measured 46.76 μs median per header total before caching versus 0.11 μs after. This does not measure full page rendering or Android.
- Chromium verification-NNBHFt upgraded the already populated Mathematics worker. Reused 2,024 files, downloaded 183 (18,987,175 bytes). Verified the ten journals including an earned Scholar defense. The older Statistics-only upgrade path in verification-BZNhVr reused 1,727 and downloaded 480 (50,499,242 bytes). Both checked 439 media files, 878 partial and 439 invalid ranges, 21 real player seeks and two offline restarts. Fixtures are synthetic. No live player data was used or rewritten.
- Active queue for Chemistry. subject_routes owns General and Analytical and independently checks Inorganic. dilution_film owns Organic and Physical and checks General. solution_model owns Inorganic and conceptual Biochemistry and checks Organic. The lead owns research institutes, voice, films, browser and device evidence, cross-course practice and integration. Reuse the frozen index and rerun both historical upgrade paths. Keep the QA-only Android identity isolated and leave the public Android draft alone.

### Chemistry checkpoint · 28 December 2026

The 22 courses include 550 scored activities, 22 research films and 2,200 narration cues. Statistics retains its separate notebook, all 15 countries and the Probability and Likelihood route. New controls enlarge an investigation without resetting it. Both practice forms link to the prior subject. All six Chemistry research films were built locally in Blender.

- Review copy in review-runs/worlds-set5-lYoqd4. Offline worker 732bfc866d3b. All 330 Node tests, 27 independent check scripts and 12 installer groups passed. The final version incorporates the revised Biochemistry assessments. Two further Analytical sentence edits and a new independent Physical Chemistry check are queued for the next build.
- Mac Chromium and Playwright WebKit each completed all 550 routes and 1,892 control changes, 407 views including 66 live globes, 22 unscored research screenings and 15 Statistics countries. The two label audits each examined 4,971 frames and 24,700 text placements. No clipped or flagged overlapping labels. The harness spaces rapid WebKit route changes to avoid its navigation throttle and verifies each destination. Checked 320-pixel diagram enlargement, rotation, return focus and journal isolation.
- Mac median/p95 route waits were 7/13 ms in Chromium and 7/20 ms in WebKit. Control changes measured 0.6/1 ms and 1/2 ms respectively. See evidence/verification-bTDfZ8 and verification-J6ZkAj in the review copy. Emulator acceptance remains separate.
- Chromium offline upgrades from Physics and baseline Statistics respectively reused 2,199 and 1,726 files and downloaded 26,349,952 and 76,644,501 bytes. Each exercised 595 media files with full and partial reads and invalid ranges, 21 seeks, historical saves and two offline restarts. The Physics path retained 16 course journals including a defended project. See verification-ykK0gV and verification-wtPHZ6.
- Next queue for Biology. subject_routes handles Cell Biology and Microbiology, dilution_film handles Genetics and Anatomy, solution_model handles Evolution and Ecology. The lead integrates, checks the Android Chemistry candidate, produces the six institute projects, movies and voice, and verifies content, progression and upgrade paths. Use fictional datasets and published observations. Keep the public Android release in draft.

### Biology checkpoint · 28 December 2026

The full course set now contains 28 planets alongside the separate Statistics planet. There are 700 recorded activities across the 28, with 2,800 timed cues, 28 original or Flow establishing films and 28 research defenses. Each of the six new Biology films is rendered locally in Blender. Flow provided three visual references. Chrome timed out on those exports. Automatic approval review blocked a later return to Flow following an unrelated sign-in redirect. No further browser access or account changes were attempted.

- Candidate in review-runs/worlds-set6-1OPWEC. Worker 5d2772572cad, 2,555 entries. All 425 Node tests, 34 check scripts and 12 installer groups passed. The revised Microbiology project produces 138 distinct advanced answer sets across its first 256 records. Separate checks cover all six Biology institutes. The Chemistry emulator findings and the moving-button fix are in chemistry-android.md.
- Both engines completed all 700 routes with 2,376 changes and restored course records. Measured under concurrent voice and graphics rendering on the Mac, Chromium control median/p95 was 1/1.8 ms and WebKit was 2/4 ms. Route waits were 10/23 ms and 10/28 ms. These are local browser values. See evidence/world-journey-chromium-nQlmGf and evidence/world-journey-webkit-aXdxcZ. Label checks in both engines covered 6,340 frames and 32,150 text placements each without flagged collisions or clipped text.
- Journal check against prior source worlds-set5-lYoqd4 verified replays for all 550 older activities with unchanged scores and round order. A separate 16,800-round check across 700 current activities produced 459 alternate case assignments with no adjacent duplicate answer sets. Review histories retain the assigned case identity. The original Geometry generator remains available for old events.
- Chromium upgrade evidence in verification-uTBkTR reused 2,372 Chemistry files and downloaded 183 (24,956,088 bytes). verification-84sOjq reused 1,726 Statistics-era files and fetched 829 (101,124,551 bytes). Each verified 751 complete files, twice as many range reads, invalid ranges, 21 real offline seeks, journals and two offline restarts. The upgrade from Chemistry retained 22 course journals and a Scholar defense.
- Next queue. Verify the fixed control position on the separate offline Android app. subject_routes covers Plant Anatomy, Plant Reproduction and Python. dilution_film covers Plant Physiology, Plant Ecology and Java. solution_model covers Plant Taxonomy and JavaScript. The lead covers experiments, films, review, accessibility, local packaging and integration. Botany and Computer Science drafts are kept outside the candidate.
- Final verification-lNhuDQ and verification-A2NDpy each checked 515 screens including 84 live globes, all 28 previews, Statistics country routes, diagram enlargement, stable touch targets and notebook return. Android retest of Apply remains separate.

## 2026-12-28 · Botany checkpoint

Status · Five complete courses, with all 30 countries, 90 city lessons, 30 capitals and five research institutes. Together 33 planet courses have 825 activities, 3,300 timed phrases and 33 local opening shots. Statistics remains a separate 15-country planet. The five new shots are original Blender work. No subscription, publication or remote push.

- Local candidate `review-runs/worlds-set7-IyI17o`, worker `3645ae923888` with 2,700 entries. 513 Node tests, 37 check scripts and 12 installer groups passed. All 700 synthetic single-activity journals created by the previous version passed replay. Across 19,800 case checks there were no repeated adjacent answer sets. One balanced-flow prompt required explicit quantities. Rechecked independently. The river project now uses 256 distinct maps per stage.
- `verification-KNmmRv` reused 2,549 files and transferred 151 changed or new entries (23,652,863 bytes). The test checked all 28 previous course records, two offline restarts, 881 offline media responses plus byte ranges and the pinned field notebook. `verification-n0AeRI` exercised the older Statistics upgrade. Browser tests used isolated synthetic state.
- `world-journey-chromium-gfnTCq` and `world-journey-webkit-MqSjqc` each completed 825 routes, 2,772 control changes and 605 screen checks in the companion preview tests, including 99 live globes per browser. Control median/p95 in milliseconds was 0.7/1.2 in Chrome and 2/3 in WebKit. Route waits were 6/12 and 7/22. These are local browser observations during other background work, not physical Android performance.
- The earlier emulator check and the Cell Biology inspection correction are in `biology-android.md`. Retest the corrected first frame in the next local Android package. Keep Safari settings unchanged.
- Next queue · Computer Science. subject_routes owns Python, C++ and Databases. dilution_film owns Java, R and Data Structures. solution_model owns JavaScript, SQL, Algorithms and Scientific Computing. Lead owns research institutes, films, Mira tracks, viewer, saves and release QA. Independent source and answer checks precede the next candidate.
- Both suites verification-M14ovh and verification-eaDfmM passed all eight checks. Each browser examined 38,686 labels in 7,477 frames with zero clipping flags. All 33 research movies passed playback, seek, voice, restart and exit checks.

### Android follow-up · Botany

- Resolved a 574-pixel repeated tile covering the controls in two workshops. The first sky experiment still failed. Painting the active illustration separately passed on two cold launches. Also grouped the full Atlas heading with its subject. See [before and after evidence](botany-android.md).
- `worlds-set71-YHpjPq` has the same game worker `6c547a932520` as the isolated Android proof. Both browsers passed enlargement, touch, labels, journal return and film screening. 513 tests, 37 check scripts, 12 installer groups and 825 prior journal replays passed. Of 2,700 offline entries only two changed, 121,990 bytes. The 33 existing course journals carried over across two browser restarts. QA branches are separate from player development.

## 2026-12-28 · Computer Science checkpoint

Ten planet courses add 60 countries, 180 cities, 60 capitals and 10 research institutes. Together 43 courses offer 1,075 activities. Statistics remains a separate 15-country planet. The offline media inspection matched 4,300 spoken cues with the authored text, prior hashes and local takes, and decoded 43 original silent project openers. See [the project notes](COURSES.md#computer-science).

- `review-runs/worlds-set81-OsPhMw` uses worker `27f4ed3d9f85` with 2,990 entries. All 667 Node cases, 39 independent scripts and 12 installer groups passed. The compatibility check used 825 prior single-activity journals and 25,800 current rounds with no consecutive key repeats. The two new research scripts solved 30,720 assessment items and 922 settings, including 1,560 SQLite reports and 1,084 alternative orbital integrations.
- The first candidate `worlds-set8-urWBKZ` exposed a short R back link at all three widths in both engines. At 320 and 390 pixels, the original hit area was 18.28 × 44. At 1,300 it was 19.42 × 44. Both engines measured 44 × 44 after the correction and accepted an outer-edge tap. Compare `review-runs/r-back-chromium-qHT7f8` and `review-runs/r-back-webkit-MevbJ4`. The preview test now enforces the larger minimum.
- `verification-BaCLtA` reused 2,695 cached files from Botany and transferred 45,421,223 bytes. `verification-BX3rEd` reused 1,726 Statistics-era files and transferred 169,431,520 bytes. Both offline upgrades checked 1,141 media files, byte ranges, invalid ranges, saved work and two browser restarts.
- `verification-KBb930` and `verification-MEUKCN` each exercised 785 screens including 129 live globes. Across 1,075 routes each, Chrome median/p95 waits were 7/15 ms and WebKit 7/24 ms. For 3,542 control changes each, median/p95 was 0.7/1.2 and 2/3 ms respectively. This measures the local test harness during concurrent rendering and verification, separate from a physical device or installed Safari.
- Next queue · Artificial Intelligence. Search and Planning plus Computer Vision by dilution_film, Machine Learning plus Natural Language Processing by subject_routes, Neural Networks plus Reinforcement Learning by solution_model. Advance independently into Neuroscience. Lead integrates research projects, films, speech, navigation, offline evidence, Android and final review. Preserve local-only operation and historical journal keys.
- Both browsers passed all eight suites. Each measured 62,815 labels in 9,761 frames with no clips or overlaps flagged, and passed playback, seeking, voice, restart and exit checks on all 43 projects.

## 2026-12-28 · Artificial Intelligence checkpoint

Six courses add 36 countries, 108 city studies, 36 capitals and six research institutes. The atlas now has 49 courses and 1,225 activities alongside Statistics. Verified media totals 4,900 cues and 49 original opening films. See [the six research designs](COURSES.md#artificial-intelligence) and [Computer Science Android evidence](computing-android.md).

- `review-runs/worlds-set9-2fHu1x` uses worker `a5a2bc12163a` with 3,164 entries. All 764 Node cases, 40 independent check scripts, and 12 installer groups passed. Journal replay covered all 1,075 older activities. The 29,400-round check found zero adjacent answer-key repeats. Independent AI research checks covered 18,432 answers and 167 control states.
- `verification-0navw3` reused 2,986 Computer Science files and fetched 178 files (30,960,069 bytes). `verification-8mTm9X` transferred 199,961,707 bytes from the old baseline. Both verified 1,297 whole-file responses plus ranges, the earlier field notebook and two offline restarts. All 43 previous planet journals were present after upgrade.
- `verification-RNSwr6` and `verification-KJxgPU` each visited 893 screens, 147 live globes and 1,225 routes. Across 3,973 changes each, control median/p95 in milliseconds was 0.7/1 for Chrome and 2/2 for WebKit. Corresponding route waits were 7/12 and 7/22 on the development Mac. These runs use private profiles with synthetic records.
- Next queue · Neuroscience then Astronomy and Engineering. dilution_film owns Neuroanatomy and Cognitive Neuroscience, subject_routes owns Cellular Neuroscience, solution_model owns Computational Neuroscience. Lead owns institutes, recorded tracks, local 3D films, staging, integration and replay. A new independent snapshot utility has passed initial Git checks, including reuse of 9,038 unchanged files.
- Both browser suites passed all eight checks, including 73,460 labels across 11,125 frames with no clip or overlap flags and all 49 research previews.

## 2026-12-28 · Neuroscience checkpoint

Four courses add 24 countries, 72 city studies, 24 capitals and four institutes. The atlas now has 53 courses and 1,325 activities alongside Statistics. Media totals are 5,300 cues and 53 original opening films. See [research designs](COURSES.md#neuroscience) and [review builds](review-builds.md).

- `review-runs/worlds-set10-VGRjpd` uses worker `ec004538840c` with 3,280 entries. All 817 Node tests, 41 independent check scripts, and 12 installer groups passed. Journal replay covered all 1,225 older activities. The 31,800-round check found zero adjacent answer-key repeats. Separate neuroscience checks covered 12,288 answers and 85 settings.
- `verification-ShHvHS` reused 3,160 files and fetched 120 files (15,893,279 bytes). `verification-gMnl2G` transferred 215,373,373 bytes from the historic baseline. Both checked 1,401 whole responses, partial and invalid ranges, notebooks and two offline restarts. All 49 previous course journals survived.
- `verification-sWn1mP` and `verification-CC0D68` each covered 965 screens, 159 live globes and 1,325 routes. For 4,262 control changes each, median/p95 on the development Mac was 0.6/1 ms in Chrome and 2/2 ms in WebKit. Route waits were 7/12 and 7/21 ms. Both inspected 78,889 labels with no clipping.
- The old 90-click navigation test stopped at 2,934 of 2,954 results in both browsers. `worlds-set101-SGdEYL` changes only that test, preserves the byte-identical worker and asserts each page makes progress. Navigation reruns `verification-ydWkwh` and `verification-tzxqYa` reached all 2,954 unique links on desktop and touch, preserving the earlier journals. Installer and independent scripts passed again.
- Initial snapshot cloned 9,027 files and wrote 139 others. Selective evidence used 315 MiB and the navigation rerun 35 MiB. The preceding full-image set occupied 1.3 GiB. These are observed folder sizes for different workloads.
- Next · Astronomy, incremental search rendering, then Engineering. Lead owns integration, project films and verification. Agents cover Aerospace, Biomedical Engineering and Geology.

## 2026-12-28 · Astronomy and incremental search

Four courses add 24 countries, 72 city studies, 24 capitals and four institutes. The atlas contains 57 courses and 1,425 activities alongside Statistics. Media totals are 5,700 cues and 57 original opening films. See [Astronomy](COURSES.md#astronomy).

- `review-runs/worlds-set11-5yeIM3` uses worker `9a43bd4b72e2` with 3,396 entries. All 903 Node tests, 42 independent check scripts and 12 installer groups passed. The 34,200-round check found no adjacent answer-key repeats and compared the previous 1,325 activities. Separate astronomy checks covered 12,288 answers and 171 settings.
- `verification-AIuNXN` reused 3,275 files and fetched 121 (18,888,585 bytes). `verification-Z1ByuD` transferred 233,720,312 bytes from the historic baseline. Both verified 1,505 whole files plus partial and invalid ranges, field notes and two offline restarts. All 53 earlier course journals survived.
- `verification-TkMbbd` and `verification-cp2OI8` each covered 1,037 screens, 171 live globes and 1,425 routes. For 4,536 control changes each, median/p95 on the development Mac was 0.7/1.1 ms in Chrome and 2/3 ms in WebKit. Route waits were 7/12 and 7/23 ms.
- Search now appends only newly requested rows, preserving focus targets and saved filters. `qa/stem/search-pages.cjs` substitutes the previous `cosmos.js` under `STEM_COMPARE_SHELL` and compares every link and label at 360 × 740 in prior/new/new/prior order. Both versions returned the same 3,054 results, 94 more pages per pass. Timing includes synchronous layout. Chrome median per click moved from 25.1–25.8 ms to 1.2–1.3 ms, WebKit from 58–59 ms to 17 ms. See `review-runs/search-compare-astro`. These are desktop engine measurements with synthetic profiles.
- Next · Engineering and touch sign control. Agents are authoring Oceanography, Meteorology and Environmental Science while lead checks the research projects and builds the opening films. Geology has completed independent checks.

## 2026-12-28 · Engineering and startup recovery

Six courses add 36 countries, 108 city studies, 36 capitals and six institutes. With 63 courses and 1,575 activities alongside Statistics, 64 of 86 planets now have playable courses. The media check verified 6,300 spoken cues and 63 original opening films. See [Engineering](COURSES.md#engineering).

- The content run `review-runs/worlds-set12-bUpd07` (initial worker `84754f85e2c9`) covered 1,145 screens, 189 globes, 63 previews, 1,575 routes and 4,979 input changes in each browser. Median/p95 control delays were 0.7/1.2 ms in Chrome and 2/3 ms in WebKit. Route waits were 7/15 and 8/26 ms on this Mac. Use `verification-gdyHpo` and `verification-zkmxDl`. Independent project verification tested 18,432 answers and 168 settings.
- Earlier offline replays intermittently lost a script request, initially the notebook then Statistics UI. A strict mode syntax error in the first retry patch was corrected and led to the new shell parser test. The final shell retries failed local scripts once before mounting and shows a manual retry if still incomplete. The underlying aborted requests remain observable. See `worlds-set124-VrutoQ`, worker `ba6abca34aa7` (3,570 entries). This is the final reviewed snapshot. It ran 1,000 Node tests, 43 independent scripts, 12 installer groups, and 37,800 history rounds without adjacent repeats. Journal comparison covered the prior 1,425 activities.
- `verification-9HDh1c` and `verification-PpAFiU` verified normal navigation, restored selection, a simultaneous interruption of the notebook, Statistics and a Genesis lab, persistent failure, manual recovery and unchanged progress. The 320 px signed displacement answer of −2 m was accepted and restored. A control is present on every numeric workshop question, independent of the answer.
- `verification-nQ0eCX` reused 3,388 Astronomy files and fetched 182 (29,034,589 bytes). `verification-l421XU` transferred 262,133,409 bytes from the historic baseline. Both passed all 1,661 media checks including ranges and two offline restarts. All 57 previous course journals survived. Chrome recorded an interrupted Anatomy or Statistics Tools request on each path. Both runs completed without uncaught page errors. Continue watching script reliability. The full journey timings above are from before the shell recovery patch.
- Next · Earth Science. Agents cover Data Visualization, Predictive Analytics and Perception. Data Collection, Statistical Modeling and Big Data have separate masters and remain outside this build.

## 2026-12-28 · Earth Science and an offline Android check

Geology, Meteorology, Oceanography and Environmental Science bring the total to 68 of 86 playable planets including Statistics. The 67 courses alongside Statistics now have 1,675 activities, 6,700 spoken cues and 67 original opening films. Each new course has six countries, eighteen city studies, six capitals and one institute investigation. See [Earth Science](COURSES.md#earth-science) for evidence and limits of the models.

- Worker `026bb266e285` in `review-runs/worlds-set13-k8VTIW` passed 1,053 Node tests, 44 independent checks and 12 installer groups. The previous 1,575 journals were checked against the new set and 40,200 rotation rounds produced zero adjacent repeats.
- Chromium and WebKit each covered 1,217 views, 201 live globes and 67 film previews. The label checks recorded zero clips in 96,038 labels each. All three partitions per engine reconciled exactly once across 1,675 routes and 5,277 control changes. Median/p95 times on the development Mac were 10/27 ms for route waits and 0.9/1.5 ms for controls in Chromium, 10/28 and 2/4 ms in WebKit. These are synthetic browser measurements. See `verification-ulet07` and `verification-bviqeS` plus the six journey logs.
- Offline upgrades `verification-g28JEa` and `verification-r8yp9E` passed 1,765 whole-file and range checks and two offline restarts each. The upgrade from Engineering reused 3,567 files, fetched 119 (15,404,575 bytes) and restored all 63 course journals including a defended Scholar project. The historical path transferred 276,956,084 bytes. Both reported zero uncaught page errors. Some requests still aborted during navigation, including the engine and Statistics tools. Investigate before release.
- Separately, the Engineering snapshot `ba6abca34aa7` ran in an offline API 36 Android emulator with a private app ID, zero permissions and 5,164 assets. Touch search filtered to Engineering (320 lessons) and opened The repeating mark. Activity Manager recorded 2,106 ms on first launch and 360 ms on a cold relaunch to the intro. These are launch events, not interaction readiness. Evidence in `android-check/engineering_touch_w28qtlzz`, images 006–008. The private emulator and dedicated server were stopped. Physical Android and owner listening checks remain outstanding.
- Next · integrate Data Science, then remaining roster in order. Keep unreviewed modules out of the playable registry. Statistics, classic saves and legacy achievements keep their independent paths.

## 2026-12-28 · Web release with 68 playable planets

Owner requested a web release with the other 18 marked Coming soon and locked. The release builds on `2bd0507`. The local development checkpoint for the remaining courses stays separate. Android signing and release are unchanged.

- `CourseCatalog` and the Statistics ID determine availability. The other 18 syllabus entries have noninteractive cards. Their deep links, countries, capital assessments, institutes, journals and five standalone field-study routes are locked. Saved achievements, historical field notes and export remain available. Release a new planet by integrating its full course and moving the reviewed catalog boundary in `tools/stem/world-catalog.cjs`.
- Chromium and WebKit each passed `qa/stem/release-locks.cjs` for all 18 planets and 149 direct routes using synthetic progress. Both passed navigation, retained search, signed controls, script recovery, 16 active field journeys, 320 px layout and prior course returns. The full Node STEM suite passed 1,176 tests with `STEM_ORACLE_R=1`.
- Offline version `cdb9d1ecf76f`. Chromium upgraded the previous 68-planet candidate, checked 1,765 full media files and ranges, kept 67 course journals and earlier saves, and reopened twice offline. Intermittent canceled requests during navigation remain observable. Physical Android and manual accessibility checks are separate.
- The standalone Pages workflow stages 3,706 files including all 3,686 offline entries. The 1,574 classic on-demand M4As use the original portfolio player’s voice directory. At publication the two source voice trees matched exactly. Preserve that directory and verify it before any future changes there. Android retains its local recordings.
