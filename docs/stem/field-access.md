# Field study access, rotation and offline recovery

These checks use the local web build at `ed935a1d829b` with synthetic records only. They run against installed desktop Chrome and Playwright WebKit with disposable profiles and a loopback server. The tests use real page controls. The browser and its profile are isolated from the player’s accounts and saves.

## Keyboard access and field notes

The 320 × 568 test sends keyboard events through the page’s tab sequence with reduced motion. It never calls script focus, sets form answers directly or simulates a pointer click. WebKit on this Mac uses Option+Tab to reach links and buttons as well as form fields. Playwright supplies a synthetic file only after the native file control is invoked. The test captures ARIA snapshots, focus geometry, screenshots and downloaded test data.

| Scenario | What the test verifies |
| --- | --- |
| M19 · Before sunrise | The initial reading is available without the dawn result. Seek, replay, stills, workshop entry, pin, named comparison tables and return from replay work by keyboard. A malformed number focuses the first error. A clue changes the status to supported practice and names the matching units and feedback. Only the fresh independent case gives the discovery. A challenge keeps the total at one. |
| M21 · Same average, different dawn | The two traces can be read as numbers. A reversed bracket gets a specific explanation. The reader can complete both brackets and solve the separate rover problem. |
| M06 · Six readings, two crossings | Pressing End inserts a chart without losing the focused sample slider. The six low readings reduce to three run starts. The learner can mark positions 2, 5 and 7, inspect the loop, correct a mistake after a single clue, and earn credit on new evidence. |
| M13 · Find the striped circle | The untimed records give all four medians and accuracy. Changing set size and rule permits a full discovery without a timed response. |
| Blocked storage | The browser refuses access to local storage. A learner can still export a pinned experiment, see that storage is temporary and reimport the same file in memory. |
| Malformed record | The exact unreadable bytes are exportable. A bad replacement is rejected before confirmation. Cancel leaves the original intact. Selecting the same valid file again and confirming restores it through reload. A simulated Android export bridge receives the protected original under the expected file name. |
| Quota failure | A write exception leaves the restored evidence available in memory with a warning. After quota recovery, the same file can be saved and reloaded. A malformed replacement cannot displace the recovered work. |

Chrome and WebKit each passed all 63 assertions. The 70 focus samples per engine showed no hidden or obscured active control. The earlier regressions involved an off-screen workshop heading, a pin button moving below the viewport, loss of focus after clearing the pin, and a loop slider moving out of view when its plot appeared. The regression trace now covers each transition. Informational snapshots and reports are in `../evidence/field-access-chromium-JMwkJj` and `../evidence/field-access-webkit-r68mjn`.

## Rotation and reachability

The landscape test follows M19 and M21 from 360 × 731 to 755 × 308, 640 × 300 and 915 × 395, returning to portrait after each orientation. It positions the reader at the movie or workshop before rotation. After resizing it measures the stage without scrolling. When both label rows are present their boxes must fit simultaneously, remain inside the stage and avoid each other. The next checks scroll vertically to reach the player, sliders, selectors, pin and guide. Each selector and its associated label must measure at least 44 × 44 CSS pixels. The test compares journal bytes across rotations and verifies the assessment heading and partially typed answers keep focus.

Each engine passed all 178 assertions across 20 stage measurements, 55 control checks including 20 selector measurements, and eight observations of the assessment focus. WebKit previously rendered a native selector face only 25 pixels high. Both browsers now measured a minimum selector size of 157.45 × 46 CSS pixels with an associated label at least 157.45 × 73.06. The largest vertical center offset during landscape viewing was 0.50 CSS pixels or less in Chrome and 0.87 or less in WebKit. Both label rows fit without overlapping where both were present. Evidence is in `../evidence/field-landscape-chromium-T8FVoA` and `../evidence/field-landscape-webkit-BASWOv`.

## Offline upgrade

The upgrade starts from the earlier Statistics QA snapshot at commit `a7030cb14` with worker `77cf3adaa144`. It creates a pinned Cases observation in the earlier UI and seeds a synthetic legacy save including archived Kitchen Math progress. A complete earlier cache remains available while the new one waits for the old client to exit. Only the new cache survives activation. The browser closes, the server shuts down and the same disposable profile launches offline.

In each engine the new worker downloaded 51 files totaling 6,377,844 bytes and reused 1,683 unchanged files totaling 394,302,653 bytes. No changed file was omitted and no unchanged file was downloaded again. The following are individual sequential runs with a 390 × 844 touch viewport.

| Browser | Initial installation | Worker update | Offline reopen to the map | Evidence relative to source |
| --- | ---: | ---: | ---: | --- |
| Chrome | 1,873 ms | 871 ms | 362 ms | `../evidence/field-upgrade-chromium-ITzOrF` |
| WebKit | 871 ms | 523 ms | 475 ms | `../evidence/field-upgrade-webkit-j97LxM` |

Both browsers matched all 23 field media responses against the local files. Each accepted 46 correct byte-range responses with status 206 and rejected 23 out-of-range requests with status 416. The 21 voice files and their transcripts also matched the approved manifest. Each film was sought, played and paused through the actual player. The M19 pond and M16 orchard video shots decoded at 1280 × 720 and remained muted behind the matching caption and narration timeline. The media test silences output and checks time advancement and caption identity. It does not evaluate the acting or voice quality.

Playback alone left the field ledger absent. The old legacy and Statistics records and voice setting stayed byte-identical. The chemistry notebook remained absent. After pinning the M19 dawn reading, visiting M21, and restarting offline again, the home page led back to M19. The pinned 4 mg/L observation and first recorded trial survived without granting a discovery.

## Scope

The measured tab order and accessibility tree are useful proxies for assistive access. No person using a screen reader participated in this check. The Android bridge test inspects the payload passed by the page and cannot validate a native file picker. Simulated viewports and desktop browser engines do not cover hardware rotation, the mobile software keyboard, iOS Safari or Android WebView on a physical device. Timing measurements include local process launch and disk access. They do not estimate a mobile download.

## Reproduce

From the source root, set `PLAYWRIGHT_PATH` to the installed Playwright package for Chrome or the compatible Playwright Core package for WebKit. Set `STEM_ENGINE` to `chromium` or `webkit`. The older QA source defaults to `../review-runs/statistics-swarm.vghDLz/source`. An unmodified copy can be selected via `STEM_SWARM_PATH`.

```sh
node tools/build-sw.js --check
node qa/stem/field-access.cjs
node qa/stem/field-landscape.cjs
node qa/stem/field-upgrade.cjs
```
