# Field studies · linked cinematics in Genesis

[Play Before sunrise](http://127.0.0.1:45358/learn.html#field/M19) · [Browse 21 studies](http://127.0.0.1:45358/learn.html#field) · [Compare pictures and sound](http://127.0.0.1:45359/) · [Continue Statistics](http://127.0.0.1:45354/learn.html#statistics)

## Play and resume

On this Mac, use the same port and browser for a continuing profile. The ports have separate browser storage. A fresh profile opens the introduction from the root URL. **Replay intro** on the map lets returning players revisit the bridge. The comparison page contains static results from disposable test profiles. Its direct video links open local recordings.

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

## Reproduce the local preview

From `CosmosSTEM/source` on this Mac, start only the listeners that are no longer running. The game and gallery are restricted to IPv4 loopback. The gallery is also available directly from `../Mira-Field-Review/index.html`. Its screenshots and recordings are independent of the editing worktree.

```sh
node -e "require('./qa/preview-site.js')(45358).then(s=>console.log(s.url))"
node qa/stem/field-review.cjs serve ../Mira-Field-Review
```

Run the tests from the same source folder with a compatible local Playwright install in `PLAYWRIGHT_PATH`. Use installed Chrome and set `STEM_ENGINE=webkit` with the corresponding local WebKit driver for the second pass. The upgrade case expects the previous unmodified review checkout in `STEM_SWARM_PATH`. Each run creates a new profile and evidence folder. Leave original game profiles out of these tests.

```sh
node tools/build-sw.js --check
for file in qa/stem/field-*.test.js; do node "$file" || exit 1; done
node qa/stem/field-journey.cjs
node qa/stem/field-atlas.cjs
node qa/stem/field-upgrade.cjs
node qa/stem/field-occlusion.cjs
node qa/stem/field-review-test.cjs
```

## Checkpoints and measurements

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
