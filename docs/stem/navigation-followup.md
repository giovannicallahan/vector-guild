# Statistics route reliability

Run `qa/stem/route-stress.cjs` with `PLAYWRIGHT_PATH` pointing at the installed Playwright package. Set `STEM_ENGINE=webkit` and use the matching Playwright Core installation for WebKit. The default engine is Chrome. Each run launches a headless process with a disposable profile, blocks service workers and external network requests, and uses synthetic records on an ephemeral loopback site. The 360 × 780 touch viewport and keyboard checks run on desktop engines. Physical Android and iOS behavior remains unverified here.

## Reproduction

Use `STEM_ROUTE_BASELINE=76e8353` to serve just the three earlier shell scripts while holding current resources constant. Results are under the sibling `../evidence/` directory. Each folder includes screenshots and a machine-readable `result.json` with exact checks, state, browser errors, originating route and native exception details.

| Shell | Engine | Passed | Evidence folder |
| --- | --- | --- | --- |
| 76e8353 | Chrome | 14 / 30 | `route-stress-chromium-a1N56t` |
| 76e8353 | WebKit | 14 / 30 | `route-stress-webkit-w3AelK` |
| Corrected | Chrome | 30 / 30 | `route-stress-chromium-1qSWL4` |
| Corrected | WebKit | 30 / 30 | `route-stress-webkit-6Kbl5E` |

- Opening `learn.html#content` as a bookmark produced an empty main region. It now opens the subject map. Keyboard activation of the actual skip link still focuses the mounted lesson and preserves a pinned chart.
- Direct retired links lead to History. The index forwards `#bridges` correctly. An unknown Statistics location offers an explicit route back to the atlas.
- Back once erased the global query, subject, pagination, directory search and associated focus. Only the launching history entry now retains each search and target. Fresh visits still start with the default list. Forward returns to the city.
- Opening the shelf from home after watching the last film previously scrolled over 29,000 CSS pixels. Returning directly from a player restores its card or an available filtered result. A new visit begins at the controls.
- Holding file reads until after navigation reproduced a stale journal replacement and two uncaught errors in each browser. Restore ignores stale reads and clears the chooser for the next attempt. The notice stays by the Statistics controls. A forced storage quota error leaves the persisted journal intact and explicitly marks the restored session as memory-only.

## Stress and limitations

The final runs used `STEM_ROUTE_ROUNDS=30` and each observed 122 distinct players. No detached or overlapping playback remained at the end. The pinned journal was identical before and after each stress sequence. A preliminary WebKit run with 30 uninterrupted synthetic bursts stopped advancing during the automated hash loop. The harness now bounds each hashchange wait and spaces bursts by 450 ms above 12 rounds. No failure was observed in the normal keyboard, touch or browser history paths. The earlier intermittent WebKit non-finite message did not recur, including a desktop and touch run of `qa/stem/atlas-nav.cjs` in `atlas-nav-webkit-F8WN1f`. Its cause is still unknown.
