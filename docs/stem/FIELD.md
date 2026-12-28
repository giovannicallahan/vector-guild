# Field studies · linked cinematics in Genesis

[Play Before sunrise](http://127.0.0.1:45358/learn.html#field/M19) · [Browse 21 studies](http://127.0.0.1:45358/learn.html#field) · [Compare pictures and sound](http://127.0.0.1:45362/) · [Continue Statistics](http://127.0.0.1:45358/learn.html#statistics)

## Play and resume

On this Mac, use the same port and browser for a continuing profile. The ports have separate browser storage. A fresh profile opens the introduction from the root URL. If you used the earlier [Statistics preview](http://127.0.0.1:45354/learn.html#statistics), stay on 45354 for that notebook. **Replay intro** on the map lets returning players revisit the bridge. The comparison page contains static results from disposable test profiles. Its direct video links open local recordings.

The stable route begins with Mathematics, Statistics, Foundations, Frequency Tables and a telescope log. In the map choose Biology, the Cell Biology field studies, Energy accounts, then **Before sunrise**. Continue to **Same average, different dawn** and return to Variability in Statistics. The country has a reciprocal link outside the diagnostic. Every universe offers an explanatory story, a named planet, a country and a city. The 21 studies cover 20 distinct cities in 20 countries on 17 planets. Two missions address different skills at the same gear city. The reference catalog remains 15 universes, 86 planets, 525 countries and 1,621 cities. Only Statistics has been built out across its complete curriculum.

For the cross-disciplinary route, start with the two ponds. Continue through shared bandwidth, rooting evidence, optical paths, gear contacts and a transit. **A planet in the light** connects the telescope view to area ratios and a Python trace. Mark samples in the ten-reading log and compare the starts of dim runs with every dim sample. The remaining twelve studies extend the same pattern to the other fields. Search includes all 1,608 previous active destinations plus 21 field studies. Retired content stays out of search.

## What earns credit

Each observatory has a 16-second, four-cue spoken introduction, pause, replay, scrubbing, stills, transcript and reduced-motion state. The prediction, rationale and confidence are unscored. Readings come from deterministic code. Learners adjust a model, compare observations and try an application. A hint or incorrect answer requires correction followed by a new independent case. The first independent success earns a field discovery. Follow-up practice starts after one day and independent recall schedules 3, 7, 14 and then 30 days. A supported attempt never increments the recall counter.

The journal uses `mira-fields-v1` and a separate action stream for each canonical city, mission and revision. The importer replays the stream against the lesson rules, accepts compatible extensions and refuses divergent histories. An older backup cannot erase newer work. The notebook exposes export, import, evidence and review status. Existing Statistics mastery, diagnostic history, legacy achievements and archived progress remain separate. Use the original notebooks for those backups. Each study can be opened independently. A field star cannot unlock a Statistics capital or confer Scholar status.

## Assets and review

The 51-file reference kit was extracted into `CosmosSTEM/Handoff-20261227` outside both repositories. Its SHA-256 is `e481474635310b3b1450ef626065c2da57bb7b437be79226b4d228372922e2ab`. The curriculum matched the earlier reference. Both validators passed. The implementation refers to all 21 lesson briefs, 70 supplied observation records, the Lesson Studio and both interactive demonstrations. Both teaching MP4s were inspected as shot references. The 70 records are editorial references, not a claim of having watched 70 full external videos.

- [Models, answer checks and limitations](field-review.md) and [gear, weather and network reasoning](field-systems.md)
- [Pond science](field-pond.md), [3D scene and fallback](pond-scene.md), [subjects and experiments](field-laboratory.md) and [laboratory visuals](field-laboratory-visuals.md)
- [Connected mechanisms](field-mechanisms.md), [gear and transit geometry](field-mechanics.md), [optics, sharing and botany](field-instruments.md) and [evidence drawings](field-evidence-visuals.md)
- [Mira’s reference-matched audio](field-voice.md), [silent Flow shots](field-footage.md), [earlier voice restoration](RESTORATION.md) and [Statistics fixes](SWARM.md)

The two previous independent reviewers requested changes to the earlier Statistics candidate. These local checks and a local review package do not constitute external acceptance. No further outside review was submitted. Keep the Android release in draft pending real-device validation, review and resolution of the reported problems. Device testing must include Chrome on a physical Android device, the installed app, native Safari, VoiceOver or TalkBack and human audio and visual review. Confirm distribution rights before a release.

## Check a change without rebuilding the app

Use `node qa/stem/field-check.cjs --list` for available areas. The default is a preview. Give it one or more area names or changed paths relative to the repository. Overlapping checks run once per engine. Unrecognized paths stop the selection so the owner can choose the relevant tests.

```sh
node qa/stem/field-check.cjs pond game/stem/field/studio.css
node qa/stem/field-check.cjs --run journal pond
node qa/stem/field-check.cjs --run --engine both pond
node qa/stem/field-check.cjs --run --engine both poster game/sw.js
```

Without an engine or `STEM_ENGINE`, a run executes only the Node checks and displays browser checks as previews. Set `PLAYWRIGHT_PATH` for Chrome and optionally `WEBKIT_PLAYWRIGHT_PATH` for a different local WebKit driver. The focused pond route covers the two connected studies. The entry test uses seven links per mode. The `offline` area uses the prior Statistics checkout specified below. The `comparison` area uses the local gallery.

Use one integrated pass at the milestone. The selector prints the remaining checks, which include the complete 21-study journey, the Statistics tour, offline migration, the mobile app, performance and audiovisual review. Keep measurements tied to the tested build. If a file shipped in the app changes, package the corrected revision and rerun the affected routes. Documentation and test-only edits do not change the installed app.

## Reproduce the local preview

From `CosmosSTEM/source` on this Mac, start only the listeners that are no longer running. The game and gallery are restricted to IPv4 loopback. The gallery is also available directly from `../Mira-Field-Review-0c07e5abc723/index.html`. Its screenshots and recordings are independent of the editing worktree.

```sh
node -e "require('./qa/preview-site.js')(45358).then(s=>console.log(s.url))"
node qa/stem/field-review.cjs serve ../Mira-Field-Review-0c07e5abc723
```

Run the tests from the same source folder with a compatible local Playwright install in `PLAYWRIGHT_PATH`. Use installed Chrome and set `STEM_ENGINE=webkit` with the corresponding local WebKit driver for the second pass. The upgrade case expects the previous unmodified review checkout in `STEM_SWARM_PATH`. Each run creates a new profile and evidence folder. Leave original game profiles out of these tests.

```sh
node tools/build-sw.js --check
for file in qa/stem/field-*.test.js; do node "$file" || exit 1; done
node qa/stem/field-journey.cjs
node qa/stem/field-atlas.cjs
node qa/stem/field-entry.cjs
node qa/stem/field-bridge.cjs
node qa/stem/field-access.cjs
node qa/stem/field-landscape.cjs
node qa/stem/field-labels.cjs
node qa/stem/field-revisit.cjs
node qa/stem/field-upgrade.cjs
node qa/stem/field-occlusion.cjs
node qa/stem/field-review-test.cjs
```

## Local acceptance candidate

The current player is `e1f26b839` with 1,736 offline resources at version `b85fde77fdef`. The last change is confined to the two local film posters, their assignment in the player, and the cache index. It addresses the large placeholder shown by Android WebView before a learner presses Play. See [source and reproduction](field-footage.md).

The recorded player `a2eb84304` contains the restored workshop, separate labels for a pinned experiment and a fresh field case, and 1,734 offline resources at version `0c07e5abc723`. After earning a discovery, use **Revisit workshop** to try a new run. The saved experiment and any partially answered challenge stay intact. The discovery page also shows when the next review is due.

The [70-second recording](http://127.0.0.1:45362/Field.mp4) follows the first study through independent transfer and the second through the workshop. In the first pond, the reference reading falls from 8 to 4 mg/L. Halving the rate leaves 6 mg/L. In a separate case, a second pond starts at 7 mg/L and loses 0.5 mg/L four times, leaving 5 mg/L. On the next investigation, both records average 6 mg/L but their ranges are 4 and 2 mg/L. The screenshots, [private voice comparison](http://127.0.0.1:45362/#sound) and the two earlier Frequency Tables films are for local listening and visual review only.

The following paths are under `../evidence/` unless stated otherwise. The browser results use desktop Chrome and Playwright WebKit with synthetic records.

| Check | Observations | Record |
| --- | --- | --- |
| Full path from the introduction | Both runs followed map links, completed Foundations and Frequency Tables, earned the two field discoveries, then returned to Statistics. All 33 score checks passed per engine. Variability still required Descriptive Statistics. The 11,335-byte Statistics and 1,280-byte field journals remained byte-identical on reload. | field-bridge-chromium-4laeth and field-bridge-webkit-dPgYe5, each with 23 screenshots |
| All studies | Completed the forms and independent cases for all 21, including a retry with fresh evidence. Both views distinguish the saved workshop from the transfer case. | field-journey-chromium-Fi1GYI and field-journey-webkit-ycpY6D |
| Statistics and access | 105 city lessons, 15 capitals and 120 stars with a simulated review. Each engine passed 63 access checks and 182 landscape checks. | field-regressions-90sTSa, field-regressions-GbuZqI, field-regressions-jNosSC and [test details](field-access.md) |
| Diagram reading | At 4 seconds the text signals fading light. The daytime badge identifies photosynthesis. Night removes that input, while the respiration label stays visible. All 100 Biology transfer explanations end with the calculated amount. Both browsers passed four scene states at six widths at ordinary and double text size, 96 checks in total. | pond-labels-yySSlL, pond-labels-chromium-OYyeI1, pond-labels-webkit-nwJkVJ |
| Revisit | 36 checks per engine across a completed study and a suspended challenge. The original pin, error, unfinished form and answers survived. | field-revisit-PI4RpP and field-revisit-5OSAqb |
| Entry and navigation | 60 direct entries, 21 routes and 1,706 visible controls per engine. A WebKit stall occurred under Playwright request interception. With native local requests, the extended test passed 125 consecutive entries. No game timeout was increased. | [Entry diagnostics](field-entry.md) |
| Upgrade from `a7030cb14` | Each engine reused 1,683 assets and transferred 51 totaling 6,380,743 bytes. All 21 lessons played and sought offline. Across 23 files each engine passed 46 partial and 23 invalid range checks. Offline restart took 431 ms on Chrome and 551 ms on WebKit. | field-upgrade-chromium-1EhOi8 and field-upgrade-webkit-IvptTh |
| Poster update from `a7030cb14` | With the server stopped, each browser decoded both local 1280 × 720 posters, sought all 21 films and restored the original and new journals. Each reused 1,683 cached files and fetched 53 totaling 6,554,028 bytes. Reopen took 368 ms and 496 ms. Both engines passed crossfades, seeking and covered-rendering checks. | field-regressions-9gh7hL, field-upgrade-chromium-CPryUm, field-upgrade-webkit-POe8H1 |
| Previous field records | Opened 18 synthetic journals from `2a9f321b3` three times each. No writes, reward changes or altered saved bytes. The comparison retained all 1,300 answer keys and option orders over 400 transfer and review cases. Only the 100 revised explanations differed. | field-v1-compat-5AudMc |
| Automated checks | All 49 commands passed, including 306 comparisons against R across nine runs. | field-release-check-8c0Qny and research-r-KKJPN8 |
| Capture | 70.17 s at 1440 × 1060. All eight spoken cues matched. Observed caption changes followed by 41–66 ms. Loudness measured −17.1 LUFS with a −1.6 dB true peak. Screenshot collection held some frames up to 0.20 s while audio kept playing. | field-film-EsZqdZ, 18 stills, take.json and sync.json |
| Private gallery | Five recordings, two silent Flow shots, eight chapter buttons, no overlapping playback, transcripts and all images checked at 320, 390 and 1,320 CSS pixels. | field-gallery-chromium-ilJ9Zo and field-gallery-webkit-JE0eNH |

The Chrome keyboard test on a damaged save once timed out opening a second file picker. The test now keeps chooser observation active across attempts, verifies which file input received the selection and waits for feedback or the cancellation dialog. The first test-only revision omitted the storage-denied case from its event counter. The corrected keyboard suite passed all 63 checks on each engine. No application permission or save handling changed. See `field-access-chromium-qNCP5a` and `field-access-webkit-U15k48`.

The [earlier lifecycle test](field-stress.md) interrupted 126 visits across two layouts. No active field renderer or sourced media remained on exit. Heap use after warm-up to the last sample rose by 0.42 MiB on desktop and 0.52 MiB in the phone layout. The instrumentation covers three circuits per layout. A longer session could behave differently.

The [Android report](field-android.md) separates the emulator measurements from the final [standalone QA APK](../../../android-check/builds/field-visual-plain-g_ten2fs/Miras-Cosmos-Field-Studies-Local-QA-b85fde77fdef.apk). The package uses its own ID and storage. Its 3,330 assets match the release file list for the local player. Five tracked development previews are excluded by Gradle. Earlier WebView tests measured a cold restart to a pinned workshop at 52.08 seconds. Moving the static mountain mask to a software canvas reduced that to 1.62 and 1.64 seconds in two runs. The later landscape run dropped 4 of 96 frames. No physical phone timing is inferred.

The [Android Chrome check](field-chrome.md) ran separately on a private Android 16 emulator. Chrome 133 played the opening footage, accepted ten touch events and restored the pinned pond record with the server stopped. On worker `56a88974103a`, the first 2.1 seconds reported 55 video frames and zero drops. This measurement covers the beginning of one film. Android also reported a 592 ms native cold start for the standalone `0c07e5abc723` app. The installed package matched the verified archive.

The isolated Safari 27.2 test stopped before loading the game because Safari declined WebDriver automation. The owner chose to keep Safari settings unchanged and use WebKit evidence. The same sequence passed in isolated WebKit at three desktop sizes in the earlier smoke run `smoke-webkit-6XxNQa`. See `safari-field-o94tvv5v/report.json`. The test entry point is `python3 -B qa/stem/safari-field.py`.

## Android and local review evidence

The offline route on `0c07e5abc723` used native touches in the uninstrumented app. After the first cold restart it restored the probe, chart and 4 mg/L pin. After completing both independent transfers the second restart restored two discoveries. The earlier placeholder, recovered observation, first discovery, second discovery and returned list appear in `../android-check/evidence/plain-touch-a2eb843-mgstfcbs/` as `004.png`, `015.png`, `029.png`, `039.png` and `040.png`.

The focused runner passed all nine selection tests. Its run on the poster version passed seven pond model tests, 48 label checks per engine and both discoveries with old slots preserved in each engine. See `field-focus-Q0df3H/focus.log`. The final packaged assets and DEX were independently compared before the follow-up WebView test. In the emulator, the installed base APK matched the new archive, SHA-256 `8dd8d9f6f9bd90edd792aac1bd02edd18b66bd3dd9c75120e990c6c565eba9c3`. ADB measured a 327 ms cold activity launch in this run. This clocks the native activity only. In `../android-check/evidence/plain-touch-e1f26b8-74pg69bp/`, the first frame now shows the pond and reeds (`002.png`), a tap advances the clock (`003.png`) and the drawn cutaway appears (`004.png`).

On the private Android Chrome fixture, repeated returns and longer idle samples of `0c07e5abc723` reduced renderer PSS from 360,360 KiB just after cache activation to 230,313 KiB in the last reading. The JavaScript heap and DOM counts rose over the short run. [The browser report](field-chrome.md) documents why these observations do not settle long-session memory behavior.

The local review package is generated from a named commit with `python3 -B qa/stem/review-pack.py field-studies <revision>` followed by relative evidence paths. It is held under `../reviews/field-studies-<first nine commit characters>/`. It contains the corresponding game, test sources and selected synthetic screenshots. Browser profiles, signing keys and the private voice comparison are excluded. A package is for inspection only. The owner has not authorized another external reviewer session.

## Earlier checkpoints and measurements

The first integrated player is `2a9f321b3`, offline version `9b72783c7ca6`. The following work corrected the Android first draw, occlusion and file-picker checks in `42881bb48`, version `071f9fc5e95e`. Evidence folders below are relative to `../evidence/`. The 70.17-second, 1440 × 1060 capture `field-film-BIgoap/Field.mp4` shows the first integrated build, the M19 discovery and the second workshop through **Ready to apply**. The full assessments are tested separately. All eight sampled spoken cues matched the source performances. Caption observations were 7–49 ms from the expected boundaries. These are recorded desktop results.

| Scope | Observed result | Local evidence |
| --- | --- | --- |
| Provided teaching demos | All three suites ran in both engines | teaching-reference-chromium-RAiJ1g, teaching-reference-webkit-7gg4Dr |
| Automated suites | 49 commands, including 306 independent R comparisons | field-final-fJzMSQ |
| All 21 discoveries | Both engines completed the actual forms, including a correction, fresh evidence and reload | field-journey-chromium-jrK4NV, field-journey-webkit-R7oVwt |
| Phone-width routes | 21 paths, 126 queries, 14 deep links, 1,706 controls per engine at 320 CSS pixels | field-atlas-chromium-320-91MBOk, field-atlas-webkit-320-RD5Ho2 |
| Statistics | 105 cities and 15 capitals, including a fictional research review and 120 stars | field-regressions-4UiaLY, atlas-tour logs |
| Search and depth | 1,629 unique entries, 15 world portraits, 19 visual states per engine | field-regressions-ZVxAKW |
| Chrome globe | 60.0 frames/s and 16.8 ms p95 interval on the Mac. All 105 film range checks and 20 transitions passed | runtime-FYNAxT |
| Offline upgrade | 1,685 assets reused, 49 transferred, all 23 new media hashes and 69 range checks per engine. All 21 films played and sought with the origin stopped | field-upgrade-chromium-MtmI1N, field-upgrade-webkit-rFnPZK |
| Gallery | All five recordings loaded, seek and one-at-a-time playback passed at 320, 390 and 1,320 CSS pixels | field-gallery-chromium-ydLSa1, field-gallery-webkit-PLWjrj |
| Under video | Hidden pond draws between 0.6 s and 3.25 s went from 63 to zero in each browser. Both crossfades and manual seeks passed | field-occlusion-chromium-TJOuD4, field-occlusion-webkit-7iXFMy |

The 21 field-study films add about 5.7 MiB of audio and video. In the original desktop upgrade the media, code and other revised assets cost 6,350,524 bytes together. Chrome cold offline reopen was 444 ms and WebKit 644 ms in those runs. Local cache population and profile timings depend on the host and test arrangement. These figures cannot predict phone startup or frame rate.
