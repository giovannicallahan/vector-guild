# Offline restoration and entry checks

## Reproduction

`qa/stem/restoration-upgrade.cjs` uses the unchanged `../review-runs/candidate.bGk9Yh/source` snapshot and verifies its service worker against revision `76e8353`. Both versions use their own `qa/preview-site.js` with a single disposable loopback origin. The test records requests as each worker installs, checks the completion marker and all per-file hashes, and leaves the previous page open long enough to exercise the waiting worker. It closes the earlier clients, verifies activation and closes the test server and browser. Reopening the temporary browser profile with networking disabled exercises a genuine offline restart. No prefilled cache or player profile is used.

Set `PLAYWRIGHT_PATH` to the installed Playwright package or matching Playwright Core and run `node qa/stem/restoration-upgrade.cjs` with either `STEM_ENGINE=chromium` or `STEM_ENGINE=webkit`. The separate `STEM_MIXED_ONLY=1` mode checks old-controller playback during development before the next cache build.

## Upgrade from 456ad7cdbb67 to 382fa2dd791d

Each run starts from the same older build. The first two rows show the current candidate. The earlier candidates remain for comparison.

| Destination | Desktop engine at 390 × 844 | First install | Worker update | Offline browser reopen to map | Evidence folder in `../evidence/` |
| --- | --- | ---: | ---: | ---: | --- |
| 382fa2dd791d | Chrome | 2,115 ms | 957 ms | 378 ms | `restore-offline-chromium-ixPU7H` |
| 382fa2dd791d | WebKit | 1,174 ms | 526 ms | 507 ms | `restore-offline-webkit-8QM8SL` |
| a9cca9ac35b2 | Chrome | 2,010 ms | 956 ms | 382 ms | `restore-offline-chromium-pB8DOe` |
| a9cca9ac35b2 | WebKit | 950 ms | 526 ms | 471 ms | `restore-offline-webkit-enyUGD` |
| 7d527c873e76 | Chrome | 1,758 ms | 945 ms | 405 ms | `restore-offline-chromium-Y6h6h9` |
| 7d527c873e76 | WebKit | 821 ms | 523 ms | 468 ms | `restore-offline-webkit-hIIIQV` |

These are individual headless loopback measurements from sequential runs. They include local profile and disk costs. They do not predict mobile network times or physical phone performance. The command `node tools/build-sw.js --check` confirmed the version before and after each pair of tests.

- The earlier worker cached 1,673 files plus its marker. The newer worker reused 1,543 unchanged files (315,234,208 bytes) and downloaded 147 changed or new files. Those downloads totaled 79,065,804 bytes at `382fa2dd791d`, 79,161,231 bytes at `a9cca9ac35b2` and 79,160,940 bytes at `7d527c873e76`. No changed file was omitted and no unchanged file was downloaded again during installation. Both completed copies coexisted until the last older client left. Only the 1,690-file replacement and its marker remained after activation.
- Earlier versions of the page could play stale embedded narration during that overlap. The observed Cases response began with digest `641ea580`, while the current page expected `d3719b26`. The corrected player kept that old asset muted, showed captions and offered a retry. After activation the actual matching recording played.
- Each offline run verified byte ranges for 139 MP4s and 8 AAC clips, full response hashes for those 147 media files plus the poster and verification map, and all 108 converted film or standalone feedback entries against the current map. All eight AAC paths were absent from the earlier cache. The Frequency poster decoded at 768 × 432. The 1280 × 720 movie played for a 16-second timeline, sought the third cue and paused with its matching caption.
- Each run opened `learn.html?arrive=1#map` with an existing synthetic save, resumed the pinned Cases table and replayed the original welcome from `learn.html?intro=1#map`. Reopening the index led to the same Continue destination. The synthetic Statistics save, mixed active and archived legacy save and voice preference remained byte-identical. The untouched chemistry notebook remained absent. The test blocks external requests. The browser profiles are disposable, with system sound unchanged.

## Entry and return

The new-entry test `qa/stem/arrival-entry.cjs` checks a fresh 1440 × 900 desktop, a 360 × 780 touch profile without WebGL, a 320 × 568 reduced-motion profile and a 740 × 360 landscape profile with both conditions. The final run passed 78 checks per engine. See `../evidence/arrival-entry-chromium-e1boXC` and `../evidence/arrival-entry-webkit-gBvLjb`. Both desktop engines mounted bridge canvases. The blocked profile retained its static ship and reached the contact screen without playing audible narration on its own. Skip, Replay intro, Escape, focus restoration, saved-user bypass in a new tab, session bypass, forced replay, route cleanup and six direct bookmarks were exercised. Testing found a light label on a pale button and a 9 px WebKit map overflow before the layout correction. The final WebKit landscape measurement is 740 px for body and viewport, with dark text on the welcome action.

The broader `STEM_NAV_STAGES=1` atlas tests now enter and dismiss the welcome before the original navigation flow. Chrome and WebKit passed desktop and touch navigation, 1,608 active lesson links, all 15 countries, the shelf, stale-tab and review scenarios plus all five isolated preview stages. Evidence is in `../evidence/atlas-nav-chromium-XJ1qy2` and `../evidence/atlas-nav-webkit-8naSZD`.

## Notebook recovery

`qa/stem/upgrade-recovery.cjs` uses the same browser settings variables. It taps each real file control and accepts the confirmation dialog with synthetic Statistics and chemistry records. Each notebook has an isolated loopback origin. The test injects a transient `QuotaExceededError` on the target storage key. It leaves actual device capacity and personal saves untouched.

The first run exposed an experiment restore that reported success while keeping the restored notebook in memory, even on a second attempt after storage recovered. The first correction left the final line of the reload notice under a fixed banner. After both corrections each desktop engine passed 24 checks in 360 × 780 touch emulation. A full store leaves earlier bytes intact and displays an export warning. Restoring a smaller file or retrying the same file once storage recovers writes to disk and clears the warning. Each survives reload. When a second tab saves newer work, a retry in the older tab refuses to overwrite it and displays a visible reload notice. The neighboring save keys remain untouched. Results and screenshots are in `../evidence/upgrade-recovery-chromium-1FwJI7` and `../evidence/upgrade-recovery-webkit-pvj8le`.

## Diagnostics and input

`qa/stem/route-stress-input.cjs` exercises keyboard and touch in the same 360 × 780 viewport. Each browser passed 27 checks. The diagnostic presents an explicit guided-lesson link, which plays the film and returns to the saved diagnostic through Back. At both count limits the matching enabled control takes focus. Pinning the original selects the first recovery control, and the worked example receives focus after the last hint. Numeric and table cells keep all 32 characters on a refused sign change, support explicit plus or Unicode minus, and reload with an accepted 32-character signed value. Evidence is in `../evidence/input-review-chromium-GUV7cI` and `../evidence/input-review-webkit-VeB8PW`.
